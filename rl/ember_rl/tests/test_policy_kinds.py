"""Small deterministic fixtures for the four policy/search treatments."""
from types import SimpleNamespace
import random

import numpy as np
import pytest

torch = pytest.importorskip('torch')

from ember_rl.duel import Trainer
from ember_rl.fake_env import FakeBatchEnv
from ember_rl.general_duel import GeneralPolicies, load_general
from ember_rl.general_env import EpisodeSpec
from ember_rl.general_model import (act_in_chunks, build_general, general_config, greedy_actions,
                                    kind_logits, to_batch)
from ember_rl.model import save_checkpoint
from ember_rl.r37_trainer import r37_parser
from ember_rl.search import Lookahead, Root, SearchConfig


def test_equal_kind_mass_and_padding():
    scores = torch.zeros(2, 101)
    legal = torch.ones_like(scores, dtype=torch.bool)
    legal[0, -1] = False
    legal[1, 1:] = False
    kinds = torch.full_like(scores, 2, dtype=torch.long)
    kinds[:, 0] = 4
    scores[~legal] = 5000
    probs = kind_logits(scores, kinds, legal, 10).softmax(-1)
    assert probs[0, 0].item() == pytest.approx(.5)
    assert probs[0, 1:100].sum().item() == pytest.approx(.5)
    assert probs[1, 0] == 1 and not probs[~legal].any()


def test_kind_and_conditional_gradients_match_explicit_distribution():
    kinds = torch.tensor([[2, 2, 5, 5, 5, 1]])
    legal = torch.tensor([[True] * 5 + [False]])
    scores = torch.tensor([[12., 13., -80., -82., -81., 900.]], requires_grad=True)
    evidence = torch.tensor([[1., 3., 2., 3., 1., 900.]], requires_grad=True)
    joint = kind_logits(scores, kinds, legal, 8, evidence)
    probs = joint.softmax(-1)[0]
    groups = [slice(0, 2), slice(2, 5)]
    means = torch.stack([evidence[0, g].exp().mean() for g in groups])
    expected = torch.cat([w * scores[0, g].softmax(0) for w, g in zip(means / means.sum(), groups)])
    torch.testing.assert_close(probs[:5], expected, atol=3e-6, rtol=2e-5)
    grad = lambda p: torch.autograd.grad(-p[3].log(), (scores, evidence))
    for got, want in zip(grad(probs), grad(expected)):
        torch.testing.assert_close(got, want, atol=3e-6, rtol=2e-5)
        assert got[0, -1] == 0


def test_singleton_kind_uses_gate_gradient_even_with_padding():
    kinds = torch.tensor([[2, 1, 1, 2]])
    legal = torch.tensor([[True, True, True, False]])
    scores = torch.tensor([[.3, .7, .2, 100.]], requires_grad=True)
    evidence = torch.tensor([[.5, .8, .4, 100.]], requires_grad=True)
    logits = kind_logits(scores, kinds, legal, 5, evidence)
    torch.testing.assert_close(logits[0, 0], evidence[0, 0])
    logits[0, 0].backward()
    torch.testing.assert_close(scores.grad, torch.zeros_like(scores))
    torch.testing.assert_close(evidence.grad, torch.tensor([[1., 0., 0., 0.]]))


def test_kind_first_greedy_can_differ_from_largest_row():
    logp = torch.tensor([[.35, .28, .32, .05, 0.]]).log()
    b = {'cand_ids': torch.tensor([[[1], [0], [0], [2], [-1]]])}
    for mode in ('flat', 'balanced', 'hierarchical'):
        m = SimpleNamespace(policy_mode=mode, kind_slots=8)
        assert greedy_actions(m, logp, b).item() == (2 if mode == 'hierarchical' else 0)


def test_learner_only_shortlist_keeps_kind_metadata():
    # Opponent and learner can share a search object. The move cost still needs kinds.
    la = Lookahead.__new__(Lookahead)
    la.diversify_kinds = True
    args = dict(slot=0, team='heroes', logits=np.array([4., 3., 2., 1.]), value=.5,
                round=1, actor=0, potential=0., models={}, kinds=np.array([0, 0, 1, 2]))
    cfg = SearchConfig(k=2, sims=4, min_mass=1., move_penalty=.001)
    for direct, expected in ((False, [0, 2]), (True, [0, 1]), (False, [0, 2])):
        root = Root(**args, policy_shortlist=direct)
        got = la._select_root_cands(root, root.logits, np.full(4, .25), np.zeros(4), cfg)
        assert got == expected and root.kinds is args['kinds']


def test_legacy_config_and_resume_guards():
    opts = r37_parser().parse_args(['--output', 'unused'])
    assert opts.policy_mode == 'flat' and not opts.policy_search_shortlist
    assert 'policy_mode' not in general_config(policy_mode='flat')
    obj = Trainer.__new__(Trainer)
    obj.args = SimpleNamespace(backend='ember', policy_mode='hierarchical', policy_search_shortlist=True)
    with pytest.raises(SystemExit, match='policy_mode'):
        obj.resume_changes({'backend': 'ember'})
    with pytest.raises(SystemExit, match='policy_search_shortlist'):
        obj.resume_changes({'backend': 'ember', 'policy_mode': 'hierarchical'})


@pytest.mark.parametrize('decoder', ['full', 'cross'])
def test_frozen_warm_start_ppo_replay_and_exports(tmp_path, decoder):
    env = FakeBatchEnv(12)
    rng = random.Random(3)
    specs = [EpisodeSpec(f'fake-train-{i % 6}', rng.randrange(2**30), rng.randrange(2**30),
                         rng.randrange(2**30)) for i in range(12)]
    env.reset(range(12), specs, [{'heroes': 'external', 'monsters': 'external'}] * 12)
    obs = env.observe(list(range(12)))
    batch = to_batch(obs)
    arch = dict(d_model=32, heads=4, encoder_layers=1, decoder_layers=1, cnn_channels=16,
                cnn_layers=2, decoder_kind=decoder)
    flat = build_general(general_config(env.dims, **arch)).eval()
    v = 'ember-gen-v2'
    src = tmp_path / 'flat.pt'
    save_checkpoint(src, flat, extra={'feature_version': v, 'team': 'heroes'})
    args = SimpleNamespace(init_heroes=str(src), init_monsters='', teacher_kl=0., lr=.0001)
    for mode in ('balanced', 'hierarchical'):
        cfg = general_config(env.dims, **arch, policy_mode=mode)
        policies = GeneralPolicies(args, 'cpu', cfg, v)
        net = policies.learner['heroes'].eval()
        assert policies.initial['heroes'].policy_mode == 'flat'
        for name, value in flat.state_dict().items():
            torch.testing.assert_close(value, net.state_dict()[name], rtol=0, atol=0)
        logits, values = net(batch)
        if mode == 'balanced':
            balanced = logits.detach()
        else:
            torch.testing.assert_close(logits, balanced)
        for greedy in (False, True):
            rows, old, pred = act_in_chunks(net, obs, 'cpu', greedy=greedy, max_rows=2)
            logp, entropy, replay = net.evaluate_actions(batch, rows)
            torch.testing.assert_close(old, logp, atol=2e-5, rtol=2e-5)
            torch.testing.assert_close(pred, replay, atol=2e-5, rtol=2e-5)
            if greedy:
                assert torch.equal(rows, greedy_actions(net, logits, batch))
        loss = (-logp - .01 * entropy + replay.square()).mean()
        loss.backward()
        assert all(torch.isfinite(p.grad).all() for p in net.parameters() if p.grad is not None)
        if mode == 'hierarchical':
            assert net.kind_head[-1].weight.grad.abs().sum() > 0
            assert net.policy_head[-1].weight.grad.abs().sum() > 0
        policies.optimizer['heroes'].step()
        path = tmp_path / f'{mode}.pt'
        save_checkpoint(path, net, extra={'feature_version': v, 'team': 'heroes'})
        frozen = load_general(path, 'cpu', v, 'heroes')
        assert frozen.policy_mode == mode
        torch.testing.assert_close(net(batch)[0], frozen(batch)[0])


def test_frozen_panel_preserves_order_across_chunks():
    from ember_rl.frozen_panel import play
    specs = [EpisodeSpec(f'fake-train-{k}', k, 87 + k, 17 + k, 0, 0) for k in range(4)]
    env = FakeBatchEnv(4, max_rounds=2, max_steps=32)
    cfg = general_config(env.dims, d_model=32, heads=4, encoder_layers=1,
                         decoder_layers=1, cnn_channels=16, cnn_layers=2,
                         policy_mode='hierarchical')
    model = build_general(cfg).eval()
    combined = play(env, model, 'cpu', specs, 'monsters', 'native', 3)
    single = play(env, model, 'cpu', specs, 'monsters', 'native', 1)
    assert combined == single and len(combined) == 4

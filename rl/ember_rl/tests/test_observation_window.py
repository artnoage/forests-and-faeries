"""Regression tests for causal per-episode observation history and the search tree."""
import numpy as np
import pytest

torch = pytest.importorskip('torch')

from ember_rl.fake_env import FakeBatchEnv
from ember_rl.fast_batch import PinnedBufferPool
from ember_rl.frozen_panel import play
from ember_rl.general_duel import load_general
from ember_rl.general_env import TEAM_CODE, EpisodeSpec, info_row
from ember_rl.general_model import build_general, collate, general_config, row_chunks, select, split_obs, to_batch
from ember_rl.model import save_checkpoint
from ember_rl.observation_window import advance, remember
from ember_rl.r37_trainer import R37Trainer, prepare_args, r37_parser
from ember_rl.search import Lookahead, Root, SearchConfig


ARCH = dict(d_model=32, heads=2, encoder_layers=1, decoder_layers=1, cnn_channels=16, cnn_layers=2)


def start():
    specs = [EpisodeSpec(f'fake-train-{k}', k, 87+k, 17+k, 0, 0) for k in range(4)]
    env = FakeBatchEnv(4, max_rounds=3, max_steps=64)
    info = env.reset(range(4), specs, [dict(heroes='external', monsters='external')] * 4)
    return env, specs, info


def test_seats_slots_reset_order_and_branch_isolation():
    env, _, _ = start()
    a, b = {}, {}
    def see(banks, teams, value):
        obs = env.observe(list(range(len(banks))))
        obs['global'][:, 0] = value
        advance(obs, banks, teams)
        obs['global'][:, 0] = 999
        return obs['history_global'][:, :, 0].tolist()
    assert see([a, b], ['heroes', 'heroes'], [1, 7]) == [[0, 0], [0, 0]]
    assert see([a], ['monsters'], [9]) == [[0, 0]]
    assert see([b, a], ['heroes', 'heroes'], [8, 2]) == [[7, 0], [1, 0]]
    assert see([a.copy()], ['heroes'], [12]) == [[2, 1]]
    assert see([a], ['heroes'], [3]) == [[2, 1]]
    assert see([a, {}], ['heroes', 'heroes'], [4, 5]) == [[3, 2], [0, 0]]


@torch.no_grad()
@pytest.mark.parametrize('empty', [False, True])
def test_search_reuses_ancestors_only_within_a_policy_batch(empty):
    env, _, _ = start()
    model = build_general(general_config(env.dims, observation_window=3, policy_mode='hierarchical', **ARCH)).eval()
    model.temporal.weight.normal_(0, .04)
    single = build_general(general_config(env.dims, **ARCH)).eval()
    bank = {}
    advance(env.observe([0]), [bank], ['heroes'])
    first = bank.copy()
    advance(env.observe([1]), [bank], ['heroes'])
    # Two sibling forks share both lags. A third has only the older one.
    banks = [{}, {}, {}, {}] if empty else [bank.copy(), {}, first, bank.copy()]
    obs = env.observe(range(4))
    dense = advance(dict(obs), [b.copy() for b in banks], ['heroes'] * 4)
    previous = remember(obs, banks, ['heroes'] * 4)
    groups = {(0, False): [3, 1, 0, 2], (1, False): [2]}
    packed, plain = Lookahead._chunks(obs, groups, row_chunks, {0: model, 1: single}, previous)
    _, rows, part = packed
    assert len(part['history_creature_mask']) == (0 if empty else 2)
    if not empty:
        assert part['history_index'].tolist() == [[0, 1], [-1, -1], [0, 1], [1, -1]]
    assert not any(k.startswith('history_') for k in plain[2])
    expected = model(to_batch(select(dense, rows)))
    for batch in (to_batch(part), PinnedBufferPool('cpu').stage_to_device(part)):
        torch.testing.assert_close(model(batch), expected)


def test_warmstart_gradients_replay_and_export(tmp_path):
    env, specs, _ = start()
    original = build_general(general_config(env.dims, **ARCH)).eval()
    model = build_general(general_config(env.dims, observation_window=3, **ARCH)).eval()
    model.initialize_from_single_frame(original)
    banks = [{} for _ in specs]
    for i in range(3):
        obs = env.observe(list(range(4)))
        obs['global'][:, 0] = i
        advance(obs, banks, ['heroes'] * 4)
    batch = to_batch(obs)
    logits, values = model(batch)
    a, b = original(batch)
    torch.testing.assert_close(logits, a)
    torch.testing.assert_close(values, b)
    (logits[:, 0].sum() + values.sum()).backward()
    assert all(t.abs().sum() > 0 for t in model.temporal.weight.grad.chunk(2, dim=1))
    with torch.no_grad():
        model.temporal.weight.normal_(0, .04)
    replay = collate([split_obs(obs, i) for i in range(4)])
    torch.testing.assert_close(model(batch)[1], model(replay)[1])
    for lag in (0, 1):
        changed = dict(batch, history_creature_mask=batch['history_creature_mask'].clone())
        changed['history_creature_mask'][:, lag] = False
        assert not torch.allclose(model(batch)[1], model(changed)[1])
    path = tmp_path / 'model.pt'
    save_checkpoint(path, model, extra={'team': 'heroes', 'feature_version': 'ember-gen-v2'})
    frozen = load_general(path, 'cpu', 'ember-gen-v2', 'heroes')
    torch.testing.assert_close(frozen(batch)[0], model(batch)[0])
    assert play(env, frozen, 'cpu', specs, 'heroes', 'native', 1) == play(
        env, frozen, 'cpu', specs, 'heroes', 'native', 4)


def test_joint_warm_start_matches_hierarchical_then_history():
    env, _, _ = start()
    def net(**kw):
        return build_general(general_config(env.dims, **ARCH, **kw)).eval()
    source = net()
    single = net(policy_mode='hierarchical')
    single.initialize_from_flat(source)
    combined = net(policy_mode='hierarchical', observation_window=3)
    combined.initialize_from_single_frame(source)
    assert not combined.temporal.weight.count_nonzero()
    for k, value in single.state_dict().items():
        assert torch.equal(value, combined.state_dict()[k])
    assert not hasattr(source, 'kind_head')
    banks = [{} for _ in range(4)]
    for _ in range(3):
        obs = env.observe(list(range(4)))
        advance(obs, banks, ['heroes'] * 4)
    batch = to_batch(obs)
    logits, values = combined(batch)
    ref_logits, ref_values = single(batch)
    torch.testing.assert_close(logits, ref_logits)
    torch.testing.assert_close(values, ref_values)
    (logits[:, 0].sum() + values.sum()).backward()
    assert all(t.abs().sum() > 0 for t in combined.temporal.weight.grad.chunk(2, dim=1))
    assert combined.kind_head[-1].weight.grad.abs().sum() > 0
    with pytest.raises(ValueError, match='incompatible'):
        combined.initialize_from_single_frame(net(policy_mode='balanced'))
    with pytest.raises(ValueError, match='incompatible'):
        combined.initialize_from_single_frame(net(observation_window=3))


def trainer_flags(tmp_path):
    return ['--output', str(tmp_path), '--hours', '.1', '--backend', 'ember', '--ember-env', 'fake',
             '--mode', 'ppo', '--device', 'cpu', '--observation-window', '3', '--d-model', '32',
             '--heads', '2', '--cnn-channels', '16', '--cnn-layers', '2', '--encoder-layers', '1',
             '--decoder-layers', '1', '--rollout', '32', '--slots', '8', '--minibatch', '16',
             '--micro-batch', '8', '--epochs', '1', '--eval-episodes', '2', '--eval-every', '10',
             '--search', 'sims=4,k=2,chance_seeds=2,scratch=64,skip_p=1.0', '--search-prob', '1',
             '--max-rounds', '3', '--self-play-prob', '1', '--native-prob', '0']


@pytest.mark.parametrize('pipeline', [False, True])
def test_safety_truncation_bootstraps_from_the_pending_seats_history(tmp_path, pipeline):
    checked = set()

    class CappedTrainer(R37Trainer):
        def complete(self, g, slot_state, team, info, next_value, terminal=False):
            if terminal and info['truncated'] and not info['terminated']:
                final = self._observe_slots([g], team=np.asarray([TEAM_CODE[team]], dtype=np.int8))
                advance(final, [slot_state['frames'].copy()], [team])
                with torch.no_grad():
                    expected = self.policies.learner[team].value(to_batch(final)).item()
                assert next_value == pytest.approx(expected, abs=1e-5)
                checked.add(team)
            super().complete(g, slot_state, team, info, next_value, terminal=terminal)

    flags = [*trainer_flags(tmp_path), '--max-steps', '4', '--max-updates', '2']
    if pipeline:
        flags.extend(['--pipeline-env', '--policy-mode', 'hierarchical'])
    trainer = CappedTrainer(prepare_args(r37_parser().parse_args(flags)))
    with torch.no_grad():
        for model in trainer.policies.learner.values():
            model.temporal.weight.normal_(0, .04)
    trainer.run()
    assert checked == {'heroes', 'monsters'}


@pytest.mark.parametrize('variant', [[], ['--policy-mode', 'hierarchical'],
                                    ['--policy-mode', 'hierarchical', '--policy-search-shortlist']])
def test_rollouts_and_resume(tmp_path, variant):
    flags = trainer_flags(tmp_path)
    def run(n, *extra):
        args = prepare_args(r37_parser().parse_args([*flags, *variant, '--max-updates', str(n), *extra]))
        trainer = R37Trainer(args)
        trainer.run()
        assert sum(trainer.updates.values()) >= n
        assert all(m.temporal.weight.abs().sum() > 0 for m in trainer.policies.learner.values())
        assert trainer.lookahead.stats['nodes'] > 0
        stats = trainer.lookahead.stats
        assert 0 < stats['forward_calls'] <= stats['forward_rows']
        assert 0 < stats['history_frames'] <= stats['history_slots']
    run(4)
    run(8, '--resume', str(tmp_path / 'checkpoint.pt'))

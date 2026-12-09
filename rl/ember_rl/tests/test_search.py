"""ember_rl.search: Batched Stochastic Gumbel-MCTS tests (FakeBatchEnv and ember_rs.BatchEnv)."""
import numpy as np
import pytest

torch = pytest.importorskip('torch')

from ember_rl.fake_env import FakeBatchEnv  # noqa: E402
from ember_rl.general_env import TEAMS, EpisodeSpec, info_row  # noqa: E402
from ember_rl.general_model import build_general, general_config, select, to_batch  # noqa: E402
from ember_rl.search import (  # noqa: E402
    Lookahead, Root, SearchConfig, _Edge, _Node, _Tree, _halving_plan, parse_search, root_hidden,
)

DEVICE = torch.device('cpu')
EXTERNAL = dict(heroes='external', monsters='external')
HEROES_ONLY = dict(heroes='external', monsters='native')


def tiny_models(seed=0, dims=None):
    torch.manual_seed(seed)
    config = general_config(dims, d_model=32, heads=2, encoder_layers=1, decoder_layers=1, cnn_channels=16, cnn_layers=2)
    return {team: build_general(config).eval().requires_grad_(False) for team in TEAMS}


def start(env, n, controllers, seed=0):
    specs = [EpisodeSpec(f'fake-train-{k % 3}', k, 100 + k + seed, 1000 + k + seed, 0, 0) for k in range(n)]
    info = env.reset(list(range(n)), specs, [controllers] * n)
    return [info_row(info, i) for i in range(n)]


def roots_of(env, infos, models, slots, rollout_models):
    live = [g for g in slots if not infos[g]['done']]
    obs = env.observe(live)
    roots = []
    for i, g in enumerate(live):
        team = infos[g]['team']
        sub = select(obs, [i])
        logits, values = models[team](to_batch(sub, DEVICE))
        legal = int(sub['cand_mask'][0].sum())
        roots.append(Root(slot=g, team=team, logits=logits[0, :legal].numpy(), value=float(values[0]),
                          round=infos[g]['round'], actor=infos[g]['actor'], potential=infos[g]['potential'],
                          models=rollout_models, hidden=root_hidden(sub, 0),
                          kinds=sub['cand_ids'][0, :legal, 0]))
    return roots


def test_parse_search_and_config_checks():
    c = parse_search('sims=24,k=6,chance_seeds=3,c_visit=10,c_scale=0.4,c_puct=1.2,skip_p=0.9,skip_hidden=false')
    assert (c.sims, c.k, c.chance_seeds, c.c_visit, c.c_scale, c.c_puct, c.skip_p, c.skip_hidden) == (
        24, 6, 3, 10.0, 0.4, 1.2, 0.9, False
    )
    assert parse_search(c.to_text()) == c and parse_search('') is None and parse_search('off') is None
    for bad in ('sims=0', 'k=0', 'chance_seeds=0', 'scratch=1', 'opponent=other', 'nope=1', 'skip_hidden=maybe'):
        with pytest.raises(ValueError):
            parse_search(bad)


def test_halving_plan_respects_budget_and_narrows():
    for m, sims in [(1, 8), (2, 4), (4, 4), (4, 8), (6, 24), (8, 16), (8, 32)]:
        plan = _halving_plan(m, sims)
        assert plan and plan[0][0] == m
        total = sum(k * r for k, r in plan)
        assert total <= sims
        if m >= 2 and sims >= m:
            assert total >= sims - 1
        keeps = [k for k, _ in plan]
        assert keeps == sorted(keeps, reverse=True)


def test_search_leaves_game_alone_and_returns_valid_targets_and_v_search():
    env = FakeBatchEnv(6)
    infos = start(env, 6, EXTERNAL)
    models = tiny_models()
    la = Lookahead(env, SearchConfig(sims=12, k=4, chance_seeds=2, scratch=64, skip_p=1.0), DEVICE, seed=1)
    roots = roots_of(env, infos, models, range(6), models)
    before = {k: v.copy() for k, v in env.observe([r.slot for r in roots]).items()}
    info_before = env.info([r.slot for r in roots])
    results = la.search(env, roots, explore=False)
    after = env.observe([r.slot for r in roots])
    assert all(np.array_equal(before[k], after[k], equal_nan=True) for k in before)
    assert all(np.array_equal(info_before[k], env.info([r.slot for r in roots])[k]) for k in info_before)
    assert len(results) == len(roots)
    for root, res in zip(roots, results):
        L = len(root.logits)
        assert 0 <= res.row < L
        if res.searched:
            assert res.row in res.cands and len(res.cands) == min(4, L)
            assert res.q.shape == (len(res.cands),) and np.isfinite(res.q).all()
            assert res.visits.shape == (len(res.cands),) and int(res.visits.sum()) <= 12 and (res.visits >= 1).all()
            assert res.target.shape == (L,) and abs(res.target.sum() - 1.0) < 1e-5 and (res.target > 0).all()
            assert np.isfinite(res.v_search) and abs(res.v_search) <= 3.0
    s = la.summary()
    assert s['searched'] > 0 and s['nodes'] > 0 and s['hidden_roots'] == 0


def test_multi_ply_tree_explores_beyond_depth_1_and_saves_deterministic_forks():
    env = FakeBatchEnv(8)
    infos = start(env, 8, EXTERNAL, seed=4)
    models = tiny_models(1)
    cfg = SearchConfig(sims=12, k=4, chance_seeds=2, scratch=256, skip_p=1.0)
    la = Lookahead(env, cfg, DEVICE, seed=2)
    la.search(env, roots_of(env, infos, models, range(8), models))
    # Multi-ply tree must actually descend beyond root depth 1!
    assert la.stats['max_depth'] >= 2
    # Deterministic moves (dice_rolls == 0) must use ONLY 1 fork instead of chance_seeds=2!
    det = la.stats['deterministic_edges']
    sto = la.stats['stochastic_edges']
    assert det > 0
    assert la.stats['forks'] == det * 1 + sto * cfg.chance_seeds


def test_adversarial_minimax_enemy_nodes_minimize_root_utility():
    """Verify interior PUCT maximizes root utility on own-team nodes and minimizes on enemy nodes."""
    env = FakeBatchEnv(2)
    la = Lookahead(env, SearchConfig(sims=8, k=2, c_puct=0.0, scratch=16), DEVICE, seed=0)
    dummy_root = Root(slot=0, team='heroes', logits=np.zeros(2), value=0.0, round=1, actor=0,
                      potential=0.0, models={})
    res = la.search(env, [], explore=False)
    assert res == []
    from ember_rl.search import Result
    tr = _Tree(0, dummy_root, Result(row=-1, searched=True, prior=np.array([0.5, 0.5])),
               np.zeros(2), np.zeros(2), [0, 1], np.array([1, 2]), sims=8)

    # Own-team interior node: action 0 has Q=+0.8, action 1 has Q=-0.6 -> must pick action 0 (max)
    own_node = _Node(slot=1, team=0, done=False, v_root_persp=0.0, cum_cost=0.0,
                     prior=np.array([0.5, 0.5]), cands=[0, 1])
    e0 = _Edge(0, [_Node(slot=-2, team=-1, done=True, v_root_persp=0.8, cum_cost=0.0)], False)
    e0.visits, e0.value_sum = 2, 1.6
    e1 = _Edge(1, [_Node(slot=-2, team=-1, done=True, v_root_persp=-0.6, cum_cost=0.0)], False)
    e1.visits, e1.value_sum = 2, -1.2
    own_node.edges = {0: e0, 1: e1}
    tr.root_node.edges[0] = _Edge(0, [own_node], False)
    outcome_own = la._descend(tr, 0, SearchConfig(c_puct=0.0, scratch=16))
    assert outcome_own[0] == 'backup' and outcome_own[1] == pytest.approx(0.8)

    # Enemy interior node (team=1 != heroes=0): action 0 has Q=+0.8, action 1 has Q=-0.6 -> enemy picks action 1 (min!)
    opp_node = _Node(slot=2, team=1, done=False, v_root_persp=0.0, cum_cost=0.0,
                     prior=np.array([0.5, 0.5]), cands=[0, 1])
    opp_node.edges = {0: e0, 1: e1}
    tr.root_node.edges[1] = _Edge(1, [opp_node], False)
    outcome_opp = la._descend(tr, 1, SearchConfig(c_puct=0.0, scratch=16))
    assert outcome_opp[0] == 'backup' and outcome_opp[1] == pytest.approx(-0.6)


def test_skip_p_and_skip_hidden_and_native_vs_policy_opponents():
    env = FakeBatchEnv(6)
    infos = start(env, 6, HEROES_ONLY, seed=3)
    models = tiny_models(3)
    roots = roots_of(env, infos, models, range(6), dict(heroes=models['heroes'], monsters=None))
    assert all(r.team == 'heroes' for r in roots)

    # skip_p = 0 skips every root
    la = Lookahead(env, SearchConfig(sims=4, k=2, skip_p=0.0, scratch=64), DEVICE)
    assert not any(r.searched for r in la.search(env, roots)) and la.stats['skipped'] == len(roots)

    # skip_hidden=True skips roots with hidden enemy tokens (no oracle peeking!)
    for r in roots:
        r.hidden = True
    la_hide = Lookahead(env, SearchConfig(sims=4, k=2, skip_p=1.0, skip_hidden=True, scratch=64), DEVICE)
    assert not any(r.searched for r in la_hide.search(env, roots))
    assert la_hide.stats['hidden_skipped'] == len(roots)
    la_nohide = Lookahead(env, SearchConfig(sims=4, k=2, skip_p=1.0, skip_hidden=False, scratch=64), DEVICE)
    assert any(r.searched for r in la_nohide.search(env, roots))
    for r in roots:
        r.hidden = False

    # opponent=env lets native monsters run in Rust
    la = Lookahead(env, SearchConfig(sims=6, k=2, chance_seeds=2, skip_p=1.0, scratch=64), DEVICE)
    assert any(r.searched for r in la.search(env, roots))

    # opponent=policy requires a monsters model when monsters act
    la = Lookahead(env, SearchConfig(sims=12, k=2, chance_seeds=1, opponent='policy', skip_p=1.0, scratch=64), DEVICE)
    with pytest.raises(RuntimeError, match='monsters'):
        la.search(env, roots)
    roots = roots_of(env, infos, models, range(6), models)
    assert any(r.searched for r in la.search(env, roots))
    assert la.stats['forward_rows'] > 0


def test_common_seeds_determinism_and_explore_gumbel_diversity():
    env = FakeBatchEnv(4)
    infos = start(env, 4, EXTERNAL, seed=9)
    models = tiny_models(2)
    roots = roots_of(env, infos, models, range(4), models)
    la = Lookahead(env, SearchConfig(sims=6, k=3, chance_seeds=2, skip_p=1.0, scratch=64), DEVICE, seed=5)
    state = la.rng.bit_generator.state
    first = la.search(env, roots, explore=False)
    la.rng.bit_generator.state = state
    again = la.search(env, roots, explore=False)
    for a, b in zip(first, again):
        assert a.row == b.row and a.cands == b.cands
        if a.searched:
            np.testing.assert_allclose(a.q, b.q, atol=1e-6)
            np.testing.assert_allclose(a.target, b.target, atol=1e-6)
            assert a.v_search == pytest.approx(b.v_search, abs=1e-6)

    la_exp = Lookahead(env, SearchConfig(sims=4, k=2, chance_seeds=1, skip_p=1.0, scratch=64), DEVICE, seed=6)
    chosen = set()
    for _ in range(6):
        for res in la_exp.search(env, roots, explore=True):
            if res.searched:
                chosen.add(tuple(res.cands))
    assert len(chosen) > 1


def test_terminal_utilities_and_move_penalty():
    from ember_rl.general_env import MOVE_KIND
    cur = dict(task_end=np.array([1, 1, 1, 2]), winner=np.array([0, 1, -1, -1]), score=np.array([0., 0., 0., .4]))
    assert [Lookahead._terminal(cur, g, 0) for g in range(4)] == [1., -1., 0., .4]
    assert [Lookahead._terminal(cur, g, 1) for g in range(4)] == [-1., 1., 0., -.4]

    env = FakeBatchEnv(6)
    infos = start(env, 6, EXTERNAL, seed=11)
    models = tiny_models(5)
    roots = roots_of(env, infos, models, range(6), models)
    runs = {}
    for penalty in (0.0, 0.25):
        la = Lookahead(env, SearchConfig(sims=3, k=3, chance_seeds=1, skip_p=1.0, scratch=64, move_penalty=penalty),
                       DEVICE, seed=4)
        runs[penalty] = la.search(env, roots)
    moved = 0
    for root, a, b in zip(roots, runs[0.0], runs[0.25]):
        if not a.searched:
            continue
        assert a.cands == b.cands
        for c, row in enumerate(a.cands):
            if root.kinds[row] == MOVE_KIND:
                assert b.q[c] <= a.q[c] - 0.25 + 1e-6
                moved += 1
    assert moved > 0

    class NoMoved(FakeBatchEnv):
        def info(self, slots):
            out = super().info(slots)
            out.pop('moved')
            return out

    for r in roots:
        r.kinds = None
    la = Lookahead(env, SearchConfig(sims=2, k=2, chance_seeds=1, skip_p=1.0, move_penalty=0.1, scratch=32),
                   DEVICE, scratch=NoMoved(32))
    with pytest.raises(ValueError, match='kinds'):
        la.search(env, roots)


def test_search_threads_and_tiny_scratch_safety():
    env = FakeBatchEnv(12, scores=False, max_rounds=12)
    infos = start(env, 12, EXTERNAL)
    models = tiny_models(3)
    roots = roots_of(env, infos, models, range(12), models)
    # Multi-worker threads cleanly process all roots
    la_mt = Lookahead(env, SearchConfig(sims=8, k=4, chance_seeds=2, skip_p=1.0, scratch=128), DEVICE,
                      seed=9, search_threads=2)
    res_mt = la_mt.search(env, roots, explore=True)
    assert len(res_mt) == len(roots) and sum(r.searched for r in res_mt) > 0
    assert la_mt.stats['nodes'] > 0

    # Tiny scratch smaller than sims * chance_seeds must never crash or corrupt slots
    la_tiny = Lookahead(env, SearchConfig(sims=12, k=4, chance_seeds=2, skip_p=1.0, scratch=6), DEVICE, seed=7)
    res_tiny = la_tiny.search(env, roots[:3], explore=False)
    assert len(res_tiny) == 3 and all(0 <= r.row < len(rt.logits) for r, rt in zip(res_tiny, roots[:3]))


def test_search_on_ember_rs_with_dice_rolls():
    ember_rs = pytest.importorskip('ember_rs')
    if not hasattr(ember_rs.BatchEnv, 'fork'):
        pytest.skip('ember_rs without BatchEnv.fork')
    env = ember_rs.BatchEnv(n_slots=4, threads=2, scores=False)
    ids = sorted(r['id'] for r in env.catalog)[::40][:4]
    specs = [EpisodeSpec(e, 0, 11 + k, 21 + k, 0, 0) for k, e in enumerate(ids)]
    info = env.reset(range(4), specs, [HEROES_ONLY] * 4)
    infos = [info_row(info, i) for i in range(4)]
    models = tiny_models(4, env.dims)
    roots = roots_of(env, infos, models, range(4), dict(heroes=models['heroes'], monsters=None))
    before = env.info(range(4))
    la = Lookahead(env, SearchConfig(sims=8, k=4, chance_seeds=2, skip_p=1.0, scratch=64), DEVICE, threads=2)
    results = la.search(env, roots)
    assert all(np.array_equal(before[k], env.info(range(4))[k]) for k in before)
    assert any(r.searched for r in results) and all(0 <= r.row < len(root.logits) for r, root in zip(results, roots))
    la2 = Lookahead(env, SearchConfig(sims=8, k=4, chance_seeds=2, opponent='policy', skip_p=1.0, scratch=64),
                    DEVICE, threads=2)
    roots2 = roots_of(env, infos, models, range(4), models)
    la2.search(env, roots2, explore=True)
    assert la2.stats['forward_rows'] > 0 and la2.stats['max_depth'] >= 2

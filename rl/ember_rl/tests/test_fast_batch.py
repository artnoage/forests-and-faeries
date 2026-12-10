"""Parity and integration tests for fast_batch.py and --pipeline-env."""
from __future__ import annotations

from collections import Counter

import numpy as np
import pytest
import torch

from ember_rl.duel import parser as base_parser, prepare_args
from ember_rl.fake_env import FakeBatchEnv
from ember_rl.fast_batch import (
    PinnedBufferPool,
    PrefetchCollator,
    fast_collate,
    fast_int64_tensor,
    fast_search_targets,
    fast_teacher_logs,
    fast_to_batch,
    plan_micro_batches,
    precompute_teacher_logs,
)
from ember_rl.distill import teacher_kl, teacher_kl_from_log_probs
from ember_rl.general_duel import GeneralTrainer
from ember_rl.general_model import GeneralActorCritic, build_general, collate, general_config, map_transform, split_obs, to_batch
from ember_rl.r37_trainer import R37Trainer, r37_parser


def _make_fake_samples(n: int = 12, scores: bool = True):
    env = FakeBatchEnv(n, scores=scores, feature_version='ember-gen-v3')
    rng = np.random.default_rng(42)
    encs = [row['id'] for row in env.catalog]
    from ember_rl.general_env import EpisodeSpec
    specs = [EpisodeSpec(encs[i % len(encs)], int(rng.integers(1, 10000)), int(rng.integers(1, 10000)),
                         int(rng.integers(1, 10000)), -1, -1) for i in range(n)]
    ctrls = [{'heroes': 'external', 'monsters': 'external'} for _ in range(n)]
    info = env.reset(list(range(n)), specs, ctrls)
    live = [i for i in range(n) if not info['done'][i]]
    obs = env.observe(live)
    return obs, [split_obs(obs, i) for i in range(len(live))]


@pytest.mark.parametrize('device_str', ['cpu'] + (['cuda'] if torch.cuda.is_available() else []))
def test_fast_collate_matches_collate_bit_exact(device_str):
    dev = torch.device(device_str)
    _, samples = _make_fake_samples(10, scores=True)
    pool = PinnedBufferPool(dev, slots=3)

    ref_b = collate(samples, dev, native=False, pin=dev.type == 'cuda')
    got_b = fast_collate(samples, dev, native=False, pool=pool, slot=0)
    assert set(ref_b) == set(got_b)
    for k in ref_b:
        assert ref_b[k].dtype == got_b[k].dtype
        assert torch.equal(ref_b[k].cpu(), got_b[k].cpu()), f'mismatch on {k}'

    ref_b2, ref_n2 = collate(samples, dev, native=True, pin=dev.type == 'cuda')
    got_b2, got_n2 = fast_collate(samples, dev, native=True, pool=pool, slot=1)
    assert set(ref_n2) == set(got_n2)
    for k in ref_b2:
        assert torch.equal(ref_b2[k].cpu(), got_b2[k].cpu()), f'mismatch on {k}'
    for k in ref_n2:
        assert ref_n2[k].dtype == got_n2[k].dtype
        assert torch.equal(ref_n2[k].cpu(), got_n2[k].cpu()), f'mismatch on native {k}'


@pytest.mark.parametrize('device_str', ['cpu'] + (['cuda'] if torch.cuda.is_available() else []))
def test_fast_to_batch_and_stage_parity(device_str):
    dev = torch.device(device_str)
    obs, _ = _make_fake_samples(8, scores=False)
    pool = PinnedBufferPool(dev, slots=2)
    ref = to_batch(obs, dev)
    got1 = fast_to_batch(obs, dev, pool=pool, slot=0)
    got2 = pool.stage_to_device(obs)
    for got in (got1, got2):
        assert set(ref) == set(got)
        for k in ref:
            assert torch.equal(ref[k].cpu(), got[k].cpu())


@pytest.mark.parametrize('device_str', ['cpu'] + (['cuda'] if torch.cuda.is_available() else []))
def test_fast_search_targets_and_prefetch_collator(device_str):
    dev = torch.device(device_str)
    _, raw_samples = _make_fake_samples(12, scores=True)
    wrapped = []
    for i, s in enumerate(raw_samples):
        k = int(s['cand_mask'].shape[0])
        tgt = np.full(k, 1.0 / max(1, k), dtype=np.float32) if i % 2 == 0 else None
        wrapped.append({'obs': s, 'target': tgt})
    chunks = [list(range(i, min(i + 3, len(wrapped)))) for i in range(0, len(wrapped), 3)]
    prefetch = PrefetchCollator(dev, slots=3)

    def pack(chunk, pool, sl):
        b = fast_collate([wrapped[i]['obs'] for i in chunk], dev, native=False, pool=pool, slot=sl)
        tidx = fast_int64_tensor(chunk, dev, pool=pool, slot=sl)
        q = fast_search_targets([wrapped[i] for i in chunk], b['cand_mask'].shape[1], dev, pool=pool, slot=sl)
        return (b, tidx, q)

    seen_chunks = []
    for chunk, b, tidx, q in prefetch.iter_chunks(chunks, pack):
        seen_chunks.append(chunk)
        ref_b = collate([wrapped[i]['obs'] for i in chunk], dev, native=False)
        k_w = ref_b['cand_mask'].shape[1]
        ref_q = np.zeros((len(chunk), k_w), np.float32)
        for row, ci in enumerate(chunk):
            tgt = wrapped[ci]['target']
            if tgt is not None:
                ref_q[row, :len(tgt)] = tgt
        assert tidx.cpu().tolist() == chunk
        assert torch.equal(q.cpu(), torch.from_numpy(ref_q))
        for k in ref_b:
            assert torch.equal(b[k].cpu(), ref_b[k].cpu())
    assert seen_chunks == chunks


@pytest.mark.parametrize('device_str', ['cpu'] + (['cuda'] if torch.cuda.is_available() else []))
def test_precomputed_teacher_kl_matches_exact(device_str):
    dev = torch.device(device_str)
    env = FakeBatchEnv(10, scores=False, feature_version='ember-gen-v3')
    _, raw_samples = _make_fake_samples(10, scores=False)
    samples = [{'obs': s} for s in raw_samples]
    cfg = general_config(env.dims, d_model=32, heads=2, encoder_layers=1, decoder_layers=1, cnn_channels=16, cnn_layers=1)
    teacher = build_general(cfg).to(dev).eval().requires_grad_(False)
    student = build_general(cfg).to(dev).eval()
    pool = PinnedBufferPool(dev, slots=2)

    cached = precompute_teacher_logs(teacher, samples, dev, pool=pool, chunk_size=4)
    chunk = [0, 3, 5, 7]
    batch = fast_collate([samples[i]['obs'] for i in chunk], dev, native=False, pool=pool, slot=0)
    with torch.no_grad():
        logits, _ = student(batch, check=False)
        ref = teacher_kl(teacher, logits, batch)
        tlog = fast_teacher_logs(cached, chunk, batch['cand_mask'].shape[1], dev, pool=pool, slot=1)
        got = teacher_kl_from_log_probs(tlog, logits, batch['cand_mask'])
    # BF16 on CUDA can differ slightly across batch sizes (chunk=4 vs sorted batch), CPU FP32 is <1e-6.
    tol = 1e-2 if dev.type == 'cuda' else 1e-6
    assert abs(float(ref) - float(got)) < tol, f'ref={float(ref)} got={float(got)}'


def test_pipeline_env_general_trainer_with_search(tmp_path):
    argv = [
        '--backend', 'ember',
        '--ember-env', 'fake',
        '--output', str(tmp_path / 'run_gen'),
        '--device', 'cpu',
        '--slots', '8',
        '--eval-slots', '2',
        '--env-threads', '2',
        '--rollout', '16',
        '--minibatch', '8',
        '--micro-batch', '4',
        '--epochs', '1',
        '--d-model', '32',
        '--heads', '2',
        '--encoder-layers', '1',
        '--decoder-layers', '1',
        '--cnn-channels', '16',
        '--cnn-layers', '1',
        '--eval-episodes', '2',
        '--eval-every', '2',
        '--dev-episodes', '2',
        '--allow-uncovered',
        '--max-updates', '2',
        '--pipeline-env',
        '--search', 'sims=4,k=2,chance_seeds=2,scratch=32',
        '--eval-substeps', '2',
    ]
    args = prepare_args(base_parser().parse_args(argv))
    trainer = GeneralTrainer(args)
    assert trainer._lanes is not None and len(trainer._lanes) == 2
    trainer.run()
    assert sum(trainer.updates.values()) >= 2
    assert (tmp_path / 'run_gen' / 'checkpoint.pt').exists()

    # Verify resume works identically with --pipeline-env!
    args2 = prepare_args(base_parser().parse_args(argv + ['--resume', str(tmp_path / 'run_gen' / 'checkpoint.pt'),
                                                          '--max-updates', '4']))
    trainer2 = GeneralTrainer(args2)
    trainer2.run()
    assert sum(trainer2.updates.values()) >= 4


@pytest.mark.parametrize('all_matchups', [False, True])
def test_pipeline_checkpoint_during_eval_resets(tmp_path, all_matchups):
    class StopBeforeLaneReply(R37Trainer):
        def should_end(self, deadline):
            return True

    argv = ['--backend', 'ember', '--ember-env', 'fake', '--output', str(tmp_path), '--device', 'cpu',
            '--slots', '4', '--eval-slots', '2', '--env-threads', '1', '--pipeline-env', '--search', 'off',
            '--eval-episodes', '2', '--dev-episodes', '2', '--eval-tactical', '--allow-uncovered',
            '--d-model', '32', '--heads', '2', '--encoder-layers', '1', '--decoder-layers', '1',
            '--cnn-channels', '16', '--cnn-layers', '1']
    trainer = StopBeforeLaneReply(prepare_args(r37_parser().parse_args(argv)))
    trainer.run()
    payload = torch.load(tmp_path / 'checkpoint.pt', map_location='cpu', weights_only=False)
    state = payload['evaluations'][0]
    jobs = state['unfinished']
    expected = Counter((job['name'], job['spec']) for job in jobs)
    assert len(expected) == sum(expected.values()) == 8

    # Simulate an older save. Recover from another matchup, or from the original spec file
    # when every matchup is short. A finished case must never go back in the queue.
    finished = jobs.pop()
    state['record']['items'][finished['name']] = [finished]
    state['record']['results'][finished['name']] = [('win', 1.)]
    for name in dict.fromkeys(job['name'] for job in list(jobs)):
        jobs.remove(next(job for job in jobs if job['name'] == name))
        if not all_matchups:
            break
    legacy = tmp_path / 'legacy.pt'
    torch.save(payload, legacy)
    resumed = R37Trainer(prepare_args(r37_parser().parse_args(argv + ['--resume', str(legacy)])))
    restored = list(resumed.eval_queue)
    expected.subtract([(finished['name'], finished['spec'])])
    assert Counter((job['name'], job['spec']) for job in restored) == +expected
    assert resumed.eval_rounds[0]['pending'] == len(restored) == 7
    for job in restored:
        team = job['learner_team']
        assert job['controllers'][team] == ('frozen', f'eval-0-{team}')
        assert job['controllers'][team][1] in resumed.policies.frozen


def test_pipeline_env_r37_trainer_with_search(tmp_path):
    argv = [
        '--backend', 'ember',
        '--ember-env', 'fake',
        '--output', str(tmp_path / 'run_r37'),
        '--device', 'cpu',
        '--slots', '8',
        '--eval-slots', '2',
        '--env-threads', '2',
        '--rollout', '16',
        '--minibatch', '8',
        '--micro-batch', '4',
        '--epochs', '1',
        '--d-model', '32',
        '--heads', '2',
        '--encoder-layers', '1',
        '--decoder-layers', '1',
        '--cnn-channels', '16',
        '--cnn-layers', '1',
        '--eval-episodes', '2',
        '--eval-every', '2',
        '--dev-episodes', '2',
        '--allow-uncovered',
        '--max-updates', '2',
        '--pipeline-env',
        '--search', 'sims=4,k=2,chance_seeds=2,scratch=32',
        '--diversify-search-cands',
    ]
    args = prepare_args(r37_parser().parse_args(argv))
    trainer = R37Trainer(args)
    assert trainer._lanes is not None and len(trainer._lanes) == 2
    trainer.run()
    assert sum(trainer.updates.values()) >= 2


@pytest.mark.parametrize('device_str', ['cpu'] + (['cuda'] if torch.cuda.is_available() else []))
def test_expand_map_bit_exact_all_256_values(device_str):
    import torch.nn.functional as F
    dev = torch.device(device_str)
    m = GeneralActorCritic(map_channels=18, relations=6, d_model=32, heads=2,
                           encoder_layers=1, decoder_layers=1, cnn_channels=16, cnn_layers=1).to(dev)
    vals = torch.arange(256, dtype=torch.uint8, device=dev).view(1, 1, 16, 16).expand(2, 18, 16, 16).contiguous()
    dtype = torch.bfloat16 if dev.type == 'cuda' else torch.float32
    u = torch.arange(256, dtype=torch.float32, device=dev)
    luts = []
    for spec in map_transform(18):
        if spec[0] == 'bin':
            luts.append(u.clamp(max=1.)[:, None].to(dtype))
        elif spec[0] == 'onehot':
            luts.append(F.one_hot(u.long().clamp(max=spec[1] - 1), spec[1]).to(dtype))
        elif spec[0] == 'scale':
            luts.append((u.clamp(max=4 * spec[1]) / spec[1])[:, None].to(dtype))
        elif spec[0] == 'cost':
            reach = u < 255
            luts.append(torch.stack([torch.where(reach, u.clamp(max=254) / spec[1], 0.), (~reach).float()], 1).to(dtype))
    ref = torch.cat([luts[c][vals[:, c].long()] for c in range(18)], -1).permute(0, 3, 1, 2)
    got = m._expand_map(vals, dtype)
    assert got.shape == ref.shape and got.dtype == ref.dtype
    assert torch.equal(got, ref), f'max diff={(got.float() - ref.float()).abs().max().item()}'


def test_plan_micro_batches_budgets_and_coverage():
    widths = [20] * 100 + [80] * 60 + [200] * 20 + [360] * 10
    idx = list(range(len(widths)))
    fixed = plan_micro_batches(idx, widths, max_batch=32)
    assert [len(c) for c in fixed] == [32, 32, 32, 32, 32, 30]
    assert [i for c in fixed for i in c] == idx

    adaptive = plan_micro_batches(idx, widths, max_batch=128, max_tokens=8192, max_attn=1_500_000)
    assert [i for c in adaptive for i in c] == idx
    assert len(adaptive[0]) >= 100  # all K=20 rows fit in the first chunk!
    for c in adaptive:
        w = max(widths[i] for i in c)
        assert len(c) <= 128
        if len(c) > 1:
            assert len(c) * w <= 8192
            assert len(c) * w * w <= 1_500_000


@pytest.mark.parametrize('device_str', ['cpu'] + (['cuda'] if torch.cuda.is_available() else []))
def test_cross_decoder_invariants_and_checkpoint_roundtrip(device_str, tmp_path):
    from ember_rl.model import build_model, load_checkpoint, save_checkpoint
    dev = torch.device(device_str)
    env = FakeBatchEnv(4, scores=False, feature_version='ember-gen-v3')
    obs, _ = _make_fake_samples(4, scores=False)
    cfg = general_config(env.dims, d_model=32, heads=2, encoder_layers=1, decoder_layers=2,
                         cnn_channels=16, cnn_layers=1, decoder_kind='cross')
    assert cfg['decoder_kind'] == 'cross'
    cfg_full = general_config(env.dims, d_model=32, heads=2, encoder_layers=1, decoder_layers=2,
                              cnn_channels=16, cnn_layers=1, decoder_kind='full')
    assert 'decoder_kind' not in cfg_full

    model = build_general(cfg).to(dev).eval()
    batch = to_batch(obs, dev)
    with torch.no_grad():
        logits, values = model(batch)

        # 1. Permutation equivariance over legal candidates
        k = batch['cand_mask'].shape[1]
        perm = torch.randperm(k, device=dev)
        b_perm = dict(batch)
        for name in ('cands', 'cand_ids', 'cand_tgt', 'cand_tgt_n', 'cand_cell', 'cand_mask'):
            b_perm[name] = batch[name][:, perm]
        logits_p, values_p = model(b_perm)
        ref_p = logits[:, perm]
        valid = b_perm['cand_mask']
        tol = 2e-2 if dev.type == 'cuda' else 1e-5
        assert (logits_p[valid] - ref_p[valid]).abs().max().item() < tol
        assert (values_p - values).abs().max().item() < tol

        # 2. Padding invariance: appending extra masked candidates changes legal logits by 0
        b_pad = dict(batch)
        b_pad['cands'] = torch.cat([batch['cands'], torch.randn_like(batch['cands'][:, :3])], dim=1)
        b_pad['cand_ids'] = torch.cat([batch['cand_ids'], torch.full_like(batch['cand_ids'][:, :3], -1)], dim=1)
        b_pad['cand_tgt'] = torch.cat([batch['cand_tgt'], torch.full_like(batch['cand_tgt'][:, :3], -1)], dim=1)
        b_pad['cand_tgt_n'] = torch.cat([batch['cand_tgt_n'], torch.zeros_like(batch['cand_tgt_n'][:, :3])], dim=1)
        b_pad['cand_cell'] = torch.cat([batch['cand_cell'], torch.full_like(batch['cand_cell'][:, :3], -1)], dim=1)
        b_pad['cand_mask'] = torch.cat([batch['cand_mask'], torch.zeros_like(batch['cand_mask'][:, :3])], dim=1)
        logits_pad, _ = model(b_pad)
        assert (logits_pad[:, :k][batch['cand_mask']] - logits[batch['cand_mask']]).abs().max().item() < tol

    # 3. Checkpoint save & reload roundtrip
    ckpt = tmp_path / 'cross.pt'
    save_checkpoint(ckpt, model, extra={'feature_version': 'ember-gen-v3'})
    payload = torch.load(ckpt, map_location='cpu', weights_only=False)
    reloaded = build_model(payload['model_config']).to(dev).eval()
    load_checkpoint(ckpt, reloaded, restore_rng=False, expected_feature_version='ember-gen-v3')
    assert reloaded.decoder_kind == 'cross'
    with torch.no_grad():
        logits2, values2 = reloaded(batch)
        assert torch.equal(logits2[batch['cand_mask']], logits[batch['cand_mask']])
        assert torch.equal(values2, values)


def test_parse_opp_search_ladder():
    from ember_rl.r37_trainer import parse_opp_search_ladder
    stages = parse_opp_search_ladder(
        '0.15:sims=4,k=2,chance_seeds=1; 0.80:sims=16,k=6,chance_seeds=2,skip_p=0.9',
        move_penalty=0.001, default_scratch=512,
    )
    assert len(stages) == 2
    p0, c0 = stages[0]
    p1, c1 = stages[1]
    assert p0 == pytest.approx(0.15) and c0.sims == 4 and c0.k == 2 and c0.chance_seeds == 1
    assert c0.skip_p == pytest.approx(0.92) and c0.scratch == 512 and c0.move_penalty == pytest.approx(0.001)
    assert p1 == pytest.approx(0.80) and c1.sims == 16 and c1.k == 6 and c1.chance_seeds == 2 and c1.skip_p == pytest.approx(0.9)
    with pytest.raises(ValueError):
        parse_opp_search_ladder('1.5:sims=4,k=2')
    with pytest.raises(ValueError):
        parse_opp_search_ladder('bad-stage')


def test_lookahead_per_call_cfg_and_isolated_stats():
    from collections import Counter
    from ember_rl.search import Lookahead, Root, SearchConfig
    env = FakeBatchEnv(4, scores=False, feature_version='ember-gen-v3')
    cfg = general_config(env.dims, d_model=32, heads=2, encoder_layers=1, decoder_layers=1,
                         cnn_channels=16, cnn_layers=1)
    h_model = build_general(cfg).eval()
    m_model = build_general(cfg).eval()
    from ember_rl.general_env import EpisodeSpec
    info = env.reset(
        np.arange(4, dtype=np.int32),
        [EpisodeSpec(f'fake-train-{i}', i, i, i, -1, -1) for i in range(4)],
        [dict(heroes='external', monsters='external')] * 4,
    )
    obs = env.observe(np.arange(4, dtype=np.int32))
    base_cfg = SearchConfig(sims=8, k=4, chance_seeds=2, scratch=64, skip_p=1.0)
    la = Lookahead(env, base_cfg, torch.device('cpu'), seed=11)
    roots = []
    for s in range(4):
        legal = int(obs['cand_mask'][s].sum())
        team = 'heroes' if int(info['team'][s]) == 0 else 'monsters'
        roots.append(Root(slot=s, team=team, logits=np.zeros(legal, dtype=np.float32), value=0.0,
                          round=int(info['round'][s]), actor=int(info['actor'][s]),
                          potential=float(info['potential'][s]),
                          models={'heroes': h_model, 'monsters': m_model},
                          controllers={'heroes': 'external', 'monsters': 'external'},
                          kinds=obs['cand_ids'][s, :legal, 0]))
    custom = Counter()
    override = SearchConfig(sims=4, k=2, chance_seeds=1, scratch=64, skip_p=1.0)
    results = la.search(env, roots, explore=False, cfg=override, stats=custom)
    assert len(results) == 4
    assert sum(la.stats.values()) == 0          # default stats stayed completely clean
    assert custom['roots'] == 4 and custom['searched'] > 0
    assert custom['forks'] > 0 and custom['deterministic_edges'] + custom['stochastic_edges'] > 0


def test_opp_search_ladder_e2e_promotion_and_resume(tmp_path):
    import json
    from ember_rl.model import save_checkpoint
    env = FakeBatchEnv(4, scores=False, feature_version='ember-gen-v3')
    cfg = general_config(env.dims, d_model=32, heads=2, encoder_layers=1, decoder_layers=1,
                         cnn_channels=16, cnn_layers=1)
    hof_dir = tmp_path / 'hof_c1'
    hof_dir.mkdir()
    for team in ('heroes', 'monsters'):
        save_checkpoint(hof_dir / f'best-{team}.pt', build_general(cfg).eval(),
                        extra={'feature_version': 'ember-gen-v3', 'team': team})

    out = tmp_path / 'run_boss'
    ladder = '1.0:sims=4,k=2,chance_seeds=1,skip_p=1.0;1.0:sims=8,k=3,chance_seeds=2,skip_p=1.0'
    argv = [
        '--backend', 'ember', '--ember-env', 'fake', '--feature-version', 'ember-gen-v3',
        '--output', str(out), '--device', 'cpu',
        '--slots', '8', '--eval-slots', '2', '--env-threads', '2',
        '--rollout', '16', '--minibatch', '8', '--micro-batch', '4', '--epochs', '1',
        '--d-model', '32', '--heads', '2', '--encoder-layers', '1', '--decoder-layers', '1',
        '--cnn-channels', '16', '--cnn-layers', '1',
        '--eval-episodes', '2', '--eval-every', '2', '--dev-episodes', '2', '--allow-uncovered',
        '--max-updates', '2', '--pipeline-env', '--search', 'off',
        '--self-play-prob', '0', '--native-prob', '0', '--hof-share', '1.0',
        '--seed-pool-heroes', str(hof_dir / 'best-heroes.pt'),
        '--seed-pool-monsters', str(hof_dir / 'best-monsters.pt'),
        '--opp-search-ladder', ladder, '--opp-search-target', 'hof',
        '--opp-search-promote-wr', '0.50', '--opp-search-min-games', '2', '--opp-search-scratch', '32',
    ]
    args = prepare_args(r37_parser().parse_args(argv))
    trainer = R37Trainer(args)
    trainer.run()
    assert trainer._opp_search_stats['roots'] > 0
    assert trainer._opp_search_stats['forks'] > 0

    # Force deterministic adaptive promotion on heroes only and verify independent team state + resume!
    boss_m = trainer._hof_pool['monsters'][0]
    ctrls = {'heroes': ('learner', 'heroes'), 'monsters': ('pool', 'monsters', boss_m[0], boss_m[1])}
    win_info = dict(terminated=True, truncated=False, task_end='native', winner='heroes', score=1.0)
    trainer._opp_search_state['heroes'].update(level=0, stage_games=0, ema_wr=0.5)
    trainer._opp_search_state['monsters'].update(level=0, stage_games=0, ema_wr=0.5)
    trainer.record_opponent(ctrls, win_info)
    assert trainer._opp_search_state['heroes']['level'] == 0
    trainer.record_opponent(ctrls, win_info)
    assert trainer._opp_search_state['heroes']['level'] == 1
    assert trainer._opp_search_state['heroes']['stage_games'] == 0
    assert trainer._opp_search_state['monsters']['level'] == 0
    trainer.save(reason='test')

    rows = [json.loads(l) for l in (out / 'metrics.jsonl').read_text().splitlines() if l.strip()]
    assert any(r.get('type') == 'opp_search_promote' and r.get('team') == 'heroes' and r.get('to_level') == 1 for r in rows)

    args2 = prepare_args(r37_parser().parse_args(argv + ['--resume', str(out / 'checkpoint.pt'), '--max-updates', '3']))
    trainer2 = R37Trainer(args2)
    assert trainer2._opp_search_state['heroes']['level'] == 1
    assert trainer2._opp_search_state['monsters']['level'] == 0
    assert trainer2._opp_search_stats['forks'] == trainer._opp_search_stats['forks']
    trainer2.run()
    assert sum(trainer2.updates.values()) >= 3

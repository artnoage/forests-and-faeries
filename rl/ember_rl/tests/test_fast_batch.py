"""Parity and integration tests for fast_batch.py and --pipeline-env."""
from __future__ import annotations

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
        '--search', 'k=2,seeds=2,horizon=turns:1,scratch=16',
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
        '--search', 'k=2,seeds=2,horizon=turns:1,scratch=16',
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

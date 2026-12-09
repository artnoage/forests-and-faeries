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
    precompute_teacher_logs,
)
from ember_rl.distill import teacher_kl, teacher_kl_from_log_probs
from ember_rl.general_model import build_general, general_config
from ember_rl.general_duel import GeneralTrainer, search_targets
from ember_rl.general_model import collate, split_obs, to_batch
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
        ref_q = search_targets([wrapped[i] for i in chunk], ref_b['cand_mask'].shape[1], dev, pin=False)
        assert tidx.cpu().tolist() == chunk
        assert torch.equal(q.cpu(), ref_q.cpu())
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

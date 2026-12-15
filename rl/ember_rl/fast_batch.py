"""Zero-allocation pinned staging and async CPU->GPU prefetch collation for PPO updates & search."""
from __future__ import annotations

import queue
import threading
from typing import Callable, Iterable, Mapping, Sequence

import numpy as np
import torch
from torch import Tensor

from ember_rl.observation_window import HISTORY_INPUTS, INFERENCE_HISTORY_INPUTS
from ember_rl.general_env import (
    CAND_FIELDS,
    CREATURE_FIELDS,
    MODEL_INPUTS,
    MOVE_KIND,
    NATIVE_FIELDS,
    PAIR_FIELDS,
)

BATCH_INPUTS = MODEL_INPUTS + HISTORY_INPUTS
INFERENCE_INPUTS = MODEL_INPUTS + INFERENCE_HISTORY_INPUTS

_FILL = {'cand_ids': -1, 'creature_ids': -1, 'cand_tgt': -1, 'cand_cell': -1}


def _record_stream(obj, stream) -> None:
    """Recursively register `stream` on every CUDA tensor in `obj` (PyTorch cross-stream safety)."""
    if isinstance(obj, Tensor):
        if obj.is_cuda:
            obj.record_stream(stream)
    elif isinstance(obj, dict):
        for v in obj.values():
            _record_stream(v, stream)
    elif isinstance(obj, (tuple, list)):
        for v in obj:
            _record_stream(v, stream)


class PinnedBufferPool:
    """Alternating pre-allocated page-locked host staging buffers (`slots` deep).

    Eliminates per-micro-batch `cudaHostAlloc` / `cudaFreeHost` overhead and turns
    every H2D transfer into a genuine asynchronous DMA copy.
    """

    def __init__(self, device, slots: int = 3):
        self.device = torch.device(device)
        self.pin = self.device.type == 'cuda'
        self.slots = max(1, int(slots))
        self._bufs: list[dict[tuple[str, str], Tensor]] = [{} for _ in range(self.slots)]
        self._events: list[torch.cuda.Event | None] = [None] * self.slots
        self._cursor = 0

    def stage_to_device(
        self,
        obs: Mapping[str, np.ndarray],
        fields: Sequence[str] = INFERENCE_INPUTS,
    ) -> dict[str, Tensor]:
        """Async H2D copy using the next safe pinned host slot on the current CUDA stream."""
        if not self.pin:
            return fast_to_batch(obs, self.device, fields=fields)
        sl = self._cursor % self.slots
        self._cursor += 1
        prev = self._events[sl]
        if prev is not None:
            prev.synchronize()
        batch = fast_to_batch(obs, self.device, pool=self, slot=sl, fields=fields)
        ev = torch.cuda.Event()
        ev.record(torch.cuda.current_stream(self.device))
        self._events[sl] = ev
        return batch

    def get(self, slot: int, name: str, shape: tuple[int, ...], np_dtype) -> tuple[Tensor, np.ndarray]:
        dtype_key = str(np.dtype(np_dtype))
        key = (name, dtype_key)
        table = self._bufs[slot % self.slots]
        t = table.get(key)
        need = int(np.prod(shape)) if shape else 1
        if t is None or t.numel() < need:
            # Grow slightly above need (1.25x) to avoid repeated reallocs when K/N grows.
            alloc = max(need, int(need * 1.25) + 64)
            torch_dtype = torch.from_numpy(np.empty(0, dtype=np_dtype)).dtype
            t = torch.empty(alloc, dtype=torch_dtype, pin_memory=self.pin)
            table[key] = t
        view = t[:need].view(shape)
        return view, view.numpy()


def fast_int64_tensor(
    values: Sequence[int] | np.ndarray,
    device='cpu',
    *,
    pool: PinnedBufferPool | None = None,
    slot: int = 0,
    name: str = '_tidx',
) -> Tensor:
    """Copy a 1-D int64 index array to `device` using reusable pinned staging when on CUDA."""
    dev = torch.device(device)
    arr = np.asarray(values, dtype=np.int64)
    if pool is None or dev.type != 'cuda':
        return torch.from_numpy(np.ascontiguousarray(arr)).to(dev, non_blocking=True)
    ht, hnp = pool.get(slot, name, arr.shape, np.int64)
    np.copyto(hnp, arr)
    return ht.to(dev, non_blocking=True)


def fast_search_targets(
    samples: Sequence[Mapping[str, object]],
    k: int,
    device='cpu',
    *,
    pool: PinnedBufferPool | None = None,
    slot: int = 0,
) -> Tensor:
    """[B, K] float32 search policy targets via reusable pinned staging (bit-identical to search_targets)."""
    dev = torch.device(device)
    shape = (len(samples), k)
    if pool is not None and dev.type == 'cuda':
        ht, q = pool.get(slot, '_search_targets', shape, np.float32)
        q.fill(0.0)
    else:
        q = np.zeros(shape, np.float32)
        ht = torch.from_numpy(q)
    for row, sample in enumerate(samples):
        target = sample.get('target')
        if target is not None:
            q[row, :len(target)] = target
    return ht.to(dev, non_blocking=True)


def fast_teacher_logs(
    cached_logs: Sequence[np.ndarray],
    indices: Sequence[int],
    k: int,
    device='cpu',
    *,
    pool: PinnedBufferPool | None = None,
    slot: int = 0,
) -> Tensor:
    """[B, K] float32 zero-padded precomputed teacher masked log-probs via reusable pinned staging."""
    dev = torch.device(device)
    shape = (len(indices), k)
    if pool is not None and dev.type == 'cuda':
        ht, out = pool.get(slot, '_teacher_log', shape, np.float32)
        out.fill(0.0)
    else:
        out = np.zeros(shape, np.float32)
        ht = torch.from_numpy(out)
    for row, idx in enumerate(indices):
        arr = cached_logs[idx]
        out[row, :arr.shape[0]] = arr
    return ht.to(dev, non_blocking=True)


def plan_micro_batches(
    idx: Sequence[int],
    cand_widths: Sequence[int],
    *,
    max_batch: int,
    max_tokens: int = 0,
    max_attn: int = 0,
) -> list[list[int]]:
    """Partition `idx` (sorted ascending by candidate width K) into VRAM-bounded micro-batches.

    When `max_tokens <= 0` and `max_attn <= 0`, returns exact fixed-size chunks of `max_batch`.
    Otherwise packs narrow-K rows into large batches while automatically shrinking wide-K batches
    so `count <= max_batch`, `count * widest_k <= max_tokens`, and `count * widest_k^2 <= max_attn`.
    """
    n = len(idx)
    if n == 0:
        return []
    cap_b = max(1, int(max_batch))
    if max_tokens <= 0 and max_attn <= 0:
        return [list(idx[o:o + cap_b]) for o in range(0, n, cap_b)]
    chunks: list[list[int]] = []
    start = 0
    widest = 0
    for pos, sample_i in enumerate(idx):
        k = max(1, int(cand_widths[sample_i]))
        w = max(widest, k)
        cnt = pos - start + 1
        over = cnt > cap_b
        if not over and max_tokens > 0 and cnt * w > max_tokens:
            over = True
        if not over and max_attn > 0 and cnt * w * w > max_attn:
            over = True
        if pos > start and over:
            chunks.append(list(idx[start:pos]))
            start = pos
            widest = k
        else:
            widest = w
    chunks.append(list(idx[start:n]))
    return chunks


@torch.no_grad()
def precompute_teacher_logs(
    teacher,
    samples: Sequence[Mapping[str, object]],
    device,
    *,
    pool: PinnedBufferPool | None = None,
    chunk_size: int = 192,
    chunk_tokens: int = 16384,
    chunk_attn: int = 3_200_000,
) -> list[np.ndarray]:
    """Compute frozen teacher masked_log_softmax once per update in width-sorted token-budgeted chunks.

    Eliminates (epochs - 1)x redundant teacher forward passes and 3 host-GPU syncs per micro-batch.
    """
    from ember_rl.distill import masked_log_softmax
    from ember_rl.general_model import GeneralActorCritic

    if teacher.training or any(p.requires_grad for p in teacher.parameters()):
        raise ValueError('Teacher must be frozen and in eval mode')
    dev = torch.device(device)
    fast_check = type(teacher) is GeneralActorCritic
    n = len(samples)
    widths = [int(s['obs']['cand_mask'].shape[0]) for s in samples]
    order = sorted(range(n), key=widths.__getitem__)
    chunks = plan_micro_batches(order, widths, max_batch=max(1, int(chunk_size)),
                                max_tokens=chunk_tokens, max_attn=chunk_attn)
    out: list[np.ndarray | None] = [None] * n
    finite_flags = []
    sl = 0
    for chunk in chunks:
        batch = fast_collate([samples[i]['obs'] for i in chunk], dev, native=False,
                             pool=pool, slot=sl if pool is not None else 0)
        sl = (sl + 1) % pool.slots if pool is not None else 0
        logits, _ = teacher(batch, check=False) if fast_check else teacher(batch)
        tlog = masked_log_softmax(logits, batch['cand_mask'])
        finite_flags.append(torch.isfinite(tlog).all())
        tlog_np = tlog.cpu().numpy()
        for row, idx in enumerate(chunk):
            out[idx] = tlog_np[row, :widths[idx]].copy()
    if finite_flags and not bool(torch.stack(finite_flags).all()):
        raise FloatingPointError('Nonfinite teacher KL')
    if dev.type == 'cuda':
        torch.cuda.empty_cache()
    return out  # type: ignore[return-value]


def fast_to_batch(
    obs: Mapping[str, np.ndarray],
    device='cpu',
    *,
    pool: PinnedBufferPool | None = None,
    slot: int = 0,
    fields: Sequence[str] = INFERENCE_INPUTS,
) -> dict[str, Tensor]:
    """Copy a batched numpy observation onto `device` via reusable pinned staging when CUDA."""
    dev = torch.device(device)
    if pool is None or dev.type != 'cuda':
        return {
            name: torch.from_numpy(np.ascontiguousarray(obs[name])).to(dev, non_blocking=True)
            for name in fields if name in obs
        }
    out: dict[str, Tensor] = {}
    for name in fields:
        if name not in obs:
            continue
        arr = obs[name]
        host_t, host_np = pool.get(slot, name, arr.shape, arr.dtype)
        np.copyto(host_np, arr)
        out[name] = host_t.to(dev, non_blocking=True)
    return out


def fast_collate(
    samples: Sequence[Mapping[str, np.ndarray]],
    device='cpu',
    *,
    native: bool = False,
    pin: bool = False,
    pool: PinnedBufferPool | None = None,
    slot: int = 0,
):
    """Pad per-sample observations to the batch's widest K and N (uses reusable pinned buffers when `pool` is given)."""
    if not samples:
        raise ValueError('cannot collate an empty batch')
    dev = torch.device(device)
    b = len(samples)
    k = max(s['cand_mask'].shape[0] for s in samples)
    n = max(1, max(s['creature_mask'].shape[0] for s in samples))
    first0 = samples[0]
    inputs = tuple(name for name in BATCH_INPUTS if name in first0)
    fields = inputs + (NATIVE_FIELDS if native else ())
    use_pool = pool is not None and dev.type == 'cuda'
    pin_one_shot = (not use_pool) and pin and dev.type == 'cuda'

    host_tensors: dict[str, Tensor] = {}
    for name in fields:
        first = first0[name]
        dtype = np.int64 if name == 'native_choice' else first.dtype
        if name in CAND_FIELDS or name in CREATURE_FIELDS:
            width = k if name in CAND_FIELDS else n
            shape = (b, width) + first.shape[1:]
            fill = _FILL.get(name, 0)
            if use_pool:
                ht, arr = pool.get(slot, name, shape, dtype)
            else:
                arr = np.empty(shape, dtype=dtype)
                ht = torch.from_numpy(arr)
            arr.fill(fill)
            for i, s in enumerate(samples):
                val = s[name]
                arr[i, :val.shape[0]] = val
        elif name in PAIR_FIELDS:
            shape = (b, n, n) + first.shape[2:]
            if use_pool:
                ht, arr = pool.get(slot, name, shape, dtype)
            else:
                arr = np.empty(shape, dtype=dtype)
                ht = torch.from_numpy(arr)
            arr.fill(0)
            for i, s in enumerate(samples):
                val = s[name]
                arr[i, :val.shape[0], :val.shape[1]] = val
        else:
            shape = (b,) + first.shape
            if use_pool:
                ht, arr = pool.get(slot, name, shape, dtype)
            else:
                arr = np.empty(shape, dtype=dtype)
                ht = torch.from_numpy(arr)
            for i, s in enumerate(samples):
                arr[i] = s[name]
        host_tensors[name] = ht.pin_memory() if pin_one_shot else ht

    batch = {name: host_tensors[name].to(dev, non_blocking=True) for name in inputs}
    if not native:
        return batch
    targets = dict(
        native_raw=host_tensors['native_raw'].to(dev, non_blocking=True),
        native_dropped=host_tensors['native_dropped'].to(dev, non_blocking=True),
        native_choice=host_tensors['native_choice'].to(dev, non_blocking=True),
        is_move=batch['cand_ids'][..., 0] == MOVE_KIND,
    )
    return batch, targets


class PrefetchCollator:
    """Overlaps micro-batch CPU collation + H2D DMA on a dedicated CUDA copy stream with GPU PPO backward.

    Uses a ring of `slots` (>=3) pinned staging buffers synchronized by CUDA events:
    - The worker syncs the previous H2D copy event of `slot` before refilling host memory `slot`.
    - The consumer issues a non-blocking `compute_stream.wait_event(done_ev)` and `record_stream`
      on every CUDA tensor, so the main thread never stalls on host for H2D DMA.
    """

    def __init__(self, device, slots: int = 3):
        self.device = torch.device(device)
        self.is_cuda = self.device.type == 'cuda'
        self.slots = max(2, int(slots))
        self.pool = PinnedBufferPool(self.device, slots=self.slots)
        self.copy_stream = torch.cuda.Stream(device=self.device) if self.is_cuda else None

    def iter_chunks(
        self,
        chunks: Sequence[Sequence[int]],
        pack_fn: Callable[[Sequence[int], PinnedBufferPool, int], tuple],
    ) -> Iterable[tuple]:
        """Yield `(chunk, *packed)` with background collation & async H2D copy."""
        if not chunks:
            return
        if not self.is_cuda or len(chunks) <= 1:
            for i, chunk in enumerate(chunks):
                yield chunk, *pack_fn(chunk, self.pool, i % self.slots)
            return

        # Bounded queue of size (slots - 1) keeps at least one slot strictly free for the worker
        # while the consumer processes the current item, and `slot_ev[sl]` ensures the previous H2D
        # DMA from pinned host buffer `sl` finished before the worker overwrites it.
        q: queue.Queue = queue.Queue(maxsize=self.slots - 1)
        slot_ev: list[torch.cuda.Event | None] = [None] * self.slots
        stop = threading.Event()
        err: list[BaseException] = []

        def worker():
            try:
                for step, chunk in enumerate(chunks):
                    if stop.is_set():
                        return
                    sl = step % self.slots
                    prev = slot_ev[sl]
                    if prev is not None:
                        prev.synchronize()
                    if stop.is_set():
                        return
                    with torch.cuda.stream(self.copy_stream):
                        packed = pack_fn(chunk, self.pool, sl)
                        done_ev = torch.cuda.Event()
                        done_ev.record(self.copy_stream)
                    slot_ev[sl] = done_ev
                    while not stop.is_set():
                        try:
                            q.put((chunk, packed, done_ev), timeout=0.05)
                            break
                        except queue.Full:
                            continue
            except BaseException as exc:
                err.append(exc)
            finally:
                while True:
                    try:
                        q.put(None, timeout=0.05)
                        break
                    except queue.Full:
                        if stop.is_set():
                            break

        t = threading.Thread(target=worker, daemon=True, name='ppo-prefetch')
        t.start()
        compute_stream = torch.cuda.current_stream(self.device)
        try:
            while True:
                item = q.get()
                if item is None:
                    break
                chunk, packed, done_ev = item
                compute_stream.wait_event(done_ev)
                _record_stream(packed, compute_stream)
                yield chunk, *packed
            if err:
                raise err[0]
        finally:
            stop.set()
            # Drain queue so worker can exit promptly if blocked on q.put.
            while t.is_alive():
                try:
                    q.get_nowait()
                except queue.Empty:
                    t.join(timeout=0.05)
            # Ensure all in-flight copy_stream events finish before pool buffers could be touched again.
            if self.copy_stream is not None:
                self.copy_stream.synchronize()

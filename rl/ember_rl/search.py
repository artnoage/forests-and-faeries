"""Batched Stochastic Gumbel-MCTS on forks of `BatchEnv` games.

Replaces flat 1-level greedy rollouts with a real multi-ply adversarial search tree
adapted for stochastic 5e tactical combat (paired dice outcomes, deterministic vs. dice
steps, multi-step creature turns, and 50-300 legal actions):

1. Root Gumbel Sequential Halving (Danihelka et al., 2022):
   - Prior is softmax(root.logits). Skips trivial roots (L <= 1, prior.max() >= skip_p)
     and roots with hidden enemy tokens (when skip_hidden=True, preventing fork peeking).
   - Selects initial m = min(k, sims, L) candidates via Gumbel-top-k (explore=True) or
     top-k prior (explore=False), optionally diversifying across action kinds first.
   - Splits `sims` simulations across Sequential Halving phases (e.g. 8 -> 4 -> 2),
     pruning weak candidates early and focusing tree depth on the real contenders.
2. Multi-Ply Adversarial Tree (Batched Minimax PUCT):
   - Every simulation descends from a root candidate through expanded interior nodes:
     own-team nodes maximize root utility (discovering Move -> Action -> Bonus combos);
     enemy-team nodes minimize root utility (actively searching minimax counter-moves).
   - Interior nodes expand in lock-step waves across all roots in a chunk using batched
     `BatchEnv.fork` + `step` + one batched GPU `(logits, value)` pass per wave.
3. Exact Stochastic vs. Deterministic Handling (via Rust `info['dice_rolls']`):
   - Every decision node draws `chance_seeds` paired dice seeds (common random numbers
     shared across all sibling actions of that node).
   - When stepping an unexpanded edge consumes 0 dice (Move, Dash, Dodge, End Turn), it
     creates 1 deterministic child node (zero wasted duplicate forks).
   - When stepping consumes >= 1 die (Attack, Spell, Save, Opportunity Attack), it
     expands `chance_seeds` paired dice outcomes in parallel, immediately backs up their
     mean value (eliminating single-crit hijacking), and traverses chance children round-
     robin on subsequent visits.
4. Policy & Value Improvement Targets:
   - Uses scale-normalized Gumbel transformation sigma(q) = (c_visit + max_n) * c_scale * q
     with completed Q-values (v_mix) for `Result.target`, and exposes the minimax tree root
     value `Result.v_search` for critic training.
"""
from __future__ import annotations

import math
import threading
import time
from collections import Counter, defaultdict
from collections.abc import Mapping, Sequence
from contextlib import nullcontext
from dataclasses import dataclass, field, fields, replace
from typing import Any

import numpy as np

from ember_rl.general_env import MOVE_KIND, TEAM_CODE, TEAMS
from ember_rl.observation_window import advance, attach_search_history, remember

HIDDEN_FEATURE = 98     # creature token `hidden` (ember-rs encode.rs CREATURE_FEATURES; enemy = 2)


@dataclass(frozen=True)
class SearchConfig:
    sims: int = 16              # tree simulations per root across Sequential Halving phases
    k: int = 8                  # initial root candidates (narrowed by Sequential Halving)
    chance_seeds: int = 2       # paired dice outcomes averaged when a step rolls >= 1 die (0 dice -> 1)
    interior_k: int = 8         # top prior actions considered at interior decision nodes
    c_visit: float = 8.0        # Gumbel AlphaZero sigma(q) visit offset
    c_scale: float = 0.5        # Gumbel AlphaZero sigma(q) scale factor
    c_puct: float = 1.5         # interior minimax PUCT exploration constant
    skip_p: float = 0.95        # skip search when top prior probability >= this (1.0: always search)
    min_mass: float = 1.0       # stop adding root candidates once prior mass reaches this (>= 2 kept)
    skip_hidden: bool = True    # skip search when an enemy token is flagged hidden (no oracle peeking)
    opponent: str = 'env'       # env: keep game/root controllers; policy: model native teams with root.models
    scratch: int = 4096         # scratch env slots for batched tree expansion
    max_depth: int = 64         # safety cap on tree depth per simulation
    move_penalty: float = 0.0   # cost per own-team square walked (in return units)

    def __post_init__(self):
        if self.sims < 1 or self.k < 1 or self.chance_seeds < 1 or self.interior_k < 1:
            raise ValueError('sims, k, chance_seeds and interior_k must be >= 1')
        if self.scratch < 2 or self.max_depth < 1:
            raise ValueError('scratch must be >= 2 and max_depth >= 1')
        if self.c_visit < 0 or self.c_scale < 0 or self.c_puct < 0 or self.move_penalty < 0:
            raise ValueError('c_visit, c_scale, c_puct and move_penalty must be >= 0')
        if self.opponent not in ('env', 'policy'):
            raise ValueError("opponent must be 'env' or 'policy'")

    def to_text(self) -> str:
        parts = []
        for f in fields(self):
            val = getattr(self, f.name)
            if isinstance(val, bool):
                val = 'true' if val else 'false'
            parts.append(f'{f.name}={val}')
        return ','.join(parts)


def parse_search(text: str | None, base: SearchConfig | None = None) -> SearchConfig | None:
    """'sims=16,k=8,chance_seeds=2' -> SearchConfig (unnamed fields keep `base` or defaults)."""
    if text is None or text in ('', 'off', 'none'):
        return None
    base = base or SearchConfig()
    valid = {f.name for f in fields(SearchConfig)}
    values = {}
    for part in text.split(','):
        part = part.strip()
        if not part:
            continue
        name, sep, value = part.partition('=')
        name = name.strip().replace('-', '_')
        if not sep or name not in valid:
            raise ValueError(f'bad search option {part!r}; options: {", ".join(sorted(valid))}')
        default = getattr(base, name)
        v = value.strip()
        if isinstance(default, bool):
            lv = v.lower()
            if lv in ('1', 'true', 'yes', 'on'):
                values[name] = True
            elif lv in ('0', 'false', 'no', 'off'):
                values[name] = False
            else:
                raise ValueError(f'bad boolean for {name}: {v!r}')
        elif isinstance(default, int):
            values[name] = int(v)
        elif isinstance(default, float):
            values[name] = float(v)
        else:
            values[name] = v
    return replace(base, **values)


@dataclass
class Root:
    """One decision to search: slot `slot` of the main env, pending decision of `team`."""
    slot: int
    team: str
    logits: np.ndarray            # prior logits over the legal rows (length L, End Turn last)
    value: float                  # V_team(root observation)
    round: int
    actor: int
    potential: float              # heroes-perspective potential at the root (info['potential'])
    models: Mapping[str, Any]     # team -> policy/value network (None: env plays that team natively)
    controllers: Mapping | None = None   # fork controllers (None: keep the game's)
    hidden: bool = False          # an enemy token in the root observation is flagged hidden
    kinds: np.ndarray | None = None   # action kind per legal row (for kind diversification / move_penalty)
    frames: tuple | None = None  # own seat only, through the root decision
    policy_shortlist: bool = False   # learner override, even when opponents share this Lookahead


@dataclass
class Result:
    row: int                      # chosen legal row
    searched: bool
    prior: np.ndarray             # softmax of the root logits
    cands: list = field(default_factory=list)     # searched root candidate rows
    q: np.ndarray | None = None   # minimax tree Q-value per candidate (root team's terms)
    visits: np.ndarray | None = None              # simulation visit counts per candidate
    target: np.ndarray | None = None              # improved policy over all legal rows (searched roots)
    v_root: float = 0.0           # V + sign * potential at the root (root team's terms)
    v_search: float = 0.0         # minimax tree root value (v_mix, same coordinate as v_root)


def softmax(x: np.ndarray) -> np.ndarray:
    z = np.exp(x - np.max(x))
    return z / z.sum()


def scratch_like(env, n_slots: int, threads: int | None = None):
    """An empty env for forks with `env`'s content and configuration (ember_rs or FakeBatchEnv)."""
    from ember_rl.fake_env import FakeBatchEnv
    if isinstance(env, FakeBatchEnv):
        c = env.cfg
        return FakeBatchEnv(n_slots, scores=env.scores, objective=c['objective'], max_rounds=c['max_rounds'],
                            standing_weight=c['standing_weight'], max_steps=c['max_steps'],
                            feature_version=env.feature_version, moves=getattr(env, 'moves', 'step'))
    import ember_rs
    extra = {'feature_version': env.feature_version} if hasattr(ember_rs, 'FEATURE_VERSIONS') else {}
    if getattr(env, 'moves', 'step') != 'step':
        extra['moves'] = env.moves
    if hasattr(env, 'rule_version') and 'rule_version' in (getattr(ember_rs.BatchEnv, '__text_signature__', None) or ''):
        extra['rule_version'] = env.rule_version
    return ember_rs.BatchEnv(n_slots=n_slots, content=env.content, threads=threads or env.threads, scores=env.scores,
                             objective=env.objective, max_rounds=env.max_rounds, standing_weight=env.standing_weight,
                             max_steps=env.max_steps, **extra)


def root_hidden(obs: Mapping[str, np.ndarray], i: int) -> bool:
    """Row i of an observation shows an enemy whose token is flagged hidden (masked position)."""
    mask = obs['creature_mask'][i]
    tokens = obs['creatures'][i][mask]
    if tokens.shape[1] <= HIDDEN_FEATURE:
        return False
    enemy = tokens[:, 2] > 0.5          # relation block: is_actor, ally, enemy, ...
    return bool(np.any(tokens[enemy, HIDDEN_FEATURE] > 0.5))


def _halving_plan(m: int, sims: int) -> list[tuple[int, int]]:
    """Sequential Halving schedule [(keep_count, reps_per_cand), ...] within `sims` budget."""
    if m <= 1:
        return [(1, max(1, sims))]
    if sims <= m:
        return [(m, 1)]
    phases = max(1, math.ceil(math.log2(m)))
    plan = []
    rem = sims
    cur = m
    for p in range(phases):
        if rem < cur:
            break
        is_last = (p == phases - 1) or (cur <= 2)
        if is_last:
            per = max(1, rem // cur)
            plan.append((cur, per))
            rem -= cur * per
            break
        next_c = max(2, (cur + 1) // 2)
        per = max(1, rem // ((phases - p) * cur))
        # Keep enough budget for at least 1 sim on every candidate in the narrowed phase.
        max_per = (rem - next_c) // cur
        if max_per < 1:
            per = rem // cur
            plan.append((cur, per))
            break
        per = min(per, max_per)
        plan.append((cur, per))
        rem -= cur * per
        cur = next_c
    return plan or [(m, 1)]


def _sigma(q: np.ndarray, max_n: int, cfg: SearchConfig) -> np.ndarray:
    return (cfg.c_visit + max_n) * cfg.c_scale * q


class _Edge:
    __slots__ = ('action', 'children', 'visits', 'value_sum', 'stochastic')

    def __init__(self, action: int, children: list[_Node], stochastic: bool):
        self.action = action
        self.children = children
        self.visits = 0
        self.value_sum = 0.0
        self.stochastic = stochastic

    @property
    def q(self) -> float:
        return self.value_sum / self.visits if self.visits else 0.0


class _Node:
    __slots__ = ('slot', 'team', 'done', 'v_root_persp', 'cum_cost', 'prior', 'cands', 'kinds', 'seeds', 'edges', 'visits', 'frames')

    def __init__(self, slot: int, team: int, done: bool, v_root_persp: float, cum_cost: float,
                 prior: np.ndarray | None = None, cands: list[int] | None = None,
                 kinds: np.ndarray | None = None, seeds: np.ndarray | None = None):
        self.frames = None
        self.slot = slot                # -1: lives in main env at root.slot; >=0: scratch slot; -2: terminal/leaf-only
        self.team = team                # 0: heroes, 1: monsters, -1: done
        self.done = done
        self.v_root_persp = v_root_persp
        self.cum_cost = cum_cost
        self.prior = prior
        self.cands = cands or []
        self.kinds = kinds
        self.seeds = seeds
        self.edges: dict[int, _Edge] = {}
        self.visits = 0


class _Tree:
    """Mutable Sequential-Halving Gumbel-MCTS state for a single root during one search batch."""
    __slots__ = ('root_idx', 'root', 'res', 'logits', 'gumbel', 'root_team', 'root_sign',
                 'root_node', 'active', 'plan', 'phase_idx', 'rep_idx', 'wave_pending', 'done')

    def __init__(self, root_idx: int, root: Root, res: Result, logits: np.ndarray,
                 gumbel: np.ndarray, cands: list[int], seeds: np.ndarray, sims: int):
        self.root_idx = root_idx
        self.root = root
        self.res = res
        self.logits = logits
        self.gumbel = gumbel
        self.root_team = TEAM_CODE[root.team]
        self.root_sign = 1.0 if self.root_team == 0 else -1.0
        self.root_node = _Node(
            slot=-1, team=self.root_team, done=False, v_root_persp=res.v_root, cum_cost=0.0,
            prior=res.prior, cands=list(cands), kinds=root.kinds, seeds=seeds,
        )
        if root.frames is not None:
            self.root_node.frames = {root.team: root.frames}
        self.active = list(cands)
        self.plan = _halving_plan(len(cands), sims)
        self.phase_idx = 0
        self.rep_idx = 0
        self.wave_pending = list(self.active)
        self.done = False

    def complete_cand(self, a_root: int, cfg: SearchConfig) -> None:
        """Mark one active root candidate's simulation complete; advance rep/phase when all active finish."""
        self.wave_pending.remove(a_root)
        if self.wave_pending:
            return
        _, reps = self.plan[self.phase_idx]
        self.rep_idx += 1
        if self.rep_idx < reps:
            self.wave_pending = list(self.active)
            return
        # Phase complete: narrow active candidates if another phase follows.
        self.rep_idx = 0
        self.phase_idx += 1
        if self.phase_idx >= len(self.plan):
            self.done = True
            return
        next_keep, _ = self.plan[self.phase_idx]
        if next_keep < len(self.active):
            edges = self.root_node.edges
            qs = np.array([edges[a].q if a in edges else self.res.v_root for a in self.active], dtype=np.float64)
            max_n = max((edges[a].visits for a in self.active if a in edges), default=0)
            scores = self.gumbel[self.active] + self.logits[self.active] + _sigma(qs, max_n, cfg)
            order = np.argsort(-scores, kind='stable')[:next_keep]
            self.active = [self.active[int(i)] for i in order]
        self.wave_pending = list(self.active)


class Lookahead:
    """Batched Stochastic Gumbel-MCTS with policy priors and critic leaf evaluation."""

    def __init__(self, env, config: SearchConfig, device, *, seed: int = 0, threads: int | None = None, scratch=None,
                 group_actions: bool = False, search_threads: int = 1, diversify_kinds: bool = False):
        import torch
        self.torch, self.env_template = torch, env
        self.cfg, self.device = config, device
        self.group_actions = bool(group_actions)
        self.diversify_kinds = bool(diversify_kinds)
        self.rng = np.random.default_rng(seed)
        self.stats = Counter()
        self.gpu_lock = threading.Lock()
        self.search_threads = 1 if scratch is not None else max(1, int(search_threads))
        self.pool = None
        if self.search_threads > 1:
            from concurrent.futures import ThreadPoolExecutor
            total = threads or getattr(env, 'threads', None) or self.search_threads
            slots = max(2, -(-config.scratch // self.search_threads))
            lane_threads = max(1, total // self.search_threads)
            self.workers = [scratch_like(env, slots, lane_threads) for _ in range(self.search_threads)]
            self.scratch = self.workers[0]
            self.pool = ThreadPoolExecutor(self.search_threads, thread_name_prefix='mcts')
        else:
            self.scratch = scratch if scratch is not None else scratch_like(env, config.scratch, threads)
            self.workers = [self.scratch]
        from ember_rl.fast_batch import PinnedBufferPool
        self._host_pools = {id(sc): PinnedBufferPool(self.device, slots=3) for sc in self.workers}

    @staticmethod
    def _chunks(obs, groups, chunks_fn, models=None, previous=None):
        """Yield (key, positions, trimmed_part) for one grouped forward pass."""
        from ember_rl.general_model import trimmed_rows
        mask = obs['cand_mask']
        action_counts = mask.sum(axis=1)
        creature_counts = obs['creature_mask'].sum(axis=1)
        for key, group in groups.items():
            group = np.asarray(group, dtype=np.intp)
            width = min(mask.shape[1], max(1, int(action_counts[group].max())))
            chunks = chunks_fn({'cand_mask': mask[:, :width][group]})
            for chunk in chunks:
                batch = group[chunk]
                first, last = int(batch[0]), int(batch[-1])
                rows = slice(first, last + 1) if last - first + 1 == len(batch) else batch
                k = min(mask.shape[1], max(1, int(action_counts[rows].max())))
                n = max(1, int(creature_counts[rows].max()))
                part = trimmed_rows(obs, rows, k, n)
                if previous is not None and models[key[0]].observation_window == 3:
                    attach_search_history(part, previous, batch)
                yield key, batch, part

    @staticmethod
    def _count_forward(stats, part):
        rows = len(part['cand_mask'])
        stats['forward_calls'] += 1
        stats['forward_rows'] += rows
        if 'history_index' in part:
            stats['history_slots'] += 2 * rows
            stats['history_frames'] += len(part['history_creature_mask'])

    def _select_root_cands(self, r: Root, logits: np.ndarray, prior: np.ndarray,
                           gumbel: np.ndarray, cfg: SearchConfig) -> list[int]:
        L = len(logits)
        order = np.argsort(-(logits + gumbel), kind='stable')
        limit = min(cfg.k, cfg.sims, L)
        cands, mass = [], 0.0
        if self.diversify_kinds and not r.policy_shortlist and r.kinds is not None and len(r.kinds) == L and limit >= 2:
            seen_kinds = set()
            deferred = []
            for c in order:
                ci = int(c)
                knd = int(r.kinds[ci])
                if knd not in seen_kinds:
                    seen_kinds.add(knd)
                    cands.append(ci)
                    mass += prior[ci]
                    if len(cands) >= limit or (len(cands) >= 2 and mass >= cfg.min_mass):
                        break
                else:
                    deferred.append(ci)
            for ci in deferred:
                if len(cands) >= limit or (len(cands) >= 2 and mass >= cfg.min_mass):
                    break
                cands.append(ci)
                mass += prior[ci]
        else:
            for c in order[:limit]:
                cands.append(int(c))
                mass += prior[c]
                if len(cands) >= 2 and mass >= cfg.min_mass:
                    break
        return cands

    # ---- public ----
    def search(self, env, roots: Sequence[Root], *, explore: bool = False,
               cfg: SearchConfig | None = None, stats: Counter | None = None) -> list[Result]:
        """Run batched Stochastic Gumbel-MCTS on all `roots`; returns one Result per root in order."""
        started = time.time()
        cfg = self.cfg if cfg is None else cfg
        st = self.stats if stats is None else stats
        results: list[Result] = []
        trees: list[_Tree] = []
        for i, r in enumerate(roots):
            logits = np.asarray(r.logits, np.float64)
            prior = softmax(logits)
            L = len(logits)
            sign = 1.0 if r.team == 'heroes' else -1.0
            v_root = float(r.value) + sign * float(r.potential)
            res = Result(row=-1, searched=False, prior=prior, v_root=v_root, v_search=v_root)
            results.append(res)
            st['roots'] += 1
            st['hidden_roots'] += int(r.hidden)
            if L <= 1 or prior.max() >= cfg.skip_p or (cfg.skip_hidden and r.hidden):
                res.row = int(self.rng.choice(L, p=prior)) if explore else int(np.argmax(logits))
                st['skipped'] += 1
                if cfg.skip_hidden and r.hidden and L > 1 and prior.max() < cfg.skip_p:
                    st['hidden_skipped'] += 1
                continue
            gumbel = self.rng.gumbel(size=L) if explore else np.zeros(L, dtype=np.float64)
            cands = self._select_root_cands(r, logits, prior, gumbel, cfg)
            seeds = self.rng.integers(0, 2**62, cfg.chance_seeds)
            res.cands, res.searched = cands, True
            st['searched'] += 1
            st['candidates'] += len(cands)
            trees.append(_Tree(i, r, res, logits, gumbel, cands, seeds, cfg.sims))

        if trees:
            if self.pool is None or len(trees) <= 1:
                self._run_trees(env, trees, self.scratch, st, cfg)
            else:
                shares: list[list[_Tree]] = [[] for _ in self.workers]
                for idx, tr in enumerate(trees):
                    shares[idx % len(self.workers)].append(tr)
                # Pre-draw deterministic per-worker child RNG seeds from the main RNG.
                w_seeds = [int(self.rng.integers(0, 2**62)) for _ in self.workers]

                def work(sc, share, wseed):
                    wstats = Counter()
                    self._run_trees(env, share, sc, wstats, cfg, rng=np.random.default_rng(wseed))
                    return wstats

                futures = [self.pool.submit(work, sc, share, ws)
                           for sc, share, ws in zip(self.workers, shares, w_seeds) if share]
                for f in futures:
                    f.exception()
                for f in futures:
                    st.update(f.result())

            for tr in trees:
                self._finalize(tr, explore, cfg, st)

        st['seconds'] += time.time() - started
        return results

    def summary(self) -> dict:
        s = self.stats
        out = {k: (round(v, 3) if isinstance(v, float) else v) for k, v in s.items()}
        if s['searched']:
            out['forks_per_search'] = round(s['forks'] / s['searched'], 2)
            out['nodes_per_search'] = round(s['nodes'] / s['searched'], 2)
            out['rows_per_search'] = round((s['forward_rows'] + s['value_rows']) / s['searched'], 1)
            out['changed_fraction'] = round(s['changed'] / s['searched'], 4)
        edges = s['deterministic_edges'] + s['stochastic_edges']
        if edges:
            out['deterministic_fraction'] = round(s['deterministic_edges'] / edges, 4)
            out['mean_depth'] = round(s['depth'] / edges, 2)
        if s['seconds'] and s['roots']:
            out['seconds_per_root'] = round(s['seconds'] / s['roots'], 5)
        if s['value_err_n']:
            out['value_mae'] = round(s['value_err_abs'] / s['value_err_n'], 4)
            out['value_rmse'] = round(math.sqrt(s['value_err_sq'] / s['value_err_n']), 4)
            out['value_bias'] = round(s['value_err_sum'] / s['value_err_n'], 4)
        if s['seconds']:
            out['model_fraction'] = round(s['model_seconds'] / s['seconds'], 4)
            out['env_fraction'] = round(s['env_seconds'] / s['seconds'], 4)
        return out

    # ---- tree engine ----

    def _run_trees(self, env, trees: list[_Tree], sc, stats: Counter, cfg: SearchConfig, rng=None) -> None:
        rng = self.rng if rng is None else rng
        # ~68% of transitions are deterministic (1 slot instead of chance_seeds); size chunks accordingly
        # while always reserving at least one full simultaneous Wave-0 pass (k * chance_seeds).
        reserve = max(1, min(sc.n_slots // 2, cfg.chance_seeds))
        usable = max(1, sc.n_slots - reserve)
        per_root = max(1, cfg.k * cfg.chance_seeds, int(math.ceil(cfg.sims * (1.0 + 0.55 * (cfg.chance_seeds - 1)))))
        chunk_size = max(1, usable // per_root)
        for start in range(0, len(trees), chunk_size):
            self._run_chunk(env, trees[start:start + chunk_size], sc, stats, cfg, rng, usable)

    @staticmethod
    def _backup(path: list[_Edge], node_path: list[_Node], value: float) -> None:
        for edge in path:
            edge.visits += 1
            edge.value_sum += value
        for node in node_path:
            node.visits += 1

    def _descend(self, tr: _Tree, root_action: int, cfg: SearchConfig):
        """Descend from (root, root_action) via adversarial minimax PUCT.
        Returns either ('expand', parent, action, path, node_path, depth)
        or ('backup', leaf_value, path, node_path, depth)."""
        root_node = tr.root_node
        if root_action not in root_node.edges:
            return ('expand', root_node, root_action, [], [], 1)
        edge = root_node.edges[root_action]
        path: list[_Edge] = [edge]
        node_path: list[_Node] = []
        # Select least-visited chance child (balanced traversal across dice outcomes).
        node = min(edge.children, key=lambda c: c.visits) if len(edge.children) > 1 else edge.children[0]
        node_path.append(node)
        depth = 1
        while True:
            if node.done or node.slot < 0 or depth >= cfg.max_depth or not node.cands:
                return ('backup', node.v_root_persp, path, node_path, depth)
            dir_sign = 1.0 if node.team == tr.root_team else -1.0
            fpu = node.v_root_persp
            n_tot = sum(e.visits for e in node.edges.values())
            sqrt_n = math.sqrt(n_tot + 1.0)
            best_a = node.cands[0]
            best_score = -math.inf
            prior = node.prior
            for a in node.cands:
                e = node.edges.get(a)
                if e is None:
                    q_val = fpu
                    n_a = 0
                else:
                    q_val = e.q
                    n_a = e.visits
                score = dir_sign * q_val + cfg.c_puct * float(prior[a]) * sqrt_n / (1.0 + n_a)
                if score > best_score:
                    best_score = score
                    best_a = a
            if best_a not in node.edges:
                return ('expand', node, best_a, path, node_path, depth + 1)
            edge = node.edges[best_a]
            path.append(edge)
            node = min(edge.children, key=lambda c: c.visits) if len(edge.children) > 1 else edge.children[0]
            node_path.append(node)
            depth += 1

    def _run_chunk(self, env, chunk: list[_Tree], sc, stats: Counter, cfg: SearchConfig, rng, usable: int) -> None:
        torch = self.torch
        from ember_rl.general_model import row_chunks, search_row_chunks, to_batch
        hpool = self._host_pools.get(id(sc))
        free_ptr = 0
        cap = sc.n_slots
        # A distinct history for each hypothetical outcome, including dice forks.
        # Only the root player's actual observations enter the simulation.
        frames = {} if any(t.root.frames is not None for t in chunk) else None

        while True:
            active_trees = [tr for tr in chunk if not tr.done]
            if not active_trees:
                break

            # 1. Selection wave across all unfinished trees in the chunk.
            # Every active root candidate a_root owns a 100% disjoint subtree under root_node.edges[a_root],
            # so expanding all wave_pending candidates together cuts GPU waves by 3x-4x with identical MCTS math!
            expansions = []     # (tree, parent, action, path, node_path, depth, a_root)
            for tr in active_trees:
                for a_root in list(tr.wave_pending):
                    outcome = self._descend(tr, a_root, cfg)
                    if outcome[0] == 'backup':
                        _, val, path, node_path, _ = outcome
                        self._backup(path, node_path, val)
                        tr.complete_cand(a_root, cfg)
                    else:
                        _, parent, action, path, node_path, depth = outcome
                        expansions.append((tr, parent, action, path, node_path, depth, a_root))

            if not expansions:
                continue

            # 2. First fork + step for every expansion (paired seed 0 of each parent node).
            n_exp = len(expansions)
            permanent = (free_ptr + n_exp <= usable)
            if permanent:
                dst0 = np.arange(free_ptr, free_ptr + n_exp, dtype=np.int32)
                free_ptr += n_exp
            else:
                # Scratch full (only possible on tiny unit-test scratch sizes): evaluate leaf-only in tail slots.
                leaf_cap = max(1, cap - free_ptr)
                if n_exp > leaf_cap:
                    # Process only what fits in tail; remaining trees stay on the same cursor for next wave.
                    expansions = expansions[:leaf_cap]
                    n_exp = len(expansions)
                dst0 = np.arange(cap - n_exp, cap, dtype=np.int32)

            main_idx, sc_idx = [], []
            for k, (_, parent, _, _, _, _, _) in enumerate(expansions):
                if parent.slot < 0:
                    main_idx.append(k)
                else:
                    sc_idx.append(k)

            clock = time.time()
            if main_idx:
                src_m = np.array([expansions[k][0].root.slot for k in main_idx], dtype=np.int32)
                dst_m = dst0[main_idx]
                seeds_m = np.array([int(expansions[k][1].seeds[0]) for k in main_idx], dtype=np.int64)
                if cfg.opponent == 'policy':
                    ctrls_m = [dict(heroes='external', monsters='external') for _ in main_idx]
                elif any(expansions[k][0].root.controllers is not None for k in main_idx):
                    ctrls_m = [expansions[k][0].root.controllers for k in main_idx]
                else:
                    ctrls_m = None
                sc.fork(src_m, dst_m, dice_seeds=seeds_m, controllers=ctrls_m, source=env)
            if sc_idx:
                src_s = np.array([expansions[k][1].slot for k in sc_idx], dtype=np.int32)
                dst_s = dst0[sc_idx]
                seeds_s = np.array([int(expansions[k][1].seeds[0]) for k in sc_idx], dtype=np.int64)
                sc.fork(src_s, dst_s, dice_seeds=seeds_s, controllers=None, source=None)

            acts0 = np.array([e[2] for e in expansions], dtype=np.int32)
            info0 = sc.step(dst0, acts0)
            stats['env_seconds'] += time.time() - clock
            stats['forks'] += n_exp

            # 3b. Advance any enemy-team turns greedily with opp_model (batched in-place!) until
            # every expansion is either done or back on root_team's turn. That way:
            # - 100% of tree nodes are root_team decisions evaluated by root_team's OWN calibrated critic
            #   (zero cross-critic calibration cliff, zero mid-exchange horizon blindness);
            # - 100% of tree depth goes into own-team combos AND post-enemy-response continuations
            #   instead of burning sims on enemy walking micro-steps;
            # - dice_rolls from the enemy's counter-turn are included in stochasticity!
            self._advance_enemy_turns(sc, expansions, dst0, info0, hpool, stats, cfg, frames)

            # 3c. Extra paired dice forks ONLY for stochastic transitions (dice_rolls > 0)!
            has_dice_field = 'dice_rolls' in info0
            dice_arr = info0['dice_rolls'] if has_dice_field else np.ones(n_exp, dtype=np.int32)
            stochastic_flags = [bool(dice_arr[k] > 0) for k in range(n_exp)]

            extra_jobs = []     # (exp_idx, seed_idx)
            if cfg.chance_seeds > 1:
                for k, is_stoch in enumerate(stochastic_flags):
                    if is_stoch:
                        for sj in range(1, cfg.chance_seeds):
                            extra_jobs.append((k, sj))

            extra_perm = False
            dst_ex = None
            info_ex = None
            if extra_jobs:
                n_ex = len(extra_jobs)
                extra_perm = permanent and (free_ptr + n_ex <= usable)
                if extra_perm:
                    dst_ex = np.arange(free_ptr, free_ptr + n_ex, dtype=np.int32)
                    free_ptr += n_ex
                else:
                    avail = cap - free_ptr if permanent else (cap - n_exp - free_ptr)
                    if avail >= n_ex:
                        base_tail = (cap - n_ex) if permanent else (cap - n_exp - n_ex)
                        dst_ex = np.arange(base_tail, base_tail + n_ex, dtype=np.int32)
                    else:
                        extra_jobs = []     # tiny scratch: keep single seed rather than corrupting live slots

            if extra_jobs:
                ex_main, ex_sc = [], []
                for idx_e, (k, _) in enumerate(extra_jobs):
                    if expansions[k][1].slot < 0:
                        ex_main.append(idx_e)
                    else:
                        ex_sc.append(idx_e)
                clock = time.time()
                if ex_main:
                    src_em = np.array([expansions[extra_jobs[idx_e][0]][0].root.slot for idx_e in ex_main], dtype=np.int32)
                    dst_em = dst_ex[ex_main]
                    seeds_em = np.array([int(expansions[extra_jobs[idx_e][0]][1].seeds[extra_jobs[idx_e][1]]) for idx_e in ex_main], dtype=np.int64)
                    if cfg.opponent == 'policy':
                        ctrls_em = [dict(heroes='external', monsters='external') for _ in ex_main]
                    elif any(expansions[extra_jobs[idx_e][0]][0].root.controllers is not None for idx_e in ex_main):
                        ctrls_em = [expansions[extra_jobs[idx_e][0]][0].root.controllers for idx_e in ex_main]
                    else:
                        ctrls_em = None
                    sc.fork(src_em, dst_em, dice_seeds=seeds_em, controllers=ctrls_em, source=env)
                if ex_sc:
                    src_es = np.array([expansions[extra_jobs[idx_e][0]][1].slot for idx_e in ex_sc], dtype=np.int32)
                    dst_es = dst_ex[ex_sc]
                    seeds_es = np.array([int(expansions[extra_jobs[idx_e][0]][1].seeds[extra_jobs[idx_e][1]]) for idx_e in ex_sc], dtype=np.int64)
                    sc.fork(src_es, dst_es, dice_seeds=seeds_es, controllers=None, source=None)
                acts_ex = np.array([expansions[k][2] for k, _ in extra_jobs], dtype=np.int32)
                info_ex = sc.step(dst_ex, acts_ex)
                stats['env_seconds'] += time.time() - clock
                stats['forks'] += len(extra_jobs)
                ex_exps = [expansions[k] for k, _ in extra_jobs]
                self._advance_enemy_turns(sc, ex_exps, dst_ex, info_ex, hpool, stats, cfg, frames)

            # 4. Assemble every created child outcome: separate terminals, truncations, and live decision nodes.
            # Each outcome tuple: (exp_idx, slot, store_slot, info_dict, info_pos, child_cum_cost)
            outcomes = []
            for k in range(n_exp):
                tr, parent, action, _, _, _, _ = expansions[k]
                cost = self._step_move_cost(tr, parent, action, info0, k, cfg)
                outcomes.append((k, int(dst0[k]), permanent, info0, k, parent.cum_cost + cost))
            for idx_e, (k, _) in enumerate(extra_jobs):
                tr, parent, action, _, _, _, _ = expansions[k]
                cost = self._step_move_cost(tr, parent, action, info_ex, idx_e, cfg)
                outcomes.append((k, int(dst_ex[idx_e]), extra_perm, info_ex, idx_e, parent.cum_cost + cost))

            children_by_exp: list[list[_Node]] = [[] for _ in range(n_exp)]
            live_items = []     # (exp_idx, slot, store_slot, team_code, potential, cum_cost)
            trunc_items = []    # (exp_idx, slot, root_team_code, potential, cum_cost)

            for exp_k, slot, store_slot, inf, pos, cum_cost in outcomes:
                tr = expansions[exp_k][0]
                if inf['done'][pos]:
                    if inf['terminated'][pos]:
                        val = self._terminal(inf, pos, tr.root_team) - cum_cost
                        children_by_exp[exp_k].append(_Node(slot=-2, team=-1, done=True, v_root_persp=val, cum_cost=cum_cost))
                        stats['terminal_leaves'] += 1
                    else:
                        trunc_items.append((exp_k, slot, tr.root_team, float(inf['potential'][pos]), cum_cost))
                else:
                    team_code = int(inf['team'][pos])
                    live_items.append((exp_k, slot, store_slot, team_code, float(inf['potential'][pos]), cum_cost))

            # 5. One batched GPU (logits, value) pass for all live new child nodes.
            if live_items:
                live_slots = np.array([it[1] for it in live_items], dtype=np.int32)
                clock = time.time()
                obs = sc.observe(live_slots)
                previous = None
                if frames is not None:
                    previous = remember(obs, [frames[g] for g in live_slots], [TEAMS[it[3]] for it in live_items])
                stats['env_seconds'] += time.time() - clock

                models = {}
                groups = defaultdict(list)
                for p, (exp_k, _, _, team_code, _, _) in enumerate(live_items):
                    tr = expansions[exp_k][0]
                    t_name = TEAMS[team_code]
                    m = tr.root.models.get(t_name)
                    if m is None:
                        raise RuntimeError(f'a fork surfaced a {t_name} decision but no {t_name} rollout policy was given')
                    mid = id(m)
                    models[mid] = m
                    groups[(mid, False)].append(p)

                legal_lens = obs['cand_mask'].sum(axis=1)
                priors_out: list[np.ndarray | None] = [None] * len(live_items)
                values_out = np.zeros(len(live_items), dtype=np.float64)

                with self.gpu_lock, torch.no_grad():
                    clock = time.time()
                    chunks_fn = search_row_chunks if self.group_actions else row_chunks
                    for (mid, _), idx, part in self._chunks(obs, groups, chunks_fn, models, previous):
                        batch = hpool.stage_to_device(part) if hpool is not None else to_batch(part, self.device)
                        logits_t, vals_t = models[mid](batch, check=False)
                        probs_t = torch.softmax(logits_t.float().masked_fill(~batch['cand_mask'], -1e9), dim=-1)
                        probs_np = probs_t.cpu().numpy()
                        vals_np = vals_t.float().cpu().numpy()
                        del logits_t, vals_t, probs_t
                        self._count_forward(stats, part)
                        for local_i, global_i in enumerate(idx):
                            L = int(legal_lens[global_i])
                            priors_out[global_i] = probs_np[local_i, :L]
                            values_out[global_i] = float(vals_np[local_i])
                    stats['model_seconds'] += time.time() - clock

                need_kinds = bool(cfg.move_penalty) and ('moved' not in info0)
                for p, (exp_k, slot, store_slot, team_code, pot, cum_cost) in enumerate(live_items):
                    tr = expansions[exp_k][0]
                    # Every live node is root_team (or fallback if opp exceeded max enemy steps).
                    if team_code == tr.root_team:
                        v_root_p = values_out[p] + tr.root_sign * pot - cum_cost
                    else:
                        t_sign = 1.0 if team_code == 0 else -1.0
                        v_root_p = tr.root_sign * (t_sign * values_out[p] + pot) - cum_cost
                    pr = priors_out[p]
                    L = len(pr)
                    lim = min(cfg.interior_k, L)
                    if lim < L:
                        top = np.argpartition(-pr, lim - 1)[:lim]
                        top = top[np.argsort(-pr[top], kind='stable')]
                        icands = top.tolist()
                    else:
                        icands = np.argsort(-pr, kind='stable').tolist()
                    kinds_p = obs['cand_ids'][p, :L, 0].copy() if need_kinds else None
                    child_seeds = rng.integers(0, 2**62, cfg.chance_seeds) if store_slot else None
                    node = _Node(
                        slot=(slot if store_slot else -2), team=team_code, done=False,
                        v_root_persp=v_root_p, cum_cost=cum_cost, prior=pr, cands=icands,
                        kinds=kinds_p, seeds=child_seeds,
                    )
                    if frames is not None and store_slot:
                        node.frames = frames[slot]
                    children_by_exp[exp_k].append(node)
                    stats['nodes'] += 1

            # 6. Value pass for truncated safety-cap leaves (rare).
            if trunc_items:
                t_slots = np.array([it[1] for it in trunc_items], dtype=np.int32)
                t_teams = np.array([it[2] for it in trunc_items], dtype=np.int8)
                clock = time.time()
                t_obs = sc.observe(t_slots, team=t_teams)
                if frames is not None:
                    advance(t_obs, [frames[g] for g in t_slots], [TEAMS[t] for t in t_teams])
                stats['env_seconds'] += time.time() - clock
                by_m = defaultdict(list)
                t_models = {}
                for p, (exp_k, _, _, _, _) in enumerate(trunc_items):
                    tr = expansions[exp_k][0]
                    m = tr.root.models[tr.root.team]
                    t_models[id(m)] = m
                    by_m[id(m)].append(p)
                t_vals = np.zeros(len(trunc_items), dtype=np.float64)
                with self.gpu_lock, torch.no_grad():
                    clock = time.time()
                    for mid, ps in by_m.items():
                        from ember_rl.general_model import select
                        part = select(t_obs, ps)
                        batch = hpool.stage_to_device(part) if hpool is not None else to_batch(part, self.device)
                        vs = t_models[mid].value(batch, check=False).float().cpu().numpy()
                        stats['value_rows'] += len(ps)
                        for p, v in zip(ps, vs):
                            t_vals[p] = float(v)
                    stats['model_seconds'] += time.time() - clock
                for p, (exp_k, _, _, pot, cum_cost) in enumerate(trunc_items):
                    tr = expansions[exp_k][0]
                    val = t_vals[p] + tr.root_sign * pot - cum_cost
                    children_by_exp[exp_k].append(_Node(slot=-2, team=-1, done=True, v_root_persp=val, cum_cost=cum_cost))
                    stats['truncated_leaves'] += 1

            # 7. Attach new edges, back up paired-seed mean values, and advance Sequential Halving!
            for k, (tr, parent, action, path, node_path, depth, a_root) in enumerate(expansions):
                kids = children_by_exp[k]
                is_stoch = stochastic_flags[k]
                edge = _Edge(action, kids, is_stoch)
                parent.edges[action] = edge
                if is_stoch:
                    stats['stochastic_edges'] += 1
                else:
                    stats['deterministic_edges'] += 1
                stats['depth'] += depth
                if depth > stats['max_depth']:
                    stats['max_depth'] = depth
                mean_val = float(sum(c.v_root_persp for c in kids) / len(kids))
                self._backup(path + [edge], node_path, mean_val)
                tr.complete_cand(a_root, cfg)

    def _advance_enemy_turns(self, sc, exps, dst_slots: np.ndarray, info: dict, hpool, stats: Counter,
                             cfg: SearchConfig, frames=None) -> None:
        """Advance any stepped slots currently on an enemy turn greedily with opp_model in place
        until every slot is done or back on root_team's decision (capped at 16 enemy steps)."""
        n = len(exps)
        if not n:
            return
        if frames is not None:
            for slot, (_, parent, *_) in zip(dst_slots, exps, strict=True):
                frames[slot] = dict(parent.frames or {})
        root_teams = np.array([e[0].root_team for e in exps], dtype=np.int8)
        saved_moved = info['moved'].copy() if 'moved' in info else None
        has_dice = 'dice_rolls' in info
        total_dice = info['dice_rolls'].copy() if has_dice else None
        torch = self.torch
        from ember_rl.general_model import greedy_actions, row_chunks, search_row_chunks, to_batch

        for _ in range(16):
            enemy_idx = np.flatnonzero((~info['done']) & (info['team'] != root_teams))
            if not len(enemy_idx):
                break
            e_slots = dst_slots[enemy_idx]
            clock = time.time()
            obs_e = sc.observe(e_slots)
            previous = None
            if frames is not None:
                previous = remember(obs_e, [frames[g] for g in e_slots], [TEAMS[info['team'][j]] for j in enemy_idx])
            stats['env_seconds'] += time.time() - clock
            models_e = {}
            groups_e = defaultdict(list)
            for loc_i, j in enumerate(enemy_idx):
                tr = exps[j][0]
                t_name = TEAMS[int(info['team'][j])]
                m = tr.root.models.get(t_name)
                if m is None:
                    raise RuntimeError(f'a fork surfaced a {t_name} decision but no {t_name} rollout policy was given')
                models_e[id(m)] = m
                groups_e[(id(m), False)].append(loc_i)
            chosen_e = np.zeros(len(enemy_idx), dtype=np.int32)
            with self.gpu_lock, torch.no_grad():
                clock = time.time()
                chunks_fn = search_row_chunks if self.group_actions else row_chunks
                for (mid, _), idx_c, part in self._chunks(obs_e, groups_e, chunks_fn, models_e, previous):
                    batch = hpool.stage_to_device(part) if hpool is not None else to_batch(part, self.device)
                    lg, _ = models_e[mid](batch, check=False)
                    ch = greedy_actions(models_e[mid], lg, batch).cpu().numpy()
                    del lg
                    self._count_forward(stats, part)
                    chosen_e[idx_c] = ch
                stats['model_seconds'] += time.time() - clock
            clock = time.time()
            nxt = sc.step(e_slots, chosen_e)
            stats['env_seconds'] += time.time() - clock
            for k_inf, v_inf in nxt.items():
                info[k_inf][enemy_idx] = v_inf
            if has_dice:
                total_dice[enemy_idx] += nxt['dice_rolls']

        # Preserve own-team move distance from the root/parent action, and total dice rolled across the exchange.
        if saved_moved is not None:
            info['moved'] = saved_moved
        if has_dice:
            info['dice_rolls'] = total_dice

    def _step_move_cost(self, tr: _Tree, parent: _Node, action: int, info, pos: int, cfg: SearchConfig) -> float:
        if not cfg.move_penalty or parent.team != tr.root_team:
            return 0.0
        if 'moved' in info:
            return cfg.move_penalty * float(info['moved'][pos])
        if parent.kinds is None:
            raise ValueError('move_penalty needs Root.kinds (the action kind of every legal row)')
        return cfg.move_penalty * float(int(parent.kinds[action]) == MOVE_KIND)

    def _finalize(self, tr: _Tree, explore: bool, cfg: SearchConfig, stats: Counter) -> None:
        res = tr.res
        edges = tr.root_node.edges
        cands = res.cands
        qs = np.array([edges[a].q if a in edges else res.v_root for a in cands], dtype=np.float64)
        ns = np.array([edges[a].visits if a in edges else 0 for a in cands], dtype=np.int64)
        res.q = qs
        res.visits = ns
        max_n = int(ns.max()) if len(ns) else 0

        # Winner among the final surviving Sequential Halving candidates (Danihelka et al., 2022).
        surv = tr.active
        surv_q = np.array([edges[a].q if a in edges else res.v_root for a in surv], dtype=np.float64)
        scores = tr.gumbel[surv] + tr.logits[surv] + _sigma(surv_q, max_n, cfg)
        res.row = int(surv[int(np.argmax(scores))])
        if res.row != int(np.argmax(tr.logits)):
            stats['changed'] += 1

        # Completed Q-values with v_mix (Danihelka et al., 2022 Eq. 33) for policy & value targets.
        prior = res.prior
        visited_mask = ns > 0
        sum_n = int(ns.sum())
        if visited_mask.any():
            vc = np.asarray(cands)[visited_mask]
            vq = qs[visited_mask]
            w = float(prior[vc].sum())
            searched_mean = float((prior[vc] * vq).sum() / w) if w > 0 else float(vq.mean())
        else:
            searched_mean = res.v_root
        v_mix = (res.v_root + sum_n * searched_mean) / (1.0 + sum_n)
        res.v_search = float(v_mix)

        err = res.v_root - v_mix
        stats['value_err_n'] += 1
        stats['value_err_sum'] += err
        stats['value_err_abs'] += abs(err)
        stats['value_err_sq'] += err * err

        completed = np.full(len(tr.logits), v_mix, dtype=np.float64)
        for c, q_val, n_val in zip(cands, qs, ns):
            if n_val > 0:
                completed[c] = q_val
        res.target = softmax(tr.logits + _sigma(completed, max_n, cfg)).astype(np.float32)

    @staticmethod
    def _terminal(cur, g: int, own: int) -> float:
        """Utility of a terminated fork in the searching team's terms."""
        sign = 1.0 if own == 0 else -1.0
        if int(cur['task_end'][g]) == 2:          # health-score horizon
            return sign * float(cur['score'][g])
        winner = int(cur['winner'][g])
        if winner < 0:
            return 0.0
        return 1.0 if winner == own else -1.0

"""Decision-time lookahead for the general environment: batched rollouts on forks of `BatchEnv` games.

One search per root, a pending decision of team T in a slot of the main env, batched over many roots:

1. Candidates. The prior is the T policy's softmax over the legal rows. Evaluation takes the top `k`
   rows by prior; training (`explore=True`) takes Gumbel-top-k, sampling `k` rows without replacement
   (Gumbel AlphaZero, Danihelka et al. 2022). With `min_mass` < 1 fewer rows are kept once the kept
   prior mass reaches it (at least two). A root whose top prior is >= `skip_p`, or with one legal row, is
   not searched.
2. Rollouts. Each candidate is executed in `seeds` forks of the game (`BatchEnv.fork` into a scratch
   env). Every fork gets a fresh dice stream, and the candidates of one root share their `seeds` dice
   seeds (common random numbers), so the comparison between candidates is paired. The search never sees
   the real game's future dice. Each fork then plays on with the given rollout policies for both teams
   (greedy by default, batched over all forks on the GPU). A team the env plays natively keeps playing
   inside `env.step` (the native AI, its own memory included, is then a perfect opponent model) unless
   `opponent='policy'`, which hands it to a supplied policy in the forks.
3. Leaves. A fork stops at its horizon (an own-team decision, so the leaf is always observed from T's
   side) or at the end of the game:
   - `turns:N`: the N-th own-team turn that starts after the root's turn (a turn is a creature's
     (actor, round); `turns:1` is "until the next own creature's turn starts");
   - `rounds:R`: the first own-team decision R rounds after the root's round;
   - `steps:D`: the D-th own-team decision after the root (`steps:1` evaluates the state right after the
     candidate, if T decides next).
   Leaf utility, in T's terms and on the trainer's return scale (γ = 1 per round, potential shaping):
   +1/-1/0 at native elimination, ±score at the health horizon, and otherwise V_T(leaf) + Φ_T(leaf).
   With γ = 1 the shaped return from a state s is outcome - Φ_T(s), so the value head estimates
   E[outcome | s] - Φ_T(s) and the potential must be added back before leaves are compared
   (Φ_T = ±0.3·score, the heroes-perspective `potential` with T's sign). A safety truncation is
   bootstrapped the same way from T's final view. With `move_penalty` (the trainer's --move-penalty) every
   square T walks between the root and the leaf, the candidate included, costs that much (info['moved'];
   one per move row with an environment that lacks it), as in the training return, so Q stays the expected return-to-go (plus the root potential) of the trained net.
4. Choice. Q(c) is the mean leaf utility over the seeds. `select='q'` takes argmax Q (ties: higher
   prior); `select='mix'` takes argmax(logit + Q/τ). Training (`explore=True`) takes the Gumbel
   AlphaZero action argmax(g + logit + Q/τ) with the same Gumbel draws g that chose the candidates.
5. Policy target (for expert iteration): softmax(logits + Q̃/τ) over every legal row, where Q̃ is Q on the
   searched rows and v_mix (the root value mixed with the prior-weighted searched Q, as in Gumbel
   MuZero's completed Q-values) elsewhere: the KL-regularised improvement argmax E_π'[Q̃] - τ·KL(π'‖π).

Hidden information: forks copy the whole game, so the rollouts play out the true positions of creatures
hidden from T (2024 Hide; GENERAL_ENV.md §5.2 visibility mask). Network inputs, at the root and at every
leaf, are still T's masked observations, and the dice are always fresh. In l2-undead-v1 no creature can
hide (the Shadow's Shadow Stealth is inert in the mirror), so there the search reads nothing T cannot
see; `hidden_roots` counts root decisions where an enemy token is flagged hidden.
"""
from __future__ import annotations

import math
import threading
import time
from collections import Counter, defaultdict
from contextlib import nullcontext
from dataclasses import dataclass, field, fields, replace
from typing import Any, Mapping, Sequence

import numpy as np

from ember_rl.general_env import MOVE_KIND, TEAM_CODE, TEAMS

# Rows of one deferred leaf-value pass. The map encoder's activations grow with the batch (about 1.25 MiB a row for the
# 21M model; 512 rows stay under the policy pass's own peak on a 24 GB L4), so a search's leaves are valued in bounded chunks; EMBER_VALUE_ROWS raises it on big GPUs.
VALUE_ROWS = int(__import__('os').environ.get('EMBER_VALUE_ROWS') or 512)

HORIZONS = ('turns', 'rounds', 'steps')
SELECT = ('q', 'mix')
HIDDEN_FEATURE = 98     # creature token `hidden` (ember-rs encode.rs CREATURE_FEATURES; enemy = 2)


@dataclass(frozen=True)
class SearchConfig:
    k: int = 4                  # candidates per root
    seeds: int = 4              # dice seeds per candidate (shared by a root's candidates)
    horizon: str = 'turns:1'    # turns:N | rounds:R | steps:D
    select: str = 'q'           # evaluation choice: q (argmax Q) | mix (argmax logit + Q/tau)
    tau: float = .1             # Q temperature (outcome units) of 'mix', training choices and targets
    skip_p: float = 1.          # no search when the top prior probability is >= this (1: always search)
    min_mass: float = 1.        # stop adding candidates once their prior mass reaches this (>= 2 kept)
    rollout: str = 'greedy'     # rollout policies: greedy | sample
    opponent: str = 'env'       # env: forks keep the game's controllers; policy: model native teams with a policy
    scratch: int = 4096         # forks in flight (scratch env slots)
    max_depth: int = 1024       # safety cap on rollout decisions per fork (then the next own decision is a leaf)
    move_penalty: float = 0.    # cost of each own one-square move between root and leaf (the trainer's --move-penalty)

    def __post_init__(self):
        kind, _, n = self.horizon.partition(':')
        if kind not in HORIZONS or not n.isdigit() or int(n) < 1:
            raise ValueError(f'horizon must be turns:N, rounds:R or steps:D with a count >= 1, not {self.horizon!r}')
        if self.k < 1 or self.seeds < 1 or self.scratch < 1 or self.tau <= 0 or self.move_penalty < 0:
            raise ValueError('k, seeds and scratch must be >= 1, tau > 0 and move_penalty >= 0')
        if self.select not in SELECT or self.rollout not in ('greedy', 'sample') or self.opponent not in ('env', 'policy'):
            raise ValueError(f'select in {SELECT}, rollout greedy|sample, opponent env|policy')

    @property
    def horizon_kind(self) -> str:
        return self.horizon.partition(':')[0]

    @property
    def horizon_n(self) -> int:
        return int(self.horizon.partition(':')[2])

    def to_text(self) -> str:
        return ','.join(f'{f.name}={getattr(self, f.name)}' for f in fields(self))


def parse_search(text: str | None, base: SearchConfig | None = None) -> SearchConfig | None:
    """'k=4,seeds=4,horizon=turns:1' -> SearchConfig (unnamed fields keep `base` or the defaults)."""
    if text is None or text in ('', 'off', 'none'):
        return None
    base = base or SearchConfig()
    kinds = {f.name: f.type for f in fields(SearchConfig)}
    values = {}
    for part in text.split(','):
        name, sep, value = part.strip().partition('=')
        name = name.replace('-', '_')
        if not sep or name not in kinds:
            raise ValueError(f'bad search option {part!r}; options: {", ".join(kinds)}')
        default = getattr(base, name)
        values[name] = type(default)(value) if not isinstance(default, str) else value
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
    models: Mapping[str, Any]     # team -> rollout policy (None: the env plays that team natively)
    controllers: Mapping | None = None   # fork controllers (None: keep the game's)
    hidden: bool = False          # an enemy token in the root observation is flagged hidden
    kinds: np.ndarray | None = None   # action kind per legal row (needed with move_penalty > 0)


@dataclass
class Result:
    row: int                      # the chosen legal row
    searched: bool
    prior: np.ndarray             # softmax of the root logits
    cands: list = field(default_factory=list)     # searched rows
    q: np.ndarray | None = None   # mean leaf utility per searched row
    q_std: np.ndarray | None = None
    u: np.ndarray | None = None   # leaf utilities [candidate, seed] (seeds paired across candidates)
    target: np.ndarray | None = None              # improved policy over every legal row (searched roots)
    v_root: float = 0.            # V + Φ at the root (T's terms)


def softmax(x: np.ndarray) -> np.ndarray:
    z = np.exp(x - np.max(x))
    return z / z.sum()


def scratch_like(env, n_slots: int, threads: int | None = None):
    """An empty env for forks with `env`'s content and configuration (ember_rs or the fake env)."""
    from ember_rl.fake_env import FakeBatchEnv
    if isinstance(env, FakeBatchEnv):
        c = env.cfg
        return FakeBatchEnv(n_slots, scores=env.scores, objective=c['objective'], max_rounds=c['max_rounds'],
                            standing_weight=c['standing_weight'], max_steps=c['max_steps'],
                            feature_version=env.feature_version, moves=getattr(env, 'moves', 'step'))
    import ember_rs
    extra = {'feature_version': env.feature_version} if hasattr(ember_rs, 'FEATURE_VERSIONS') else {}
    if getattr(env, 'moves', 'step') != 'step':     # a fork takes the target's move mode: rows must match the root's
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


class Lookahead:
    """Batched decision-time search with the policy as prior and the value head as leaf evaluator."""

    def __init__(self, env, config: SearchConfig, device, *, seed: int = 0, threads: int | None = None, scratch=None,
                 group_actions: bool = False, search_threads: int = 1, pipeline: bool = False,
                 diversify_kinds: bool = False):
        """search_threads T > 1: the forks of one search are split by root over T worker threads, each with its
        own scratch env (config.scratch / T slots, threads / T env threads). The env calls and the numpy
        gathers of the workers overlap (the engine releases the GIL); the network calls take turns behind one
        lock, so GPU memory and the compiled kernels are used as with T = 1. Candidates, Gumbel noise and dice
        seeds are drawn before the split, so the searched games are the same for every T; only the composition
        of the network batches differs (BF16 rounding). A caller's own `scratch` forces T = 1.
        With pipeline=True, two scratch halves take turns at each of two independent stages. One half can
        use the full engine thread budget while the other runs inference through its GPU readback."""
        import torch
        self.torch, self.env_template = torch, env
        self.cfg, self.device = config, device
        self.group_actions = group_actions and config.rollout == 'greedy'
        self.diversify_kinds = bool(diversify_kinds)
        self.rng = np.random.default_rng(seed)
        self.stats = Counter()
        if pipeline and (scratch is not None or search_threads != 1 or config.scratch < 2 or config.rollout != 'greedy'):
            raise ValueError('pipelined search needs its own scratch with at least two slots, greedy rollouts and search_threads=1')
        self.pipeline = pipeline
        self.env_stage = threading.Lock() if pipeline else nullcontext()
        self.model_stage = threading.Lock() if pipeline else nullcontext()
        self.gpu_lock = nullcontext() if pipeline else threading.Lock()
        self.search_threads = 1 if scratch is not None else max(1, int(search_threads))
        if pipeline:
            self.search_threads = 2
        self.pool = None
        if self.search_threads > 1:
            from concurrent.futures import ThreadPoolExecutor
            total = threads or getattr(env, 'threads', None) or self.search_threads
            slots = -(-config.scratch // self.search_threads)
            sizes = (slots, config.scratch - slots) if pipeline else [slots] * self.search_threads
            lane_threads = total if pipeline else max(1, total // self.search_threads)
            self.workers = [scratch_like(env, size, lane_threads) for size in sizes]
            self.scratch = self.workers[0]
            self.pool = ThreadPoolExecutor(self.search_threads, thread_name_prefix='search')
        else:
            self.scratch = scratch if scratch is not None else scratch_like(env, config.scratch, threads)
            self.workers = [self.scratch]
        from ember_rl.fast_batch import PinnedBufferPool
        self._host_pools = {id(sc): PinnedBufferPool(self.device, slots=3) for sc in self.workers}

    @staticmethod
    def _chunks(obs, groups, row_chunks, models=None):
        """Plan on action counts, then gather each final model batch directly from the observation."""
        from ember_rl.general_env import MODEL_INPUTS, VALUE_INPUTS
        from ember_rl.general_model import GeneralActorCritic, trimmed_rows
        if models is not None:
            obs = {name: obs[name] for name in MODEL_INPUTS if name in obs}
        mask = obs['cand_mask']
        action_counts = mask.sum(axis=1)
        creature_counts = obs['creature_mask'].sum(axis=1)
        for key, positions in groups.items():
            group = np.asarray(positions, dtype=np.intp)
            fields = obs
            if key[1]:
                batches = (group,)  # Value passes stay whole.
                # The built-in critic only encodes state. Other value implementations keep all model inputs.
                if models is not None and type(models[key[0]]) is GeneralActorCritic:
                    fields = {name: obs[name] for name in VALUE_INPUTS if name in obs}
            else:
                width = min(mask.shape[1], max(1, int(action_counts[group].max())))
                # The grouping heuristic sees the same trimmed mask as a selection of the full group.
                chunks = row_chunks({'cand_mask': mask[:, :width][group]})
                batches = (group[chunk] for chunk in chunks)
            for batch in batches:
                # Groups and each chunk within a group keep observation order. Consecutive rows can
                # borrow the source buffers throughout the forward pass, including the large map.
                first, last = int(batch[0]), int(batch[-1])
                rows = slice(first, last + 1) if last - first + 1 == len(batch) else batch
                k = min(mask.shape[1], max(1, int(action_counts[rows].max())))
                n = max(1, int(creature_counts[rows].max()))
                yield key, batch, trimmed_rows(fields, rows, k, n)

    # ---- public ----
    def search(self, env, roots: Sequence[Root], *, explore: bool = False,
               cfg: SearchConfig | None = None, stats: Counter | None = None) -> list[Result]:
        """Search every root (all in one batch); returns one Result per root, in order."""
        started = time.time()
        cfg = self.cfg if cfg is None else cfg
        st = self.stats if stats is None else stats
        results, jobs = [], []
        for i, r in enumerate(roots):
            logits = np.asarray(r.logits, np.float64)
            prior = softmax(logits)
            L = len(logits)
            sign = 1. if r.team == 'heroes' else -1.
            res = Result(row=-1, searched=False, prior=prior, v_root=float(r.value) + sign * float(r.potential))
            results.append(res)
            st['roots'] += 1
            st['hidden_roots'] += int(r.hidden)
            if L <= 1 or prior.max() >= cfg.skip_p:
                res.row = int(self.rng.choice(L, p=prior)) if explore else int(np.argmax(logits))
                st['skipped'] += 1
                continue
            gumbel = self.rng.gumbel(size=L) if explore else np.zeros(L)
            order = np.argsort(-(logits + gumbel), kind='stable')
            cands, mass = [], 0.
            limit = min(cfg.k, L)
            if self.diversify_kinds and r.kinds is not None and len(r.kinds) == L and limit >= 2:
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
            res.cands, res.searched = cands, True
            res._gumbel = gumbel
            seeds = self.rng.integers(0, 2**62, cfg.seeds)
            for ci in range(len(cands)):
                for j in range(cfg.seeds):
                    jobs.append((i, ci, j, int(seeds[j])))
            st['searched'] += 1
            st['candidates'] += len(cands)
        utility = {i: np.full((len(res.cands), cfg.seeds), np.nan) for i, res in enumerate(results) if res.searched}
        cap = self.scratch.n_slots
        serial_limit = 1 if self.pipeline else max(64, cap // 4)
        if self.pool is None or len(jobs) <= serial_limit:
            for start in range(0, len(jobs), cap):
                self._rollouts(env, roots, results, jobs[start:start + cap], utility, self.scratch, st, cfg=cfg)
        else:
            # Workers write distinct candidate/seed entries and their own counters. The fork source is read-only.
            shares = [[] for _ in self.workers]
            if self.pipeline:
                total_slots = sum(sc.n_slots for sc in self.workers)
                for start in range(0, len(jobs), total_slots):
                    wave = jobs[start:start + total_slots]
                    cut = (len(wave) + 1) // 2
                    shares[0].extend(wave[:cut])
                    shares[1].extend(wave[cut:])
            else:
                # Keep the forks of each root together on the least loaded worker.
                start = 0
                while start < len(jobs):
                    end = start
                    while end < len(jobs) and jobs[end][0] == jobs[start][0]:
                        end += 1
                    min(shares, key=len).extend(jobs[start:end])
                    start = end

            def work(scratch, share):
                wstats = Counter()
                size = scratch.n_slots
                for at in range(0, len(share), size):
                    self._rollouts(env, roots, results, share[at:at + size], utility, scratch, wstats, cfg=cfg)
                return wstats

            futures = [self.pool.submit(work, sc, share) for sc, share in zip(self.workers, shares) if share]
            for future in futures:          # every worker ends before an error is raised
                future.exception()
            for future in futures:
                st.update(future.result())     # env/model seconds add up over the workers
        for i, res in enumerate(results):
            if res.searched:
                self._choose(roots[i], res, utility[i], explore, cfg=cfg, stats=st)
        st['seconds'] += time.time() - started
        return results

    def summary(self) -> dict:
        s = self.stats
        out = {k: (round(v, 3) if isinstance(v, float) else v) for k, v in s.items()}
        if s['searched']:
            out['forks_per_search'] = round(s['forks'] / s['searched'], 2)
            out['rows_per_search'] = round((s['forward_rows'] + s['value_rows']) / s['searched'], 1)
        if s['leaves']:
            out['mean_depth'] = round(s['depth'] / s['leaves'], 2)
            out['terminal_fraction'] = round(s['terminal_leaves'] / s['leaves'], 4)
        if s['roots']:
            out['seconds_per_root'] = round(s['seconds'] / s['roots'], 5)
        if s['value_err_n']:
            out['value_mae'] = round(s['value_err_abs'] / s['value_err_n'], 4)
            out['value_rmse'] = round(math.sqrt(s['value_err_sq'] / s['value_err_n']), 4)
        if s['seconds']:
            out['model_fraction'] = round(s['model_seconds'] / s['seconds'], 4)
            out['env_fraction'] = round(s['env_seconds'] / s['seconds'], 4)
        return out

    # ---- internals ----
    def _choose(self, root: Root, res: Result, u: np.ndarray, explore: bool, *,
                cfg: SearchConfig | None = None, stats: Counter | None = None):
        cfg = self.cfg if cfg is None else cfg
        st = self.stats if stats is None else stats
        if np.isnan(u).any():
            raise RuntimeError('a rollout produced no leaf utility')
        q = u.mean(1)
        res.q, res.q_std, res.u = q, u.std(1), u
        logits = np.asarray(root.logits, np.float64)
        cands = np.asarray(res.cands)
        if explore:
            score = res._gumbel[cands] + logits[cands] + q / cfg.tau
        elif cfg.select == 'mix':
            score = logits[cands] + q / cfg.tau
        else:
            score = q
        best = int(np.argmax(score))      # first maximum: candidates are in prior (or Gumbel) order
        res.row = int(cands[best])
        if res.row != int(np.argmax(logits)):
            st['changed'] += 1
        prior = res.prior
        visits = len(cands) * cfg.seeds
        weight = prior[cands].sum()
        searched_mean = float((prior[cands] * q).sum() / weight) if weight > 0 else float(q.mean())
        # Critic error against the rollouts: V + potential at the root vs the prior-weighted searched Q.
        error = res.v_root - searched_mean
        st['value_err_n'] += 1
        st['value_err_sum'] += error
        st['value_err_abs'] += abs(error)
        st['value_err_sq'] += error * error
        v_mix = (res.v_root + visits * searched_mean) / (1 + visits)
        completed = np.full(len(logits), v_mix)
        completed[cands] = q
        res.target = softmax(logits + completed / cfg.tau).astype(np.float32)
        del res._gumbel

    def _rollouts(self, env, roots, results, jobs, utility, sc, stats, *, cfg: SearchConfig | None = None):
        torch = self.torch
        cfg = self.cfg if cfg is None else cfg
        from ember_rl.general_model import row_chunks, search_row_chunks, to_batch
        n = len(jobs)
        dst = np.arange(n, dtype=np.int32)
        root_of = np.array([j[0] for j in jobs])
        src = np.array([roots[i].slot for i in root_of], np.int32)
        seeds = np.array([j[3] for j in jobs], np.int64)
        ctrls = None
        if cfg.opponent == 'policy':
            ctrls = [dict(heroes='external', monsters='external') for _ in jobs]
        elif any(roots[i].controllers is not None for i in root_of):
            ctrls = [roots[i].controllers for i in root_of]
        first = np.array([results[i].cands[ci] for i, ci, _, _ in jobs], np.int32)
        with self.env_stage:
            clock = time.time()
            sc.fork(src, dst, dice_seeds=seeds, controllers=ctrls, source=env)
            info = sc.step(dst, first)
            stats['env_seconds'] += time.time() - clock
        cost = np.zeros(n)                 # move penalties of T's moves so far (the candidate's included)
        if cfg.move_penalty:               # per square walked (info['moved']; else one per move row)
            if 'moved' in info:
                cost += cfg.move_penalty * np.asarray(info['moved'], np.float64)
            else:
                for g, (i, ci, _, _) in enumerate(jobs):
                    if roots[i].kinds is None:
                        raise ValueError('move_penalty needs Root.kinds (the action kind of every legal row)')
                    cost[g] = cfg.move_penalty * (int(roots[i].kinds[first[g]]) == MOVE_KIND)
        stats['forks'] += n
        cur = {k: np.array(v) for k, v in info.items()}
        own = np.array([TEAM_CODE[roots[i].team] for i in root_of], np.int8)
        sign = np.where(own == 0, 1., -1.)
        root_round = np.array([roots[i].round for i in root_of])
        last_actor = np.array([roots[i].actor for i in root_of])
        last_round = root_round.copy()
        count = np.zeros(n, np.int64)      # own turns started (turns) or own decisions (steps) since the root
        depth = np.ones(n, np.int64)       # decisions executed in the fork (the candidate included)
        kind, h = cfg.horizon_kind, cfg.horizon_n
        live = dst
        truncated, leaves = [], []
        iterations = 0
        hpool = self._host_pools.get(id(sc))
        # Precompute (root_idx, team_code) -> model id once per rollout batch to avoid per-slot Python loops.
        id_to_model = {}
        root_model_ids = np.full((len(roots), 2), -1, dtype=np.int64)
        for r_idx, r in enumerate(roots):
            for t_code, t_name in enumerate(TEAMS):
                m = r.models.get(t_name)
                if m is not None:
                    mid = id(m)
                    id_to_model[mid] = m
                    root_model_ids[r_idx, t_code] = mid
        while len(live):
            iterations += 1
            done = cur['done'][live]
            for g in live[done]:
                if cur['terminated'][g]:
                    utility[root_of[g]][jobs[g][1], jobs[g][2]] = self._terminal(cur, g, own[g]) - cost[g]
                    self._leaf(stats, depth[g], terminal=True)
                else:
                    truncated.append(int(g))
            alive = live[~done]
            if not len(alive):
                break
            team = cur['team'][alive]
            mine = team == own[alive]
            actor, rnd = cur['actor'][alive], cur['round'][alive]
            if kind == 'turns':
                new = mine & ((actor != last_actor[alive]) | (rnd != last_round[alive]))
                count[alive[new]] += 1
                leaf = mine & (count[alive] >= h)
            elif kind == 'rounds':
                leaf = mine & (rnd >= root_round[alive] + h)
            else:
                count[alive[mine]] += 1
                leaf = mine & (count[alive] >= h)
            leaf |= mine & (depth[alive] >= cfg.max_depth)
            last_actor[alive[mine]] = actor[mine]
            last_round[alive[mine]] = rnd[mine]
            # Horizon leaves wait for one value pass after the loop: a leaf is never stepped again, so its
            # state, potential and cost stay as they are now.
            if leaf.any():
                leaves.extend(alive[leaf].tolist())
                keep = ~leaf
                alive, team, mine = alive[keep], team[keep], mine[keep]
                if not len(alive):
                    break
            with self.env_stage:
                clock = time.time()
                obs = sc.observe(alive)
                stats['env_seconds'] += time.time() - clock
            mids = root_model_ids[root_of[alive], team]
            if (mids < 0).any():
                bad = int(np.flatnonzero(mids < 0)[0])
                name = TEAMS[int(team[bad])]
                raise RuntimeError(f'a fork surfaced a {name} decision but no {name} rollout policy was given')
            groups = {}
            models = {}
            first_mid = int(mids[0])
            if (mids == first_mid).all():
                models[first_mid] = id_to_model[first_mid]
                groups[(first_mid, False)] = np.arange(len(alive), dtype=np.intp)
            else:
                seen_mids = []
                for mid in mids.tolist():
                    if mid not in models:
                        models[mid] = id_to_model[mid]
                        seen_mids.append(mid)
                for mid in seen_mids:
                    groups[(mid, False)] = np.flatnonzero(mids == mid)
            order, picks, kinds = [], [], []
            with self.model_stage, torch.no_grad():
                clock = time.time()
                chunks = search_row_chunks if self.group_actions else row_chunks
                for (mid, _), idx, part in self._chunks(obs, groups, chunks, models):
                    batch = hpool.stage_to_device(part) if hpool is not None else to_batch(part, self.device)
                    with self.gpu_lock:
                        logits, _ = models[mid](batch, check=False)
                        if cfg.rollout == 'greedy':
                            chosen = logits.argmax(-1)
                        else:
                            chosen = torch.distributions.Categorical(logits=logits).sample()
                        del logits
                    stats['forward_rows'] += len(idx)
                    order.append(idx)
                    picks.append(chosen)            # stays on the GPU: one transfer for the whole iteration
                    kinds.append(part['cand_ids'][:, :, 0])
                chosen = torch.cat(picks).cpu().numpy() if picks else np.zeros(0, np.int64)
                stats['model_seconds'] += time.time() - clock     # .cpu() waits for the GPU
            if not len(chosen):
                break
            order = np.concatenate(order)
            step_slots = np.asarray(alive[order], np.int32)
            step_own = mine[order]
            with self.env_stage:
                clock = time.time()
                info = sc.step(step_slots, np.asarray(chosen, np.int32))
                stats['env_seconds'] += time.time() - clock
            if cfg.move_penalty:           # T's own walks only
                if 'moved' in info:
                    walked = np.asarray(info['moved'], np.float64)
                else:
                    cuts = np.cumsum([len(k) for k in kinds])[:-1]
                    walked = np.concatenate([k[np.arange(len(k)), c] == MOVE_KIND
                                             for k, c in zip(kinds, np.split(chosen, cuts))]).astype(np.float64)
                cost[step_slots] += cfg.move_penalty * walked * np.asarray(step_own, np.float64)
            for k, v in info.items():
                cur[k][step_slots] = v
            depth[step_slots] += 1
            live = step_slots
        # One value pass for every leaf of this batch of forks: horizon leaves (the searching team is to act)
        # and truncated games (round limit), both seen from the searching team's side.
        pending = [(g, False) for g in leaves] + [(g, True) for g in truncated]
        if pending:
            from ember_rl.general_env import VALUE_INPUTS
            from ember_rl.general_model import GeneralActorCritic, trimmed_rows
            idx = np.asarray([g for g, _ in pending], np.int32)
            by_model = defaultdict(list)
            models = {}
            for p, g in enumerate(idx):
                model = roots[root_of[g]].models[roots[root_of[g]].team]
                models[id(model)] = model
                by_model[id(model)].append(p)
            # Older wheels and custom critics retain the full observation contract.
            observe_value = getattr(sc, 'observe_value', None)
            state_only = observe_value is not None and all(type(m) is GeneralActorCritic for m in models.values())
            observe_seconds = 0.
            final = None
            if not state_only:
                with self.env_stage:
                    start = time.time()
                    final = sc.observe(idx, team=own[idx])
                    observe_seconds += time.time() - start
            value_observe_wait = 0.
            with self.model_stage, torch.no_grad():
                clock = time.time()
                for mid, ps in by_model.items():
                    fields = final
                    if final is not None and type(models[mid]) is GeneralActorCritic:
                        fields = {name: final[name] for name in VALUE_INPUTS if name in final}
                    outputs = []
                    # Rust alternates two borrowed buffers. Before reusing one, wait only for its
                    # host-to-device copies. The value readback below drains the model group's stream.
                    copies = []
                    if state_only and len(ps) > 2 * VALUE_ROWS and torch.device(self.device).type == 'cuda':
                        copies = [torch.cuda.Event(), torch.cuda.Event()]
                    for chunk, at in enumerate(range(0, len(ps), VALUE_ROWS)):
                        rows = ps[at:at + VALUE_ROWS]
                        if state_only:
                            if copies and chunk >= 2:
                                copies[chunk % 2].synchronize()
                            slots = idx[rows]
                            waiting = time.time()
                            with self.env_stage:
                                start = time.time()
                                fields = observe_value(slots, team=own[slots])
                                observe_seconds += time.time() - start
                            value_observe_wait += time.time() - waiting
                            rows = slice(None)
                        elif rows[-1] - rows[0] + 1 == len(rows):
                            rows = slice(rows[0], rows[-1] + 1)
                        width = fields['cand_mask'].shape[1] if 'cand_mask' in fields else 0
                        creatures = fields['creature_mask'][rows].sum(axis=1)
                        part = trimmed_rows(fields, rows, width, max(1, int(creatures.max())))
                        batch = hpool.stage_to_device(part) if hpool is not None else to_batch(part, self.device)
                        if copies:
                            copies[chunk % 2].record(torch.cuda.current_stream(self.device))
                        with self.gpu_lock:
                            outputs.append(models[mid].value(batch, check=False).float())
                    values = torch.cat(outputs).cpu().numpy()
                    stats['value_rows'] += len(ps)
                    for p, v in zip(ps, values):
                        g = idx[p]
                        utility[root_of[g]][jobs[g][1], jobs[g][2]] = (float(v) + sign[g] * float(cur['potential'][g])
                                                                       - cost[g])
                        self._leaf(stats, depth[g], terminal=pending[p][1])
                stats['model_seconds'] += time.time() - clock - value_observe_wait
            stats['truncated_leaves'] += len(truncated)
            stats['env_seconds'] += observe_seconds
        stats['iterations'] += iterations
        stats['batches'] += 1

    @staticmethod
    def _leaf(stats, depth, terminal):
        stats['leaves'] += 1
        stats['depth'] += int(depth)
        stats['terminal_leaves'] += int(terminal)

    @staticmethod
    def _terminal(cur, g, own):
        """Utility of a terminated fork in the searching team's terms."""
        sign = 1. if own == 0 else -1.
        if int(cur['task_end'][g]) == 2:          # health-score horizon
            return sign * float(cur['score'][g])
        winner = int(cur['winner'][g])
        if winner < 0:
            return 0.
        return 1. if winner == own else -1.

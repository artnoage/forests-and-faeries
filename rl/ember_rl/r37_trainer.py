"""Rule-37 multi-method RL trainer (subclass of ``GeneralTrainer``).

Supports all 12 overnight Rule-37 from-scratch RL methods in one unified,
apples-to-apples trainer:
  - ``--env-opponent``: native | tactical | tactical_preview | mix
  - ``--opp-curriculum``: update-threshold ramp, e.g. ``0:native,60:tactical,150:tactical_preview``
  - ``--hero-level-curriculum``: update-threshold hero-level cap, e.g. ``0:1,50:2,120:3,220:5``
  - ``--bc-warmup-updates``: fast Tactical AI DAgger/BC warmstart before PPO/League
  - ``--tactical-bc-coef`` (+ ``--tactical-bc-final``, ``--tactical-bc-decay-updates``):
    online decaying Tactical AI cross-entropy prior during PPO
  - ``--search-opponent-ctrl``: Rust controller used inside ``BatchEnv.fork`` lookahead rollouts
  - ``--eval-tactical``: evaluate BOTH teams against BOTH ``native`` and ``tactical_preview``
    on the exact same fixed 512-spec Rule-37 eval panel every eval round.
"""
from __future__ import annotations

import copy
import json
import time
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

from ember_rl.duel import OTHER, TEAMS, parser as base_parser, prepare_args
from ember_rl.general_duel import GeneralTrainer, info_row
from ember_rl.general_env import EpisodeSpec, load_specs


def parse_schedule(spec: str, cast=str) -> list[tuple[int, object]]:
    if not spec or not spec.strip():
        return []
    out = []
    for part in spec.split(','):
        part = part.strip()
        if not part:
            continue
        k, sep, v = part.partition(':')
        if not sep:
            raise ValueError(f'bad curriculum entry {part!r}; expected UPDATE:VALUE')
        out.append((int(k.strip()), cast(v.strip())))
    out.sort(key=lambda x: x[0])
    return out


def active_stage(schedule: list[tuple[int, object]], updates: int, default):
    val = default
    for thresh, stage_val in schedule:
        if updates >= thresh:
            val = stage_val
    return val


def parse_opp_search_ladder(spec: str, move_penalty: float = 0.0,
                            default_scratch: int = 2048) -> list[tuple[float, object]]:
    """Parse semicolon-separated frozen-opponent MCTS curriculum stages:
    ``prob:sims=...,k=...,chance_seeds=...,skip_p=...;...`` -> ``[(prob, SearchConfig), ...]``."""
    if not spec or not spec.strip():
        return []
    from ember_rl.search import SearchConfig, parse_search
    base = SearchConfig(skip_p=0.92, scratch=default_scratch, move_penalty=move_penalty)
    stages = []
    for raw in spec.split(';'):
        raw = raw.strip()
        if not raw:
            continue
        p_str, sep, cfg_str = raw.partition(':')
        if not sep:
            raise ValueError(f'bad opp-search stage {raw!r}; expected PROB:sims=...,k=...,chance_seeds=...')
        prob = float(p_str.strip())
        if not (0.0 <= prob <= 1.0):
            raise ValueError(f'opp-search prob must be in [0, 1], got {prob}')
        cfg = parse_search(cfg_str.strip(), base=base)
        if cfg is None:
            raise ValueError(f'opp-search stage {raw!r} must define a valid SearchConfig')
        stages.append((prob, cfg))
    return stages


def r37_controller_names(controllers, units=None) -> dict:
    """Map controller tuples to ``ember_rs.BatchEnv`` controller strings."""
    if units:
        return dict(heroes='native', monsters='native', external_units=[int(k) for k in units])
    out = {}
    for team in TEAMS:
        c = controllers[team]
        if c[0] == 'native':
            out[team] = 'native'
        elif c[0] == 'bot':
            out[team] = c[1]
        else:
            out[team] = 'external'
    return out


def is_env_bot(ctrl) -> bool:
    return ctrl[0] in ('native', 'bot')


def benchmark_game(round_id, team, opponent, episode):
    label = 'native' if opponent[0] == 'native' else opponent[1]
    controllers = {team: ('frozen', f'eval-{round_id}-{team}'), OTHER[team]: opponent}
    return dict(controllers=controllers, native=tuple(t for t, c in controllers.items() if is_env_bot(c)),
                round=round_id, name=f'{team}-vs-{label}', learner_team=team, **episode)


def recover_reset_evaluations(payload, checkpoint):
    """Older pipelined saves could omit games sent to Rust for reset between two lane replies."""
    rounds = payload.get('evaluations') or {}
    args = payload.get('args') or {}
    if not rounds or not args.get('pipeline_env') or 'eval_tactical' not in args:
        return 0
    episodes = args.get('eval_native_episodes') or args['eval_episodes']
    opponents = [('native',), ('bot', 'tactical_preview')] if args['eval_tactical'] else [('native',)]
    recovered = 0
    for rid, state in rounds.items():
        counts = defaultdict(Counter)
        for name, items in state['record']['items'].items():
            counts[name].update(item['spec'] for item in items)
        for item in state['unfinished']:
            counts[item['name']][item['spec']] += 1
        matchups = [benchmark_game(rid, team, opponent, {}) for team in TEAMS for opponent in opponents]
        if all(counts[game['name']].total() == episodes for game in matchups):
            continue
        # Every matchup in this frozen round uses the same multiset, including repeated seeds.
        reference = next((cases for cases in counts.values() if cases.total() == episodes), None)
        if reference is None:
            path = Path(checkpoint).parent / 'eval-specs.jsonl'
            if not path.is_file() and args.get('eval_specs'):
                path = Path(args['eval_specs'])
            specs = load_specs(path)
            reference = Counter(specs[k % len(specs)] for k in range(episodes))
        for game in matchups:
            present = counts[game['name']]
            if present - reference:
                raise ValueError(f"saved evaluation cases disagree with the fixed panel for {game['name']}")
            for spec in (reference - present).elements():
                state['unfinished'].append(dict(game, spec=spec))
                recovered += 1
    return recovered


def r37_parser():
    p = base_parser()
    p.add_argument('--observation-window', type=int, choices=(1, 3), default=1,
                   help='Number of consecutive observations per seat including the current decision')
    p.add_argument('--policy-mode', choices=('flat', 'balanced', 'hierarchical'), default='flat',
                   help='Policy over legal rows, count-corrected rows or kind then row')
    p.add_argument('--policy-search-shortlist', action='store_true',
                   help='Sample learner search candidates directly without distinct-kind priority. '
                        'Does not change opponent search, branching limits or simulation counts.')
    p.add_argument('--env-opponent', choices=('native', 'tactical', 'tactical_preview', 'mix'),
                   default='native', help='Rust bot controller for non-self-play opponent slots')
    p.add_argument('--opp-curriculum', default='',
                   help='update:opponent schedule, e.g. 0:native,60:tactical,150:tactical_preview')
    p.add_argument('--hero-level-curriculum', default='',
                   help='update:max_hero_level schedule, e.g. 0:1,50:2,120:3,220:5')
    p.add_argument('--hero-levels-file', default='',
                   help='JSON mapping encounter_id -> max hero level (1..5)')
    p.add_argument('--bc-warmup-updates', type=int, default=0,
                   help='Initial Tactical AI DAgger/BC warmup updates per team before PPO')
    p.add_argument('--bc-lr', type=float, default=3e-4,
                   help='Adam LR during BC warmup (resets to --lr when PPO begins)')
    p.add_argument('--bc-profile', choices=('story', 'tactical', 'tactical_preview'),
                   default='tactical_preview', help='Tactical AI profile used for BC / online KL')
    p.add_argument('--tactical-bc-coef', type=float, default=0.0,
                   help='Initial online Tactical AI cross-entropy regularization weight during PPO')
    p.add_argument('--tactical-bc-final', type=float, default=0.0,
                   help='Final online Tactical AI CE weight after decay')
    p.add_argument('--tactical-bc-decay-updates', type=int, default=0,
                   help='PPO updates over which --tactical-bc-coef decays linearly')
    p.add_argument('--search-opponent-ctrl', choices=('native', 'tactical', 'tactical_preview'),
                   default='native', help='Rust bot controller inside lookahead forks')
    p.add_argument('--search-model-opp-start', type=float, default=0.0,
                   help='Initial probability that lookahead uses our own neural model for opponent replies instead of --search-opponent-ctrl')
    p.add_argument('--search-model-opp-end', type=float, default=0.0,
                   help='Final probability that lookahead uses our own neural model for opponent replies')
    p.add_argument('--search-model-opp-decay-updates', type=int, default=300,
                   help='Post-BC updates over which lookahead opponent probability anneals from start to end')
    p.add_argument('--search-model-opp-min-ev', type=float, default=0.70,
                   help='Minimum critic explained_variance required on both teams before annealing lookahead opponent to our neural model')
    p.add_argument('--diversify-search-cands', action='store_true',
                   help='Diversify top-k lookahead candidates across distinct action kinds (move/attack/spell/feature) before repeating kinds')
    p.add_argument('--seed-pool-heroes', nargs='*', default=[],
                   help='Permanent Hall-of-Fame hero checkpoint paths added to the league opponent rotation')
    p.add_argument('--seed-pool-monsters', nargs='*', default=[],
                   help='Permanent Hall-of-Fame monster checkpoint paths added to the league opponent rotation')
    p.add_argument('--hof-share', type=float, default=0.5,
                   help='Fraction of pool-opponent draws taken from seeded Hall-of-Fame models when both HoF and dynamic snapshots exist')
    p.add_argument('--opp-search-ladder', default='',
                   help='Semicolon-separated frozen-opponent MCTS stages: PROB:sims=...,k=...,chance_seeds=...,skip_p=...;...')
    p.add_argument('--opp-search-target', choices=('hof', 'pool'), default='hof',
                   help='Which frozen pool opponents receive escalating lookahead (hof: seeded HoF only; pool: all pool models)')
    p.add_argument('--opp-search-promote-wr', type=float, default=0.52,
                   help='Per-team rolling win-rate threshold against searched opponents to promote to the next ladder level (<=0 disables adaptive promotion)')
    p.add_argument('--opp-search-min-games', type=int, default=200,
                   help='Minimum completed games against searched opponents at the current level before promotion')
    p.add_argument('--opp-search-ema-alpha', type=float, default=0.01,
                   help='EMA smoothing factor for per-team win rate against searched opponents')
    p.add_argument('--opp-search-stage-updates', type=int, default=0,
                   help='Fixed post-BC updates per ladder stage when --opp-search-promote-wr <= 0')
    p.add_argument('--opp-search-scratch', type=int, default=2048,
                   help='Scratch env slots for opponent lookahead when learner --search is off')
    p.add_argument('--eval-tactical', action='store_true',
                   help='Evaluate both teams against tactical_preview in addition to native')
    p.add_argument('--train-team', choices=('both', 'heroes', 'monsters'), default='both',
                   help='Train both seats simultaneously or freeze one side and devote 100%% of rollouts to the other')
    p.add_argument('--monster-hp-curriculum', default='',
                   help='Monster training Temp-HP scale schedule (eval always 1.0), e.g. 0:1.35,40:1.25,80:1.15,120:1.08,160:1.0')
    return p


class R37Trainer(GeneralTrainer):
    """Unified Rule-37/39 trainer supporting Tactical opponents, lookahead, escalating
    opponent-lookahead curricula, BC warmstart, online Tactical KL shaping, and curricula."""

    def __init__(self, args, env=None):
        self._opp_sched = parse_schedule(args.opp_curriculum, str)
        self._lvl_sched = parse_schedule(args.hero_level_curriculum, int)
        self._mhp_sched = parse_schedule(getattr(args, 'monster_hp_curriculum', ''), float)
        self._train_team = getattr(args, 'train_team', 'both')
        self._hero_levels: dict[str, int] = {}
        if args.hero_levels_file:
            self._hero_levels = json.loads(Path(args.hero_levels_file).read_text())
        self._bc_done = {
            t: (args.bc_warmup_updates <= 0 or (self._train_team != 'both' and t != self._train_team))
            for t in TEAMS
        }
        self._opp_ladder = parse_opp_search_ladder(
            getattr(args, 'opp_search_ladder', ''),
            move_penalty=getattr(args, 'move_penalty', 0.0),
            default_scratch=int(getattr(args, 'opp_search_scratch', 2048) or 2048),
        )
        self._opp_search_state = {
            t: dict(level=0, stage_games=0, total_games=0, ema_wr=0.5) for t in TEAMS
        }
        self._opp_search_stats: Counter = Counter()
        self._opp_search_logged: Counter = Counter()
        # Restoring a checkpoint can finish a round during the base constructor.
        self.eval_cases = Path(args.output) / 'eval-cases'
        self.eval_cases.mkdir(exist_ok=True, parents=True)
        super().__init__(args, env=env)

        self._opp_lookahead = None
        if self._opp_ladder:
            if self.lookahead is not None:
                self._opp_lookahead = self.lookahead
            else:
                if not hasattr(self.env, 'fork'):
                    raise SystemExit('--opp-search-ladder needs BatchEnv.fork')
                from ember_rl.search import Lookahead
                self._opp_lookahead = Lookahead(
                    self.env, self._opp_ladder[0][1], self.device, seed=args.seed + 17917,
                    group_actions=getattr(args, 'group_search_actions', False),
                    threads=args.env_threads, diversify_kinds=True,
                )
            self.log_row(dict(
                type='opp_search_ladder',
                target=getattr(args, 'opp_search_target', 'hof'),
                promote_wr=float(getattr(args, 'opp_search_promote_wr', 0.52)),
                min_games=int(getattr(args, 'opp_search_min_games', 200)),
                stages=[dict(level=i, prob=p, search=c.to_text()) for i, (p, c) in enumerate(self._opp_ladder)],
                state=copy.deepcopy(self._opp_search_state),
            ), 'OPP_SEARCH_LADDER')

        # On --resume, preserve completed BC warmup state, PPO LR, and trim pool to requested pool_size.
        for team in TEAMS:
            if args.bc_warmup_updates > 0 and self.updates.get(team, 0) >= args.bc_warmup_updates:
                self._bc_done[team] = True
            if args.pool_size > 0 and len(self.policies.pool.get(team, [])) > args.pool_size:
                self.policies.pool[team] = self.policies.pool[team][-args.pool_size:]

        # Build hero-level curriculum pools over training encounters
        self._level_pools: dict[int, list[str]] = {}
        if self._lvl_sched:
            train_encs = self.specs.train_encounters()
            for max_l in (1, 2, 3, 4, 5):
                pool = [e for e in train_encs if self._hero_levels.get(e, 3) <= max_l]
                self._level_pools[max_l] = pool or train_encs
            self.log_row(dict(type='curriculum_pools', counts={str(k): len(v) for k, v in self._level_pools.items()}),
                         'CURRICULUM')

        # If BC warmup is still active, start Adam at bc_lr; if resumed past BC, ensure PPO lr.
        if args.bc_warmup_updates > 0:
            for team in TEAMS:
                target_lr = args.bc_lr if not self._bc_done[team] else args.lr
                for pg in self.policies.optimizer[team].param_groups:
                    pg['lr'] = target_lr
        if self.lookahead is not None and getattr(args, 'diversify_search_cands', False):
            self.lookahead.diversify_kinds = True

        # Permanent Hall-of-Fame opponent pool (supports mixed d_model checkpoints without polluting checkpoint.pt)
        self._hof_pool: dict[str, list[tuple[str, object]]] = {t: [] for t in TEAMS}
        for team, paths in (('heroes', getattr(args, 'seed_pool_heroes', None) or []),
                            ('monsters', getattr(args, 'seed_pool_monsters', None) or [])):
            for p_str in paths:
                if not p_str:
                    continue
                pth = Path(p_str)
                lbl = f'hof:{pth.parent.name}:{pth.stem}' if pth.parent.name else f'hof:{pth.stem}'
                m = self.policies.load_frozen(str(pth), team)
                self._hof_pool[team].append((lbl, m))
        if any(self._hof_pool.values()):
            self.log_row(dict(type='hof_pool',
                              heroes=[l for l, _ in self._hof_pool['heroes']],
                              monsters=[l for l, _ in self._hof_pool['monsters']],
                              hof_share=float(getattr(args, 'hof_share', 0.5))), 'HOF_POOL')

        # Unified dual benchmarks: native + tactical_preview
        self.benchmarks = {}
        for team in TEAMS:
            b = [('native',)]
            if args.eval_tactical:
                b.append(('bot', 'tactical_preview'))
            self.benchmarks[team] = b

    def _mean_updates(self) -> int:
        if self._train_team != 'both':
            return int(self.updates[self._train_team])
        return min(self.updates['heroes'], self.updates['monsters'])

    def _current_monster_hp_scale(self) -> float:
        if not self._mhp_sched:
            return 1.0
        return max(1.0, float(active_stage(self._mhp_sched, int(self.updates['monsters']), 1.0)))

    def _draw_bot_controller(self):
        mode = active_stage(self._opp_sched, self._mean_updates(), self.args.env_opponent)
        if mode == 'mix':
            choice = self.rng.choice(('native', 'tactical', 'tactical_preview'))
            return ('native',) if choice == 'native' else ('bot', choice)
        return ('native',) if mode == 'native' else ('bot', mode)

    def _current_tactical_bc_coef(self, team: str) -> float:
        base = float(self.args.tactical_bc_coef)
        if base <= 0.0:
            return 0.0
        final = float(self.args.tactical_bc_final)
        decay = int(self.args.tactical_bc_decay_updates)
        if decay <= 0:
            return base
        u = max(0, self.updates[team] - self.args.bc_warmup_updates)
        frac = min(1.0, u / float(decay))
        return base + (final - base) * frac

    def _controller_names(self, controllers, units=None):
        return r37_controller_names(controllers, units)

    def _needs_tactical_labels(self) -> bool:
        if any(not self._bc_done[t] for t in TEAMS):
            return True
        return self.args.tactical_bc_coef > 0.0 or self.args.tactical_bc_final > 0.0

    # ---- Escalating opponent-lookahead curriculum ----

    def _is_opp_search_target(self, ctrl) -> bool:
        if not self._opp_ladder or ctrl[0] != 'pool':
            return False
        target = getattr(self.args, 'opp_search_target', 'hof')
        return target == 'pool' or str(ctrl[2]).startswith('hof:')

    def _opp_search_stage(self, learner_team: str):
        if not self._opp_ladder:
            return 0.0, None
        max_idx = len(self._opp_ladder) - 1
        st = self._opp_search_state[learner_team]
        if float(getattr(self.args, 'opp_search_promote_wr', 0.52)) <= 0.0:
            step = int(getattr(self.args, 'opp_search_stage_updates', 0) or 0)
            if step > 0:
                u = max(0, self.updates.get(learner_team, 0) - int(self.args.bc_warmup_updates))
                st['level'] = min(max_idx, u // step)
        lvl = max(0, min(max_idx, int(st['level'])))
        return self._opp_ladder[lvl]

    def record_opponent(self, controllers, info):
        super().record_opponent(controllers, info)
        if not self._opp_ladder:
            return
        for learner_team in TEAMS:
            opp_team = OTHER[learner_team]
            if controllers[learner_team][0] != 'learner' or not self._bc_done[learner_team]:
                continue
            if not self._is_opp_search_target(controllers[opp_team]):
                continue
            outcome, _ = self.eval_outcome(learner_team, info)
            win = 1.0 if outcome in ('win', 'horizon_win') else (0.5 if outcome in ('draw', 'horizon_draw') else 0.0)
            st = self._opp_search_state[learner_team]
            st['total_games'] += 1
            st['stage_games'] += 1
            alpha = max(1e-4, min(1.0, float(getattr(self.args, 'opp_search_ema_alpha', 0.01))))
            eff_alpha = max(alpha, 1.0 / st['stage_games'])
            st['ema_wr'] = eff_alpha * win + (1.0 - eff_alpha) * st['ema_wr']
            promote_wr = float(getattr(self.args, 'opp_search_promote_wr', 0.52))
            min_games = int(getattr(self.args, 'opp_search_min_games', 200))
            if promote_wr > 0.0 and st['level'] + 1 < len(self._opp_ladder):
                if st['stage_games'] >= min_games and st['ema_wr'] >= promote_wr:
                    old_lvl = st['level']
                    prev_wr, prev_games = round(st['ema_wr'], 4), st['stage_games']
                    st['level'] = old_lvl + 1
                    st['stage_games'] = 0
                    st['ema_wr'] = 0.5
                    prob, cfg = self._opp_ladder[st['level']]
                    self.log_row(dict(
                        type='opp_search_promote', team=learner_team, from_level=old_lvl, to_level=st['level'],
                        prev_wr=prev_wr, prev_games=prev_games, prob=prob, search=cfg.to_text(),
                        updates=dict(self.updates), decisions=dict(self.decisions),
                    ), f'BOSS_UP {learner_team}')

    def extra_state(self):
        state = super().extra_state()
        if self._opp_ladder:
            state['opp_search'] = copy.deepcopy(self._opp_search_state)
            state['opp_search_stats'] = dict(self._opp_search_stats)
        return state

    def load_extra_state(self, payload):
        super().load_extra_state(payload)
        recovered = recover_reset_evaluations(payload, self.args.resume)
        if recovered:
            self.log_row(dict(type='eval_reset_recovered', games=recovered), 'EVAL_RESET_RECOVERED')
        saved = payload.get('opp_search')
        if isinstance(saved, dict):
            for t in TEAMS:
                if isinstance(saved.get(t), dict):
                    self._opp_search_state[t].update(saved[t])
        if isinstance(payload.get('opp_search_stats'), dict):
            self._opp_search_stats.update(payload['opp_search_stats'])

    def extra_progress(self):
        out = super().extra_progress()
        if self._mhp_sched:
            out['monster_hp_scale'] = round(self._current_monster_hp_scale(), 4)
        if not self._opp_ladder:
            return out
        now = Counter(self._opp_search_stats)
        delta = {k: v - self._opp_search_logged.get(k, 0) for k, v in now.items()}
        self._opp_search_logged = now
        teams = {}
        for t in TEAMS:
            st = self._opp_search_state[t]
            prob, cfg = self._opp_search_stage(t)
            teams[t] = dict(
                level=int(st['level']), max_level=len(self._opp_ladder) - 1,
                prob=prob, sims=cfg.sims, k=cfg.k, chance_seeds=cfg.chance_seeds,
                stage_games=int(st['stage_games']), total_games=int(st['total_games']),
                ema_wr=round(float(st['ema_wr']), 4),
            )
        row = dict(teams=teams)
        for k in ('roots', 'searched', 'skipped', 'changed', 'forks', 'nodes',
                  'deterministic_edges', 'stochastic_edges', 'seconds', 'model_seconds',
                  'forward_calls', 'forward_rows', 'history_slots', 'history_frames'):
            if delta.get(k):
                row[k] = round(delta[k], 2) if isinstance(delta[k], float) else delta[k]
        out['opp_search'] = row
        return out

    def search_opponents(self, groups, live, obs):
        """Batch decision-time lookahead across ALL frozen Boss/pool opponent keys in one MCTS call per stage."""
        la = self._opp_lookahead
        if la is None:
            return {}
        from ember_rl.general_model import forward_in_chunks, select
        from ember_rl.search import Root, root_hidden
        by_stage = defaultdict(list)    # stage_cfg -> list[(live_pos, Root)]
        src_env = self.env
        for key, index in groups.items():
            if key[0] == 'learner' or not self._is_opp_search_target(key):
                continue
            opp_team, model = key[1], key[3]
            learner_team = OTHER[opp_team]
            if not self._bc_done[learner_team]:
                continue
            prob, stage_cfg = self._opp_search_stage(learner_team)
            if prob <= 0.0 or stage_cfg is None:
                continue
            picked_pos = [
                i for i in index
                if self.slot_state[live[i]]['eval'] is None
                and self.slot_state[live[i]]['controllers'][learner_team][0] == 'learner'
                and la.rng.random() < prob
            ]
            if not picked_pos:
                continue
            part = select(obs, picked_pos)
            logits, values = forward_in_chunks(model, part, self.device, pool=self._act_pool)
            logits, values = logits.float().cpu().numpy(), values.float().cpu().numpy()
            legal = part['cand_mask'].sum(1)
            for p, i in enumerate(picked_pos):
                g = live[i]
                src_env, slot_id = self._active_search_env_and_slot(g)
                info = self.infos[g]
                by_stage[stage_cfg].append((i, Root(
                    slot=slot_id, team=opp_team, logits=logits[p, :legal[p]], value=float(values[p]),
                    round=info['round'], actor=info['actor'], potential=info['potential'],
                    models={opp_team: model, learner_team: self.policies.learner[learner_team]},
                    controllers={opp_team: 'external', learner_team: 'external'},
                    frames=self.slot_state[g].get('frames', {}).get(opp_team),
                    hidden=root_hidden(part, p), kinds=part['cand_ids'][p, :legal[p], 0],
                )))
        chosen = {}
        for stage_cfg, items in by_stage.items():
            positions = [pos for pos, _ in items]
            roots = [rt for _, rt in items]
            results = la.search(src_env, roots, explore=False, cfg=stage_cfg, stats=self._opp_search_stats)
            for pos, res in zip(positions, results, strict=True):
                chosen[pos] = int(res.row)
        return chosen

    # ---- Episode & curriculum sampling ----

    def choose_pool(self, team):
        hof = self._hof_pool.get(team, [])
        dyn = self.policies.pool.get(team, [])
        if hof and dyn:
            share = max(0.0, min(1.0, float(getattr(self.args, 'hof_share', 0.5))))
            return self.rng.choice(hof if self.rng.random() < share else dyn)
        if hof:
            return self.rng.choice(hof)
        return super().choose_pool(team)

    def new_episode(self, gslot):
        args = self.args
        if self.takes_eval(gslot):
            item = self.eval_queue.popleft()
            self.slots_in_eval += 1
            return item['controllers'], self.eval_job(item), item
        # Single-team focused training (--train-team monsters or heroes): 100% of rollouts train one seat
        # against a fixed, non-drifting opponent mix (frozen HoF/pool + escalating Boss MCTS + bots).
        if self._train_team != 'both':
            train_t = self._train_team
            opp_t = OTHER[train_t]
            if not self._bc_done[train_t]:
                controllers = {train_t: ('learner', train_t), opp_t: ('bot', args.bc_profile)}
                return controllers, self.training_job(controllers), None
            roll = self.rng.random()
            if roll < args.native_prob:
                opp_ctrl = self._draw_bot_controller()
            else:
                label, model = self.choose_pool(opp_t)
                opp_ctrl = ('pool', opp_t, label, model)
            controllers = {train_t: ('learner', train_t), opp_t: opp_ctrl}
            return controllers, self.training_job(controllers), None
        # During BC warmup, pair one learner with tactical_preview so trajectories are rich & clean
        if any(not self._bc_done[t] for t in TEAMS):
            team = self.rng.choice(TEAMS)
            controllers = {team: ('learner', team), OTHER[team]: ('bot', args.bc_profile)}
            return controllers, self.training_job(controllers), None
        roll = self.rng.random()
        controllers = {team: ('learner', team) for team in TEAMS}
        if roll >= args.self_play_prob:
            team = self.rng.choice(TEAMS)
            if roll < args.self_play_prob + args.native_prob:
                controllers[team] = self._draw_bot_controller()
            else:
                label, model = self.choose_pool(team)
                controllers[team] = ('pool', team, label, model)
        return controllers, self.training_job(controllers), None

    def training_job(self, controllers):
        mhp = self._current_monster_hp_scale()
        if self._lvl_sched:
            max_l = active_stage(self._lvl_sched, self._mean_updates(), 5)
            if max_l < 5:
                pool = self._level_pools[max_l]
                enc = self.rng.choice(pool)
                spec = EpisodeSpec(enc, self.rng.randrange(2**31), self.rng.randrange(2**31),
                                   self.rng.randrange(2**31), -1, -1)
                return dict(spec=spec, native=tuple(t for t, c in controllers.items() if is_env_bot(c)),
                            balance=None, monster_hp_scale=mhp)
        job = super().training_job(controllers)
        job['native'] = tuple(t for t, c in controllers.items() if is_env_bot(c))
        if mhp > 1.0001:
            job['monster_hp_scale'] = mhp
        return job

    def schedule_eval(self):
        """Evaluate every team vs both native and (when enabled) tactical_preview on the exact 512 eval specs."""
        args, round_id = self.args, self.eval_index
        self.eval_index += 1
        for team in TEAMS:
            key = f'eval-{round_id}-{team}'
            self.policies.frozen[key] = copy.deepcopy(self.policies.learner[team]).eval().requires_grad_(False)
        record = dict(round=round_id, updates=dict(self.updates), decisions=dict(self.decisions),
                      elapsed=self.elapsed(), results=defaultdict(list), items=defaultdict(list), pending=0)
        episodes = args.eval_native_episodes or args.eval_episodes
        for learner_team in TEAMS:
            for bench in self.benchmarks[OTHER[learner_team]]:
                for k in range(episodes):
                    self.eval_queue.append(benchmark_game(round_id, learner_team, bench, self.eval_episode(k, True)))
                    record['pending'] += 1
        self.eval_rounds[round_id] = record

    def complete_eval_round(self, round_id):
        record = self.eval_rounds[round_id]
        rows = []
        for name, items in record['items'].items():
            for item, (outcome, score) in zip(items, record['results'][name], strict=True):
                rows.append(dict(name=name, team=item['learner_team'], spec=item['spec'].to_json(),
                                 outcome=outcome, score=score))
        path = self.eval_cases / f'{round_id:04d}.json'
        tmp = path.with_suffix('.tmp')
        tmp.write_text(json.dumps(dict(round=round_id, decisions=record['decisions'],
                                       updates=record['updates'], elapsed=record['elapsed'],
                                       cases=rows)) + '\n')
        tmp.replace(path)
        super().complete_eval_round(round_id)

    def reset_slots(self, slots):
        """Identical to GeneralTrainer.reset_slots but maps ('bot', name) -> Rust bot controller."""
        specs, controllers, hp_scales = [], [], []
        for g in slots:
            previous = self.slot_state[g]
            ctrl, job, item = self.new_episode(g)
            self.slot_state[g] = dict(controllers=ctrl, pending={}, eval=item, spec=job['spec'],
                                      episode=previous['episode'] + 1 if previous else 0, units=job.get('units'),
                                      moves=Counter(), walks=Counter(), decided=Counter(), balance=job.get('balance'))
            specs.append(job['spec'])
            controllers.append(r37_controller_names(ctrl, job.get('units')))
            hp_scales.append(1.0 if item is not None else float(job.get('monster_hp_scale', 1.0)))
        info = (self.env.reset(slots, specs, controllers, hp_scales)
                if any(s > 1.0001 for s in hp_scales) else self.env.reset(slots, specs, controllers))
        again = []
        for i, g in enumerate(slots):
            self.infos[g] = info_row(info, i)
            if self.infos[g]['done']:
                again.append(g)
        if again:
            self.finish_games(again)
        return again

    # ---- Tactical Lookahead opponent controller override ----

    def _search_model_opp_prob(self, team: str) -> float:
        args = self.args
        start = float(getattr(args, 'search_model_opp_start', 0.0))
        end = float(getattr(args, 'search_model_opp_end', 0.0))
        if start <= 0.0 and end <= 0.0:
            return 0.0
        min_ev = float(getattr(args, 'search_model_opp_min_ev', 0.70))
        ev_self = self.last_ev.get(team)
        ev_opp = self.last_ev.get(OTHER[team])
        if self._train_team == 'both':
            if ev_self is None or ev_opp is None or ev_self < min_ev or ev_opp < min_ev:
                return 0.0
        else:
            if min_ev > 0.0 and (ev_self is None or ev_self < min_ev):
                return 0.0
        decay = int(getattr(args, 'search_model_opp_decay_updates', 300))
        u = max(0, self.updates.get(team, 0) - int(args.bc_warmup_updates))
        frac = 1.0 if decay <= 0 else min(1.0, u / float(decay))
        return max(0.0, min(1.0, start + (end - start) * frac))

    def search_learner(self, team, live, index, sub):
        from ember_rl.general_model import forward_in_chunks, select
        from ember_rl.search import Root, root_hidden
        la = self.lookahead
        if self.lookahead is not None and getattr(self.args, 'diversify_search_cands', False):
            self.lookahead.diversify_kinds = True
        if self.args.search_step_prob < 1 and la.rng.random() >= self.args.search_step_prob:
            return {}
        pick = [j for j, i in enumerate(index)
                if self.slot_state[live[i]]['eval'] is None and la.rng.random() < self.args.search_prob]
        if not pick:
            return {}
        part = select(sub, pick)
        started = time.time()
        logits, values = forward_in_chunks(self.policies.learner[team], part, self.device, pool=self._act_pool)
        logits, values = logits.float().cpu().numpy(), values.float().cpu().numpy()
        la.stats['root_model_seconds'] += time.time() - started
        legal = part['cand_mask'].sum(1)
        roots = []
        opp_ctrl = self.args.search_opponent_ctrl
        p_model_opp = self._search_model_opp_prob(team)
        opp_team = OTHER[team]
        src_env = self.env
        for p, j in enumerate(pick):
            g = live[index[j]]
            src_env, slot_id = self._active_search_env_and_slot(g)
            info = self.infos[g]
            state = self.slot_state[g]
            game_opp = state['controllers'][opp_team]
            if is_env_bot(game_opp):
                # Exact fast Rust model of the actual bot playing this game!
                bot_name = 'native' if game_opp[0] == 'native' else game_opp[1]
                models = {team: self.policies.learner[team], opp_team: None}
                controllers = {team: 'external', opp_team: bot_name}
            elif p_model_opp <= 0.0 or la.rng.random() < p_model_opp:
                # Model neural enemy counter-play with our own opposing-side learner net:
                # zero oracle peeking at a specific Boss/pool opponent's private weights (AlphaZero-clean),
                # and 100% of neural enemy turns batch into ONE GPU forward instead of 10-15 tiny calls.
                models = {team: self.policies.learner[team], opp_team: self.policies.learner[opp_team]}
                controllers = {team: 'external', opp_team: 'external'}
            else:
                models = {team: self.policies.learner[team], opp_team: None}
                controllers = {team: 'external', opp_team: opp_ctrl}
            roots.append(Root(slot=slot_id, team=team, logits=logits[p, :legal[p]], value=float(values[p]),
                              round=info['round'], actor=info['actor'], potential=info['potential'],
                              models=models, controllers=controllers,
                              hidden=root_hidden(part, p), kinds=part['cand_ids'][p, :legal[p], 0],
                              frames=state.get('frames', {}).get(team),
                              policy_shortlist=getattr(self.args, 'policy_search_shortlist', False)))
        results = la.search(src_env, roots, explore=True)
        self._searched = True
        out = {}
        for j, res in zip(pick, results, strict=True):
            if res.searched:
                out[j] = res
                self.search_counts[f'searched_{team}'] += 1
        return out

    def complete(self, g, slot_state, team, info, next_value, terminal=False):
        tact_row = slot_state['pending'][team].get('tactical_row', -1) if team in slot_state['pending'] else -1
        super().complete(g, slot_state, team, info, next_value, terminal=terminal)
        if tact_row >= 0:
            key = (g, team, slot_state['episode'])
            if key in self.streams and self.streams[key]:
                self.streams[key][-1]['tactical_row'] = tact_row

    # ---- Batch decision + optional Rust tactical expert labels ----

    def decide_batch(self, live, obs):
        from ember_rl.general_model import act_in_chunks, drop_ids, select, split_obs
        if getattr(self.args, 'observation_window', 1) == 3:
            from ember_rl.observation_window import advance
            advance(obs, [self.slot_state[g].setdefault('frames', {}) for g in live],
                    [self.infos[g]['team'] for g in live])
        need_tact = self._needs_tactical_labels()
        tact_rows = None
        if need_tact:
            if self._prefetched_tact is not None:
                tact_rows = self._prefetched_tact
            else:
                train_positions = [i for i, g in enumerate(live) if self.slot_state[g]['eval'] is None]
                if train_positions:
                    if self._lanes is not None and self._active_lane is not None:
                        src_env = self._lanes[self._active_lane]
                        train_slots = [self._slot_to_local[live[i]] for i in train_positions]
                    else:
                        src_env = self.env
                        train_slots = [live[i] for i in train_positions]
                    raw = src_env.tactical_choices(train_slots, self.args.bc_profile)
                    tact_rows = {pos: int(r) for pos, r in zip(train_positions, raw.tolist(), strict=True)}
                else:
                    tact_rows = {}

        groups = defaultdict(list)
        for i, g in enumerate(live):
            key = self.slot_state[g]['controllers'][self.infos[g]['team']]
            if is_env_bot(key):
                raise RuntimeError(f'An env-bot team {key} surfaced a decision')
            groups[key].append(i)
        rows = np.zeros(len(live), np.int32)
        with self.torch.no_grad():
            opp_chosen = self.search_opponents(groups, live, obs)
            if opp_chosen:
                for pos, choice in opp_chosen.items():
                    rows[pos] = choice
                    self.total_decisions += 1
            for key, index in groups.items():
                if opp_chosen and key[0] != 'learner':
                    index = [i for i in index if i not in opp_chosen]
                    if not index:
                        continue
                sub = select(obs, index)
                learner = key[0] == 'learner'
                in_bc = learner and (not self._bc_done[key[1]])
                searched = (self.search_learner(key[1], live, index, sub)
                            if (learner and not in_bc and self.lookahead is not None and self.search_active(key[1])) else {})
                if learner and self.args.p_id > 0:
                    sub['creature_ids'] = drop_ids(sub['creature_ids'], self.args.p_id, self.np_rng)
                model = self.policies.model_for(key)
                chosen, log_probs, values = act_in_chunks(model, sub, self.device, greedy=key[0] == 'frozen',
                                                          pool=self._act_pool)
                for j, (i, choice, log_prob, value) in enumerate(zip(index, chosen.tolist(), log_probs.tolist(), values.tolist())):
                    g = live[i]
                    slot_state, info = self.slot_state[g], self.infos[g]
                    self.total_decisions += 1
                    if learner:
                        team = key[1]
                        if team in slot_state['pending']:
                            self.complete(g, slot_state, team, info, next_value=value)
                        tact_r = tact_rows.get(i, -1) if tact_rows is not None else -1
                        if in_bc and tact_r >= 0:
                            # DAgger: pure teacher for first 60% of BC warmup, 50/50 mix for last 40%
                            use_teacher = (self.updates[team] < int(self.args.bc_warmup_updates * 0.6)) or (self.rng.random() < 0.5)
                            if use_teacher:
                                choice = tact_r
                        pending = dict(obs=split_obs(sub, j), choice=choice, log_prob=log_prob,
                                       value=value, potential=info['potential'], round=info['round'])
                        if tact_r >= 0:
                            pending['tactical_row'] = tact_r
                        result = searched.get(j)
                        if result is not None:
                            pending['target'] = result.target
                            sign = 1. if team == 'heroes' else -1.
                            pending['search_value'] = float(result.v_search - sign * info['potential'])
                            if self.args.search_mode == 'act':
                                choice = pending['choice'] = result.row
                                pending['ppo'] = False
                        slot_state['pending'][team] = pending
                        self.decisions[team] += 1
                        if slot_state['eval'] is None:
                            self.search_counts[f'train_decisions_{team}'] += 1
                            slot_state['decided'][team] += 1
                    rows[i] = choice
        return rows

    # ---- Update: supports BC warmup phase + PPO + optional Online Tactical CE ----

    def update(self, team):
        if not self._bc_done[team]:
            return self._bc_update(team)
        bc_coef = self._current_tactical_bc_coef(team)
        if bc_coef <= 0.0:
            return super().update(team)
        return self._ppo_with_tactical_bc_update(team, bc_coef)

    def _bc_update(self, team):
        """Supervised Behavior Cloning + Value regression on Tactical AI rollouts."""
        torch, args = self.torch, self.args
        import torch.nn.functional as F
        from ember_rl.distill import explained_variance
        from ember_rl.fast_batch import fast_collate, fast_int64_tensor, plan_micro_batches
        from ember_rl.general_duel import make_adam
        from ember_rl.model import compute_gae_streams

        started = time.time()
        model, optimizer = self.policies.learner[team], self.policies.optimizer[team]
        entries, self.buffer[team] = self.buffer[team], []
        by_stream = defaultdict(list)
        for key, index in entries:
            by_stream[key].append(index)
        samples, lengths = [], []
        for key, indices in by_stream.items():
            stream = self.streams[key]
            items = [stream[i] for i in indices]
            samples.extend(items)
            lengths.append(len(items))
            if items[-1]['terminated'] or items[-1]['truncated']:
                del self.streams[key]
            else:
                self.streams[key] = []
        col = lambda name, dtype=np.float32: np.array([t[name] for t in samples], dtype)
        _, ret = compute_gae_streams(col('reward'), col('value'), col('next_value'),
                                     col('terminated', np.bool_), col('truncated', np.bool_),
                                     col('discount'), col('lam'), lengths)
        returns = torch.from_numpy(ret)
        tact = torch.tensor([t.get('tactical_row', -1) for t in samples], dtype=torch.long)
        ev = explained_variance(torch.tensor([t['value'] for t in samples], dtype=torch.float32), returns)

        device = self.device
        on_dev_ret = returns.to(device)
        on_dev_tact = tact.to(device)
        micro = args.micro_batch or args.minibatch
        micro_tokens = int(getattr(args, 'micro_tokens', 0) or 0)
        micro_attn = int(getattr(args, 'micro_attn', 0) or 0)
        cand_widths = [int(s['obs']['cand_mask'].shape[0]) for s in samples]
        model.train()
        metrics = []
        for _ in range(args.epochs):
            perm = self.np_rng.permutation(len(samples))
            for start in range(0, len(samples), args.minibatch):
                idx = sorted(perm[start:start + args.minibatch], key=cand_widths.__getitem__)
                optimizer.zero_grad(set_to_none=True)
                chunks = plan_micro_batches(idx, cand_widths, max_batch=micro,
                                            max_tokens=micro_tokens, max_attn=micro_attn)

                def _pack_bc(chunk, pool, sl):
                    batch = fast_collate([samples[i]['obs'] for i in chunk], device, native=False, pool=pool, slot=sl)
                    tidx = fast_int64_tensor(chunk, device, pool=pool, slot=sl)
                    return (batch, tidx)

                ce_acc = torch.zeros((), device=device)
                v_acc = torch.zeros((), device=device)
                acc_acc = torch.zeros((), device=device)
                for chunk, batch, tidx in self._prefetch.iter_chunks(chunks, _pack_bc):
                    logits, values = model(batch, check=False)
                    tgt = on_dev_tact[tidx]
                    safe_logits = logits.float().masked_fill(~batch['cand_mask'], -1e9)
                    tgt_c = tgt.clamp(0, logits.shape[1] - 1)
                    legal_tgt = batch['cand_mask'].gather(1, tgt_c[:, None]).squeeze(1)
                    valid = (tgt >= 0) & (tgt < logits.shape[1]) & legal_tgt
                    valid_f = valid.to(safe_logits.dtype)
                    denom = valid_f.sum().clamp(min=1.0)
                    lp_v = F.log_softmax(safe_logits, dim=-1)
                    ce = (-(lp_v.gather(1, tgt_c[:, None]).squeeze(1)) * valid_f).sum() / denom
                    acc = ((safe_logits.argmax(dim=-1) == tgt_c).to(safe_logits.dtype) * valid_f).sum() / denom
                    vloss = 0.5 * (values.float() - on_dev_ret[tidx]).square().mean()
                    loss = ce + args.value_coef * vloss
                    w = len(chunk) / len(idx)
                    (loss * w).backward()
                    ce_acc = ce_acc + ce.detach() * w
                    v_acc = v_acc + vloss.detach() * w
                    acc_acc = acc_acc + acc.detach() * w
                norm = float(torch.nn.utils.clip_grad_norm_(model.parameters(), args.max_grad_norm))
                optimizer.step()
                ce_sum, v_sum, acc_sum = torch.stack((ce_acc, v_acc, acc_acc)).tolist()
                metrics.append(dict(bc_ce=ce_sum, value_loss=v_sum, bc_acc=acc_sum, grad_norm=norm))

        model.eval()
        self.updates[team] += 1
        row = dict(type='update', mode='bc_warmup', team=team, update=self.updates[team],
                   decisions=dict(self.decisions), samples=len(samples), explained_variance=round(float(ev), 4),
                   seconds=round(time.time() - started, 3))
        for k in metrics[0]:
            row[k] = round(float(np.mean([m[k] for m in metrics])), 5)
        self.log_row(row, f'BC {team}')

        # Transition cleanly from BC warmup to PPO/League!
        if self.updates[team] >= args.bc_warmup_updates:
            self._bc_done[team] = True
            self.policies.initial[team] = copy.deepcopy(model).eval().requires_grad_(False)
            self.policies.optimizer[team] = make_adam(model.parameters(), args.lr, device)
            self.policies.snapshot(team, f'{team}-bc')
            self.log_row(dict(type='bc_complete', team=team, update=self.updates[team],
                              decisions=dict(self.decisions), bc_acc=row['bc_acc']), f'BC_DONE {team}')
            if all(self._bc_done.values()) and not self.eval_queue and not self.eval_rounds:
                self.schedule_eval()

    def _ppo_with_tactical_bc_update(self, team, bc_coef: float):
        """Standard GeneralTrainer PPO update + decaying online Tactical AI CE regularization
        (and search_ppo_loss when lookahead search targets are present)."""
        torch, args = self.torch, self.args
        import torch.nn.functional as F
        from torch.distributions import Categorical
        from ember_rl.distill import explained_variance, teacher_kl_from_log_probs
        from ember_rl.fast_batch import (
            fast_collate, fast_int64_tensor, fast_search_targets, fast_teacher_logs,
            plan_micro_batches, precompute_teacher_logs,
        )
        from ember_rl.general_duel import search_ppo_loss
        from ember_rl.general_model import finite
        from ember_rl.model import clipped_ppo_loss, compute_gae_streams

        started = time.time()
        if self.device.type == 'cuda':
            torch.cuda.reset_peak_memory_stats(self.device)
        model, optimizer = self.policies.learner[team], self.policies.optimizer[team]
        entries, self.buffer[team] = self.buffer[team], []
        by_stream = defaultdict(list)
        for key, index in entries:
            by_stream[key].append(index)
        samples, lengths = [], []
        for key, indices in by_stream.items():
            stream = self.streams[key]
            items = [stream[i] for i in indices]
            samples.extend(items)
            lengths.append(len(items))
            if items[-1]['terminated'] or items[-1]['truncated']:
                del self.streams[key]
            else:
                self.streams[key] = []
        col = lambda name, dtype=np.float32: np.array([t[name] for t in samples], dtype)
        adv, ret = compute_gae_streams(col('reward'), col('value'), col('next_value'),
                                       col('terminated', np.bool_), col('truncated', np.bool_),
                                       col('discount'), col('lam'), lengths)
        advantages, returns = torch.from_numpy(adv), torch.from_numpy(ret)
        ev = explained_variance(torch.tensor([t['value'] for t in samples], dtype=torch.float32), returns)
        self.last_ev[team] = float(ev)
        v_blend = float(getattr(args, 'search_value_blend', 0.0) or 0.0)
        if v_blend > 0.0:
            returns = returns.clone()
            for idx_s, s_item in enumerate(samples):
                sv = s_item.get('search_value')
                if sv is not None:
                    returns[idx_s] = (1.0 - v_blend) * returns[idx_s] + v_blend * float(sv)
        advantages = (advantages - advantages.mean()) / (advantages.std(unbiased=False) + 1e-8)
        choices = torch.tensor([t['choice'] for t in samples], dtype=torch.long)
        old_lp = torch.tensor([t['log_prob'] for t in samples], dtype=torch.float32)
        tact = torch.tensor([t.get('tactical_row', -1) for t in samples], dtype=torch.long)
        t_coef = self.teacher_coef(team)
        teacher = self.policies.initial.get(team) if t_coef > 0 else None
        search = self.lookahead is not None and any(t.get('target') is not None for t in samples)

        device = self.device
        on_dev = {k: v.to(device) for k, v in (('returns', returns), ('advantages', advantages),
                                               ('choices', choices), ('old', old_lp), ('tact', tact))}
        if search:
            on_dev['ppo'] = torch.tensor([t.get('ppo', True) for t in samples], dtype=torch.bool).to(device)
        micro = args.micro_batch or args.minibatch
        micro_tokens = int(getattr(args, 'micro_tokens', 0) or 0)
        micro_attn = int(getattr(args, 'micro_attn', 0) or 0)
        cand_widths = [int(s['obs']['cand_mask'].shape[0]) for s in samples]
        cached_teacher_logs = (
            precompute_teacher_logs(teacher, samples, device, pool=self._prefetch.pool,
                                    chunk_size=max(micro, 192))
            if teacher is not None else None
        )
        model.train()
        metrics = []
        for _ in range(args.epochs):
            perm = self.np_rng.permutation(len(samples))
            kls = []
            for start in range(0, len(samples), args.minibatch):
                idx = sorted(perm[start:start + args.minibatch], key=cand_widths.__getitem__)
                optimizer.zero_grad(set_to_none=True)
                counts = (sum(1 for i in idx if samples[i].get('ppo', True)),
                          sum(1 for i in idx if samples[i].get('target') is not None)) if search else (0, 0)
                parts, legal, finite_flags = [], [], []
                chunks = plan_micro_batches(idx, cand_widths, max_batch=micro,
                                            max_tokens=micro_tokens, max_attn=micro_attn)

                def _pack_ppo(chunk, pool, sl):
                    batch = fast_collate([samples[i]['obs'] for i in chunk], device, native=False, pool=pool, slot=sl)
                    tidx = fast_int64_tensor(chunk, device, pool=pool, slot=sl)
                    k_w = batch['cand_mask'].shape[1]
                    q_search = (fast_search_targets([samples[i] for i in chunk], k_w,
                                                    device, pool=pool, slot=sl)
                                if search else None)
                    tlog = (fast_teacher_logs(cached_teacher_logs, chunk, k_w,
                                              device, pool=pool, slot=sl)
                            if cached_teacher_logs is not None else None)
                    return (batch, tidx, q_search, tlog)

                for chunk, batch, tidx, q_search, tlog in self._prefetch.iter_chunks(chunks, _pack_ppo):
                    chosen = on_dev['choices'][tidx]
                    legal.append(batch['cand_mask'].gather(1, chosen[:, None]).all())
                    logits, values = model(batch, check=False)
                    dist = Categorical(logits=logits, validate_args=False)
                    lp, ent = dist.log_prob(chosen), dist.entropy()
                    finite_flags.append(finite(logits, values, batch['cand_mask'])
                                        & torch.isfinite(lp).all() & torch.isfinite(ent).all())
                    if search:
                        loss, detail = search_ppo_loss(
                            lp, on_dev['old'][tidx], on_dev['advantages'][tidx], values, on_dev['returns'][tidx], ent,
                            logits, batch['cand_mask'], on_dev['ppo'][tidx], q_search,
                            weight=len(chunk) / len(idx), n_ppo=counts[0], n_target=counts[1], clip=args.clip,
                            vf=args.value_coef, ent=args.entropy_coef, coef=args.search_coef)
                    else:
                        loss, detail = clipped_ppo_loss(lp, on_dev['old'][tidx], on_dev['advantages'][tidx],
                                                        values, on_dev['returns'][tidx], ent, clip=args.clip,
                                                        vf=args.value_coef, ent=args.entropy_coef, validate=False)
                    tgt = on_dev['tact'][tidx]
                    safe_logits = logits.float().masked_fill(~batch['cand_mask'], -1e9)
                    tgt_c = tgt.clamp(0, logits.shape[1] - 1)
                    legal_tgt = batch['cand_mask'].gather(1, tgt_c[:, None]).squeeze(1)
                    valid = (tgt >= 0) & (tgt < logits.shape[1]) & legal_tgt
                    valid_f = valid.to(safe_logits.dtype)
                    denom = valid_f.sum().clamp(min=1.0)
                    lp_v = F.log_softmax(safe_logits, dim=-1)
                    tce = (-(lp_v.gather(1, tgt_c[:, None]).squeeze(1)) * valid_f).sum() / denom
                    tacc = ((safe_logits.argmax(dim=-1) == tgt_c).to(safe_logits.dtype) * valid_f).sum() / denom
                    loss = loss + bc_coef * tce
                    detail['tactical_ce'] = tce.detach()
                    detail['tactical_acc'] = tacc.detach()
                    if tlog is not None:
                        prior = teacher_kl_from_log_probs(tlog, logits, batch['cand_mask'])
                        loss = loss + t_coef * prior
                        detail['teacher_kl'] = prior.detach()
                    finite_flags.append(torch.isfinite(torch.stack(list(detail.values()))).all())
                    w = len(chunk) / len(idx)
                    (loss * w).backward()
                    parts.append((w, detail))
                if legal and not bool(torch.stack(legal).all()):
                    raise ValueError('PPO sample refers to an illegal candidate')
                if finite_flags and not bool(torch.stack(finite_flags).all()):
                    raise FloatingPointError('non-finite PPO tensors')
                keys = list(parts[0][1])
                read = torch.stack([torch.stack([d[k] for k in keys]) for _, d in parts]).tolist()
                parts = [(w, dict(zip(keys, row))) for (w, _), row in zip(parts, read)]
                norm = float(torch.nn.utils.clip_grad_norm_(model.parameters(), args.max_grad_norm))
                optimizer.step()
                entry = {k: sum(w * d[k] for w, d in parts) for k in parts[0][1]}
                entry['grad_norm'] = norm
                metrics.append(entry)
                kls.append(entry['approx_kl'])
            if kls and np.mean(kls) > args.target_kl:
                break

        model.eval()
        self.updates[team] += 1
        elapsed_u = round(time.time() - started, 3)
        row = dict(type='update', team=team, update=self.updates[team], decisions=dict(self.decisions),
                   samples=len(samples), explained_variance=round(float(ev), 4),
                   tactical_bc_coef=round(bc_coef, 5),
                   search_model_opp_prob=round(self._search_model_opp_prob(team), 4),
                   seconds=elapsed_u, update_seconds=round(elapsed_u, 2),
                   peak_gpu_mb=(round(torch.cuda.max_memory_allocated(self.device) / 2**20)
                                if self.device.type == 'cuda' else None))
        for k in metrics[0]:
            row[k] = round(float(np.mean([m[k] for m in metrics])), 5)
        self.log_row(row, f'UPD {team}')
        if self.args.snapshot_every > 0 and self.updates[team] % self.args.snapshot_every == 0:
            self.policies.snapshot(team, f'{team}-u{self.updates[team]}')


if __name__ == '__main__':
    args = prepare_args(r37_parser().parse_args())
    R37Trainer(args).run()

"""Python adapter around ``ember_rs.WebGame`` matching ``FFArena``."""
from __future__ import annotations

import json
import secrets

import ember_rs


class FFArena:
    """One Forests and Faeries game session backed by ``ember_rs.WebGame``."""

    VALID_MONSTER_AI = ('native', 'tactical', 'tactical_preview')

    def __init__(self, level, seed=None, revision=0, csrf_token=None, replay_draws=None, replay_version=1, monster_ai='native'):
        if not isinstance(monster_ai, str) or monster_ai not in self.VALID_MONSTER_AI:
            raise ValueError('monster_ai must be native, tactical, or tactical_preview.')
        self.level = level
        actual_seed = secrets.randbelow(2**31) if seed is None else int(seed)
        token = csrf_token or secrets.token_urlsafe(32)
        encounter_token = secrets.token_urlsafe(24)
        replay_json = json.dumps(replay_draws) if replay_draws is not None else None
        self._game = ember_rs.WebGame(
            level.to_rust_json(),
            seed=actual_seed,
            revision=int(revision),
            csrf_token=token,
            encounter_id=encounter_token,
            replay_draws_json=replay_json,
            **({'replay_version': replay_version} if replay_draws is not None and replay_version != 1 else {}),
            **({'monster_ai': monster_ai} if monster_ai != 'native' else {}),
        )
        self._in_setup = True
        counts: dict[str, int] = {}
        monsters = []
        for kind in level.preset['roster']:
            counts[kind] = counts.get(kind, 0) + 1
            monsters.append(f'{kind}-{counts[kind]}')
        self._unit_ids = frozenset([*level.preset['party'], *monsters])
        self._height = len(level.rows)
        self._width = len(level.rows[0]) if self._height else 0

    @property
    def revision(self):
        return self._game.revision

    @property
    def csrf_token(self):
        return self._game.csrf_token

    @property
    def encounter_id(self):
        return self._game.encounter_id

    @property
    def finished(self):
        return self._game.finished

    @property
    def winner(self):
        return self._game.winner

    @property
    def timeline(self):
        return self.state()['timeline']

    @property
    def initiative_draws(self):
        return self.state()['initiative_draws']

    @property
    def recorded_draws(self):
        return self._game.recorded_draws()

    def remaining_replay_draws(self):
        return self._game.remaining_replay_draws()

    def state(self):
        return self._game.state()

    def wire(self, payload):
        return self._game.wire_json(json.dumps(payload))

    def _prevalidate_setup(self, placements, monster_control):
        """Match live ``Arena._validate_placements`` before JSON serialization so
        non-standard JSON values (NaN, Infinity, huge integers, lone surrogates)
        produce identical domain ValueError messages."""
        if not self._in_setup:
            raise ValueError('Placement is only available during setup.')
        if not isinstance(monster_control, str) or monster_control not in ('ai', 'manual'):
            raise ValueError('monster_control must be ai or manual.')
        if not isinstance(placements, list) or len(placements) > len(self._unit_ids):
            raise ValueError(f'placements must be a list of at most {len(self._unit_ids)} figures.')
        seen = set()
        for placement in placements:
            if not isinstance(placement, dict) or set(placement) != {'id', 'x', 'y'}:
                raise ValueError('Each placement requires only id, x and y.')
            uid, x, y = placement['id'], placement['x'], placement['y']
            if not isinstance(uid, str) or uid not in self._unit_ids or uid in seen:
                raise ValueError('Unknown or duplicate figure.')
            if type(x) is not int or type(y) is not int or not (0 <= x < self._width and 0 <= y < self._height):
                raise ValueError('Placement coordinates must be in-bounds integers.')
            seen.add(uid)

    @property
    def monster_ai(self):
        return self._game.monster_ai

    def configure(self, placements, monster_control, monster_ai=None):
        self._prevalidate_setup(placements, monster_control)
        if monster_ai is not None and (not isinstance(monster_ai, str) or monster_ai not in self.VALID_MONSTER_AI):
            raise ValueError('monster_ai must be native, tactical, or tactical_preview.')
        if monster_ai is not None:
            return self._game.configure(json.dumps(placements), json.dumps(monster_control), monster_ai)
        return self._game.configure(json.dumps(placements), json.dumps(monster_control))

    def start(self):
        result = self._game.start()
        self._in_setup = False
        return result

    def perform(self, action_id):
        if not isinstance(action_id, str):
            raise ValueError('Unknown or unavailable action.')
        try:
            action_id.encode('utf-8')
        except UnicodeEncodeError:
            if not self.state().get('can_act'):
                raise ValueError('It is not a human-controlled combat turn.') from None
            raise ValueError('Unknown or unavailable action.') from None
        return self._game.perform(action_id)

    def end_turn(self):
        return self._game.end_turn()

    def react(self, window_id, choice_id):
        if type(window_id) is not int or window_id < 0:
            raise ValueError('window_id must be a non-negative integer.')
        if not isinstance(choice_id, str) or not 1 <= len(choice_id) <= 80:
            raise ValueError('choice_id must be a short string.')
        return self._game.react(window_id, choice_id)

    def set_reaction_pref(self, unit_id, pref):
        if not isinstance(unit_id, str) or not 1 <= len(unit_id) <= 80:
            raise ValueError('unit_id must be a short string.')
        if not isinstance(pref, str) or pref not in ('always', 'ask', 'never'):
            raise ValueError('pref must be always, ask, or never.')
        return self._game.set_reaction_pref(unit_id, pref)

    def advance(self, autoplay=False):
        return self._game.advance(autoplay=bool(autoplay))

    @property
    def recorded_reactions(self):
        return self._game.recorded_reactions()

    def export_session_replay(self):
        return self._game.export_session_replay()

    @classmethod
    def from_session_replay(cls, level, replay_data, csrf_token=None):
        token = csrf_token or secrets.token_urlsafe(32)
        encounter_token = secrets.token_urlsafe(24)
        obj = cls.__new__(cls)
        obj.level = level
        obj._game = ember_rs.WebGame.from_session_replay(
            level.to_rust_json(),
            json.dumps(replay_data),
            token,
            encounter_token,
        )
        obj._in_setup = False
        counts: dict[str, int] = {}
        monsters = []
        for kind in level.preset['roster']:
            counts[kind] = counts.get(kind, 0) + 1
            monsters.append(f'{kind}-{counts[kind]}')
        obj._unit_ids = frozenset([*level.preset['party'], *monsters])
        obj._height = len(level.rows)
        obj._width = len(level.rows[0]) if obj._height else 0
        return obj

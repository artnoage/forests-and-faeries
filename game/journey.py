"""The Green Road ("Journey") game mode: road data, strict validation, and fight builder.

All Journey maps and encounters live under ``game/journey_data/`` so they never appear
in Practice and never alter any existing campaign. Progress is owned by the client;
the server validates every request against the static road data and starts a fresh
``catalogue.Level`` on ``ember_rs.WebGame``.
"""
from __future__ import annotations

from copy import deepcopy
from functools import lru_cache
import json
from pathlib import Path
from typing import Any

from game import assets, catalogue, sandbox

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / 'journey_data'
JOURNEY_MAPS_DIR = DATA_DIR / 'maps'
ROAD_PATH = DATA_DIR / 'road.json'

PARTY_SIZE = 4
MIN_LEVEL = 1
MAX_LEVEL = 5
MAX_ID_LEN = 32
MAX_SHRINE_CHOICES = 3

JOURNEY_HERO_SPECS: tuple[tuple[str, str, str], ...] = (
    ('guy', 'Fighter', 'guy'),
    ('elion', 'Cleric', 'elion'),
    ('curogana', 'Sorcerer', 'curogana'),
    ('chruna', 'Barbarian', 'chruna'),
    ('mara', 'Fighter', 'mara'),
    ('ilyra', 'Wizard', 'ilyra'),
    ('vesper', 'Bard', 'vesper'),
    ('sera', 'Paladin', 'sera'),
    ('kahiko', 'Monk', 'kahiko'),
    ('cassian', 'Warlock', 'cassian'),
    ('rowan', 'Ranger', 'rowan'),
    ('rogue', 'Rogue', 'naniya'),
    ('druid', 'Druid', 'iak'),
)
JOURNEY_HERO_IDS = frozenset(spec[0] for spec in JOURNEY_HERO_SPECS)

PUBLIC_THEME_SET = frozenset(sandbox.PUBLIC_THEMES)
MODEL_KEY_SET = frozenset(assets.MODEL_KEYS)
MONSTER_FIGURE_ALIAS = {
    'goblin_minion': 'goblin',
    'goblin_warrior': 'goblin',
}
VALID_LIGHTING = frozenset({'bright', 'dim_interior'})
VALID_PLACE_KINDS = frozenset({'fight', 'boss', 'secret'})


class JourneyError(ValueError):
    """Raised when Journey road data or a player request fails validation."""


def _monster_figure(content_id: str) -> str:
    return MONSTER_FIGURE_ALIAS.get(content_id, content_id)


def _apply_lighting(rows: list[str], mode: str | None) -> list[str]:
    if not mode:
        return list(rows)
    if mode == 'bright':
        return [''.join('.' if ch in ('d', 'D') else ch for ch in row) for row in rows]
    if mode == 'dim_interior':
        h = len(rows)
        w = len(rows[0]) if h else 0
        out = []
        for y, row in enumerate(rows):
            chars = list(row)
            if 2 <= y <= h - 3:
                for x in range(2, w - 2):
                    if chars[x] == '.':
                        chars[x] = 'd'
            out.append(''.join(chars))
        return out
    raise JourneyError(f'Unknown lighting mode {mode!r}.')


@lru_cache(maxsize=None)
def _load_map_file(map_id: str) -> tuple[tuple[str, ...], dict[str, Any], str]:
    """Load a Journey-only map from ``journey_data/maps/`` first, else read-only public ``game/maps/``."""
    journey_path = JOURNEY_MAPS_DIR / f'{map_id}.json'
    public_path = catalogue.MAPS / f'{map_id}.json'
    path = journey_path if journey_path.is_file() else public_path
    if not path.is_file():
        raise JourneyError(f'Unknown Journey map {map_id!r}.')
    data = catalogue._read(path)
    if data.get('version') != 1 or not isinstance(data.get('map'), dict):
        raise JourneyError(f'Journey map {map_id!r}: unsupported format.')
    rows = data['map']['rows']
    catalogue.validate_rows(rows, f'journey map {map_id}')
    scene = deepcopy(data.get('scene') or {'props': []})
    catalogue._check_scene(scene, rows, f'journey map {map_id}')
    # Enforce real chasm tiles 'C' wherever a Journey map declares chasm cells.
    chasm_cells = scene.get('chasm') or []
    if chasm_cells:
        if path != journey_path:
            raise JourneyError(f'Journey map {map_id!r}: chasm maps must live in journey_data/maps/.')
        for cx, cy in chasm_cells:
            if rows[cy][cx] != 'C':
                raise JourneyError(f'Journey map {map_id!r}: chasm cell {(cx, cy)} must use tile C.')
    display = data['map'].get('display_name') or data['map'].get('name') or map_id
    return tuple(rows), scene, display


@lru_cache(maxsize=1)
def _load_road() -> dict[str, Any]:
    try:
        raw = json.loads(ROAD_PATH.read_text(encoding='utf-8'))
    except (OSError, ValueError) as err:
        raise JourneyError(f'Failed to load Green Road data: {err}') from err
    if not isinstance(raw, dict) or raw.get('version') != 1:
        raise JourneyError('Unsupported Green Road data version.')

    regions = raw.get('regions') or []
    shrines = raw.get('shrines') or []
    places = raw.get('places') or []
    edges = raw.get('edges') or []
    if len(regions) != 5 or len(places) != 25 or len(shrines) != 3:
        raise JourneyError('Green Road must define 5 regions, 3 shrines, and 25 places.')

    region_levels = {r['id']: int(r['level']) for r in regions}
    shrine_choices: dict[str, set[str]] = {}
    for sh in shrines:
        sid = sh['id']
        if sid in shrine_choices:
            raise JourneyError(f'Duplicate shrine id {sid!r}.')
        choices = [c['id'] for c in sh.get('choices') or []]
        if len(choices) != 2 or len(set(choices)) != 2:
            raise JourneyError(f'Shrine {sid!r} must define 2 distinct choices.')
        shrine_choices[sid] = set(choices)

    published_monsters = frozenset(catalogue._pool().monsters) - {'otherworldly_steed'}
    place_by_id: dict[str, dict[str, Any]] = {}
    for place in places:
        pid = place['id']
        if pid in place_by_id:
            raise JourneyError(f'Duplicate place id {pid!r}.')
        if place.get('kind') not in VALID_PLACE_KINDS:
            raise JourneyError(f'Place {pid!r}: invalid kind {place.get("kind")!r}.')
        if place.get('theme') not in PUBLIC_THEME_SET:
            raise JourneyError(f'Place {pid!r}: theme {place.get("theme")!r} is not in PUBLIC_THEMES.')
        region_id = place.get('land')
        lvl = place.get('level')
        if region_id not in region_levels or lvl != region_levels[region_id]:
            raise JourneyError(f'Place {pid!r}: level {lvl!r} does not match region {region_id!r}.')
        shrine_id = place.get('shrine_id')
        if shrine_id is not None and shrine_id not in shrine_choices:
            raise JourneyError(f'Place {pid!r}: unknown shrine {shrine_id!r}.')
        variants = place.get('variants') or {}
        if variants:
            if shrine_id is None:
                raise JourneyError(f'Place {pid!r}: variants require shrine_id.')
            if set(variants) != shrine_choices[shrine_id]:
                raise JourneyError(f'Place {pid!r}: variants {sorted(variants)} must match shrine {shrine_id!r}.')

        # Validate map, monsters (published + 3D figure), and slots for base + all variants.
        _load_map_file(place['map'])
        all_specs = [('base', {})] + list(variants.items())
        for vname, vspec in all_specs:
            lighting = vspec.get('lighting')
            if lighting is not None and lighting not in VALID_LIGHTING:
                raise JourneyError(f'Place {pid!r}/{vname}: unknown lighting {lighting!r}.')
            hslots = vspec.get('hero_slots', place['hero_slots'])
            roster = vspec.get('roster', place['roster'])
            mslots = vspec.get('monster_slots', place['monster_slots'])
            if len(hslots) != PARTY_SIZE:
                raise JourneyError(f'Place {pid!r}/{vname}: expected {PARTY_SIZE} hero_slots.')
            if not roster or len(roster) != len(mslots):
                raise JourneyError(f'Place {pid!r}/{vname}: roster and monster_slots length mismatch.')
            for m in roster:
                if m not in published_monsters:
                    raise JourneyError(f'Place {pid!r}/{vname}: monster {m!r} is not a published SRD monster.')
                if _monster_figure(m) not in MODEL_KEY_SET:
                    raise JourneyError(f'Place {pid!r}/{vname}: monster {m!r} has no 3D figure.')
        place_by_id[pid] = place

    valid_nodes = set(place_by_id) | set(shrine_choices)
    for edge in edges:
        if edge.get('a') not in valid_nodes or edge.get('b') not in valid_nodes:
            raise JourneyError(f'Edge {edge!r} references unknown node.')

    return {
        'raw': raw,
        'regions': regions,
        'shrines': shrines,
        'shrine_choices': shrine_choices,
        'places': places,
        'place_by_id': place_by_id,
        'edges': edges,
    }


def hero_sheet_id(base_id: str, level: int) -> str:
    """Resolve one of the 13 Green Road hero base IDs to its content sheet ID at ``level`` (1..5)."""
    if base_id not in JOURNEY_HERO_IDS:
        raise JourneyError(f'Unknown hero {base_id!r}.')
    if type(level) is not int or not (MIN_LEVEL <= level <= MAX_LEVEL):
        raise JourneyError(f'Hero level must be an integer from {MIN_LEVEL} to {MAX_LEVEL}.')
    return catalogue._hero_sheet(f'{base_id}_l{level}')['content']


_SKIP_LEVEL_FEATURES = frozenset({
    'martial_archetype', 'ability_score_improvement', 'primal_path', 'arcane_tradition',
    'divine_domain', 'bard_college', 'sorcerous_origin', 'sacred_oath', 'monastic_tradition',
    'otherworldly_patron', 'ranger_archetype', 'roguish_archetype', 'druid_circle',
    'channel_divinity_turn_undead', 'draconic_spells', 'fiend_spells', 'circle_of_the_land_spells',
    'bardic_inspiration_improvement', 'fighting_style', 'hunters_prey',
})
_FEATURE_LABELS = {
    'action_surge': 'Action Surge',
    'improved_critical': 'Improved Critical',
    'remarkable_athlete': 'Remarkable Athlete',
    'tactical_shift': 'Tactical Shift',
    'second_wind': 'Second Wind',
    'channel_divinity': 'Channel Divinity',
    'divine_spark': 'Divine Spark',
    'disciple_of_life': 'Disciple of Life',
    'preserve_life': 'Preserve Life',
    'sear_undead': 'Sear Undead',
    'font_of_magic': 'Font of Magic',
    'metamagic': 'Metamagic',
    'draconic_resilience': 'Draconic Resilience',
    'sorcerous_restoration': 'Sorcerous Restoration',
    'reckless_attack': 'Reckless Attack',
    'danger_sense': 'Danger Sense',
    'primal_knowledge': 'Primal Knowledge',
    'frenzy': 'Frenzy',
    'fast_movement': 'Fast Movement',
    'jack_of_all_trades': 'Jack of All Trades',
    'cutting_words': 'Cutting Words',
    'font_of_inspiration': 'Font of Inspiration',
    'bardic_inspiration': 'Bardic Inspiration',
    'evocation_savant': 'Evocation Savant',
    'potent_cantrip': 'Potent Cantrip',
    'memorize_spell': 'Memorize Spell',
    'paladins_smite': "Paladin's Smite",
    'oath_of_devotion': 'Oath of Devotion',
    'divine_sense': 'Divine Sense',
    'sacred_weapon': 'Sacred Weapon',
    'faithful_steed': 'Faithful Steed',
    'lay_on_hands': 'Lay on Hands',
    'defense': 'Defense (+1 AC)',
    'monks_focus': "Monk's Focus",
    'flurry_of_blows': 'Flurry of Blows',
    'patient_defense': 'Patient Defense',
    'step_of_the_wind': 'Step of the Wind',
    'unarmored_movement': 'Unarmored Movement',
    'uncanny_metabolism': 'Uncanny Metabolism',
    'warrior_of_the_open_hand': 'Open Hand',
    'open_hand_technique': 'Open Hand Technique',
    'deflect_attacks': 'Deflect Attacks',
    'slow_fall': 'Slow Fall',
    'stunning_strike': 'Stunning Strike',
    'martial_arts': 'Martial Arts',
    'magical_cunning': 'Magical Cunning',
    'agonizing_blast': 'Agonizing Blast',
    'repelling_blast': 'Repelling Blast',
    'dark_ones_blessing': "Dark One's Blessing",
    'fiendish_vigor': 'Fiendish Vigor',
    'devils_sight': "Devil's Sight",
    'deft_explorer': 'Deft Explorer',
    'archery': 'Archery (+2 ranged)',
    'colossus_slayer': 'Colossus Slayer',
    'hunters_lore': "Hunter's Lore",
    'cunning_action': 'Cunning Action',
    'steady_aim': 'Steady Aim',
    'fast_hands': 'Fast Hands',
    'second_story_work': 'Second-Story Work',
    'cunning_strike': 'Cunning Strike',
    'uncanny_dodge': 'Uncanny Dodge',
    'sneak_attack': 'Sneak Attack',
    'wild_shape': 'Wild Shape',
    'wild_companion': 'Wild Companion',
    'lands_aid': "Land's Aid",
    'wild_resurgence': 'Wild Resurgence',
    'sorcery_points': 'Sorcery Points',
}


def _feature_label(fid: str) -> str:
    if fid in _FEATURE_LABELS:
        return _FEATURE_LABELS[fid]
    return ' '.join(w if w in ('of', 'the', 'on', 'in') else w.capitalize() for w in fid.replace('_', ' ').split())


def _slot_map(sc: dict[str, Any]) -> dict[int, int]:
    raw = sc.get('slots')
    if isinstance(raw, dict):
        return {int(k): int(v or 0) for k, v in raw.items() if str(k).isdigit()}
    if isinstance(raw, list):
        return {i: int(v or 0) for i, v in enumerate(raw)}
    return {}


def _hero_l1_summary(doc: dict[str, Any]) -> str:
    """Short L1 role line derived strictly from the hero's sheet weapons/spells."""
    all_attacks = [a for a in (doc.get('attacks') or []) if isinstance(a, dict) and a.get('name')]
    attacks = [a for a in all_attacks if a.get('name') != 'unarmed_attack']
    sc = doc.get('spellcasting') or {}
    spells = [s['name'] for s in (sc.get('spell_info') or []) if isinstance(s, dict) and int(s.get('level', 0)) >= 1]
    parts: list[str] = []
    if attacks:
        parts.append(_feature_label(attacks[0]['name']))
    elif all_attacks:
        parts.append('Unarmed Strike')
        if any(isinstance(f, dict) and f.get('id') == 'martial_arts' for f in (doc.get('features') or [])):
            parts.append('Martial Arts')
    if spells:
        parts.append(', '.join(spells[:2]))
    return ' · '.join(parts) if parts else f"AC {int(doc.get('ac') or 10)}"


def _describe_level_up(prev: dict[str, Any], cur: dict[str, Any]) -> str:
    """Derive exact level-up gain summary from two consecutive SRD hero sheet JSONs."""
    parts: list[str] = []
    hp_delta = int(cur.get('max_hp') or 10) - int(prev.get('max_hp') or 10)
    if hp_delta > 0:
        parts.append(f'+{hp_delta} HP')
    if int(cur.get('ac') or 10) != int(prev.get('ac') or 10):
        parts.append(f'AC {int(cur["ac"])}')
    if int(cur.get('speed') or 30) > int(prev.get('speed') or 30):
        parts.append(f'Speed {int(cur["speed"])} ft')
    if int(cur.get('proficiency_bonus') or 2) > int(prev.get('proficiency_bonus') or 2):
        parts.append(f'Prof. +{int(cur["proficiency_bonus"])}')

    ab_p, ab_c = prev.get('abilities') or {}, cur.get('abilities') or {}
    ab_inc = [f'+{int(ab_c[k]) - int(ab_p[k])} {k.upper()}'
              for k in ('str', 'dex', 'con', 'int', 'wis', 'cha')
              if int(ab_c.get(k) or 0) > int(ab_p.get(k) or 0)]
    if ab_inc:
        parts.append('ASI (' + ', '.join(ab_inc) + ')')

    fp = {f['id']: f for f in (prev.get('features') or []) if isinstance(f, dict) and 'id' in f}
    fc = {f['id']: f for f in (cur.get('features') or []) if isinstance(f, dict) and 'id' in f}
    for fid, fobj in fc.items():
        if fid in _SKIP_LEVEL_FEATURES or fid.endswith('_subclass'):
            continue
        if fid not in fp:
            lbl = _feature_label(fid)
            if fid == 'extra_attack' and fobj.get('attacks'):
                lbl = f'Extra Attack ({fobj["attacks"]})'
            elif fobj.get('dice'):
                lbl = f'{lbl} {fobj["dice"]}'
            elif fobj.get('die'):
                lbl = f'{lbl} ({fobj["die"]})'
            parts.append(lbl)
        else:
            pf = fp[fid]
            if fobj.get('dice') and fobj.get('dice') != pf.get('dice'):
                parts.append(f'{_feature_label(fid)} {fobj["dice"]}')
            elif fobj.get('die') and fobj.get('die') != pf.get('die') and fid in ('bardic_inspiration', 'martial_arts'):
                parts.append(f'{_feature_label(fid)} {fobj["die"]}')
            elif isinstance(fobj.get('uses'), int) and isinstance(pf.get('uses'), int) and fobj['uses'] > pf['uses']:
                parts.append(f'{_feature_label(fid)} ({fobj["uses"]}/rest)')
            elif isinstance(fobj.get('pool'), int) and isinstance(pf.get('pool'), int) and fobj['pool'] > pf['pool']:
                unit = 'HP' if fid == 'lay_on_hands' else 'pts'
                parts.append(f'{_feature_label(fid)} ({fobj["pool"]} {unit})')

    sp_p = prev.get('spellcasting') or {}
    sp_c = cur.get('spellcasting') or {}
    sl_p, sl_c = _slot_map(sp_p), _slot_map(sp_c)
    new_tiers = [k for k, v in sl_c.items() if k > 0 and v > 0 and sl_p.get(k, 0) == 0]
    info_p = {s['id'] for s in (sp_p.get('spell_info') or []) if isinstance(s, dict) and 'id' in s}
    new_spells = [s for s in (sp_c.get('spell_info') or []) if isinstance(s, dict) and s.get('id') not in info_p]
    if new_tiers:
        hi = max(new_tiers)
        hi_names = [s['name'] for s in new_spells if int(s.get('level', 0)) == hi]
        if hi_names:
            shown = ', '.join(hi_names[:2]) + (f' +{len(hi_names) - 2}' if len(hi_names) > 2 else '')
            parts.append(f'Level {hi} Spells ({shown})')
        else:
            parts.append(f'Level {hi} Spell Slots')
    elif new_spells:
        lvl_names = [s['name'] for s in new_spells if int(s.get('level', 0)) >= 1]
        if lvl_names:
            shown = ', '.join(lvl_names[:2])
            parts.append(f'Spells: {shown}')

    rp, rc = sp_p.get('resources') or {}, sp_c.get('resources') or {}
    for rk, rv in rc.items():
        if rk in ('holy_water', 'diamond', 'material'):
            continue
        if isinstance(rv, int) and rv > int(rp.get(rk, 0) or 0) and rk not in fp and rk not in fc:
            parts.append(f'{_feature_label(rk)} ({rv})')
    return ' · '.join(parts)


@lru_cache(maxsize=1)
def _hero_roster_view() -> list[dict[str, Any]]:
    out = []
    for base_id, class_label, figure in JOURNEY_HERO_SPECS:
        levels = []
        display_name = None
        docs: dict[int, dict[str, Any]] = {}
        for lvl in range(MIN_LEVEL, MAX_LEVEL + 1):
            sid = hero_sheet_id(base_id, lvl)
            info = catalogue._hero_sheet(sid)
            doc = sandbox._read_srd_doc(sid)
            docs[lvl] = doc
            display_name = display_name or info['name']
            levels.append({
                'level': lvl,
                'sheet_id': sid,
                'max_hp': int(doc.get('max_hp') or 10),
                'ac': int(doc.get('ac') or 10),
                'speed': int(doc.get('speed') or 30),
                'gain': '' if lvl == MIN_LEVEL else _describe_level_up(docs[lvl - 1], doc),
            })
        out.append({
            'id': base_id,
            'name': display_name or base_id.title(),
            'class_label': class_label,
            'figure': figure,
            'summary': _hero_l1_summary(docs[MIN_LEVEL]),
            'levels': levels,
        })
    return out


def _roster_summary(roster: list[str]) -> list[dict[str, Any]]:
    counts: dict[str, int] = {}
    for content in roster:
        counts[content] = counts.get(content, 0) + 1
    return [
        {
            'content': c,
            'name': catalogue._title(c),
            'figure': _monster_figure(c),
            'count': n,
        }
        for c, n in counts.items()
    ]


def road_view() -> dict[str, Any]:
    """Read-only JSON payload served by ``GET /api/journey/road``."""
    data = _load_road()
    places_out = []
    for place in data['places']:
        _, _, map_name = _load_map_file(place['map'])
        entry: dict[str, Any] = {
            'id': place['id'],
            'region': place['land'],
            'level': place['level'],
            'kind': place['kind'],
            'title': place['title'],
            'hook': place['hook'],
            'map': place['map'],
            'map_name': map_name,
            'theme': place['theme'],
            'roster': _roster_summary(place['roster']),
        }
        for opt_key in ('boss_figure', 'opens_gate', 'gated_by', 'shrine_id'):
            if opt_key in place:
                entry[opt_key] = place[opt_key]
        if place.get('variants'):
            entry['variants'] = {
                cid: {
                    'roster': _roster_summary(vspec.get('roster', place['roster'])),
                    **({'lighting': vspec['lighting']} if vspec.get('lighting') else {}),
                }
                for cid, vspec in place['variants'].items()
            }
        places_out.append(entry)

    regions_out = []
    for reg in data['regions']:
        rid = reg['id']
        reg_places = [p for p in data['places'] if p['land'] == rid]
        start_node = reg.get('start_node') or (reg_places[0]['id'] if reg_places else '')
        boss_node = reg.get('boss_node') or next((p['id'] for p in reg_places if p['kind'] == 'boss'), start_node)
        r_copy = deepcopy(reg)
        r_copy['start_node'] = start_node
        r_copy['boss_node'] = boss_node
        regions_out.append(r_copy)

    return {
        'version': data['raw']['version'],
        'title': data['raw']['title'],
        'heroes': _hero_roster_view(),
        'regions': regions_out,
        'shrines': deepcopy(data['shrines']),
        'places': places_out,
        'edges': deepcopy(data['edges']),
        'limits': {
            'party_size': PARTY_SIZE,
            'min_level': MIN_LEVEL,
            'max_level': MAX_LEVEL,
            'max_shrines': MAX_SHRINE_CHOICES,
        },
    }


def validate_shrines(shrines: Any) -> dict[str, str]:
    """Validate optional shrine choices mapping ``{shrine_id: choice_id}``."""
    if shrines is None:
        return {}
    if not isinstance(shrines, dict):
        raise JourneyError('shrines must be an object mapping shrine id to choice id.')
    data = _load_road()
    valid_shrines = data['shrine_choices']
    if len(shrines) > len(valid_shrines):
        raise JourneyError(f'At most {len(valid_shrines)} shrine choices are allowed.')
    cleaned: dict[str, str] = {}
    for sid, cid in shrines.items():
        if not isinstance(sid, str) or not (1 <= len(sid) <= MAX_ID_LEN) or sid not in valid_shrines:
            raise JourneyError(f'Unknown shrine {sid!r}.')
        if not isinstance(cid, str) or not (1 <= len(cid) <= MAX_ID_LEN) or cid not in valid_shrines[sid]:
            raise JourneyError(f'Invalid choice {cid!r} for shrine {sid!r}.')
        cleaned[sid] = cid
    return cleaned


def resolve_place_spec(place_id: str, shrines: dict[str, str] | None = None) -> dict[str, Any]:
    """Resolve effective map rows, scene, roster, and slots for ``place_id`` given shrine choices."""
    if not isinstance(place_id, str) or not (1 <= len(place_id) <= MAX_ID_LEN):
        raise JourneyError('place must be a short string.')
    data = _load_road()
    place = data['place_by_id'].get(place_id)
    if place is None:
        raise JourneyError(f'Unknown place {place_id!r}.')
    cleaned_shrines = validate_shrines(shrines)

    variant_id = 'base'
    vspec: dict[str, Any] = {}
    shrine_id = place.get('shrine_id')
    if shrine_id and shrine_id in cleaned_shrines:
        choice = cleaned_shrines[shrine_id]
        vspec = (place.get('variants') or {}).get(choice) or {}
        variant_id = choice

    base_rows, base_scene, map_name = _load_map_file(place['map'])
    rows = _apply_lighting(list(base_rows), vspec.get('lighting'))
    scene = deepcopy(base_scene)
    hero_slots = [list(pt) for pt in vspec.get('hero_slots', place['hero_slots'])]
    roster = list(vspec.get('roster', place['roster']))
    monster_slots = [list(pt) for pt in vspec.get('monster_slots', place['monster_slots'])]

    return {
        'place': place,
        'variant_id': variant_id,
        'rows': rows,
        'scene': scene,
        'map_name': map_name,
        'theme': place['theme'],
        'hero_slots': hero_slots,
        'roster': roster,
        'monster_slots': monster_slots,
    }


def build_journey_level(
    *,
    place: Any,
    heroes: Any,
    level: Any,
    shrines: Any = None,
) -> catalogue.Level:
    """Validate all inputs strictly and build a playable ``catalogue.Level`` for one Journey fight."""
    if not isinstance(place, str) or not (1 <= len(place) <= MAX_ID_LEN):
        raise JourneyError('place must be a short string.')
    data = _load_road()
    place_doc = data['place_by_id'].get(place)
    if place_doc is None:
        raise JourneyError(f'Unknown place {place!r}.')

    if type(level) is not int or not (MIN_LEVEL <= level <= MAX_LEVEL):
        raise JourneyError(f'level must be an integer from {MIN_LEVEL} to {MAX_LEVEL}.')
    if level != place_doc['level']:
        raise JourneyError(f'Place {place!r} requires hero level {place_doc["level"]}, not {level}.')

    if not isinstance(heroes, list) or len(heroes) != PARTY_SIZE:
        raise JourneyError(f'heroes must be a list of exactly {PARTY_SIZE} distinct heroes.')
    seen: set[str] = set()
    party_sheets: list[str] = []
    for raw_hero in heroes:
        if not isinstance(raw_hero, str) or not (1 <= len(raw_hero) <= MAX_ID_LEN):
            raise JourneyError('Each hero id must be a short string.')
        if raw_hero not in JOURNEY_HERO_IDS:
            raise JourneyError(f'Unknown hero {raw_hero!r}.')
        if raw_hero in seen:
            raise JourneyError(f'Duplicate hero {raw_hero!r} in party.')
        seen.add(raw_hero)
        party_sheets.append(hero_sheet_id(raw_hero, level))

    cleaned_shrines = validate_shrines(shrines)
    spec = resolve_place_spec(place, cleaned_shrines)

    # Number monster unit IDs identically to catalogue.Level._monster_ids().
    counts: dict[str, int] = {}
    monster_uids: list[str] = []
    for content in spec['roster']:
        counts[content] = counts.get(content, 0) + 1
        monster_uids.append(f'{content}-{counts[content]}')

    placements: dict[str, list[int]] = {}
    for sheet_id, pos in zip(party_sheets, spec['hero_slots']):
        placements[sheet_id] = [int(pos[0]), int(pos[1])]
    for uid, pos in zip(monster_uids, spec['monster_slots']):
        placements[uid] = [int(pos[0]), int(pos[1])]

    difficulty = 'Hard' if place_doc['kind'] == 'boss' else 'Medium'
    encounter = {
        'id': f'journey_{place}',
        'name': place_doc['title'],
        'blurb': place_doc['hook'],
        'map': place_doc['map'],
        'theme': spec['theme'],
        'presets': [],
    }
    preset = {
        'id': spec['variant_id'],
        'name': place_doc['title'],
        'difficulty': difficulty,
        'blurb': place_doc['hook'],
        'hero_level': level,
        'party': party_sheets,
        'roster': spec['roster'],
        'placements': placements,
    }
    lvl = catalogue.Level(encounter, preset, spec['rows'], spec['scene'], spec['map_name'])
    lvl.check()
    return lvl


def list_all_fight_variants() -> list[tuple[str, str, dict[str, str]]]:
    """Return every ``(place_id, variant_id, shrines_dict)`` across all 25 fights + shrine variants."""
    data = _load_road()
    out: list[tuple[str, str, dict[str, str]]] = []
    for place in data['places']:
        pid = place['id']
        shrine_id = place.get('shrine_id')
        variants = place.get('variants') or {}
        if shrine_id and variants:
            for choice_id in variants:
                out.append((pid, choice_id, {shrine_id: choice_id}))
        else:
            out.append((pid, 'base', {}))
    return out

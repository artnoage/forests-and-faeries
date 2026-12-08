"""Forests and Faeries Sandbox: player-built maps, unit placement, and custom encounters.

Every map built in the Sandbox is validated server-side against the exact same
map, scene, SRD 5.2.1 hero/monster, and footprint rules as catalogued encounters,
then converted into a ``catalogue.Level`` and run directly on ``ember_rs.WebGame``.
"""
from __future__ import annotations

from functools import lru_cache
import json
from pathlib import Path
import re
from typing import Any

import ember_rs

from game import builder, catalogue

ROOT = Path(__file__).resolve().parent
SRD_DIR = ROOT.parent / 'engine' / 'content' / 'srd'

MIN_WIDTH = 6
MAX_WIDTH = 24
MIN_HEIGHT = 6
MAX_HEIGHT = 20
MAX_HEROES = 6
MAX_CREATURES = catalogue.MAX_CREATURES
MAX_PROPS = 48
MAX_CHASM = 96

MAX_NAME = 48
UNIT_NAME_RE = re.compile(r"^[A-Za-z0-9 '\-\.,]{1,32}$")

PUBLIC_THEMES = (
    'ossuary',
    'catacombs',
    'caverns',
    'reliquary',
    'sanctum',
    'crucible',
    'forged_hall',
    'woodland',
    'winter',
    'frost',
)

SANDBOX_ALLOWED_KEYS = frozenset({'name', 'theme', 'rows', 'scene', 'heroes', 'custom_heroes', 'monsters'})

# SRD 5.2.1 light sources (Adventuring Gear table p. 95):
# - brazier, kiln: Torch (p. 100) — 20 ft bright light, 20 ft additional dim light.
# - lantern_post: Hooded Lantern (p. 98) — 30 ft bright light, 30 ft additional dim light.
SANDBOX_PROPS = (
    {'kind': 'pillar', 'label': 'Pillar', 'surface': 'wall', 'icon': '🏛', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'brazier', 'label': 'Brazier', 'surface': 'wall', 'icon': '🔥', 'bright_ft': 20, 'dim_ft': 20},
    {'kind': 'lantern_post', 'label': 'Lantern', 'surface': 'wall', 'icon': '🏮', 'bright_ft': 30, 'dim_ft': 30},
    {'kind': 'altar', 'label': 'Altar', 'surface': 'wall', 'icon': '⛩', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'sarcophagus', 'label': 'Sarcophagus', 'surface': 'wall', 'icon': '⚰', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'table', 'label': 'Table', 'surface': 'wall', 'icon': '🪑', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'crate', 'label': 'Crate', 'surface': 'wall', 'icon': '📦', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'barrel', 'label': 'Barrel', 'surface': 'wall', 'icon': '🛢', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'shelf', 'label': 'Shelf', 'surface': 'wall', 'icon': '📚', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'bench', 'label': 'Bench', 'surface': 'wall', 'icon': '🪵', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'bell', 'label': 'Bell', 'surface': 'wall', 'icon': '🔔', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'kiln', 'label': 'Kiln', 'surface': 'wall', 'icon': '🧱', 'bright_ft': 20, 'dim_ft': 20},
    {'kind': 'ore_vein', 'label': 'Ore Vein', 'surface': 'wall', 'icon': '💎', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'water_lock', 'label': 'Water Lock', 'surface': 'wall', 'icon': '🌊', 'bright_ft': 0, 'dim_ft': 0},
    {'kind': 'rug', 'label': 'Rug (floor)', 'surface': 'floor', 'icon': '🟥', 'bright_ft': 0, 'dim_ft': 0},
)
SANDBOX_PROP_KINDS = frozenset(p['kind'] for p in SANDBOX_PROPS)
SANDBOX_PROP_LIGHT = {p['kind']: (p['bright_ft'], p['dim_ft']) for p in SANDBOX_PROPS}
_LIGHT_TO_CHAR = ('D', 'd', '.')
_CHAR_TO_LIGHT = {'D': 0, 'd': 1, '.': 2}

# Built-in SRD hero roster covering all 12 SRD 5.2.1 classes with their fixed 3D models.
SANDBOX_HERO_SPECS = (
    ('guy', 'Fighter', 'guy', ('guy_l1', 'guy_l2', 'guy', 'guy_l4', 'guy_l5')),
    ('mara', 'Fighter', 'mara', ('mara_l1', 'mara', 'mara_l3', 'mara_l4', 'mara_l5')),
    ('chruna', 'Barbarian', 'chruna', ('chruna_l1', 'chruna_l2', 'chruna', 'chruna_l4', 'chruna_l5')),
    ('elion', 'Cleric', 'elion', ('elion_l1', 'elion_l2', 'elion', 'elion_l4', 'elion_l5')),
    ('ilyra', 'Wizard', 'ilyra', ('ilyra_l1', 'ilyra', 'ilyra_l3', 'ilyra_l4', 'ilyra_l5')),
    ('curogana', 'Sorcerer', 'curogana', ('curogana_l1', 'curogana_l2', 'curogana', 'curogana_l4', 'curogana_l5')),
    ('vesper', 'Bard', 'vesper', ('vesper_l1', 'vesper_l2', 'vesper', 'vesper_l4', 'vesper_l5')),
    ('naniya', 'Rogue', 'naniya', ('rogue_l1', 'rogue_l2', 'rogue_l3', 'rogue_l4', 'rogue_l5')),
    ('iak', 'Druid', 'iak', ('druid_l1', 'druid_l2', 'druid_l3', 'druid_l4', 'druid_l5')),
    ('sera', 'Paladin', 'sera', ('sera_l1', 'sera_l2', 'sera', 'sera_l4', 'sera_l5')),
    ('kahiko', 'Monk', 'kahiko', ('kahiko_l1', 'kahiko_l2', 'kahiko', 'kahiko_l4', 'kahiko_l5')),
    ('cassian', 'Warlock', 'cassian', ('cassian_l1', 'cassian_l2', 'cassian', 'cassian_l4', 'cassian_l5')),
    ('rowan', 'Ranger', 'rowan', ('rowan_l1', 'rowan_l2', 'rowan', 'rowan_l4', 'rowan_l5')),
)

STARTER_TEMPLATES = (
    {
        'id': 'stone_courtyard',
        'name': 'Stone Courtyard',
        'blurb': 'Classic 14×10 pillared hall with braziers — quick skirmish arena.',
        'theme': 'ossuary',
        'rows': [
            'HHHHHHHHHHHHHH',
            'H............H',
            'H..H......H..H',
            'H............H',
            'H.....HH.....H',
            'H.....HH.....H',
            'H............H',
            'H..H......H..H',
            'H............H',
            'HHHHHHHHHHHHHH',
        ],
        'scene': {
            'wall_height': 1.15,
            'props': [
                {'kind': 'pillar', 'x': 3, 'y': 2},
                {'kind': 'pillar', 'x': 10, 'y': 2},
                {'kind': 'pillar', 'x': 3, 'y': 7},
                {'kind': 'pillar', 'x': 10, 'y': 7},
                {'kind': 'brazier', 'x': 6, 'y': 4},
                {'kind': 'brazier', 'x': 7, 'y': 5},
            ],
            'chasm': [],
        },
        'heroes': [
            {'id': 'guy', 'x': 2, 'y': 4},
            {'id': 'elion', 'x': 2, 'y': 5},
        ],
        'custom_heroes': [],
        'monsters': [
            {'content': 'skeleton', 'x': 11, 'y': 3},
            {'content': 'skeleton', 'x': 11, 'y': 6},
            {'content': 'goblin_warrior', 'x': 9, 'y': 4},
        ],
    },
    {
        'id': 'whispering_glade',
        'name': 'Whispering Glade',
        'blurb': 'Sunlit clearing ringed with ancient oaks and shadowed thickets.',
        'theme': 'woodland',
        'rows': [
            'TTTTTTTTTTTTTTTT',
            'Tdd..........ddT',
            'Td..T......T..dT',
            'T..............T',
            'T.....T..T.....T',
            'T..............T',
            'T..............T',
            'T.....T..T.....T',
            'T..............T',
            'Td..T......T..dT',
            'Tdd..........ddT',
            'TTTTTTTTTTTTTTTT',
        ],
        'scene': {'wall_height': 1.1, 'props': [], 'chasm': []},
        'heroes': [
            {'id': 'rowan', 'x': 2, 'y': 5},
            {'id': 'druid_l3', 'x': 2, 'y': 6},
        ],
        'custom_heroes': [],
        'monsters': [
            {'content': 'wolf', 'x': 12, 'y': 4},
            {'content': 'wolf', 'x': 12, 'y': 7},
            {'content': 'satyr', 'x': 13, 'y': 5},
        ],
    },
    {
        'id': 'pillared_crypt',
        'name': 'Pillared Crypt',
        'blurb': 'Dim vault of stone sarcophagi, dark alcoves, and an ancient altar.',
        'theme': 'reliquary',
        'rows': [
            'HHHHHHHHHHHHHHHH',
            'HDDd........dDDH',
            'HD.H..d..d..H.DH',
            'Hd............dH',
            'H....H....H....H',
            'H..............H',
            'H..............H',
            'H....H....H....H',
            'Hd............dH',
            'HD.H..d..d..H.DH',
            'HDDd........dDDH',
            'HHHHHHHHHHHHHHHH',
        ],
        'scene': {
            'wall_height': 1.2,
            'props': [
                {'kind': 'sarcophagus', 'x': 3, 'y': 2},
                {'kind': 'sarcophagus', 'x': 12, 'y': 2},
                {'kind': 'sarcophagus', 'x': 3, 'y': 9},
                {'kind': 'sarcophagus', 'x': 12, 'y': 9},
                {'kind': 'brazier', 'x': 5, 'y': 4},
                {'kind': 'brazier', 'x': 10, 'y': 4},
                {'kind': 'altar', 'x': 5, 'y': 7},
                {'kind': 'altar', 'x': 10, 'y': 7},
            ],
            'chasm': [],
        },
        'heroes': [
            {'id': 'sera', 'x': 2, 'y': 5},
            {'id': 'ilyra_l3', 'x': 2, 'y': 6},
            {'id': 'rogue_l3', 'x': 3, 'y': 5},
        ],
        'custom_heroes': [],
        'monsters': [
            {'content': 'ghoul', 'x': 12, 'y': 4},
            {'content': 'ghoul', 'x': 12, 'y': 7},
            {'content': 'wight', 'x': 13, 'y': 5},
        ],
    },
    {
        'id': 'chasm_bridge',
        'name': 'Chasm Bridge',
        'blurb': 'Two stone ledges split by a cavern abyss — hold the central crossing.',
        'theme': 'caverns',
        'rows': [
            'HHHHHHHHHHHHHHHHHH',
            'H......HHHH......H',
            'H......HHHH......H',
            'H......HHHH......H',
            'H................H',
            'H................H',
            'H................H',
            'H................H',
            'H......HHHH......H',
            'H......HHHH......H',
            'H......HHHH......H',
            'HHHHHHHHHHHHHHHHHH',
        ],
        'scene': {
            'wall_height': 1.15,
            'props': [
                {'kind': 'lantern_post', 'x': 7, 'y': 3},
                {'kind': 'lantern_post', 'x': 10, 'y': 3},
                {'kind': 'lantern_post', 'x': 7, 'y': 8},
                {'kind': 'lantern_post', 'x': 10, 'y': 8},
            ],
            'chasm': [
                [8, 1], [9, 1], [8, 2], [9, 2], [8, 3], [9, 3],
                [8, 8], [9, 8], [8, 9], [9, 9], [8, 10], [9, 10],
            ],
        },
        'heroes': [
            {'id': 'chruna', 'x': 3, 'y': 5},
            {'id': 'vesper', 'x': 2, 'y': 4},
            {'id': 'cassian', 'x': 2, 'y': 6},
        ],
        'custom_heroes': [],
        'monsters': [
            {'content': 'ogre', 'x': 13, 'y': 5},
            {'content': 'kobold_warrior', 'x': 12, 'y': 4},
            {'content': 'kobold_warrior', 'x': 12, 'y': 7},
        ],
    },
)


class SandboxError(ValueError):
    """Structured validation error for Sandbox maps."""

    def __init__(self, errors: list[dict[str, str]]):
        self.errors = errors
        msg = '; '.join(f"{e['field']}: {e['message']}" for e in errors)
        super().__init__(msg)


@lru_cache(maxsize=None)
def _read_srd_doc(sheet_id: str) -> dict[str, Any]:
    path = SRD_DIR / f'{sheet_id}.json'
    if not path.is_file():
        return {}
    return json.loads(path.read_text(encoding='utf-8'))


def sandbox_monster_ids() -> frozenset[str]:
    """All pure SRD 5.2.1 monster content IDs playable in Sandbox."""
    pool = ember_rs.ContentPool()
    return frozenset(pool.monsters) - {'otherworldly_steed'}


def _monster_category(doc: dict[str, Any]) -> str:
    tags = doc.get('tags') or {}
    races = {str(r).lower() for r in (doc.get('races') or [])}
    if tags.get('undead') or 'undead' in races:
        return 'Undead'
    if 'goblinoid' in races or 'kobold' in races:
        return 'Goblinoids'
    if 'fey' in races:
        return 'Fey'
    if 'beast' in races:
        return 'Beasts'
    if 'construct' in races or tags.get('object'):
        return 'Constructs'
    return 'Monsters'


@lru_cache(maxsize=1)
def sandbox_monsters() -> tuple[dict[str, Any], ...]:
    out = []
    for mid in sorted(sandbox_monster_ids()):
        doc = _read_srd_doc(mid)
        size = str(doc.get('size') or 'medium').lower()
        token_size = {'tiny': 1, 'small': 1, 'medium': 1, 'large': 2, 'huge': 3}.get(size, 1)
        out.append({
            'id': mid,
            'name': doc.get('name') or catalogue._title(mid),
            'ac': int(doc.get('ac') or 10),
            'max_hp': int(doc.get('max_hp') or 10),
            'size': size,
            'token_size': token_size,
            'speed': int(doc.get('speed') or 30),
            'fly': bool(doc.get('fly')),
            'category': _monster_category(doc),
            'races': list(doc.get('races') or []),
        })
    return tuple(out)


@lru_cache(maxsize=1)
def sandbox_heroes() -> tuple[dict[str, Any], ...]:
    available = catalogue.hero_ids()
    out = []
    for key, class_label, model_key, sheets in SANDBOX_HERO_SPECS:
        levels = []
        display_name = None
        for sid in sheets:
            if sid not in available:
                continue
            info = catalogue._hero_sheet(sid)
            doc = _read_srd_doc(sid)
            display_name = display_name or info['name']
            levels.append({
                'level': int(info['level']),
                'sheet_id': sid,
                'max_hp': int(doc.get('max_hp') or 10),
                'ac': int(doc.get('ac') or 10),
            })
        if not levels:
            continue
        levels.sort(key=lambda item: item['level'])
        default_entry = next((lv for lv in levels if lv['level'] == 3), levels[-1])
        out.append({
            'key': key,
            'name': display_name or key.title(),
            'class_label': class_label,
            'model_key': model_key,
            'default_sheet': default_entry['sheet_id'],
            'levels': levels,
        })
    return tuple(out)


def _lamp_has_los(rows: list[str], origin: tuple[int, int], target: tuple[int, int]) -> bool:
    """True when any corner-to-corner ray from origin to target avoids opaque walls (H/T).

    Mirrors ``Grid::corner_cover_grade < 4``: chasms ('C') and the lamp's own origin square
    never block its light.
    """
    h, w = len(rows), len(rows[0])

    def is_wall(x: int, y: int) -> bool:
        return x < 0 or y < 0 or x >= w or y >= h or rows[y][x] in ('H', 'T')

    ox, oy = origin
    tx, ty = target
    dx, dy = abs(tx - ox), abs(ty - oy)
    if max(dx, dy) <= 1:
        return not (dx == 1 and dy == 1 and is_wall(ox, ty) and is_wall(tx, oy))

    scale = 4 * (dx + dy + 1) + 4
    corners = ((1, 1), (scale - 1, 1), (1, scale - 1), (scale - 1, scale - 1))
    for cox, coy in corners:
        sx0, sy0 = ox * scale + cox, oy * scale + coy
        for ctx, cty in corners:
            ex, ey = tx * scale + ctx, ty * scale + cty
            rdx, rdy = ex - sx0, ey - sy0
            step_x = 1 if rdx > 0 else (-1 if rdx < 0 else 0)
            step_y = 1 if rdy > 0 else (-1 if rdy < 0 else 0)
            adx, ady = abs(rdx), abs(rdy)
            nx = (scale - (sx0 % scale)) if step_x > 0 else (sx0 % scale)
            ny = (scale - (sy0 % scale)) if step_y > 0 else (sy0 % scale)
            px, py = ox, oy
            blocked = False
            while (px, py) != (tx, ty):
                cross = nx * ady - ny * adx
                if cross == 0 and is_wall(px + step_x, py) and is_wall(px, py + step_y):
                    blocked = True
                    break
                if cross <= 0:
                    px += step_x
                    nx += scale
                if cross >= 0:
                    py += step_y
                    ny += scale
                if (px, py) != (tx, ty) and is_wall(px, py):
                    blocked = True
                    break
            if not blocked:
                return True
    return False


def apply_lamp_light(rows: list[str], props: list[dict[str, Any]]) -> list[str]:
    """Illuminate dark ('D') and dim ('d') floor squares from Sandbox lamp props.

    Follows SRD 5.2.1 light radii (Torch p. 100 for brazier/kiln: 20 ft bright + 20 ft dim;
    Hooded Lantern p. 98 for lantern_post: 30 ft bright + 30 ft dim) with line of sight
    through opaque walls ('H'/'T'); chasms ('C') do not block light, and squares only
    become lighter, never darker.
    """
    if not rows or not props:
        return list(rows)
    h, w = len(rows), len(rows[0])
    grid = [list(r) for r in rows]
    for prop in props:
        bright_ft, dim_ft = SANDBOX_PROP_LIGHT.get(prop.get('kind', ''), (0, 0))
        if bright_ft <= 0 and dim_ft <= 0:
            continue
        bright_sq = bright_ft // 5
        total_sq = (bright_ft + dim_ft) // 5
        px, py = int(prop['x']), int(prop['y'])
        pw, pd = int(prop.get('width', 1)), int(prop.get('depth', 1))
        for ly in range(py, py + pd):
            for lx in range(px, px + pw):
                if not (0 <= lx < w and 0 <= ly < h):
                    continue
                y0, y1 = max(0, ly - total_sq), min(h - 1, ly + total_sq)
                x0, x1 = max(0, lx - total_sq), min(w - 1, lx + total_sq)
                for ty in range(y0, y1 + 1):
                    for tx in range(x0, x1 + 1):
                        cur = _CHAR_TO_LIGHT.get(grid[ty][tx])
                        if cur is None or cur >= 2:
                            continue
                        dist = max(abs(tx - lx), abs(ty - ly))
                        shed = 2 if dist <= bright_sq else 1
                        if shed > cur and _lamp_has_los(rows, (lx, ly), (tx, ty)):
                            grid[ty][tx] = _LIGHT_TO_CHAR[shed]
    return [''.join(r) for r in grid]


def sandbox_catalog(*, include_private: bool = False) -> dict[str, Any]:
    """Static catalog payload for the Sandbox Map Editor."""
    themes = list(catalogue.THEMES if include_private else PUBLIC_THEMES)
    return {
        'limits': {
            'min_width': MIN_WIDTH,
            'max_width': MAX_WIDTH,
            'min_height': MIN_HEIGHT,
            'max_height': MAX_HEIGHT,
            'max_heroes': MAX_HEROES,
            'max_creatures': MAX_CREATURES,
            'max_props': MAX_PROPS,
            'max_chasm': MAX_CHASM,
        },
        'themes': themes,
        'props': list(SANDBOX_PROPS),
        'heroes': list(sandbox_heroes()),
        'monsters': list(sandbox_monsters()),
        'templates': [dict(t) for t in STARTER_TEMPLATES],
    }


def build_sandbox_level(spec: Any, *, include_private: bool = False) -> catalogue.Level:
    """Validate a player-built Sandbox map and construct a playable ``catalogue.Level``."""
    errors: list[dict[str, str]] = []

    def err(field: str, message: str) -> None:
        errors.append({'field': field, 'message': message})

    if not isinstance(spec, dict):
        raise SandboxError([{'field': 'map', 'message': 'Map payload must be a JSON object.'}])

    unknown = sorted(set(spec) - SANDBOX_ALLOWED_KEYS)
    if unknown:
        err('map', f'Unexpected map fields: {", ".join(unknown)}.')

    raw_name = spec.get('name', 'Custom Battlefield')
    name = raw_name.strip() if isinstance(raw_name, str) else ''
    # Any script; isprintable() refuses control, invisible and bidirectional characters.
    if not 1 <= len(name) <= MAX_NAME or not name.isprintable():
        err('name', 'Map name must be 1–48 printable characters.')
        name = 'Custom Battlefield'

    allowed_themes = catalogue.THEMES if include_private else PUBLIC_THEMES
    theme = spec.get('theme', 'ossuary')
    if not isinstance(theme, str) or theme not in allowed_themes:
        err('theme', f'Unsupported board theme {theme!r}.')
        theme = 'ossuary'

    rows = spec.get('rows')
    if not isinstance(rows, list) or not (MIN_HEIGHT <= len(rows) <= MAX_HEIGHT):
        err('rows', f'Map height must be between {MIN_HEIGHT} and {MAX_HEIGHT} squares.')
        raise SandboxError(errors)
    if not all(isinstance(r, str) for r in rows):
        err('rows', 'Map rows must be strings.')
        raise SandboxError(errors)
    width = len(rows[0])
    height = len(rows)
    if not (MIN_WIDTH <= width <= MAX_WIDTH) or any(len(r) != width for r in rows):
        err('rows', f'Map width must be rectangular and between {MIN_WIDTH} and {MAX_WIDTH} squares.')
        raise SandboxError(errors)
    try:
        catalogue.validate_rows(rows, 'sandbox')
    except catalogue.CatalogueError as exc:
        err('rows', str(exc).replace('sandbox: ', ''))
        raise SandboxError(errors) from exc

    # --- Scene (wall height, props, chasm) ---
    raw_scene = spec.get('scene')
    scene: dict[str, Any] = {'wall_height': 1.15, 'props': [], 'chasm': []}
    if raw_scene is not None:
        if not isinstance(raw_scene, dict):
            err('scene', 'scene must be an object.')
        else:
            extra_scene = sorted(set(raw_scene) - {'wall_height', 'props', 'chasm'})
            if extra_scene:
                err('scene', f'Unexpected scene fields: {", ".join(extra_scene)}.')
            wh = raw_scene.get('wall_height', 1.15)
            if isinstance(wh, bool) or not isinstance(wh, (int, float)) or not (0.5 <= float(wh) <= 2.5):
                err('scene', 'wall_height must be a number between 0.5 and 2.5.')
            else:
                scene['wall_height'] = round(float(wh), 2)

            raw_props = raw_scene.get('props', [])
            if not isinstance(raw_props, list) or len(raw_props) > MAX_PROPS:
                err('scene', f'At most {MAX_PROPS} props allowed.')
            else:
                clean_props = []
                covered: set[tuple[int, int]] = set()
                for idx, prop in enumerate(raw_props):
                    if not isinstance(prop, dict):
                        err('scene', f'Prop #{idx + 1} must be an object.')
                        continue
                    extra_p = sorted(set(prop) - {'kind', 'x', 'y', 'width', 'depth', 'height', 'facing'})
                    if extra_p:
                        err('scene', f'Prop #{idx + 1} has unexpected fields: {", ".join(extra_p)}.')
                        continue
                    kind = prop.get('kind')
                    if not isinstance(kind, str) or kind not in SANDBOX_PROP_KINDS:
                        err('scene', f'Unknown prop kind {kind!r}.')
                        continue
                    px, py = prop.get('x'), prop.get('y')
                    pw, pd = prop.get('width', 1), prop.get('depth', 1)
                    if any(type(v) is not int for v in (px, py, pw, pd)):
                        err('scene', f'Prop {kind} coordinates and size must be integers.')
                        continue
                    if not (1 <= pw <= 3 and 1 <= pd <= 3):
                        err('scene', f'Prop {kind} width/depth must be 1..3.')
                        continue
                    if not (0 <= px and 0 <= py and px + pw <= width and py + pd <= height):
                        err('scene', f'Prop {kind} at ({px}, {py}) is outside the map.')
                        continue
                    cells = {(x, y) for x in range(px, px + pw) for y in range(py, py + pd)}
                    if cells & covered:
                        err('scene', f'Prop {kind} at ({px}, {py}) overlaps another prop.')
                        continue
                    if kind == 'rug' and any(rows[y][x] not in '.dD' for x, y in cells):
                        err('scene', f'Prop {kind} at ({px}, {py}) needs open floor.')
                        continue
                    covered |= cells
                    entry: dict[str, Any] = {'kind': kind, 'x': px, 'y': py}
                    if pw != 1:
                        entry['width'] = pw
                    if pd != 1:
                        entry['depth'] = pd
                    if 'height' in prop and prop['height'] is not None:
                        ph = prop['height']
                        if isinstance(ph, bool) or not isinstance(ph, (int, float)) or not (0.2 <= float(ph) <= 3.0):
                            err('scene', f'Prop {kind} height must be 0.2..3.0.')
                            continue
                        entry['height'] = round(float(ph), 2)
                    if 'facing' in prop and prop['facing'] is not None:
                        if prop['facing'] not in ('n', 's', 'e', 'w'):
                            err('scene', f'Prop {kind} facing must be n, s, e, or w.')
                            continue
                        entry['facing'] = prop['facing']
                    clean_props.append(entry)
                scene['props'] = clean_props

            row_grid = [list(r) for r in rows]
            clean_chasm: list[list[int]] = []
            seen_chasm: set[tuple[int, int]] = set()
            for cy, row in enumerate(rows):
                for cx, ch in enumerate(row):
                    if ch == 'C':
                        seen_chasm.add((cx, cy))
                        clean_chasm.append([cx, cy])

            raw_chasm = raw_scene.get('chasm', [])
            if not isinstance(raw_chasm, list):
                err('scene', f'At most {MAX_CHASM} chasm cells allowed.')
            else:
                for cell in raw_chasm:
                    if not isinstance(cell, list) or len(cell) != 2 or type(cell[0]) is not int or type(cell[1]) is not int:
                        err('scene', 'Each chasm entry must be [x, y] integers.')
                        continue
                    cx, cy = cell
                    if not (0 <= cx < width and 0 <= cy < height) or rows[cy][cx] not in ('H', 'C'):
                        err('scene', f'Chasm cell ({cx}, {cy}) must sit on a wall or chasm square.')
                        continue
                    if (cx, cy) not in seen_chasm:
                        seen_chasm.add((cx, cy))
                        clean_chasm.append([cx, cy])
                    row_grid[cy][cx] = 'C'
            if len(clean_chasm) > MAX_CHASM:
                err('scene', f'At most {MAX_CHASM} chasm cells allowed.')
            else:
                scene['chasm'] = clean_chasm
                rows = [''.join(r) for r in row_grid]
    else:
        clean_chasm = [[cx, cy] for cy, row in enumerate(rows) for cx, ch in enumerate(row) if ch == 'C']
        if len(clean_chasm) > MAX_CHASM:
            err('scene', f'At most {MAX_CHASM} chasm cells allowed.')
        else:
            scene['chasm'] = clean_chasm

    if not errors:
        try:
            catalogue._check_scene(scene, rows, 'sandbox')
        except catalogue.CatalogueError as exc:
            err('scene', str(exc).replace('sandbox: ', ''))

    # --- Custom Heroes (optional recipes) ---
    raw_custom = spec.get('custom_heroes') or []
    built_custom: list[dict[str, Any]] = []
    if not isinstance(raw_custom, list) or len(raw_custom) > MAX_HEROES:
        err('custom_heroes', f'custom_heroes must be a list of at most {MAX_HEROES} recipes.')
    else:
        for idx, recipe in enumerate(raw_custom, start=1):
            uid = f'custom_{idx}'
            try:
                derived = builder.validate_and_derive(recipe, unit_id=uid, validate_rust=True)
                built_custom.append(derived['custom_hero_input'])
            except builder.BuilderError as b_err:
                for sub in b_err.errors:
                    err(f'custom_heroes[{idx - 1}].{sub["field"]}', sub['message'])
            except (ValueError, TypeError) as exc:
                err(f'custom_heroes[{idx - 1}]', str(exc))

    # --- Heroes placement ---
    valid_heroes = catalogue.hero_ids() - set(catalogue.MONSTER_SIDE_SHEETS)
    raw_heroes = spec.get('heroes')
    party: list[str] = []
    placements: dict[str, list[int]] = {}
    occupied: set[tuple[int, int]] = set()
    used_custom_inputs: list[dict[str, Any]] = []
    seen_builtin_bases: set[str] = set()
    seen_custom_indices: set[int] = set()

    if not isinstance(raw_heroes, list) or not (1 <= len(raw_heroes) <= MAX_HEROES):
        err('heroes', f'Place between 1 and {MAX_HEROES} heroes on the map.')
    else:
        for idx, item in enumerate(raw_heroes):
            if not isinstance(item, dict) or set(item) - {'id', 'x', 'y'}:
                err('heroes', f'Hero #{idx + 1} requires id, x, and y.')
                continue
            hid, hx, hy = item.get('id'), item.get('x'), item.get('y')
            if not isinstance(hid, str) or type(hx) is not int or type(hy) is not int:
                err('heroes', f'Hero #{idx + 1} has invalid id or coordinates.')
                continue
            if not (0 <= hx < width and 0 <= hy < height) or rows[hy][hx] not in '.dD':
                err('heroes', f'Hero {hid} must stand on an open floor square.')
                continue
            if (hx, hy) in occupied:
                err('heroes', f'Square ({hx}, {hy}) already holds another creature.')
                continue
            if hid.startswith('custom:'):
                idx_s = hid[len('custom:'):]
                if not idx_s.isdigit() or not (0 <= int(idx_s) < len(built_custom)):
                    err('heroes', f'Custom hero reference {hid!r} is out of range.')
                    continue
                cidx = int(idx_s)
                if cidx in seen_custom_indices:
                    err('heroes', f'Duplicate custom hero {hid!r} on the map.')
                    continue
                seen_custom_indices.add(cidx)
                ch = built_custom[cidx]
                uid = ch['unit_id']
                used_custom_inputs.append(ch)
                party.append(uid)
                placements[uid] = [hx, hy]
                occupied.add((hx, hy))
            else:
                if hid not in valid_heroes:
                    err('heroes', f'Unknown hero sheet {hid!r}.')
                    continue
                base = catalogue._hero_sheet(hid)['base_id']
                if base in seen_builtin_bases:
                    err('heroes', f'Duplicate hero {catalogue._hero_sheet(hid)["name"]}. Create a custom hero to add another of the same class.')
                    continue
                seen_builtin_bases.add(base)
                party.append(hid)
                placements[hid] = [hx, hy]
                occupied.add((hx, hy))

    if built_custom and len(seen_custom_indices) != len(built_custom):
        err('custom_heroes', 'Every supplied custom hero must be placed on the map.')

    # --- Monsters placement ---
    valid_monsters = sandbox_monster_ids()
    raw_monsters = spec.get('monsters')
    roster: list[str] = []
    monster_names: dict[str, str] = {}
    counts: dict[str, int] = {}

    if not isinstance(raw_monsters, list) or not (1 <= len(raw_monsters) <= MAX_CREATURES - 1):
        err('monsters', f'Place between 1 and {MAX_CREATURES - 1} monsters on the map.')
    else:
        for idx, item in enumerate(raw_monsters):
            if not isinstance(item, dict) or set(item) - {'content', 'x', 'y', 'name'}:
                err('monsters', f'Monster #{idx + 1} requires content, x, and y.')
                continue
            content, mx, my = item.get('content'), item.get('x'), item.get('y')
            if not isinstance(content, str) or content not in valid_monsters:
                err('monsters', f'Unknown monster {content!r}.')
                continue
            if type(mx) is not int or type(my) is not int:
                err('monsters', f'Monster {content} coordinates must be integers.')
                continue
            counts[content] = counts.get(content, 0) + 1
            uid = f'{content}-{counts[content]}'
            cells = catalogue._footprint_cells(uid, mx, my)
            bad_floor = [c for c in cells if not (0 <= c[0] < width and 0 <= c[1] < height) or rows[c[1]][c[0]] not in '.dD']
            if bad_floor:
                err('monsters', f'{catalogue._title(content)} at ({mx}, {my}) needs open floor for its full footprint.')
                continue
            overlap = [c for c in cells if c in occupied]
            if overlap:
                err('monsters', f'{catalogue._title(content)} at ({mx}, {my}) overlaps another creature.')
                continue
            if 'name' in item and item['name'] is not None:
                mname = item['name'].strip() if isinstance(item['name'], str) else ''
                if not mname or not UNIT_NAME_RE.match(mname):
                    err('monsters', f'Invalid custom name for {uid}.')
                    continue
                monster_names[uid] = mname
            roster.append(content)
            placements[uid] = [mx, my]
            occupied.update(cells)

    if len(party) + len(roster) > MAX_CREATURES:
        err('monsters', f'At most {MAX_CREATURES} creatures total (heroes + monsters) are allowed.')

    if errors:
        raise SandboxError(errors)

    rows = apply_lamp_light(rows, scene['props'])

    encounter = {
        'id': 'sandbox',
        'name': name,
        'map': 'sandbox',
        'theme': theme,
        'blurb': 'Custom battlefield built in the Sandbox.',
        'private': False,
        'presets': [],
    }
    preset = {
        'id': 'custom',
        'name': name,
        'difficulty': 'Medium',
        'blurb': 'Player-built Sandbox encounter.',
        'theme': theme,
        'party': party,
        'roster': roster,
        'placements': placements,
        'names': monster_names,
    }
    level = catalogue.Level(encounter, preset, rows, scene, name, custom_heroes=used_custom_inputs)
    try:
        level.check()
    except catalogue.CatalogueError as exc:
        raise SandboxError([{'field': 'map', 'message': str(exc)}]) from exc
    return level

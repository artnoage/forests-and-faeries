"""Static asset allowlists for Forests and Faeries."""
from __future__ import annotations

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
STATIC = ROOT / 'static'

# Every figure the scene can load (models/<key>.glb): the project's rigged originals.
MODEL_KEYS = ('guy', 'elion', 'curogana', 'mara', 'ilyra', 'chruna', 'vesper', 'skeleton', 'zombie', 'ghoul', 'ghast',
              'shadow', 'specter', 'wight', 'mummy', 'goblin', 'goblin_boss', 'animated_armor', 'kobold_warrior',
              'violet_fungus', 'giant_wasp', 'satyr', 'steam_mephit', 'blink_dog', 'sprite', 'dryad',
              'bugbear_warrior', 'harpy', 'sea_hag', 'green_hag', 'will_o_wisp', 'ogre', 'owlbear',
              'naniya', 'orrin', 'flesh_golem', 'homunculus', 'animated_flying_sword',
              'orc_warrior', 'orc_berserker', 'orc_chief',
              'iak', 'wolf', 'panther', 'boar', 'giant_badger', 'black_bear', 'ape', 'sera', 'kahiko', 'cassian', 'rowan')
MODEL_FILES = tuple(f'models/{key}.glb' for key in MODEL_KEYS)
PROP_FILES = ('props/sarcophagus.glb', 'props/brazier.glb', 'props/oak_tree.glb')
TEXTURE_FILES = tuple(f'textures/mausoleum/{name}.webp' for name in (
    'floor_albedo', 'floor_normal', 'floor_orm', 'floor_slab_albedo', 'floor_slab_normal', 'floor_slab_orm',
    'wall_albedo', 'wall_normal', 'wall_orm', 'window_albedo'))
# Scenery is kept separate from the rigged cast. Only named, self-contained files ship.
DIORAMA_PROPS = tuple(f'props/diorama/{name}.glb' for name in (
    'altar', 'barrel', 'barricade', 'bell', 'bench', 'boulder', 'boulder2', 'boulder_lo', 'brazier',
    'bush', 'column', 'column_lo', 'crate', 'crystal', 'keeper', 'keeper_head', 'kiln', 'lantern', 'oak',
    'oak2', 'oak2_lo', 'oak3', 'oak3_lo', 'oak_lo', 'orevein', 'pillar', 'pine', 'pine2', 'pine2_lo',
    'pine3', 'pine3_lo', 'pine_lo', 'ruin', 'sarcophagus', 'shelf', 'stalagmite', 'stalagmite_lo',
    'stump', 'table',
))
DIORAMA_TEXTURES = tuple(f'textures/diorama/{name}.webp' for name in (
    'calm_ashlar', 'calm_ashlar_normal', 'calm_ashlar_rough', 'calm_moss', 'calm_moss_normal',
    'calm_moss_rough', 'calm_walnut', 'calm_walnut_normal', 'calm_walnut_rough', 'cave', 'cave2', 'dirt',
    'dm_screen_center', 'dm_screen_center_normal', 'dm_screen_center_rough', 'dm_screen_left',
    'dm_screen_left_normal', 'dm_screen_left_rough', 'dm_screen_right', 'dm_screen_right_normal',
    'dm_screen_right_rough', 'flag', 'grass', 'honed_slate', 'honed_slate_normal', 'honed_slate_rough',
    'kiln', 'leaves', 'moss', 'snow', 'snow2', 'study',
))
PROP_FILES += DIORAMA_PROPS
TEXTURE_FILES += DIORAMA_TEXTURES
PAGE_FILES = ('app.js', 'diorama.css', 'style.css', 'sandbox.css', 'journey.css', 'scene3d.js', 'story.js', 'sound.js', 'sandbox.js', 'journey.js', 'licenses.html', 'third-party-licenses.txt')
# UI paintings, miniature sprite atlases, and Sandbox ready-made worlds (served at /ui/...).
UI_FILES = (
    'ui/study.webp',
    'ui/parchment.webp',
    'ui/practice-easy.webp',
    'ui/practice-medium.webp',
    'ui/practice-hard.webp',
    'ui/practice-unbeatable.webp',
    'ui/glade-full.webp',
    'ui/glade-portrait.webp',
    'ui/glade.webp',
    'ui/cover-off-the-map.webp',
    'ui/cover-unrung-bell.webp',
    'ui/cover-unsung-wood.webp',
    'ui/cover-tall-country.webp',
    'ui/cover-her-own-colours.webp',
    'ui/cover-twentyfive-words.webp',
    'ui/cover-fourteenth-chair.webp',
    'ui/busts.webp',
    'ui/props.webp',
    'ui/studio-bonewrights-pit.webp',
    'ui/studio-brinewick-cisterns.webp',
    'ui/studio-candlewake-chapel.webp',
    'ui/studio-cinderlath-foundry.webp',
    'ui/studio-duskquill-library.webp',
    'ui/studio-kettlebrook-mill.webp',
    'ui/studio-splitrib-ledges.webp',
    'ui/studio-thornapple-orchard.webp',
    'ui/maps.json',
)
# Every static file the public release may contain besides index.html (served at /).
PUBLIC_FILES = PAGE_FILES + MODEL_FILES + PROP_FILES + TEXTURE_FILES

# Story mode (docs/STORY_MODE.md): every story owns one directory, story/<id>/, served
# whole at /story/<id>/... under one rule: any file whose suffix is in STORY_TYPES, outside
# hidden names. Nothing else in the directory (notes, provenance, sources) is ever served.
STORY_ROOT = ROOT / 'story'
STORY_TYPES = {
    '.json': 'application/json', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
    '.webp': 'image/webp', '.avif': 'image/avif', '.opus': 'audio/ogg', '.ogg': 'audio/ogg',
    '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.vtt': 'text/vtt',
}
STORY_ID = re.compile(r'^[a-z][a-z0-9_-]{0,31}$')
STORY_PART = re.compile(r'^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$')
# Story directories kept in the repository for experiments but never served or released
# (docs/STORY_MODE.md, "Retired stories"): story_path refuses them, so the server answers 404
# and story_files (the release) leaves them out.
RETIRED_STORIES = frozenset({'gemini'})


def story_path(name):
    """The file behind a public story path ``<id>/<rel>`` (no ``story/`` prefix), or None.

    Safe by construction: every path part is a plain name (no ``..``, no hidden files,
    no separators), the suffix is allowlisted, and the resolved file stays inside its
    story directory (symbolic links that leave it are refused)."""
    parts = str(name).split('/')
    if len(parts) < 2 or len(parts) > 6 or not STORY_ID.match(parts[0]) or parts[0] in RETIRED_STORIES:
        return None
    if not all(STORY_PART.match(p) and '..' not in p for p in parts[1:]):
        return None
    if Path(parts[-1]).suffix.lower() not in STORY_TYPES or Path(parts[-1]).suffix != Path(parts[-1]).suffix.lower():
        return None
    base = (STORY_ROOT / parts[0]).resolve()
    path = (STORY_ROOT.joinpath(*parts)).resolve()
    if base not in path.parents or not path.is_file():
        return None
    return path


def story_files():
    """Every public story file, as release paths ``story/<id>/<rel>``, sorted."""
    out = []
    if not STORY_ROOT.is_dir():
        return ()
    for path in sorted(STORY_ROOT.rglob('*')):
        rel = path.relative_to(STORY_ROOT).as_posix()
        if path.is_file() and story_path(rel) is not None:
            out.append('story/' + rel)
    return tuple(out)


# Game sound (game/static/audio/, docs/SOUND.md): the composed music, the synthesized effects
# and the heroes' lines, served at /audio/... under one rule like the stories: a plain path
# of at most three parts whose file is an .mp3, or the manifest sound.json.
AUDIO_ROOT = STATIC / 'audio'
AUDIO_TYPES = {'.mp3': 'audio/mpeg', '.json': 'application/json'}
AUDIO_PART = re.compile(r'^[a-z0-9][a-z0-9_-]{0,63}$')
AUDIO_FILE = re.compile(r'^[a-z0-9][a-z0-9_-]{0,63}\.(mp3|json)$')


def audio_path(name):
    """The file behind a public audio path (no ``audio/`` prefix), or None."""
    parts = str(name).split('/')
    if not 1 <= len(parts) <= 3 or not AUDIO_FILE.match(parts[-1]) or not all(AUDIO_PART.match(p) for p in parts[:-1]):
        return None
    if parts[-1].endswith('.json') and parts != ['sound.json']:
        return None
    base = AUDIO_ROOT.resolve()
    path = AUDIO_ROOT.joinpath(*parts).resolve()
    if base not in path.parents or not path.is_file():
        return None
    return path


def audio_files():
    """Every public audio file, as release paths ``audio/<rel>``, sorted."""
    if not AUDIO_ROOT.is_dir():
        return ()
    return tuple('audio/' + p.relative_to(AUDIO_ROOT).as_posix() for p in sorted(AUDIO_ROOT.rglob('*'))
                 if p.is_file() and audio_path(p.relative_to(AUDIO_ROOT).as_posix()) is not None)


# The Green Road ("Journey") overworld art & layout (game/static/journey/, served at /journey/...).
JOURNEY_ROOT = STATIC / 'journey'
JOURNEY_TYPES = {'.webp': 'image/webp', '.json': 'application/json'}
JOURNEY_FILE = re.compile(r'^[a-z0-9][a-z0-9_-]{0,63}\.(webp|json)$')


def journey_path(name):
    """The file behind a public journey path (no ``journey/`` prefix), or None."""
    parts = str(name).split('/')
    if len(parts) != 1 or not JOURNEY_FILE.match(parts[0]):
        return None
    base = JOURNEY_ROOT.resolve()
    path = (JOURNEY_ROOT / parts[0]).resolve()
    if path.parent != base or not path.is_file():
        return None
    return path


def journey_files():
    """Every public journey asset, as release paths ``journey/<name>``, sorted."""
    if not JOURNEY_ROOT.is_dir():
        return ()
    return tuple('journey/' + p.name for p in sorted(JOURNEY_ROOT.iterdir())
                 if p.is_file() and journey_path(p.name) is not None)

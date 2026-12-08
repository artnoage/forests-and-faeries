"""Tests for the 3-way Home Screen, class-locked 3D character models, and Sandbox Map Studio."""
from __future__ import annotations

import json

import pytest

from game import assets, builder, sandbox
from game.server import create_app


@pytest.fixture
def ff_app(monkeypatch):
    monkeypatch.setenv('EMBER_UI', 'ff')
    monkeypatch.delenv('FF_PRIVATE_ENCOUNTERS', raising=False)
    return create_app()


def post(client, path, state, body, token=None):
    return client.post(
        path,
        data=json.dumps(body),
        content_type='application/json',
        headers={'X-CSRF-Token': state['csrf_token'] if token is None else token},
    )


def sample_custom_wizard(name='Elara', level=3, **overrides):
    rec = {
        'name': name,
        'model_key': 'guy',  # intentionally mismatched: must lock to 'ilyra' for wizard
        'level': level,
        'class_id': 'wizard',
        'species': 'human',
        'size': 'medium',
        'background': 'sage',
        'bg_asi_mode': '2_1',
        'bg_asi': {'int': 2, 'con': 1},
        'ability_method': 'standard_array',
        'base_abilities': {'str': 8, 'dex': 14, 'con': 13, 'int': 15, 'wis': 12, 'cha': 10},
        'class_skills': ['investigation', 'insight'],
        'species_skill': 'perception',
        'versatile_feat': 'alert',
        'scholar_skill': 'arcana',
        'class_cantrips': ['firebolt', 'ray_of_frost', 'acid_splash'],
        'wizard_spellbook': [
            'burning_hands', 'mage_armor', 'magic_missile', 'shield', 'thunderwave', 'detect_magic',
            'ray_of_sickness', 'disguise_self', 'scorching_ray', 'shatter', 'blur', 'invisibility',
        ],
        'evocation_savant': ['scorching_ray', 'shatter'],
        'class_prepared': ['mage_armor', 'magic_missile', 'shield', 'scorching_ray', 'shatter', 'invisibility'],
        'mi_wizard_cantrips': ['mage_hand', 'prestidigitation'],
        'mi_wizard_spell': 'chromatic_orb',
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'purchases': [],
        'equipped_armor': None,
        'equipped_shield': False,
        'equipped_weapons': ['quarterstaff'],
    }
    rec.update(overrides)
    return rec


def test_home_screen_splits_into_campaigns_practice_and_sandbox():
    html = (assets.STATIC / 'index.html').read_text(encoding='utf-8')
    for marker in (
        'id="home-pillars"',
        'id="home-primary-cta"',
        'data-mode="campaigns"',
        'data-mode="practice"',
        'data-mode="sandbox"',
        'data-mode="heroes"',
        'data-mode="credits"',
        'id="campaigns-step"',
        'id="credits-step"',
        'id="sandbox-step"',
        'id="sandbox-result-actions"',
        'href="./sandbox.css?v=',
        'src="./sandbox.js?v=',
    ):
        assert marker in html, marker
    assert html.index('src="./story.js') < html.index('src="./sandbox.js')
    assert 'sandbox.js' in assets.PAGE_FILES
    assert 'sandbox.css' in assets.PAGE_FILES


def test_character_builder_locks_3d_model_per_class(ff_app):
    client = ff_app.test_client()
    opts = client.get('/api/builder/options').get_json()
    assert opts['model_locked'] is True
    assert len(opts['class_models']) == 12
    assert opts['class_models']['wizard'] == 'ilyra'
    assert opts['class_models']['fighter'] == 'guy'
    assert opts['class_models']['ranger'] == 'rowan'
    assert opts['class_models']['warlock'] == 'cassian'

    # Even if a mismatched model_key is submitted, server locks it to the class's dedicated 3D miniature.
    derived = builder.validate_and_derive(sample_custom_wizard(model_key='guy'), unit_id='custom_1', validate_rust=True)
    assert derived['custom_hero_input']['model_key'] == 'ilyra'
    assert derived['summary']['model_key'] == 'ilyra'

    # Unknown or non-string model_key still fails closed.
    with pytest.raises(builder.BuilderError):
        builder.validate_and_derive(sample_custom_wizard(model_key='not_a_model'), validate_rust=False)
    with pytest.raises(builder.BuilderError):
        builder.validate_and_derive(sample_custom_wizard(model_key=['ilyra']), validate_rust=False)


def test_sandbox_catalog_exposes_srd_roster_and_hides_private_themes(ff_app):
    client = ff_app.test_client()
    cat = client.get('/api/sandbox/catalog').get_json()
    assert len(cat['heroes']) == 13
    assert len(cat['monsters']) == 36
    assert len(cat['templates']) == 4
    assert 'woodland' in cat['themes'] and 'ossuary' in cat['themes']
    assert 'winter' in cat['themes'] and 'frost' in cat['themes']
    assert not any(t.startswith('mausoleum') for t in cat['themes'])
    assert 'otherworldly_steed' not in {m['id'] for m in cat['monsters']}
    ogre = next(m for m in cat['monsters'] if m['id'] == 'ogre')
    assert ogre['token_size'] == 2


def test_sandbox_templates_validate_and_play_on_ember_rs(ff_app):
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    cat = client.get('/api/sandbox/catalog').get_json()
    for tpl in cat['templates']:
        payload = {k: tpl[k] for k in ('name', 'theme', 'rows', 'scene', 'heroes', 'custom_heroes', 'monsters')}
        v = post(client, '/api/sandbox/validate', state, {'map': payload})
        assert v.status_code == 200 and v.get_json()['valid'] is True, (tpl['id'], v.get_json())
        p = post(client, '/api/sandbox/play', state, {
            'map': payload,
            'monster_control': 'ai',
            'monster_ai': 'tactical',
            'seed': 17,
            'quick_start': True,
        })
        assert p.status_code == 200, (tpl['id'], p.get_json())
        body = p.get_json()
        assert body['level']['encounter'] == 'sandbox'
        assert body['phase'] in ('hero', 'enemy')
        assert len(body['units']) == len(tpl['heroes']) + len(tpl['monsters'])


def test_sandbox_play_with_custom_hero_and_class_locked_model(ff_app):
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    custom_map = {
        'name': 'Tower Ambush',
        'theme': 'woodland',
        'rows': [
            'TTTTTTTTTT',
            'T........T',
            'T..T..T..T',
            'T........T',
            'T..d..d..T',
            'T........T',
            'T........T',
            'TTTTTTTTTT',
        ],
        'scene': {'wall_height': 1.1, 'props': [{'kind': 'rug', 'x': 4, 'y': 3}], 'chasm': []},
        'heroes': [
            {'id': 'guy_l3' if False else 'guy', 'x': 2, 'y': 3},
            {'id': 'custom:0', 'x': 2, 'y': 5},
        ],
        'custom_heroes': [sample_custom_wizard(name='Elara', model_key='chruna')],
        'monsters': [
            {'content': 'ogre', 'x': 6, 'y': 3},
            {'content': 'goblin_warrior', 'x': 7, 'y': 6},
        ],
    }
    resp = post(client, '/api/sandbox/play', state, {
        'map': custom_map,
        'monster_control': 'manual',
        'monster_ai': 'tactical_preview',
        'seed': 7,
        'quick_start': True,
    })
    assert resp.status_code == 200, resp.get_json()
    body = resp.get_json()
    elara = next(u for u in body['units'] if u['name'] == 'Elara')
    assert elara['base_id'] == 'ilyra'
    assert elara['x'] == 2 and elara['y'] == 5
    ogre = next(u for u in body['units'] if u['content'] == 'ogre')
    assert ogre['x'] == 6 and ogre['y'] == 3


def test_sandbox_validation_rejects_bad_maps_without_dropping_session(ff_app):
    client = ff_app.test_client()
    initial = client.get('/api/state').get_json()
    orig_csrf, orig_rev = initial['csrf_token'], initial['revision']

    # Disconnected rooms
    disconnected = {
        'name': 'Split Room',
        'theme': 'ossuary',
        'rows': [
            'HHHHHHHH',
            'H..HH..H',
            'H..HH..H',
            'H..HH..H',
            'H..HH..H',
            'HHHHHHHH',
        ],
        'scene': {'wall_height': 1.1, 'props': [], 'chasm': []},
        'heroes': [{'id': 'guy', 'x': 1, 'y': 2}],
        'custom_heroes': [],
        'monsters': [{'content': 'skeleton', 'x': 5, 'y': 2}],
    }
    r1 = post(client, '/api/sandbox/play', initial, {'map': disconnected})
    assert r1.status_code == 400 and 'connected' in r1.get_json()['error'].lower()

    # Large 2x2 Ogre clipped by right wall
    bad_ogre = {
        'name': 'Tight Room',
        'theme': 'ossuary',
        'rows': ['HHHHHHHH', 'H......H', 'H......H', 'H......H', 'H......H', 'HHHHHHHH'],
        'scene': {'wall_height': 1.1, 'props': [], 'chasm': []},
        'heroes': [{'id': 'guy', 'x': 1, 'y': 2}],
        'custom_heroes': [],
        'monsters': [{'content': 'ogre', 'x': 6, 'y': 2}],
    }
    r2 = post(client, '/api/sandbox/play', initial, {'map': bad_ogre})
    assert r2.status_code == 400

    # Private theme blocked when FF_PRIVATE_ENCOUNTERS is off
    bad_theme = dict(bad_ogre, theme='mausoleum', monsters=[{'content': 'skeleton', 'x': 5, 'y': 2}])
    r3 = post(client, '/api/sandbox/play', initial, {'map': bad_theme})
    assert r3.status_code == 400

    # Bad CSRF returns 403
    r4 = post(client, '/api/sandbox/play', initial, {'map': disconnected}, token='wrong')
    assert r4.status_code == 403

    # Active session remained completely intact
    after = client.get('/api/state').get_json()
    assert after['csrf_token'] == orig_csrf and after['revision'] == orig_rev


def test_max_size_sandbox_payload_fits_within_server_body_limit(ff_app):
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    w, h = 24, 20
    rows = ['H' * w] + ['H' + '.' * (w - 2) + 'H' for _ in range(h - 2)] + ['H' * w]
    props = [{'kind': 'brazier', 'x': i, 'y': 0} for i in range(1, 20)]
    custom_heroes = [sample_custom_wizard(name=f'Mage {i + 1}') for i in range(6)]
    heroes = [{'id': f'custom:{i}', 'x': 2, 'y': 2 + i * 2} for i in range(6)]
    monsters = [{'content': 'skeleton', 'x': 20, 'y': 1 + i} for i in range(18)]
    body = {
        'map': {
            'name': 'Grand Custom Hall',
            'theme': 'ossuary',
            'rows': rows,
            'scene': {'wall_height': 1.2, 'props': props, 'chasm': []},
            'heroes': heroes,
            'custom_heroes': custom_heroes,
            'monsters': monsters,
        },
        'monster_control': 'ai',
        'monster_ai': 'tactical',
        'quick_start': True,
    }
    raw = json.dumps(body).encode('utf-8')
    assert len(raw) < 16 * 1024, f'Payload too large: {len(raw)} bytes'
    resp = post(client, '/api/sandbox/play', state, body)
    assert resp.status_code == 200, resp.get_json()
    assert len(resp.get_json()['units']) == 24


def small_map(**changes):
    return {
        'name': 'Small Room', 'theme': 'ossuary',
        'rows': ['HHHHHHHH', 'H......H', 'H......H', 'H......H', 'H......H', 'HHHHHHHH'],
        'scene': {'wall_height': 1.1, 'props': [], 'chasm': []},
        'heroes': [{'id': 'guy', 'x': 1, 'y': 2}], 'custom_heroes': [],
        'monsters': [{'content': 'skeleton', 'x': 5, 'y': 2}],
    } | changes


def test_sandbox_level_is_built_outside_the_store_lock(ff_app, monkeypatch):
    import threading
    client, other = ff_app.test_client(), ff_app.test_client()
    state = client.get('/api/state').get_json()
    build, replies = sandbox.build_sandbox_level, []

    def slow_build(*args, **kwargs):
        # Another player's request must get through while this map is being built.
        thread = threading.Thread(target=lambda: replies.append(other.get('/api/state').status_code), daemon=True)
        thread.start()
        thread.join(10)
        return build(*args, **kwargs)

    monkeypatch.setattr(sandbox, 'build_sandbox_level', slow_build)
    played = post(client, '/api/sandbox/play', state, {'map': small_map()})
    assert replies == [200] and played.status_code == 200
    assert client.get('/api/state').get_json()['revision'] == played.get_json()['revision']


def test_sandbox_play_does_not_overwrite_a_game_that_moved_on(ff_app, monkeypatch):
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    build = sandbox.build_sandbox_level

    def racing_build(*args, **kwargs):
        monkeypatch.setattr(sandbox, 'build_sandbox_level', build)
        assert post(client, '/api/sandbox/play', state, {'map': small_map(name='First')}).status_code == 200
        return build(*args, **kwargs)

    monkeypatch.setattr(sandbox, 'build_sandbox_level', racing_build)
    late = post(client, '/api/sandbox/play', state, {'map': small_map(name='Second')})
    assert late.status_code == 409 and late.get_json()['code'] == 'stale'
    assert 'First' in json.dumps(client.get('/api/state').get_json())


@pytest.mark.parametrize('name,ok', [
    ("Vaio\u2019s Höhle", True), ('Σπηλιά', True), ('Hall #2 & more', True),
    ('', False), ('x' * 49, False), ('a\u202eb', False), ('a\u200bb', False), ('a\nb', False),
])
def test_sandbox_map_names_accept_any_script(name, ok):
    if ok:
        sandbox.build_sandbox_level(small_map(name=name))
    else:
        with pytest.raises(sandbox.SandboxError):
            sandbox.build_sandbox_level(small_map(name=name))


def test_sandbox_refuses_overlapping_props_and_rugs_on_walls():
    def build(*props):
        return sandbox.build_sandbox_level(small_map(scene={'wall_height': 1.1, 'props': list(props), 'chasm': []}))
    rug = {'kind': 'rug', 'x': 2, 'y': 3, 'width': 2, 'depth': 2}
    build(rug)
    for props in ([rug, {'kind': 'rug', 'x': 3, 'y': 3, 'width': 2, 'depth': 2}], [dict(rug, x=6)]):
        with pytest.raises(sandbox.SandboxError):
            build(*props)


def test_sandbox_accepts_chasm_tiles_and_normalizes_legacy_chasm(ff_app):
    # Direct 'C' tiles in rows: accepted, populates scene.chasm for 3D rendering, playable on ember_rs.
    chasm_rows = [
        'HHHHHHHHHH',
        'H...CC...H',
        'H...CC...H',
        'H........H',
        'H........H',
        'HHHHHHHHHH',
    ]
    direct = small_map(
        name='Chasm Direct',
        rows=chasm_rows,
        scene={'wall_height': 1.1, 'props': [], 'chasm': []},
        heroes=[{'id': 'curogana', 'x': 2, 'y': 1}],
        monsters=[{'content': 'skeleton', 'x': 7, 'y': 1}],
    )
    lvl = sandbox.build_sandbox_level(direct)
    assert lvl.rows == chasm_rows
    assert sorted(lvl.scene['chasm']) == [[4, 1], [4, 2], [5, 1], [5, 2]]

    # Legacy form ('H' in rows + scene.chasm) is read as 'C' and still preserves scene.chasm.
    legacy_rows = [r.replace('C', 'H') for r in chasm_rows]
    legacy = dict(direct, name='Chasm Legacy', rows=legacy_rows,
                  scene={'wall_height': 1.1, 'props': [], 'chasm': [[4, 1], [5, 1], [4, 2], [5, 2]]})
    lvl_legacy = sandbox.build_sandbox_level(legacy)
    assert lvl_legacy.rows == chasm_rows
    assert sorted(lvl_legacy.scene['chasm']) == [[4, 1], [4, 2], [5, 1], [5, 2]]

    # Play on ember_rs: hero sees and can target monster with ranged spell across the chasm!
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    resp = post(client, '/api/sandbox/play', state, {
        'map': direct,
        'monster_control': 'manual',
        'seed': 5,
        'quick_start': True,
    })
    assert resp.status_code == 200, resp.get_json()
    body = resp.get_json()
    assert sorted(body['map']['scene']['chasm']) == [[4, 1], [4, 2], [5, 1], [5, 2]]
    assert body['map']['tiles'][1][4] == '#', 'wire map tiles keep chasm non-placeable for existing UI'

    # Floor disconnected by chasm is rejected on foot.
    split_rows = [
        'HHHHHHHH',
        'H..CC..H',
        'H..CC..H',
        'H..CC..H',
        'H..CC..H',
        'HHHHHHHH',
    ]
    with pytest.raises(sandbox.SandboxError, match='connected'):
        sandbox.build_sandbox_level(small_map(rows=split_rows))

    # Placing a hero or prop onto 'C' is rejected.
    with pytest.raises(sandbox.SandboxError):
        sandbox.build_sandbox_level(dict(direct, heroes=[{'id': 'guy', 'x': 4, 'y': 1}]))
    with pytest.raises(sandbox.SandboxError):
        sandbox.build_sandbox_level(dict(direct, scene={'wall_height': 1.1, 'props': [{'kind': 'brazier', 'x': 4, 'y': 1}], 'chasm': []}))


def test_sandbox_catalog_lists_prop_light_radii(ff_app):
    client = ff_app.test_client()
    cat = client.get('/api/sandbox/catalog').get_json()
    by_kind = {p['kind']: p for p in cat['props']}
    for p in cat['props']:
        assert 'bright_ft' in p and 'dim_ft' in p
    # SRD 5.2.1: Torch (p. 100) = 20 ft bright / 20 ft dim; Hooded Lantern (p. 98) = 30 ft bright / 30 ft dim.
    assert (by_kind['brazier']['bright_ft'], by_kind['brazier']['dim_ft']) == (20, 20)
    assert (by_kind['kiln']['bright_ft'], by_kind['kiln']['dim_ft']) == (20, 20)
    assert (by_kind['lantern_post']['bright_ft'], by_kind['lantern_post']['dim_ft']) == (30, 30)
    for non_lamp in ('pillar', 'altar', 'sarcophagus', 'table', 'crate', 'barrel', 'rug'):
        assert (by_kind[non_lamp]['bright_ft'], by_kind[non_lamp]['dim_ft']) == (0, 0)


def test_sandbox_lamps_illuminate_with_los_and_never_darken():
    # 18-wide dark hall with a lamp at x=1, y=2 (wall cell) shining east across open floor and chasm.
    # Distances east of x=1: x=5 is 4 sq (20 ft), x=7 is 6 sq (30 ft), x=9 is 8 sq (40 ft),
    # x=10 is 9 sq (45 ft), x=13 is 12 sq (60 ft), x=14 is 13 sq (65 ft).
    base_rows = [
        'HHHHHHHHHHHHHHHHHH',
        'HDDDDDDDDDDDDDDDDH',
        'HHDDCCDDDDDDDDDDDH',
        'HDDDDDDDDDDDDDDDDH',
        'HDDDDDDDDDDDDDDDDH',
        'HHHHHHHHHHHHHHHHHH',
    ]
    # Brazier and Kiln: Torch radii (20 ft bright = 4 sq, +20 ft dim = 8 sq), shining right across 'C'!
    for kind in ('brazier', 'kiln'):
        lit = sandbox.apply_lamp_light(base_rows, [{'kind': kind, 'x': 1, 'y': 2}])
        assert lit[2][1] == 'H', 'lamp tile itself stays wall'
        assert lit[2][4] == 'C' and lit[2][5] == 'C', 'chasm tiles stay C'
        assert lit[2][2] == '.' and lit[2][3] == '.'       # 5-10 ft -> bright
        assert lit[1][5] == '.'                            # 20 ft (4 sq) -> bright
        assert lit[2][6] == 'd'                            # 25 ft (5 sq) across chasm -> dim
        assert lit[2][9] == 'd'                            # 40 ft (8 sq) across chasm -> dim
        assert lit[2][10] == 'D'                           # 45 ft (9 sq) -> stays dark

    # Lantern post: Hooded Lantern radii (30 ft bright = 6 sq, +30 ft dim = 12 sq).
    lit_l = sandbox.apply_lamp_light(base_rows, [{'kind': 'lantern_post', 'x': 1, 'y': 2}])
    assert lit_l[2][7] == '.'     # 30 ft (6 sq) across chasm -> bright
    assert lit_l[2][8] == 'd'     # 35 ft (7 sq) -> dim
    assert lit_l[2][13] == 'd'    # 60 ft (12 sq) -> dim
    assert lit_l[2][14] == 'D'    # 65 ft (13 sq) -> dark

    # Opaque wall blocks lamp light; bright/dim squares never become darker.
    walled_rows = [
        'HHHHHHHHHHHH',
        'H..dHDDDDDDH',
        'HHdDHDDDDDDH',
        'H...HDDDDDDH',
        'H..........H',
        'HHHHHHHHHHHH',
    ]
    lit_w = sandbox.apply_lamp_light(walled_rows, [{'kind': 'lantern_post', 'x': 1, 'y': 2}])
    assert lit_w[1][1] == '.' and lit_w[1][3] == '.'       # already bright stays bright; dim becomes bright
    assert lit_w[2][2] == '.' and lit_w[2][3] == '.'       # west of wall is lit
    assert lit_w[1][5] == 'D' and lit_w[2][5] == 'D'       # behind solid wall stays dark

    # End-to-end build_sandbox_level applies lamp light; catalogue.load() does NOT alter Campaign/Practice maps.
    lvl = sandbox.build_sandbox_level(small_map(
        rows=[
            'HHHHHHHHHHHH',
            'HDDDDDDDDDDH',
            'HHDDDDDDDDDH',
            'HDDDDDDDDDDH',
            'HDDDDDDDDDDH',
            'HHHHHHHHHHHH',
        ],
        scene={'wall_height': 1.1, 'props': [{'kind': 'brazier', 'x': 1, 'y': 2}], 'chasm': []},
        heroes=[{'id': 'guy', 'x': 2, 'y': 1}],
        monsters=[{'content': 'skeleton', 'x': 10, 'y': 1}],
    ))
    assert lvl.rows[2][5] == '.' and lvl.rows[2][6] == 'd' and lvl.rows[2][10] == 'D'

    from game import catalogue
    for level in catalogue.load().values():
        # Campaign/Practice maps keep their exact raw map rows from disk (no lamp rewrite).
        raw_rows, _, _ = catalogue._load_map(level.encounter['map'], level.private)
        assert level.rows == raw_rows


def test_sandbox_ready_maps_bundle_validates_and_plays(ff_app):
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    bundle = json.loads((assets.STATIC / 'ui' / 'maps.json').read_text(encoding='utf-8'))
    assert len(bundle['maps']) == 8
    for entry in bundle['maps']:
        raw = entry['map']
        payload = {
            'name': raw['name'],
            'theme': raw['theme'],
            'rows': raw['rows'],
            'scene': {
                'wall_height': 1.15,
                'props': raw.get('scene', {}).get('props', []),
                'chasm': raw.get('scene', {}).get('chasm', []),
            },
            'heroes': raw['heroes'],
            'custom_heroes': [],
            'monsters': [{'content': m['content'], 'x': m['x'], 'y': m['y']} for m in raw['monsters']],
        }
        v = post(client, '/api/sandbox/validate', state, {'map': payload})
        assert v.status_code == 200 and v.get_json()['valid'] is True, (entry['id'], v.get_json())
        p = post(client, '/api/sandbox/play', state, {
            'map': payload,
            'monster_control': 'ai',
            'monster_ai': 'tactical',
            'seed': 11,
            'quick_start': True,
        })
        assert p.status_code == 200, (entry['id'], p.get_json())
        body = p.get_json()
        assert body['level']['encounter'] == 'sandbox'
        assert len(body['units']) == len(raw['heroes']) + len(raw['monsters'])


def test_hostile_shared_links_are_rejected(ff_app):
    import base64
    import shutil
    import subprocess
    import zlib

    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    cat = client.get('/api/sandbox/catalog').get_json()

    # Server-side hostile payloads must be refused cleanly with 400
    for hostile in (
        small_map(theme='mausoleum'),
        small_map(name='bad\nname'),
        small_map(name='a\u202eb'),
        small_map(heroes=[{'id': 'guy', 'x': 1.5, 'y': 2}]),
        small_map(monsters=[{'content': 'not_a_monster', 'x': 5, 'y': 2}]),
        small_map(scene={'wall_height': 1.1, 'props': [{'kind': 'evil_prop', 'x': 0, 'y': 0}], 'chasm': []}),
    ):
        resp = post(client, '/api/sandbox/validate', state, {'map': hostile})
        assert resp.status_code == 400 or resp.get_json().get('valid') is False, hostile

    # Client-side #map= decoder (sandbox.js decodeHashToMap / validateExternalMap)
    node = shutil.which('node')
    if not node:
        pytest.skip('node binary not available for JS shared-link harness')

    def b64url(data: bytes) -> str:
        return base64.urlsafe_b64encode(data).decode('ascii').rstrip('=')

    def deflate_raw(data: bytes) -> bytes:
        c = zlib.compressobj(level=9, wbits=-15)
        return c.compress(data) + c.flush()

    valid_spec = {
        'version': 1,
        'name': 'Shared Glade',
        'theme': 'woodland',
        'rows': ['HHHHHHHH', 'H......H', 'H......H', 'H......H', 'H......H', 'HHHHHHHH'],
        'heroes': [{'id': 'guy', 'x': 1, 'y': 2}],
        'monsters': [{'content': 'skeleton', 'x': 5, 'y': 2}],
    }
    valid_z1 = 'z1.' + b64url(deflate_raw(json.dumps(valid_spec).encode('utf-8')))
    valid_p1 = 'p1.' + b64url(json.dumps(valid_spec).encode('utf-8'))
    zip_bomb = 'z1.' + b64url(deflate_raw(b' ' * 120_000))

    hostile_hashes = [
        '',
        'x1.' + b64url(b'{}'),
        'z1.' + ('A' * 16500),
        'z1.%%%not-base64%%%',
        'z1.' + b64url(b'not valid deflate bytes'),
        'p1.' + b64url(b'{invalid json'),
        zip_bomb,
        'p1.' + b64url(json.dumps([1, 2, 3]).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'version': 99}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'theme': 'mausoleum'}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'name': '\x00\u200b\n'}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'rows': ['HHHH', 'H..H']}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'rows': ['HHHHHHHH', 'H..X...H', 'H......H', 'H......H', 'H......H', 'HHHHHHHH']}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'scene': {'props': [{'kind': 'rug', 'x': 0, 'y': 0}]}}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'scene': {'props': [{'kind': 'brazier', 'x': 2, 'y': 2}]}}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'heroes': [{'id': 'saved:custom1', 'x': 1, 'y': 2, 'recipe': {'name': 'Hax'}}]}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'heroes': [{'id': 'guy', 'x': 1, 'y': 2}, {'id': 'guy_l2', 'x': 2, 'y': 2}]}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'monsters': [{'content': 'ogre', 'x': 6, 'y': 2}]}).encode()),
        'p1.' + b64url(json.dumps({**valid_spec, 'monsters': [{'content': 'unknown_beast', 'x': 5, 'y': 2}]}).encode()),
    ]

    harness = r"""
const fs = require('fs');
const vm = require('vm');
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const noop = () => {};
const fakeEl = () => ({
  hidden: true, dataset: {}, className: '', textContent: '', value: '',
  classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  setAttribute: noop, appendChild: noop, append: noop, replaceChildren: noop,
  addEventListener: noop, querySelector: () => null, querySelectorAll: () => [],
  getBoundingClientRect: () => ({ width: 800, height: 600, left: 0, top: 0 }),
  getContext: () => ({ clearRect: noop, drawImage: noop, setTransform: noop }),
});
const sandboxWin = {
  matchMedia: () => ({ matches: false }),
  location: { href: 'http://localhost/', pathname: '/', search: '', hash: '' },
  history: { replaceState: noop },
  localStorage: { getItem: () => null, setItem: noop },
  addEventListener: noop,
  removeEventListener: noop,
  FFGame: { getSavedHeroes: () => [], onSavedHeroesChange: noop, ensureSession: async () => ({}) },
};
const ctx = vm.createContext({
  window: sandboxWin,
  document: {
    documentElement: { dataset: { release: 'dev' } },
    getElementById: () => fakeEl(),
    createElement: () => fakeEl(),
    createElementNS: () => fakeEl(),
    createTextNode: (t) => ({ nodeValue: t }),
    addEventListener: noop,
    activeElement: null,
  },
  navigator: {},
  Image: class { set src(_) { setTimeout(() => this.onerror && this.onerror(), 0); } },
  fetch: async (url) => {
    if (String(url).includes('/api/sandbox/catalog')) return { ok: true, json: async () => input.catalog };
    return { ok: true, json: async () => ({ version: 1, maps: [], busts: null, props: null }) };
  },
  TextEncoder, TextDecoder, CompressionStream, DecompressionStream, Response, Uint8Array, URLSearchParams,
  atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: noop,
  setTimeout, clearTimeout,
  performance: { now: () => Date.now() },
});
vm.runInContext(fs.readFileSync(input.sandboxJs, 'utf8'), ctx);
(async () => {
  const sb = sandboxWin.FFSandbox;
  await sb.onOpen('gallery');
  const out = {
    valid_z1: await sb.decodeHashToMap(input.valid_z1),
    valid_p1: await sb.decodeHashToMap(input.valid_p1),
    hostile: [],
  };
  for (const h of input.hostile_hashes) {
    out.hostile.push(await sb.decodeHashToMap(h));
  }
  process.stdout.write(JSON.stringify(out));
})().catch((e) => { console.error(e); process.exit(1); });
"""
    payload = json.dumps({
        'sandboxJs': str(assets.STATIC / 'sandbox.js'),
        'catalog': cat,
        'valid_z1': valid_z1,
        'valid_p1': valid_p1,
        'hostile_hashes': hostile_hashes,
    })
    proc = subprocess.run([node, '-e', harness], input=payload, text=True, capture_output=True, timeout=20)
    assert proc.returncode == 0, proc.stderr
    res = json.loads(proc.stdout)
    assert res['valid_z1']['ok'] is True and res['valid_z1']['map']['name'] == 'Shared Glade'
    assert res['valid_p1']['ok'] is True and res['valid_p1']['map']['theme'] == 'woodland'
    for idx, r in enumerate(res['hostile']):
        assert r['ok'] is False and r.get('error'), (idx, hostile_hashes[idx][:40], r)

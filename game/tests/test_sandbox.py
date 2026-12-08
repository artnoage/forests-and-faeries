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
        'data-mode="campaigns"',
        'data-mode="practice"',
        'data-mode="sandbox"',
        'id="campaigns-step"',
        'id="sandbox-step"',
        'id="sandbox-result-actions"',
        'src="./sandbox.js?v=',
    ):
        assert marker in html, marker
    assert html.index('src="./story.js') < html.index('src="./sandbox.js')
    assert 'sandbox.js' in assets.PAGE_FILES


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

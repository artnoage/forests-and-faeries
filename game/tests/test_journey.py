"""Tests for The Green Road (game/journey.py) and its Flask API endpoints."""
from __future__ import annotations

import json

import pytest

from game import assets, catalogue, journey, sandbox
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


def test_road_data_invariants_and_isolation():
    road = journey.road_view()
    assert road['version'] == 1
    assert len(road['regions']) == 5
    assert len(road['shrines']) == 3
    assert len(road['places']) == 25
    assert len(road['heroes']) == 13
    assert {h['id'] for h in road['heroes']} == journey.JOURNEY_HERO_IDS

    # Every hero has L1..L5 sheets with HP and AC
    for hero in road['heroes']:
        assert [lv['level'] for lv in hero['levels']] == [1, 2, 3, 4, 5]

    # Every place uses only PUBLIC_THEMES and published figure-backed monsters
    public_themes = set(sandbox.PUBLIC_THEMES)
    model_keys = set(assets.MODEL_KEYS)
    all_monsters_used = set()
    for place in road['places']:
        assert place['theme'] in public_themes, (place['id'], place['theme'])
        for m in place['roster']:
            assert m['figure'] in model_keys, (place['id'], m)
            all_monsters_used.add(m['content'])
        for v in (place.get('variants') or {}).values():
            for m in v['roster']:
                assert m['figure'] in model_keys
                all_monsters_used.add(m['content'])
    assert len(all_monsters_used) >= 36

    # Chasm maps use real 'C' tiles and live in journey_data/maps/, never touching Practice maps
    for mid in ('sunken_weir', 'chasm_bridge', 'chasm_ledges'):
        rows, scene, _ = journey._load_map_file(mid)
        assert any('C' in r for r in rows), mid
        assert scene.get('chasm'), mid
        for cx, cy in scene['chasm']:
            assert rows[cy][cx] == 'C', (mid, cx, cy)

    # Journey maps and encounters must NOT appear in Practice catalogue
    practice_encounters = catalogue.load(include_private=True)
    for enc_id, _preset_id in practice_encounters:
        assert not enc_id.startswith('journey_'), enc_id
    for new_map in ('sunken_weir', 'barrow_steps', 'thornspire_crown', 'chasm_bridge', 'chasm_ledges'):
        assert not (catalogue.MAPS / f'{new_map}.json').exists()


def test_every_place_and_shrine_variant_builds_and_validates():
    variants = journey.list_all_fight_variants()
    assert len(variants) == 29  # 21 base + 4 shrine places x 2 variants
    sample_heroes = ['guy', 'elion', 'curogana', 'rogue']
    road = {p['id']: p for p in journey.road_view()['places']}
    for place_id, variant_id, shrines in variants:
        lvl = journey.build_journey_level(
            place=place_id,
            heroes=sample_heroes,
            level=road[place_id]['level'],
            shrines=shrines,
        )
        assert lvl.check() == []
        assert lvl.preset_id == variant_id
        assert lvl.theme in sandbox.PUBLIC_THEMES
        assert len(lvl.preset['party']) == 4


def test_journey_api_valid_flow_and_shrine_variants(ff_app):
    client = ff_app.test_client()
    road_resp = client.get('/api/journey/road')
    assert road_resp.status_code == 200
    road = road_resp.get_json()
    assert len(road['places']) == 25
    assert len(road['heroes']) == 13

    state = client.get('/api/state').get_json()

    # Start Part I fight with shrine choice 'beacon'
    resp = post(client, '/api/journey/play', state, {
        'place': 'n1_3',
        'heroes': ['guy', 'elion', 'rogue', 'druid'],
        'level': 1,
        'shrines': {'s1': 'beacon'},
        'monster_ai': 'tactical',
        'seed': 12345,
    })
    assert resp.status_code == 200, resp.get_json()
    st = resp.get_json()
    assert st['phase'] != 'setup'
    assert st['level']['encounter'] == 'journey_n1_3'
    assert st['level']['id'] == 'beacon'
    assert all(ch != 'd' for row in st['map']['tiles'] for ch in row)
    beacon_lvl = journey.build_journey_level(place='n1_3', heroes=['guy', 'elion', 'rogue', 'druid'],
                                             level=1, shrines={'s1': 'beacon'})
    embers_lvl = journey.build_journey_level(place='n1_3', heroes=['guy', 'elion', 'rogue', 'druid'],
                                             level=1, shrines={'s1': 'embers'})
    assert all('d' not in r for r in beacon_lvl.rows)
    assert any('d' in r for r in embers_lvl.rows)
    assert {u['base_id'] for u in st['units'] if u['team'] == 'heroes'} == {'guy', 'elion', 'rogue', 'druid'}
    assert all(u['level'] == 1 for u in st['units'] if u['team'] == 'heroes')

    # Start Final Boss at Level 5 with newly added L5 hero sheets and quick_start=False
    resp2 = post(client, '/api/journey/play', st, {
        'place': 'n5_4',
        'heroes': ['guy', 'curogana', 'ilyra', 'vesper'],
        'level': 5,
        'shrines': {'s1': 'embers', 's2': 'seal', 's3': 'kindle'},
        'monster_ai': 'tactical_preview',
        'quick_start': False,
        'seed': 99,
    })
    assert resp2.status_code == 200, resp2.get_json()
    st2 = resp2.get_json()
    assert st2['phase'] == 'setup'
    assert st2['level']['encounter'] == 'journey_n5_4'
    assert {u['id'] for u in st2['units'] if u['team'] == 'heroes'} == {
        'guy_l5', 'curogana_l5', 'ilyra_l5', 'vesper_l5'
    }

    # Verify Shrine III 'kindle' swaps specters -> skeletons on n4_4
    resp3 = post(client, '/api/journey/play', st2, {
        'place': 'n4_4',
        'heroes': ['elion', 'mara', 'sera', 'rowan'],
        'level': 4,
        'shrines': {'s3': 'kindle'},
        'seed': 7,
    })
    assert resp3.status_code == 200, resp3.get_json()
    st3 = resp3.get_json()
    monster_bases = {u['id'].rpartition('-')[0] for u in st3['units'] if u['team'] == 'monsters'}
    assert 'skeleton' in monster_bases
    assert 'specter' not in monster_bases


@pytest.mark.parametrize('payload', [
    # Missing required fields
    {},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper']},
    # Unexpected field
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'progress': {'cleared': ['n1_1']}},
    # Unknown place / shrine id passed as place / oversized place
    {'place': 'nonexistent', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1},
    {'place': 's1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1},
    {'place': '../vault', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1},
    {'place': 'x' * 200, 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1},
    # Wrong hero count (3 or 5) or non-list
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara'], 'level': 1},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper', 'rowan'], 'level': 1},
    {'place': 'n1_1', 'heroes': 'guy', 'level': 1},
    # Duplicate hero
    {'place': 'n1_1', 'heroes': ['guy', 'guy', 'mara', 'vesper'], 'level': 1},
    # Non-playable / monster / sheet-with-level hero ids
    {'place': 'n1_1', 'heroes': ['guy_l5', 'elion', 'mara', 'vesper'], 'level': 1},
    {'place': 'n1_1', 'heroes': ['orc_chief_l5', 'elion', 'mara', 'vesper'], 'level': 1},
    {'place': 'n1_1', 'heroes': ['ogre', 'elion', 'mara', 'vesper'], 'level': 1},
    {'place': 'n1_1', 'heroes': [123, 'elion', 'mara', 'vesper'], 'level': 1},
    # Wrong level for place / out of range / bool / string
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 5},
    {'place': 'n5_4', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 0},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 6},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': True},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': '1'},
    # Bad shrines: wrong type, unknown shrine, mismatched choice, oversized dict
    {'place': 'n1_3', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'shrines': ['beacon']},
    {'place': 'n1_3', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'shrines': {'s9': 'beacon'}},
    {'place': 'n1_3', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'shrines': {'s1': 'vent'}},
    {'place': 'n1_3', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'shrines': {'s1': 1}},
    {'place': 'n1_3', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1,
     'shrines': {'s1': 'beacon', 's2': 'vent', 's3': 'kindle', 's4': 'extra'}},
    # Bad monster_ai / monster_control / seed / quick_start
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'monster_ai': 'godmode'},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'monster_control': 'bot'},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'seed': -1},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'seed': True},
    {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1, 'quick_start': 'yes'},
])
def test_journey_api_refuses_hostile_inputs(ff_app, payload):
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    resp = post(client, '/api/journey/play', state, payload)
    assert resp.status_code == 400, (payload, resp.status_code, resp.get_json())


def test_journey_api_csrf_session_content_type_and_size_guards(ff_app):
    client = ff_app.test_client()
    valid = {'place': 'n1_1', 'heroes': ['guy', 'elion', 'mara', 'vesper'], 'level': 1}

    # No session cookie -> 410 expired
    no_cookie = client.post('/api/journey/play', data=json.dumps(valid), content_type='application/json')
    assert no_cookie.status_code == 410

    state = client.get('/api/state').get_json()

    # Bad CSRF -> 403
    bad_csrf = post(client, '/api/journey/play', state, valid, token='wrong')
    assert bad_csrf.status_code == 403

    # Wrong Content-Type -> 400
    bad_ct = client.post('/api/journey/play', data=json.dumps(valid), content_type='text/plain',
                         headers={'X-CSRF-Token': state['csrf_token']})
    assert bad_ct.status_code == 400

    # Oversized body (> 16 KiB) -> 413
    huge = client.post('/api/journey/play', data='{"place":"' + ('a' * 20000) + '"}',
                       content_type='application/json', headers={'X-CSRF-Token': state['csrf_token']})
    assert huge.status_code == 413


def test_journey_hero_levelup_texts_match_srd_sheets_and_assets_served(ff_app):
    road = journey.road_view()
    assert len(road['heroes']) == 13
    for hero in road['heroes']:
        assert hero['name'] and hero['class_label'] and hero['summary']
        prev_doc = None
        for lv_entry in hero['levels']:
            doc = sandbox._read_srd_doc(lv_entry['sheet_id'])
            assert lv_entry['max_hp'] == int(doc['max_hp'])
            assert lv_entry['ac'] == int(doc['ac'])
            assert lv_entry['speed'] == int(doc.get('speed', 30))
            if prev_doc is not None:
                delta_hp = int(doc['max_hp']) - int(prev_doc['max_hp'])
                assert f'+{delta_hp} HP' in lv_entry['gain'], (hero['id'], lv_entry)
                if int(doc['ac']) > int(prev_doc['ac']):
                    assert f'AC {int(doc["ac"])}' in lv_entry['gain'], (hero['id'], lv_entry)
            prev_doc = doc

    client = ff_app.test_client()
    jfiles = assets.journey_files()
    assert 'journey/layout.json' in jfiles
    assert 'journey/land1-ground.webp' in jfiles
    assert 'journey/land5-restored-fg.webp' in jfiles
    for rel in jfiles:
        resp = client.get('/' + rel)
        assert resp.status_code == 200, (rel, resp.status_code)
    assert client.get('/journey.js').status_code == 200
    assert client.get('/journey.css').status_code == 200
    assert client.get('/journey/nonexistent.webp').status_code == 404
    assert client.get('/journey/../app.js').status_code == 404
    # Index page stays lazy: does not load journey.js or journey.css upfront
    html = client.get('/').get_data(as_text=True)
    assert 'journey.js' not in html and 'journey.css' not in html

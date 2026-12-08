"""Tests for SRD monster stat blocks and difficulty-gated monster visibility."""
from __future__ import annotations

import json
import re
from pathlib import Path
import pytest

from game import catalogue
from game.arena import FFArena
from game.server import create_app
from game.statblock import SRD_DIR, apply_monster_visibility, build_stat_block, health_status_for, official_texts


def _post(client, path, state, body):
    return client.post(path, json=body, headers={'X-CSRF-Token': state['csrf_token']})


def test_every_srd_monster_builds_complete_stat_block_from_json():
    srd_files = sorted(SRD_DIR.glob('*.json'))
    tested = 0
    for path in srd_files:
        raw = json.loads(path.read_text(encoding='utf-8'))
        if raw.get('side') != 'monsters':
            continue
        unit = {
            'id': f"{raw['id']}-1",
            'name': raw['name'],
            'content': raw['id'],
            'team': 'monsters',
            'ac': raw['ac'],
            'hp': raw['max_hp'],
            'max_hp': raw['max_hp'],
        }
        sb = build_stat_block(unit)
        assert sb is not None, raw['id']
        assert sb['size_type']
        assert sb['ac'] == raw['ac']
        assert sb['max_hp'] == raw['max_hp']
        assert sb['speed']
        assert len(sb['abilities']) == 6
        for ab in sb['abilities']:
            assert ab['score'] == raw['abilities'][ab['key']]
        assert isinstance(sb['senses'], list) and sb['senses']
        tested += 1
    assert tested >= 35

    # Spot-check concrete SRD facts assembled from JSON (never hand-typed)
    skel = build_stat_block({'id': 'skeleton-1', 'name': 'Skeleton 1', 'content': 'skeleton', 'team': 'monsters', 'ac': 14, 'hp': 10, 'max_hp': 13})
    assert skel['size_type'] == 'Medium Undead'
    assert skel['vulnerabilities'] == ['bludgeoning']
    assert skel['immunities'] == ['poison']
    assert 'Exhaustion' in skel['condition_immunities']
    assert any('Darkvision 60 ft.' in s for s in skel['senses'])
    assert any(a['name'] == 'Shortsword' for a in skel['actions'])
    assert any(a['name'] == 'Shortbow' for a in skel['actions'])

    boss = build_stat_block({'id': 'goblin_boss-1', 'name': 'Goblin Boss 1', 'content': 'goblin_boss', 'team': 'monsters', 'ac': 17, 'hp': 21, 'max_hp': 21})
    assert any(b['name'] == 'Nimble Escape' for b in boss['bonus_actions'])
    assert any(r['name'] == 'Redirect Attack' for r in boss['reactions'])
    assert any('Stealth +6' in s for s in boss['skills'])

    wight = build_stat_block({'id': 'wight-1', 'name': 'Wight 1', 'content': 'wight', 'team': 'monsters', 'ac': 14, 'hp': 82, 'max_hp': 82})
    assert wight['resistances'] == ['necrotic']
    assert any(t['name'] == 'Sunlight Sensitivity' for t in wight['traits'])
    assert any(a['name'] == 'Multiattack' for a in wight['actions'])

    hag = build_stat_block({'id': 'green_hag-1', 'name': 'Green Hag 1', 'content': 'green_hag', 'team': 'monsters', 'ac': 17, 'hp': 82, 'max_hp': 82})
    assert any(a['name'] == 'Spellcasting' and 'Invisibility' in a['text'] for a in hag['actions'])


def test_official_texts_match_the_engine_numbers():
    """The wording comes from the SRD 5.2.1 PDF; its numbers must be the ones the engine plays with."""
    class_built = {'orc_fighter_l2', 'orc_barbarian_l3', 'orc_chief_l5', 'orrin_valecourt', 'otherworldly_steed'}
    monsters = {p.stem for p in SRD_DIR.glob('*.json') if json.loads(p.read_text(encoding='utf-8')).get('side') == 'monsters'}
    texts = official_texts()
    assert monsters - class_built <= set(texts)
    for mid, off in texts.items():
        raw = json.loads((SRD_DIR / f'{mid}.json').read_text(encoding='utf-8'))
        assert int(off['hp_formula'].split()[0]) == raw['max_hp'], mid
        # The engine moves a creature at its walking or flying speed, whichever is higher.
        assert max(int(n) for n in re.findall(r'(?:^|Fly )(\d+) ft\.', off['speed'])) == raw['speed'], mid
        assert f"Passive Perception {raw['passive_perception']}" in off['senses'], mid
        assert ('Darkvision' in off['senses']) == bool(raw.get('darkvision')), mid
        entries = [e for part in ('traits', 'actions', 'bonus_actions', 'reactions') for e in off.get(part, [])]
        assert entries and all(e['name'] and len(e['text']) > 15 and e['text'].endswith(('.', ')')) for e in entries), mid
        squeezed = re.sub(r'\s', '', ' '.join(e['text'] for e in entries))
        for atk in raw['attacks']:
            if atk.get('to_hit') is not None and atk['damage']:
                assert f"+{atk['to_hit']}," in squeezed and re.sub(r'\s', '', str(atk['damage'])) in squeezed, (mid, atk['name'])
    wight = build_stat_block({'id': 'wight-1', 'name': 'Wight 1', 'content': 'wight', 'team': 'monsters'})
    assert wight['skills'] == ['Perception +3', 'Stealth +4'] and wight['kind'] == 'Medium Undead, Neutral Evil'


def test_health_status_words_and_thresholds():
    assert health_status_for(20, 20, True)[0] == 'Unhurt'
    assert health_status_for(15, 20, True)[0] == 'Wounded'
    assert health_status_for(10, 20, True)[0] == 'Bloodied'
    assert health_status_for(6, 20, True)[0] == 'Bloodied'
    assert health_status_for(5, 20, True)[0] == 'Nearly down'
    assert health_status_for(1, 20, True)[0] == 'Nearly down'
    assert health_status_for(0, 20, False)[0] == 'Down'


@pytest.fixture
def ff_app(monkeypatch):
    monkeypatch.setenv('EMBER_UI', 'ff')
    monkeypatch.delenv('FF_PRIVATE_ENCOUNTERS', raising=False)
    app = create_app()
    app.config['TESTING'] = True
    return app


def test_medium_shows_stats_and_hard_hides_across_modes_and_switch(ff_app):
    client = ff_app.test_client()
    st = client.get('/api/state').get_json()

    # 1. Easy & Medium show full SRD stat block, AC, and HP on monsters
    for tier in ('native', 'tactical'):
        st = _post(client, '/api/new', st, {'encounter': 'crypt', 'preset': 'bone_patrol', 'seed': 11, 'monster_ai': tier}).get_json()
        assert st['monster_stats_visible'] is True
        st = _post(client, '/api/start', st, {'revision': st['revision']}).get_json()
        monsters = [u for u in st['units'] if u['team'] == 'monsters']
        assert monsters
        for m in monsters:
            assert m['stats_hidden'] is False
            assert isinstance(m['ac'], int)
            assert isinstance(m['hp'], int) and isinstance(m['max_hp'], int)
            assert isinstance(m['stat_block'], dict)
            assert len(m['stat_block']['abilities']) == 6

    # 2. Hard hides monster AC, HP, sheet, stat_block in units, roster, and timeline snapshots, while keeping heroes & combat log
    st = _post(client, '/api/new', st, {'encounter': 'crypt', 'preset': 'bone_patrol', 'seed': 11, 'monster_ai': 'tactical_preview'}).get_json()
    assert st['monster_stats_visible'] is False
    for m in [u for u in st['setup']['roster'] if u['team'] == 'monsters']:
        assert m['stats_hidden'] is True
        assert m['hp_status'] == 'Unhurt'
        for forbidden in ('hp', 'max_hp', 'ac', 'sheet', 'stat_block'):
            assert forbidden not in m

    st = _post(client, '/api/start', st, {'revision': st['revision']}).get_json()
    for _ in range(8):
        if st['phase'] == 'finished':
            break
        st = _post(client, '/api/advance', st, {'revision': st['revision'], 'autoplay': True}).get_json()

    assert st['monster_stats_visible'] is False
    for h in [u for u in st['units'] if u['team'] == 'heroes']:
        assert isinstance(h['hp'], int) and isinstance(h['max_hp'], int) and isinstance(h['ac'], int)
        assert isinstance(h.get('sheet'), dict)
    for m in [u for u in st['units'] if u['team'] == 'monsters']:
        assert m['stats_hidden'] is True
        assert m['hp_status'] in ('Unhurt', 'Wounded', 'Bloodied', 'Nearly down', 'Down')
        assert 0.0 <= m['hp_ratio'] <= 1.0
        for forbidden in ('hp', 'max_hp', 'ac', 'sheet', 'stat_block'):
            assert forbidden not in m
    for rec in st.get('timeline') or []:
        for snap_key in ('before', 'after'):
            for su in (rec.get(snap_key) or {}).get('units') or []:
                if su.get('team') == 'monsters':
                    assert su.get('stats_hidden') is True
                    for forbidden in ('hp', 'max_hp', 'ac', 'sheet', 'stat_block'):
                        assert forbidden not in su
    assert any(e.get('text') for e in st.get('log') or [])

    # 3. Switching difficulty during setup (Medium -> Hard -> Manual) immediately updates visibility with zero stale fields
    st = _post(client, '/api/new', st, {'encounter': 'crypt', 'preset': 'bone_patrol', 'seed': 12, 'monster_ai': 'tactical'}).get_json()
    assert st['monster_stats_visible'] is True
    assert any('stat_block' in u for u in st['setup']['roster'] if u['team'] == 'monsters')

    st = _post(client, '/api/setup', st, {
        'revision': st['revision'],
        'placements': st['setup']['suggested_placements'],
        'monster_control': 'ai',
        'monster_ai': 'tactical_preview',
    }).get_json()
    assert st['monster_stats_visible'] is False
    assert all('stat_block' not in u and 'ac' not in u and 'hp' not in u for u in st['setup']['roster'] if u['team'] == 'monsters')

    # Player-controlled monsters on Hard show full stats!
    st = _post(client, '/api/setup', st, {
        'revision': st['revision'],
        'placements': st['setup']['suggested_placements'],
        'monster_control': 'manual',
        'monster_ai': 'tactical_preview',
    }).get_json()
    assert st['monster_stats_visible'] is True
    assert all('stat_block' in u and 'ac' in u and 'hp' in u for u in st['setup']['roster'] if u['team'] == 'monsters')

    # 4. Green Road & Sandbox obey the same rule
    jr = _post(client, '/api/journey/play', st, {
        'place': 'n1_1',
        'heroes': ['guy', 'elion', 'mara', 'ilyra'],
        'level': 1,
        'monster_ai': 'tactical_preview',
        'seed': 5,
    }).get_json()
    assert jr['monster_stats_visible'] is False
    assert all(u['stats_hidden'] is True and 'ac' not in u for u in jr['units'] if u['team'] == 'monsters')

    sb_map = {
        'name': 'Stat Check',
        'theme': 'ossuary',
        'rows': [
            'HHHHHHHH',
            'H......H',
            'H......H',
            'H......H',
            'H......H',
            'HHHHHHHH',
        ],
        'heroes': [{'id': 'mara', 'x': 1, 'y': 2}],
        'monsters': [{'content': 'skeleton', 'x': 5, 'y': 2}],
    }
    sb_hard_resp = _post(client, '/api/sandbox/play', jr, {
        'map': sb_map, 'monster_control': 'ai', 'monster_ai': 'tactical_preview', 'seed': 3,
    })
    assert sb_hard_resp.status_code == 200, sb_hard_resp.get_json()
    sb_hard = sb_hard_resp.get_json()
    assert sb_hard['monster_stats_visible'] is False
    assert all(u['stats_hidden'] is True and 'stat_block' not in u for u in sb_hard['units'] if u['team'] == 'monsters')

    sb_manual_resp = _post(client, '/api/sandbox/play', sb_hard, {
        'map': sb_map, 'monster_control': 'manual', 'monster_ai': 'tactical_preview', 'seed': 3,
    })
    assert sb_manual_resp.status_code == 200, sb_manual_resp.get_json()
    sb_manual = sb_manual_resp.get_json()
    assert sb_manual['monster_stats_visible'] is True
    assert all('stat_block' in u and u['ac'] == 14 for u in sb_manual['units'] if u['team'] == 'monsters')


def test_session_replay_preserves_monster_visibility():
    lv = catalogue.load(include_private=False)[('crypt', 'bone_patrol')]
    for tier, expect_vis in (('tactical', True), ('tactical_preview', False)):
        g = FFArena(lv, seed=21, monster_ai=tier)
        g.configure(lv.suggested_placements(), 'ai', monster_ai=tier)
        g.start()
        g.advance(autoplay=True)
        rep = g.export_session_replay()
        g2 = FFArena.from_session_replay(lv, rep)
        wired = apply_monster_visibility(g2.wire(g2.state()), monster_ai=g2.monster_ai)
        assert wired['monster_stats_visible'] is expect_vis
        monsters = [u for u in wired['units'] if u['team'] == 'monsters']
        assert monsters
        for m in monsters:
            if expect_vis:
                assert m['stats_hidden'] is False and 'stat_block' in m
            else:
                assert m['stats_hidden'] is True and 'stat_block' not in m and 'ac' not in m

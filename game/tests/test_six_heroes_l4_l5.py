"""Integration tests for the 12 L4 and L5 sheets of Guy, Elion, Curogana, Mara, Ilyra, and Vesper."""
from __future__ import annotations

import pytest

import ember_rs
from game import catalogue, sandbox
from game.arena import FFArena

SIX_HEROES = ('guy', 'elion', 'curogana', 'mara', 'ilyra', 'vesper')
ALL_TWELVE = tuple(f'{h}_l{lvl}' for h in SIX_HEROES for lvl in (4, 5))


def test_content_pool_has_all_twelve_l4_l5_sheets():
    pool = ember_rs.ContentPool()
    for cid in ALL_TWELVE:
        assert cid in pool.heroes, cid
        sheet, base, level, name = pool.hero_sheet(cid)
        assert sheet == cid
        assert base == cid.rsplit('_l', 1)[0]
        assert level == int(cid[-1])
        assert name


def test_sandbox_catalog_exposes_all_five_levels_for_all_13_heroes():
    cat = sandbox.sandbox_catalog(include_private=False)
    by_id = {h['key']: h for h in cat['heroes']}
    assert len(by_id) == 13
    for h in by_id.values():
        levels = [opt['level'] for opt in h['levels']]
        assert levels == [1, 2, 3, 4, 5], (h['key'], levels)


@pytest.mark.parametrize('party', [
    ['guy_l4', 'elion_l4', 'curogana_l4', 'mara_l4'],
    ['guy_l5', 'elion_l5', 'curogana_l5', 'mara_l5'],
    ['ilyra_l4', 'vesper_l4', 'guy_l4', 'elion_l4'],
    ['ilyra_l5', 'vesper_l5', 'curogana_l5', 'mara_l5'],
])
def test_web_arena_starts_and_runs_with_l4_l5_parties(party):
    rows = [
        'HHHHHHHHHHHH',
        'H..........H',
        'H..........H',
        'H....HH....H',
        'H....HH....H',
        'H..........H',
        'H..........H',
        'HHHHHHHHHHHH',
    ]
    enc = {'id': 'test_l4_l5', 'name': 'Test', 'blurb': '', 'theme': 'ossuary', 'map': 'test', 'presets': []}
    preset = {
        'id': 'p1', 'name': 'P1', 'difficulty': 'Medium', 'blurb': '',
        'hero_level': int(party[0][-1]),
        'party': party,
        'roster': ['ogre', 'goblin_warrior'],
        'placements': {
            party[0]: [1, 2], party[1]: [1, 3], party[2]: [1, 4], party[3]: [1, 5],
            'ogre-1': [8, 2], 'goblin_warrior-1': [8, 5],
        },
    }
    lvl = catalogue.Level(enc, preset, rows, {'props': []}, 'Test')
    lvl.check()
    arena = FFArena(lvl, seed=42)
    arena.configure(lvl.suggested_placements(), 'ai', monster_ai='tactical')
    st = arena.start()
    assert st['phase'] != 'setup'
    assert {u['id'] for u in st['units'] if u['team'] == 'heroes'} == set(party)

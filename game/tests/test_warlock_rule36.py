"""Rule 36 Warlock (Fiend Patron, L1-L5) & Cassian Vance integration tests."""
from __future__ import annotations

from pathlib import Path

import pytest

from game import assets, builder, catalogue


def test_cassian_registered_in_catalogue_and_assets():
    heroes = {h['base_id']: h for h in catalogue.practice_heroes()}
    assert 'cassian' in heroes
    assert heroes['cassian']['class_label'] == 'Warlock'
    assert heroes['cassian']['name'] == 'Cassian Vance'
    opts = heroes['cassian'].get('level_options') or []
    assert [o['pick_id'] for o in opts] == [f'cassian_l{i}' for i in range(1, 6)]

    assert 'cassian' in assets.MODEL_KEYS
    glb = Path(__file__).resolve().parent.parent / 'static' / 'models' / 'cassian.glb'
    assert glb.is_file()
    assert 100_000 < glb.stat().st_size < 4_000_000


def _warlock_recipe(level: int, invocations: list[str] | None = None) -> dict:
    cantrips = ['eldritch_blast', 'poison_spray'] if level < 4 else ['eldritch_blast', 'poison_spray', 'prestidigitation']
    prepared_by_lvl = {
        1: ['hex', 'hellish_rebuke'],
        2: ['hex', 'hellish_rebuke', 'protection_from_evil_and_good'],
        3: ['hex', 'hellish_rebuke', 'protection_from_evil_and_good', 'misty_step'],
        4: ['hex', 'hellish_rebuke', 'protection_from_evil_and_good', 'misty_step', 'hold_person'],
        5: ['hex', 'hellish_rebuke', 'protection_from_evil_and_good', 'misty_step', 'hold_person', 'hypnotic_pattern'],
    }
    recipe = {
        'version': 1,
        'id': f'custom_warlock_l{level}',
        'name': f'Test Warlock L{level}',
        'model_key': 'cassian',
        'level': level,
        'class_id': 'warlock',
        'species': 'human',
        'size': 'medium',
        'background': 'acolyte',
        'bg_asi_mode': '2_1',
        'bg_asi': {'cha': 2, 'int': 1},
        'ability_method': 'point_buy',
        'base_abilities': {'str': 8, 'dex': 14, 'con': 14, 'int': 13, 'wis': 9, 'cha': 14},
        'class_skills': ['arcana', 'investigation'],
        'species_skill': 'perception',
        'versatile_feat': 'alert',
        'mi_cleric_cantrips': ['sacred_flame', 'spare_the_dying'],
        'mi_cleric_spell': 'healing_word',
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'equipped_armor': 'leather_armor',
        'equipped_weapons': ['dagger'],
        'class_cantrips': cantrips,
        'class_prepared': prepared_by_lvl[level],
    }
    if level >= 4:
        recipe['l4_asi_mode'] = '2'
        recipe['l4_asi'] = {'cha': 2}
    if invocations is not None:
        recipe['eldritch_invocations'] = invocations
    return recipe


def test_builder_warlock_l1_l3_l5_validates_in_rust():
    expected_slots = {1: [2, 1], 3: [2, 0, 2], 5: [3, 0, 0, 2]}
    for lvl in (1, 3, 5):
        res = builder.validate_and_derive(_warlock_recipe(lvl), validate_rust=True)
        doc = res['content_doc']
        assert doc['classes'] == {'warlock': lvl}
        sc = doc['spellcasting']
        assert sc['class'] == 'warlock'
        assert sc['slots'] == expected_slots[lvl]
        assert 'hellish_rebuke' in sc['reaction_spells']
        assert 'eldritch_blast' in sc['spells']
        assert 'hex' in sc['spells']
        if lvl >= 3:
            assert any(f['id'] == 'dark_ones_blessing' for f in doc['features'])
            assert 'burning_hands' in sc['spells']
            assert 'scorching_ray' in sc['spells']
        if lvl >= 5:
            assert doc['darkvision'] == 120
            assert 'fireball' in sc['spells']
            assert 'false_life' in sc['spells']
            assert any(fc['spell'] == 'false_life' and fc.get('at_will') for fc in sc['free_casts'])


def test_builder_warlock_armor_and_one_with_shadows_invocations():
    invs = ['eldritch_mind', 'agonizing_blast', 'repelling_blast', 'armor_of_shadows', 'one_with_shadows']
    recipe = _warlock_recipe(5, invocations=invs)
    recipe['equipped_armor'] = None
    res = builder.validate_and_derive(recipe, validate_rust=True)
    doc = res['content_doc']
    sc = doc['spellcasting']
    assert 'mage_armor' in sc['spells']
    assert 'invisibility' in sc['spells']
    assert any(fc['spell'] == 'mage_armor' and fc.get('at_will') for fc in sc['free_casts'])
    assert any(fc['spell'] == 'invisibility' and fc.get('at_will') for fc in sc['free_casts'])
    assert 'invisibility' in sc['self_only']

    # A prepared Invisibility can still be cast on an ally with a slot (SRD 5.2.1 p. 143).
    recipe['class_prepared'] = ['invisibility'] + recipe['class_prepared'][:-1]
    sc = builder.validate_and_derive(recipe, validate_rust=True)['content_doc']['spellcasting']
    assert 'invisibility' not in sc['self_only']


@pytest.mark.parametrize('level,invocations,message', [
    (1, ['agonizing_blast'], 'requires Warlock level 2'),
    (2, ['eldritch_mind', 'armor_of_shadows', 'one_with_shadows'], 'requires Warlock level 5'),
    (2, ['eldritch_mind', 'eldritch_mind', 'agonizing_blast'], 'must pick 3 distinct'),
    (2, ['eldritch_mind', 'agonizing_blast', 'repelling_blast', 'fiendish_vigor'], 'must pick 3 distinct'),
    (2, [], 'must pick 3 distinct'),
    (1, ['nonsense'], 'not an available'),
])
def test_builder_rejects_illegal_invocations(level, invocations, message):
    with pytest.raises(builder.BuilderError) as exc:
        builder.validate_and_derive(_warlock_recipe(level, invocations), validate_rust=False)
    assert any(e['field'] == 'eldritch_invocations' and message in e['message'] for e in exc.value.errors)


def test_builder_blast_invocations_need_eldritch_blast():
    """SRD 5.2.1 pp. 72, 74: Agonizing and Repelling Blast require a damaging cantrip."""
    recipe = _warlock_recipe(2, ['eldritch_mind', 'agonizing_blast', 'repelling_blast'])
    recipe['class_cantrips'] = ['prestidigitation', 'mage_hand']
    with pytest.raises(builder.BuilderError) as exc:
        builder.validate_and_derive(recipe, validate_rust=False)
    assert sum('requires the Eldritch Blast cantrip' in e['message'] for e in exc.value.errors) == 2
    del recipe['eldritch_invocations']
    doc = builder.validate_and_derive(recipe, validate_rust=False)['content_doc']
    ids = {f['id'] for f in doc['features']}
    assert {'eldritch_mind', 'fiendish_vigor', 'devils_sight'} <= ids and 'agonizing_blast' not in ids


def test_false_life_is_not_a_warlock_spell():
    """SRD 5.2.1 p. 129: False Life is a Sorcerer and Wizard spell."""
    recipe = _warlock_recipe(1)
    recipe['class_prepared'] = ['hex', 'false_life']
    with pytest.raises(builder.BuilderError):
        builder.validate_and_derive(recipe, validate_rust=False)


def test_builder_page_offers_the_invocation_picker():
    options = builder.builder_options()
    assert set(options['default_invocations']) == set(options['eldritch_invocations'])
    app = (Path(__file__).resolve().parent.parent / 'static' / 'app.js').read_text()
    assert 'data-toggle-list="eldritch_invocations"' in app

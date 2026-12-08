"""Rule 35 Monk (Warrior of the Open Hand, L1-L5) & Kahiko integration tests."""
from __future__ import annotations

import ember_rs
import pytest

from game import assets, builder, catalogue


def _kahiko_recipe(level: int) -> dict:
    recipe = {
        'name': 'Kahiko',
        'class_id': 'monk',
        'level': level,
        'species': 'human',
        'background': 'criminal',
        'model_key': 'kahiko',
        'ability_method': 'point_buy',
        'base_abilities': {'str': 10, 'dex': 14, 'con': 13, 'int': 8, 'wis': 15, 'cha': 12},
        'bg_asi_mode': '2_1',
        'bg_asi': {'dex': 2, 'con': 1},
        'class_skills': ['acrobatics', 'insight'],
        'species_skill': 'perception',
        'versatile_feat': 'skilled',
        'skilled_skills': ['athletics', 'religion', 'survival'],
        'class_equip_choice': 'B',
        'bg_equip_choice': 'B',
        'equipped_weapons': [],
    }
    if level >= 4:
        recipe['l4_asi_mode'] = '2'
        recipe['l4_asi'] = {'dex': 2}
    return recipe


@pytest.mark.parametrize('level,hp,ac,speed,init_bonus,unarmed_hit,unarmed_dmg,has_l5', [
    (1, 10, 15, 30, 5, 5, '1d6+3', False),
    (2, 17, 15, 40, 5, 5, '1d6+3', False),
    (3, 24, 15, 40, 5, 5, '1d6+3', False),
    (4, 31, 16, 40, 6, 6, '1d6+4', False),
    (5, 38, 16, 40, 7, 7, '1d8+4', True),
])
def test_builder_monk_l1_to_l5_validates_against_rust(
    level, hp, ac, speed, init_bonus, unarmed_hit, unarmed_dmg, has_l5,
):
    derived = builder.validate_and_derive(_kahiko_recipe(level), unit_id=f'monk_l{level}', validate_rust=True)
    doc = derived['custom_hero_input']['doc']
    assert doc['classes'] == {'monk': level}
    assert doc['max_hp'] == hp
    assert doc['ac'] == ac
    assert doc['speed'] == speed
    assert doc['initiative']['bonus'] == init_bonus
    unarmed = next(a for a in doc['attacks'] if a['name'] == 'unarmed_attack')
    assert unarmed['to_hit'] == unarmed_hit
    assert unarmed['damage'] == unarmed_dmg
    feats = {f['id'] for f in doc['features']}
    assert 'martial_arts' in feats
    assert 'unarmored_defense_monk' in feats
    assert ('monks_focus' in feats) == (level >= 2)
    assert ('deflect_attacks' in feats) == (level >= 3)
    assert ('open_hand_technique' in feats) == (level >= 3)
    assert ('slow_fall' in feats) == (level >= 4)
    assert ('extra_attack' in feats) == has_l5
    assert ('stunning_strike' in feats) == has_l5


def test_practice_catalogue_and_assets_include_kahiko_l1_to_l5():
    assert 'kahiko' in assets.MODEL_KEYS
    heroes = {h['base_id']: h for h in catalogue.practice_heroes()}
    assert 'kahiko' in heroes
    assert heroes['kahiko']['class_label'] == 'Monk'
    assert [opt['pick_id'] for opt in heroes['kahiko']['level_options']] == [
        'kahiko_l1', 'kahiko_l2', 'kahiko_l3', 'kahiko_l4', 'kahiko_l5',
    ]
    pool = ember_rs.ContentPool()
    for cid in ('kahiko_l1', 'kahiko_l2', 'kahiko', 'kahiko_l4', 'kahiko_l5'):
        assert cid in pool.heroes


def test_savage_attacker_is_not_on_the_unarmed_strike():
    """SRD 5.2.1 p. 87: Savage Attacker rolls a weapon's damage dice twice."""
    recipe = _kahiko_recipe(5)
    recipe.update(versatile_feat='savage_attacker', class_equip_choice='A', equipped_weapons=['dagger'])
    recipe.pop('skilled_skills')
    doc = builder.validate_and_derive(recipe, unit_id='monk_savage', validate_rust=True)['custom_hero_input']['doc']
    riders = {a['name']: a['riders'] for a in doc['attacks']}
    assert riders == {'dagger': ['savage_attacker'], 'unarmed_attack': []}


@pytest.mark.parametrize('level,weapons,melee,thrown', [
    (1, ['spear'], '1d8+3', '1d6+3'),
    (1, ['spear', 'dagger'], '1d6+3', '1d6+3'),
    (5, ['spear'], '1d8+4', '1d8+4'),
])
def test_monk_can_equip_the_spear_from_his_package(level, weapons, melee, thrown):
    """Versatile raises the melee die only (SRD 5.2.1 p. 90)."""
    recipe = _kahiko_recipe(level)
    recipe.update(class_equip_choice='A', equipped_weapons=weapons)
    doc = builder.validate_and_derive(recipe, unit_id='monk_spear', validate_rust=True)['custom_hero_input']['doc']
    spear = {a['thrown']: a for a in doc['attacks'] if a['name'] == 'spear'}
    assert (spear[False]['damage'], spear[True]['damage']) == (melee, thrown)
    assert 'versatile' not in spear[True]


def test_divine_smite_source_is_paladins_smite():
    recipe = _kahiko_recipe(2)
    recipe.update(class_id='paladin', class_prepared=['divine_smite', 'bless', 'heroism'])
    with pytest.raises(builder.BuilderError) as error:
        builder.validate_and_derive(recipe)
    assert 'Divine Smite is already always prepared by Paladin’s Smite' in str(error.value.errors)

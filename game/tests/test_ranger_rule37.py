"""Rule 37 Ranger (Hunter, L1-L5) & Rowan Ashwood integration tests."""
from __future__ import annotations

from pathlib import Path

import pytest

import ember_rs
from game import assets, builder, catalogue


def ranger_recipe(*, level: int = 3, fighting_style: str | None = None, hunters_prey: str | None = None,
                  class_cantrips: list[str] | None = None, class_prepared: list[str] | None = None,
                  expertise: list[str] | None = None, equipped_weapons: list[str] | None = None) -> dict:
    prep_by_level = {
        1: ['ensnaring_strike', 'fog_cloud'],
        2: ['ensnaring_strike', 'fog_cloud', 'entangle'],
        3: ['ensnaring_strike', 'fog_cloud', 'entangle', 'cure_wounds'],
        4: ['ensnaring_strike', 'fog_cloud', 'entangle', 'cure_wounds', 'longstrider'],
        5: ['ensnaring_strike', 'fog_cloud', 'entangle', 'cure_wounds', 'spike_growth', 'silence'],
    }
    rec: dict = {
        'version': 1,
        'id': f'test_ranger_l{level}',
        'name': 'Rowan Test',
        'model_key': 'rowan',
        'level': level,
        'class_id': 'ranger',
        'species': 'human',
        'size': 'medium',
        'background': 'soldier',
        'bg_asi_mode': '2_1',
        'bg_asi': {'dex': 2, 'con': 1},
        'ability_method': 'standard_array',
        'base_abilities': {'str': 10, 'dex': 15, 'con': 13, 'int': 8, 'wis': 14, 'cha': 12},
        'class_skills': ['nature', 'perception', 'survival'],
        'species_skill': 'stealth',
        'versatile_feat': 'alert',
        'weapon_masteries': ['longbow', 'scimitar'],
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'equipped_armor': 'studded_leather',
        'equipped_weapons': equipped_weapons if equipped_weapons is not None else ['longbow'],
        'class_cantrips': class_cantrips if class_cantrips is not None else [],
        'class_prepared': class_prepared if class_prepared is not None else prep_by_level[level],
    }
    if level >= 2:
        rec['fighting_style'] = fighting_style or 'archery'
        rec['expertise'] = expertise if expertise is not None else ['perception']
    if level >= 3:
        rec['hunters_prey'] = hunters_prey or 'colossus_slayer'
    if level >= 4:
        rec['l4_asi_mode'] = '2'
        rec['l4_asi'] = {'dex': 2}
    return rec


@pytest.mark.parametrize('level,expected_slots,expected_fe', [
    (1, [0, 2], 2),
    (2, [0, 2], 2),
    (3, [0, 3], 2),
    (4, [0, 3], 2),
    (5, [0, 4, 2], 3),
])
def test_ranger_builder_l1_to_l5_valid_and_loads_in_rust(level, expected_slots, expected_fe):
    res = builder.validate_and_derive(ranger_recipe(level=level), validate_rust=True)
    doc = res['content_doc']
    sc = doc['spellcasting']
    assert doc['classes'] == {'ranger': level}
    assert sc['class'] == 'ranger'
    assert sc['slots'] == expected_slots
    assert 'hunters_mark' in sc['spells']
    assert 'ensnaring_strike' in sc['reaction_spells']
    assert any(fc['spell'] == 'hunters_mark' and fc['pool'] == 'favored_enemy' and fc['uses'] == expected_fe
               for fc in sc['free_casts'])


def test_ranger_druidic_warrior_and_horde_breaker():
    rec = ranger_recipe(
        level=3,
        fighting_style='druidic_warrior',
        hunters_prey='horde_breaker',
        class_cantrips=['produce_flame', 'starry_wisp'],
        equipped_weapons=['scimitar', 'shortsword'],
    )
    res = builder.validate_and_derive(rec, validate_rust=True)
    doc = res['content_doc']
    feat_ids = {f['id'] for f in doc['features']}
    assert 'druidic_warrior' in feat_ids
    assert 'horde_breaker' in feat_ids
    assert 'produce_flame' in doc['spellcasting']['spells']
    assert 'starry_wisp' in doc['spellcasting']['spells']


def test_non_ranger_cannot_choose_hunters_prey():
    rec = {
        'version': 1,
        'id': 'bad_fighter',
        'name': 'Bad Fighter',
        'model_key': 'guy',
        'level': 3,
        'class_id': 'fighter',
        'species': 'human',
        'size': 'medium',
        'background': 'soldier',
        'bg_asi_mode': '2_1',
        'bg_asi': {'str': 2, 'con': 1},
        'ability_method': 'standard_array',
        'base_abilities': {'str': 15, 'dex': 13, 'con': 14, 'int': 8, 'wis': 10, 'cha': 12},
        'class_skills': ['acrobatics', 'perception'],
        'species_skill': 'stealth',
        'versatile_feat': 'alert',
        'fighting_style': 'defense',
        'hunters_prey': 'colossus_slayer',
        'weapon_masteries': ['greatsword', 'longsword', 'handaxe'],
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'equipped_armor': 'chain_mail',
        'equipped_weapons': ['greatsword'],
    }
    with pytest.raises(builder.BuilderError) as ei:
        builder.validate_and_derive(rec)
    assert any(e['field'] == 'hunters_prey' for e in ei.value.errors)


def test_practice_catalogue_includes_rowan_l1_to_l5_and_web_arena_starts():
    heroes = {h['base_id']: h for h in catalogue.practice_heroes()}
    assert 'rowan' in heroes
    assert heroes['rowan']['class_label'] == 'Ranger'
    assert heroes['rowan']['name'] == 'Rowan Ashwood'
    assert [opt['pick_id'] for opt in heroes['rowan']['level_options']] == [
        'rowan_l1', 'rowan_l2', 'rowan_l3', 'rowan_l4', 'rowan_l5'
    ]
    pool = ember_rs.ContentPool()
    for cid in ('rowan_l1', 'rowan_l2', 'rowan', 'rowan_l4', 'rowan_l5'):
        assert cid in pool.heroes
    assert 'rowan' in assets.MODEL_KEYS
    glb = Path(__file__).resolve().parent.parent / 'static' / 'models' / 'rowan.glb'
    assert glb.is_file() and glb.stat().st_size > 100_000


def test_ranger_can_prepare_magic_weapon_and_pass_without_trace():
    """Both are on the Ranger list (SRD 5.2.1 pp. 146, 151) and work in a fight."""
    res = builder.validate_and_derive(ranger_recipe(level=5, class_prepared=[
        'ensnaring_strike', 'fog_cloud', 'entangle', 'cure_wounds', 'magic_weapon', 'pass_without_trace']), validate_rust=True)
    assert {'magic_weapon', 'pass_without_trace'} <= set(res['content_doc']['spellcasting']['spells'])

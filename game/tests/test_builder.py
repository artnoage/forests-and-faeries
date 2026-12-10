"""SRD 5.2.1 Character Builder & Level-Up (Step 1) tests.

Tests server-side SRD validation, exact arithmetic, equipment/STR bounds,
spell-source edge cases, API/CSRF/Story isolation, dynamic Rust inspect,
and zero-leak intern-table stability over 200 distinct custom sessions.
"""
from __future__ import annotations

import copy
import json

import ember_rs
import pytest

from game import builder, catalogue
from game.arena import FFArena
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


def base_fighter(level=1, **overrides):
    r = {
        'name': 'Toren',
        'model_key': 'guy',
        'level': level,
        'class_id': 'fighter',
        'species': 'human',
        'size': 'medium',
        'background': 'soldier',
        'bg_asi_mode': '2_1',
        'bg_asi': {'str': 2, 'con': 1},
        'ability_method': 'standard_array',
        'base_abilities': {'str': 15, 'dex': 12, 'con': 13, 'int': 8, 'wis': 10, 'cha': 14},
        'class_skills': ['perception', 'survival'],
        'species_skill': 'insight',
        'versatile_feat': 'alert',
        'fighting_style': 'defense',
        'weapon_masteries': ['greatsword', 'longsword', 'halberd'],
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'purchases': [],
        'equipped_armor': 'chain_mail',
        'equipped_shield': False,
        'equipped_weapons': ['greatsword'],
    }
    r.update(overrides)
    return r


def base_barbarian(level=1, **overrides):
    r = {
        'name': 'Krag',
        'model_key': 'chruna',
        'level': level,
        'class_id': 'barbarian',
        'species': 'human',
        'size': 'medium',
        'background': 'soldier',
        'bg_asi_mode': '2_1',
        'bg_asi': {'str': 2, 'con': 1},
        'ability_method': 'standard_array',
        'base_abilities': {'str': 15, 'dex': 13, 'con': 14, 'int': 8, 'wis': 12, 'cha': 10},
        'class_skills': ['perception', 'survival'],
        'species_skill': 'insight',
        'versatile_feat': 'alert',
        'weapon_masteries': ['greataxe', 'halberd'],
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'purchases': [],
        'equipped_armor': None,
        'equipped_shield': False,
        'equipped_weapons': ['greataxe'],
    }
    if level >= 3:
        r['primal_knowledge_skill'] = 'nature'
    r.update(overrides)
    return r


def base_cleric(level=1, **overrides):
    prep_by_lv = {
        1: ['bless', 'cure_wounds', 'guiding_bolt', 'shield_of_faith'],
        2: ['bless', 'cure_wounds', 'guiding_bolt', 'shield_of_faith', 'command'],
        # Level 3 Life Domain auto-prepares aid, bless, cure_wounds, lesser_restoration
        3: ['guiding_bolt', 'shield_of_faith', 'command', 'sanctuary', 'spiritual_weapon', 'detect_magic'],
    }
    r = {
        'name': 'Sera',
        'model_key': 'elion',
        'level': level,
        'class_id': 'cleric',
        'species': 'human',
        'size': 'medium',
        'background': 'acolyte',
        'bg_asi_mode': '2_1',
        'bg_asi': {'wis': 2, 'cha': 1},
        'ability_method': 'standard_array',
        'base_abilities': {'str': 14, 'dex': 10, 'con': 13, 'int': 8, 'wis': 15, 'cha': 12},
        'class_skills': ['medicine', 'persuasion'],
        'species_skill': 'perception',
        'versatile_feat': 'alert',
        'divine_order': 'protector',
        'class_cantrips': ['sacred_flame', 'spare_the_dying', 'guidance'],
        'class_prepared': prep_by_lv[level],
        'mi_cleric_cantrips': ['thaumaturgy', 'resistance'],
        'mi_cleric_spell': 'healing_word',
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'purchases': [],
        'equipped_armor': 'chain_shirt',
        'equipped_shield': True,
        'equipped_weapons': ['mace'],
    }
    r.update(overrides)
    return r


def base_wizard(level=1, **overrides):
    sb_by_lv = {
        1: ['burning_hands', 'mage_armor', 'magic_missile', 'shield', 'thunderwave', 'detect_magic'],
        2: ['burning_hands', 'mage_armor', 'magic_missile', 'shield', 'thunderwave', 'detect_magic', 'ray_of_sickness', 'disguise_self'],
        3: ['burning_hands', 'mage_armor', 'magic_missile', 'shield', 'thunderwave', 'detect_magic', 'ray_of_sickness', 'disguise_self', 'scorching_ray', 'shatter', 'blur', 'invisibility'],
    }
    prep_by_lv = {
        1: ['mage_armor', 'magic_missile', 'shield', 'burning_hands'],
        2: ['mage_armor', 'magic_missile', 'shield', 'burning_hands', 'thunderwave'],
        3: ['mage_armor', 'magic_missile', 'shield', 'scorching_ray', 'shatter', 'invisibility'],
    }
    r = {
        'name': 'Mirel',
        'model_key': 'ilyra',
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
        'class_cantrips': ['firebolt', 'ray_of_frost', 'acid_splash'],
        'wizard_spellbook': sb_by_lv[level],
        'class_prepared': prep_by_lv[level],
        'mi_wizard_cantrips': ['mage_hand', 'minor_illusion'],
        'mi_wizard_spell': 'protection_from_evil_and_good',
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'purchases': [],
        'equipped_armor': None,
        'equipped_shield': False,
        'equipped_weapons': ['quarterstaff', 'dagger'],
    }
    if level >= 2:
        r['scholar_skill'] = 'arcana'
    if level >= 3:
        r['evocation_savant'] = ['scorching_ray', 'shatter']
    r.update(overrides)
    return r


def base_sorcerer(level=1, **overrides):
    prep_by_lv = {
        1: ['burning_hands', 'shield'],
        2: ['burning_hands', 'shield', 'mage_armor', 'thunderwave'],
        # Level 3 Draconic auto-prepares alter_self, chromatic_orb, command, dragons_breath
        3: ['burning_hands', 'shield', 'mage_armor', 'thunderwave', 'scorching_ray', 'see_invisibility'],
    }
    r = {
        'name': 'Zara',
        'model_key': 'curogana',
        'level': level,
        'class_id': 'sorcerer',
        'species': 'elf',
        'lineage': 'high_elf',
        'size': 'medium',
        'background': 'sage',
        'bg_asi_mode': '2_1',
        'bg_asi': {'con': 2, 'wis': 1},
        'ability_method': 'point_buy',
        'base_abilities': {'str': 8, 'dex': 14, 'con': 12, 'int': 10, 'wis': 13, 'cha': 15},
        'class_skills': ['deception', 'persuasion'],
        'species_skill': 'perception',
        'high_elf_cantrip': 'prestidigitation',
        'class_cantrips': ['sorcerous_burst', 'firebolt', 'ray_of_frost', 'acid_splash'],
        'class_prepared': prep_by_lv[level],
        'mi_wizard_cantrips': ['mage_hand', 'minor_illusion'],
        'mi_wizard_spell': 'magic_missile',
        'class_equip_choice': 'A',
        'bg_equip_choice': 'B',
        'purchases': [{'id': 'diamond_50gp', 'qty': 1}],
        'equipped_armor': None,
        'equipped_shield': False,
        'equipped_weapons': ['dagger'],
    }
    if level >= 2:
        r['metamagic'] = ['empowered_spell', 'heightened_spell']
    r.update(overrides)
    return r


def base_bard(level=1, **overrides):
    prep_by_lv = {
        1: ['faerie_fire', 'healing_word', 'thunderwave', 'command'],
        2: ['faerie_fire', 'healing_word', 'thunderwave', 'command', 'cure_wounds'],
        3: ['faerie_fire', 'healing_word', 'thunderwave', 'command', 'shatter', 'invisibility'],
    }
    r = {
        'name': 'Lyra',
        'model_key': 'vesper',
        'level': level,
        'class_id': 'bard',
        'species': 'tiefling',
        'lineage': 'abyssal',
        'size': 'medium',
        'background': 'acolyte',
        'bg_asi_mode': '2_1',
        'bg_asi': {'cha': 2, 'wis': 1},
        'ability_method': 'standard_array',
        'base_abilities': {'str': 8, 'dex': 14, 'con': 12, 'int': 13, 'wis': 10, 'cha': 15},
        'class_skills': ['arcana', 'persuasion', 'stealth'],
        'class_cantrips': ['vicious_mockery', 'starry_wisp'],
        'class_prepared': prep_by_lv[level],
        'mi_cleric_cantrips': ['guidance', 'spare_the_dying'],
        'mi_cleric_spell': 'bless',
        'class_equip_choice': 'A',
        'bg_equip_choice': 'A',
        'purchases': [],
        'equipped_armor': 'leather_armor',
        'equipped_shield': False,
        'equipped_weapons': ['dagger'],
    }
    if level >= 2:
        r['expertise'] = ['arcana', 'persuasion']
    if level >= 3:
        r['lore_skills'] = ['history', 'nature', 'performance']
    r.update(overrides)
    return r


# ---------------------------------------------------------------------------
# 1. All 6 classes L1 -> L2 -> L3 + exact Codex arithmetic
# ---------------------------------------------------------------------------

@pytest.mark.parametrize('factory', [
    base_fighter, base_barbarian, base_cleric, base_wizard, base_sorcerer, base_bard,
])
@pytest.mark.parametrize('level', [1, 2, 3])
def test_all_six_classes_validate_through_rust(factory, level):
    res = builder.validate_and_derive(factory(level=level), unit_id=f'custom_{level}')
    doc = res['content_doc']
    assert doc['schema'] == 1
    assert doc['pc'] is True
    assert doc['classes'][factory.__name__.removeprefix('base_')] == level
    assert res['summary']['max_hp'] == doc['max_hp']
    assert res['summary']['ac'] == doc['ac']


def test_codex_fighter_and_draconic_sorcerer_hp_progression():
    # Fighter CON 14 (+2): L1=12, L2=20, L3=28; also tests Soldier +1/+1/+1 mode
    f_hps = []
    for lv in (1, 2, 3):
        res = builder.validate_and_derive(base_fighter(
            level=lv,
            bg_asi_mode='1_1_1',
            bg_asi={'str': 1, 'dex': 1, 'con': 1},
            base_abilities={'str': 15, 'dex': 12, 'con': 13, 'int': 8, 'wis': 10, 'cha': 14},
        ))
        assert res['summary']['abilities']['str'] == 16
        assert res['summary']['abilities']['dex'] == 13
        assert res['summary']['abilities']['con'] == 14
        f_hps.append(res['summary']['max_hp'])
    assert f_hps == [12, 20, 28]

    # Draconic Sorcerer CON 14 (+2): L1=8, L2=14, L3=23 (+3 Draconic Resilience)
    s_hps = []
    for lv in (1, 2, 3):
        res = builder.validate_and_derive(base_sorcerer(level=lv))
        assert res['summary']['abilities']['con'] == 14
        s_hps.append(res['summary']['max_hp'])
    assert s_hps == [8, 14, 23]
    # L3 Draconic Resilience unarmored AC = 10 + DEX(+2) + CHA(+2) = 14
    s3 = builder.validate_and_derive(base_sorcerer(level=3))
    assert s3['summary']['ac'] == 14


# ---------------------------------------------------------------------------
# 2. STR boundaries (12/13/14/15), starting equipment packages, CP math, TWF
# ---------------------------------------------------------------------------

def test_str_bounds_heavy_weapon_and_heavy_armor():
    # STR 12 Fighter owning Package A (Chain Mail + Greatsword + 8 Javelins):
    # cannot equip Chain Mail (STR 13) or Greatsword (STR 13), but STILL OWNS them
    str12_base = {'str': 10, 'dex': 14, 'con': 15, 'int': 8, 'wis': 12, 'cha': 13}
    with pytest.raises(builder.BuilderError) as e_arm:
        builder.validate_and_derive(base_fighter(
            base_abilities=str12_base,
            bg_asi={'str': 2, 'con': 1},
            equipped_armor='chain_mail',
            equipped_weapons=['javelin'],
        ))
    assert any(x['field'] == 'equipped_armor' and '13' in x['message'] for x in e_arm.value.errors)

    with pytest.raises(builder.BuilderError) as e_wep:
        builder.validate_and_derive(base_fighter(
            base_abilities=str12_base,
            bg_asi={'str': 2, 'con': 1},
            equipped_armor=None,
            equipped_weapons=['greatsword'],
        ))
    assert any(x['field'] == 'equipped_weapons' and '13' in x['message'] for x in e_wep.value.errors)

    # Owning Package A at STR 12 and equipping only Javelin succeeds, and keeps Chain Mail/Greatsword/Flail in pack
    ok12 = builder.validate_and_derive(base_fighter(
        base_abilities=str12_base,
        bg_asi={'str': 2, 'con': 1},
        equipped_armor=None,
        equipped_weapons=['javelin'],
    ))
    assert ok12['summary']['owned_counts']['greatsword'] == 1
    assert ok12['summary']['owned_counts']['chain_mail'] == 1
    assert ok12['summary']['owned_counts']['flail'] == 1
    assert ok12['content_doc']['loadout']['spares'] == {'javelin': 7}

    # STR 13 allows both Chain Mail and Greatsword
    ok13 = builder.validate_and_derive(base_fighter(
        base_abilities={'str': 12, 'dex': 14, 'con': 15, 'int': 8, 'wis': 10, 'cha': 13},
        bg_asi={'str': 1, 'con': 2},
        equipped_armor='chain_mail',
        equipped_weapons=['greatsword'],
    ))
    assert ok13['summary']['abilities']['str'] == 13
    assert ok13['summary']['ac'] == 17  # 16 + Defense +1

    # Splint Armor (200 GP): affordable with Fighter C (155 GP) + Soldier B (50 GP) = 205 GP
    # Blocked at STR 14, allowed at STR 15 (pair with Quarterstaff, 2 SP)
    splint_recipe = base_fighter(
        class_equip_choice='C',
        bg_equip_choice='B',
        purchases=[{'id': 'splint', 'qty': 1}, {'id': 'quarterstaff', 'qty': 1}],
        equipped_armor='splint',
        equipped_weapons=['quarterstaff'],
        base_abilities={'str': 13, 'dex': 12, 'con': 15, 'int': 8, 'wis': 10, 'cha': 14},
        bg_asi={'str': 1, 'con': 2},
    )
    with pytest.raises(builder.BuilderError) as e_sp:
        builder.validate_and_derive(splint_recipe)
    assert any(x['field'] == 'equipped_armor' and '15' in x['message'] for x in e_sp.value.errors)

    splint_recipe['bg_asi'] = {'str': 2, 'con': 1}
    ok15 = builder.validate_and_derive(splint_recipe)
    assert ok15['summary']['abilities']['str'] == 15
    assert ok15['summary']['ac'] == 18  # 17 + Defense +1
    assert ok15['summary']['remaining_cp'] == 480  # 205 GP - 200 GP 2 SP = 4 GP 8 SP


def test_equipment_packs_cp_math_and_twf_cap():
    # Rule 28: Fighter Package B owns Longbow + Scimitar + Shortsword + Studded Leather;
    # both dual Light weapons (Two-Weapon Fighting / Nick) and Longbow are now equippable!
    twf_res = builder.validate_and_derive(base_fighter(
        class_equip_choice='B',
        equipped_armor='studded_leather',
        equipped_weapons=['scimitar', 'shortsword'],
    ))
    assert any(a['name'] == 'scimitar' for a in twf_res['content_doc']['attacks'])
    assert any(a['name'] == 'shortsword' for a in twf_res['content_doc']['attacks'])
    bow_res = builder.validate_and_derive(base_fighter(
        class_equip_choice='B',
        base_abilities={'str': 14, 'dex': 15, 'con': 13, 'int': 8, 'wis': 10, 'cha': 12},
        equipped_armor='studded_leather',
        equipped_weapons=['longbow'],
    ))
    assert any(a['name'] == 'longbow' and a['type'] == 'ranged_attack' for a in bow_res['content_doc']['attacks'])
    # Sheet-only item (Flail) still cannot be equipped
    with pytest.raises(builder.BuilderError):
        builder.validate_and_derive(base_fighter(
            class_equip_choice='A',
            equipped_armor='chain_mail',
            equipped_weapons=['flail'],
        ))
    # Exact CP math: Fighter A (4 GP) + Soldier A (14 GP) = 18 GP = 1800 CP;
    # Buy Greatclub (2 SP = 20 CP) + 3 Javelins (15 SP = 150 CP) => 1630 CP = 16 GP, 3 SP
    res = builder.validate_and_derive(base_fighter(
        purchases=[{'id': 'greatclub', 'qty': 1}, {'id': 'javelin', 'qty': 3}],
    ))
    assert res['summary']['remaining_cp'] == 1630
    assert res['summary']['coins_label'] == '16 GP, 3 SP'
    assert res['summary']['owned_counts']['shortbow'] == 1

    # Overspending fails cleanly
    with pytest.raises(builder.BuilderError) as e_over:
        builder.validate_and_derive(base_fighter(
            purchases=[{'id': 'greatsword', 'qty': 1}],  # 50 GP > 18 GP
        ))
    assert any(x['field'] == 'purchases' for x in e_over.value.errors)


# ---------------------------------------------------------------------------
# 3. Codex 11:03 Recheck Edge Cases (#1 Bard L2/MI swap, #2 Barbarian L3, #3 Chromatic Orb)
# ---------------------------------------------------------------------------

def test_codex_recheck1_bard_l1_to_l2_and_cleric_6_cantrips():
    # Human Acolyte Bard with MI(Cleric) healing_word at L1 -> L2:
    # (a) Advance to L2 keeping MI healing_word using Bard L1 inert spells
    b1 = base_bard(
        level=1,
        species='human',
        lineage=None,
        species_skill='insight',  # wait: acolyte grants insight+religion, pick acrobatics
        versatile_feat='alert',
        mi_cleric_spell='healing_word',
        class_prepared=['faerie_fire', 'thunderwave', 'command', 'cure_wounds'],
    )
    b1['species_skill'] = 'acrobatics'
    assert builder.validate_and_derive(b1)['summary']['level'] == 1

    b2_inert = copy.deepcopy(b1)
    b2_inert['level'] = 2
    b2_inert['expertise'] = ['arcana', 'persuasion']
    b2_inert['class_prepared'] = ['faerie_fire', 'thunderwave', 'command', 'cure_wounds', 'detect_magic']
    res_b2 = builder.validate_and_derive(b2_inert)
    assert 'detect_magic' in res_b2['content_doc']['spellcasting']['inert_spells']

    # (b) Or advance to L2 via MI Spell Change (healing_word -> bless) and prepare healing_word as Bard
    b2_swap = copy.deepcopy(b1)
    b2_swap['level'] = 2
    b2_swap['expertise'] = ['arcana', 'persuasion']
    b2_swap['mi_cleric_spell'] = 'bless'
    b2_swap['class_prepared'] = ['faerie_fire', 'thunderwave', 'command', 'cure_wounds', 'healing_word']
    res_swap = builder.validate_and_derive(b2_swap)
    assert 'bless' in [fc['spell'] for fc in res_swap['content_doc']['spellcasting']['free_casts']]

    # (c) Acolyte Thaumaturge Cleric needs 4 class cantrips + 2 MI(Cleric) cantrips = 6 distinct Cleric cantrips
    c_thau = base_cleric(
        level=1,
        divine_order='thaumaturge',
        class_cantrips=['sacred_flame', 'spare_the_dying', 'guidance', 'mending'],
        mi_cleric_cantrips=['thaumaturgy', 'resistance'],
    )
    res_thau = builder.validate_and_derive(c_thau)
    assert len(res_thau['summary']['spellcasting']['all_sheet_spells']) >= 6

    # (d) Cleric L3 Life Domain collision with MI(Cleric) cure_wounds rejected with swap hint
    with pytest.raises(builder.BuilderError) as e_col:
        builder.validate_and_derive(base_cleric(level=3, mi_cleric_spell='cure_wounds'))
    assert any('Spell Change' in x['message'] for x in e_col.value.errors)


def test_codex_recheck2_barbarian_l3_primal_knowledge_reservation():
    # Soldier grants athletics + intimidation (2 Barbarian skills).
    # Class picks 2 more: perception + survival (4 of 6).
    # Human Skillful + Skilled picking the remaining 2 (animal_handling + nature) leaves 0 for L3!
    exhausted = base_barbarian(
        level=1,
        versatile_feat='skilled',
        species_skill='animal_handling',
        skilled_skills=['nature', 'acrobatics', 'stealth'],
    )
    with pytest.raises(builder.BuilderError) as e_res:
        builder.validate_and_derive(exhausted)
    assert any('Primal Knowledge' in x['message'] for x in e_res.value.errors)

    # Leaving 'nature' unproficient succeeds at L1 and unlocks Primal Knowledge at L3
    reserved = base_barbarian(
        level=1,
        versatile_feat='skilled',
        species_skill='animal_handling',
        skilled_skills=['insight', 'acrobatics', 'stealth'],
    )
    assert builder.validate_and_derive(reserved)['summary']['level'] == 1
    reserved['level'] = 3
    reserved['primal_knowledge_skill'] = 'nature'
    res3 = builder.validate_and_derive(reserved)
    assert 'nature' in res3['summary']['proficient_skills']


def test_codex_recheck3_chromatic_orb_diamond_50gp_gate():
    # Draconic Sorcerer L3: Package A (28 GP) + Acolyte A (8 GP) = 36 GP -> cannot buy 50 GP diamond
    no_diamond = base_sorcerer(
        level=3,
        background='acolyte',
        bg_asi={'cha': 2, 'con': 0} if False else {'cha': 2, 'wis': 1},
        base_abilities={'str': 8, 'dex': 14, 'con': 14, 'int': 10, 'wis': 12, 'cha': 13},
        bg_equip_choice='A',
        purchases=[],
        mi_cleric_cantrips=['guidance', 'thaumaturgy'],
        mi_cleric_spell='bless',
        mi_wizard_cantrips=None,
        mi_wizard_spell=None,
    )
    no_diamond.pop('mi_wizard_cantrips')
    no_diamond.pop('mi_wizard_spell')
    res_no = builder.validate_and_derive(no_diamond)
    sc_no = res_no['content_doc']['spellcasting']
    assert 'chromatic_orb' in sc_no['inert_spells']
    assert 'chromatic_orb' not in sc_no['spells']
    assert 'chromatic_orb' in res_no['custom_hero_input']['inert_spell_reasons']
    assert any('50 GP Diamond' in w for w in res_no['warnings'])

    # Package A (28 GP) + Sage B (50 GP) = 78 GP -> buys diamond_50gp -> Chromatic Orb IS active!
    with_diamond = base_sorcerer(level=3)
    res_yes = builder.validate_and_derive(with_diamond)
    sc_yes = res_yes['content_doc']['spellcasting']
    assert 'chromatic_orb' in sc_yes['spells']
    assert 'chromatic_orb' not in sc_yes['inert_spells']

    # MI(Wizard) Chromatic Orb without diamond: omitted from free_casts & placed in inert_spells
    wiz_mi_orb = base_wizard(
        level=1,
        mi_wizard_spell='chromatic_orb',
    )
    res_mi = builder.validate_and_derive(wiz_mi_orb)
    sc_mi = res_mi['content_doc']['spellcasting']
    assert 'chromatic_orb' in sc_mi['inert_spells']
    assert 'chromatic_orb' not in [fc['spell'] for fc in sc_mi['free_casts']]


# ---------------------------------------------------------------------------
# 4. Spell sources, Point Buy bounds, non-caster restrictions
# ---------------------------------------------------------------------------

def test_spell_sources_point_buy_and_caster_guards():
    # Human Sage + Versatile MI(Cleric) cannot duplicate protection_from_evil_and_good
    dup_fc = base_wizard(
        level=1,
        versatile_feat='magic_initiate_cleric',
        mi_cleric_cantrips=['guidance', 'spare_the_dying'],
        mi_cleric_spell='protection_from_evil_and_good',
        mi_wizard_spell='protection_from_evil_and_good',
    )
    with pytest.raises(builder.BuilderError):
        builder.validate_and_derive(dup_fc)

    # Distinct free casts succeed
    dup_fc['mi_cleric_spell'] = 'bless'
    ok_fc = builder.validate_and_derive(dup_fc)
    assert len(ok_fc['content_doc']['spellcasting']['free_casts']) == 2

    # Sorcerer + MI(Wizard): class/Draconic spells carry sorcerer_spell=True, MI spells do NOT
    s3 = builder.validate_and_derive(base_sorcerer(level=3))
    by_id = {x['id']: x for x in s3['content_doc']['spellcasting']['spell_info']}
    assert by_id['burning_hands'].get('sorcerer_spell') is True
    assert by_id['chromatic_orb'].get('sorcerer_spell') is True
    assert by_id['magic_missile'].get('sorcerer_spell') is None

    # SRD: INT, WIS or CHA may be chosen for Magic Initiate, so a lower class ability is legal (with a note)
    cross_bad = base_wizard(
        level=1,
        versatile_feat='magic_initiate_cleric',
        base_abilities={'str': 8, 'dex': 13, 'con': 14, 'int': 10, 'wis': 15, 'cha': 12},
        bg_asi={'int': 2, 'wis': 1},
        mi_cleric_cantrips=['guidance', 'spare_the_dying'],
        mi_cleric_spell='guiding_bolt',
    )
    cross = builder.validate_and_derive(cross_bad)
    assert any('Guiding Bolt uses your class ability (INT +1)' in w for w in cross['warnings'])

    # Names: every alphabet, no control or markup characters
    for good in ('Jürgen', 'Βάιος', 'Ó Súilleabháin', 'Наташа 2', 'D’Artagnan'):
        assert builder.validate_and_derive(base_fighter(name=good))['summary']['name'] == good
    for bad in ('', '   ', '<b>', 'a\u202eb', 'x' * 33, 'tab\tname'):
        with pytest.raises(builder.BuilderError):
            builder.validate_and_derive(base_fighter(name=bad))

    # Point Buy: < 27 accepted with warning, > 27 rejected, < 8 / > 15 rejected
    pb_under = builder.validate_and_derive(base_fighter(
        ability_method='point_buy',
        base_abilities={'str': 14, 'dex': 12, 'con': 13, 'int': 8, 'wis': 10, 'cha': 8},
    ))
    assert any('unspent' in w for w in pb_under['warnings'])

    with pytest.raises(builder.BuilderError):
        builder.validate_and_derive(base_fighter(
            ability_method='point_buy',
            base_abilities={'str': 15, 'dex': 15, 'con': 15, 'int': 10, 'wis': 8, 'cha': 8},
        ))
    with pytest.raises(builder.BuilderError):
        builder.validate_and_derive(base_fighter(
            ability_method='point_buy',
            base_abilities={'str': 16, 'dex': 10, 'con': 10, 'int': 8, 'wis': 8, 'cha': 8},
        ))

    # Non-caster rejects Elf / Tiefling / Acolyte / Sage / Magic Initiate
    for patch in [
        {'species': 'elf', 'lineage': 'high_elf'},
        {'species': 'tiefling', 'lineage': 'abyssal'},
        {'background': 'acolyte', 'bg_asi': {'wis': 2, 'cha': 1}},
        {'versatile_feat': 'magic_initiate_wizard'},
    ]:
        with pytest.raises(builder.BuilderError):
            builder.validate_and_derive(base_fighter(**patch))


# ---------------------------------------------------------------------------
# 5. API endpoints, Story-mode isolation, dynamic Bard inspect, 200-session leak test
# ---------------------------------------------------------------------------

def test_api_builder_options_preview_security_and_story_rejection(ff_app):
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()

    opts = client.get('/api/builder/options')
    assert opts.status_code == 200
    odata = opts.get_json()
    assert set(odata['classes']) == {'fighter', 'barbarian', 'rogue', 'cleric', 'wizard', 'sorcerer', 'bard', 'druid', 'paladin', 'monk', 'warlock', 'ranger'}

    # Preview requires CSRF
    no_csrf = post(client, '/api/builder/preview', state, {'recipe': base_bard(level=3)}, token='bad')
    assert no_csrf.status_code == 403

    # Valid preview returns derived summary
    prev = post(client, '/api/builder/preview', state, {'recipe': base_bard(level=2)})
    assert prev.status_code == 200, prev.get_json()
    pdata = prev.get_json()
    assert pdata['summary']['name'] == 'Lyra'
    assert pdata['summary']['next_level_preview']['next_level'] == 3

    # Tampered/injected fields or XSS names return 400
    tampered = base_fighter(level=1)
    tampered['ac'] = 99
    assert post(client, '/api/builder/preview', state, {'recipe': tampered}).status_code == 400
    assert post(client, '/api/builder/preview', state, {'recipe': base_fighter(name='<script>alert(1)</script>')}).status_code == 400
    assert post(client, '/api/builder/preview', state, {'recipe': base_fighter(name='A' * 33)}).status_code == 400

    # Launch Practice encounter with custom non-Vesper Bard (CHA 15 -> +2 -> 2 BI uses) + Guy
    custom_bard = base_bard(
        level=3,
        name='Tamsin',
        model_key='guy',
        bg_asi={'wis': 2, 'int': 1},
        base_abilities={'str': 8, 'dex': 14, 'con': 12, 'int': 13, 'wis': 10, 'cha': 15},
        expertise=['arcana', 'persuasion'],
        lore_skills=['history', 'nature', 'performance'],
    )
    new_resp = post(client, '/api/new', state, {
        'encounter': 'crypt',
        'preset': 'bone_patrol',
        'party': ['custom:0', 'guy'],
        'custom_heroes': [custom_bard],
    })
    assert new_resp.status_code == 200, new_resp.get_json()
    setup = new_resp.get_json()
    # Custom Bard stays tied to the Bard 3D miniature ('vesper') even if another model_key is sent.
    tamsin = next(u for u in setup['units'] if u['id'] == 'custom_1')
    assert tamsin['name'] == 'Tamsin'
    assert tamsin['base_id'] == 'vesper'
    sheet_text = json.dumps(tamsin['sheet'])
    assert '2 uses' in sheet_text
    assert 'Arcana' in sheet_text and 'Persuasion' in sheet_text
    assert 'History' in sheet_text and 'Nature' in sheet_text and 'Performance' in sheet_text
    assert 'Vesper' not in sheet_text

    # Setup & start real combat with the custom hero
    placed = post(client, '/api/setup', setup, {
        'revision': setup['revision'],
        'placements': setup['setup']['suggested_placements'],
        'monster_control': 'ai',
    })
    assert placed.status_code == 200, placed.get_json()
    pdata2 = placed.get_json()
    started = post(client, '/api/start', pdata2, {'revision': pdata2['revision']})
    assert started.status_code == 200, started.get_json()
    assert started.get_json()['phase'] != 'setup'

    # Story presets MUST reject custom_heroes with 400
    levels = catalogue.load(include_private=False)
    story_levels = [lv for lv in levels.values() if lv.preset.get('story')]
    assert story_levels, 'Expected Story presets in catalogue'
    for slv in story_levels:
        bad = post(client, '/api/new', state, {
            'encounter': slv.encounter_id,
            'preset': slv.preset_id,
            'party': ['custom:0'],
            'custom_heroes': [custom_bard],
        })
        assert bad.status_code == 400, (slv.encounter_id, slv.preset_id, bad.get_json())


def test_200_distinct_custom_hero_sessions_zero_intern_leak():
    levels = catalogue.load(include_private=False)
    base_lv = levels[('crypt', 'bone_patrol')]
    # Warm up once
    w_lv = base_lv.with_party(['custom:0', 'guy'], custom_heroes=[base_bard(level=3, name='Warmup Hero')])
    _ = FFArena(w_lv, seed=1)

    before = ember_rs.intern_table_size()
    for i in range(200):
        lv = base_lv.with_party(['custom:0', 'guy'], custom_heroes=[base_bard(level=3, name=f'Hero {i}')])
        arena = FFArena(lv, seed=100 + i)
        assert arena.state()['units'][0]['name'] == f'Hero {i}'
    after = ember_rs.intern_table_size()
    assert after == before, f'intern table grew from {before} to {after} across 200 custom hero sessions'


def test_unhashable_and_wrong_type_fields_return_400_and_preserve_session(ff_app):
    client = ff_app.test_client()
    initial = client.get('/api/state').get_json()
    orig_csrf = initial['csrf_token']
    orig_rev = initial['revision']

    # Fuzz EVERY allowed recipe key across multiple class/species bases so every
    # branch of validate_and_derive is hit with unhashable lists/dicts & bad scalars.
    bases = [
        base_fighter(level=3),
        base_fighter(
            level=5,
            l4_asi_mode='1_1',
            l4_asi={'str': 1, 'con': 1},
            weapon_masteries=['greatsword', 'longsword', 'greataxe', 'halberd'],
        ),
        base_barbarian(level=3),
        base_barbarian(
            level=5,
            l4_asi_mode='1_1',
            l4_asi={'str': 1, 'con': 1},
            weapon_masteries=['greataxe', 'halberd', 'greatsword'],
        ),
        base_cleric(level=3),
        base_wizard(level=3),
        base_bard(level=3),
    ]
    bad_values = [[], {}, ['x'], {'k': 'v'}, 123, True]
    unfinished_cases: list[str] = []
    for base in bases:
        for key in sorted(builder.RECIPE_ALLOWED_KEYS):
            for bad in bad_values:
                if key == 'equipped_shield' and bad is True:
                    continue
                if key == 'version' and bad == 123:
                    continue
                if key == 'l4_asi' and bad == {} and base['level'] < 4:
                    continue
                if key in ('purchases', 'class_skills', 'skilled_skills', 'lore_skills',
                           'expertise', 'metamagic', 'eldritch_invocations', 'weapon_masteries', 'equipped_weapons',
                           'class_cantrips', 'class_prepared', 'wizard_spellbook', 'prior_spellbook',
                           'evocation_savant', 'mi_cleric_cantrips', 'mi_wizard_cantrips', 'wild_shape_forms') and bad == []:
                    continue
                rec = copy.deepcopy(base)
                rec[key] = bad
                resp = post(client, '/api/builder/preview', initial, {'recipe': rec})
                body = resp.get_json()
                assert body['valid'] is False and body['errors'], (
                    f'/api/builder/preview {base["class_id"]}.{key}={bad!r} -> {resp.status_code} {body}'
                )
                # Only a hero that is merely unfinished is answered without a refusal.
                unfinished = all(builder.is_unfinished(e, rec) for e in body['errors'])
                assert resp.status_code == (200 if unfinished else 400), (
                    f'/api/builder/preview {base["class_id"]}.{key}={bad!r} -> {resp.status_code} {body}'
                )
                if unfinished:
                    unfinished_cases.append(f'{base["class_id"]}.{key}={bad!r}')
    # A value of the wrong type is always refused; only short lists and empty bonuses count as unfinished.
    assert all(c.endswith("=['x']") or c.endswith('={}') for c in unfinished_cases), unfinished_cases

    # Specifically verify Claude's listed fields on /api/new return 400 AND do NOT drop the caller's game
    targeted = [
        (base_fighter(level=1), 'class_id', []),
        (base_fighter(level=1), 'species', {}),
        (base_fighter(level=1), 'background', ['soldier']),
        (base_wizard(level=1), 'lineage', {'x': 1}),
        (base_fighter(level=1), 'model_key', ['guy']),
        (base_fighter(level=1), 'class_equip_choice', {}),
        (base_fighter(level=1), 'bg_equip_choice', []),
        (base_fighter(level=1), 'equipped_armor', ['chain_mail']),
        (base_cleric(level=1), 'mi_cleric_spell', ['bless']),
        (base_wizard(level=1), 'mi_wizard_spell', {}),
        (base_wizard(level=3), 'scholar_skill', []),
        (base_barbarian(level=3), 'primal_knowledge_skill', {}),
    ]
    for base, field, bad in targeted:
        rec = copy.deepcopy(base)
        rec[field] = bad
        resp = post(client, '/api/new', initial, {
            'encounter': 'crypt',
            'preset': 'bone_patrol',
            'party': ['custom:0'],
            'custom_heroes': [rec],
        })
        assert resp.status_code == 400, f'/api/new {field}={bad!r} -> {resp.status_code}'
        # Caller's active session must remain intact (same CSRF token & revision, never 410/reset)
        after = client.get('/api/state').get_json()
        assert after['csrf_token'] == orig_csrf, f'/api/new dropped session on {field}={bad!r}'
        assert after['revision'] == orig_rev, f'/api/new altered revision on {field}={bad!r}'


# ---------------------------------------------------------------------------
# 7. Codex 16:33 Audit Fixes (MI Shield, Thrown Spear, Evocation Savant, Tiefling+Acolyte+Thaumaturge)
# ---------------------------------------------------------------------------

def test_codex_audit_1633_four_rules_fixes():
    # 1. Magic Initiate (Wizard) excludes Shield (reaction free cast not yet supported in Rust),
    #    while Wizard & Sorcerer characters can still learn and cast Shield normally with spell slots.
    with pytest.raises(builder.BuilderError) as e_mi_sh:
        builder.validate_and_derive(base_wizard(
            level=1,
            mi_wizard_spell='shield',
            class_prepared=['burning_hands', 'mage_armor', 'magic_missile', 'thunderwave'],
        ))
    assert any(x['field'] == 'mi_wizard_spell' and 'Shield' in x['message'] for x in e_mi_sh.value.errors)
    assert builder.builder_options()['spells']['shield']['mi_excluded'] is True
    # Normal Wizard preparing Shield with slots still succeeds
    ok_wiz = builder.validate_and_derive(base_wizard(level=1))
    assert 'shield' in ok_wiz['content_doc']['spellcasting']['reaction_spells']

    # 2. Versatile + Thrown Spear requires a Shield or non-thrown off-hand weapon so thrown Spear
    #    always uses SRD 1d6 (never 1d8 from empty off-hand or after throwing an off-hand Dagger).
    with pytest.raises(builder.BuilderError) as e_sp_alone:
        builder.validate_and_derive(base_fighter(equipped_weapons=['spear'], equipped_shield=False))
    assert any(x['field'] == 'equipped_weapons' and '1d6' in x['message'] for x in e_sp_alone.value.errors)

    # Spear + thrown Dagger still rejected (throwing Dagger frees off-hand mid-combat)
    with pytest.raises(builder.BuilderError) as e_sp_dag:
        builder.validate_and_derive(base_sorcerer(equipped_weapons=['spear', 'dagger']))
    assert any(x['field'] == 'equipped_weapons' and '1d6' in x['message'] for x in e_sp_dag.value.errors)

    # Spear + Shield (bought for 10 GP from Fighter A + Soldier A 18 GP) -> ALLOWED, 1d6 melee & 1d6 thrown!
    sp_shield = builder.validate_and_derive(base_fighter(
        purchases=[{'id': 'shield', 'qty': 1}],
        equipped_shield=True,
        equipped_weapons=['spear'],
    ))
    spear_atks = [a for a in sp_shield['content_doc']['attacks'] if a['name'] == 'spear']
    assert len(spear_atks) == 2
    assert all(a['damage'].startswith('1d6') for a in spear_atks)

    # Spear + non-thrown off-hand (Quarterstaff, 2 SP) -> ALLOWED, 1d6 melee & 1d6 thrown!
    sp_staff = builder.validate_and_derive(base_sorcerer(
        purchases=[{'id': 'quarterstaff', 'qty': 1}],
        equipped_weapons=['spear', 'quarterstaff'],
    ))
    sorc_spear = [a for a in sp_staff['content_doc']['attacks'] if a['name'] == 'spear']
    assert len(sorc_spear) == 2 and all(a['damage'].startswith('1d6') for a in sorc_spear)

    # 3. Evocation Savant MUST add 2 newly learned Evocations (cannot tag already-known L1 spells to
    #    smuggle 4 non-evocation L2 spells, or tag spells from saved L2 prior_spellbook).
    l2_wiz = base_wizard(level=2)
    l2_sb = list(l2_wiz['wizard_spellbook'])
    assert builder.validate_and_derive(l2_wiz)['summary']['level'] == 2

    # (a) Codex exact stateless reproducer: retain 8 L1 spells + add 4 non-evocation L2 spells,
    #     tag existing burning_hands + magic_missile as Evocation Savant -> REJECTED!
    cheat_stateless = base_wizard(
        level=3,
        wizard_spellbook=l2_sb + ['blur', 'dragons_breath', 'see_invisibility', 'invisibility'],
        evocation_savant=['burning_hands', 'magic_missile'],
        class_prepared=['mage_armor', 'magic_missile', 'shield', 'blur', 'invisibility', 'see_invisibility'],
    )
    with pytest.raises(builder.BuilderError) as e_ev1:
        builder.validate_and_derive(cheat_stateless)
    assert any(x['field'] == 'evocation_savant' for x in e_ev1.value.errors)

    # (b) Saved L2 -> L3 transition with prior_spellbook: adding 2 L1 non-evocations + 2 L2 non-evocations
    #     and tagging already-known L1 evocations as Savant -> REJECTED!
    l2_alt_sb = ['burning_hands', 'mage_armor', 'magic_missile', 'shield', 'thunderwave', 'chromatic_orb', 'ray_of_sickness', 'protection_from_evil_and_good']
    cheat_l2_l3 = base_wizard(
        level=3,
        prior_spellbook=l2_alt_sb,
        wizard_spellbook=l2_alt_sb + ['detect_magic', 'disguise_self', 'blur', 'invisibility'],
        evocation_savant=['burning_hands', 'magic_missile'],
        class_prepared=['mage_armor', 'magic_missile', 'shield', 'blur', 'invisibility', 'thunderwave'],
    )
    with pytest.raises(builder.BuilderError) as e_ev2:
        builder.validate_and_derive(cheat_l2_l3)
    assert any(x['field'] == 'evocation_savant' and 'already in your Level 2 spellbook' in x['message'] for x in e_ev2.value.errors)

    # (c) Legitimate saved L2 -> L3 path: retain all 8 L2 spells + 2 normal L3 (blur, invisibility) +
    #     2 NEW Evocation Savant spells (scorching_ray, shatter) -> ACCEPTED!
    legit_l2_l3 = base_wizard(
        level=3,
        prior_spellbook=l2_sb,
        wizard_spellbook=l2_sb + ['blur', 'invisibility', 'scorching_ray', 'shatter'],
        evocation_savant=['scorching_ray', 'shatter'],
    )
    assert builder.validate_and_derive(legit_l2_l3)['summary']['level'] == 3

    # 4. Thaumaturge + Magic Initiate (Cleric) can need 7 Cleric cantrips; the game has 6, so the hero knows all 6.
    tief_thau = base_cleric(
        level=1,
        species='tiefling',
        lineage='abyssal',
        species_skill=None,
        versatile_feat=None,
        divine_order='thaumaturge',
        mi_cleric_cantrips=['guidance', 'resistance'],
        class_cantrips=['sacred_flame', 'spare_the_dying', 'mending'],
    )
    assert builder.validate_and_derive(tief_thau)['summary']['level'] == 1
    l4_thau = {
        **base_cleric(level=3, divine_order='thaumaturge', mi_cleric_cantrips=['guidance', 'resistance'],
                      class_cantrips=['sacred_flame', 'spare_the_dying', 'mending', 'thaumaturgy']),
        'level': 4, 'l4_asi_mode': '2', 'l4_asi': {'wis': 2},
    }
    l4_thau['class_prepared'] = [s for s in builder._spells_for_class('cleric', 1) + builder._spells_for_class('cleric', 2)
                                 if s not in builder.CLASSES['cleric']['always_prepared_l3'] and s != l4_thau['mi_cleric_spell']][:builder.CLASSES['cleric']['prepared_counts'][4]]
    assert builder.validate_and_derive(l4_thau)['summary']['level'] == 4

    ok_tief_prot = base_cleric(
        level=1,
        species='tiefling',
        lineage='abyssal',
        species_skill=None,
        versatile_feat=None,
        divine_order='protector',
        mi_cleric_cantrips=['guidance', 'resistance'],
        class_cantrips=['sacred_flame', 'spare_the_dying', 'mending'],
    )
    assert builder.validate_and_derive(ok_tief_prot)['summary']['species_label'] == 'Tiefling (Abyssal Legacy)'

    ok_tief_crim_thau = base_cleric(
        level=1,
        species='tiefling',
        lineage='abyssal',
        species_skill=None,
        versatile_feat=None,
        background='criminal',
        bg_asi={'con': 2, 'dex': 1},
        divine_order='thaumaturge',
        class_cantrips=['sacred_flame', 'spare_the_dying', 'guidance', 'mending'],
        mi_cleric_cantrips=[],
        mi_cleric_spell=None,
    )
    assert builder.validate_and_derive(ok_tief_crim_thau)['summary']['level'] == 1


def test_every_offered_origin_class_combination_is_completable_l1_to_l3():
    """Exhaustively prove zero uncompletable dead-end combinations remain across Step 1."""
    checked = 0
    for cid, cls in builder.CLASSES.items():
        is_caster = cid in builder.CASTER_CLASSES
        orders = list(builder.DIVINE_ORDERS) if cid == 'cleric' else [None]
        for sid, sp in builder.SPECIES.items():
            if sp['caster_only'] and not is_caster:
                continue
            lineages = list(sp['lineages']) if sp['lineages'] else [None]
            for lin in lineages:
                for bid, bg in builder.BACKGROUNDS.items():
                    if bg['caster_only'] and not is_caster:
                        continue
                    vfeats = (
                        [f for f, fi in builder.ORIGIN_FEATS.items() if f != bg['feat'] and (is_caster or not fi['caster_only'])]
                        if sid == 'human' else [None]
                    )
                    for vf in vfeats:
                        for order in orders:
                            feats = [bg['feat']] + ([vf] if vf else [])
                            # Skip the explicitly gated Abyssal Tiefling + MI(Cleric) + Thaumaturge combination
                            if cid == 'cleric' and order == 'thaumaturge' and sid == 'tiefling' and 'magic_initiate_cleric' in feats:
                                continue
                            # Construct a clean legal L3 build (strictest level for slots/cantrips/skills/spells)
                            base_ab = dict(cls['recommended_array'])
                            # Align bg_asi with class casting ability if possible, else first two bg abilities
                            cast_ab = cls.get('casting_ability')
                            ab1 = cast_ab if (cast_ab and cast_ab in bg['abilities']) else bg['abilities'][0]
                            ab2 = next(a for a in bg['abilities'] if a != ab1)
                            # Ensure cross-list attack parity if caster: casting ability gets highest score (15)
                            if is_caster and base_ab[cast_ab] < 15:
                                high_ab = max(base_ab, key=lambda a: base_ab[a])
                                base_ab[cast_ab], base_ab[high_ab] = base_ab[high_ab], base_ab[cast_ab]
                            bg_asi = {ab1: 2, ab2: 1}

                            # Skills
                            taken = list(bg['skills'])
                            cls_sk = [s for s in cls['skills'] if s not in taken][:cls['skill_count']]
                            taken.extend(cls_sk)
                            sp_sk = None
                            if sid == 'human':
                                pool = [s for s in builder.ALL_SKILLS if s not in taken and (cid != 'barbarian' or s not in cls['skills'])]
                                sp_sk = pool[0]
                                taken.append(sp_sk)
                            elif sid == 'elf':
                                sp_sk = next(s for s in sp['keen_senses_skills'] if s not in taken)
                                taken.append(sp_sk)
                            skd_sk = []
                            if 'skilled' in feats:
                                pool = [s for s in builder.ALL_SKILLS if s not in taken and (cid != 'barbarian' or s not in cls['skills'])]
                                skd_sk = pool[:3]
                                taken.extend(skd_sk)
                            primal_sk = None
                            if cid == 'barbarian':
                                primal_sk = next(s for s in cls['skills'] if s not in taken)
                                taken.append(primal_sk)
                            expertise = taken[:2] if cid in ('bard', 'rogue') else []
                            lore_sk = [s for s in builder.ALL_SKILLS if s not in taken][:3] if cid == 'bard' else []
                            scholar_sk = next((s for s in cls['scholar_skills'] if s in taken), None) if cid == 'wizard' else None

                            # Spells
                            origin_ids: set[str] = set()
                            he_c = None
                            if sid == 'elf' and lin == 'high_elf':
                                he_c = 'prestidigitation'
                                origin_ids.update(('prestidigitation', 'detect_magic'))
                            elif sid == 'tiefling' and lin == 'abyssal':
                                origin_ids.update(('poison_spray', 'thaumaturgy', 'ray_of_sickness'))
                            always_p = set(cls.get('always_prepared_l3', ())) | (set(builder.LAND_TERRAINS['temperate']['l3']) if cid == 'druid' else set())
                            always_p.update(cls.get('always_prepared_l2', ()))
                            mic_c, mic_s = [], None
                            if 'magic_initiate_cleric' in feats:
                                c0 = [s for s in builder._spells_for_class('cleric', 0) if s not in origin_ids]
                                mic_c = c0[:2]
                                origin_ids.update(mic_c)
                                c1 = [s for s in builder._spells_for_class('cleric', 1) if s not in origin_ids and s not in always_p]
                                mic_s = c1[0]
                                origin_ids.add(mic_s)
                            miw_c, miw_s = [], None
                            if 'magic_initiate_wizard' in feats:
                                w0 = [s for s in builder._spells_for_class('wizard', 0) if s not in origin_ids and s != 'mending']
                                miw_c = w0[:2]
                                origin_ids.update(miw_c)
                                w1 = [s for s in builder._spells_for_class('wizard', 1)
                                      if s not in origin_ids and s not in always_p and s not in builder.MI_WIZARD_EXCLUDED_L1]
                                miw_s = w1[0]
                                origin_ids.add(miw_s)
                            cls_c0, cls_prep, wiz_sb, ev_sav = [], [], [], []
                            if is_caster:
                                need_c0 = cls['cantrip_counts'][3] + (1 if cid == 'cleric' and order == 'thaumaturge' else 0)
                                cls_c0 = [s for s in builder._spells_for_class(cid, 0) if s not in origin_ids][:need_c0]
                                l1 = builder._spells_for_class(cid, 1)
                                l2 = builder._spells_for_class(cid, 2)
                                if cid == 'wizard':
                                    ev_sav = ['scorching_ray', 'shatter']
                                    norm_l2 = [s for s in l2 if s not in ev_sav][:2]
                                    wiz_sb = l1[:8] + norm_l2 + ev_sav
                                    cls_prep = [s for s in wiz_sb if s not in origin_ids and s not in always_p][:cls['prepared_counts'][3]]
                                else:
                                    cls_prep = [s for s in (l1 + l2) if s not in origin_ids and s not in always_p][:cls['prepared_counts'][3]]

                            rec = {
                                'name': 'Combo Hero',
                                'level': 3,
                                'class_id': cid,
                                'species': sid,
                                'lineage': lin,
                                'background': bid,
                                'bg_asi_mode': '2_1',
                                'bg_asi': bg_asi,
                                'ability_method': 'standard_array',
                                'base_abilities': base_ab,
                                'class_skills': cls_sk,
                                'species_skill': sp_sk,
                                'versatile_feat': vf,
                                'skilled_skills': skd_sk,
                                'primal_knowledge_skill': primal_sk,
                                'expertise': expertise,
                                'lore_skills': lore_sk,
                                'scholar_skill': scholar_sk,
                                'fighting_style': 'defense' if cid in ('fighter', 'paladin') else None,
                                'divine_order': order,
                                'primal_order': 'warden' if cid == 'druid' else None,
                                'land_terrain': 'temperate' if cid == 'druid' else None,
                                'metamagic': ['empowered_spell', 'heightened_spell'] if cid == 'sorcerer' else [],
                                'eldritch_invocations': ['eldritch_mind', 'agonizing_blast', 'repelling_blast'] if cid == 'warlock' else [],
                                'hunters_prey': 'colossus_slayer' if cid == 'ranger' else None,
                                'weapon_masteries': (['shortsword', 'dagger'] if cid == 'rogue' else (['longbow', 'scimitar'] if cid == 'ranger' else (list(builder.MASTERY_WEAPONS[:cls['weapon_mastery_count']]) if cid in ('fighter', 'barbarian', 'paladin') else []))),
                                'class_equip_choice': 'A',
                                'bg_equip_choice': 'A',
                                'purchases': [],
                                'equipped_armor': None,
                                'equipped_shield': False,
                                'equipped_weapons': [],
                                'class_cantrips': cls_c0,
                                'class_prepared': cls_prep,
                                'wizard_spellbook': wiz_sb,
                                'evocation_savant': ev_sav,
                                'high_elf_cantrip': he_c,
                                'mi_cleric_cantrips': mic_c,
                                'mi_cleric_spell': mic_s,
                                'mi_wizard_cantrips': miw_c,
                                'mi_wizard_spell': miw_s,
                            }
                            res = builder.validate_and_derive(rec, validate_rust=False)
                            assert res['summary']['level'] == 3
                            checked += 1
    assert checked >= 120, f'Expected >=120 valid origin/class combinations, checked {checked}'


# ---------------------------------------------------------------------------
# 8. Step 2: Fighter Levels 4–5 (ASI, retroactive CON HP, PB +3, Extra Attack, Tactical Shift)
# ---------------------------------------------------------------------------

def test_step2_fighter_levels_4_and_5_progression_and_caps(ff_app):
    # 1. Exact SRD 5.2.1 CON 13 -> 14 Fighter progression: 25 HP (L3) -> 36 HP (L4) -> 44 HP (L5)
    f3 = base_fighter(
        level=3,
        base_abilities={'str': 15, 'dex': 14, 'con': 13, 'int': 8, 'wis': 10, 'cha': 12},
        bg_asi_mode='2_1',
        bg_asi={'str': 2, 'dex': 1},  # CON stays 13 (+1)
        versatile_feat='alert',
        weapon_masteries=['greatsword', 'longsword', 'greataxe'],
    )
    r3 = builder.validate_and_derive(f3)
    assert r3['summary']['max_hp'] == 25
    assert r3['summary']['proficiency_bonus'] == 2
    assert r3['summary']['next_level_preview']['next_level'] == 4

    f4 = copy.deepcopy(f3)
    f4['level'] = 4
    f4['l4_asi_mode'] = '1_1'
    f4['l4_asi'] = {'str': 1, 'con': 1}  # STR 17->18 (+4), CON 13->14 (+2)
    f4['weapon_masteries'] = ['greatsword', 'longsword', 'greataxe', 'halberd']
    r4 = builder.validate_and_derive(f4)
    assert r4['summary']['max_hp'] == 36
    assert r4['summary']['abilities']['str'] == 18
    assert r4['summary']['abilities']['con'] == 14
    assert r4['summary']['proficiency_bonus'] == 2
    sw4 = next(f for f in r4['content_doc']['features'] if f['id'] == 'second_wind')
    assert sw4['uses'] == 3 and sw4['die'] == '1d10+4'
    assert any(f['id'] == 'ability_score_improvement' for f in r4['content_doc']['features'])
    assert not any(f['id'] == 'extra_attack' for f in r4['content_doc']['features'])
    assert r4['summary']['next_level_preview']['next_level'] == 5

    f5 = copy.deepcopy(f4)
    f5['level'] = 5
    r5 = builder.validate_and_derive(f5)
    assert r5['summary']['max_hp'] == 44
    assert r5['summary']['proficiency_bonus'] == 3
    assert r5['summary']['next_level_preview'] is None
    sw5 = next(f for f in r5['content_doc']['features'] if f['id'] == 'second_wind')
    assert sw5['uses'] == 3 and sw5['die'] == '1d10+5'
    ea5 = next(f for f in r5['content_doc']['features'] if f['id'] == 'extra_attack')
    assert ea5['attacks'] == 2
    assert any(f['id'] == 'tactical_shift' for f in r5['content_doc']['features'])

    # Equal ability modifiers L4 vs L5: PB +2 -> +3 adds +1 to proficient attacks, saves, skills,
    # Alert initiative, and Passive Perception, while untrained saves keep their exact value.
    gs4 = next(a for a in r4['content_doc']['attacks'] if a['name'] == 'greatsword')
    gs5 = next(a for a in r5['content_doc']['attacks'] if a['name'] == 'greatsword')
    assert gs5['to_hit'] == gs4['to_hit'] + 1
    assert r5['summary']['saves']['str'] == r4['summary']['saves']['str'] + 1
    assert r5['summary']['saves']['con'] == r4['summary']['saves']['con'] + 1
    assert r5['summary']['saves']['wis'] == r4['summary']['saves']['wis']  # untrained
    assert r5['summary']['saves']['dex'] == r4['summary']['saves']['dex']  # untrained
    assert r5['summary']['skills']['athletics'] == r4['summary']['skills']['athletics'] + 1
    assert r5['summary']['initiative'] == r4['summary']['initiative'] + 1  # Alert adds PB
    assert r5['summary']['passive_perception'] == r4['summary']['passive_perception'] + 1  # Perception proficient

    # 2. Mode +2 ASI works cleanly; invalid ASI modes/sums/mastery counts rejected.
    f4_plus2 = copy.deepcopy(f4)
    f4_plus2['l4_asi_mode'] = '2'
    f4_plus2['l4_asi'] = {'str': 2}
    r4_p2 = builder.validate_and_derive(f4_plus2)
    assert r4_p2['summary']['abilities']['str'] == 19
    assert r4_p2['summary']['max_hp'] == 32  # CON still 13 (+1): 11 + 7 + 7 + 7 = 32

    # 3 masteries at L4 Fighter must fail (requires 4).
    bad_wm = copy.deepcopy(f4)
    bad_wm['weapon_masteries'] = ['greatsword', 'longsword', 'greataxe']
    with pytest.raises(builder.BuilderError) as exc_wm:
        builder.validate_and_derive(bad_wm)
    assert any(e['field'] == 'weapon_masteries' for e in exc_wm.value.errors)

    # L4 ASI rejected at Fighter L3.
    bad_l3_asi = copy.deepcopy(f3)
    bad_l3_asi['l4_asi_mode'] = '2'
    bad_l3_asi['l4_asi'] = {'str': 2}
    with pytest.raises(builder.BuilderError) as exc_l3:
        builder.validate_and_derive(bad_l3_asi)
    assert any(e['field'] in ('l4_asi', 'l4_asi_mode') for e in exc_l3.value.errors)

    # 3. All 6 classes cap at Level 5 and reject Level 6 (HTTP 400).
    for cls_rec in (base_fighter(level=3), base_barbarian(level=3), base_cleric(level=3), base_wizard(level=3), base_sorcerer(level=3), base_bard(level=3)):
        rec = copy.deepcopy(cls_rec)
        rec['level'] = 6
        with pytest.raises(builder.BuilderError) as exc_cap:
            builder.validate_and_derive(rec)
        assert any(e['field'] == 'level' for e in exc_cap.value.errors)

    # 4. Live Practice combat with Level 5 Fighter through Flask API + Story rejects custom L5 Fighter!
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    resp = post(client, '/api/new', state, {
        'encounter': 'crypt',
        'preset': 'bone_patrol',
        'party': ['custom:0'],
        'custom_heroes': [f5],
    })
    assert resp.status_code == 200, resp.get_json()
    setup = resp.get_json()
    u0 = next(u for u in setup['units'] if u['id'] == 'custom_1')
    assert u0['max_hp'] == 44
    sheet_names = [f['name'] for f in u0['sheet']['features']]
    assert 'Extra Attack' in sheet_names and 'Tactical Shift' in sheet_names

    placed = post(client, '/api/setup', setup, {
        'revision': setup['revision'],
        'placements': setup['setup']['suggested_placements'],
        'monster_control': 'ai',
    })
    assert placed.status_code == 200, placed.get_json()
    pdata = placed.get_json()
    started = post(client, '/api/start', pdata, {'revision': pdata['revision']})
    assert started.status_code == 200, started.get_json()
    live = started.get_json()
    assert live['phase'] != 'setup'
    # Full-HP Second Wind is offered for Tactical Shift on the Fighter's turn!
    if live['turn_id'] == 'custom_1':
        defs = live.get('action_defs', [])
        expanded = [
            dict(defs[a['d']], **{k: v for k, v in a.items() if k != 'd'}) if 'd' in a else a
            for a in live['actions']
        ]
        sw = next((a for a in expanded if a.get('kind') == 'second_wind'), None)
        assert sw is not None, 'Full-HP Second Wind must be offered for Level 5 Tactical Shift'
        act_res = post(client, '/api/action', live, {'revision': live['revision'], 'action_id': sw['id']})
        assert act_res.status_code == 200, act_res.get_json()
        assert act_res.get_json()['resources'].get('tactical_shift_movement') == 15

    # Story still rejects custom L5 Fighter with HTTP 400
    bad_story = post(client, '/api/new', state, {
        'encounter': 'tall_country',
        'preset': 'story_1',
        'party': ['custom:0'],
        'custom_heroes': [f5],
    })
    assert bad_story.status_code == 400


def test_step3_barbarian_levels_4_and_5_progression_fast_movement_and_caps(ff_app):
    # 1. Exact SRD 5.2.1 CON 13 -> 14 Barbarian progression: 29 HP (L3) -> 41 HP (L4) -> 50 HP (L5)
    #    Unarmored Defense AC updates retroactively on CON/DEX ASI; 3 masteries at L4; Speed 40 at L5.
    b3 = base_barbarian(
        level=3,
        base_abilities={'str': 15, 'dex': 14, 'con': 13, 'int': 8, 'wis': 12, 'cha': 10},
        bg_asi_mode='2_1',
        bg_asi={'str': 2, 'dex': 1},  # STR 17 (+3), DEX 15 (+2), CON 13 (+1)
        versatile_feat='alert',
        weapon_masteries=['greataxe', 'halberd'],
        equipped_armor=None,
        equipped_shield=False,
    )
    r3 = builder.validate_and_derive(b3)
    assert r3['summary']['max_hp'] == 29
    assert r3['summary']['ac'] == 13  # Unarmored Defense 10 + DEX(+2) + CON(+1)
    assert r3['summary']['speed'] == 30 and r3['content_doc']['speed'] == 30
    assert r3['summary']['proficiency_bonus'] == 2
    assert r3['summary']['next_level_preview']['next_level'] == 4

    b4 = copy.deepcopy(b3)
    b4['level'] = 4
    b4['l4_asi_mode'] = '1_1'
    b4['l4_asi'] = {'str': 1, 'con': 1}  # STR 17->18 (+4), CON 13->14 (+2)
    b4['weapon_masteries'] = ['greataxe', 'halberd', 'greatsword']
    r4 = builder.validate_and_derive(b4)
    assert r4['summary']['max_hp'] == 41  # 29 + 3 retro + 9
    assert r4['summary']['ac'] == 14  # Unarmored Defense updated retroactively: 10 + DEX(+2) + CON(+2)
    assert r4['summary']['speed'] == 30 and r4['content_doc']['speed'] == 30
    assert r4['summary']['abilities']['str'] == 18 and r4['summary']['abilities']['con'] == 14
    assert r4['summary']['proficiency_bonus'] == 2
    rage4 = next(f for f in r4['content_doc']['features'] if f['id'] == 'rage')
    assert rage4['uses'] == 3 and rage4['damage'] == 2
    assert any(f['id'] == 'ability_score_improvement' for f in r4['content_doc']['features'])
    assert any(f['id'] == 'danger_sense' for f in r4['content_doc']['features'])
    assert any(f['id'] == 'primal_knowledge' for f in r4['content_doc']['features'])
    assert not any(f['id'] == 'extra_attack' for f in r4['content_doc']['features'])
    assert not any(f['id'] == 'fast_movement' for f in r4['content_doc']['features'])
    assert r4['summary']['next_level_preview']['next_level'] == 5

    # DEX ASI also updates Unarmored Defense AC retroactively!
    b4_dex = copy.deepcopy(b4)
    b4_dex['l4_asi_mode'] = '2'
    b4_dex['l4_asi'] = {'dex': 2}  # DEX 15->17 (+3), CON stays 13 (+1)
    r4_dex = builder.validate_and_derive(b4_dex)
    assert r4_dex['summary']['ac'] == 14  # 10 + DEX(+3) + CON(+1)
    assert r4_dex['summary']['max_hp'] == 37  # CON 13 (+1): 29 + 8

    # Level 5 carries L4 ASI, adds +9 HP (50 HP), PB +2 -> +3, Extra Attack, and Fast Movement (40 ft).
    b5 = copy.deepcopy(b4)
    b5['level'] = 5
    r5 = builder.validate_and_derive(b5)
    assert r5['summary']['max_hp'] == 50
    assert r5['summary']['ac'] == 14
    assert r5['summary']['speed'] == 40 and r5['content_doc']['speed'] == 40
    assert r5['summary']['abilities'] == r4['summary']['abilities']
    assert r5['summary']['proficiency_bonus'] == 3
    assert r5['summary']['next_level_preview'] is None
    ea5 = next(f for f in r5['content_doc']['features'] if f['id'] == 'extra_attack')
    assert ea5['attacks'] == 2
    assert any(f['id'] == 'fast_movement' for f in r5['content_doc']['features'])
    rage5 = next(f for f in r5['content_doc']['features'] if f['id'] == 'rage')
    assert rage5['uses'] == 3 and rage5['damage'] == 2

    # Advancing L4 -> L5 retains L4 ASI and rejects a fresh/second ASI (either extra field or >2 total).
    b5_extra_field = copy.deepcopy(b5)
    b5_extra_field['l5_asi'] = {'str': 2}
    with pytest.raises(builder.BuilderError) as exc_l5f:
        builder.validate_and_derive(b5_extra_field)
    assert any(e['field'] == 'recipe' for e in exc_l5f.value.errors)
    b5_double_asi = copy.deepcopy(b5)
    b5_double_asi['l4_asi'] = {'str': 2, 'con': 2}
    with pytest.raises(builder.BuilderError) as exc_l5d:
        builder.validate_and_derive(b5_double_asi)
    assert any(e['field'] == 'l4_asi' for e in exc_l5d.value.errors)

    # PB +2 -> +3 delta at equal ability modifiers L4 vs L5.
    ga4 = next(a for a in r4['content_doc']['attacks'] if a['name'] == 'greataxe')
    ga5 = next(a for a in r5['content_doc']['attacks'] if a['name'] == 'greataxe')
    assert ga5['to_hit'] == ga4['to_hit'] + 1
    assert r5['summary']['saves']['str'] == r4['summary']['saves']['str'] + 1
    assert r5['summary']['saves']['con'] == r4['summary']['saves']['con'] + 1
    assert r5['summary']['saves']['wis'] == r4['summary']['saves']['wis']
    assert r5['summary']['saves']['dex'] == r4['summary']['saves']['dex']
    assert r5['summary']['skills']['athletics'] == r4['summary']['skills']['athletics'] + 1
    assert r5['summary']['initiative'] == r4['summary']['initiative'] + 1
    assert r5['summary']['passive_perception'] == r4['summary']['passive_perception'] + 1

    # Fast Movement compatible with Shield, Light armor, and Medium armor (all 40 ft); Heavy armor rejected.
    b5_shield = copy.deepcopy(b5)
    b5_shield['purchases'] = [{'id': 'shield', 'qty': 1}]
    b5_shield['equipped_weapons'] = ['handaxe']
    b5_shield['equipped_shield'] = True
    r5_sh = builder.validate_and_derive(b5_shield)
    assert r5_sh['summary']['speed'] == 40 and r5_sh['content_doc']['speed'] == 40
    assert r5_sh['summary']['ac'] == 16  # Unarmored 14 + Shield 2

    for armor_id, cost_pkg in [('leather_armor', 'A'), ('scale_mail', 'B')]:
        b5_arm = copy.deepcopy(b5)
        if cost_pkg == 'B':
            b5_arm['class_equip_choice'] = 'B'
            b5_arm['bg_equip_choice'] = 'B'
            b5_arm['purchases'] = [{'id': armor_id, 'qty': 1}, {'id': 'greataxe', 'qty': 1}]
        else:
            b5_arm['purchases'] = [{'id': armor_id, 'qty': 1}]
        b5_arm['equipped_armor'] = armor_id
        r5_arm = builder.validate_and_derive(b5_arm)
        assert r5_arm['summary']['speed'] == 40 and r5_arm['content_doc']['speed'] == 40

    # Untrained Heavy armor still rejected for Barbarian.
    b5_heavy = copy.deepcopy(b5)
    b5_heavy['class_equip_choice'] = 'B'
    b5_heavy['bg_equip_choice'] = 'B'
    b5_heavy['purchases'] = [{'id': 'chain_mail', 'qty': 1}, {'id': 'greataxe', 'qty': 1}]
    b5_heavy['equipped_armor'] = 'chain_mail'
    with pytest.raises(builder.BuilderError) as exc_heavy:
        builder.validate_and_derive(b5_heavy)
    assert any(e['field'] == 'equipped_armor' for e in exc_heavy.value.errors)

    # 2 masteries at L4 Barbarian must fail (requires 3).
    bad_wm = copy.deepcopy(b4)
    bad_wm['weapon_masteries'] = ['greataxe', 'halberd']
    with pytest.raises(builder.BuilderError) as exc_wm:
        builder.validate_and_derive(bad_wm)
    assert any(e['field'] == 'weapon_masteries' for e in exc_wm.value.errors)

    # L4 ASI rejected at Barbarian L3.
    bad_l3_asi = copy.deepcopy(b3)
    bad_l3_asi['l4_asi_mode'] = '2'
    bad_l3_asi['l4_asi'] = {'str': 2}
    with pytest.raises(builder.BuilderError) as exc_l3:
        builder.validate_and_derive(bad_l3_asi)
    assert any(e['field'] in ('l4_asi', 'l4_asi_mode') for e in exc_l3.value.errors)

    # 2. Live Practice combat via Flask API + Story rejects custom L5 Barbarian!
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    resp = post(client, '/api/new', state, {
        'encounter': 'crypt',
        'preset': 'bone_patrol',
        'party': ['custom:0'],
        'custom_heroes': [b5],
    })
    assert resp.status_code == 200, resp.get_json()
    setup = resp.get_json()
    u0 = next(u for u in setup['units'] if u['id'] == 'custom_1')
    assert u0['max_hp'] == 50
    assert 'Speed 40 ft' in u0['sheet']['stats']
    feats = {f['name']: f['text'] for f in u0['sheet']['features']}
    assert 'Extra Attack' in feats and 'Fast Movement' in feats
    assert '+2 Strength attack damage' in feats['Rage']

    placed = post(client, '/api/setup', setup, {
        'revision': setup['revision'],
        'placements': setup['setup']['suggested_placements'],
        'monster_control': 'ai',
    })
    assert placed.status_code == 200, placed.get_json()
    pdata = placed.get_json()
    started = post(client, '/api/start', pdata, {'revision': pdata['revision']})
    assert started.status_code == 200, started.get_json()
    live = started.get_json()
    assert live['phase'] != 'setup'
    if live['turn_id'] == 'custom_1':
        assert live['resources']['movement'] == 40

    bad_story = post(client, '/api/new', state, {
        'encounter': 'tall_country',
        'preset': 'story_1',
        'party': ['custom:0'],
        'custom_heroes': [b5],
    })
    assert bad_story.status_code == 400


def test_step4a_casters_levels_4_and_5_and_l3_spells(ff_app):
    # 0. Builder options expose Level 5 for all 6 classes, +625 GP Level-5 bonus, and 300 GP Diamond.
    opts = builder.builder_options()
    for cid in ('fighter', 'barbarian', 'cleric', 'wizard', 'sorcerer', 'bard'):
        assert opts['classes'][cid]['max_level'] == 5
    assert opts['higher_level_bonus_cp']['5'] == 62500
    assert opts['higher_level_bonus_cp']['4'] == 0
    assert any(i['id'] == 'diamond_300gp' and i['cost_cp'] == 30000 for i in opts['shop'])

    # 1. Cleric (Life Domain) L3 -> L4 -> L5: Sear Undead, Mass Healing Word + Revivify always prepared,
    #    Preserve Life 20/25 HP, +625 GP at L5 buys diamond_300gp, Revivify diamond resource wired.
    c3 = base_cleric(level=3)
    rc3 = builder.validate_and_derive(c3)
    assert rc3['summary']['next_level_preview']['next_level'] == 4

    c4 = copy.deepcopy(c3)
    c4['level'] = 4
    c4['l4_asi_mode'] = '2'
    c4['l4_asi'] = {'wis': 2}
    c4['class_cantrips'] = c3['class_cantrips'] + ['mending']
    c4['class_prepared'] = c3['class_prepared'] + ['protection_from_evil_and_good']
    rc4 = builder.validate_and_derive(c4)
    assert rc4['summary']['proficiency_bonus'] == 2
    assert rc4['summary']['spellcasting']['slots'][1:] == [4, 3]
    assert rc4['summary']['remaining_cp'] == rc3['summary']['remaining_cp']  # L4 gets +0 GP
    assert rc4['summary']['next_level_preview']['next_level'] == 5

    c5 = copy.deepcopy(c4)
    c5['level'] = 5
    c5['class_prepared'] = c4['class_prepared'] + ['beacon_of_hope', 'protection_from_energy']
    c5['purchases'] = [{'id': 'diamond_300gp', 'qty': 1}]
    rc5 = builder.validate_and_derive(c5)
    assert rc5['summary']['proficiency_bonus'] == 3
    assert rc5['summary']['spellcasting']['slots'][1:] == [4, 3, 2]
    assert rc5['summary']['remaining_cp'] == rc4['summary']['remaining_cp'] + 62500 - 30000
    assert rc5['content_doc']['spellcasting']['resources']['diamond'] == 1
    assert 'mass_healing_word' in rc5['content_doc']['spellcasting']['spells']
    assert 'revivify' in rc5['content_doc']['spellcasting']['spells']
    assert 'beacon_of_hope' in rc5['content_doc']['spellcasting']['spells']
    assert 'protection_from_energy' in rc5['content_doc']['spellcasting']['spells']
    assert any(f['id'] == 'sear_undead' for f in rc5['content_doc']['features'])
    pl5 = next(f for f in rc5['content_doc']['features'] if f['id'] == 'preserve_life')
    assert pl5['level'] == 5

    # 2. Wizard (Evoker) L4 -> L5: 14 -> 17 spellbook (3 Evocation Savant), Fireball + Lightning Bolt + Hypnotic Pattern, Memorize Spell (inert).
    w3 = base_wizard(level=3)
    w4 = copy.deepcopy(w3)
    w4['level'] = 4
    w4['l4_asi_mode'] = '2'
    w4['l4_asi'] = {'int': 2}
    w4_extra_c0 = [s for s in builder._spells_for_class('wizard', 0) if s not in w3['class_cantrips'] and s not in (w3.get('mi_wizard_cantrips') or []) and s != w3.get('high_elf_cantrip')][:1]
    w4['class_cantrips'] = w3['class_cantrips'] + w4_extra_c0
    w4_extra_sb = [s for s in builder._spells_for_class('wizard', 2) + builder._spells_for_class('wizard', 1) if s not in w3['wizard_spellbook']][:2]
    w4['wizard_spellbook'] = w3['wizard_spellbook'] + w4_extra_sb  # 12 -> 14
    w4_extra_prep = [s for s in w4['wizard_spellbook'] if s not in w3['class_prepared'] and s != w3.get('mi_wizard_spell')][:1]
    w4['class_prepared'] = w3['class_prepared'] + w4_extra_prep  # 6 -> 7
    rw4 = builder.validate_and_derive(w4)
    assert rw4['summary']['spellcasting']['slots'][1:] == [4, 3]

    w5 = copy.deepcopy(w4)
    w5['level'] = 5
    w5['wizard_spellbook'] = w4['wizard_spellbook'] + ['fireball', 'lightning_bolt', 'hypnotic_pattern']  # 17
    w5['evocation_savant'] = w4['evocation_savant'] + ['fireball']  # 3 Savant (max 1 L3)
    w5['class_prepared'] = w4['class_prepared'][:6] + ['fireball', 'lightning_bolt', 'hypnotic_pattern']  # 9
    rw5 = builder.validate_and_derive(w5)
    assert rw5['summary']['spellcasting']['slots'][1:] == [4, 3, 2]
    assert 'fireball' in rw5['content_doc']['spellcasting']['spells']
    assert 'lightning_bolt' in rw5['content_doc']['spellcasting']['spells']
    assert 'hypnotic_pattern' in rw5['content_doc']['spellcasting']['spells']
    assert any(f['id'] == 'memorize_spell' for f in rw5['content_doc']['features'])

    # Reject > 1 Level-3 spell in Evocation Savant at Level 5.
    bad_ev = copy.deepcopy(w5)
    bad_ev['evocation_savant'] = [w4['evocation_savant'][0], 'fireball', 'lightning_bolt']
    with pytest.raises(builder.BuilderError) as exc_ev:
        builder.validate_and_derive(bad_ev)
    assert any(e['field'] == 'evocation_savant' for e in exc_ev.value.errors)

    # 3. Sorcerer (Draconic Sorcery) L4 -> L5: Draconic Resilience HP (+4/+5), 5 SP, Fear & Fly inert, Fireball active.
    s3 = base_sorcerer(level=3)
    rs3 = builder.validate_and_derive(s3)
    s4 = copy.deepcopy(s3)
    s4['level'] = 4
    s4['l4_asi_mode'] = '2'
    s4['l4_asi'] = {'cha': 2}
    s4_extra_c0 = [s for s in builder._spells_for_class('sorcerer', 0) if s not in s3['class_cantrips'] and s not in (s3.get('mi_wizard_cantrips') or []) and s != s3.get('high_elf_cantrip')][:1]
    s4['class_cantrips'] = s3['class_cantrips'] + s4_extra_c0
    s4_extra_prep = [s for s in builder._spells_for_class('sorcerer', 2) + builder._spells_for_class('sorcerer', 1) if s not in s3['class_prepared'] and s not in builder.CLASSES['sorcerer']['always_prepared_l3'] and s != s3.get('mi_wizard_spell')][:1]
    s4['class_prepared'] = s3['class_prepared'] + s4_extra_prep  # 7
    rs4 = builder.validate_and_derive(s4)
    # Con mod stays same: +4 hit die + con_mod + 1 Draconic HP!
    con_mod_s = (rs3['summary']['abilities']['con'] - 10) // 2
    assert rs4['summary']['max_hp'] == rs3['summary']['max_hp'] + 4 + con_mod_s + 1
    assert rs4['summary']['ac'] == rs3['summary']['ac'] + 1  # CHA +2 -> +1 AC via Draconic Resilience!

    s5 = copy.deepcopy(s4)
    s5['level'] = 5
    s5['class_prepared'] = s4['class_prepared'] + ['fireball', 'lightning_bolt']  # 9
    rs5 = builder.validate_and_derive(s5)
    assert rs5['summary']['max_hp'] == rs4['summary']['max_hp'] + 4 + con_mod_s + 1
    assert rs5['content_doc']['spellcasting']['resources']['sorcery_points'] == 5
    assert rs5['summary']['spellcasting']['slots'][1:] == [4, 3, 2]
    assert 'fireball' in rs5['content_doc']['spellcasting']['spells']
    assert 'fear' not in rs5['content_doc']['spellcasting']['spells']
    assert 'fly' not in rs5['content_doc']['spellcasting']['spells']
    inert_ids = {sp['id'] for sp in rs5['summary']['spellcasting']['inert_spells']}
    assert {'fear', 'fly'}.issubset(inert_ids)
    assert any(f['id'] == 'sorcerous_restoration' for f in rs5['content_doc']['features'])

    # 4. Bard (College of Lore) L4 -> L5: 1d8 Bardic Inspiration, Font of Inspiration, Hypnotic Pattern + Mass Healing Word.
    bd3 = base_bard(level=3)
    bd4 = copy.deepcopy(bd3)
    bd4['level'] = 4
    bd4['l4_asi_mode'] = '2'
    bd4['l4_asi'] = {'cha': 2}
    bd4_extra_c0 = [s for s in builder._spells_for_class('bard', 0) if s not in bd3['class_cantrips'] and s not in (bd3.get('mi_wizard_cantrips') or []) and s != bd3.get('high_elf_cantrip')][:1]
    bd4['class_cantrips'] = bd3['class_cantrips'] + bd4_extra_c0  # 3
    bd4_extra_prep = [s for s in builder._spells_for_class('bard', 2) + builder._spells_for_class('bard', 1) if s not in bd3['class_prepared'] and s != bd3.get('mi_wizard_spell')][:1]
    bd4['class_prepared'] = bd3['class_prepared'] + bd4_extra_prep  # 7
    rbd4 = builder.validate_and_derive(bd4)
    bi4 = next(f for f in rbd4['content_doc']['features'] if f['id'] == 'bardic_inspiration')
    assert bi4['die'] == '1d6'

    bd5 = copy.deepcopy(bd4)
    bd5['level'] = 5
    bd5['class_prepared'] = bd4['class_prepared'] + ['hypnotic_pattern', 'mass_healing_word']  # 9
    rbd5 = builder.validate_and_derive(bd5)
    bi5 = next(f for f in rbd5['content_doc']['features'] if f['id'] == 'bardic_inspiration')
    assert bi5['die'] == '1d8'
    assert any(f['id'] == 'font_of_inspiration' for f in rbd5['content_doc']['features'])
    assert 'hypnotic_pattern' in rbd5['content_doc']['spellcasting']['spells']
    assert 'mass_healing_word' in rbd5['content_doc']['spellcasting']['spells']

    # 5. Live Practice combat via Flask API with all 4 L5 casters simultaneously!
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    resp = post(client, '/api/new', state, {
        'encounter': 'crypt',
        'preset': 'bone_patrol',
        'party': ['custom:0', 'custom:1', 'custom:2', 'custom:3'],
        'custom_heroes': [c5, w5, s5, bd5],
    })
    assert resp.status_code == 200, resp.get_json()
    setup = resp.get_json()
    placed = post(client, '/api/setup', setup, {
        'revision': setup['revision'],
        'placements': setup['setup']['suggested_placements'],
        'monster_control': 'ai',
    })
    assert placed.status_code == 200, placed.get_json()
    pdata = placed.get_json()
    started = post(client, '/api/start', pdata, {'revision': pdata['revision']})
    assert started.status_code == 200, started.get_json()
    live = started.get_json()
    assert live['phase'] != 'setup'
    # Check custom L5 units have expected L3 spells/features on inspect sheets.
    by_id = {u['id']: u for u in live['units']}
    assert any(f['name'] == 'Sear Undead' for f in by_id['custom_1']['sheet']['features'])
    assert any(s['name'] == 'Fireball' for s in by_id['custom_2']['sheet']['spells'])
    assert any(f['name'].lower() == 'font of inspiration' for f in by_id['custom_4']['sheet']['features'])
    # Story mode still rejects custom L5 casters.
    bad_story = post(client, '/api/new', state, {
        'encounter': 'tall_country',
        'preset': 'story_1',
        'party': ['custom:0'],
        'custom_heroes': [w5],
    })
    assert bad_story.status_code == 400


def test_rule28_rogue_thief_l1_to_l5_and_orc_species_and_kits():
    """Rule 28 (Step 5A): Rogue (Thief) L1-L5, Orc playable species, Vex/Slow/Nick masteries,
    dual Light weapons, Shortbow, Poisoner's Kit, and 10-use Healer's Kit validate cleanly in Rust."""
    for lv, exp_dice in [(1, 1), (2, 1), (3, 2), (4, 2), (5, 3)]:
        rec = {
            'name': f'Naniya L{lv}',
            'level': lv,
            'class_id': 'rogue',
            'species': 'orc',
            'lineage': None,
            'background': 'soldier',
            'bg_asi_mode': '2_1',
            'bg_asi': {'dex': 2, 'con': 1} if False else {'str': 1, 'con': 2},
            'ability_method': 'standard_array',
            'base_abilities': {'str': 8, 'dex': 15, 'con': 13, 'int': 14, 'wis': 12, 'cha': 10},
            'class_skills': ['stealth', 'perception', 'acrobatics', 'sleight_of_hand'],
            'species_skill': None,
            'versatile_feat': None,
            'skilled_skills': [],
            'primal_knowledge_skill': None,
            'expertise': ['stealth', 'perception'],
            'lore_skills': [],
            'scholar_skill': None,
            'fighting_style': None,
            'divine_order': None,
            'metamagic': [],
            'weapon_masteries': ['shortsword', 'dagger'],
            'class_equip_choice': 'A',
            'bg_equip_choice': 'A',
            'purchases': [{'id': 'healers_kit', 'qty': 1}] + ([{'id': 'poisoners_kit', 'qty': 1}] if lv >= 5 else []),
            'equipped_armor': 'leather_armor',
            'equipped_shield': False,
            'equipped_weapons': ['shortsword', 'dagger'],
            'l4_asi_mode': '2' if lv >= 4 else None,
            'l4_asi': {'dex': 2} if lv >= 4 else None,
        }
        res = builder.validate_and_derive(rec, validate_rust=True)
        doc = res['content_doc']
        assert doc['darkvision'] == 120
        assert doc['healers_kit_uses'] == 20  # 10 from Soldier A + 10 bought
        assert doc['has_poisoners_kit'] is (lv >= 5)
        assert doc['climb_speed'] == (30 if lv >= 3 else 0)
        fids = {f['id']: f for f in doc['features']}
        assert fids['sneak_attack']['dice'] == exp_dice
        assert 'adrenaline_rush' in fids and 'relentless_endurance' in fids
        if lv >= 2:
            assert 'cunning_action' in fids
        if lv >= 3:
            assert 'steady_aim' in fids and 'fast_hands' in fids and 'second_story_work' in fids
        if lv >= 5:
            assert 'cunning_strike' in fids and 'uncanny_dodge' in fids
        atks = {a['name']: a for a in doc['attacks'] if not a.get('thrown')}
        assert 'vex' in atks['shortsword']['masteries']
        assert 'nick' in atks['dagger']['masteries']


def test_druid_l1_to_l5_sheet_parity_and_rust():
    from pathlib import Path
    import json

    srd = Path(__file__).resolve().parents[2] / 'engine' / 'content' / 'srd'
    cantrips_by_lvl = {
        1: ['shillelagh', 'produce_flame', 'starry_wisp'],
        2: ['shillelagh', 'produce_flame', 'starry_wisp'],
        3: ['shillelagh', 'produce_flame', 'starry_wisp'],
        4: ['shillelagh', 'produce_flame', 'starry_wisp', 'poison_spray'],
        5: ['shillelagh', 'produce_flame', 'starry_wisp', 'poison_spray'],
    }
    prepared_by_lvl = {
        1: ['ice_knife', 'longstrider', 'cure_wounds', 'fog_cloud'],
        2: ['ice_knife', 'longstrider', 'cure_wounds', 'fog_cloud', 'entangle'],
        3: ['ice_knife', 'longstrider', 'cure_wounds', 'fog_cloud', 'entangle', 'barkskin'],
        4: ['ice_knife', 'longstrider', 'cure_wounds', 'fog_cloud', 'entangle', 'barkskin', 'hold_person'],
        5: ['ice_knife', 'longstrider', 'cure_wounds', 'fog_cloud', 'entangle', 'barkskin', 'hold_person', 'call_lightning', 'protection_from_poison'],
    }
    for lv in range(1, 6):
        n20 = json.loads((srd / f'druid_l{lv}.json').read_text(encoding='utf-8'))
        rec = {
            'version': 1,
            'id': f'druid_test_l{lv}',
            'name': 'Iak',
            'model_key': 'iak',
            'level': lv,
            'class_id': 'druid',
            'species': 'human',
            'size': 'medium',
            'background': 'sage',
            'bg_asi_mode': '2_1',
            'bg_asi': {'wis': 2, 'con': 1},
            'ability_method': 'point_buy',
            'base_abilities': {'str': 8, 'dex': 14, 'con': 14, 'int': 10, 'wis': 15, 'cha': 10},
            'class_skills': ['perception', 'nature'],
            'species_skill': 'insight',
            'versatile_feat': 'alert',
            'primal_order': 'magician',
            'class_equip_choice': 'A',
            'bg_equip_choice': 'B',
            'purchases': [],
            'equipped_armor': 'leather_armor',
            'equipped_shield': True,
            'equipped_weapons': ['quarterstaff'],
            'class_cantrips': cantrips_by_lvl[lv],
            'class_prepared': prepared_by_lvl[lv],
            'mi_wizard_cantrips': ['mage_hand', 'minor_illusion'],
            'mi_wizard_spell': 'detect_magic',
        }
        if lv >= 3:
            rec['land_terrain'] = 'temperate'
        if lv >= 4:
            rec['l4_asi_mode'] = '1_1'
            rec['l4_asi'] = {'wis': 1, 'con': 1}
        res = builder.validate_and_derive(rec, validate_rust=True)
        doc = res['content_doc']
        assert doc['max_hp'] == n20['max_hp']
        assert doc['ac'] == n20['ac']
        assert doc['proficiency_bonus'] == n20['proficiency_bonus']
        assert doc['initiative'] == n20['initiative']
        assert doc['saves']['wis'] == n20['saves']['wis']
        assert doc['saves']['int'] == n20['saves']['int']
        assert doc['spellcasting']['slots'] == n20['spellcasting']['slots']
        assert doc['spellcasting']['dc'] == n20['spellcasting']['dc']
        assert set(doc['spellcasting']['spells']) == set(n20['spellcasting']['spells'])
        fids = {f['id']: f for f in doc['features']}
        assert fids['primal_order']['order'] == 'magician'
        if lv >= 2:
            assert fids['wild_shape']['uses'] == 2
            assert len(fids['wild_shape']['forms']) == (6 if lv >= 4 else 4)
        if lv >= 3:
            assert 'lands_aid' in fids and 'circle_of_the_land_spells' in fids
        if lv >= 5:
            assert 'wild_resurgence' in fids


def test_unfinished_class_skills_do_not_also_fail_expertise_or_scholar():
    """While a class skill list is one short, the skills still ticked count for Expertise and
    Scholar, so the player sees only "choose 1 more class skill" (2026-12-09)."""
    def fields(recipe):
        with pytest.raises(builder.BuilderError) as exc:
            builder.validate_and_derive(recipe, unit_id='short', validate_rust=False)
        return [e['field'] for e in exc.value.errors]

    wizard = base_wizard(level=2, scholar_skill='investigation')
    builder.validate_and_derive(wizard, unit_id='whole', validate_rust=False)
    assert fields({**wizard, 'class_skills': ['investigation']}) == ['class_skills']

    bard = base_bard(level=2)
    builder.validate_and_derive(bard, unit_id='whole', validate_rust=False)
    assert fields({**bard, 'class_skills': ['arcana', 'persuasion']}) == ['class_skills']

    # A skill that is no longer ticked still fails Expertise.
    assert fields({**bard, 'class_skills': ['arcana', 'stealth']}) == ['class_skills', 'expertise']


def test_preview_answers_an_unfinished_hero_without_refusing(ff_app):
    """A hero that only lacks a pick is answered 200 (valid False); a real rule problem stays 400."""
    client = ff_app.test_client()
    state = client.get('/api/state').get_json()
    for recipe, field in [
        (base_wizard(level=1, species_skill=None), 'species_skill'),
        (base_wizard(level=2, scholar_skill='investigation', class_skills=['investigation']), 'class_skills'),
        (base_bard(level=2, expertise=['arcana']), 'expertise'),
    ]:
        resp = post(client, '/api/builder/preview', state, {'recipe': recipe})
        body = resp.get_json()
        assert resp.status_code == 200 and body['valid'] is False, body
        assert [e['field'] for e in body['errors']] == [field], body
    wrong = post(client, '/api/builder/preview', state, {'recipe': base_wizard(level=1, species_skill='flying')})
    assert wrong.status_code == 400 and wrong.get_json()['valid'] is False
    unknown = post(client, '/api/builder/preview', state, {'recipe': base_wizard(level=1, class_skills=['x'])})
    assert unknown.status_code == 400


# ---------------------------------------------------------------------------
# Priest's Pack holds one Holy Water (SRD 5.2.1 p. 99): Cleric and Paladin package A
# ---------------------------------------------------------------------------

def test_priests_pack_holds_one_holy_water():
    opts = builder.builder_options()
    for cid in ('cleric', 'paladin'):
        items = dict(builder._with_pack_contents(builder.CLASSES[cid]['starting_equipment']['A']['items']))
        assert items['priests_pack'] == 1 and items['holy_water'] == 1, cid
        assert 'holy_water' not in dict(builder._with_pack_contents(builder.CLASSES[cid]['starting_equipment']['B']['items']))
        assert ['holy_water', 1] in opts['classes'][cid]['starting_equipment']['A']['items'], cid

    # Package A: the flask is owned and becomes the hero's holy_water resource
    a = builder.validate_and_derive(base_cleric(level=3, class_equip_choice='A'))
    assert a['summary']['owned_counts']['holy_water'] == 1
    assert a['content_doc']['spellcasting']['resources'].get('holy_water') == 1
    # buying another flask adds to it
    b = builder.validate_and_derive(base_cleric(level=3, bg_equip_choice='B', purchases=[{'id': 'holy_water', 'qty': 1}]))
    assert b['content_doc']['spellcasting']['resources'].get('holy_water') == 2

    # Paladin package A at level 3: Protection from Evil and Good is always prepared and castable
    pal = base_cleric(
        level=3, class_id='paladin', model_key='sera', background='soldier', bg_asi={'str': 2, 'con': 1},
        base_abilities={'str': 15, 'dex': 10, 'con': 13, 'int': 8, 'wis': 12, 'cha': 14},
        class_skills=['insight', 'persuasion'], divine_order=None, class_cantrips=[],
        class_prepared=['bless', 'heroism', 'searing_smite', 'cure_wounds'], mi_cleric_cantrips=None, mi_cleric_spell=None,
        versatile_feat='alert', fighting_style='defense', weapon_masteries=['longsword', 'javelin'],
        equipped_armor='chain_mail', equipped_shield=True, equipped_weapons=['longsword'],
    )
    for k in ('divine_order', 'mi_cleric_cantrips', 'mi_cleric_spell'):
        pal.pop(k)
    p = builder.validate_and_derive(pal)
    assert p['summary']['owned_counts']['holy_water'] == 1
    assert p['content_doc']['spellcasting']['resources'].get('holy_water') == 1
    assert 'protection_from_evil_and_good' in p['content_doc']['spellcasting']['spells']

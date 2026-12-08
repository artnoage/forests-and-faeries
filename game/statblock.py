"""SRD 5.2.1 monster stat-block assembly and difficulty-gated visibility.

All monster statistics are read directly from ``engine/content/srd/*.json``
(never typed by hand). On Easy (``native``) and Medium (``tactical``), or
whenever the player controls the monsters (``monster_control == 'manual'``),
every monster receives a complete structured SRD stat block in the wire
payload. On Hard (``tactical_preview`` with AI-controlled monsters), monster
AC, exact HP, stat sheets, and defense hints are stripped from the wire
payload and replaced with qualitative health words (``Unhurt``, ``Wounded``,
``Bloodied``, ``Nearly down``, or ``Down``) plus a fractional HP bar ratio.
Heroes are never hidden, and combat log roll lines remain intact.
"""
from __future__ import annotations

from functools import lru_cache
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
SRD_DIR = ROOT / 'engine' / 'content' / 'srd'

ABILITY_ORDER = (
    ('str', 'STR'),
    ('dex', 'DEX'),
    ('con', 'CON'),
    ('int', 'INT'),
    ('wis', 'WIS'),
    ('cha', 'CHA'),
)

HUMANOID_RACES = frozenset({'human', 'elf', 'dwarf', 'halfling', 'gnome', 'orc', 'tiefling', 'dragonborn', 'goliath'})

BONUS_ACTION_TRAIT_IDS = frozenset({'nimble_escape', 'shadow_stealth'})
BONUS_ACTION_FEATURE_IDS = frozenset({'adrenaline_rush', 'rage', 'second_wind'})

# Concise rule summaries for structured SRD trait/reaction/on-hit identifiers.
# Numeric parameters (DC, radius, damage, range, stealth) are always filled from the JSON.
TRAIT_DESCRIPTIONS = {
    'abduct': 'Speed is not halved when moving a creature it has Grappled.',
    'amorphous': 'Can move through spaces as narrow as 1 inch without squeezing.',
    'amphibious': 'Can breathe air and water.',
    'aversion_to_fire': 'If it takes fire damage, it has Disadvantage on attack rolls and ability checks until the end of its next turn.',
    'berserk': 'When Bloodied, may go berserk at the start of its turn, attacking the nearest creature it can see.',
    'bloodied_fury': 'While Bloodied, has Advantage on melee attack rolls.',
    'blurred_form': 'Attack rolls against it have Disadvantage unless it is Incapacitated or its Speed is 0.',
    'coven_magic': 'Can share coven spells with nearby hags.',
    'ephemeral': 'Cannot wear or carry anything.',
    'flyby': 'Does not provoke Opportunity Attacks when it flies out of an enemy’s reach.',
    'illumination': 'Sheds Bright Light in a 20-foot radius and Dim Light for an additional 20 feet.',
    'immutable_form': 'Immune to any spell or effect that would alter its form.',
    'incorporeal_movement': 'Can move through other creatures and objects as Difficult Terrain.',
    'lightning_absorption': 'Whenever subjected to lightning damage, takes no damage and regains Hit Points equal to the lightning damage dealt.',
    'magic_resistance': 'Has Advantage on saving throws against spells and other magical effects.',
    'mimicry': 'Can mimic animal sounds and humanoid voices.',
    'pack_tactics': 'Has Advantage on an attack roll against a creature if at least one unincapacitated ally is within 5 feet of the target.',
    'speak_with_beasts_and_plants': 'Can communicate with Beasts and Plants as if they shared a language.',
    'sunlight_sensitivity': 'While in sunlight, has Disadvantage on ability checks and attack rolls.',
    'sunlight_weakness': 'While in sunlight, has Disadvantage on D20 Tests.',
    'telepathic_bond': 'While on the same plane of existence as its master, it can magically convey what it senses to its master.',
}

_STRIP_INSTANCE_RE = re.compile(r'-\d+$')


def _fmt_mod(value) -> str:
    n = int(value)
    return f'+{n}' if n >= 0 else f'−{abs(n)}'


def _nice_name(raw: str) -> str:
    text = str(raw or '').replace('_', ' ').strip()
    if not text:
        return ''
    return ' '.join(w if w.isupper() else w.capitalize() for w in text.split())


def _format_type(races) -> str:
    items = [str(r).strip().lower() for r in (races or []) if str(r).strip()]
    if not items:
        return 'Creature'
    primary = items[0]
    if primary in HUMANOID_RACES:
        return f'Humanoid ({_nice_name(primary)})'
    head = _nice_name(primary)
    if len(items) > 1:
        tags = ', '.join(_nice_name(r) for r in items[1:])
        return f'{head} ({tags})'
    return head


def _format_speed(srd: dict) -> str:
    parts = []
    base = int(srd.get('speed') or 0)
    fly = bool(srd.get('fly'))
    hover = bool(srd.get('hover'))
    climb = int(srd.get('climb_speed') or 0)
    if fly and hover:
        parts.append(f'Fly {base} ft. (hover)')
    elif fly:
        parts.append(f'{base} ft., fly {base} ft.')
    elif base:
        parts.append(f'{base} ft.')
    if climb:
        parts.append(f'climb {climb} ft.')
    return ', '.join(parts) or '0 ft.'


def _format_senses(srd: dict) -> list[str]:
    out = []
    blindsight = int(srd.get('blindsight') or 0)
    darkvision = int(srd.get('darkvision') or 0)
    if blindsight:
        out.append(f'Blindsight {blindsight} ft.')
    if darkvision:
        out.append(f'Darkvision {darkvision} ft.')
    pp = srd.get('passive_perception')
    if pp is not None:
        out.append(f'Passive Perception {int(pp)}')
    return out


def _format_on_hit(oh: dict) -> str:
    oid = str(oh.get('id') or '').lower()
    cond_if = [str(c) for c in (oh.get('if') or [])]
    if oid == 'grapple':
        dc = oh.get('escape_dc')
        size_note = 'Medium or smaller target' if any('medium' in c for c in cond_if) else 'Target'
        return f'{size_note} is Grappled (escape DC {dc}).' if dc else f'{size_note} is Grappled.'
    if oid == 'save_condition':
        save = str(oh.get('save') or 'con').upper()
        dc = oh.get('dc')
        cond = _nice_name(oh.get('condition') or '')
        excl = []
        if '!undead' in cond_if:
            excl.append('Undead')
        if '!elf' in cond_if:
            excl.append('Elves')
        excl_txt = f' (except {", ".join(excl)})' if excl else ''
        return f'Target{excl_txt} makes a DC {dc} {save} save or is {cond}.'
    if oid == 'curse':
        return 'Target is cursed with Mummy Rot (cannot regain Hit Points).'
    if oid == 'frighten':
        return 'Target is Frightened until the end of the creature’s next turn.'
    if oid == 'push':
        ft = int(oh.get('feet') or 10)
        return f'Target is pushed up to {ft} ft. away.'
    if oid == 'strength_drain':
        return 'Target’s Strength score is reduced by 1d4 (dies if reduced to 0).'
    if oid == 'life_drain':
        return 'Target’s Hit Point maximum is reduced by the necrotic damage dealt.'
    if oid == 'charm':
        return 'Target is Charmed until the start of the creature’s next turn.'
    if oid == 'consume_life':
        die = oh.get('heal_die') or '3d6'
        return f'Targets a creature at 0 HP; on a failed save the target dies and this creature regains {die} HP.'
    if oid == 'prone':
        return 'Target is knocked Prone.'
    return _nice_name(oid)


def _format_attack(atk: dict) -> dict:
    name = _nice_name(atk.get('name') or 'Attack')
    atk_type = str(atk.get('type') or '')
    save_atk = atk.get('save_attack')
    rng = int(atk.get('range') or 5)
    rng_max = int(atk.get('range_max') or rng)
    parts = []
    if isinstance(save_atk, dict):
        save = str(save_atk.get('save') or '').upper()
        dc = save_atk.get('dc')
        rng_txt = f'range {rng} ft.' if rng > 5 else f'reach {rng} ft.'
        parts.append(f'DC {dc} {save} save ({rng_txt}).')
        if save_atk.get('immune_on_success'):
            parts.append('Immune for 24 hours on a success.')
    else:
        kind_label = 'Ranged Attack Roll' if 'ranged' in atk_type else 'Melee Attack Roll'
        to_hit = atk.get('to_hit')
        hit_str = f'{_fmt_mod(to_hit)} to hit' if to_hit is not None else 'auto-hit'
        if 'ranged' in atk_type:
            rng_str = f'range {rng}/{rng_max} ft.' if rng_max > rng else f'range {rng} ft.'
        else:
            rng_str = f'reach {rng} ft.'
        parts.append(f'{kind_label}: {hit_str}, {rng_str}')

    dmg = atk.get('damage')
    dtype = atk.get('damage_type')
    dmg_bits = []
    if dmg:
        dmg_bits.append(f'{dmg} {dtype}' if dtype else str(dmg))
    for add in atk.get('additional') or []:
        ad = add.get('damage')
        at = add.get('damage_type')
        acond = add.get('condition')
        if ad:
            bit = f'{ad} {at}' if at else str(ad)
            if acond:
                bit += f' (with {acond})'
            dmg_bits.append(bit)
    if dmg_bits:
        parts.append('Hit: ' + ' + '.join(dmg_bits) + ' damage.')

    for oh in atk.get('on_hit') or []:
        if isinstance(oh, dict):
            parts.append(_format_on_hit(oh))
    if atk.get('masteries'):
        parts.append('Mastery: ' + ', '.join(_nice_name(m) for m in atk['masteries']) + '.')
    return {'name': name, 'text': ' '.join(parts)}


def _format_multiattack(combos: list) -> dict | None:
    if not combos:
        return None
    counts = sorted({len(c) for c in combos if isinstance(c, list) and c})
    if not counts:
        return None
    count_str = str(counts[0]) if len(counts) == 1 else f'{counts[0]}–{counts[-1]}'
    options = []
    for combo in combos:
        if not isinstance(combo, list) or not combo:
            continue
        tally: dict[str, int] = {}
        for item in combo:
            tally[item] = tally.get(item, 0) + 1
        desc = ' and '.join(
            f'{n}× {_nice_name(k)}' if n > 1 else _nice_name(k)
            for k, n in tally.items()
        )
        if desc not in options:
            options.append(desc)
    return {
        'name': 'Multiattack',
        'text': f'Makes {count_str} attacks: ' + ', or '.join(options) + '.',
    }


def _format_trait(t: dict) -> dict:
    tid = str(t.get('id') or '')
    name = _nice_name(tid)
    if tid == 'death_burst':
        rad = int(t.get('radius') or 5)
        dc = t.get('dc')
        save = str(t.get('save') or 'dex').upper()
        dmg = t.get('damage') or ''
        dtype = t.get('damage_type') or ''
        half = ', or half on a success' if t.get('half_on_success') else ''
        return {
            'name': name,
            'text': f'Explodes on death in a {rad}-ft. radius: DC {dc} {save} save, {dmg} {dtype} damage{half}.',
        }
    if tid == 'stench':
        dc = t.get('dc')
        return {
            'name': name,
            'text': f'Creatures starting their turn within 5 ft. make a DC {dc} CON save or are Poisoned until the start of their next turn.',
        }
    if tid == 'undead_fortitude':
        dc_base = int(t.get('dc_base') or 5)
        bypass = ', '.join(t.get('bypass') or [])
        by_txt = f' (unless damaged by {bypass} or a Critical Hit)' if bypass else ''
        return {
            'name': name,
            'text': f'If reduced to 0 HP{by_txt}, makes a CON save (DC {dc_base} + damage taken) to drop to 1 HP instead.',
        }
    if tid == 'vile_appearance':
        dc = t.get('dc')
        rng = int(t.get('range') or 30)
        return {
            'name': name,
            'text': f'Creatures within {rng} ft. that see it make a DC {dc} WIS save or are Frightened.',
        }
    if tid == 'nimble_escape':
        return {
            'name': name,
            'text': 'Takes the Disengage or Hide action as a Bonus Action.',
        }
    if tid == 'shadow_stealth':
        return {
            'name': name,
            'text': 'While in Dim Light or Darkness, takes the Hide action as a Bonus Action.',
        }
    return {'name': name, 'text': TRAIT_DESCRIPTIONS.get(tid, f'{name}.')}


def _format_area_ability(ab: dict) -> dict:
    label = ab.get('label') or _nice_name(ab.get('name') or 'Special')
    rech = ab.get('recharge')
    name = f'{label} (Recharge {rech}–6)' if rech and int(rech) < 6 else (f'{label} (Recharge 6)' if rech else label)
    shape = ab.get('shape') or 'area'
    rng = int(ab.get('range') or 15)
    save = str(ab.get('save') or 'dex').upper()
    dc = ab.get('dc')
    dmg = ab.get('damage') or ''
    dtype = ab.get('damage_type') or ''
    half = ', or half on a success' if ab.get('half_on_success') else ''
    bits = [f'{rng}-ft. {shape}: DC {dc} {save} save, {dmg} {dtype} damage{half}.']
    for eff in ab.get('on_fail') or []:
        if str(eff).startswith('speed_penalty:'):
            sp = str(eff).split(':')[1]
            bits.append(f'On a failure, target’s Speed is reduced by {sp} ft. until the end of the creature’s next turn.')
    return {'name': name, 'text': ' '.join(bits)}


def _format_teleport(tp: dict) -> dict:
    label = tp.get('label') or _nice_name(tp.get('name') or 'Teleport')
    rech = tp.get('recharge')
    name = f'{label} (Recharge {rech}–6)' if rech and int(rech) < 6 else (f'{label} (Recharge 6)' if rech else label)
    if tp.get('tree_stride'):
        rng = int(tp.get('tree_range') or 60)
        return {'name': name, 'text': f'Steps into an adjacent tree and emerges next to another tree within {rng} ft.'}
    rng = int(tp.get('range') or 40)
    return {'name': name, 'text': f'Teleports up to {rng} ft. to an unoccupied space it can see.'}


def _format_reaction(rx: dict) -> dict:
    name = _nice_name(rx.get('name') or rx.get('id') or 'Reaction')
    rid = str(rx.get('id') or '')
    if rid == 'swap_retarget':
        rng = int(rx.get('range') or 5)
        sizes = '/'.join(_nice_name(s) for s in (rx.get('ally_sizes') or ['small', 'medium']))
        return {
            'name': name,
            'text': f'When targeted by an attack roll it can see, swaps places with a {sizes} ally within {rng} ft.; the ally becomes the target.',
        }
    return {'name': name, 'text': f'Triggered reaction ({_nice_name(rx.get("trigger") or "trigger")}).'}


def _format_spellcasting(sc: dict, unit_sheet: dict | None) -> tuple[dict | None, list[dict]]:
    if not isinstance(sc, dict):
        return None, []
    ability = str(sc.get('ability') or '').upper()
    dc = sc.get('dc')
    atk = sc.get('attack')
    innate = bool(sc.get('innate')) or sc.get('class') == 'innate'
    header_bits = []
    if ability:
        header_bits.append(f'{ability}-based')
    if dc is not None:
        header_bits.append(f'save DC {dc}')
    if atk is not None:
        header_bits.append(f'{_fmt_mod(atk)} to hit with spell attacks')
    prefix = f'Spellcasting ({", ".join(header_bits)}): ' if header_bits else 'Spellcasting: '

    sheet_spells = {
        str(s.get('name') or '').lower(): str(s.get('text') or '')
        for s in ((unit_sheet or {}).get('spells') or [])
        if isinstance(s, dict)
    }
    free_map = {str(fc.get('spell') or ''): fc for fc in (sc.get('free_casts') or []) if isinstance(fc, dict)}
    spell_levels = sc.get('spell_levels') or {}
    spell_names = []
    for sp_id in sc.get('spells') or []:
        nm = _nice_name(sp_id)
        fc = free_map.get(sp_id)
        tag = ''
        if fc:
            tag = ' (at will)' if fc.get('at_will') else (f' ({fc.get("uses")}/day)' if fc.get('uses') else '')
        elif sp_id in spell_levels:
            tag = f' (Lv {spell_levels[sp_id]})'
        spell_names.append(f'{nm}{tag}')
    slots = [int(x) for x in (sc.get('slots') or [])]
    slot_bits = [f'Lv{idx}: {cnt}' for idx, cnt in enumerate(slots) if idx > 0 and cnt > 0]
    body = prefix + (', '.join(spell_names) if spell_names else 'none') + '.'
    if slot_bits and not innate:
        body += f' Slots: {", ".join(slot_bits)}.'
    action_entry = {'name': 'Spellcasting', 'text': body} if (spell_names or slot_bits) else None

    rx_entries = []
    for sp_id in sc.get('reaction_spells') or []:
        nm = _nice_name(sp_id)
        txt = sheet_spells.get(nm.lower()) or f'Casts {nm} as a Reaction.'
        rx_entries.append({'name': nm, 'text': txt})
    return action_entry, rx_entries


@lru_cache(maxsize=128)
def load_srd_json(srd_id: str) -> dict | None:
    if not srd_id:
        return None
    safe = re.sub(r'[^a-z0-9_]+', '', str(srd_id).lower())
    if not safe:
        return None
    path = SRD_DIR / f'{safe}.json'
    if not path.is_file():
        return None
    with path.open(encoding='utf-8') as fh:
        return json.load(fh)


@lru_cache(maxsize=1)
def official_texts() -> dict:
    """Official SRD 5.2.1 wording (kind, speed, skills, senses, traits, actions ...) by monster id."""
    with Path(__file__).with_name('srd_statblocks.json').open(encoding='utf-8') as fh:
        return json.load(fh)['monsters']


def resolve_srd_record(unit: dict) -> dict | None:
    if not isinstance(unit, dict):
        return None
    candidates = [
        unit.get('content'),
        unit.get('base_id'),
        unit.get('kind'),
        _STRIP_INSTANCE_RE.sub('', str(unit.get('id') or '')),
    ]
    for raw in candidates:
        if not raw:
            continue
        rec = load_srd_json(str(raw))
        if rec is not None:
            return rec
    return None


def health_status_for(hp, max_hp, alive=True) -> tuple[str, float]:
    """Qualitative health word and bar ratio for Hard difficulty."""
    try:
        cur = float(hp)
        mx = max(1.0, float(max_hp))
    except (TypeError, ValueError):
        return ('Unhurt' if alive is not False else 'Down', 1.0 if alive is not False else 0.0)
    if alive is False or cur <= 0:
        return ('Down', 0.0)
    ratio = max(0.0, min(1.0, cur / mx))
    bar_ratio = max(0.05, round(ratio, 2))
    if cur >= mx:
        return ('Unhurt', 1.0)
    if ratio > 0.5:
        return ('Wounded', bar_ratio)
    if ratio > 0.25:
        return ('Bloodied', bar_ratio)
    return ('Nearly down', bar_ratio)


def build_stat_block(unit: dict) -> dict | None:
    """Assemble a complete SRD 5.2.1 stat block for ``unit`` from ``engine/content/srd/*.json``."""
    srd = resolve_srd_record(unit)
    if srd is None:
        return None

    abilities_raw = srd.get('abilities') or {}
    saves_raw = srd.get('saves') or {}
    abilities = []
    for key, label in ABILITY_ORDER:
        score = int(abilities_raw.get(key, 10))
        mod = (score - 10) // 2
        save = int(saves_raw.get(key, mod))
        abilities.append({
            'key': key,
            'label': label,
            'score': score,
            'mod': _fmt_mod(mod),
            'save': _fmt_mod(save),
            'save_proficient': save != mod,
        })

    # Skills from SRD JSON (including Stealth bonus from Nimble Escape / Shadow Stealth traits).
    skills_map = {str(k).lower(): int(v) for k, v in (srd.get('skills') or {}).items()}
    for t in srd.get('traits') or []:
        if isinstance(t, dict) and t.get('stealth') is not None:
            skills_map['stealth'] = int(t['stealth'])
    skills = [f'{_nice_name(k)} {_fmt_mod(v)}' for k, v in sorted(skills_map.items())]

    dmg = srd.get('damage') or {}
    resistances = [str(x).lower() for x in (dmg.get('resistances') or [])]
    immunities = [str(x).lower() for x in (dmg.get('immunities') or [])]
    vulnerabilities = [str(x).lower() for x in (dmg.get('vulnerabilities') or [])]
    cond_immunities = [_nice_name(c) for c in (srd.get('condition_immunities') or [])]

    init_raw = srd.get('initiative') or {}
    init_bonus = init_raw.get('bonus')
    if init_bonus is None:
        init_bonus = (int(abilities_raw.get('dex', 10)) - 10) // 2
    initiative = _fmt_mod(init_bonus) + (' (Advantage)' if init_raw.get('advantage') else '')

    traits: list[dict] = []
    actions: list[dict] = []
    bonus_actions: list[dict] = []
    reactions: list[dict] = []

    for t in srd.get('traits') or []:
        if not isinstance(t, dict):
            continue
        entry = _format_trait(t)
        if str(t.get('id') or '') in BONUS_ACTION_TRAIT_IDS:
            bonus_actions.append(entry)
        else:
            traits.append(entry)

    # PC-sheet monsters (e.g. orc_fighter_l2, orc_barbarian_l3, orc_chief_l5, orrin_valecourt)
    unit_sheet = unit.get('sheet') if isinstance(unit.get('sheet'), dict) else None
    sheet_feat_text = {
        str(f.get('name') or '').lower(): str(f.get('text') or '')
        for f in ((unit_sheet or {}).get('features') or [])
        if isinstance(f, dict)
    }
    for f in srd.get('features') or []:
        if not isinstance(f, dict):
            continue
        fid = str(f.get('id') or '')
        nm = _nice_name(fid)
        txt = sheet_feat_text.get(nm.lower()) or f'{nm}.'
        entry = {'name': nm, 'text': txt}
        if fid in BONUS_ACTION_FEATURE_IDS:
            bonus_actions.append(entry)
        else:
            traits.append(entry)

    multi = _format_multiattack(srd.get('multiattack') or [])
    if multi:
        actions.append(multi)
    for atk in srd.get('attacks') or []:
        if isinstance(atk, dict):
            actions.append(_format_attack(atk))
    for ab in srd.get('area_abilities') or []:
        if isinstance(ab, dict):
            entry = _format_area_ability(ab)
            if ab.get('cost') == 'bonus_action':
                bonus_actions.append(entry)
            else:
                actions.append(entry)
    ls = srd.get('luring_song')
    if isinstance(ls, dict):
        rng = int(ls.get('range') or 300)
        dc = ls.get('dc')
        tgts = ' and '.join(_nice_name(t) + 's' for t in (ls.get('target_types') or ['humanoid', 'giant']))
        actions.append({
            'name': ls.get('label') or 'Luring Song',
            'text': f'{tgts} within {rng} ft. make a DC {dc} WIS save or are Charmed and Incapacitated while the song continues.',
        })
    for tp in srd.get('teleports') or []:
        if isinstance(tp, dict):
            entry = _format_teleport(tp)
            if tp.get('cost') == 'bonus_action':
                bonus_actions.append(entry)
            else:
                actions.append(entry)
    van = srd.get('vanish')
    if isinstance(van, dict):
        entry = {
            'name': van.get('label') or 'Vanish',
            'text': 'Becomes Invisible until the end of its next turn or until it makes an attack roll or deals damage.',
        }
        if van.get('cost') == 'bonus_action':
            bonus_actions.append(entry)
        else:
            actions.append(entry)

    sc_action, sc_reactions = _format_spellcasting(srd.get('spellcasting'), unit_sheet)
    if sc_action:
        actions.append(sc_action)
    reactions.extend(sc_reactions)

    for rx in srd.get('reactions') or []:
        if isinstance(rx, dict):
            reactions.append(_format_reaction(rx))

    size_label = _nice_name(srd.get('size') or 'medium')
    type_label = _format_type(srd.get('races'))

    block = {
        'id': srd.get('id'),
        'srd_name': srd.get('name') or unit.get('name') or '',
        'srd_page': srd.get('srd_page') or '',
        'size': size_label,
        'type': type_label,
        'size_type': f'{size_label} {type_label}',
        'ac': unit.get('ac', srd.get('ac')),
        'srd_ac': srd.get('ac'),
        'hp': unit.get('hp', unit.get('max_hp', srd.get('max_hp'))),
        'max_hp': unit.get('max_hp', srd.get('max_hp')),
        'speed': _format_speed(srd),
        'initiative': initiative,
        'proficiency_bonus': _fmt_mod(srd.get('proficiency_bonus', 2)),
        'abilities': abilities,
        'skills': skills,
        'vulnerabilities': vulnerabilities,
        'resistances': resistances,
        'immunities': immunities,
        'condition_immunities': cond_immunities,
        'senses': _format_senses(srd),
        'traits': traits,
        'actions': actions,
        'bonus_actions': bonus_actions,
        'reactions': reactions,
    }
    # Monsters with an official stat block show its wording; class-built enemies (the orcs,
    # Orrin Valecourt) and the steed have none and keep the assembled text above.
    official = official_texts().get(str(srd.get('id') or ''))
    if official:
        block.update(
            kind=official['kind'],
            speed=official['speed'],
            skills=[s for s in official.get('skills', '').split(', ') if s],
            senses=official['senses'].split('; '),
            languages=official['languages'],
            cr=official['cr'],
            gear=official.get('gear', ''),
            **{part: official.get(part, []) for part in ('traits', 'actions', 'bonus_actions', 'reactions')},
        )
    return block


def monster_stats_visible(payload: dict, monster_ai: str | None = None) -> bool:
    """True on Easy/Medium or when the player controls monsters; False on Hard AI."""
    setup = payload.get('setup') if isinstance(payload.get('setup'), dict) else {}
    control = setup.get('monster_control', 'ai')
    if control == 'manual':
        return True
    ai = setup.get('monster_ai') or monster_ai or 'native'
    return ai != 'tactical_preview'


_HIDDEN_MONSTER_KEYS = ('hp', 'max_hp', 'ac', 'sheet', 'stat_block', 'climb_speed', 'speed', 'initiative_bonus')


def _process_unit(u: dict, show_stats: bool, max_hp_index: dict[str, int]) -> None:
    if not isinstance(u, dict) or u.get('team') != 'monsters':
        return
    uid = u.get('id')
    hp = u.get('hp')
    max_hp = u.get('max_hp') or (max_hp_index.get(uid) if uid else None)
    if max_hp is None:
        srd = resolve_srd_record(u)
        max_hp = srd.get('max_hp') if srd else 1
    if uid and u.get('max_hp') is not None:
        max_hp_index[uid] = u['max_hp']
    status, ratio = health_status_for(hp if hp is not None else max_hp, max_hp, u.get('alive', True))
    u['hp_status'] = status
    u['hp_ratio'] = ratio
    if show_stats:
        u['stats_hidden'] = False
        sb = build_stat_block(u)
        if sb is not None:
            u['stat_block'] = sb
    else:
        u['stats_hidden'] = True
        for k in _HIDDEN_MONSTER_KEYS:
            u.pop(k, None)


def apply_monster_visibility(payload: dict, monster_ai: str | None = None) -> dict:
    """Enrich wire payload with SRD monster stat blocks or redact monster stats on Hard."""
    if not isinstance(payload, dict):
        return payload
    show_stats = monster_stats_visible(payload, monster_ai=monster_ai)
    payload['monster_stats_visible'] = show_stats

    max_hp_index: dict[str, int] = {}
    monster_ids: set[str] = set()
    for u in payload.get('units') or []:
        if isinstance(u, dict) and u.get('team') == 'monsters':
            if u.get('id'):
                monster_ids.add(u['id'])
                if u.get('max_hp') is not None:
                    max_hp_index[u['id']] = u['max_hp']
    setup = payload.get('setup')
    if isinstance(setup, dict):
        for u in setup.get('roster') or []:
            if isinstance(u, dict) and u.get('team') == 'monsters':
                if u.get('id'):
                    monster_ids.add(u['id'])
                    if u.get('max_hp') is not None:
                        max_hp_index[u['id']] = u['max_hp']

    for u in payload.get('units') or []:
        _process_unit(u, show_stats, max_hp_index)
    if isinstance(setup, dict):
        for u in setup.get('roster') or []:
            _process_unit(u, show_stats, max_hp_index)

    if not show_stats:
        for rec in payload.get('timeline') or []:
            if not isinstance(rec, dict):
                continue
            for snap_key in ('before', 'after'):
                snap = rec.get(snap_key)
                if not isinstance(snap, dict):
                    continue
                for su in snap.get('units') or []:
                    if not isinstance(su, dict):
                        continue
                    uid = su.get('id')
                    if su.get('team') == 'monsters' or (uid and uid in monster_ids):
                        mx = su.get('max_hp') or max_hp_index.get(uid, 1)
                        st_word, ratio = health_status_for(su.get('hp', mx), mx, su.get('alive', True))
                        su['hp_status'] = st_word
                        su['hp_ratio'] = ratio
                        su['stats_hidden'] = True
                        for k in _HIDDEN_MONSTER_KEYS:
                            su.pop(k, None)
    return payload

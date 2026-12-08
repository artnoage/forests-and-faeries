//! Rule 34 Paladin mechanics (SRD 5.2.1, pp. 53–56).

use crate::content::{Ability, Dmg, SpellId};
use crate::effects::{EffKey, HookEv, HookKind, ObjKind};
use crate::engine::{Act, Fight, St};
use crate::reactions::{AttackContinuation, DecisionClass, PendingDecision, PendingWindowKind, ReactionOption};
use crate::spells::Cast;
use crate::tape::Ev;
use crate::web_events::{fmt_dice_roll, fmt_save_info, SaveOutcome, WebEv};

const POISON_CURE_COST: u8 = 5;
const SMITES: [SpellId; 3] = [SpellId::DivineSmite, SpellId::SearingSmite, SpellId::ShiningSmite];

/// A held copy is zero. Spare copies of the same kind keep distinct serials
/// until they leave the creature's inventory.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub struct WeaponHandle {
    pub gear: u8,
    pub copy: i32,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct SacredAttack {
    pub weapon: WeaponHandle,
    pub activate: bool,
    pub radiant: bool,
}

impl SacredAttack {
    pub fn key(self) -> &'static str {
        match (self.activate, self.radiant) {
            (true, true) => "imbue_radiant",
            (true, false) => "imbue_weapon",
            (false, true) => "radiant",
            (false, false) => "weapon",
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct WeaponImbuement {
    weapon: WeaponHandle,
    until: i32,
}

#[derive(Clone, Copy, Debug)]
struct MagicWeaponEffect {
    imbuement: WeaponImbuement,
    caster: usize,
    bonus: i32,
}

#[derive(Clone, Debug, Default)]
pub(crate) struct WeaponState {
    spares: Vec<WeaponHandle>,
    sacred: Option<WeaponImbuement>,
    magic: Vec<MagicWeaponEffect>,
}

impl SpellId {
    pub(crate) fn is_post_hit_smite(self) -> bool {
        SMITES.contains(&self)
    }
}

pub(crate) enum SmiteResult {
    Declined,
    Pending,
    Chosen(SmiteHit),
}

pub(crate) struct SmiteHit {
    spell: SpellId,
    at_level: i32,
    pub damage: i32,
    pub damage_type: Dmg,
    dice: Vec<i32>,
    sides: i32,
}

impl SmiteHit {
    pub(crate) fn damage_detail(&self, web: bool) -> Option<String> {
        web.then(|| format!("{}: {}", self.spell.name(),
            fmt_dice_roll(self.sides, &self.dice, 0, false, self.damage)))
    }
}

fn smite_key(spell: SpellId, level: i32, free: bool) -> String {
    format!("{}:l{}:{}", spell.key(), level, if free { "free" } else { "slot" })
}

impl Fight {
    fn r34_weapon_state(&mut self, source: usize) -> &mut WeaponState {
        let unit = &mut self.units[source];
        unit.weapon_state.get_or_insert_with(|| {
            let spares = unit.t.spares.iter().zip(&unit.spares).flat_map(|(&(gear, _), &count)| {
                (1..=count).map(move |copy| WeaponHandle { gear, copy })
            }).collect();
            Box::new(WeaponState { spares, ..Default::default() })
        })
    }

    pub(crate) fn r34_weapon_label(&self, holder: usize, weapon: WeaponHandle) -> String {
        let name = &self.units[holder].t.gear[weapon.gear as usize].0;
        format!("{} ({})", name, if weapon.copy == 0 { "held".into() } else { format!("spare {}", weapon.copy) })
    }

    fn r34_weapon_handles(&self, holder: usize, mut visit: impl FnMut(WeaponHandle)) {
        let unit = &self.units[holder];
        for gear in 0..unit.t.gear.len() as u8 {
            if unit.t.attacks.iter().any(|a| a.item == Some(gear)) && unit.gear_off & (1 << gear) == 0 {
                visit(WeaponHandle { gear, copy: 0 });
            }
        }
        if let Some(state) = unit.weapon_state.as_ref() {
            for &handle in &state.spares { visit(handle); }
        } else {
            for (&(gear, _), &count) in unit.t.spares.iter().zip(&unit.spares) {
                for copy in 1..=count { visit(WeaponHandle { gear, copy }); }
            }
        }
    }

    pub(crate) fn r34_magic_weapon_bonus(&self, holder: usize, weapon: WeaponHandle) -> i32 {
        if self.rule_version < 37 {
            return 0;
        }
        self.units[holder].weapon_state.as_ref().and_then(|state| {
            state.magic.iter().find(|effect| effect.imbuement.weapon == weapon && self.gt() < effect.imbuement.until)
        }).map_or(0, |effect| effect.bonus)
    }

    pub(crate) fn r34_magic_weapon_candidates(
        &self, caster: usize, level: i32, free: bool, out: &mut Vec<Act>,
    ) {
        for holder in 0..self.units.len() {
            if !self.allies(caster, holder) || !self.lay_on_hands_in_reach(caster, holder) || !self.can_see(caster, holder) {
                continue;
            }
            self.r34_weapon_handles(holder, |weapon| {
                if self.r34_magic_weapon_bonus(holder, weapon) == 0 {
                    out.push(Act::MagicWeapon { holder, weapon, level, free });
                }
            });
        }
    }

    pub(crate) fn r34_cast_magic_weapon(
        &mut self, caster: usize, holder: usize, weapon: WeaponHandle, level: i32, free: bool,
    ) {
        let spell = SpellId::MagicWeapon;
        if !self.can_cast(caster, spell) || self.units[caster].incapacitated()
            || !self.units[caster].t.caster.as_ref().is_some_and(|s| s.spells.contains(&spell))
            || !self.cast_payments(caster, spell).contains(&(level, free))
            || !self.allies(caster, holder)
            || !self.lay_on_hands_in_reach(caster, holder) || !self.can_see(caster, holder)
            || self.r34_magic_weapon_bonus(holder, weapon) > 0
        {
            return;
        }
        let mut owns_weapon = false;
        self.r34_weapon_handles(holder, |held| owns_weapon |= held == weapon);
        if !owns_weapon {
            return;
        }
        self.consume_spell(caster, &Cast {
            spell, at_level: level, free, targets: vec![holder], multi: false, point: None,
            mm: None, heightened_target: None, dt: None, cmd: None, hex_ability: None,
        });
        self.resolve_trigger(caster, HookEv::SpellCast);
        let now = self.gt();
        for unit in &mut self.units {
            if let Some(state) = unit.weapon_state.as_mut() {
                state.magic.retain(|effect| effect.caster != caster && effect.imbuement.until > now);
            }
        }
        self.r34_weapon_state(holder).magic.push(MagicWeaponEffect {
            imbuement: WeaponImbuement { weapon, until: now + 3600 },
            caster,
            bonus: if level >= 6 { 3 } else if level >= 3 { 2 } else { 1 },
        });
        self.emit_web(WebEv::StatusEffectApplied {
            src: caster, tgt: holder,
            message: format!("receives Magic Weapon on {}", self.r34_weapon_label(holder, weapon)),
        });
    }

    fn r34_sacred_weapon(&self, source: usize) -> Option<WeaponHandle> {
        if self.rule_version < 37 {
            return None;
        }
        let unit = &self.units[source];
        let entry = unit.weapon_state.as_ref()?.sacred?;
        (self.gt() < entry.until && unit.gear_off & (1 << entry.weapon.gear) == 0)
            .then_some(entry.weapon)
    }

    pub(crate) fn r34_sacred_weapon_active(&self, source: usize, weapon: WeaponHandle) -> bool {
        self.r34_sacred_weapon(source) == Some(weapon)
    }

    pub(crate) fn r34_sacred_weapon_attack_bonus(&self, source: usize, weapon: WeaponHandle) -> i32 {
        if self.r34_sacred_weapon_active(source, weapon) {
            crate::content::ability_mod(self.units[source].t.abil[Ability::Cha.idx()]).max(1)
        } else {
            0
        }
    }

    pub(crate) fn r34_default_weapon_handle(&self, source: usize, atk: usize) -> Option<WeaponHandle> {
        if self.rule_version < 37 {
            return None;
        }
        let unit = &self.units[source];
        let def = &unit.t.attacks[atk];
        let gear = def.item?;
        if def.thrown {
            if let Some(state) = unit.weapon_state.as_ref() {
                if let Some(weapon) = state.spares.iter().rev().find(|h| h.gear == gear) {
                    return Some(*weapon);
                }
            } else if let Some(index) = unit.t.spares.iter().position(|&(item, _)| item == gear) {
                return Some(WeaponHandle { gear, copy: unit.spares[index] });
            }
        }
        Some(WeaponHandle { gear, copy: 0 })
    }

    fn r34_can_imbue_weapon(&self, source: usize, atk: usize) -> bool {
        let unit = &self.units[source];
        let def = &unit.t.attacks[atk];
        self.rule_version >= 37 && unit.t.sacred_weapon && unit.cd > 0 && unit.action > 0
            && unit.extra_attacks_remaining == 0 && !def.bonus_action && !def.thrown
            && def.melee_type && def.item.is_some()
    }

    pub(crate) fn r34_sacred_attack_candidates(&self, source: usize, atk: usize, target: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 || !self.units[source].t.sacred_weapon {
            return;
        }
        let def = &self.units[source].t.attacks[atk];
        let Some(gear) = def.item else { return; };
        let weapon = WeaponHandle { gear, copy: 0 };
        if self.r34_can_imbue_weapon(source, atk) {
            for radiant in [false, true] {
                out.push(Act::SacredWeaponAttack { atk, target, choice: SacredAttack { weapon, activate: true, radiant } });
            }
        }
        if self.r34_sacred_weapon_active(source, weapon) {
            out.push(Act::SacredWeaponAttack {
                atk, target, choice: SacredAttack { weapon, activate: false, radiant: true },
            });
            if def.thrown && self.r34_default_weapon_handle(source, atk) != Some(weapon) {
                out.push(Act::SacredWeaponAttack {
                    atk, target, choice: SacredAttack { weapon, activate: false, radiant: false },
                });
            }
        }
    }

    pub(crate) fn r34_sacred_blind_attack_candidates(
        &self, source: usize, atk: usize, square: crate::map::Pos, out: &mut Vec<Act>,
    ) {
        if self.rule_version < 37 || !self.units[source].t.sacred_weapon {
            return;
        }
        let def = &self.units[source].t.attacks[atk];
        let Some(gear) = def.item else { return; };
        let weapon = WeaponHandle { gear, copy: 0 };
        if self.r34_can_imbue_weapon(source, atk) {
            for radiant in [false, true] {
                out.push(Act::SacredBlindAttack {
                    atk, square, choice: SacredAttack { weapon, activate: true, radiant },
                });
            }
        }
        if self.r34_sacred_weapon_active(source, weapon) {
            out.push(Act::SacredBlindAttack {
                atk, square, choice: SacredAttack { weapon, activate: false, radiant: true },
            });
            if def.thrown && self.r34_default_weapon_handle(source, atk) != Some(weapon) {
                out.push(Act::SacredBlindAttack {
                    atk, square, choice: SacredAttack { weapon, activate: false, radiant: false },
                });
            }
        }
    }

    pub(crate) fn r34_activate_or_validate_sacred_weapon_blind(
        &mut self, source: usize, atk: usize, choice: SacredAttack,
    ) -> bool {
        if self.rule_version < 37 || !self.can_attack(source, atk)
            || !self.units[source].conscious()
            || self.units[source].incapacitated()
        {
            return false;
        }
        let def = &self.units[source].t.attacks[atk];
        if def.item != Some(choice.weapon.gear) || choice.weapon.copy != 0 {
            return false;
        }
        if choice.activate {
            if !self.r34_can_imbue_weapon(source, atk) {
                return false;
            }
            self.units[source].cd -= 1;
            let until = self.gt() + 600;
            self.r34_weapon_state(source).sacred = Some(WeaponImbuement { weapon: choice.weapon, until });
        } else if !self.r34_sacred_weapon_active(source, choice.weapon) {
            return false;
        }
        true
    }

    pub(crate) fn r34_activate_or_validate_sacred_weapon(
        &mut self, source: usize, atk: usize, target: usize, choice: SacredAttack,
    ) -> bool {
        if self.rule_version < 37 || !self.can_attack(source, atk)
            || self.units.get(target).is_none_or(|u| u.dead())
            || !self.can_see(source, target) || !self.units[source].conscious()
            || self.units[source].incapacitated()
        {
            return false;
        }
        let def = &self.units[source].t.attacks[atk];
        if def.item != Some(choice.weapon.gear) || choice.weapon.copy != 0
            || self.feet(source, target) > def.range_max
        {
            return false;
        }
        if choice.activate {
            if !self.r34_can_imbue_weapon(source, atk) {
                return false;
            }
            self.units[source].cd -= 1;
            let until = self.gt() + 600;
            self.r34_weapon_state(source).sacred = Some(WeaponImbuement { weapon: choice.weapon, until });
        } else if !self.r34_sacred_weapon_active(source, choice.weapon) {
            return false;
        }
        true
    }

    pub(crate) fn r34_can_dismiss_sacred_weapon(&self, source: usize) -> bool {
        self.r34_sacred_weapon(source).is_some()
    }

    pub(crate) fn r34_end_sacred_weapon(&mut self, source: usize) {
        if self.rule_version >= 37 {
            if let Some(state) = self.units[source].weapon_state.as_mut() {
                state.sacred = None;
            }
        }
    }

    pub(crate) fn r34_sacred_weapon_light(&self, pos: crate::map::Pos) -> u8 {
        let mut light = 0;
        for source in 0..self.units.len() {
            if self.r34_sacred_weapon(source).is_some() {
                for origin in self.unit_cells(source) {
                    let distance = self.square_distance(origin, pos);
                    if distance <= 8 && self.clear_effect(origin, pos) {
                        if distance <= 4 { return 2; }
                        light = 1;
                    }
                }
            }
        }
        light
    }

    pub(crate) fn r34_throw_weapon(&mut self, source: usize, weapon: WeaponHandle) {
        if weapon.copy == 0 {
            self.units[source].gear_off |= 1 << weapon.gear;
            if self.r34_weapon_state(source).sacred.is_some_and(|entry| entry.weapon == weapon) {
                self.r34_end_sacred_weapon(source);
            }
            self.notes.thrown_held += 1;
        } else {
            let state = self.r34_weapon_state(source);
            let Some(copy) = state.spares.iter().position(|h| *h == weapon) else { return; };
            state.spares.remove(copy);
            let unit = &mut self.units[source];
            if let Some(index) = unit.t.spares.iter().position(|&(gear, _)| gear == weapon.gear) {
                unit.spares[index] -= 1;
                self.notes.thrown_spare += 1;
            }
        }
    }

    pub(crate) fn can_divine_sense(&self, source: usize) -> bool {
        let unit = &self.units[source];
        self.rule_version >= 37 && unit.t.divine_sense && unit.cd > 0 && unit.bonus > 0
            && unit.conscious() && !unit.incapacitated()
    }

    pub(crate) fn do_divine_sense(&mut self, source: usize) {
        if self.can_divine_sense(source) {
            let until = self.gt() + 600;
            let unit = &mut self.units[source];
            unit.bonus -= 1;
            unit.cd -= 1;
            unit.divine_sense_until = Some(until);
            self.log_status(source, source, |f| {
                let sensed: Vec<String> = (0..f.units.len()).filter(|&t| t != source)
                    .filter_map(|t| f.divine_sense_type(source, t).map(|kind| {
                        let (x, y) = f.units[t].pos;
                        format!("{} {kind} at [{x}, {y}]", if kind == "undead" { "an" } else { "a" })
                    })).collect();
                format!("senses {} within 60 ft", if sensed.is_empty() { "no Celestial, Fiend or Undead".into() } else { sensed.join(", ") })
            });
        }
    }

    pub(crate) fn divine_sense_active(&self, source: usize) -> bool {
        let unit = &self.units[source];
        self.rule_version >= 37 && !unit.incapacitated()
            && unit.divine_sense_until.is_some_and(|until| self.gt() < until)
    }

    pub(crate) fn divine_sense_type(&self, source: usize, target: usize) -> Option<&'static str> {
        let unit = &self.units[target];
        if !self.divine_sense_active(source) || unit.dead() || self.feet(source, target) > 60 {
            return None;
        }
        if unit.t.celestial { Some("celestial") }
        else if unit.t.fiend { Some("fiend") }
        else if unit.t.undead { Some("undead") }
        else { None }
    }

    pub(crate) fn r34_post_hit_smite(&mut self, hit: AttackContinuation) -> SmiteResult {
        let src = hit.attacker;
        let target = hit.final_target;
        if self.order.is_empty() || self.current() != src || self.units[target].dead()
            || self.r37_in_silence(src)
            || !self.decision_budget_valid(src, DecisionClass::PostHitBonusAction)
        {
            return SmiteResult::Declined;
        }
        let Some(caster) = self.units[src].t.caster.as_ref() else { return SmiteResult::Declined; };
        let mut available = Vec::new();
        for spell in SMITES {
            if caster.spells.contains(&spell) {
                available.extend(self.cast_payments(src, spell).into_iter()
                    .map(|(level, free)| (spell, level, free)));
            }
        }
        if available.is_empty() {
            return SmiteResult::Declined;
        }
        let options: Vec<_> = available.iter().map(|&(spell, level, free)| ReactionOption {
            id: smite_key(spell, level, free),
            label: format!("{} (Level {level})", spell.name()),
            detail: if free {
                "Bonus Action + Paladin’s Smite free use".into()
            } else {
                format!("Bonus Action + level {level} spell slot")
            },
            blocks_attack: None,
            kind: spell.key().into(),
        }).collect();
        let key = "post_hit_smite";
        let src_id = self.units[src].id.clone();
        let choice = if let Some(reply) = self.take_replayed_reply(src, key) {
            reply
        } else if let Some(Ev::Dec { ctx, who, chosen, .. }) = self.trace.peek() {
            if ctx == key && *who == src_id { chosen.clone() } else { "decline".into() }
        } else if self.is_interactive_reactor(src) {
            let mut options = options.clone();
            let mut decline = ReactionOption::decline("Decline");
            decline.detail = "Keep your Bonus Action and spell resources".into();
            options.push(decline);
            self.open_pending_decision(PendingDecision {
                window_id: 0,
                window_key: key.into(),
                class: DecisionClass::PostHitBonusAction,
                actor: src,
                active_turn_idx: hit.original_turn_idx,
                title: "Smite on hit".into(),
                prompt: "Your attack hit. Spend your Bonus Action to cast a smite?".into(),
                trigger_unit: Some(target),
                options,
                decline_label: "Decline".into(),
                can_decline: true,
                kind: PendingWindowKind::PostHitSmiteOffer { continuation: hit },
            });
            return SmiteResult::Pending;
        } else if hit.rolled_weapon_damage < self.units[target].hp + self.units[target].temp_hp {
            options.iter().zip(&available).find(|(_, (spell, _, _))| {
                let kind = if *spell == SpellId::SearingSmite { Dmg::Fire } else { Dmg::Radiant };
                !self.damage_immune(target, kind)
            }).map_or_else(|| "decline".into(), |(option, _)| option.id.clone())
        } else {
            "decline".into()
        };
        if self.trace.on() {
            self.trace.emit(Ev::Dec {
                ctx: key.into(), who: src_id,
                cands: options.iter().map(|option| option.id.clone()).collect(),
                scores: Vec::new(), order: Vec::new(), adj: Vec::new(),
                chosen: choice.clone(), multi_sort: false, ext: None,
            });
        }
        let Some((spell, at_level, free)) = options.iter().position(|o| o.id == choice)
            .map(|idx| available[idx]) else { return SmiteResult::Declined; };

        let (count, sides, damage_type, tag) = match spell {
            SpellId::DivineSmite => (1 + at_level + i32::from(self.units[target].t.fiend || self.units[target].t.undead),
                8, Dmg::Radiant, "spells.divine_smite"),
            SpellId::SearingSmite => (at_level, 6, Dmg::Fire, "spells.searing_smite"),
            SpellId::ShiningSmite => (at_level, 6, Dmg::Radiant, "spells.shining_smite"),
            _ => unreachable!("only a smite can be chosen in the post-hit window"),
        };
        // logged here, so that it stands before the hit and what the hit causes
        self.log_status(src, target, |_| format!("is the target of {{src}}'s {} (Bonus Action and {})", spell.name(),
            if free { "Paladin’s Smite free use".to_string() } else { format!("level {at_level} spell slot") }));
        let dice = self.roll_dice(src, tag, count * if hit.is_crit { 2 } else { 1 }, sides);
        self.consume_spell(src, &Cast {
            spell, at_level, free, targets: vec![target], multi: false, point: None,
            mm: None, heightened_target: None, dt: None, cmd: None, hex_ability: None,
        });
        self.resolve_trigger(src, HookEv::SpellCast);
        if spell.concentration() {
            if let Some(prior) = self.units[src].concentration {
                let old = &self.objs[prior as usize];
                let event = WebEv::ConcentrationReplaced { caster: src, prior: old.spell, label: old.conc_label() };
                self.dismiss_effect(src, prior);
                self.emit_web(event);
            }
        }
        SmiteResult::Chosen(SmiteHit { spell, at_level, damage: dice.iter().sum(), damage_type, dice, sides })
    }

    pub(crate) fn r34_commit_smite_effect(&mut self, src: usize, target: usize, hit: &SmiteHit) {
        match hit.spell {
            SpellId::SearingSmite if !self.units[target].dead() => {
                let dc = self.spell_dc_for(src, hit.spell);
                let obj = self.new_obj(hit.spell, ObjKind::SearingSmite { dice: hit.at_level, dc }, src, vec![target], true);
                self.add_casted(src, target, obj, Some(60));
                self.register_effect(target, EffKey::SearingSmite, obj, Some(60));
                self.register_hook(target, HookEv::StartOfTurn, HookKind::SearingSmiteStart, obj, Some(60));
            }
            SpellId::ShiningSmite => {
                let obj = self.new_obj(hit.spell, ObjKind::Spell, src, vec![target], true);
                self.add_casted(src, target, obj, Some(60));
                self.register_effect(target, EffKey::ShiningSmite, obj, Some(60));
                self.concentration_on(src, obj);
            }
            _ => {}
        }
    }

    pub(crate) fn r34_searing_smite_start(&mut self, target: usize, obj: u32) {
        if self.units[target].dead() {
            return;
        }
        let strongest = self.active_effects(target, EffKey::SearingSmite).into_iter()
            .max_by_key(|&id| match self.objs[id as usize].kind {
                ObjKind::SearingSmite { dice, .. } => dice,
                _ => 0,
            });
        if strongest != Some(obj) {
            return;
        }
        let source = self.objs[obj as usize].source;
        let ObjKind::SearingSmite { dice, dc } = self.objs[obj as usize].kind else { return; };
        let rolls = self.roll_dice(source, "spells.searing_smite_ongoing", dice, 6);
        let damage: i32 = rolls.iter().sum();
        let roll_fmt = if self.web_events.is_some() {
            fmt_dice_roll(6, &rolls, 0, false, damage)
        } else {
            String::new()
        };
        let resisted = self.damage_resisted(target, Dmg::Fire);
        let immune = self.damage_immune(target, Dmg::Fire);
        let vulnerable = self.damage_vulnerable(target, Dmg::Fire);
        let tick_idx = self.web_events.as_ref().map(Vec::len);
        self.emit_web(WebEv::SearingSmiteTick {
            src: source,
            tgt: target,
            applied: 0,
            raw: damage,
            roll_fmt,
            resisted,
            immune,
            vulnerable,
        });
        let applied = self.take_damage(target, damage, Dmg::Fire, false, None, Some(source)).unwrap_or(0).max(0);
        if let (Some(idx), Some(buf)) = (tick_idx, &mut self.web_events) {
            if let Some(WebEv::SearingSmiteTick { applied: slot, .. }) = buf.get_mut(idx) {
                *slot = applied;
            }
        }
        if self.units[target].dead() {
            return;
        }
        let (total, roll) = self.save_with_dc(target, Ability::Con, dc, false, 0, true, false, false);
        let passed = total >= dc;
        self.emit_web(WebEv::SpellConditionSave {
            src: source, tgt: target, spell: "Searing Smite",
            save: if passed { SaveOutcome::Made } else { SaveOutcome::Failed },
            save_info: self.web_events.is_some().then(|| fmt_save_info(Ability::Con, Some(&roll), dc)),
            immune: false, afflicted: !passed, effect: "Searing Smite",
        });
        if passed {
            self.dismiss_effect(target, obj);
        }
    }

    pub(crate) fn immune_to_fright(&self, unit: usize) -> bool {
        self.units[unit].t.immune_frightened
            || (self.rule_version >= 37 && self.has_effect(unit, EffKey::Heroism))
    }

    pub(crate) fn r34_apply_heroism(&mut self, caster: usize, targets: Vec<usize>) {
        let temp_hp = self.spell_mod(caster).max(0);
        let obj = self.new_obj(SpellId::Heroism, ObjKind::Heroism { temp_hp }, caster, targets.clone(), true);
        self.concentration_on(caster, obj);
        for target in targets {
            self.add_casted(caster, target, obj, Some(60));
            self.register_effect(target, EffKey::Heroism, obj, Some(60));
            self.register_hook(target, HookEv::StartOfTurn, HookKind::HeroismStart, obj, Some(60));
            let unit = &mut self.units[target];
            unit.frightened_by.clear();
            unit.source_fear.clear();
            unit.remove_status(St::Frightened);
        }
    }

    pub(crate) fn r34_heroism_start(&mut self, unit: usize, obj: u32) {
        if self.units[unit].dead() || self.objs[obj as usize].ended {
            return;
        }
        if let ObjKind::Heroism { temp_hp } = self.objs[obj as usize].kind {
            self.units[unit].temp_hp = self.units[unit].temp_hp.max(temp_hp);
        }
    }

    fn paladin_can_lay_on_hands(&self, source: usize) -> bool {
        self.rule_version >= 37
            && self.units.get(source).is_some_and(|unit| {
                unit.conscious() && !unit.incapacitated() && unit.bonus > 0
                    && unit.lay_on_hands_remaining > 0
            })
    }

    pub(crate) fn lay_on_hands_in_reach(&self, source: usize, target: usize) -> bool {
        self.units.get(target).is_some_and(|unit| !unit.dead())
            && (source == target || self.unit_cells(source).any(|origin| {
                self.unit_cells(target).any(|end| {
                    self.square_distance(origin, end) <= 1 && self.clear_effect(origin, end)
                })
            }))
    }

    fn lay_on_hands_missing_hp(&self, target: usize) -> u8 {
        if self.units[target].cursed {
            return 0;
        }
        (self.max_hp_of(target) - self.units[target].hp).clamp(0, i32::from(u8::MAX)) as u8
    }

    pub(crate) fn lay_on_hands_candidates(&self, source: usize, out: &mut Vec<Act>) {
        if !self.paladin_can_lay_on_hands(source) {
            return;
        }
        let remaining = self.units[source].lay_on_hands_remaining;
        for target in 0..self.units.len() {
            if !self.lay_on_hands_in_reach(source, target) {
                continue;
            }
            let missing = self.lay_on_hands_missing_hp(target);
            out.extend((1..=missing.min(remaining))
                .map(|heal| Act::LayOnHands { target, heal, cure_poison: false }));
            if remaining >= POISON_CURE_COST && self.units[target].poisoned() {
                out.extend((0..=missing.min(remaining - POISON_CURE_COST))
                    .map(|heal| Act::LayOnHands { target, heal, cure_poison: true }));
            }
        }
    }

    pub(crate) fn do_lay_on_hands(
        &mut self, source: usize, target: usize, heal: u8, cure_poison: bool,
    ) {
        if !self.paladin_can_lay_on_hands(source) || !self.lay_on_hands_in_reach(source, target) {
            return;
        }
        let spend = u16::from(heal) + if cure_poison { u16::from(POISON_CURE_COST) } else { 0 };
        if spend == 0 || spend > u16::from(self.units[source].lay_on_hands_remaining)
            || heal > self.lay_on_hands_missing_hp(target)
            || (cure_poison && !self.units[target].poisoned())
        {
            return;
        }

        self.units[source].lay_on_hands_remaining -= spend as u8;
        self.units[source].bonus -= 1;
        if heal > 0 {
            self.heal(target, i32::from(heal));
        }
        if cure_poison {
            self.cure_poisoned(target);
        }
    }

    /// End the Poisoned condition and what lasts only "while Poisoned": a
    /// homunculus's victim wakes up.
    pub(crate) fn cure_poisoned(&mut self, target: usize) {
        self.units[target].stench_poison.clear();
        self.units[target].remove_status(St::Poisoned);
        for effect in self.active_effects(target, EffKey::RayOfSickness) {
            self.dismiss_effect(target, effect);
        }
        if self.rule_version >= 37 {
            let unit = &mut self.units[target];
            unit.cunning_strike_poison.clear();
            unit.homunculus_poison_from = None;
            if std::mem::take(&mut unit.homunculus_sleep) && unit.hp > 0 {
                unit.remove_status(St::Unconscious);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use std::sync::Arc;

    use super::*;
    use crate::content::{ContentPool, TemplateRef};
    use crate::map::{Grid, Pos};
    use crate::tape::Placement;
    use crate::trace::Trace;

    fn fight(rows: &[&str], target_pos: Pos, rule: i32) -> Fight {
        let units = ["guy".to_owned(), "skeleton-1".to_owned()];
        let places = [
            Placement { id: units[0].clone(), x: 1, y: 1 },
            Placement { id: units[1].clone(), x: target_pos.0, y: target_pos.1 },
        ];
        let rows: Vec<_> = rows.iter().map(|row| row.to_string()).collect();
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let mut f = Fight::on_map(ContentPool::global(), grid, &units, &places, 30, Trace::free(1)).unwrap();
        f.order = vec![0, 1];
        f.set_rule_version(rule);
        f.units[0].action = 1;
        f.units[0].bonus = 1;
        f.units[0].lay_on_hands_remaining = 10;
        f
    }

    fn cast_paladin(f: &mut Fight) {
        let pool = ContentPool::global();
        let mut template = (*f.units[0].t).clone();
        let mut caster = pool.template(pool.tid("elion").unwrap()).caster.clone().unwrap();
        caster.spells = [SMITES.as_slice(), &[SpellId::Heroism, SpellId::DivineFavor, SpellId::MagicWeapon]].concat();
        caster.slots = [0, 4, 2, 0];
        caster.ability = Ability::Cha;
        template.abil[Ability::Cha.idx()] = 14;
        template.divine_sense = true;
        template.sacred_weapon = true;
        f.units[0].cd = 2;
        f.units[0].slots = caster.slots;
        f.units[0].free_casts = vec![SpellId::DivineSmite];
        template.caster = Some(caster);
        f.units[0].t = TemplateRef::from_arc(Arc::new(template));
    }

    #[test]
    fn smite_choice_can_resume_after_the_attack_with_no_reaction_or_slot_available() {
        let mut f = fight(&["....."; 4], (2, 1), crate::engine::CURRENT_RULE_VERSION);
        cast_paladin(&mut f);
        let atk = f.units[0].t.attacks.iter().position(|a| a.melee_type && a.item.is_some()).unwrap();
        f.web_human_reactions = true;
        f.units[0].reaction = 0;
        f.units[0].last_slot_turn = Some((f.round, f.turn_idx));
        f.units[1].add_status(St::Paralyzed);
        let mut target = (*f.units[1].t).clone();
        target.ac = 1;
        target.max_hp = 100;
        f.units[1].t = TemplateRef::from_arc(Arc::new(target));
        f.units[1].hp = 100;
        let attack = Act::Attack { atk, target: 1, reaction: false };
        let original = f.clone();
        f.execute_action(0, &attack);
        let prompt = f.pending_decision.as_ref().unwrap();
        assert_eq!(prompt.class, DecisionClass::PostHitBonusAction);
        assert_eq!(prompt.options.len(), 2);
        assert_eq!(prompt.options[0].id, "divine_smite:l1:free");
        let window = prompt.window_id;
        assert!(f.answer_pending_decision(window, "divine_smite:l1:slot").is_err());
        assert_eq!(f.units[0].bonus, 1);
        assert!(f.answer_pending_decision(window, "divine_smite:l1:free").unwrap());
        assert!(f.pending_decision.is_none());
        assert_eq!(f.units[0].bonus, 0);
        assert_eq!(f.units[0].reaction, 0);
        assert_eq!(f.units[0].slots, [0, 4, 2, 0]);
        assert!(f.units[0].free_casts.is_empty());

        let mut declined = original;
        declined.execute_action(0, &attack);
        let window = declined.pending_decision.as_ref().unwrap().window_id;
        assert!(!declined.answer_pending_decision(window, "decline").unwrap());
        assert_eq!(declined.units[0].bonus, 1);
        assert_eq!(declined.units[0].free_casts, [SpellId::DivineSmite]);
        assert!(f.units[1].hp < declined.units[1].hp);
    }

    #[test]
    fn heroism_grants_temp_hp_on_the_targets_turn_without_replacing_more() {
        let mut f = fight(&["....."; 4], (2, 1), crate::engine::CURRENT_RULE_VERSION);
        cast_paladin(&mut f);
        f.apply_timed_fear(0, 1, 60, false);
        assert!(f.units[0].has(St::Frightened));
        f.r34_apply_heroism(0, vec![0, 1]);
        assert!(f.units.iter().all(|u| !u.has(St::Frightened) && u.temp_hp == 0));
        f.apply_timed_fear(0, 1, 60, false);
        assert!(!f.units[0].has(St::Frightened));
        f.units[0].temp_hp = 5;
        f.resolve_trigger(0, HookEv::StartOfTurn);
        f.resolve_trigger(1, HookEv::StartOfTurn);
        assert_eq!(f.units[0].temp_hp, 5);
        assert_eq!(f.units[1].temp_hp, 2);
        let spell = f.units[0].concentration.unwrap();
        f.dismiss_effect(0, spell);
        f.units[1].temp_hp = 0;
        f.resolve_trigger(1, HookEv::StartOfTurn);
        assert_eq!(f.units[1].temp_hp, 0);
        assert!(!f.immune_to_fright(0));
    }

    #[test]
    fn divine_sense_reports_the_hidden_undead_without_making_it_visible() {
        let mut f = fight(&[".....", "..H..", ".H...", "....."], (2, 2), crate::engine::CURRENT_RULE_VERSION);
        cast_paladin(&mut f);
        assert!(!f.can_see(0, 1));
        assert_eq!(f.divine_sense_type(0, 1), None);
        f.do_divine_sense(0);
        assert_eq!(f.divine_sense_type(0, 1), Some("undead"));
        assert!(!f.can_see(0, 1));
        assert_eq!(f.units[0].cd, 1);
        assert_eq!(f.units[0].bonus, 0);
        assert_eq!(f.units[0].action, 1);
        f.units[0].add_status(St::Incapacitated);
        f.expire_timed_conditions();
        f.units[0].remove_status(St::Incapacitated);
        assert_eq!(f.divine_sense_type(0, 1), None);
    }

    #[test]
    fn sacred_weapon_can_be_replaced_and_magic_weapon_keeps_the_chosen_copy() {
        let mut f = fight(&["............."; 4], (2, 1), crate::engine::CURRENT_RULE_VERSION);
        cast_paladin(&mut f);
        let atk = f.units[0].t.attacks.iter().position(|a| a.melee_type && a.item.is_some()).unwrap();
        let gear = f.units[0].t.attacks[atk].item.unwrap();
        let held = WeaponHandle { gear, copy: 0 };
        let spare = WeaponHandle { gear, copy: 1 };
        let mut template = (*f.units[0].t).clone();
        template.spares = vec![(gear, 2)];
        f.units[0].spares = vec![2];
        f.units[0].t = TemplateRef::from_arc(Arc::new(template));
        let boost = SacredAttack { weapon: held, activate: true, radiant: true };
        let ordinary = f.attack_numbers(0, atk).0;
        assert!(f.r34_activate_or_validate_sacred_weapon(0, atk, 1, boost));
        assert_eq!(f.units[0].cd, 1);
        assert_eq!(f.attack_numbers(0, atk).0, ordinary + 2);
        assert_eq!(f.r34_sacred_weapon_light((5, 1)), 2);
        assert_eq!(f.r34_sacred_weapon_light((6, 1)), 1);
        assert_eq!(f.r34_sacred_weapon_light((10, 1)), 0);

        f.r34_cast_magic_weapon(0, 0, spare, 2, false);
        assert_eq!(f.r34_magic_weapon_bonus(0, held), 0);
        assert_eq!(f.r34_magic_weapon_bonus(0, spare), 1);
        assert_eq!(f.r34_magic_weapon_bonus(0, WeaponHandle { gear, copy: 2 }), 0);
        f.r34_throw_weapon(0, WeaponHandle { gear, copy: 2 });
        assert_eq!(f.r34_magic_weapon_bonus(0, spare), 1);
        f.units[0].bonus = 1;
        f.round += 1;
        f.r34_cast_magic_weapon(0, 0, held, 2, false);
        assert_eq!(f.r34_magic_weapon_bonus(0, spare), 0);
        assert_eq!(f.attack_numbers(0, atk).0, ordinary + 3);
        f.r34_throw_weapon(0, held);
        assert_eq!(f.r34_sacred_weapon_light((5, 1)), 0);
    }

    #[test]
    fn lay_on_hands_can_touch_an_unseen_creature_but_cannot_reach_through_a_wall() {
        let mut f = fight(&["....."; 4], (2, 1), crate::engine::CURRENT_RULE_VERSION);
        f.units[1].add_status(St::Invisible);
        f.units[1].hp -= 2;
        assert!(!f.can_see(0, 1));
        assert!(f.available_moves(0).contains(&Act::LayOnHands { target: 1, heal: 2, cure_poison: false }));

        let mut blocked = fight(&[".....", "..H..", ".....", "....."], (3, 1), crate::engine::CURRENT_RULE_VERSION);
        blocked.units[1].hp -= 2;
        assert!(!blocked.available_moves(0).contains(&Act::LayOnHands { target: 1, heal: 2, cure_poison: false }));
    }

    #[test]
    fn lay_on_hands_heals_and_cures_as_a_bonus_action() {
        let mut f = fight(&["....."; 4], (2, 1), crate::engine::CURRENT_RULE_VERSION);
        let max_hp = f.max_hp_of(0);
        f.units[0].hp = max_hp - 6;
        f.units[0].add_status(St::Poisoned);
        f.units[0].add_status(St::Prone);
        let mut choices = Vec::new();
        f.lay_on_hands_candidates(0, &mut choices);
        assert!(choices.iter().any(|a| matches!(a, Act::LayOnHands { target: 0, heal: 5, cure_poison: true })));
        assert!(!choices.iter().any(|a| matches!(a, Act::LayOnHands { target: 0, heal: 6, cure_poison: true })));
        f.do_lay_on_hands(0, 0, 2, true);
        assert_eq!(f.units[0].hp, max_hp - 4);
        assert_eq!(f.units[0].lay_on_hands_remaining, 3);
        assert_eq!(f.units[0].bonus, 0);
        assert_eq!(f.units[0].action, 1);
        assert!(!f.units[0].poisoned());
        assert!(f.units[0].has(St::Prone));
        f.do_lay_on_hands(0, 0, 3, false);
        assert_eq!(f.units[0].hp, max_hp - 4);
    }

    #[test]
    fn lay_on_hands_can_heal_an_undead_enemy_and_respects_cover_and_rules() {
        for (rows, rule, allowed) in [
            (["....."; 4], crate::engine::CURRENT_RULE_VERSION, true),
            ([".....", "..H..", ".H...", "....."], crate::engine::CURRENT_RULE_VERSION, false),
            (["....."; 4], 17, false),
        ] {
            let mut f = fight(&rows, (2, 2), rule);
            let max_hp = f.max_hp_of(1);
            f.units[1].hp = max_hp - 3;
            let mut choices = Vec::new();
            f.lay_on_hands_candidates(0, &mut choices);
            assert_eq!(choices.iter().any(|a| matches!(a, Act::LayOnHands { target: 1, heal: 3, .. })), allowed);
            f.do_lay_on_hands(0, 1, 3, false);
            assert_eq!(f.units[1].hp, if allowed { max_hp } else { max_hp - 3 });
            assert_eq!(f.units[0].lay_on_hands_remaining, if allowed { 7 } else { 10 });
        }
    }

    #[test]
    fn curing_poison_wakes_a_homunculus_victim() {
        let mut f = fight(&["....."; 4], (2, 1), crate::engine::CURRENT_RULE_VERSION);
        cast_paladin(&mut f);
        let u = &mut f.units[0];
        u.add_status(St::Poisoned);
        u.add_status(St::Unconscious);
        u.homunculus_sleep = true;
        u.homunculus_poison_from = Some((0, 10));
        f.cure_poisoned(0); // Lay On Hands and Lesser Restoration
        assert!(f.units[0].conscious() && !f.units[0].poisoned());
        assert_eq!(f.units[0].homunculus_poison_from, None);
    }
}

//! Rule 36 Warlock mechanics — Fiend Patron, levels 1–5 (SRD 5.2.1, pp. 70–76, 127, 130, 137–138).
//!
//! Strictly gated on `self.rule_version >= 36` so Rules 1..35 stay byte-identical.

use crate::content::{ability_mod, Ability, Dmg, SpellId};
use crate::effects::ObjKind;
use crate::engine::{Act, Fight, HitState, WeaponKind};
use crate::spells::Cast;

/// Per-unit mutable Warlock combat state (lazily allocated only when needed).
#[derive(Clone, Debug, Default)]
pub struct WarlockState {
    pub hex_target: Option<usize>,
    pub hex_ability: Option<Ability>,
    /// `(round, active_turn_unit)` when `hex_target` dropped to 0 HP.
    /// Transferring Hex via Bonus Action requires a LATER turn (SRD p. 138).
    pub hex_dropped_turn: Option<(i32, usize)>,
}

/// Ability key string for Hex descriptors (`ab=str`, etc.).
pub fn hex_ability_key(ab: Ability) -> &'static str {
    match ab {
        Ability::Str => "str",
        Ability::Dex => "dex",
        Ability::Con => "con",
        Ability::Int => "int",
        Ability::Wis => "wis",
        Ability::Cha => "cha",
    }
}

pub const ALL_HEX_ABILITIES: [Ability; 6] = [
    Ability::Str,
    Ability::Dex,
    Ability::Con,
    Ability::Int,
    Ability::Wis,
    Ability::Cha,
];

impl Fight {
    /// Lazily access or allocate `WarlockState` for `u`.
    pub(crate) fn r36_warlock_state_mut(&mut self, u: usize) -> &mut WarlockState {
        self.units[u].warlock_state.get_or_insert_with(|| Box::new(WarlockState::default()))
    }

    /// True if `caster` currently has an active Hex marking `target`.
    #[inline]
    pub fn r36_hex_active_on(&self, caster: usize, target: usize) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let Some(ws) = self.units[caster].warlock_state.as_ref() else {
            return false;
        };
        ws.hex_target == Some(target) && self.units[caster].concentration.is_some_and(|c| {
            matches!(self.objs.get(c as usize).map(|o| &o.kind), Some(ObjKind::Hex { .. }))
        })
    }

    /// True if `target` suffers Disadvantage on `ab` ability checks due to any living caster's Hex.
    pub fn r36_hex_disadvantage_on_check(&self, target: usize, ab: Ability) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        self.units.iter().any(|u| {
            !u.dead()
                && u.warlock_state.as_ref().is_some_and(|ws| {
                    ws.hex_target == Some(target) && ws.hex_ability == Some(ab)
                })
                && u.concentration.is_some_and(|id| {
                    matches!(self.objs.get(id as usize).map(|o| &o.kind), Some(ObjKind::Hex { .. }))
                })
        })
    }

    /// Clear `caster`'s Hex tracking when concentration on Hex ends.
    pub(crate) fn r36_clear_hex(&mut self, caster: usize) {
        if let Some(ws) = self.units[caster].warlock_state.as_mut() {
            ws.hex_target = None;
            ws.hex_dropped_turn = None;
        }
    }

    /// Digest helper: `(marked_target_uid, ability_key, can_transfer)` if `u` has active Hex.
    pub(crate) fn r36_hex_digest(&self, u: usize) -> Option<(String, String, bool)> {
        if self.rule_version < 37 {
            return None;
        }
        let has_conc = self.units[u].concentration.is_some_and(|id| {
            matches!(self.objs.get(id as usize).map(|o| &o.kind), Some(ObjKind::Hex { .. }))
        });
        if !has_conc {
            return None;
        }
        let ws = self.units[u].warlock_state.as_ref()?;
        let t = ws.hex_target?;
        let ab = ws.hex_ability.unwrap_or(Ability::Str);
        let can_xfer = self.r36_hex_transfer_window_open(u);
        Some((self.units[t].id.clone(), hex_ability_key(ab).to_string(), can_xfer))
    }

    /// True if `u` has active Hex whose marked target is at 0 HP and the current turn is a LATER turn.
    pub(crate) fn r36_hex_transfer_window_open(&self, u: usize) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let has_conc = self.units[u].concentration.is_some_and(|id| {
            matches!(self.objs.get(id as usize).map(|o| &o.kind), Some(ObjKind::Hex { .. }))
        });
        if !has_conc {
            return false;
        }
        let Some(ws) = self.units[u].warlock_state.as_ref() else {
            return false;
        };
        let Some(t) = ws.hex_target else {
            return false;
        };
        if !self.units[t].dead() && self.units[t].hp > 0 {
            return false;
        }
        if let Some(dropped_key) = ws.hex_dropped_turn {
            let cur_unit = if self.started && !self.order.is_empty() { self.current() } else { u };
            if dropped_key == (self.round, cur_unit) {
                return false;
            }
        }
        true
    }

    /// True if `u` can currently take the Bonus Action to transfer Hex.
    pub fn r36_can_hex_transfer(&self, u: usize) -> bool {
        if self.rule_version < 37 || !self.units[u].conscious() || self.units[u].incapacitated() {
            return false;
        }
        if self.units[u].bonus <= 0 {
            return false;
        }
        if !self.r36_hex_transfer_window_open(u) {
            return false;
        }
        (0..self.units.len()).any(|t| {
            self.units[t].team != self.units[u].team
                && !self.units[t].dead()
                && self.units[t].hp > 0
                && self.feet(u, t) <= 90
                && self.can_see(u, t)
        })
    }

    /// Push all legal `Act::HexTransfer { target }` candidates for `u`.
    pub(crate) fn r36_push_hex_transfer_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if !self.r36_can_hex_transfer(u) {
            return;
        }
        for t in 0..self.units.len() {
            if self.units[t].team != self.units[u].team
                && !self.units[t].dead()
                && self.units[t].hp > 0
                && self.feet(u, t) <= 90
                && self.can_see(u, t)
            {
                out.push(Act::HexTransfer { target: t });
            }
        }
    }

    /// Execute `Act::HexTransfer { target }` (Bonus Action, 0 spell slots).
    pub(crate) fn r36_exec_hex_transfer(&mut self, u: usize, target: usize) {
        self.units[u].bonus = (self.units[u].bonus - 1).max(0);
        let ab = self.units[u]
            .warlock_state
            .as_ref()
            .and_then(|ws| ws.hex_ability)
            .unwrap_or(Ability::Str);
        let prev_target = self.units[u]
            .warlock_state
            .as_ref()
            .and_then(|ws| ws.hex_target);
        let ws = self.r36_warlock_state_mut(u);
        ws.hex_target = Some(target);
        ws.hex_ability = Some(ab);
        ws.hex_dropped_turn = None;
        if let Some(c) = self.units[u].concentration {
            if let Some(old_t) = prev_target {
                for (_, list) in self.units[old_t].effects.iter_mut() {
                    list.retain(|e| e.obj != c);
                }
                self.units[old_t].refresh_effect_mask();
            }
            if let Some(obj) = self.objs.get_mut(c as usize) {
                obj.kind = ObjKind::Hex { target, ability: ab };
                obj.targets = vec![target];
            }
            self.register_effect(target, crate::effects::EffKey::AbilityCheckAdvantageModifier, c, Some(3600));
        }
        if self.web_events.is_some() {
            let msg = format!(
                "{} transfers Hex to {} ({}).",
                self.units[u].t.name,
                self.units[target].t.name,
                hex_ability_key(ab).to_uppercase()
            );
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: target,
                message: msg,
            });
        }
    }

    /// True if `u` has One with Shadows and is standing in Dim Light or Darkness.
    #[inline]
    pub fn r36_one_with_shadows_usable(&self, u: usize) -> bool {
        self.rule_version >= 37
            && self.units[u].t.one_with_shadows
            && self.effective_light_level(self.units[u].pos) < 2
    }

    /// Number of Eldritch Blast beams by character level (SRD 5.2.1 p. 127: 1 / 2 at L5 / 3 at L11 / 4 at L17).
    #[inline]
    pub fn r36_eldritch_blast_beams(&self, u: usize) -> usize {
        let lvl = self.units[u].t.caster.as_ref().map_or(1, |c| c.level);
        if lvl >= 17 {
            4
        } else if lvl >= 11 {
            3
        } else if lvl >= 5 {
            2
        } else {
            1
        }
    }

    /// Apply attack damage (`dmg` of type `dt`), automatically bundling Hex's +1d6 Necrotic
    /// (+2d6 on crit) rider with independent Necrotic Resistance/Immunity into a single
    /// `apply_adjusted_damage` call (SRD 5.2.1 p. 138).
    #[allow(dead_code)]
    pub(crate) fn r36_take_damage_with_hex(
        &mut self,
        attacker: usize,
        target: usize,
        dmg: i32,
        dt: Dmg,
        critical: bool,
        hit_state: Option<&mut HitState>,
    ) -> Option<i32> {
        if self.rule_version < 37 || !self.r36_hex_active_on(attacker, target) {
            return self.take_damage(target, dmg, dt, critical, hit_state, Some(attacker));
        }
        let n_dice = if critical { 2 } else { 1 };
        let rolls = self.roll_dice(attacker, "spells.hex", n_dice, 6);
        let hex_raw: i32 = rolls.iter().sum();

        if self.rule_version >= 37 && self.try_lightning_absorption(target, dmg, dt) {
            return self.take_damage(target, hex_raw, Dmg::Necrotic, critical, hit_state, Some(attacker));
        }

        let was_up = self.units[target].hp > 0;
        let adj_primary = self.adjusted_damage(target, dmg, dt);
        let adj_hex = self.adjusted_damage(target, hex_raw, Dmg::Necrotic);
        if adj_primary.is_none() && adj_hex.is_none() {
            return None;
        }
        let combined = adj_primary.unwrap_or(0) + adj_hex.unwrap_or(0);
        let res = self.apply_adjusted_damage(target, combined, dt, critical, hit_state, Some(attacker));
        if self.rule_version >= 37 && was_up && self.units[target].hp <= 0 && self.pending_decision.is_none() {
            self.dispatch_ready_triggers_ex("goes_down", target, None, Some(attacker));
        }
        res
    }

    /// Called right after `dropped` transitions from `hp_before > 0` to `hp <= 0` (`!already_down`).
    /// 1) Notes Hex target drop turn for later-turn Bonus Action transfer.
    /// 2) Triggers Fiend Patron — Dark One's Blessing (SRD 5.2.1 p. 75).
    pub(crate) fn r36_on_unit_dropped(&mut self, dropped: usize, attacker: Option<usize>) {
        if self.rule_version < 37 {
            return;
        }
        let cur_unit = if self.started && !self.order.is_empty() {
            self.current()
        } else {
            attacker.unwrap_or(dropped)
        };
        let turn_key = (self.round, cur_unit);

        for i in 0..self.units.len() {
            if let Some(ws) = self.units[i].warlock_state.as_mut() {
                if ws.hex_target == Some(dropped) && ws.hex_dropped_turn.is_none() {
                    ws.hex_dropped_turn = Some(turn_key);
                }
            }
        }

        let dropped_team = self.units[dropped].team;
        let n = self.units.len();
        for w in 0..n {
            if w == dropped {
                continue;
            }
            if !self.units[w].t.dark_ones_blessing || self.units[w].t.warlock_level < 3 {
                continue;
            }
            if self.units[w].dead() || self.units[w].hp <= 0 {
                continue;
            }
            if self.units[w].team == dropped_team {
                continue;
            }
            let qualifies = attacker == Some(w) || self.feet(w, dropped) <= 10;
            if !qualifies {
                continue;
            }
            let cha_mod = ability_mod(self.units[w].t.abil[Ability::Cha.idx()]);
            let grant = (cha_mod + self.units[w].t.warlock_level as i32).max(1);
            if grant > self.units[w].temp_hp {
                self.units[w].temp_hp = grant;
                if self.web_events.is_some() {
                    let msg = format!(
                        "{} gains {} Temporary HP from Dark One's Blessing.",
                        self.units[w].t.name, grant
                    );
                    self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                        src: w,
                        tgt: w,
                        message: msg,
                    });
                }
            }
        }
    }

    /// Cast Eldritch Blast (SRD 5.2.1 p. 127): 1–4 ranged spell attack beams (1d10 Force),
    /// +CHA from Agonizing Blast, +10 ft push on Large or smaller from Repelling Blast,
    /// +1d6/+2d6 Necrotic per hitting beam against a Hexed target.
    pub(crate) fn r36_cast_eldritch_blast(&mut self, u: usize, c: &Cast) {
        let agonizing = self.units[u].t.agonizing_blast;
        let repelling = self.units[u].t.repelling_blast;
        let cha_mod = ability_mod(self.units[u].t.abil[Ability::Cha.idx()]);
        let wk = WeaponKind::spell_ranged(120);
        let beams = self.r36_eldritch_blast_beams(u);
        let mut targets = c.targets.clone();
        while targets.len() < beams && !targets.is_empty() {
            targets.push(*targets.last().unwrap());
        }
        targets.truncate(beams);

        struct BeamRes {
            actual_t: usize,
            dismisses: Vec<(usize, u32)>,
            hit: bool,
            crit: bool,
            base_dmg: i32,
            atk_fmt: Option<String>,
            dmg_fmt: Option<String>,
        }
        // Phase 1: resolve every beam's attack & base damage roll (mirrors EldritchBlastSpell.resolve).
        let mut resolved = Vec::with_capacity(targets.len());
        for target in targets {
            let (hit, nat20, dismisses, actual_t, atk_fmt) =
                self.evaluate_spell_attack(u, target, SpellId::EldritchBlast, wk);
            if hit {
                let crit = nat20
                    || (self.feet(u, actual_t) <= 5
                        && (self.units[actual_t].has(crate::engine::St::Paralyzed)
                            || self.units[actual_t].unconscious()));
                let dice_n = if crit { 2 } else { 1 };
                let rolls = self.roll_dice(u, "spells.generic_damage", dice_n, 10);
                let bonus = if agonizing { cha_mod } else { 0 };
                let base_dmg: i32 = rolls.iter().sum::<i32>() + bonus;
                let dmg_fmt = self.web_events.is_some().then(|| {
                    crate::web_events::fmt_dice_roll(10, &rolls, bonus, false, base_dmg)
                });
                resolved.push(BeamRes {
                    actual_t,
                    dismisses,
                    hit: true,
                    crit,
                    base_dmg,
                    atk_fmt,
                    dmg_fmt,
                });
            } else {
                resolved.push(BeamRes {
                    actual_t,
                    dismisses,
                    hit: false,
                    crit: false,
                    base_dmg: 0,
                    atk_fmt,
                    dmg_fmt: None,
                });
            }
        }
        // Phase 2: apply each beam's dismisses, damage (+ Hex rider), and Repelling Blast push in order.
        for beam in resolved {
            for (du, eid) in beam.dismisses {
                self.dismiss_effect(du, eid);
            }
            let actual_t = beam.actual_t;
            let src_pos = self.units[u].pos;
            let tgt_pos = self.units[actual_t].pos;
            if beam.hit {
                let mut hs = HitState::default();
                let applied = self.r37_take_attack_damage_with_riders(
                    u,
                    actual_t,
                    beam.base_dmg,
                    Dmg::Force,
                    beam.crit,
                    false,
                    Some(&mut hs),
                );
                if self.web_events.is_some() {
                    self.emit_web(crate::web_events::WebEv::AttackOutcome {
                        src: u,
                        tgt: Some(actual_t),
                        src_pos,
                        tgt_pos,
                        attack_name: "eldritch_blast",
                        spell_style: Some("eldritch_blast"),
                        ranged_weapon: false,
                        hit: true,
                        crit: beam.crit,
                        reaction: false,
                        save: None,
                        save_info: None,
                        dt: Some(Dmg::Force),
                        raw_damage: beam.base_dmg,
                        applied_damage: applied.unwrap_or(0),
                        resisted: self.damage_resisted(actual_t, Dmg::Force),
                        immune: self.damage_immune(actual_t, Dmg::Force),
                        vulnerable: self.damage_vulnerable(actual_t, Dmg::Force),
                        rage_bonus: 0,
                        atk_roll_fmt: beam.atk_fmt,
                        dmg_roll_fmt: beam.dmg_fmt,
                    });
                }
                // Repelling Blast: push Large or smaller (token_size <= 2) up to 10 ft (2 squares).
                if repelling && !self.units[actual_t].dead() && self.units[actual_t].t.token_size <= 2 {
                    self.r35_push_away(u, actual_t, 2);
                }
            } else if self.web_events.is_some() {
                self.emit_web(crate::web_events::WebEv::AttackOutcome {
                    src: u,
                    tgt: Some(actual_t),
                    src_pos,
                    tgt_pos,
                    attack_name: "eldritch_blast",
                    spell_style: Some("eldritch_blast"),
                    ranged_weapon: false,
                    hit: false,
                    crit: false,
                    reaction: false,
                    save: None,
                    save_info: None,
                    dt: Some(Dmg::Force),
                    raw_damage: 0,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    rage_bonus: 0,
                    atk_roll_fmt: beam.atk_fmt,
                    dmg_roll_fmt: None,
                });
            }
        }
    }

    /// Cast Hex (SRD 5.2.1 p. 138): Bonus Action, 90 ft, Concentration, +1d6 Necrotic on attack hits
    /// + Disadvantage on ability checks with chosen ability.
    pub(crate) fn r36_cast_hex(&mut self, u: usize, c: &Cast) {
        let Some(&target) = c.targets.first() else { return };
        let ab = c.hex_ability.unwrap_or(Ability::Str);
        if let Some(old) = self.units[u].concentration {
            self.dismiss_effect(u, old);
        }
        let obj_id = self.new_obj(
            SpellId::Hex,
            ObjKind::Hex { target, ability: ab },
            u,
            vec![target],
            true,
        );
        self.units[u].concentration = Some(obj_id);
        self.register_effect(u, crate::effects::EffKey::Hex, obj_id, Some(3600));
        self.register_effect(target, crate::effects::EffKey::AbilityCheckAdvantageModifier, obj_id, Some(3600));
        let ws = self.r36_warlock_state_mut(u);
        ws.hex_target = Some(target);
        ws.hex_ability = Some(ab);
        ws.hex_dropped_turn = None;
        if self.web_events.is_some() {
            let msg = format!(
                "{} curses {} with Hex ({} checks).",
                self.units[u].t.name,
                self.units[target].t.name,
                hex_ability_key(ab).to_uppercase()
            );
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: target,
                message: msg,
            });
        }
    }

    /// Cast False Life (SRD 5.2.1 p. 130): Action, Self, 2d4+4 (+5/slot above 1st) Temp HP.
    /// Via Fiendish Vigor (`c.free && fiendish_vigor`): maximized 12 Temp HP with 0 dice & 0 slots!
    pub(crate) fn r36_cast_false_life(&mut self, u: usize, c: &Cast) {
        let maximized = c.free && self.units[u].t.fiendish_vigor;
        let amount = if maximized {
            12
        } else {
            let rolls = self.roll_dice(u, "spells.false_life", 2, 4);
            let dice_sum: i32 = rolls.iter().sum();
            dice_sum + 4 + 5 * (c.at_level - 1).max(0)
        };
        if amount > self.units[u].temp_hp {
            self.units[u].temp_hp = amount;
        }
        if self.web_events.is_some() {
            let msg = format!(
                "{} casts False Life (+{} Temporary HP).",
                self.units[u].t.name, amount
            );
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: u,
                message: msg,
            });
        }
    }

    /// Lowest available spell slot level `>= min_level` for `u` (handles Pact Magic slots `[0,0,2]` / `[0,0,0,2]`).
    pub(crate) fn r36_lowest_slot_at_least(&self, u: usize, min_level: i32) -> Option<i32> {
        let min_l = min_level.max(1) as usize;
        for lvl in min_l..4 {
            if self.units[u].slots[lvl] > 0 {
                return Some(lvl as i32);
            }
        }
        None
    }

    /// Trigger Hellish Rebuke (SRD 5.2.1 p. 137) as a Reaction when `defender` takes HP damage
    /// from visible `attacker` within 60 ft. Called from `apply_adjusted_damage` BEFORE HP reaches 0.
    pub(crate) fn r36_try_hellish_rebuke(&mut self, defender: usize, attacker: usize) {
        if self.rule_version < 37 || self.r36_in_hellish_rebuke {
            return;
        }
        if defender == attacker || !self.units[defender].conscious() || !self.units[defender].has_reaction() {
            return;
        }
        let has_hr = self.units[defender]
            .t
            .caster
            .as_ref()
            .is_some_and(|cs| cs.reaction_spells.contains(&SpellId::HellishRebuke));
        if !has_hr {
            return;
        }
        let Some(slot_lvl) = self.r36_lowest_slot_at_least(defender, 1) else {
            return;
        };
        if self.feet(defender, attacker) > 60 || !self.can_see(defender, attacker) {
            return;
        }
        if self.is_charmed_by(defender, attacker) {
            return;
        }
        if self.units[attacker].dead() || self.units[attacker].hp <= 0 {
            return;
        }

        let hr_act = Act::Spell(Box::new(Cast {
            spell: SpellId::HellishRebuke,
            at_level: slot_lvl,
            free: false,
            targets: vec![attacker],
            multi: false,
            point: None,
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: None,
        }));
        if self.select_reaction(defender, vec![hr_act]).is_none() {
            return;
        }

        self.units[defender].reaction = 0;
        self.units[defender].slots[slot_lvl as usize] -= 1;

        let dc = self.spell_dc_for(defender, SpellId::HellishRebuke);
        let (save_total, save_fmt) = self.save_with_dc(attacker, Ability::Dex, dc, false, 0, true, false, false);
        let saved = save_total >= dc;
        let dice_n = 2 + (slot_lvl - 1).max(0);
        let rolls = self.roll_dice(defender, "spells.generic_damage", dice_n, 10);
        let full_dmg: i32 = rolls.iter().sum();
        let raw_dmg = if saved { full_dmg.div_euclid(2) } else { full_dmg };

        let src_pos = self.units[defender].pos;
        let tgt_pos = self.units[attacker].pos;
        self.r36_in_hellish_rebuke = true;
        let applied = self.take_damage(attacker, raw_dmg, Dmg::Fire, false, None, Some(defender));
        self.r36_in_hellish_rebuke = false;

        if self.web_events.is_some() {
            let dmg_fmt = crate::web_events::fmt_dice_roll(10, &rolls, 0, saved, raw_dmg);
            let save_info = crate::web_events::fmt_save_info(Ability::Dex, Some(&save_fmt), dc);
            self.emit_web(crate::web_events::WebEv::AttackOutcome {
                src: defender,
                tgt: Some(attacker),
                src_pos,
                tgt_pos,
                attack_name: "hellish_rebuke",
                spell_style: Some("hellish_rebuke"),
                ranged_weapon: false,
                hit: true,
                crit: false,
                reaction: true,
                save: Some(crate::web_events::SaveOutcome::from_check(saved, true)),
                save_info: Some(save_info),
                dt: Some(Dmg::Fire),
                raw_damage: raw_dmg,
                applied_damage: applied.unwrap_or(0),
                resisted: self.damage_resisted(attacker, Dmg::Fire),
                immune: self.damage_immune(attacker, Dmg::Fire),
                vulnerable: self.damage_vulnerable(attacker, Dmg::Fire),
                rage_bonus: 0,
                atk_roll_fmt: None,
                dmg_roll_fmt: Some(dmg_fmt),
            });
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::content::ContentPool;
    use crate::engine::CURRENT_RULE_VERSION;
    use crate::map::Grid;
    use crate::tape::Placement;
    use crate::trace::Trace;
    use std::sync::Arc;

    fn warlock_fight(units: &[&str], pos: &[(i32, i32)], seed: u64) -> Fight {
        let rows = vec!["........".to_string(); 8];
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let names: Vec<String> = units.iter().map(|s| s.to_string()).collect();
        let places: Vec<Placement> = names
            .iter()
            .zip(pos.iter())
            .map(|(id, &(x, y))| Placement { id: id.clone(), x, y })
            .collect();
        let mut f = Fight::on_map(ContentPool::global(), grid, &names, &places, 30, Trace::free(seed)).unwrap();
        f.order = (0..units.len()).collect();
        f.started = true;
        f.set_rule_version(CURRENT_RULE_VERSION);
        for u in &mut f.units {
            u.action = 1;
            u.bonus = 1;
            u.reaction = 1;
        }
        f
    }

    #[test]
    fn cassian_l1_to_l5_templates_load_cleanly() {
        let pool = ContentPool::global();
        for (id, lvl, hp, slots_expected) in [
            ("cassian_l1", 1u8, 10, [0, 1, 0, 0]),
            ("cassian_l2", 2u8, 17, [0, 2, 0, 0]),
            ("cassian",    3u8, 24, [0, 0, 2, 0]),
            ("cassian_l4", 4u8, 31, [0, 0, 2, 0]),
            ("cassian_l5", 5u8, 38, [0, 0, 0, 2]),
        ] {
            let tid = pool.tid(id).unwrap_or_else(|| panic!("missing {id}"));
            let t = &pool.templates[tid as usize];
            assert_eq!(t.warlock_level, lvl, "{id}");
            assert_eq!(t.max_hp, hp, "{id}");
            assert_eq!(t.ac, 13, "{id}");
            let cs = t.caster.as_ref().expect("caster");
            assert_eq!(cs.slots, slots_expected, "{id}");
            assert!(t.eldritch_mind, "{id}");
            if lvl >= 2 {
                assert!(t.agonizing_blast && t.repelling_blast, "{id}");
            }
            if lvl >= 3 {
                assert!(t.dark_ones_blessing, "{id}");
            }
            if lvl >= 5 {
                assert!(t.fiendish_vigor && t.devils_sight, "{id}");
                assert_eq!(t.darkvision, 120, "{id}");
            }
        }
    }

    #[test]
    fn r36_hex_dark_ones_blessing_and_later_turn_transfer() {
        let mut f = warlock_fight(
            &["cassian_l5", "goblin_minion-1", "goblin_minion-2"],
            &[(1, 3), (3, 3), (4, 5)],
            42,
        );
        f.units[1].hp = 12;
        f.units[2].hp = 12;

        let hex_cast = Cast {
            spell: SpellId::Hex,
            at_level: 3,
            free: false,
            targets: vec![1],
            multi: false,
            point: None,
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: Some(Ability::Dex),
        };
        f.r36_cast_hex(0, &hex_cast);
        assert!(f.r36_hex_active_on(0, 1));
        assert!(f.r36_hex_disadvantage_on_check(1, Ability::Dex));
        assert!(!f.r36_hex_disadvantage_on_check(1, Ability::Str));

        f.r36_take_damage_with_hex(0, 1, 20, Dmg::Force, false, None);
        assert_eq!(f.units[1].hp, 0);
        assert_eq!(f.units[0].temp_hp, 9);

        // Same turn: Hex transfer blocked
        f.units[0].bonus = 1;
        assert!(!f.r36_can_hex_transfer(0));

        // Later turn: Hex transfer allowed with 0 slots!
        f.round = 2;
        assert!(f.r36_can_hex_transfer(0));
        let slots_before = f.units[0].slots;
        f.r36_exec_hex_transfer(0, 2);
        assert_eq!(f.units[0].slots, slots_before);
        assert!(f.r36_hex_active_on(0, 2));
        assert!(f.r36_hex_disadvantage_on_check(2, Ability::Dex));
    }

    #[test]
    fn r36_fiendish_vigor_grants_maximized_12_temp_hp() {
        let mut f = warlock_fight(&["cassian_l5", "goblin_minion-1"], &[(1, 3), (5, 3)], 7);
        let fl_cast = Cast {
            spell: SpellId::FalseLife,
            at_level: 1,
            free: true,
            targets: vec![0],
            multi: false,
            point: None,
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: None,
        };
        f.r36_cast_false_life(0, &fl_cast);
        assert_eq!(f.units[0].temp_hp, 12);
    }

    #[test]
    fn r36_hellish_rebuke_reaction_fires_on_damage_taken() {
        let mut f = warlock_fight(&["cassian_l5", "goblin_warrior-1"], &[(1, 3), (3, 3)], 11);
        f.order = vec![1, 0];
        f.units[1].hp = 40;
        assert_eq!(f.units[0].slots[3], 2);

        f.take_damage(0, 5, Dmg::Slashing, false, None, Some(1));
        assert_eq!(f.units[0].reaction, 0);
        assert_eq!(f.units[0].slots[3], 1);
        assert!(f.units[1].hp < 40, "Hellish Rebuke should damage attacker");
    }
}

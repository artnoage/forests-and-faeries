use crate::content::{ability_mod, Ability, AdvCond, AtkAbility, AttackDef, Condition, Dice, Dmg, OnHit, SpellId};
use crate::dice::plus_string_modifier;
use crate::effects::{EffKey, HookEv};
use crate::map::Pos;
use crate::trace::RollMode;
use crate::web_events::{DeathSave, SaveOutcome};

use super::actions::{Act, WeaponKind};
use super::state::{Fight, HitEffect, HitState, St, UnitCells};

impl Fight {
    // ------------------------------------------------------------------
    // Attacks
    // ------------------------------------------------------------------

    /// `target_advantage_condition` -> (advantage, disadvantage) flags.
    pub fn advantage(&self, src: usize, tgt: usize, def: &AttackDef) -> (bool, bool) {
        self.advantage_flags(src, tgt, self.weapon_kind(src, def))
    }

    /// The attack's [`WeaponKind`], with whether it is a Strength attack of
    /// the attacker (`barbarian.strength_attack`, for Reckless Attack).
    pub fn weapon_kind(&self, src: usize, def: &AttackDef) -> WeaponKind {
        let mut wk = WeaponKind::of(def);
        wk.str_attack = self.units[src].t.reckless_attack && self.strength_attack(src, def);
        wk
    }

    /// `compute_advantages_and_disadvantages` for the scenario's attacks.
    pub fn advantage_flags(&self, src: usize, tgt: usize, wk: WeaponKind) -> (bool, bool) {
        self.attack_modifiers(src, tgt, wk, |_| {}, |_| {})
    }

    /// Compute the dice and their annotations from the same pre-roll state.
    pub(crate) fn attack_roll_modifiers(&self, src: usize, tgt: usize, wk: WeaponKind) -> ((bool, bool), String) {
        if self.web_events.is_none() || self.rule_version < 17 {
            return (self.advantage_flags(src, tgt, wk), String::new());
        }
        let (mut advantages, mut disadvantages) = (Vec::new(), Vec::new());
        let flags = self.attack_modifiers(src, tgt, wk, |r| advantages.push(r), |r| disadvantages.push(r));
        let mut reasons = Vec::new();
        if !advantages.is_empty() { reasons.push(format!("Advantage from {}", advantages.join(", "))); }
        if !disadvantages.is_empty() { reasons.push(format!("Disadvantage from {}", disadvantages.join(", "))); }
        if flags == (true, true) { reasons.push("the two cancel".to_string()); }
        let note = if reasons.is_empty() { String::new() } else { format!(" [{}]", reasons.join("; ")) };
        (flags, note)
    }

    /// Emit `WebEv::BlindMiss` from one shared function for both empty-square
    /// misses and missed attacks against an unseen occupant, guaranteeing the
    /// same weapon display name without leaking occupancy or roll details.
    pub(crate) fn emit_blind_miss(&mut self, src: usize, atk: usize, square: Pos, atk_roll_fmt: Option<String>) {
        if self.web_events.is_none() {
            return;
        }
        let (attack_name, ranged_weapon) = {
            let t = &self.units[src].t;
            let def = &t.attacks[atk];
            (crate::web_events::pc_or_npc_attack_name(t.pc, def.name), def.ranged)
        };
        let sp = self.units[src].pos;
        self.emit_web(crate::web_events::WebEv::BlindMiss {
            src,
            src_pos: sp,
            square,
            attack_name,
            ranged_weapon,
            atk_roll_fmt,
        });
    }

    pub(super) fn attack_modifiers(&self, src: usize, tgt: usize, wk: WeaponKind, mut on_adv: impl FnMut(&'static str),
                        mut on_dis: impl FnMut(&'static str)) -> (bool, bool) {
        let (mut advantageous, mut disadvantageous) = (false, false);
        let mut adv = |reason| { advantageous = true; on_adv(reason); };
        let mut dis = |reason| { disadvantageous = true; on_dis(reason); };
        let s = &self.units[src];
        let t = &self.units[tgt];
        let current = self.rule_version >= 17;
        if self.rule_version >= 37 && s.t.bloodied_fury && s.hp <= (s.max_hp() / 2) {
            adv("Bloodied Fury");
        }
        if self.has_help_distract(src, tgt) {
            adv("Help");
        }
        if s.t.pack_tactics && self.units.iter().enumerate().any(|(i, ally)|
            i != src && self.allies(src, i) && !ally.incapacitated() && self.dist(i, tgt) <= 1) {
            adv("Pack Tactics");
        }
        if self.has_effect(tgt, EffKey::TargetedAdvantageOverride) { adv("Guiding Bolt"); }
        if self.rule_version >= 37 && self.has_effect(tgt, EffKey::FaerieFire) && self.can_see(src, tgt) { adv("Faerie Fire"); }
        if self.rule_version >= 37 && self.has_effect(tgt, EffKey::ShiningSmite) { adv("Shining Smite"); }
        if self.rule_version >= 37 && self.has_effect(src, EffKey::ViciousMockery) { dis("Vicious Mockery"); }
        if self.rule_version >= 37 && s.steady_aim_adv { adv("Steady Aim"); }
        if self.rule_version >= 37 && s.vex_target == Some(tgt) { adv("Vex"); }
        if self.rule_version >= 37 && s.aversion_to_fire_turns > 0 { dis("Aversion to Fire"); }
        if wk.spell && self.innate_active(src) { adv("Innate Sorcery"); }
        for obj in self.active_effects(tgt, EffKey::AttackedAdvantageModifier) {
            let o = &self.objs[obj as usize];
            if o.spell == SpellId::ProtectionFromEvilAndGood && s.t.pfeg_protected { dis("Protection from Evil and Good"); }
            if matches!(o.kind, crate::effects::ObjKind::Blur) && !self.ignores_blur(src, tgt) { dis("Blur"); }
        }
        if t.t.blurred_form && !t.incapacitated() {
            dis("Blurred Form");
        }
        if wk.adv_if_grappled_by_source && t.grappled_by.iter().any(|&(g, _)| g == src) {
            adv("target grappled");
        }
        let gt = self.gt();
        if s.frightened_by.iter().any(|&(f, until, _)| gt < until && !self.units[f].dead() && self.can_see(src, f))
            || s.source_fear.iter().any(|&(f, _, _)| !self.units[f].dead() && self.can_see(src, f)) { dis("Frightened"); }
        if s.prone() { dis("attacker prone"); }
        if s.poisoned() { dis("attacker poisoned"); }
        if self.is_restrained(src) { dis("attacker restrained"); }
        if self.is_restrained(tgt) { adv("target restrained"); }
        if s.is_grappled() && !s.grappled_by.iter().any(|&(g, _)| g == tgt) { dis("grappled"); }
        if t.has(St::Paralyzed) { adv("target paralyzed"); }
        if self.rule_version >= 37 && t.has(St::Stunned) { adv("target stunned"); }
        if self.r35_has_stun_next_adv(tgt) { adv("stunning strike"); }
        if current && t.unconscious() { adv("target unconscious"); }
        if t.prone() {
            let adjacent = self.feet(src, tgt) <= 5;
            if (current && adjacent) || (!current && wk.melee) { adv("target prone"); }
            if (current && !adjacent) || (!current && wk.ranged) { dis("target prone at range"); }
        }
        let visible_to_target = self.can_see(tgt, src);
        if t.dodge && (!current || self.benefits_from_dodge(tgt) && visible_to_target) { dis("target dodging"); }
        if !visible_to_target { adv("unseen attacker"); }
        if !self.can_see(src, tgt) { dis("unseen target"); }
        if s.sap.is_some() { dis("Sap"); }
        if wk.ranged {
            if self.ranged_attack_threatened(src) { dis("enemy in close combat"); }
            if self.feet(src, tgt) > wk.range { dis("long range"); }
        }
        if wk.str_attack && s.reckless { adv("Reckless Attack"); }
        if t.reckless { adv("target used Reckless Attack"); }
        (advantageous, disadvantageous)
    }

    /// Side-effect-free preview of whether weapon attack `atk` from `src` against
    /// `tgt` currently qualifies for Sneak Attack (used by human UI to offer
    /// Cunning Strike variants without rolling dice).
    pub(crate) fn preview_sneak_attack_eligible(&self, src: usize, tgt: usize, atk: usize) -> bool {
        let Some(def) = self.units[src].t.attacks.get(atk) else { return false };
        if def.save_attack.is_some() || def.no_damage {
            return false;
        }
        let str_attack = self.strength_attack(src, def);
        let wk = WeaponKind { melee: def.melee_type, ranged: def.ranged, range: def.range, str_attack, spell: false, adv_if_grappled_by_source: def.advantage_if == Some(AdvCond::TargetGrappledBySource) };
        let (adv, dis) = self.attack_modifiers(src, tgt, wk, |_| {}, |_| {});
        let had_adv = adv && !dis;
        let had_dis = dis && !adv;
        self.can_sneak_attack(src, tgt, def, had_adv, had_dis)
    }

    pub(crate) fn benefits_from_dodge(&self, u: usize) -> bool {
        self.units[u].dodge
            && !self.units[u].incapacitated()
            && !(self.rule_version >= 37 && self.units[u].is_grappled())
            && self.speed_of(u) > 0
    }

    pub(crate) fn lose_dodge_if_ineligible(&mut self, u: usize) {
        if self.rule_version >= 17 && self.units[u].dodge && !self.benefits_from_dodge(u) {
            self.units[u].dodge = false;
        }
    }

    pub(super) fn ranged_attack_threatened(&self, src: usize) -> bool {
        if self.rule_version < 17 { return self.enemy_in_melee_range(src); }
        self.units.iter().enumerate().any(|(i, unit)| self.opposing(i, src) && !unit.incapacitated()
            && self.feet(i, src) <= 5 && self.can_see(i, src))
    }

    #[inline]
    pub fn mode_of(adv: bool, dis: bool) -> RollMode {
        let ctr = adv as i32 - dis as i32;
        if ctr > 0 {
            RollMode::Advantage
        } else if ctr < 0 {
            RollMode::Disadvantage
        } else {
            RollMode::Normal
        }
    }

    /// Attack bonus, damage dice and Graze damage of an attack. Hero weapon
    /// numbers follow the current Strength (`attack_roll_mod` = ability mod +
    /// PB, `damage_modifier` = ability mod; a finesse weapon takes the better
    /// of STR and DEX), so Strength drain lowers them; a versatile weapon uses
    /// its two-handed die while at most one hand slot is in use.
    pub fn attack_numbers(&self, u: usize, atk: usize) -> (i32, Dice, Option<i32>) {
        self.attack_numbers_ex(u, atk, false)
    }

    /// [`Fight::attack_numbers`]; `no_ability_mod` (Cleave's extra attack):
    /// the damage adds the ability modifier only if negative. A raging
    /// barbarian's Strength attacks add Rage Damage (`damage_modifier`).
    pub fn attack_numbers_ex(&self, u: usize, atk: usize, no_ability_mod: bool) -> (i32, Dice, Option<i32>) {
        let unit = &self.units[u];
        let def = &unit.t.attacks[atk];
        if !unit.t.pc || (self.rule_version >= 37 && self.is_wild_shaped(u)) {
            return (def.to_hit, def.damage, def.graze);
        }
        let is_shillelagh = self.rule_version >= 37
            && self.has_shillelagh(u)
            && def.melee_type
            && matches!(def.name, "club" | "quarterstaff" | "Club" | "Quarterstaff");
        let m = if is_shillelagh {
            self.spell_mod(u)
        } else {
            match def.ability {
                AtkAbility::Finesse => unit.str_mod().max(ability_mod(unit.t.abil[1])),
                AtkAbility::Dex => ability_mod(unit.t.abil[1]),
                _ => unit.str_mod(),
            }
        };
        let die = if is_shillelagh {
            let sides = if unit.t.level >= 5 { 10 } else { 8 };
            Dice::new(1, sides, 0)
        } else {
            match def.versatile {
                Some(v) if self.used_hand_slots(u) <= 1.0 => v,
                _ => def.damage,
            }
        };
        let mut dm = if no_ability_mod { m.min(0) } else { m };
        if unit.t.barbarian && self.is_raging(u) && def.melee_type && m == unit.str_mod() {
            dm += unit.t.rage_damage;
        }
        let archery = if self.rule_version >= 37 && unit.t.archery && def.ranged && !def.thrown { 2 } else { 0 };
        let handle = self.r34_default_weapon_handle(u, atk);
        let sacred = handle.map_or(0, |weapon| self.r34_sacred_weapon_attack_bonus(u, weapon));
        let enhancement = handle.map_or(0, |weapon| self.r34_magic_weapon_bonus(u, weapon));
        dm += enhancement;
        (m + unit.t.prof_bonus + archery + sacred + enhancement, Dice::new(die.count, die.sides, dm), def.graze.map(|_| m))
    }

    /// `Entity.used_hand_slots()`: equipped weapons and shields.
    pub fn used_hand_slots(&self, u: usize) -> f64 {
        let unit = &self.units[u];
        let mut total = 0.0;
        for (i, g) in unit.t.gear.iter().enumerate() {
            if unit.gear_off & (1 << i) == 0 {
                total += g.1;
            }
        }
        total
    }

    /// The attack's weapon is still equipped (`_player_character_attack_actions`
    /// lists the equipped items; a thrown weapon's last copy leaves), and an
    /// NPC attack made with an inventory item has one left
    /// (`Npc.attack_options`: `item_count(item) > 0`, opportunity attacks too).
    #[inline]
    pub fn attack_available(&self, u: usize, atk: usize) -> bool {
        let unit = &self.units[u];
        let def = &unit.t.attacks[atk];
        if def.recharge.is_some() && unit.recharge_spent.contains(&def.name) {
            return false;
        }
        if let Some(k) = def.npc_item {
            return unit.items[k as usize] > 0;
        }
        match def.item {
            Some(i) => unit.gear_off & (1 << i) == 0,
            None => true,
        }
    }

    /// `Entity.multiattack(battle, npc_action)`.
    pub(super) fn npc_multiattack(&self, u: usize, def: &AttackDef) -> bool {
        let unit = &self.units[u];
        if unit.t.multiattack.is_empty() || unit.ma_groups.is_empty() || def.multiattack_group.is_none() {
            return false;
        }
        unit.ma_groups.iter().any(|(_, names)| names.contains(&def.name))
    }

    /// `AttackAction.can(entity, battle, {'npc_action': ...})` on the creature's turn.
    pub fn can_attack(&self, u: usize, atk: usize) -> bool {
        let unit = &self.units[u];
        let def = &unit.t.attacks[atk];
        if def.bonus_action {
            return unit.bonus > 0;
        }
        if unit.action > 0
            || (self.rule_version >= 37 && unit.t.pc && unit.extra_attacks_remaining > 0)
        {
            return true;
        }
        if self.npc_multiattack(u, def) {
            return unit.ma_started;
        }
        false
    }

    /// `narrow_multiattack_groups(entity_state, used_name)`.
    pub(crate) fn narrow_multiattack(&mut self, u: usize, used: Option<&'static str>) {
        let unit = &mut self.units[u];
        if unit.ma_combos.is_empty() {
            return;
        }
        if let Some(name) = used {
            let mut remaining = Vec::new();
            for combo in &unit.ma_combos {
                if let Some(i) = combo.iter().position(|n| *n == name) {
                    let mut c = combo.clone();
                    c.remove(i);
                    remaining.push(c);
                }
            }
            unit.ma_combos = remaining;
        }
        let mut allowed: Vec<(&'static str, usize)> = Vec::new();
        for combo in &unit.ma_combos {
            let mut counts: Vec<(&'static str, usize)> = Vec::new();
            for n in combo {
                match counts.iter_mut().find(|(k, _)| k == n) {
                    Some(e) => e.1 += 1,
                    None => counts.push((n, 1)),
                }
            }
            for (n, c) in counts {
                match allowed.iter_mut().find(|(k, _)| *k == n) {
                    Some(e) => e.1 = e.1.max(c),
                    None => allowed.push((n, c)),
                }
            }
        }
        for (_, attacks) in unit.ma_groups.iter_mut() {
            let mut names: Vec<&'static str> = Vec::new();
            for n in attacks.iter() {
                if !names.contains(n) {
                    names.push(n);
                }
            }
            let mut out = Vec::new();
            for n in names {
                let k = allowed.iter().find(|(a, _)| *a == n).map(|e| e.1).unwrap_or(0);
                for _ in 0..k {
                    out.push(n);
                }
            }
            *attacks = out;
        }
    }

    /// `Multiattack.clear_multiattack`.
    pub(crate) fn clear_multiattack(&mut self, u: usize) {
        let unit = &mut self.units[u];
        unit.ma_groups.clear();
        unit.ma_combos.clear();
        unit.ma_started = false;
    }

    /// `AttackAction.resolve` + `_resolve_hit` (all draws), then the commit of
    /// its result items in order.
    pub(crate) fn do_attack(&mut self, src: usize, atk: usize, tgt: usize, reaction: bool) {
        let was_unseen = self.units[src].hidden() || self.units[src].invisible();
        self.do_attack_ex(src, atk, tgt, reaction, false);
        if self.rule_version >= 37 && reaction && self.pending_decision.is_none() {
            if was_unseen && !self.units[src].hidden() && !self.units[src].invisible() {
                self.dispatch_ready_triggers("becomes_visible", src, None);
            }
        }
    }

    /// The attack's resource use: [`Fight::consume_attack`], or for a Cleave
    /// (`_free_attack`, `_cleave`) the window used up and stealth broken.
    pub(super) fn spend_attack(&mut self, src: usize, atk: usize, reaction: bool, cleave: bool,
                    weapon: Option<crate::rule34::WeaponHandle>) {
        if cleave {
            let u = &mut self.units[src];
            u.cleave = None;
            u.cleave_used = true;
            u.break_stealth();
        } else {
            self.consume_attack(src, atk, reaction, weapon);
        }
    }

    /// Spend any active `Vicious Mockery` Disadvantage on `src`'s attack roll.
    pub(crate) fn consume_vicious_mockery(&mut self, src: usize) {
        if self.rule_version < 37 {
            return;
        }
        for obj in self.active_effects(src, EffKey::ViciousMockery) {
            self.dismiss_effect(src, obj);
        }
    }

    /// `AttackAction` resolve + commit; `cleave`: the Cleave mastery's extra
    /// attack (`CleaveAttackAction`: free, no positive ability modifier to
    /// damage, opens no window).
    pub(crate) fn do_attack_ex(&mut self, src: usize, atk: usize, tgt: usize, reaction: bool, cleave: bool) {
        self.do_attack_inner(src, atk, tgt, reaction, cleave, None, None, None, None, None);
    }

    pub(crate) fn do_attack_r28(
        &mut self,
        src: usize,
        atk: usize,
        tgt: usize,
        reaction: bool,
        cleave: bool,
        two_weapon_nick: Option<bool>,
        cunning_strike: Option<crate::rogue::CunningStrike>,
    ) {
        self.do_attack_inner(src, atk, tgt, reaction, cleave, None, two_weapon_nick, cunning_strike, None, None);
    }

    pub(crate) fn do_attack_r35(
        &mut self,
        src: usize,
        tgt: usize,
        atk: usize,
        reaction: bool,
        free_bonus: bool,
        is_flurry: bool,
    ) {
        let monk_flag = if free_bonus { Some(is_flurry) } else { None };
        self.do_attack_inner(src, atk, tgt, reaction, false, None, None, None, None, monk_flag);
    }

    pub(crate) fn do_attack_inner(
        &mut self,
        src: usize,
        atk: usize,
        tgt: usize,
        reaction: bool,
        cleave: bool,
        blind_occupant: Option<usize>,
        two_weapon_nick: Option<bool>,
        cunning_strike: Option<crate::rogue::CunningStrike>,
        sacred: Option<crate::rule34::SacredAttack>,
        monk_attack: Option<bool>,
    ) {
        let orig_tgt = tgt;
        let mut tgt = tgt;
        let t = self.units[src].t.clone();
        let def = &t.attacks[atk];
        let atk_name = crate::web_events::pc_or_npc_attack_name(t.pc, def.name);
        let off_hand_no_modifier = two_weapon_nick.is_some()
            && (self.rule_version < 37 || !t.two_weapon_fighting);
        let (mut to_hit, mut dmg, graze) = self.attack_numbers_ex(src, atk, cleave || off_hand_no_modifier);
        if let Some(selected) = sacred.filter(|_| def.thrown) {
            let default = self.r34_default_weapon_handle(src, atk);
            let default_sacred = default.map_or(0, |weapon| self.r34_sacred_weapon_attack_bonus(src, weapon));
            let default_magic = default.map_or(0, |weapon| self.r34_magic_weapon_bonus(src, weapon));
            let magic_delta = self.r34_magic_weapon_bonus(src, selected.weapon) - default_magic;
            to_hit += self.r34_sacred_weapon_attack_bonus(src, selected.weapon) - default_sacred + magic_delta;
            dmg.modifier += magic_delta;
        }
        let hit;
        let crit;
        let mut base: Vec<i32>;
        let count;
        let mut dismiss: Vec<(usize, u32)> = Vec::new();
        let mut force_miss = false;
        let mut shield_cast = None;
        let mut cutting_words_used = false;
        let mut atk_roll_fmt: Option<String> = None;
        // the roll had Advantage and no Disadvantage (`advantage_mod > 0`):
        // `condition: advantage` riders apply
        let mut had_adv = false;
        #[allow(unused_assignments)]
        let mut had_dis = false;
        let mut settled_attack_total = 0;
        let mut sneak_damage: i32 = 0;
        let mut sneak_rolls: Option<Vec<i32>> = None;
        let mut applied_cunning_strike: Option<crate::rogue::CunningStrike> = None;
        if self.units[src].hidden() {
            self.notes.hidden_attacks += 1;
        }
        if def.save_attack.is_none() && tgt != src && self.has_effect(tgt, EffKey::TargetingWard) {
            // `attack_ward_items`: Sanctuary
            if let Some(obj) = self.last_effect(tgt, EffKey::TargetingWard) {
                if let crate::effects::ObjKind::Sanctuary { dc, .. } = self.objs[obj as usize].kind {
                    let total = self.save_throw(src, Ability::Wis);
                    self.emit_web(crate::web_events::WebEv::SanctuarySave { attacker: src, warded: tgt, total, dc });
                    if total < dc {
                        if monk_attack.is_none() {
                            self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
                        }
                        return;
                    }
                }
            }
        }
        let mut save_attack_info: Option<String> = None;
        let mut blind_roll_fmt: Option<String> = None;
        if let Some((ab, dc)) = def.save_attack {
            // `_resolve_save_attack`: the target saves; a failure is a hit
            // (no attack roll, so no critical hit).
            if def.breaks_invisibility {
                self.resolve_trigger(src, HookEv::AttackResolved);
            }
            let cover = self.save_cover_from_unit(src, tgt, ab);
            let (total, rfmt) = self.save_with_dc(tgt, ab, dc, false, cover, false, false, false);
            save_attack_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(ab, Some(&rfmt), dc));
            if total >= dc {
                if def.save_immune {
                    // `grant_save_immunity` (the miss item's `save_immunity`)
                    if !self.units[tgt].save_immune_to.contains(&(src, def.name)) {
                        self.units[tgt].save_immune_to.push((src, def.name));
                    }
                }
                if def.on_hit.iter().any(|o| matches!(o, OnHit::Frighten)) {
                    self.notes.glare_save += 1;
                }
                if blind_occupant != Some(tgt) {
                    let sp = self.units[src].pos;
                    let tp = self.units[tgt].pos;
                    self.emit_web(crate::web_events::WebEv::AttackOutcome {
                        src,
                        tgt: Some(tgt),
                        src_pos: sp,
                        tgt_pos: tp,
                        attack_name: atk_name,
                        spell_style: None,
                        ranged_weapon: def.ranged,
                        hit: false,
                        crit: false,
                        reaction,
                        save: Some(SaveOutcome::Made),
                        save_info: save_attack_info,
                        dt: None,
                        raw_damage: 0,
                        applied_damage: 0,
                        resisted: false,
                        immune: false,
                        vulnerable: false,
                        rage_bonus: 0,
                        atk_roll_fmt: None,
                        dmg_roll_fmt: None,
                    });
                }
                self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
                return;
            }
            if def.drop_to_zero_hp_lte.is_some_and(|lte| !self.units[tgt].dead() && self.units[tgt].hp <= lte) {
                let sp = self.units[src].pos;
                let tp = self.units[tgt].pos;
                self.emit_web(crate::web_events::WebEv::AttackOutcome {
                    src,
                    tgt: Some(tgt),
                    src_pos: sp,
                    tgt_pos: tp,
                    attack_name: atk_name,
                    spell_style: None,
                    ranged_weapon: def.ranged,
                    hit: true,
                    crit: false,
                    reaction,
                    save: Some(SaveOutcome::Failed),
                    save_info: save_attack_info,
                    dt: None,
                    raw_damage: 0,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    rage_bonus: 0,
                    atk_roll_fmt: None,
                    dmg_roll_fmt: None,
                });
                self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                    src,
                    tgt,
                    message: "drops to 0 HP".to_string(),
                });
                self.units[tgt].hp = 0;
                if !self.units[tgt].t.pc {
                    self.make_dead_with_reason(tgt, Some("Death Glare"));
                } else {
                    self.make_unconscious(tgt);
                }
                self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
                return;
            }
            hit = true;
            crit = false;
            count = dmg.count;
            base = if dmg.sides > 0 { self.roll_dice(src, "damage", count, dmg.sides) } else { vec![dmg.count] };
        } else {
            let wk = self.weapon_kind(src, def);
            let ((adv, dis), reasons) = self.attack_roll_modifiers(src, tgt, wk);
            had_adv = adv && !dis;
            had_dis = dis && !adv;
            // the real attack roll spends a Sap marker (`consume_sap_disadvantage`)
            if self.units[src].sap.is_some() {
                self.units[src].sap = None;
                self.notes.sap_spent += 1;
            }
            if self.rule_version >= 37 {
                if self.units[src].steady_aim_adv {
                    self.units[src].steady_aim_adv = false;
                }
                if self.units[src].vex_target == Some(tgt) {
                    self.units[src].vex_target = None;
                }
            }
            self.consume_vicious_mockery(src);
            self.r35_consume_stun_next_adv(tgt);
            let mode = Fight::mode_of(adv, dis);
            let mod_val = plus_string_modifier(to_hit);
            let (face, dv) = self.roll_d20_raw(src, "attack", mode);
            let mut total = face + mod_val;
            let bless = if self.has_effect(src, EffKey::Bless) {
                let b = self.roll_dice(src, "bless", 1, 4)[0];
                total += b;
                Some(b)
            } else {
                None
            };
            if self.web_events.is_some() {
                atk_roll_fmt = Some(crate::web_events::fmt_d20_roll(dv, mode, mod_val, bless) + &reasons);
            }
            if self.rule_version < 37 {
                self.resolve_trigger(src, HookEv::AttackResolved);
            }
            // the target's attack-roll reactions (`npc_reactions`: Redirect
            // Attack): the roll stands, the target may change
            if let Some(ally) = self.redirect_window(src, tgt, face, total, true, self.units[src].pos) {
                tgt = ally;
            }
            self.last_attack_target = Some(tgt);
            let ac = self.attack_ac_from_unit(src, tgt);
            dismiss = self.resolve_trigger(tgt, HookEv::AfterAttackRollTarget);
            if self.units[tgt].t.pc {
                self.units[tgt].pools_init = true;
            }
            // `nat_20()` / `nat_1()` read the selected face (the two dice of
            // advantage/disadvantage are independent and can be equal)
            let nat20 = face == 20;
            let nat1 = face == 1;
            let critical_roll = nat20 || (t.improved_critical && face >= 19);
            if self.rule_version >= 37
                && !critical_roll
                && !nat1
                && total < ac
                && blind_occupant != Some(tgt)
            {
                if let Some((bi_roll, new_total)) = self.try_bardic_inspiration(src, total, ac, "attack") {
                    total = new_total;
                    if let Some(ref mut text) = atk_roll_fmt {
                        text.push_str(&format!(" + Bardic Inspiration({bi_roll}) = {new_total}"));
                    }
                }
            }
            // the target's reaction spells (`ShieldSpell.after_attack_roll`)
            let mut effective_ac = ac;
            match self.check_shield_reaction(src, tgt, total, ac, nat20, nat1, false, true) {
                crate::reactions::ShieldOutcome::Pending => return,
                crate::reactions::ShieldOutcome::Cast { blocks, at_level } => {
                    force_miss = blocks;
                    shield_cast = Some((at_level, total, ac));
                    if self.rule_version >= 37 {
                        effective_ac = ac + 5;
                        self.emit_web(crate::web_events::WebEv::ShieldCast {
                            u: tgt, pos: self.units[tgt].pos, slot_level: at_level,
                            attacker: src, attack_name: atk_name, total, ac,
                        });
                    }
                }
                crate::reactions::ShieldOutcome::None => {}
            }
            if self.rule_version >= 37
                && !critical_roll
                && !nat1
                && total >= effective_ac
                && !force_miss
                && blind_occupant != Some(tgt)
            {
                match self.try_cutting_words_attack_ex(src, tgt, total, effective_ac, critical_roll) {
                    crate::reactions::CuttingWordsOutcome::Pending => return,
                    crate::reactions::CuttingWordsOutcome::Applied((_bard, cw_roll, new_total, turned_miss)) => {
                        cutting_words_used = true;
                        total = new_total;
                        if turned_miss || (self.rule_version >= 37 && new_total < effective_ac) {
                            force_miss = true;
                        }
                        if let Some(ref mut text) = atk_roll_fmt {
                            text.push_str(&format!(" − Cutting Words({cw_roll}) = {new_total}"));
                        }
                    }
                    crate::reactions::CuttingWordsOutcome::None => {}
                }
            }
            if self.rule_version >= 37 {
                self.resolve_trigger(src, HookEv::AttackResolved);
            }
            if blind_occupant == Some(tgt) {
                blind_roll_fmt = atk_roll_fmt.clone();
            }
            self.describe_attack_cover(&mut atk_roll_fmt, tgt, ac, shield_cast.is_some());
            let mut c = critical_roll;
            // `weapon.get('type') == 'melee_attack'`: a thrown dagger too;
            // rule 26: any attack within 5 ft (SRD 5.2.1 pp. 186, 191)
            if !c
                && (self.units[tgt].has(St::Paralyzed) || self.units[tgt].unconscious())
                && (def.melee_type || self.rule_version >= 37)
                && self.dist(src, tgt) * 5 <= 5
            {
                c = true;
            }
            crit = c;
            if self.rule_version >= 37 && self.can_sneak_attack(src, tgt, def, had_adv, had_dis) {
                let mut dice = self.units[src].t.sneak_attack_dice as i32;
                if let Some(cs) = cunning_strike {
                    if self.can_cunning_strike(src, tgt, cs) && (dice > 1 || (self.rule_version >= 37 && dice >= 1)) {
                        dice -= 1;
                        applied_cunning_strike = Some(cs);
                    }
                }
                if dice > 0 {
                    let n = if crit { dice * 2 } else { dice };
                    let rolls = self.roll_dice(src, "sneak_attack", n, 6);
                    sneak_damage = rolls.iter().sum::<i32>();
                    sneak_rolls = Some(rolls);
                }
            }
            count = if dmg.sides > 0 && crit { dmg.count * 2 } else { dmg.count };
            base = if dmg.sides > 0 { self.roll_dice(src, "damage", count, dmg.sides) } else { vec![dmg.count] };
            if def.gwf && t.great_weapon_fighting && dmg.sides > 0 {
                apply_gwf(&mut base);
            }
            hit = if critical_roll {
                true
            } else if nat1 {
                false
            } else {
                total >= effective_ac && !force_miss
            };
            settled_attack_total = total;
            self.reaction_scan(src, tgt, !nat1 && (nat20 || total >= effective_ac));
        }
        for (holder, obj) in std::mem::take(&mut dismiss) {
            self.dismiss_effect(holder, obj);
        }
        if let Some((slot_level, total, ac)) = shield_cast {
            self.apply_shield(tgt);
            if self.rule_version < 37 {
                self.emit_web(crate::web_events::WebEv::ShieldCast {
                    u: tgt, pos: self.units[tgt].pos, slot_level, attacker: src, attack_name: atk_name, total, ac,
                });
            }
        }
        if !hit {
            // `consume_resource` of the miss item (an attack roll was made)
            if def.save_attack.is_none() {
                self.note_attack_roll(src, Some(tgt), def, false);
                let _ = self.consume_help_distract(src, orig_tgt);
            }
            if blind_occupant != Some(tgt) {
                let sp = self.units[src].pos;
                let tp = self.units[tgt].pos;
                self.emit_web(crate::web_events::WebEv::AttackOutcome {
                    src,
                    tgt: Some(tgt),
                    src_pos: sp,
                    tgt_pos: tp,
                    attack_name: atk_name,
                    spell_style: None,
                    ranged_weapon: def.ranged,
                    hit: false,
                    crit: false,
                    reaction,
                    save: None,
                    save_info: None,
                    dt: None,
                    raw_damage: 0,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    rage_bonus: 0,
                    atk_roll_fmt,
                    dmg_roll_fmt: None,
                });
            } else {
                let tp = self.units[tgt].pos;
                self.emit_blind_miss(src, atk, tp, blind_roll_fmt);
            }
            if let Some(is_nick) = two_weapon_nick {
                if def.thrown {
                    if let Some(i) = def.item {
                        let unit = &mut self.units[src];
                        match t.spares.iter().position(|s| s.0 == i) {
                            Some(k) if unit.spares[k] > 0 => {
                                unit.spares[k] -= 1;
                                self.notes.thrown_spare += 1;
                            }
                            _ => {
                                unit.gear_off |= 1 << i;
                                self.notes.thrown_held += 1;
                            }
                        }
                    }
                }
                let u = &mut self.units[src];
                if is_nick {
                    u.nick_used = true;
                } else {
                    u.bonus = (u.bonus - 1).max(0);
                }
                u.two_weapon = false;
                u.two_weapon_atk = None;
                u.light_extra_attack_used = true;
                u.break_stealth();
            } else if monk_attack.is_some() || self.r37_in_horde_breaker {
                self.units[src].break_stealth();
            } else {
                self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
                if self.rule_version >= 37 && !reaction && !cleave {
                    if def.light && !self.units[src].light_extra_attack_used {
                        self.units[src].two_weapon_atk = Some(atk);
                    }
                }
            }
            if let Some(m) = graze {
                if m > 0 {
                    // `attack_action.py:404-421`: `take_damage` (Undead Fortitude / dissolve) runs BEFORE `weapon_mastery` (`GRAZE`)!
                    let sp2 = self.units[src].pos;
                    let tp2 = self.units[tgt].pos;
                    let index = self.web_events.as_ref().map(Vec::len);
                    let applied = self.take_damage(tgt, m, def.damage_type, false, None, None).unwrap_or(0).max(0);
                    if let (Some(i), Some(events)) = (index, &mut self.web_events) {
                        let current = self.rule_version >= 17;
                        let effect = crate::web_events::WebEv::Graze {
                            src,
                            tgt,
                            src_pos: sp2,
                            tgt_pos: tp2,
                            dmg: if current { applied } else { m },
                            dt: def.damage_type,
                            unseen: blind_occupant == Some(tgt),
                        };
                        if current { events.insert(i, effect); } else { events.push(effect); }
                    }
                }
            }
            if self.rule_version >= 37 {
                self.r37_record_horde_breaker_attack(src, tgt, atk, reaction, self.r37_in_horde_breaker);
            }
            return;
        }
        if let Some(occ) = blind_occupant {
            self.emit_web(crate::web_events::WebEv::BlindHitTarget { target: occ });
        }
        // Uncanny Dodge and Deflect Attacks are chosen on the hit, before Savage Attacker /
        // Frenzy / additional damage dice; against a Paladin after the smite (`attack_action.py:1841-1846`).
        let uncanny_window = self.rule_version >= 37 && !def.no_damage && def.save_attack.is_none();
        let mut uncanny = false;
        if uncanny_window && t.lay_on_hands_max == 0 {
            match self.try_uncanny_dodge_ex(src, tgt) {
                crate::reactions::UncannyOutcome::Pending => return,
                outcome => uncanny = outcome == crate::reactions::UncannyOutcome::Yes,
            }
        }
        let deflect_offered = if uncanny_window && self.units[src].t.lay_on_hands_max == 0 {
            let pre_dt = if sacred.is_some_and(|choice| choice.radiant) {
                Dmg::Radiant
            } else if self.has_shillelagh(src)
                && def.melee_type
                && matches!(def.name, "club" | "quarterstaff" | "Club" | "Quarterstaff")
            {
                Dmg::Force
            } else {
                def.damage_type
            };
            self.r35_offer_deflect_attacks(src, tgt, pre_dt)
        } else {
            false
        };
        // Savage Attacker: the first weapon hit of each turn rolls the weapon
        // dice again (Great Weapon Fighting applied) and keeps the higher sum.
        let key = (self.round, self.turn_idx);
        if t.savage_attacker && def.savage && dmg.sides > 0 && self.units[src].savage_turn != Some(key) {
            self.units[src].savage_turn = Some(key);
            let mut second = self.roll_dice(src, "savage_attacker", count, dmg.sides);
            if def.gwf && t.great_weapon_fighting {
                apply_gwf(&mut second);
            }
            if second.iter().sum::<i32>() > base.iter().sum::<i32>() {
                std::mem::swap(&mut base, &mut second);
            }
            if self.rule_version >= 17 && self.web_events.is_some() {
                self.emit_web(crate::web_events::WebEv::SavageRoll { source: src, sides: dmg.sides, kept: base.clone(), discarded: second });
            }
        }
        // Berserker Frenzy: Rage Damage d6s on the turn's first Strength hit
        // while raging and reckless (doubled on a critical hit)
        let mut frenzy = 0;
        let mut frenzy_rolls: Option<Vec<i32>> = None;
        if def.save_attack.is_none() {
            if let Some(n) = self.frenzy_dice(src, def) {
                self.notes.frenzy_hits += 1;
                let rolls = self.roll_dice(src, "frenzy", if crit { n * 2 } else { n }, 6);
                frenzy = rolls.iter().sum::<i32>();
                frenzy_rolls = Some(rolls);
            }
        }
        // Rule 28: Sneak Attack hit consumes once-per-turn usage
        if self.rule_version >= 37 && (sneak_damage > 0 || applied_cunning_strike.is_some()) {
            self.units[src].sneak_attack_turn = Some((self.round, self.turn_idx));
        }
        // Cleave: the window this hit opens (`cleave_window_item`, at resolve)
        let window = if cleave || def.save_attack.is_some() { None } else { self.cleave_window(src, atk, tgt) };
        // `_on_hit_riders`: additional damage dice (`condition: advantage`
        // ones only if the roll had Advantage; never on a save attack)
        let mut riders: Vec<(i32, Dmg, Option<String>)> = Vec::new();
        for (d, dt) in &def.additional {
            let n = if crit { d.count * 2 } else { d.count };
            let rolls = self.roll_dice(src, "additional_damage", n, d.sides);
            let value = rolls.iter().sum::<i32>() + d.modifier;
            let detail = (self.rule_version >= 17 && self.web_events.is_some()).then(||
                crate::web_events::fmt_dice_roll(d.sides, &rolls, d.modifier, false, value));
            riders.push((value, *dt, detail));
        }
        if had_adv && !def.additional_adv.is_empty() {
            self.notes.adv_riders += 1;
            for (d, dt) in &def.additional_adv {
                let n = if crit { d.count * 2 } else { d.count };
                let rolls = self.roll_dice(src, "additional_damage", n, d.sides);
                let value = rolls.iter().sum::<i32>() + d.modifier;
                let detail = (self.rule_version >= 17 && self.web_events.is_some()).then(||
                    crate::web_events::fmt_dice_roll(d.sides, &rolls, d.modifier, false, value));
                riders.push((value, *dt, detail));
            }
        }
        // `resolve_mastery_on_hit`: Sap marks the creature hit (one marker;
        // set at resolve, no draw)
        if def.sap {
            self.units[tgt].sap = Some(src);
            self.notes.sap_applied += 1;
        }
        // `on_hit` effects: saves are rolled now, effects applied at commit
        let mut effects: Vec<HitEffect> = Vec::new();
        // Rule 29 Boar Charge: if moved >= charge.distance_ft straight toward target
        // (Chebyshev closing from turn_start_pos >= distance_ft), deal extra charge
        // damage (1d6 piercing) and knock Medium-or-smaller target Prone (no save).
        if self.rule_version >= 37 && !reaction {
            if let Some(ch) = def.charge {
                let sp0 = self.units[src].turn_start_pos;
                let sp1 = self.units[src].pos;
                let tp = self.units[tgt].pos;
                let dist_moved_ft = (sp0.0.abs_diff(sp1.0).max(sp0.1.abs_diff(sp1.1)) as i32) * 5;
                let d0 = (sp0.0.abs_diff(tp.0).max(sp0.1.abs_diff(tp.1)) as i32) * 5;
                let d1 = (sp1.0.abs_diff(tp.0).max(sp1.1.abs_diff(tp.1)) as i32) * 5;
                if dist_moved_ft >= ch.distance_ft && (d0 - d1) >= ch.distance_ft {
                    let n = if crit { ch.damage_die.count * 2 } else { ch.damage_die.count };
                    let rolls = self.roll_dice(src, "charge_damage", n, ch.damage_die.sides);
                    let value = rolls.iter().sum::<i32>() + ch.damage_die.modifier;
                    let detail = (self.rule_version >= 17 && self.web_events.is_some()).then(||
                        crate::web_events::fmt_dice_roll(ch.damage_die.sides, &rolls, ch.damage_die.modifier, false, value));
                    riders.push((value, ch.damage_type, detail));
                    if ch.prone && self.units[tgt].t.size_rank <= ch.max_size_rank {
                        effects.push(HitEffect::AutoProne);
                    }
                }
            }
        }
        let mut on_hit_saves: Vec<(Ability, i32, bool, String, &'static str)> = Vec::new();
        for oh in &def.on_hit {
            match *oh {
                OnHit::SaveCondition { ability, dc, condition, not_undead, not_elf } => {
                    let tt = &self.units[tgt].t;
                    if (not_undead && tt.undead) || (not_elf && tt.elf) {
                        continue;
                    }
                    let cover = self.save_cover_from_unit(src, tgt, ability);
                    let (total, rfmt) = self.save_with_dc(tgt, ability, dc, false, cover, false, false, false);
                    let cond_label = match condition {
                        Condition::Paralyzed => "Paralyzed",
                    };
                    if self.web_events.is_some() {
                        on_hit_saves.push((ability, dc, total >= dc, rfmt, cond_label));
                    }
                    if total < dc {
                        effects.push(HitEffect::Condition(condition));
                    }
                }
                OnHit::LifeDrain => effects.push(HitEffect::LifeDrain),
                OnHit::StrengthDrain => effects.push(HitEffect::StrengthDrain),
                OnHit::Curse => effects.push(HitEffect::Curse),
                OnHit::Frighten => effects.push(HitEffect::Frighten),
                OnHit::Push { feet, max_size_rank } => {
                    if max_size_rank.map_or(true, |m| self.units[tgt].t.size_rank <= m) {
                        effects.push(HitEffect::Push { distance: feet });
                    }
                }
                OnHit::Grapple { escape_dc, max_size_rank } => {
                    if max_size_rank.map_or(true, |m| self.units[tgt].t.size_rank <= m) {
                        effects.push(HitEffect::Grapple { escape_dc: Some(escape_dc) });
                    }
                }
                OnHit::Charm { start_of_source_next_turn, repeat_save_when_harmed, .. } => {
                    let duration = if start_of_source_next_turn { Some("start_of_source_next_turn") } else { None };
                    effects.push(HitEffect::Charm { duration, save_dc: None, repeat_save_when_harmed });
                }
                OnHit::ConsumeLife { heal_die } => {
                    effects.push(HitEffect::ConsumeLife { heal_die });
                }
                OnHit::Prone { max_size_rank } => {
                    if self.units[tgt].t.size_rank <= max_size_rank {
                        effects.push(HitEffect::AutoProne);
                    }
                }
            }
        }
        // commit: the damage item, then riders and effects in order
        let mut weapon_amount: i32 = base.iter().sum::<i32>() + frenzy + dmg.modifier;
        if self.rule_version >= 37 && !def.no_damage && dmg.sides > 0 && !cutting_words_used && weapon_amount > 0 {
            match self.try_cutting_words_damage_roll_ex(src, weapon_amount, &[(tgt, false)]) {
                crate::reactions::CuttingWordsOutcome::Pending => return,
                crate::reactions::CuttingWordsOutcome::Applied((_bard, _cw_roll, new_amount)) => {
                    weapon_amount = new_amount;
                }
                crate::reactions::CuttingWordsOutcome::None => {}
            }
        }
        let smite = if self.rule_version >= 37 && !def.no_damage && def.save_attack.is_none()
            && def.melee_type && (def.item.is_some() || def.name == "unarmed_attack")
            && !reaction
        {
            let continuation = self.build_attack_continuation(
                src, tgt, atk, settled_attack_total, crit, weapon_amount, true,
            );
            match self.r34_post_hit_smite(continuation) {
                crate::rule34::SmiteResult::Pending => return,
                crate::rule34::SmiteResult::Chosen(smite) => {
                    let detail = smite.damage_detail(self.web_events.is_some());
                    riders.push((smite.damage, smite.damage_type, detail));
                    Some(smite)
                }
                crate::rule34::SmiteResult::Declined => None,
            }
        } else {
            None
        };
        if self.rule_version >= 37 && !def.no_damage && def.item.is_some()
            && self.has_effect(src, EffKey::DivineFavor)
        {
            let dice = self.roll_dice(src, "spells.divine_favor", if crit { 2 } else { 1 }, 4);
            let value = dice.iter().sum();
            let detail = self.web_events.is_some().then(||
                format!("Divine Favor: {}", crate::web_events::fmt_dice_roll(4, &dice, 0, false, value)));
            let index = riders.len() - usize::from(smite.is_some());
            riders.insert(index, (value, Dmg::Radiant, detail));
        }
        let ensnaring = if self.rule_version >= 37 && !def.no_damage && def.save_attack.is_none() && !reaction {
            let hit = self.build_attack_continuation(src, tgt, atk, settled_attack_total, crit, weapon_amount, true);
            match self.r37_offer_ensnaring_strike(hit, def.name != "unarmed_attack") {
                crate::rule37::EnsnaringOffer::Pending => return,
                crate::rule37::EnsnaringOffer::Cast(cast) => Some(cast),
                crate::rule37::EnsnaringOffer::Declined => None,
            }
        } else {
            None
        };
        let mut uncanny_before: Option<i32> = None;
        if uncanny_window && t.lay_on_hands_max > 0 {
            match self.try_uncanny_dodge_ex(src, tgt) {
                crate::reactions::UncannyOutcome::Pending => return,
                outcome => uncanny = outcome == crate::reactions::UncannyOutcome::Yes,
            }
        }
        if uncanny {
            let base_before = weapon_amount + sneak_damage;
            let before = base_before + riders.iter().map(|rider| rider.0).sum::<i32>();
            weapon_amount /= 2;
            sneak_damage /= 2;
            for r in riders.iter_mut() {
                r.0 /= 2;
            }
            if self.web_replay_version >= 40 {
                let after = weapon_amount + sneak_damage + riders.iter().map(|rider| rider.0).sum::<i32>();
                uncanny_before = Some(base_before);
                self.emit_web(crate::web_events::WebEv::UncannyDodge { tgt, src, before, after });
            }
        }
        let mut hs = HitState { kill_at_zero: def.kill_at_zero, pool_concentration: self.rule_version >= 37, ..HitState::default() };
        // a `no_damage` action has no damage event (`damage_event` skipped)
        let effective_damage_type = if sacred.is_some_and(|choice| choice.radiant) {
            Dmg::Radiant
        } else if self.rule_version >= 37
            && self.has_shillelagh(src)
            && def.melee_type
            && matches!(def.name, "club" | "quarterstaff" | "Club" | "Quarterstaff")
        {
            Dmg::Force
        } else {
            def.damage_type
        };
        let rolled_amount = weapon_amount + sneak_damage;
        let deflect_res = if self.rule_version >= 37 && !def.no_damage && def.save_attack.is_none() {
            self.r35_apply_deflect_attacks(
                src,
                tgt,
                &mut weapon_amount,
                &mut sneak_damage,
                effective_damage_type,
                &mut riders,
                def.ranged || def.thrown,
                deflect_offered,
            )
        } else {
            None
        };
        if self.pending_decision.is_some() {
            return;
        }
        let amount: i32 = weapon_amount + sneak_damage;
        if self.rule_version >= 37 && !def.no_damage && def.save_attack.is_none()
            && !deflect_res.is_some_and(|d| d.remaining_total == 0)
        {
            let extra = self.r37_roll_hit_riders(src, tgt, effective_damage_type, crit, def.name != "unarmed_attack");
            riders.extend(extra.into_iter().map(|(value, dt, detail)| (if uncanny { value / 2 } else { value }, dt, detail)));
        }
        let combined = self.rule_version >= 17 && !def.no_damage && !riders.is_empty();
        let mut rider_applied = Vec::new();
        let mut rider_offset = self.web_events.as_ref().map(|events| events.len() + usize::from(!def.no_damage));
        let mut mastery_damage_dealt = 0i32;
        let rider_mods: Vec<(bool, bool, bool)> = if self.web_events.is_some() {
            riders.iter().map(|&(_, dt, _)| (self.damage_resisted(tgt, dt), self.damage_immune(tgt, dt), self.damage_vulnerable(tgt, dt))).collect()
        } else {
            Vec::new()
        };
        let applied = if def.no_damage {
            if def.save_attack.is_some() {
                let sp = self.units[src].pos;
                let tp = self.units[tgt].pos;
                self.emit_web(crate::web_events::WebEv::AttackOutcome {
                    src,
                    tgt: Some(tgt),
                    src_pos: sp,
                    tgt_pos: tp,
                    attack_name: atk_name,
                    spell_style: None,
                    ranged_weapon: def.ranged,
                    hit: true,
                    crit: false,
                    reaction,
                    save: Some(SaveOutcome::Failed),
                    save_info: save_attack_info,
                    dt: None,
                    raw_damage: 0,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    rage_bonus: 0,
                    atk_roll_fmt: None,
                    dmg_roll_fmt: None,
                });
            }
            None
        } else {
            let sp = self.units[src].pos;
            let tp = self.units[tgt].pos;
            let log_damage_type = if self.rule_version >= 37 { effective_damage_type } else { def.damage_type };
            let base_resisted = self.damage_resisted(tgt, log_damage_type);
            let base_immune = self.damage_immune(tgt, log_damage_type);
            let base_vulnerable = self.damage_vulnerable(tgt, effective_damage_type);
            let rage_bonus = {
                let unit = &self.units[src];
                if unit.t.pc && unit.t.barbarian && self.is_raging(src) && def.melee_type {
                    let m = match def.ability {
                        AtkAbility::Finesse => unit.str_mod().max(ability_mod(unit.t.abil[1])),
                        _ => unit.str_mod(),
                    };
                    if m == unit.str_mod() { unit.t.rage_damage } else { 0 }
                } else {
                    0
                }
            };
            let dmg_roll_fmt = if self.web_events.is_some() {
                Some(crate::web_events::fmt_weapon_damage_roll_ex(
                    dmg.sides,
                    &base,
                    dmg.modifier,
                    frenzy_rolls.as_deref(),
                    if self.web_replay_version >= 40 { sneak_rolls.as_deref() } else { None },
                    if self.web_replay_version >= 40 { uncanny_before } else { None },
                    rolled_amount, // Deflect Attacks has its own line
                    self.rule_version >= 17,
                    self.web_replay_version >= 40,
                ))
            } else {
                None
            };
            let ev_idx = self.web_events.as_ref().map(|b| b.len());
            self.emit_web(crate::web_events::WebEv::AttackOutcome {
                src,
                tgt: Some(tgt),
                src_pos: sp,
                tgt_pos: tp,
                attack_name: atk_name,
                spell_style: None,
                ranged_weapon: def.ranged,
                hit: true,
                crit,
                reaction,
                save: def.save_attack.map(|_| SaveOutcome::Failed),
                save_info: save_attack_info,
                dt: Some(effective_damage_type),
                raw_damage: amount,
                applied_damage: 0,
                resisted: base_resisted,
                immune: base_immune,
                vulnerable: base_vulnerable,
                rage_bonus,
                atk_roll_fmt,
                dmg_roll_fmt,
            });
            let app = if let Some(dres) = deflect_res.filter(|d| d.remaining_total == 0) {
                // Deflect Attacks reduced total damage to 0: skip take_damage & Concentration save,
                // and offer 1-Focus Redirect!
                self.r35_resolve_deflect_redirect(tgt, src, dres.ranged, dres.damage_type);
                Some(0)
            } else if combined {
                let hit = self.r37_apply_typed_hit(src, tgt, amount, effective_damage_type, &riders, crit, &mut hs);
                rider_applied = hit.rider_applied;
                mastery_damage_dealt = hit.total;
                Some(hit.base_applied)
            } else {
                mastery_damage_dealt = self.adjusted_damage(tgt, amount, effective_damage_type).unwrap_or(0);
                self.damage_event(src, tgt, amount, effective_damage_type, crit, &mut hs)
            };
            if let (Some(idx), Some(buf)) = (ev_idx, &mut self.web_events) {
                if let crate::web_events::WebEv::AttackOutcome { applied_damage, .. } = &mut buf[idx] {
                    *applied_damage = app.unwrap_or(0).max(0);
                }
            }
            app
        };
        if self.rule_version >= 37 && self.web_human_reactions && self.pending_decision.is_some() {
            return;
        }
        if let Some(smite) = smite {
            self.r34_commit_smite_effect(src, tgt, &smite);
        }
        if let Some(ref es) = ensnaring {
            self.r37_commit_ensnaring_strike(src, tgt, es);
        }
        if self.rule_version >= 37 {
            self.r35_post_hit_monk_features(src, tgt, self.r35_is_monk_attack(src, atk), monk_attack == Some(true));
            if self.pending_decision.is_some() {
                return;
            }
        }
        if def.sap && !self.units[tgt].dead() {
            self.emit_web(crate::web_events::WebEv::SapApplied { source: src, target: tgt });
        }
        if crit {
            self.offer_champion_movement(src);
        }
        // `consume_resource`: a hero's thrown weapon lands at the target's
        // square, hit or miss (N20-041 fixed; natural20 puts it on the
        // square's Ground object, which nothing in a fight reads). It no
        // longer enters the target's inventory, so a Goblin Minion hit by a
        // thrown dagger does not gain one.
        if def.save_attack.is_none() {
            self.note_attack_roll(src, Some(tgt), def, true);
            let _ = self.consume_help_distract(src, orig_tgt);
        }
        if let Some(is_nick) = two_weapon_nick {
            if def.thrown {
                if let Some(i) = def.item {
                    let unit = &mut self.units[src];
                    match t.spares.iter().position(|s| s.0 == i) {
                        Some(k) if unit.spares[k] > 0 => {
                            unit.spares[k] -= 1;
                            self.notes.thrown_spare += 1;
                        }
                        _ => {
                            unit.gear_off |= 1 << i;
                            self.notes.thrown_held += 1;
                        }
                    }
                }
            }
            let u = &mut self.units[src];
            if is_nick {
                u.nick_used = true;
            } else {
                u.bonus = (u.bonus - 1).max(0);
            }
            u.two_weapon = false;
            u.two_weapon_atk = None;
            u.light_extra_attack_used = true;
            u.break_stealth();
        } else if monk_attack.is_some() || self.r37_in_horde_breaker {
            self.units[src].break_stealth();
        } else {
            self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
            if self.rule_version >= 37 && !reaction && !cleave {
                if def.light && !self.units[src].light_extra_attack_used {
                    self.units[src].two_weapon_atk = Some(atk);
                }
            }
        }
        if self.rule_version >= 37 {
            self.r37_record_horde_breaker_attack(src, tgt, atk, reaction, self.r37_in_horde_breaker);
        }
        if self.rule_version >= 37 {
            if let Some(cs) = applied_cunning_strike {
                // SRD 5.2.1 p. 63: Cunning Strike Withdraw applies to the Rogue even when the attack kills the target
                // (Trip and Poison guard `self.units[tgt].dead()` internally).
                self.apply_cunning_strike(src, tgt, cs);
            }
        }
        if self.rule_version >= 37 && !self.units[tgt].dead() {
            let dealt = mastery_damage_dealt > 0;
            if dealt && def.vex {
                self.units[src].vex_target = Some(tgt);
                self.units[src].vex_applied_turn = true;
            }
            if dealt && def.slow {
                let old_speed = self.speed_of(tgt);
                self.units[tgt].mastery_slow_from = Some(src);
                self.adjust_movement_for_speed_change(tgt, old_speed);
            }
            if let Some(dc) = def.homunculus_bite_dc {
                self.apply_homunculus_bite(src, tgt, dc);
            }
        }
        if let Some(cands) = window {
            // `open_cleave_window` (the item's commit)
            self.notes.cleave_windows += 1;
            self.units[src].cleave = Some((atk, cands));
        }
        for (index, (amount, dt, roll)) in riders.into_iter().enumerate() {
            if !combined && self.units[tgt].dead() {
                continue;
            }
            let applied = if combined { Some(rider_applied.get(index).copied().unwrap_or(0)) } else { self.take_damage(tgt, amount, dt, crit, Some(&mut hs), Some(src)) };
            if let (Some(amount), Some(events)) = (applied, &mut self.web_events) {
                let first_adv = def.additional.len();
                let adv_riders = first_adv..first_adv + if had_adv { def.additional_adv.len() } else { 0 };
                let (plain_roll, advantage_roll) = if adv_riders.contains(&index) { (None, roll) } else { (roll, None) };
                let (resisted, immune, vulnerable) = rider_mods.get(index).copied().unwrap_or((false, false, false));
                let event = crate::web_events::WebEv::RiderDamage {
                    tgt, applied_damage: amount.max(0), dt, plain_roll, advantage_roll, resisted, immune, vulnerable,
                };
                if self.rule_version >= 17 {
                    let next = rider_offset.as_mut().unwrap();
                    events.insert(*next, event);
                    *next += 1;
                } else {
                    events.push(event);
                }
            }
        }
        for (ability, dc, passed, roll_fmt, condition) in on_hit_saves {
            self.emit_web(crate::web_events::WebEv::OnHitSave {
                src,
                tgt,
                attack_name: atk_name,
                ability,
                dc,
                passed,
                roll_fmt,
                condition,
            });
        }
        for e in effects {
            match e {
                HitEffect::Condition(Condition::Paralyzed) => {
                    if !self.units[tgt].dead() && !self.units[tgt].t.immune_paralyzed {
                        let own_turn = self.started && !self.order.is_empty() && self.current() == tgt;
                        let unit = &mut self.units[tgt];
                        unit.add_status(St::Paralyzed);
                        unit.paralysis.push(own_turn);
                        // `TimedConditionEffect.apply_to`: Incapacitated ends a rage
                        self.lose_dodge_if_ineligible(tgt);
                        self.end_rage_if_incapacitated(tgt);
                    }
                }
                HitEffect::LifeDrain => {
                    let drained = applied.unwrap_or(0);
                    self.reduce_max_hp(tgt, drained);
                }
                HitEffect::Curse => {
                    // `NoHealingEffect.apply_to(indefinite=True)`: one curse per creature
                    if !self.units[tgt].dead() && !self.units[tgt].cursed {
                        let unit = &mut self.units[tgt];
                        unit.cursed = true;
                        if !unit.effect_key_order.contains(&crate::effects::MarkSlot::HealOverride) {
                            unit.effect_key_order.push(crate::effects::MarkSlot::HealOverride);
                        }
                        self.notes.curses += 1;
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: "is cursed and cannot regain HP".to_string(),
                        });
                    }
                }
                HitEffect::Frighten => {
                    self.notes.glare_fail += 1;
                    let was_immune = self.units[tgt].dead() || self.immune_to_fright(tgt) || self.pfeg_wards(tgt, src);
                    self.apply_source_fear(tgt, src);
                    if !was_immune {
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: "is Frightened".to_string(),
                        });
                    }
                }
                HitEffect::Push { distance } => {
                    if !self.units[tgt].dead() {
                        let old_pos = self.units[tgt].pos;
                        let dest = self.push_square_dist(tgt, self.units[src].pos, &[], distance);
                        if dest != old_pos && self.placeable(tgt, dest) {
                            if self.rule_version >= 37 {
                                self.push_to(tgt, dest);
                            } else {
                                self.move_to(tgt, dest);
                                self.prune_grapples_around(tgt);
                            }
                            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                                src,
                                tgt,
                                message: format!("is pushed from [{}, {}] to [{}, {}]", old_pos.0, old_pos.1, dest.0, dest.1),
                            });
                        }
                    }
                }
                HitEffect::Grapple { escape_dc } => {
                    if !self.units[tgt].dead() && !self.units[tgt].t.immune_grappled {
                        self.apply_grapple(src, tgt, escape_dc);
                        let msg = match escape_dc {
                            Some(dc) => format!("is Grappled by {{src}} (escape DC {dc})"),
                            None => "is Grappled by {src}".to_string(),
                        };
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: msg,
                        });
                    }
                }
                HitEffect::Charm { duration, save_dc, repeat_save_when_harmed } => {
                    if self.apply_charm(tgt, src, save_dc, duration, repeat_save_when_harmed, false, None) {
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: "is Charmed by {src}".to_string(),
                        });
                    }
                }
                HitEffect::AutoProne => {
                    if !self.units[tgt].dead() && !self.units[tgt].t.immune_prone && !self.units[tgt].has(St::Prone) {
                        self.knock_prone(tgt);
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: "is knocked Prone".to_string(),
                        });
                    }
                }
                HitEffect::ConsumeLife { heal_die } => {
                    if !self.units[tgt].dead() {
                        self.make_dead_with_reason(tgt, Some("Consume Life"));
                    }
                    if !self.units[src].dead() {
                        let rolls = self.roll_dice(src, "heal", heal_die.count, heal_die.sides);
                        let healed_amt: i32 = rolls.iter().sum::<i32>() + heal_die.modifier;
                        let hp_before = self.units[src].hp;
                        self.heal(src, healed_amt);
                        if self.web_events.is_some() {
                            let actual = (self.units[src].hp - hp_before).max(0);
                            let roll_fmt = crate::web_events::fmt_dice_roll(heal_die.sides, &rolls, heal_die.modifier, false, healed_amt);
                            self.emit_web(crate::web_events::WebEv::ConsumeLifeHeal {
                                src,
                                roll_fmt,
                                healed: actual,
                            });
                        }
                    }
                }
                HitEffect::StrengthDrain => {
                    let v = self.trace.draw("", "fn:apply", 4, RollMode::Normal).one();
                    let sp = self.units[src].pos;
                    let tp = self.units[tgt].pos;
                    let strength_before = self.units[tgt].strength();
                    let event_index = self.web_events.as_ref().map(Vec::len);
                    if strength_before - v < 1 {
                        self.make_dead_with_reason(tgt, Some("Strength drained to 0"));
                    } else {
                        let unit = &mut self.units[tgt];
                        unit.str_drain = Some(unit.str_drain.unwrap_or(0) + v);
                        if !unit.effect_key_order.contains(&crate::effects::MarkSlot::StrengthOverride) {
                            unit.effect_key_order.push(crate::effects::MarkSlot::StrengthOverride);
                        }
                    }
                    // `attack_action.py:498`: `'died': target.dead()`
                    let is_dead = self.units[tgt].dead();
                    if let (Some(index), Some(events)) = (event_index, &mut self.web_events) {
                        let event = crate::web_events::WebEv::StrengthDrain {
                            attacker: src, target: tgt, src_pos: sp, tgt_pos: tp,
                            drain: v, strength_before, died: is_dead,
                        };
                        if self.rule_version >= 17 {
                            events.insert(index, event); // Roll before a death caused by the drain.
                        } else {
                            events.push(event);
                        }
                    }
                }
            }
        }
    }

    /// `monster_traits.reduce_max_hp`.
    pub(super) fn reduce_max_hp(&mut self, u: usize, amount: i32) {
        if amount <= 0 || self.units[u].dead() {
            return;
        }
        let before = self.max_hp_of(u);
        self.units[u].max_hp_reduction += amount;
        let mhp = self.max_hp_of(u);
        if self.rule_version >= 17 && mhp != before {
            self.emit_web(crate::web_events::WebEv::LifeDrainMaximum { target: u, before, after: mhp });
        }
        if mhp <= 0 {
            self.units[u].hp = 0;
            self.make_dead_with_reason(u, Some("HP maximum reduced to 0"));
            return;
        }
        if self.units[u].hp > mhp {
            self.units[u].hp = mhp;
        }
    }

    /// `AttackAction._resolve_blind_attack` + commit: a creature at the
    /// square that the attacker can't see is attacked normally (the unseen
    /// target gives Disadvantage); otherwise the attack automatically misses
    /// after its roll and is committed as a `blind_miss` (`consume_resource`).
    ///
    /// On web v19+ human square attacks (`web_human_blind_attack`, enabled only
    /// transiently inside `WebArena::perform`), an empty-square attack also
    /// spends Sap and fires `HookEv::AttackResolved` (Invisibility / Sanctuary
    /// break) without changing the Natural20 `1d20` Disadvantage draw, so
    /// invisible, Sanctuary-warded, and sapped heroes get identical post-state
    /// on occupied and empty squares.
    pub(super) fn do_blind_attack(&mut self, src: usize, atk: usize, square: Pos) {
        self.notes.blind_attacks += 1;
        let occupant = (0..self.units.len())
            .find(|&o| o != src && self.unit_occupies(o, square) && !self.units[o].dead() && !self.can_see(src, o));
        if let Some(o) = occupant {
            self.do_attack_inner(src, atk, o, false, false, Some(o), None, None, None, None);
            return;
        }
        let t = self.units[src].t.clone();
        let def = &t.attacks[atk];
        if self.web_human_blind_attack {
            if self.units[src].sap.is_some() {
                self.units[src].sap = None;
                self.notes.sap_spent += 1;
            }
            self.consume_vicious_mockery(src);
        }
        let (_face, dv) = self.roll_d20_raw(src, "attack", RollMode::Disadvantage);
        let blind_fmt = if self.web_events.is_some() {
            let (to_hit, _, _) = self.attack_numbers_ex(src, atk, false);
            Some(crate::web_events::fmt_d20_roll(dv, RollMode::Disadvantage, to_hit, None))
        } else {
            None
        };
        if self.web_human_blind_attack {
            self.resolve_trigger(src, HookEv::AttackResolved);
        }
        // the `blind_miss` item has the attack roll and no target
        self.emit_blind_miss(src, atk, square, blind_fmt);
        self.note_attack_roll(src, None, def, false);
        self.consume_attack(src, atk, false, None);
        if self.rule_version >= 37 && def.light && !self.units[src].light_extra_attack_used {
            self.units[src].two_weapon_atk = Some(atk);
        }
    }

    pub(crate) fn do_blind_two_weapon_attack(&mut self, src: usize, atk: usize, square: Pos, nick: bool) {
        self.notes.blind_attacks += 1;
        let occupant = (0..self.units.len())
            .find(|&o| o != src && self.unit_occupies(o, square) && !self.units[o].dead() && !self.can_see(src, o));
        if let Some(o) = occupant {
            self.do_attack_inner(src, atk, o, false, false, Some(o), Some(nick), None, None, None);
            return;
        }
        let t = self.units[src].t.clone();
        let def = &t.attacks[atk];
        if self.web_human_blind_attack {
            if self.units[src].sap.is_some() {
                self.units[src].sap = None;
                self.notes.sap_spent += 1;
            }
            self.consume_vicious_mockery(src);
        }
        let (_face, dv) = self.roll_d20_raw(src, "attack", RollMode::Disadvantage);
        let blind_fmt = if self.web_events.is_some() {
            let (to_hit, _, _) = self.attack_numbers_ex(src, atk, !t.two_weapon_fighting);
            Some(crate::web_events::fmt_d20_roll(dv, RollMode::Disadvantage, to_hit, None))
        } else {
            None
        };
        if self.web_human_blind_attack {
            self.resolve_trigger(src, HookEv::AttackResolved);
        }
        self.emit_blind_miss(src, atk, square, blind_fmt);
        self.note_attack_roll(src, None, def, false);
        if def.thrown {
            if let Some(weapon) = self.r34_default_weapon_handle(src, atk) {
                self.r34_throw_weapon(src, weapon);
            }
        }
        let u = &mut self.units[src];
        if nick {
            u.nick_used = true;
        } else {
            u.bonus = (u.bonus - 1).max(0);
        }
        u.two_weapon = false;
        u.two_weapon_atk = None;
        u.light_extra_attack_used = true;
        u.break_stealth();
    }

    pub(crate) fn do_sacred_blind_attack(&mut self, src: usize, atk: usize, square: Pos, choice: crate::rule34::SacredAttack) {
        if !self.r34_activate_or_validate_sacred_weapon_blind(src, atk, choice) {
            return;
        }
        self.notes.blind_attacks += 1;
        let occupant = (0..self.units.len())
            .find(|&o| o != src && self.unit_occupies(o, square) && !self.units[o].dead() && !self.can_see(src, o));
        if let Some(o) = occupant {
            self.do_attack_inner(src, atk, o, false, false, Some(o), None, None, Some(choice), None);
            return;
        }
        let t = self.units[src].t.clone();
        let def = &t.attacks[atk];
        if self.web_human_blind_attack {
            if self.units[src].sap.is_some() {
                self.units[src].sap = None;
                self.notes.sap_spent += 1;
            }
            self.consume_vicious_mockery(src);
        }
        let (_face, dv) = self.roll_d20_raw(src, "attack", RollMode::Disadvantage);
        let blind_fmt = if self.web_events.is_some() {
            let (mut to_hit, _, _) = self.attack_numbers_ex(src, atk, false);
            let default = self.r34_default_weapon_handle(src, atk);
            let default_sacred = default.map_or(0, |w| self.r34_sacred_weapon_attack_bonus(src, w));
            to_hit += self.r34_sacred_weapon_attack_bonus(src, choice.weapon) - default_sacred;
            Some(crate::web_events::fmt_d20_roll(dv, RollMode::Disadvantage, to_hit, None))
        } else {
            None
        };
        if self.web_human_blind_attack {
            self.resolve_trigger(src, HookEv::AttackResolved);
        }
        self.emit_blind_miss(src, atk, square, blind_fmt);
        self.note_attack_roll(src, None, def, false);
        self.consume_attack(src, atk, false, Some(choice.weapon));
        if self.rule_version >= 37 && def.light && !self.units[src].light_extra_attack_used {
            self.units[src].two_weapon_atk = Some(atk);
        }
    }

    /// `HideBonusAction` resolve + apply under the 2024 rule
    /// (`Ruleset.hide_model()` `dc15_out_of_sight`, N20-039): the Stealth
    /// check (one d20, Disadvantage while poisoned or frightened by a source
    /// in sight), then the Hide fails if any conscious opponent can see the
    /// hider (its own hidden status set aside: line of sight) or the total is
    /// below 15; a success hides it with that total. The bonus action is
    /// spent either way; a failure leaves an earlier hidden status as it was.
    pub(super) fn do_hide(&mut self, u: usize) {
        self.notes.hide_attempts += 1;
        let modifier = if self.rule_version >= 37 {
            self.units[u]
                .t
                .nimble_escape
                .or(self.units[u].t.shadow_stealth)
                .unwrap_or(self.units[u].t.stealth_mod)
                + self.r37_stealth_bonus(u)
        } else {
            self.units[u].t.nimble_escape.or(self.units[u].t.shadow_stealth).unwrap_or(0)
        };
        let gt = self.gt();
        let unit = &self.units[u];
        let feared = unit.frightened_by.iter().any(|&(f, until, _)| gt < until && !self.units[f].dead() && self.can_see(u, f))
            || unit.source_fear.iter().any(|&(f, _, _)| !self.units[f].dead() && self.can_see(u, f));
        let dis = unit.poisoned() || feared || self.r36_hex_disadvantage_on_check(u, Ability::Dex);
        let helped = self.rule_version >= 37 && self.consume_help_check(u, "stealth");
        let mode = RollMode::from_flags(helped, dis);
        let face = self.roll_d20(u, "dice roll for stealth", mode);
        let mut total = face + plus_string_modifier(modifier);
        let seen = (0..self.units.len()).any(|o| {
            let x = &self.units[o];
            o != u && !x.dead() && self.opposing(o, u) && x.conscious() && self.sees_hider_clearly(o, u)
        });
        if !seen {
            if let Some((_, boosted)) = self.try_bardic_inspiration(u, total, 15, "Stealth check") {
                total = boosted;
            }
            match self.try_cutting_words_ability_check_ex(u, total, 15, "Stealth check") {
                crate::reactions::CuttingWordsOutcome::Pending => return,
                crate::reactions::CuttingWordsOutcome::Applied((_, _, lowered, _)) => {
                    total = lowered;
                }
                crate::reactions::CuttingWordsOutcome::None => {}
            }
        }
        self.emit_web(crate::web_events::WebEv::HideResult { actor: u, total, seen });
        if !seen && total >= 15 {
            self.notes.hide_success += 1;
            let unit = &mut self.units[u];
            unit.add_status(St::Hidden);
            unit.hidden_stealth = Some(total);
        }
        let unit = &mut self.units[u];
        unit.bonus = (unit.bonus - 1).max(0);
    }

    /// `npc_reactions.attack_roll_window` (`swap_retarget`, the Goblin Boss's
    /// Redirect Attack), after the attack roll is final and before the AC
    /// comparison. Any roll opens the window if the target is conscious, has
    /// its reaction and (`requires_sight`) sees the attacker. Each conscious ally
    /// of an allowed size within range (Map.distance in squares x 5 ft) is an
    /// option, sorted by unit id. The native controller prefers the healthiest
    /// ally on a hit and keeps its reaction on a miss. The two swap squares (no movement, no opportunity
    /// attacks), the target's reaction is spent, and the ally becomes the
    /// target. No draws. Returns the ally.
    pub(crate) fn redirect_window(&mut self, attacker: usize, tgt: usize, face: i32, total: i32, weapon: bool, origin: Pos) -> Option<usize> {
        let spec = self.units[tgt].t.swap_retarget.as_ref()?;
        if tgt == attacker {
            return None;
        }
        let t = &self.units[tgt];
        if !t.conscious() || t.incapacitated() || !t.has_reaction() || t.t.token_size != 1 {
            return None;
        }
        let would_hit = if face == 1 {
            false
        } else if face == 20 || (weapon && self.units[attacker].t.improved_critical && face >= 19) {
            true
        } else {
            total >= self.attack_ac(Some(attacker), origin, tgt)
        };
        if (self.rule_version < 17 && !would_hit) || (spec.requires_sight && !self.can_see(tgt, attacker)) {
            return None;
        }
        let mut allies: Vec<usize> = (0..self.units.len())
            .filter(|&o| {
                let x = &self.units[o];
                o != tgt
                    && o != attacker
                    && self.allies(tgt, o)
                    && !x.dead()
                    && x.conscious()
                    && x.t.token_size == 1
                    && (spec.ally_sizes.is_empty() || spec.ally_sizes.contains(&x.t.size))
                    && self.dist(tgt, o) * 5 <= spec.range
            })
            .collect();
        if allies.is_empty() {
            return None;
        }
        allies.sort_by(|&a, &b| self.units[a].id.cmp(&self.units[b].id));
        let opts: Vec<Act> = allies.into_iter().map(|ally| Act::RedirectAttack { ally, would_hit }).collect();
        let Some(Act::RedirectAttack { ally, .. }) = self.select_reaction(tgt, opts) else { return None };
        self.swap_places(tgt, ally);
        let unit = &mut self.units[tgt];
        unit.reaction = (unit.reaction - 1).max(0);
        self.notes.redirects += 1;
        self.emit_web(crate::web_events::WebEv::Redirected { boss: tgt, ally });
        Some(ally)
    }

    /// `Map.swap_places`: two one-square creatures exchange squares (not
    /// movement: no speed, no opportunity attacks, no triggers).
    pub(crate) fn swap_places(&mut self, a: usize, b: usize) {
        let (pa, pb) = (self.units[a].pos, self.units[b].pos);
        let (ia, ib) = (self.grid.index(pa.0, pa.1), self.grid.index(pb.0, pb.1));
        self.occ[ia] = Some(b as u8);
        self.occ[ib] = Some(a as u8);
        self.units[a].pos = pb;
        self.units[b].pos = pa;
        self.reveal_exposed_hiders();
    }

    /// `AttackAction.consume_resource` (thrown weapons, action economy and
    /// multiattack).
    pub(super) fn consume_attack(&mut self, src: usize, atk: usize, reaction: bool,
                      weapon: Option<crate::rule34::WeaponHandle>) {
        let t = self.units[src].t.clone();
        let def = &t.attacks[atk];
        if def.recharge.is_some() && !self.units[src].recharge_spent.contains(&def.name) {
            self.units[src].recharge_spent.push(def.name);
        }
        if let (true, Some(k)) = (def.thrown, def.npc_item) {
            // an NPC throw spends one of the items its attack is made with
            // (hit, miss or blind miss); the thrown item is not tracked
            let n = &mut self.units[src].items[k as usize];
            *n = (*n - 1).max(0);
            self.notes.npc_throws += 1;
        } else if def.thrown {
            // a spare copy in the inventory goes first, then the held one
            // is unequipped (it lands at the target's square, N20-041)
            let tracked = self.units[src].weapon_state.is_some();
            if let Some(handle) = weapon.or_else(|| {
                if tracked { self.r34_default_weapon_handle(src, atk) } else { None }
            }) {
                self.r34_throw_weapon(src, handle);
            } else if let Some(i) = def.item {
                let unit = &mut self.units[src];
                match t.spares.iter().position(|s| s.0 == i) {
                    Some(k) if unit.spares[k] > 0 => {
                        unit.spares[k] -= 1;
                        self.notes.thrown_spare += 1;
                    }
                    _ => {
                        unit.gear_off |= 1 << i;
                        self.notes.thrown_held += 1;
                    }
                }
            }
        }
        {
            let u = &mut self.units[src];
            if def.multiattack_group.is_some() && !reaction && !def.bonus_action {
                u.ma_started = true;
            }
            if reaction {
                u.reaction = (u.reaction - 1).max(0);
            } else if def.bonus_action {
                u.bonus = (u.bonus - 1).max(0);
            } else if self.rule_version >= 37 && t.pc && u.extra_attacks_remaining > 0 {
                u.extra_attacks_remaining -= 1;
            } else {
                u.action = (u.action - 1).max(0);
                if self.rule_version >= 37 && t.pc && t.extra_attacks > 1 {
                    u.extra_attacks_remaining = i32::from(t.extra_attacks) - 1;
                }
            }
            // `two_weapon`: an attack with a light weapon (hand slots 0.5)
            // sets it unless already set; under Rule 37 (SRD 5.2.1), Extra Attack
            // with Light weapons keeps `two_weapon` armed until the extra attack is used.
            let light = t.pc && def.item.is_some_and(|i| t.gear[i as usize].1 == 0.5);
            if self.rule_version >= 37 {
                if light && !u.light_extra_attack_used && !reaction && !def.bonus_action {
                    u.two_weapon = true;
                }
            } else {
                u.two_weapon = light && !u.two_weapon;
            }
            // the attack reveals a hidden attacker
            u.break_stealth();
        }
        if (t.pc && !(self.rule_version >= 37 && self.is_wild_shaped(src))) || def.bonus_action {
            return;
        }
        let name = def.name;
        let mut narrowed = false;
        if !self.units[src].ma_combos.is_empty() && def.multiattack_group.is_some() && !reaction {
            self.narrow_multiattack(src, Some(name));
            narrowed = true;
            if self.units[src].ma_groups.iter().all(|(_, v)| v.is_empty()) {
                self.clear_multiattack(src);
            }
        }
        if !narrowed {
            let mut clear = false;
            for (_, attacks) in self.units[src].ma_groups.iter_mut() {
                if let Some(i) = attacks.iter().position(|n| *n == name) {
                    attacks.remove(i);
                    if attacks.is_empty() {
                        clear = true;
                    }
                }
            }
            if clear {
                self.clear_multiattack(src);
            }
        }
    }

    // ------------------------------------------------------------------
    // Damage, death, healing
    // ------------------------------------------------------------------

    /// `Entity.take_damage`.
    /// `_third_party_reaction_scan`: on a hit, every other conscious creature
    /// with its reaction lists its prepared spells, which creates a PC's
    /// lazily registered free-cast pools.
    pub fn reaction_scan(&mut self, src: usize, tgt: usize, hit: bool) {
        if !hit {
            return;
        }
        for j in 0..self.units.len() {
            if j == src || j == tgt {
                continue;
            }
            let u = &self.units[j];
            if u.t.pc && u.t.caster.is_some() && u.conscious() && u.has_reaction() {
                self.units[j].pools_init = true;
            }
        }
    }

    pub fn take_damage(
        &mut self,
        u: usize,
        dmg: i32,
        dt: Dmg,
        critical: bool,
        hit_state: Option<&mut HitState>,
        attacker: Option<usize>,
    ) -> Option<i32> {
        if self.rule_version >= 37 && self.try_lightning_absorption(u, dmg, dt) {
            return Some(0);
        }
        let was_up = self.units[u].hp > 0;
        let total = self.adjusted_damage(u, dmg, dt)?;
        let res = self.apply_adjusted_damage(u, total, dt, critical, hit_state, attacker);
        if self.rule_version >= 37 && was_up && self.units[u].hp <= 0 && self.pending_decision.is_none() {
            self.dispatch_ready_triggers_ex("goes_down", u, None, attacker);
        }
        res
    }

    pub(crate) fn damage_resisted(&self, u: usize, dt: Dmg) -> bool {
        let t = &self.units[u].t;
        (t.immune & dt.bit() == 0) && self.resists(u, dt) && (t.vulnerable & dt.bit() == 0)
    }

    pub(crate) fn damage_immune(&self, u: usize, dt: Dmg) -> bool {
        (self.units[u].t.immune & dt.bit() != 0)
            || (self.rule_version >= 37 && dt == Dmg::Thunder && self.r37_entirely_in_silence(u))
    }

    pub(crate) fn damage_vulnerable(&self, u: usize, dt: Dmg) -> bool {
        let t = &self.units[u].t;
        !self.damage_immune(u, dt) && (t.vulnerable & dt.bit() != 0) && !self.resists(u, dt)
    }

    pub(crate) fn adjusted_damage(&self, u: usize, dmg: i32, dt: Dmg) -> Option<i32> {
        let t = &self.units[u].t;
        if self.damage_immune(u, dt) { return None; }
        let amount = match (self.resists(u, dt), t.vulnerable & dt.bit() != 0) {
            (true, false) => dmg.div_euclid(2),
            (false, true) => dmg * 2,
            _ => dmg,
        };
        Some(amount.max(0))
    }

    pub(crate) fn trigger_aversion_to_fire(&mut self, u: usize, attacker: Option<usize>) {
        if self.rule_version < 37 || !self.units[u].t.aversion_to_fire {
            return;
        }
        let own_turn = self.started && !self.order.is_empty() && self.current() == u;
        self.units[u].aversion_to_fire_turns = if own_turn { 2 } else { 1 };
        if self.units[u].hp <= 0 {
            return;
        }
        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
            src: attacker.unwrap_or(u),
            tgt: u,
            message: "suffers Aversion to Fire (Disadvantage on attacks and ability checks until the end of its next turn)".to_string(),
        });
    }

    pub(crate) fn apply_adjusted_damage(&mut self, u: usize, mut total: i32, dt: Dmg, critical: bool,
                             hit_state: Option<&mut HitState>, attacker: Option<usize>) -> Option<i32> {
        let t = self.units[u].t.clone();
        // Rule 26: damage absorbed by temporary hit points is still damage
        // taken for Concentration (SRD 5.2.1 p. 179, Temporary Hit Points).
        let taken = total;
        // temporary hit points
        let temp_before = self.units[u].temp_hp;
        if total > 0 && temp_before > 0 {
            let absorbed = total.min(temp_before);
            total -= absorbed;
            self.units[u].temp_hp -= absorbed;
            if self.web_replay_version >= 40 && absorbed > 0 {
                self.emit_web(crate::web_events::WebEv::TempHpAbsorbed { target: u, absorbed });
            }
        }
        // `after_take_damage_hook` lists the target's prepared spells
        if total > 0
            && self.units[u].t.pc
            && self.units[u].conscious()
            && attacker.is_some_and(|a| a != u)
            && self.units[u].has_reaction()
        {
            self.units[u].pools_init = true;
        }
        let hp_before = self.units[u].hp;
        let already_down = if self.rule_version >= 37 {
            self.units[u].dead() || (self.units[u].unconscious() && hp_before <= 0)
        } else {
            self.units[u].unconscious() || self.units[u].dead()
        };
        let already_dying = if self.rule_version >= 37 {
            !self.units[u].dead() && self.units[u].unconscious() && hp_before <= 0
        } else {
            self.units[u].unconscious()
        };
        // `kill_at_zero` (a mummy's Rotting Fist): only a drop from above 0
        let kill_at_zero = !already_down && hit_state.as_deref().is_some_and(|h| h.kill_at_zero);
        self.units[u].hp -= total;
        let mut overflow = (-self.units[u].hp).max(0);
        let mut hs = hit_state;
        if let Some(h) = hs.as_deref_mut() {
            if overflow > 0 {
                overflow += h.overflow;
                h.overflow = overflow;
            }
        }
        if self.rule_version >= 37 && taken > 0 {
            // Natural20 wakes a sleeper before the damage lands (`resolve_trigger('damage')`
            // runs before the Hit Points drop, and Sleep's dismiss lifts Unconscious and
            // Incapacitated), so from rule 38 a sleeper this hit drops or kills keeps
            // neither. Rule 37 judged it after the drop.
            let hp = if self.rule_version >= 38 { hp_before } else { self.units[u].hp };
            self.r29_wake_sleep_at(u, hp);
        }
        if self.rule_version >= 37 && total > 0 {
            if self.units[u].homunculus_sleep {
                self.units[u].homunculus_sleep = false;
                if self.units[u].hp > 0 {
                    self.units[u].remove_status(St::Unconscious);
                }
            }
            if dt == Dmg::Fire && t.aversion_to_fire {
                self.trigger_aversion_to_fire(u, attacker);
            }
        }
        if self.units[u].hp <= 0 && total > 0 && !already_down {
            if self.try_undead_fortitude(u, total, dt, critical) {
                overflow = 0;
                if let Some(h) = hs.as_deref_mut() {
                    h.overflow = 0;
                }
            } else if self.rule_version >= 37
                && !kill_at_zero
                && overflow < self.max_hp_of(u)
                && t.relentless_endurance
                && !self.units[u].relentless_endurance_used
            {
                self.units[u].hp = 1;
                self.units[u].relentless_endurance_used = true;
                overflow = 0;
                if let Some(h) = hs.as_deref_mut() {
                    h.overflow = 0;
                }
                if self.web_replay_version >= 40 {
                    let pos = self.units[u].pos;
                    self.emit_web(crate::web_events::WebEv::RelentlessEndurance { u, pos });
                }
            }
        }
        let counted = hs.as_deref().map(|h| h.death_fail_counted).unwrap_or(false);
        if let Some(h) = hs.as_deref_mut() {
            if total > 0 {
                h.death_fail_counted = true;
            }
        }
        if already_dying && !counted {
            self.units[u].remove_status(St::Stable);
            let failures = if critical { 2 } else { 1 };
            self.units[u].death_fails += failures;
            self.emit_web(crate::web_events::WebEv::DeathSave { u, outcome: DeathSave::Damage { failures }, round: self.round });
            if self.units[u].death_fails >= 3 {
                self.make_dead_with_reason(u, Some("3 failed death saves"));
                self.units[u].death_saves = 0;
                self.units[u].death_fails = 0;
            }
        }
        let hp = self.units[u].hp;
        if self.rule_version >= 17 && hp <= 0 {
            if let Some(c) = self.units[u].concentration {
                let obj = &self.objs[c as usize];
                let spell = obj.spell;
                let label = obj.conc_label();
                self.emit_web(crate::web_events::WebEv::ConcentrationEnded { target: u, spell, label });
            }
        }
        // massive damage compares with the current maximum (N20-014)
        let max_now = self.max_hp_of(u);
        if self.units[u].dead() {
        } else if hp <= 0 && kill_at_zero {
            self.notes.kill_at_zero += 1;
            self.make_dead_with_reason(u, Some("Rotting Fist"));
        } else if hp < 0 && overflow >= max_now {
            if self.rule_version < 17 || t.pc {
                self.emit_web(crate::web_events::WebEv::MassiveDamage { target: u, excess: overflow, maximum: max_now });
            }
            self.make_dead_with_reason(u, if t.pc { Some("massive damage") } else { None });
        } else if hp <= 0 {
            if already_down {
            } else if !t.pc {
                self.make_dead(u);
            } else {
                self.make_unconscious(u);
            }
            if let Some(c) = self.units[u].concentration {
                self.dismiss_effect(u, c);
            }
        } else if self.rule_version >= 37 {
            if self.units[u].concentration.is_some() && taken > 0 {
                match hs.as_deref_mut().filter(|h| h.pool_concentration) {
                    Some(h) => {
                        if h.concentration_pool == 0 {
                            self.next_concentration_pool += 1;
                            h.concentration_pool = self.next_concentration_pool;
                        }
                        let id = h.concentration_pool;
                        match self.pending_concentration.iter_mut().find(|e| e.0 == id) {
                            Some(e) => e.2 += taken,
                            None => self.pending_concentration.push((id, u, taken)),
                        }
                    }
                    None => self.concentration_check(u, taken),
                }
            }
        } else if let Some(c) = self.units[u].concentration.filter(|_| total > 0 || self.rule_version < 17) {
            // concentration check: DC max(10, half the damage taken)
            let dc = 10.max(total.div_euclid(2));
            let (save, roll) = self.save_with_dc(u, Ability::Con, dc, false, 0, false, false, false);
            let obj = &self.objs[c as usize];
            let spell = obj.spell;
            let label = obj.conc_label();
            self.emit_web(crate::web_events::WebEv::ConcentrationSave { target: u, spell, label, roll, dc, passed: save >= dc });
            if save < dc {
                self.dismiss_effect(u, c);
            }
        }
        if self.units[u].hp <= 0 {
            self.units[u].hp = 0;
        }
        if self.rule_version >= 37 && hp_before > 0 && self.units[u].hp <= 0 && !already_down {
            self.r36_on_unit_dropped(u, attacker);
        }
        if self.rule_version >= 37 && hp_before > 0 && self.units[u].hp <= 0 && !already_down {
            self.r37_on_unit_dropped(u);
        }
        if total > 0 {
            if let Some(att) = attacker {
                if !self.units[u].charmed_by.is_empty() {
                    self.on_harmed_while_charmed(u, att);
                }
            }
            self.on_damaged_turn_fear(u);
            if self.has_effect(u, EffKey::HypnoticPattern) {
                self.release_hypnotic_pattern(u);
            }
            if self.units[u].lured_by.is_some() {
                self.on_damaged_lured(u, attacker);
            }
        }
        if taken > 0 {
            if let Some(att) = attacker {
                self.r36_try_hellish_rebuke(u, att);
            }
        }
        // item['_applied_damage']
        Some(total)
    }

    /// `Entity._concentration_damage_check(damage)` (rule 26): one
    /// Constitution save, DC max(10, half the damage taken).
    pub(super) fn concentration_check(&mut self, u: usize, damage: i32) {
        let Some(c) = self.units[u].concentration else { return };
        if damage <= 0 {
            return;
        }
        let dc = 10.max(damage.div_euclid(2));
        let eldritch_mind = self.rule_version >= 37 && self.units[u].t.eldritch_mind;
        let (save, roll) = self.save_with_dc(u, Ability::Con, dc, false, 0, false, false, eldritch_mind);
        let obj = &self.objs[c as usize];
        let spell = obj.spell;
        let label = obj.conc_label();
        self.emit_web(crate::web_events::WebEv::ConcentrationSave { target: u, spell, label, roll, dc, passed: save >= dc });
        if save < dc {
            self.dismiss_effect(u, c);
        }
    }

    /// The end of `Battle.commit` (rule 26): each weapon hit's pooled
    /// Concentration damage gets one save, for a creature still above 0 HP
    /// and still concentrating.
    pub(crate) fn flush_pending_concentration(&mut self) {
        if self.pending_concentration.is_empty() {
            return;
        }
        for (_, u, damage) in std::mem::take(&mut self.pending_concentration) {
            if damage > 0 && self.units[u].hp > 0 && !self.units[u].dead() && self.units[u].concentration.is_some() {
                self.concentration_check(u, damage);
            }
        }
    }

    /// `monster_traits.try_undead_fortitude`.
    pub(super) fn try_undead_fortitude(&mut self, u: usize, damage: i32, dt: Dmg, critical: bool) -> bool {
        let Some((dc_base, bypass)) = self.units[u].t.undead_fortitude else { return false };
        if damage <= 0 || critical || bypass & dt.bit() != 0 {
            return false;
        }
        let dc = dc_base + damage;
        let (total, roll) = self.save_throw_fmt(u, Ability::Con);
        let success = total >= dc;
        if success {
            self.units[u].hp = 1;
        }
        let pos = self.units[u].pos;
        self.emit_web(crate::web_events::WebEv::UndeadFortitude { u, pos, success, roll, dc });
        success
    }

    /// `Entity.make_dead`.
    #[cold]
    #[inline(never)]
    pub(super) fn clear_dead_occ_multisquare(&mut self, u: usize, pos: Pos) {
        let sz = self.units[u].t.token_size;
        if sz == 1 {
            let cell = self.grid.index(pos.0, pos.1);
            if self.occ[cell] == Some(u as u8) {
                self.occ[cell] = self.units.iter().enumerate().position(|(i, other)| {
                    !other.dead() && other.riding.is_none() && self.unit_occupies(i, pos)
                }).map(|i| i as u8);
            }
        } else {
            for c in UnitCells::new(pos, sz) {
                if !self.grid.in_bounds(c.0, c.1) { continue; }
                let cell = self.grid.index(c.0, c.1);
                if self.occ[cell] == Some(u as u8) {
                    self.occ[cell] = self.units.iter().enumerate()
                        .position(|(i, other)| !other.dead() && other.riding.is_none() && self.unit_occupies(i, c))
                        .map(|i| i as u8);
                }
            }
        }
    }

    pub(super) fn make_dead(&mut self, u: usize) {
        self.make_dead_with_reason(u, None);
    }

    pub(super) fn make_dead_with_reason(&mut self, u: usize, reason: Option<&'static str>) {
        if self.units[u].dead() {
            return;
        }
        let pos = self.units[u].pos;
        let monster = self.units[u].team == 1;
        // Release grapples held by or holding `u` (`entity.py:1486-1489`).
        self.drop_all_grapples(u);
        let grapplers: Vec<usize> = self.units[u].grappled_by.iter().map(|&(g, _)| g).collect();
        for g in grapplers {
            self.release_grapple(g, u);
        }
        let gt = self.gt();
        let unit = &mut self.units[u];
        unit.add_status(St::Dead);
        unit.dead_at = gt;
        if self.rule_version >= 17 {
            if !self.any_large {
                let cell = self.grid.index(pos.0, pos.1);
                if self.occ[cell] == Some(u as u8) {
                    self.occ[cell] = self.units.iter().position(|other| !other.dead() && other.pos == pos).map(|i| i as u8);
                }
            } else {
                self.clear_dead_occ_multisquare(u, pos);
            }
        }
        self.end_rage_if_incapacitated(u);
        if self.units[u].t.death_burst.is_some() {
            if self.defer_death_bursts {
                if !self.deferred_death_bursts.contains(&u) {
                    self.deferred_death_bursts.push(u);
                }
            } else {
                self.trigger_death_burst(u);
            }
        }
        let unit = &mut self.units[u];
        unit.do_prone();
        unit.remove_status(St::Stable);
        unit.remove_status(St::Unconscious);
        if self.rule_version >= 37 {
            // Rule 26 (`Entity.make_dead`): dying only breaks Concentration
            // (SRD 5.2.1 p. 179); the creature's other effects persist.
            if let Some(obj) = self.units[u].concentration {
                self.dismiss_effect(u, obj);
            }
        } else {
            // "dismiss all effects": every effect the creature cast (a snapshot;
            // `remove_effect` rebinds the list, so none is skipped)
            let casted: Vec<u32> = self.units[u].casted.iter().map(|c| c.1).collect();
            for obj in casted {
                self.dismiss_effect(u, obj);
            }
        }
        // `SourceTurnExpiry.died`: the fear this creature caused ends now
        self.end_source_fear_of(u);
        if self.rule_version >= 17 {
            for tgt in 0..self.units.len() {
                if self.units[tgt].charmed_by.iter().any(|c| c.source == u) {
                    self.end_charm(tgt, u);
                }
            }
        }
        self.emit_web(crate::web_events::WebEv::Died { u, pos, monster, reason });
    }

    /// `Entity.make_unconscious`.
    pub(super) fn make_unconscious(&mut self, u: usize) {
        if self.units[u].unconscious() || self.units[u].dead() {
            return;
        }
        self.drop_all_grapples(u);
        let unit = &mut self.units[u];
        unit.do_prone();
        unit.statuses.push(St::Unconscious);
        self.r34_mounted_prone(u);
        self.lose_dodge_if_ineligible(u);
        self.end_rage_if_incapacitated(u);
        let unit = &mut self.units[u];
        unit.remove_status(St::Stable);
        // only concentration ends (N20-005); the caster's other spells run
        // their duration, and its start-of-turn hooks still fire
        // (`Battle.start_turn`)
        if let Some(c) = self.units[u].concentration {
            self.dismiss_effect(u, c);
        }
        self.emit_web(crate::web_events::WebEv::Unconscious { u });
    }

    /// `Entity.heal`.
    pub fn heal(&mut self, u: usize, amount: i32) {
        if self.units[u].dead() {
            return;
        }
        if self.units[u].cursed && amount != 0 {
            self.notes.heals_blocked += 1;
            if self.rule_version >= 17 && amount > 0 {
                self.emit_web(crate::web_events::WebEv::HealingBlocked { target: u });
            }
        }
        let mhp = self.max_hp_of(u);
        let unit = &mut self.units[u];
        // `heal_override` (the curse): nothing is restored
        let amount = if unit.cursed { 0 } else { amount };
        unit.hp = mhp.min(unit.hp + amount);
        if self.rule_version >= 37 && unit.berserk_active && unit.hp > mhp / 2 {
            unit.berserk_active = false;
        }
        if unit.hp > 0 && amount > 0 {
            unit.death_saves = 0;
            unit.death_fails = 0;
            if unit.unconscious() {
                unit.remove_status(St::Unconscious);
                unit.remove_status(St::Stable);
            }
        }
    }

    /// `Entity.death_saving_throw`.
    pub(super) fn death_saving_throw(&mut self, u: usize) {
        let mode = if self.has_effect(u, EffKey::BeaconOfHope) { RollMode::Advantage } else { RollMode::Normal };
        let (face, draw) = self.roll_d20_raw(u, "death_saving_throw", mode);
        let bless = (self.rule_version >= 17 && self.has_effect(u, EffKey::Bless))
            .then(|| self.roll_dice(u, "bless", 1, 4)[0]);
        let passed = face != 1 && face + bless.unwrap_or(0) >= 10;
        let regained_hp = face == 20 && !self.units[u].cursed;
        let stabilized = !regained_hp && passed && (self.units[u].death_saves + 1) >= 3;
        if self.web_events.is_some() {
            let mut description = crate::web_events::fmt_d20_roll(draw, mode, 0, bless);
            if self.rule_version >= 17 && face == 1 {
                description.push_str(" (2 failures)");
            }
            let outcome = DeathSave::Roll { passed, description, stabilized, regained_hp };
            self.emit_web(crate::web_events::WebEv::DeathSave { u, outcome, round: self.round });
        }
        // a cursed creature can't regain the Hit Point: a plain success (N20-044)
        if regained_hp {
            let unit = &mut self.units[u];
            unit.remove_status(St::Unconscious);
            unit.remove_status(St::Stable);
            self.heal(u, 1);
        } else if passed {
            let unit = &mut self.units[u];
            unit.death_saves += 1;
            if unit.death_saves >= 3 {
                unit.death_saves = 0;
                unit.death_fails = 0;
                unit.add_status(St::Stable);
            }
        } else {
            let unit = &mut self.units[u];
            unit.death_fails += if face == 1 { 2 } else { 1 };
            if unit.death_fails >= 3 {
                self.make_dead_with_reason(u, Some("3 failed death saves"));
                self.units[u].death_saves = 0;
                self.units[u].death_fails = 0;
            }
        }
    }

}

/// SRD 5.2 Great Weapon Fighting (`treat_1_2_as_3`).
pub fn apply_gwf(rolls: &mut [i32]) {
    for r in rolls.iter_mut() {
        if *r == 1 || *r == 2 {
            *r = 3;
        }
    }
}

#[allow(dead_code)]
fn unused(_: Dice) {}


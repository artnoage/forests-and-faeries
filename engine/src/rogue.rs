//! Rule 28 (Step 5A): Rogue (Thief) L1–L5, Orc species (Adrenaline Rush,
//! Relentless Endurance), Weapon Masteries (Vex, Slow, Nick), and SRD 5.2.1
//! Construct traits (Lightning Absorption, Aversion to Fire, Berserk,
//! Homunculus Bite).
//!
//! Every rule here is gated on `self.rule_version >= 28` so Rules 17–27 stay
//! byte-identical.

use crate::content::{Ability, AtkAbility, AttackDef, Dmg};
use crate::engine::{Act, Fight, St};
use crate::map::Pos;

/// Rogue L5 Cunning Strike options (SRD 5.2.1 pp. 62–63; each costs 1d6).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum CunningStrike {
    /// Target Large or smaller; DEX save DC (8 + DEX + PB) or Prone.
    Trip,
    /// Move up to floor(Speed / 2) ft immediately without Opportunity Attacks.
    Withdraw,
    /// Requires Poisoner's Kit; CON save DC (8 + DEX + PB) or Poisoned 1 min
    /// (repeating CON save at end of each turn).
    Poison,
}

impl CunningStrike {
    pub fn key(self) -> &'static str {
        match self {
            CunningStrike::Trip => "trip",
            CunningStrike::Withdraw => "withdraw",
            CunningStrike::Poison => "poison",
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            CunningStrike::Trip => "Trip",
            CunningStrike::Withdraw => "Withdraw",
            CunningStrike::Poison => "Poison",
        }
    }
}

impl Fight {
    /// SRD 5.2.1 pp. 61–62: Rogue Sneak Attack eligibility.
    /// Requires:
    /// - `t.sneak_attack_dice > 0`
    /// - Once per turn (keyed on `(round, current_u)` so Opportunity Attacks work)
    /// - Finesse or ranged weapon (`AtkAbility::Finesse` or `def.ranged`)
    /// - No Disadvantage on the attack roll
    /// - Either Advantage on the attack roll OR at least one non-Incapacitated
    ///   ally of `src` within 5 ft of `tgt`.
    pub fn can_sneak_attack(
        &self,
        src: usize,
        tgt: usize,
        def: &AttackDef,
        adv: bool,
        dis: bool,
    ) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let u = &self.units[src];
        if u.t.sneak_attack_dice == 0 {
            return false;
        }
        let turn_marker = (self.round, self.turn_idx);
        if u.sneak_attack_turn == Some(turn_marker) {
            return false;
        }
        let eligible_weapon = def.ability == AtkAbility::Finesse || def.ranged;
        if !eligible_weapon || dis {
            return false;
        }
        if adv {
            return true;
        }
        self.ally_within_5ft_for_sneak_attack(src, tgt)
    }

    pub fn ally_within_5ft_for_sneak_attack(&self, src: usize, tgt: usize) -> bool {
        let tgt_team = self.units[tgt].team;
        for (i, other) in self.units.iter().enumerate() {
            if i == src || i == tgt {
                continue;
            }
            if other.dead() || other.incapacitated() {
                continue;
            }
            if other.team == tgt_team {
                continue;
            }
            if (self.dist(i, tgt) * 5) <= 5 {
                return true;
            }
        }
        false
    }

    /// Whether `src` can pair Cunning Strike `strike` with Sneak Attack against `tgt`.
    pub fn can_cunning_strike(&self, src: usize, tgt: usize, strike: CunningStrike) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let u = &self.units[src];
        if !u.t.cunning_strike || u.t.sneak_attack_dice < 1 {
            return false;
        }
        match strike {
            // size_rank: tiny=0, small=1, medium=2, large=3, huge=4, gargantuan=5
            CunningStrike::Trip => self.units[tgt].t.size_rank <= 3,
            CunningStrike::Withdraw => self.speed_of(src) >= 10,
            CunningStrike::Poison => u.t.has_poisoners_kit && (self.rule_version < 37 || !self.units[tgt].t.immune_poisoned),
        }
    }

    /// SRD 5.2.1 p. 62: Steady Aim (Bonus Action; requires 0 movement used this
    /// turn; grants Advantage on next attack roll this turn and sets Speed to 0
    /// until end of turn).
    pub fn do_steady_aim(&mut self, src: usize) {
        let u = &mut self.units[src];
        u.bonus = (u.bonus - 1).max(0);
        u.steady_aim_adv = true;
        u.steady_aim_zero_speed = true;
        u.movement = 0;
    }

    /// SRD 5.2.1 p. 86: Orc Adrenaline Rush (Bonus Action Dash + Temp HP = PB,
    /// PB uses per Short/Long Rest).
    pub fn do_adrenaline_rush(&mut self, src: usize) {
        let sp = self.speed_of(src);
        let thp = self.units[src].t.adrenaline_rush_temp_hp as i32;
        let u = &mut self.units[src];
        u.adrenaline_rush_left = (u.adrenaline_rush_left - 1).max(0);
        u.bonus = (u.bonus - 1).max(0);
        u.movement += sp;
        if thp > u.temp_hp {
            u.temp_hp = thp;
        }
    }

    /// SRD 5.2.1 p. 62: Cunning Action Dash (Bonus Action).
    pub fn do_dash_bonus(&mut self, src: usize) {
        let sp = self.speed_of(src);
        let u = &mut self.units[src];
        u.movement += sp;
        u.bonus = (u.bonus - 1).max(0);
    }

    /// SRD 5.2.1 p. 63: Cunning Strike Withdraw post-attack OA-free move.
    pub fn do_cunning_strike_withdraw(&mut self, src: usize, path: &[Pos]) {
        self.units[src].cunning_strike_withdraw_ft = 0;
        if path.len() >= 2 {
            let dest = *path.last().unwrap();
            self.move_to(src, dest);
            if self.rule_version >= 37 {
                // Moving via Withdraw counts as having moved this turn (blocks Steady Aim, SRD 5.2.1 p. 62).
                self.units[src].movement_used_ft += ((path.len() - 1) as i32) * 5;
            }
            for &p in &path[1..] {
                self.units[src].trail.push(p);
            }
        }
    }

    /// SRD 5.2.1 p. 64: Thief Fast Hands Bonus Action stabilization with a Healer's Kit.
    pub fn do_first_aid_bonus(&mut self, src: usize, tgt: usize) {
        if self.units[src].healers_kit_uses <= 0 {
            return;
        }
        self.units[src].healers_kit_uses -= 1;
        self.units[src].bonus = (self.units[src].bonus - 1).max(0);
        if !self.units[tgt].dead()
            && self.units[tgt].unconscious()
            && !self.units[tgt].has(St::Stable)
            && (self.rule_version < 37 || self.units[tgt].hp <= 0)
        {
            let unit = &mut self.units[tgt];
            unit.add_status(St::Stable);
            unit.death_saves = 0;
            unit.death_fails = 0;
        }
    }

    /// Apply a Cunning Strike rider immediately after attack damage on a hit.
    pub fn apply_cunning_strike(&mut self, src: usize, tgt: usize, strike: CunningStrike) {
        let dc = self.units[src].t.cunning_strike_dc as i32;
        match strike {
            CunningStrike::Trip => {
                if self.units[tgt].dead() || self.units[tgt].t.size_rank > 3 {
                    return;
                }
                let total = self.save_with_dc(tgt, Ability::Dex, dc, false, 0, false, false, false).0;
                let passed = total >= dc;
                if !passed {
                    self.knock_prone(tgt);
                }
                if self.web_replay_version >= 40 {
                    self.emit_web(crate::web_events::WebEv::CunningStrikeResult {
                        src, tgt, strike: "Trip", dc, save_total: Some(total),
                        passed, immune: false, withdraw_ft: 0,
                    });
                }
            }
            CunningStrike::Poison => {
                if self.units[tgt].dead() {
                    return;
                }
                if self.units[tgt].t.immune_poisoned {
                    if self.web_replay_version >= 40 {
                        self.emit_web(crate::web_events::WebEv::CunningStrikeResult {
                            src, tgt, strike: "Poison", dc, save_total: None,
                            passed: true, immune: true, withdraw_ft: 0,
                        });
                    }
                    return;
                }
                let total = self.save_with_dc(tgt, Ability::Con, dc, false, 0, false, false, false).0;
                let passed = total >= dc;
                if !passed {
                    self.units[tgt].add_status(St::Poisoned);
                    self.units[tgt].cunning_strike_poison.push(dc);
                }
                if self.web_replay_version >= 40 {
                    self.emit_web(crate::web_events::WebEv::CunningStrikeResult {
                        src, tgt, strike: "Poison", dc, save_total: Some(total),
                        passed, immune: false, withdraw_ft: 0,
                    });
                }
            }
            CunningStrike::Withdraw => {
                let half = ((self.speed_of(src) / 2) / 5) * 5;
                if half >= 5 {
                    self.units[src].cunning_strike_withdraw_ft = half;
                }
                if self.web_replay_version >= 40 {
                    self.emit_web(crate::web_events::WebEv::CunningStrikeResult {
                        src, tgt, strike: "Withdraw", dc, save_total: None,
                        passed: false, immune: false, withdraw_ft: half,
                    });
                }
            }
        }
    }

    /// SRD 5.2.1 p. 63: Uncanny Dodge (Reaction; halves attack damage against an
    /// attacker you can see; follows upstream automatic trigger timing).
    /// True if `u` holds at least 2 copies of `def`'s weapon (allowing dual-wielding same weapon name).
    pub fn has_second_weapon_copy(&self, u: usize, def: &crate::content::AttackDef) -> bool {
        let unit = &self.units[u];
        if let Some(item_idx) = def.item {
            if let Some(k) = unit.t.spares.iter().position(|s| s.0 == item_idx) {
                if unit.spares.get(k).copied().unwrap_or(0) >= 2 {
                    return true;
                }
            }
            let same_gear = unit.t.gear.iter().enumerate().filter(|&(idx, (name, _))| {
                *name == unit.t.gear[item_idx as usize].0 && (unit.gear_off & (1u32 << idx)) == 0
            }).count();
            return same_gear >= 2;
        }
        false
    }

    pub fn try_uncanny_dodge(&mut self, src: usize, tgt: usize) -> bool {
        matches!(self.try_uncanny_dodge_ex(src, tgt, 0), crate::reactions::UncannyOutcome::Yes)
    }

    pub fn try_uncanny_dodge_ex(&mut self, src: usize, tgt: usize, raw_damage: i32) -> crate::reactions::UncannyOutcome {
        self.try_uncanny_dodge_with_halved(src, tgt, raw_damage, raw_damage / 2)
    }

    pub fn try_uncanny_dodge_with_halved(
        &mut self,
        src: usize,
        tgt: usize,
        raw_damage: i32,
        halved: i32,
    ) -> crate::reactions::UncannyOutcome {
        use crate::reactions::{DecisionClass, PendingDecision, PendingWindowKind, ReactionOption, ReactionPref, UncannyOutcome};
        if self.rule_version < 37 || src == tgt {
            return UncannyOutcome::No;
        }
        let u = &self.units[tgt];
        if !u.t.uncanny_dodge || !u.has_reaction() || !u.conscious() || u.incapacitated() {
            return UncannyOutcome::No;
        }
        if !self.can_see_for_uncanny_dodge(tgt, src) {
            return UncannyOutcome::No;
        }
        if self.rule_version >= 37 {
            let pref = self.effective_reaction_pref(tgt);
            if pref == ReactionPref::Never {
                return UncannyOutcome::No;
            }
            if let Some(rep) = self.take_replayed_reply(tgt, "uncanny_dodge") {
                if rep == "decline" {
                    return UncannyOutcome::No;
                }
            } else if self.is_interactive_reactor(tgt) && pref == ReactionPref::Ask {
                let aname = self.units[src].prompt_name().to_string();
                let prompt = if raw_damage > 0 {
                    format!("{aname} hits for {raw_damage} damage. Spend your Reaction for Uncanny Dodge to halve damage to {halved}?")
                } else {
                    format!("{aname} hits you with an attack. Spend your Reaction for Uncanny Dodge to halve the damage?")
                };
                let dec = PendingDecision {
                    window_id: 0,
                    window_key: "uncanny_dodge".into(),
                    class: DecisionClass::GenuineReaction,
                    actor: tgt,
                    active_turn_idx: self.turn_idx,
                    title: "Uncanny Dodge".into(),
                    prompt,
                    trigger_unit: Some(src),
                    options: vec![ReactionOption {
                        id: "uncanny_dodge".into(),
                        label: if raw_damage > 0 {
                            format!("Uncanny Dodge (Halve {raw_damage} -> {halved})")
                        } else {
                            "Uncanny Dodge (Halve Damage)".into()
                        },
                        detail: "Spend your Reaction to halve this attack's damage".into(),
                        blocks_attack: None,
                        kind: "uncanny_dodge".into(),
                    }],
                    decline_label: "Decline".into(),
                    can_decline: true,
                    kind: PendingWindowKind::UncannyDodge {
                        attacker: src,
                        defender: tgt,
                        raw_damage,
                    },
                };
                self.open_pending_decision(dec);
                return UncannyOutcome::Pending;
            }
        }
        if self.rule_version >= 37 && self.trace.on() {
            self.trace.emit(crate::tape::Ev::Dec {
                ctx: String::from("select_reaction"),
                who: self.units[tgt].id.clone(),
                cands: Vec::new(),
                scores: Vec::new(),
                order: Vec::new(),
                adj: Vec::new(),
                chosen: String::from("uncanny_dodge:reaction"),
                multi_sort: false,
                ext: None,
            });
        }
        self.units[tgt].reaction = (self.units[tgt].reaction - 1).max(0);
        UncannyOutcome::Yes
    }

    pub fn can_see_for_uncanny_dodge(&self, viewer: usize, target: usize) -> bool {
        if self.units[viewer].has(St::Blinded) {
            let bs = self.units[viewer].t.blindsight;
            if bs <= 0 || (self.dist(viewer, target) * 5) > bs {
                return false;
            }
        }
        self.can_see(viewer, target)
    }

    /// SRD 5.2.1 p. 90: Nick Weapon Mastery eligibility for an extra Light attack
    /// as part of the Attack action (once per turn, no Bonus Action spent).
    pub fn can_use_nick(&self, src: usize, first_atk: usize, second_atk: usize) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let u = &self.units[src];
        if u.nick_used || u.light_extra_attack_used {
            return false;
        }
        let a1 = u.t.attacks.get(first_atk);
        let a2 = u.t.attacks.get(second_atk);
        if self.rule_version >= 37 {
            if let (Some(d1), Some(d2)) = (a1, a2) {
                if d1.name == d2.name && !self.has_second_weapon_copy(src, d2) {
                    return false;
                }
            }
        }
        let has_nick = a1.is_some_and(|a| a.light && a.nick) || a2.is_some_and(|a| a.light && a.nick);
        has_nick && a2.is_some_and(|a| a.light)
    }

    /// SRD 5.2.1 p. 295: Homunculus Bite DC 12 CON save on hit.
    /// Failure -> Poisoned until end of homunculus's next turn.
    /// Failure by 5+ (total <= dc - 5) -> Poisoned 1 min + Unconscious (wakes on damage).
    pub fn apply_homunculus_bite(&mut self, src: usize, tgt: usize, dc: i32) {
        if self.rule_version < 37 || self.units[tgt].dead() || self.units[tgt].t.immune_poisoned {
            return;
        }
        let total = self.save_with_dc(tgt, Ability::Con, dc, false, 0, false, false, false).0;
        if total >= dc {
            if self.web_replay_version >= 40 {
                self.emit_web(crate::web_events::WebEv::HomunculusBiteSave {
                    src, tgt, dc, total, passed: true, fail_by_5: false, unconscious_applied: false,
                });
            }
            return;
        }
        let fail_by_5 = (dc - total) >= 5;
        self.units[tgt].add_status(St::Poisoned);
        let mut unconscious_applied = false;
        if fail_by_5 && !self.units[tgt].t.immune_unconscious {
            self.units[tgt].add_status(St::Unconscious);
            self.units[tgt].do_prone();
            self.r34_mounted_prone(tgt);
            self.units[tgt].homunculus_sleep = true;
            self.units[tgt].homunculus_poison_from = Some((tgt, 10));
            unconscious_applied = true;
        } else {
            let own = !self.order.is_empty() && self.current() == src;
            self.units[tgt].homunculus_poison_from = Some((src, if own { 2 } else { 1 }));
        }
        if self.web_replay_version >= 40 {
            self.emit_web(crate::web_events::WebEv::HomunculusBiteSave {
                src, tgt, dc, total, passed: false, fail_by_5, unconscious_applied,
            });
        }
    }

    /// SRD 5.2.1 p. 280: Flesh Golem Berserk start-of-turn check when Bloodied.
    pub fn check_flesh_golem_berserk(&mut self, u: usize) {
        if self.rule_version < 37 || !self.units[u].t.berserk || self.units[u].dead() {
            return;
        }
        let mhp = self.max_hp_of(u);
        if self.units[u].hp > mhp / 2 {
            self.units[u].berserk_active = false;
            return;
        }
        if self.units[u].berserk_active {
            return;
        }
        let r = self.roll_dice(u, "berserk", 1, 6)[0];
        if r >= 6 {
            self.units[u].berserk_active = true;
        }
    }

    /// End-of-turn Rule 28 condition/effect ticks (Cunning Strike Poison repeat
    /// CON saves, Aversion to Fire expiry, Vex expiry, Homunculus poison expiry).
    pub fn end_turn_rule28(&mut self, u: usize) {
        if self.rule_version < 37 {
            return;
        }
        // Steady Aim ends at end of turn
        self.units[u].steady_aim_adv = false;
        self.units[u].steady_aim_zero_speed = false;
        self.units[u].cunning_strike_withdraw_ft = 0;

        // Vex expires at end of wielder's NEXT turn
        if self.units[u].vex_target.is_some() {
            if self.units[u].vex_applied_turn {
                self.units[u].vex_applied_turn = false;
            } else {
                self.units[u].vex_target = None;
            }
        }

        // Aversion to Fire expires at end of golem's next turn
        if self.units[u].aversion_to_fire_turns > 0 {
            self.units[u].aversion_to_fire_turns -= 1;
        }

        // Cunning Strike Poison: repeat CON save at end of each of target's turns
        if !self.units[u].cunning_strike_poison.is_empty() && !self.units[u].dead() {
            let dcs = std::mem::take(&mut self.units[u].cunning_strike_poison);
            let mut keep = Vec::new();
            for dc in dcs {
                let total = self.save_with_dc(u, Ability::Con, dc, false, 0, false, false, false).0;
                let passed = total >= dc;
                if !passed {
                    keep.push(dc);
                }
                if self.web_replay_version >= 40 {
                    self.emit_web(crate::web_events::WebEv::RepeatConditionSave {
                        tgt: u,
                        spell: "Cunning Strike (Poison)",
                        ability: Ability::Con,
                        dc,
                        total,
                        passed,
                        ended: passed,
                        next_effect: None,
                    });
                }
            }
            let cleared = keep.is_empty();
            self.units[u].cunning_strike_poison = keep;
            if cleared && self.units[u].homunculus_poison_from.is_none() {
                self.units[u].remove_status(St::Poisoned);
            }
        }

        // Homunculus non-sleep poison expires at end of homunculus's next turn
        for i in 0..self.units.len() {
            if let Some((owner, rem)) = self.units[i].homunculus_poison_from {
                if owner == u {
                    if rem <= 1 {
                        let was_sleep = self.units[i].homunculus_sleep;
                        self.units[i].homunculus_poison_from = None;
                        self.units[i].homunculus_sleep = false;
                        if self.rule_version >= 37 && was_sleep && self.units[i].hp > 0 {
                            self.units[i].remove_status(St::Unconscious);
                        }
                        if self.units[i].cunning_strike_poison.is_empty() {
                            self.units[i].remove_status(St::Poisoned);
                        }
                    } else {
                        self.units[i].homunculus_poison_from = Some((owner, rem - 1));
                    }
                }
            }
        }
    }

    /// Push Rule 28 turn candidates (Cunning Action, Steady Aim, Adrenaline Rush,
    /// TwoWeaponAttack / Nick, Cunning Strike Withdraw, Fast Hands First Aid).
    pub fn push_rule28_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 {
            return;
        }
        let unit = &self.units[u];
        // Cunning Strike Withdraw immediate post-attack OA-free move window
        if unit.cunning_strike_withdraw_ft >= 5 {
            for path in crate::batch::movement_paths_with_budget(self, u, 0, false, None, unit.cunning_strike_withdraw_ft / 5) {
                if path.len() >= 2 {
                    out.push(Act::CunningStrikeWithdraw(path));
                }
            }
        }
        // Rogue Cunning Action (Bonus Action Dash, Disengage, Hide)
        if unit.t.cunning_action && unit.bonus > 0 {
            out.push(Act::DashBonus);
            if unit.t.nimble_escape.is_none() {
                out.push(Act::DisengageBonus);
                out.push(Act::HideBonus);
            }
        }
        // Rogue L3 Steady Aim (Bonus Action, 0 movement used this turn)
        if unit.t.steady_aim && unit.bonus > 0 && unit.movement_used_ft == 0 {
            out.push(Act::SteadyAim);
        }
        // Orc Adrenaline Rush (Bonus Action Dash + Temp HP = PB)
        if unit.t.adrenaline_rush_uses > 0 && unit.adrenaline_rush_left > 0 && unit.bonus > 0 {
            out.push(Act::AdrenalineRush);
        }
        // Thief Fast Hands Bonus Action Healer's Kit stabilization (emitted alongside Action FirstAid)
        if unit.t.fast_hands && unit.bonus > 0 && unit.healers_kit_uses > 0 {
            for (i, other) in self.units.iter().enumerate() {
                if i != u && !other.dead() && other.unconscious()
                    && !other.has(St::Stable)
                    && (self.rule_version < 37 || other.hp <= 0)
                    && (self.dist(u, i) * 5) <= 5 && self.can_see(u, i)
                {
                    out.push(Act::FirstAidBonus { target: i });
                }
            }
        }
        // Light weapon Two-Weapon Fighting / Nick extra attack (mirrors Natural20 TwoWeaponAttackAction)
        if let Some(first_atk) = unit.two_weapon_atk {
            if !unit.light_extra_attack_used {
                let first_def = unit.t.attacks.get(first_atk);
                for (atk_i, def) in unit.t.attacks.iter().enumerate() {
                    if !def.light || !self.attack_available(u, atk_i) {
                        continue;
                    }
                    if self.rule_version >= 37 {
                        if let Some(d1) = first_def {
                            if d1.name == def.name && !self.has_second_weapon_copy(u, def) {
                                continue;
                            }
                        }
                    }
                    let is_nick = self.can_use_nick(u, first_atk, atk_i);
                    if !is_nick && unit.bonus <= 0 {
                        continue;
                    }
                    for (t_i, other) in self.units.iter().enumerate() {
                        if t_i == u || other.dead() || other.team == unit.team {
                            continue;
                        }
                        if (self.dist(u, t_i) * 5) <= def.range_max
                            && self.can_see(u, t_i)
                            && self.attack_target_allowed(u, t_i, def)
                        {
                            out.push(Act::TwoWeaponAttack { atk: atk_i, target: t_i, nick: is_nick, strike: None });
                        }
                    }
                }
            }
        }
    }

    /// Flesh Golem Lightning Absorption check (SRD 5.2.1 p. 280; matches
    /// Natural20 `entity.py:4470`: heals raw lightning damage before immunity/
    /// resistance, returns immediately with no Concentration check).
    pub fn try_lightning_absorption(&mut self, u: usize, raw_dmg: i32, dt: Dmg) -> bool {
        if self.rule_version < 37 || dt != Dmg::Lightning || raw_dmg <= 0 {
            return false;
        }
        if !self.units[u].t.lightning_absorption || self.units[u].dead() {
            return false;
        }
        self.heal(u, raw_dmg);
        true
    }
}

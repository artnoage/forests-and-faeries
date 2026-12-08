//! Rule 35 Monk mechanics — Warrior of the Open Hand, levels 1–5 (SRD 5.2.1, pp. 49–52).
//!
//! Strictly gated on `self.rule_version >= 35` so Rules 1..34 stay byte-identical.

use crate::content::{ability_mod, Ability, Dmg};
use crate::engine::{Act, Fight, St};
use crate::reactions::{DecisionClass, PendingDecision, PendingWindowKind, ReactionOption, ReactionPref, UnarmedOption};
use crate::tape::Ev;

/// What the controlling player chose in a class feature's window.
pub(crate) enum FeatureChoice {
    /// Nobody is asked: the computer decides.
    Computer,
    /// The window is open; the action is run again with the answer.
    Pending,
    Picked(String),
}

fn feature_option(id: impl Into<String>, label: impl Into<String>, detail: impl Into<String>, kind: &str) -> ReactionOption {
    ReactionOption { id: id.into(), label: label.into(), detail: detail.into(), blocks_attack: None, kind: kind.into() }
}

/// Per-unit mutable Monk combat state (lazily allocated only for Monks).
#[derive(Clone, Debug, Default)]
pub struct MonkState {
    pub focus: u8,
    pub uncanny_metabolism_used: bool,
    pub stunning_strike_used_turn: bool,
    pub step_of_the_wind_jump_double: bool,
}

/// Result of Deflect Attacks applied to an incoming attack hit before Resistance/Vulnerability.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct DeflectResult {
    pub reduction: i32,
    pub remaining_total: i32,
    pub ranged: bool,
    pub damage_type: Dmg,
}

/// SRD 5.2.1 p. 51 / Joseph Issue #24 #3: flat reduction applies BEFORE
/// Resistance and Vulnerability, allocated largest-segment-first (stable index tie-break).
pub fn allocate_deflect_largest_first(amounts: &[i32], reduction: i32) -> Vec<i32> {
    let mut rem = reduction.max(0);
    let mut out: Vec<i32> = amounts.iter().map(|&a| a.max(0)).collect();
    if rem <= 0 || out.is_empty() {
        return out;
    }
    let mut order: Vec<usize> = (0..out.len()).collect();
    order.sort_by(|&a, &b| out[b].cmp(&out[a]).then_with(|| a.cmp(&b)));
    for idx in order {
        if rem <= 0 {
            break;
        }
        let take = out[idx].min(rem);
        out[idx] -= take;
        rem -= take;
    }
    out
}

/// True for Bludgeoning, Piercing, or Slashing damage types (Deflect Attacks eligibility).
#[inline]
pub fn is_bps_damage(dt: Dmg) -> bool {
    matches!(dt, Dmg::Bludgeoning | Dmg::Piercing | Dmg::Slashing)
}

impl Fight {
    /// Ask the player who controls `actor` to pick one of `options`, or nothing
    /// if there is a `decline` label. A Reaction follows the always/ask/never
    /// setting (`never` is the caller's to check); a free choice always asks.
    #[allow(clippy::too_many_arguments)]
    pub(crate) fn ask_feature(
        &mut self, actor: usize, trigger: usize, key: &str, class: DecisionClass,
        title: &str, prompt: String, options: Vec<ReactionOption>, decline: Option<&str>,
    ) -> FeatureChoice {
        if let Some(reply) = self.take_replayed_reply(actor, key) {
            return FeatureChoice::Picked(reply);
        }
        if !self.is_interactive_reactor(actor)
            || (class == DecisionClass::GenuineReaction && self.effective_reaction_pref(actor) != ReactionPref::Ask)
        {
            return FeatureChoice::Computer;
        }
        self.open_pending_decision(PendingDecision {
            window_id: 0,
            window_key: key.into(),
            class,
            actor,
            active_turn_idx: self.turn_idx,
            title: title.into(),
            prompt,
            trigger_unit: Some(trigger),
            options,
            decline_label: decline.unwrap_or("Decline").into(),
            can_decline: decline.is_some(),
            kind: PendingWindowKind::ClassFeature { trigger },
        });
        FeatureChoice::Pending
    }

    /// A battle log line "{tgt} {message}." (`{src}` is replaced by a name).
    pub(crate) fn log_status(&mut self, src: usize, tgt: usize, message: impl FnOnce(&Fight) -> String) {
        if self.web_events.is_some() {
            let message = message(self);
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied { src, tgt, message });
        }
    }

    fn r35_focus_left(&self, u: usize) -> String {
        format!("{} of {} Focus Points left", self.r35_focus_remaining(u), self.units[u].t.focus_max)
    }

    /// Emit an unscored `select_reaction` tape decision matching Natural20's
    /// `GenericController.select_reaction` (and `rogue.rs` `try_uncanny_dodge_ex`).
    pub(crate) fn r35_emit_select_reaction(&mut self, actor: usize, chosen: &str) {
        if self.rule_version >= 37 && self.trace.on() {
            self.trace.emit(crate::tape::Ev::Dec {
                ctx: String::from("select_reaction"),
                who: self.units[actor].id.clone(),
                cands: Vec::new(),
                scores: Vec::new(),
                order: Vec::new(),
                adj: Vec::new(),
                chosen: String::from(chosen),
                multi_sort: false,
                ext: None,
            });
        }
    }

    /// Ensure a Monk's Focus pool is initialized (lazy; zero cost for non-Monks).
    pub(crate) fn r35_monk_state_mut(&mut self, u: usize) -> &mut MonkState {
        let max_focus = self.units[u].t.focus_max;
        self.units[u].monk_state.get_or_insert_with(|| Box::new(MonkState {
            focus: max_focus,
            uncanny_metabolism_used: false,
            stunning_strike_used_turn: false,
            step_of_the_wind_jump_double: false,
        }))
    }

    /// Current Focus points available on `u` (0 for non-Monks or L1 Monks).
    #[inline]
    pub fn r35_focus_remaining(&self, u: usize) -> u8 {
        if self.units[u].t.focus_max == 0 {
            return 0;
        }
        match self.units[u].monk_state.as_ref() {
            Some(ms) => ms.focus,
            None => self.units[u].t.focus_max,
        }
    }

    /// SRD 5.2.1 p. 50: Focus save DC = `8 + WIS mod + PB`.
    #[inline]
    pub fn r35_focus_save_dc(&self, u: usize) -> i32 {
        8 + ability_mod(self.units[u].t.abil[Ability::Wis as usize]) + self.units[u].t.prof_bonus
    }

    /// SRD 5.2.1 p. 50: Martial Arts works while the Monk is "unarmed or wielding
    /// only Monk weapons" (no armor or Shield is enforced on the sheet).
    pub fn r35_martial_arts_active(&self, u: usize) -> bool {
        let unit = &self.units[u];
        self.rule_version >= 37 && unit.t.martial_arts && unit.t.monk_level > 0
            && unit.t.attacks.iter().enumerate().all(|(i, a)| {
                a.item.is_none_or(|g| unit.gear_off & (1 << g) != 0) || self.r35_is_monk_attack(u, i)
            })
    }

    /// True if attack index `atk` on `u` is an Unarmed Strike or Monk weapon
    /// (Simple Melee or Light Martial Melee, SRD p. 50).
    pub fn r35_is_monk_attack(&self, u: usize, atk: usize) -> bool {
        let Some(def) = self.units[u].t.attacks.get(atk) else {
            return false;
        };
        if !def.melee_type {
            return false;
        }
        // Unarmed Strike + Simple melee weapons + Light martial melee weapons (SRD 5.2.1 p. 50)
        def.light
            || matches!(
                def.name,
                "unarmed_attack"
                    | "Unarmed Attack"
                    | "Unarmed Strike"
                    | "club"
                    | "dagger"
                    | "greatclub"
                    | "handaxe"
                    | "javelin"
                    | "light_hammer"
                    | "mace"
                    | "quarterstaff"
                    | "sickle"
                    | "spear"
                    | "shortsword"
                    | "scimitar"
            )
    }

    /// Find the Unarmed Strike attack index on `u`.
    pub fn r35_unarmed_attack_index(&self, u: usize) -> Option<usize> {
        self.units[u]
            .t
            .attacks
            .iter()
            .position(|a| a.name == "unarmed_attack" || a.name == "Unarmed Attack" || a.name == "Unarmed Strike")
    }

    /// SRD 5.2.1 pp. 51, 183–184 Long Jump distance in feet (doubled by 1-Focus Step of the Wind).
    pub fn r35_jump_distance_ft(&self, u: usize, standing: bool) -> i32 {
        let strength = self.units[u].t.abil[Ability::Str as usize].max(0);
        let base = if standing { strength / 2 } else { strength };
        let mult = if self.rule_version >= 37
            && self.units[u]
                .monk_state
                .as_ref()
                .is_some_and(|ms| ms.step_of_the_wind_jump_double)
        {
            2
        } else {
            1
        };
        base * mult
    }

    /// Enumerate legal Rule 35 Monk Bonus Actions for `u`.
    pub(crate) fn r35_monk_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 {
            return;
        }
        let unit = &self.units[u];
        if unit.t.monk_level == 0 || !unit.conscious() || unit.incapacitated() || unit.bonus <= 0 {
            return;
        }
        let focus = self.r35_focus_remaining(u);
        let has_unarmed = self.r35_unarmed_attack_index(u).is_some();

        // 1. Martial Arts Bonus Unarmed Strike (L1+, 0 Focus, NO Attack-action prereq in 2024!)
        if self.r35_martial_arts_active(u) && has_unarmed {
            for tgt in 0..self.units.len() {
                if self.r35_can_unarmed_hit(u, tgt) {
                    out.push(Act::MartialArtsUnarmed { target: tgt });
                }
            }
        }
        // 2. Flurry of Blows (L2+, 1 Focus, BA, NO Attack-action prereq in 2024!)
        if unit.t.flurry_of_blows && focus >= 1 && has_unarmed {
            for tgt in 0..self.units.len() {
                if self.r35_can_unarmed_hit(u, tgt) {
                    out.push(Act::FlurryOfBlows { target: tgt });
                }
            }
        }
        // 3. Patient Defense (L2+: 0-Focus Disengage, 1-Focus Disengage + Dodge)
        if unit.t.patient_defense {
            out.push(Act::PatientDefenseDisengage);
            if focus >= 1 {
                out.push(Act::PatientDefenseDodge);
            }
        }
        // 4. Step of the Wind (L2+: 0-Focus Dash, 1-Focus Disengage + Dash + 2x Jump)
        if unit.t.step_of_the_wind {
            out.push(Act::StepOfTheWindDash);
            if focus >= 1 {
                out.push(Act::StepOfTheWindDisengageDash);
            }
        }
    }

    /// The same targets as the Attack action's Unarmed Strike: not the creature
    /// that charmed the Monk, and only enemies he sees.
    fn r35_can_unarmed_hit(&self, src: usize, tgt: usize) -> bool {
        if tgt == src || tgt >= self.units.len() || self.units[tgt].dead() || !self.opposing(src, tgt) {
            return false;
        }
        let Some(atk) = self.r35_unarmed_attack_index(src) else { return false; };
        self.feet(src, tgt) <= 5 && self.can_see(src, tgt)
            && self.attack_target_allowed(src, tgt, &self.units[src].t.attacks[atk])
    }

    /// Grapple and Shove with the Bonus Unarmed Strike or the first strike of a
    /// Flurry (SRD 5.2.1 p. 190: an Unarmed Strike is Damage, Grapple or Shove).
    pub(crate) fn r35_monk_option_candidates(&self, u: usize, out: &mut Vec<Act>) {
        let unit = &self.units[u];
        if self.rule_version < 37 || unit.t.monk_level == 0 || !unit.conscious() || unit.incapacitated() || unit.bonus <= 0 {
            return;
        }
        let flurry = unit.t.flurry_of_blows && self.r35_focus_remaining(u) >= 1;
        for target in 0..self.units.len() {
            for option in [UnarmedOption::Grapple, UnarmedOption::ShoveProne, UnarmedOption::ShovePush] {
                if !self.r35_option_allowed(u, target, option) {
                    continue;
                }
                if self.r35_martial_arts_active(u) {
                    out.push(Act::MonkUnarmedOption { target, option, flurry: false });
                }
                if flurry {
                    out.push(Act::MonkUnarmedOption { target, option, flurry: true });
                }
            }
        }
    }

    fn r35_option_allowed(&self, u: usize, target: usize, option: UnarmedOption) -> bool {
        self.r35_can_unarmed_hit(u, target)
            && i32::from(self.units[target].t.size_rank) - i32::from(self.units[u].t.size_rank) <= 1
            && match option {
                UnarmedOption::Grapple => self.has_free_hand(u),
                UnarmedOption::ShoveProne => !self.units[target].t.immune_prone && !self.units[target].prone(),
                UnarmedOption::ShovePush => self.compute_push_5ft(u, target).is_some(),
            }
    }

    pub(crate) fn r35_do_unarmed_option(&mut self, src: usize, tgt: usize, option: UnarmedOption, flurry: bool) {
        if self.units[src].bonus <= 0 || !self.r35_option_allowed(src, tgt, option)
            || (flurry && !self.r35_spend_focus(src))
        {
            return;
        }
        self.units[src].bonus -= 1;
        if flurry {
            self.log_status(src, src, |f| format!("uses Flurry of Blows ({})", f.r35_focus_left(src)));
        }
        self.r35_bonus_strike = true;
        self.resolve_unarmed_option(src, tgt, option, false, None);
        self.r35_bonus_strike = false;
        if flurry && self.pending_decision.is_none() {
            self.r35_second_strike(src, tgt);
        }
    }

    fn r35_spend_focus(&mut self, u: usize) -> bool {
        if self.r35_focus_remaining(u) < 1 {
            return false;
        }
        self.r35_monk_state_mut(u).focus -= 1;
        true
    }

    /// Execute Martial Arts Bonus Unarmed Strike (SRD 5.2.1 p. 50).
    pub(crate) fn r35_do_martial_arts_unarmed(&mut self, src: usize, tgt: usize) {
        if self.units[src].bonus <= 0 || !self.r35_can_unarmed_hit(src, tgt) {
            return;
        }
        let Some(atk) = self.r35_unarmed_attack_index(src) else {
            return;
        };
        self.units[src].bonus -= 1;
        self.do_attack_r35(src, tgt, atk, false, true, false);
    }

    /// Execute Flurry of Blows (SRD 5.2.1 p. 50; Joseph Issue #24 #2):
    /// Indivisible Bonus Action (1 Focus) resolving two sequential unarmed strikes
    /// with independent retargeting if target 1 drops, and stopping if the Monk
    /// becomes Incapacitated between strike 1 and strike 2.
    pub(crate) fn r35_do_flurry_of_blows(&mut self, src: usize, tgt: usize) {
        if self.units[src].bonus <= 0 || self.r35_focus_remaining(src) < 1 {
            return;
        }
        let Some(atk) = self.r35_unarmed_attack_index(src) else {
            return;
        };
        self.units[src].bonus -= 1;
        self.r35_spend_focus(src);
        self.log_status(src, src, |f| format!("uses Flurry of Blows ({})", f.r35_focus_left(src)));

        // Strike 1
        if self.r35_can_unarmed_hit(src, tgt) {
            self.do_attack_r35(src, tgt, atk, false, true, true);
        }
        if self.pending_decision.is_none() {
            self.r35_second_strike(src, tgt);
        }
    }

    /// Execute one blind Unarmed Strike at `square` (used by Blind Martial Arts / Flurry).
    fn r35_blind_unarmed_strike(&mut self, src: usize, atk: usize, square: crate::map::Pos, is_flurry: bool) {
        self.notes.blind_attacks += 1;
        let occupant = (0..self.units.len())
            .find(|&o| o != src && self.unit_occupies(o, square) && !self.units[o].dead() && !self.can_see(src, o));
        if let Some(o) = occupant {
            self.do_attack_inner(src, atk, o, false, false, Some(o), None, None, None, Some(is_flurry));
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
        let (_face, dv) = self.roll_d20_raw(src, "attack", crate::trace::RollMode::Disadvantage);
        let blind_fmt = if self.web_events.is_some() {
            let (mut to_hit, _, _) = self.attack_numbers_ex(src, atk, false);
            if self.r35_martial_arts_active(src) {
                let dex = crate::content::ability_mod(t.abil[1]);
                let str_m = self.units[src].str_mod();
                if dex > str_m { to_hit += dex - str_m; }
            }
            Some(crate::web_events::fmt_d20_roll(dv, crate::trace::RollMode::Disadvantage, to_hit, None))
        } else {
            None
        };
        if self.web_human_blind_attack {
            self.resolve_trigger(src, crate::effects::HookEv::AttackResolved);
        }
        self.emit_blind_miss(src, atk, square, blind_fmt);
        self.note_attack_roll(src, None, def, false);
        self.units[src].break_stealth();
    }

    /// Blind Martial Arts Bonus Unarmed Strike against an unseen square (SRD 5.2.1 pp. 50, 189).
    pub(crate) fn r35_do_blind_martial_arts_unarmed(&mut self, src: usize, square: crate::map::Pos) {
        if self.units[src].bonus <= 0 || !self.r35_martial_arts_active(src) {
            return;
        }
        let Some(atk) = self.r35_unarmed_attack_index(src) else { return; };
        self.units[src].bonus -= 1;
        self.r35_blind_unarmed_strike(src, atk, square, false);
    }

    /// Blind Flurry of Blows (2 Unarmed Strikes at `square`, SRD 5.2.1 pp. 50, 189).
    pub(crate) fn r35_do_blind_flurry_of_blows(&mut self, src: usize, square: crate::map::Pos) {
        if self.units[src].bonus <= 0 || self.r35_focus_remaining(src) < 1 {
            return;
        }
        let Some(atk) = self.r35_unarmed_attack_index(src) else { return; };
        self.units[src].bonus -= 1;
        self.r35_spend_focus(src);
        self.log_status(src, src, |f| format!("uses Flurry of Blows ({})", f.r35_focus_left(src)));
        self.r35_blind_unarmed_strike(src, atk, square, true);
        if self.pending_decision.is_none() && !self.units[src].dead() && !self.units[src].incapacitated() {
            self.r35_blind_unarmed_strike(src, atk, square, true);
        }
    }

    /// The second strike of a Flurry: a player with more than one enemy in reach
    /// picks the target; the computer stays on `first` while it can.
    fn r35_second_strike(&mut self, src: usize, first: usize) {
        // abort if Monk died or became Incapacitated
        if self.units[src].dead() || self.units[src].incapacitated() {
            return;
        }
        let Some(atk) = self.r35_unarmed_attack_index(src) else { return; };
        let mut targets: Vec<usize> = (0..self.units.len()).filter(|&t| self.r35_can_unarmed_hit(src, t)).collect();
        targets.sort_by_key(|&t| t != first);
        let Some(&default) = targets.first() else { return; };
        let target = if targets.len() == 1 { default } else {
            let options = targets.iter().map(|&t| feature_option(
                format!("target:{}", self.units[t].id), format!("Strike {}", self.units[t].prompt_name()),
                if t == first { "Same target" } else { "Another enemy within 5 feet" }, "unarmed_attack",
            )).collect();
            match self.ask_feature(src, first, "flurry_second_target", DecisionClass::PostHitFeature, "Flurry of Blows",
                "Choose the target of your second Unarmed Strike.".into(), options, None)
            {
                FeatureChoice::Computer => default,
                FeatureChoice::Pending => return,
                FeatureChoice::Picked(id) => targets.iter().copied()
                    .find(|&t| id.strip_prefix("target:") == Some(self.units[t].id.as_str())).unwrap_or(default),
            }
        };
        self.do_attack_r35(src, target, atk, false, true, true);
    }

    /// Execute Patient Defense (SRD 5.2.1 pp. 50–51):
    /// `spend_focus == false` -> 0-Focus BA Disengage;
    /// `spend_focus == true`  -> 1-Focus BA Disengage + Dodge.
    pub(crate) fn r35_do_patient_defense(&mut self, src: usize, spend_focus: bool) {
        if self.units[src].bonus <= 0 {
            return;
        }
        if spend_focus && self.r35_focus_remaining(src) < 1 {
            return;
        }
        self.units[src].bonus -= 1;
        if spend_focus {
            let ms = self.r35_monk_state_mut(src);
            ms.focus = ms.focus.saturating_sub(1);
        }
        self.units[src].disengage = true;
        if spend_focus && !self.units[src].incapacitated() && self.speed_of(src) > 0 {
            self.units[src].dodge = true;
        }
        self.log_status(src, src, |f| if spend_focus {
            format!("uses Patient Defense: Disengage and Dodge ({})", f.r35_focus_left(src))
        } else {
            "uses Patient Defense: Disengage".into()
        });
    }

    /// Execute Step of the Wind (SRD 5.2.1 p. 51):
    /// `spend_focus == false` -> 0-Focus BA Dash;
    /// `spend_focus == true`  -> 1-Focus BA Disengage + Dash + 2x Jump distance for the turn.
    pub(crate) fn r35_do_step_of_the_wind(&mut self, src: usize, spend_focus: bool) {
        if self.units[src].bonus <= 0 {
            return;
        }
        if spend_focus && self.r35_focus_remaining(src) < 1 {
            return;
        }
        self.units[src].bonus -= 1;
        let spd = self.speed_of(src);
        self.units[src].movement += spd;
        if spend_focus {
            self.units[src].disengage = true;
            let ms = self.r35_monk_state_mut(src);
            ms.focus = ms.focus.saturating_sub(1);
            ms.step_of_the_wind_jump_double = true;
        }
        self.log_status(src, src, |f| if spend_focus {
            format!("uses Step of the Wind: Disengage and Dash, +{spd} ft ({})", f.r35_focus_left(src))
        } else {
            format!("uses Step of the Wind: Dash, +{spd} ft")
        });
    }

    /// SRD 5.2.1 p. 51 Uncanny Metabolism (L2, 1/Long Rest on Initiative roll):
    /// Regain all expended Focus and roll `1d{ma_die} + monk_level` HP.
    /// Declined when full HP and full Focus (preserving 1/Long Rest use).
    pub(crate) fn r35_offer_uncanny_metabolism(&mut self, u: usize) {
        if self.rule_version < 37 || !self.units[u].t.uncanny_metabolism {
            return;
        }
        if self.units[u].dead() || self.units[u].incapacitated() {
            return;
        }
        let already_used = self.units[u]
            .monk_state
            .as_ref()
            .is_some_and(|ms| ms.uncanny_metabolism_used);
        if already_used {
            return;
        }
        let missing_focus = self.units[u].t.focus_max.saturating_sub(self.r35_focus_remaining(u));
        let missing_hp = (self.units[u].max_hp() - self.units[u].hp).max(0);
        if missing_focus == 0 && missing_hp == 0 {
            return;
        }
        self.r35_apply_uncanny_metabolism(u);
    }

    /// Apply Uncanny Metabolism directly (restores Focus to max + rolls MA die + monk_level HP).
    pub(crate) fn r35_apply_uncanny_metabolism(&mut self, u: usize) {
        let max_focus = self.units[u].t.focus_max;
        let monk_lvl = i32::from(self.units[u].t.monk_level);
        let ma_sides = i32::from(self.units[u].t.martial_arts_die.max(6));
        {
            let ms = self.r35_monk_state_mut(u);
            ms.uncanny_metabolism_used = true;
            ms.focus = max_focus;
        }
        let roll: i32 = self.roll_dice(u, "uncanny_metabolism", 1, ma_sides).iter().sum::<i32>() + monk_lvl;
        let healed = roll.max(0);
        if healed > 0 {
            let max_hp = self.units[u].max_hp();
            self.units[u].hp = (self.units[u].hp + healed).min(max_hp);
        }
        self.log_status(u, u, |_| format!("uses Uncanny Metabolism: all Focus Points back, {healed} Hit Points healed"));
    }

    /// Offer Deflect Attacks before additional damage dice roll for non-Paladin attacks
    /// (matching Natural20 `attack_action.py:1803` `offer_deflect_attacks` ordering).
    pub(crate) fn r35_offer_deflect_attacks(
        &mut self,
        attacker: usize,
        defender: usize,
        primary_type: Dmg,
    ) -> bool {
        if self.rule_version < 37 || attacker == defender {
            return false;
        }
        if !self.units[defender].t.deflect_attacks || !self.units[defender].has_reaction() {
            return false;
        }
        // A player is asked when the damage is known (`r35_apply_deflect_attacks`).
        if !is_bps_damage(primary_type) || self.is_interactive_reactor(defender) {
            return false;
        }
        self.r35_emit_select_reaction(defender, "deflect_attacks:reaction");
        true
    }

    /// SRD 5.2.1 p. 51 Deflect Attacks (L3 Reaction on hit including BPS damage):
    /// Reduces raw damage BEFORE Resistance/Vulnerability using Joseph's Issue #24 #3
    /// largest-segment-first allocation.
    pub(crate) fn r35_apply_deflect_attacks(
        &mut self,
        attacker: usize,
        defender: usize,
        weapon_amount: &mut i32,
        sneak_damage: &mut i32,
        primary_type: Dmg,
        riders: &mut [(i32, Dmg, Option<String>)],
        ranged: bool,
        already_offered: bool,
    ) -> Option<DeflectResult> {
        if self.rule_version < 37 || attacker == defender {
            return None;
        }
        if !self.units[defender].t.deflect_attacks || !self.units[defender].has_reaction() {
            return None;
        }
        let has_bps = is_bps_damage(primary_type) || riders.iter().any(|r| is_bps_damage(r.1));
        if !has_bps {
            return None;
        }
        let primary_raw = (*weapon_amount + *sneak_damage).max(0);
        let rider_raw: i32 = riders.iter().map(|r| r.0.max(0)).sum();
        if primary_raw + rider_raw <= 0 {
            return None;
        }

        let bonus = self.units[defender].t.dex_mod() + i32::from(self.units[defender].t.monk_level);
        let total = primary_raw + rider_raw;
        if self.effective_reaction_pref(defender) == ReactionPref::Never {
            return None;
        }
        let name = self.units[attacker].prompt_name().to_string();
        match self.ask_feature(defender, attacker, "deflect_attacks", DecisionClass::GenuineReaction, "Deflect Attacks",
            format!("{name} hits you for {total} damage. Spend your Reaction to reduce it by 1d10+{bonus}?"),
            vec![feature_option("deflect_attacks", format!("Deflect (−1d10+{bonus})"),
                "At 0 damage you can spend 1 Focus Point to redirect the attack", "deflect_attacks")],
            Some("Take the hit"))
        {
            FeatureChoice::Pending => return None,
            FeatureChoice::Picked(id) if id == "decline" => return None,
            _ => {}
        }
        // Record unscored select_reaction decision if not already offered pre-riders
        if !already_offered {
            self.r35_emit_select_reaction(defender, "deflect_attacks:reaction");
        }

        // Consume reaction & roll 1d10 + DEX mod + Monk level
        self.units[defender].reaction -= 1;
        let dex_mod = self.units[defender].t.dex_mod();
        let monk_lvl = i32::from(self.units[defender].t.monk_level);
        let red_die: i32 = self.roll_dice(defender, "deflect_attacks", 1, 10).iter().sum();
        let reduction = (red_die + dex_mod + monk_lvl).max(0);

        let mut segs = Vec::with_capacity(1 + riders.len());
        segs.push(primary_raw);
        for r in riders.iter() {
            segs.push(r.0.max(0));
        }
        let reduced = allocate_deflect_largest_first(&segs, reduction);
        let new_primary = reduced[0];
        let diff = primary_raw - new_primary;
        let take_weapon = (*weapon_amount).min(diff);
        *weapon_amount -= take_weapon;
        let rem_diff = diff - take_weapon;
        *sneak_damage = (*sneak_damage - rem_diff).max(0);
        for (r, &new_amt) in riders.iter_mut().zip(reduced[1..].iter()) {
            r.0 = new_amt;
        }
        let remaining_total: i32 = reduced.iter().sum();
        self.log_status(attacker, defender, |_| format!(
            "uses Deflect Attacks: d10({red_die})+{bonus} = {reduction}, damage {total} → {remaining_total}"));
        Some(DeflectResult {
            reduction,
            remaining_total,
            ranged,
            damage_type: primary_type,
        })
    }

    /// SRD 5.2.1 p. 51 Deflect Attacks 1-Focus Redirect when total damage was reduced to 0:
    /// Pick a visible enemy within 5 ft (melee) or 60 ft without Total Cover (ranged),
    /// spend 1 Focus, force a DEX save vs Focus DC, and on fail deal TWO independent
    /// Martial Arts dice + DEX mod of the original attack's damage type.
    pub(crate) fn r35_resolve_deflect_redirect(
        &mut self,
        monk: usize,
        attacker: usize,
        ranged: bool,
        damage_type: Dmg,
    ) -> bool {
        if self.rule_version < 37 || self.units[monk].dead() || self.units[monk].incapacitated() {
            return false;
        }
        if self.r35_focus_remaining(monk) < 1 {
            return false;
        }
        let max_ft = if ranged { 60 } else { 5 };
        let mut victims: Vec<usize> = (0..self.units.len())
            .filter(|&cand| {
                cand != monk
                    && !self.units[cand].dead()
                    && self.opposing(monk, cand)
                    && self.feet(monk, cand) <= max_ft
                    && self.can_see(monk, cand)
                    && (!ranged || self.grid.los(self.units[monk].pos, self.units[cand].pos))
            })
            .collect();
        if victims.is_empty() {
            return false;
        }
        victims.sort_by(|&a, &b| self.units[a].id.cmp(&self.units[b].id));
        let mut victim = victims[0];
        if self.is_interactive_reactor(monk) {
            victims.sort_by_key(|&v| v != attacker);
            let (dc, sides) = (self.r35_focus_save_dc(monk), self.units[monk].t.martial_arts_die.max(6));
            let detail = format!("Dexterity save DC {dc} or 2d{sides}+{} {} damage", self.units[monk].t.dex_mod(), damage_type.name());
            let options = victims.iter().map(|&v| feature_option(
                format!("target:{}", self.units[v].id), format!("Redirect to {}", self.units[v].prompt_name()),
                detail.clone(), "deflect_attacks",
            )).collect();
            match self.ask_feature(monk, attacker, "deflect_redirect", DecisionClass::PostHitFeature, "Deflect Attacks",
                format!("You stopped all the damage. Spend 1 Focus Point to redirect the attack? ({})", self.r35_focus_left(monk)),
                options, Some("Keep the Focus Point"))
            {
                FeatureChoice::Computer => {}
                FeatureChoice::Pending => return false,
                FeatureChoice::Picked(id) => match victims.iter().copied()
                    .find(|&v| id.strip_prefix("target:") == Some(self.units[v].id.as_str()))
                {
                    Some(v) => victim = v,
                    None => return false,
                },
            }
        }
        let chosen_label = format!("deflect_attacks_redirect:>{}", self.units[victim].id);
        self.r35_emit_select_reaction(monk, &chosen_label);

        let ms = self.r35_monk_state_mut(monk);
        ms.focus = ms.focus.saturating_sub(1);

        let dc = self.r35_focus_save_dc(monk);
        let (save_total, roll) = self.save_throw_fmt(victim, Ability::Dex);
        let mut result = "no damage".to_string();
        let at = self.web_events.as_ref().map(Vec::len);
        if save_total < dc {
            let ma_sides = i32::from(self.units[monk].t.martial_arts_die.max(6));
            // SRD p. 51: TWO independent Martial Arts die rolls + DEX mod
            let r1: i32 = self.roll_dice(monk, "deflect_redirect", 1, ma_sides).iter().sum();
            let r2: i32 = self.roll_dice(monk, "deflect_redirect", 1, ma_sides).iter().sum();
            let dealt = (r1 + r2 + self.units[monk].t.dex_mod()).max(0);
            if dealt > 0 {
                let mut hs = crate::engine::HitState::default();
                let hp = self.damage_event(monk, victim, dealt, damage_type, false, &mut hs).unwrap_or(0).max(0);
                result = format!("d{ma_sides}({r1}, {r2})+{} = {dealt}, {hp} {} damage", self.units[monk].t.dex_mod(), damage_type.name());
            }
        }
        // before whatever the damage caused
        let message = format!("is the target of {{src}}'s redirected attack ({}): {}, {result}; {}",
            crate::web_events::fmt_save_info(Ability::Dex, Some(&roll), dc),
            if save_total < dc { "failed" } else { "saved" }, self.r35_focus_left(monk));
        if let (Some(at), Some(events)) = (at, self.web_events.as_mut()) {
            events.insert(at, crate::web_events::WebEv::StatusEffectApplied { src: monk, tgt: victim, message });
        }
        true
    }

    /// SRD 5.2.1 pp. 51–52: Post-hit Open Hand Technique (Flurry hit, 0 Focus) and
    /// Stunning Strike (once/turn Monk weapon or Unarmed Strike hit, 1 Focus).
    /// Gated on HIT (NOT on positive HP delta) and both can trigger on the same hit.
    pub(crate) fn r35_post_hit_monk_features(
        &mut self,
        monk: usize,
        target: usize,
        is_monk_attack: bool,
        is_flurry: bool,
    ) {
        if self.rule_version < 37 || monk == target {
            return;
        }
        if self.units[monk].dead() || self.units[monk].incapacitated() || self.units[target].dead() {
            return;
        }
        // 1. Open Hand Technique (Warrior of the Open Hand L3, on Flurry hit)
        if is_flurry && self.units[monk].t.open_hand_technique {
            let dc = self.r35_focus_save_dc(monk);
            let name = self.units[target].prompt_name().to_string();
            let mode = match self.ask_feature(monk, target, "open_hand", DecisionClass::PostHitFeature, "Open Hand Technique",
                format!("Your Flurry of Blows hit {name}. Choose an effect."),
                vec![
                    feature_option("topple", "Topple", format!("Dexterity save DC {dc} or Prone"), "open_hand"),
                    feature_option("push", "Push", format!("Strength save DC {dc} or pushed up to 15 ft away"), "open_hand"),
                    feature_option("addle", "Addle", "No Opportunity Attacks until the start of its next turn (no save)", "open_hand"),
                ], Some("No effect"))
            {
                FeatureChoice::Pending => return,
                FeatureChoice::Computer => Some(OpenHandMode::Topple),
                FeatureChoice::Picked(id) => match id.as_str() {
                    "topple" => Some(OpenHandMode::Topple),
                    "push" => Some(OpenHandMode::Push),
                    "addle" => Some(OpenHandMode::Addle),
                    _ => None,
                },
            };
            if let Some(mode) = mode {
                self.r35_emit_select_reaction(monk, match mode {
                    OpenHandMode::Topple => "open_hand_topple",
                    OpenHandMode::Push => "open_hand_push",
                    OpenHandMode::Addle => "open_hand_addle",
                });
                self.r35_apply_open_hand(monk, target, mode);
            }
        }
        // 2. Stunning Strike (Monk L5, once/turn, 1 Focus, on Monk weapon or Unarmed hit)
        let already_used = self.units[monk]
            .monk_state
            .as_ref()
            .is_some_and(|ms| ms.stunning_strike_used_turn);
        if is_monk_attack
            && self.units[monk].t.stunning_strike
            && !already_used
            && self.r35_focus_remaining(monk) >= 1
            && !self.units[target].dead()
        {
            let strike = !self.units[target].has(St::Stunned) && {
                let dc = self.r35_focus_save_dc(monk);
                let name = self.units[target].prompt_name().to_string();
                match self.ask_feature(monk, target, "stunning_strike", DecisionClass::PostHitFeature, "Stunning Strike",
                    format!("You hit {name}. Spend 1 Focus Point on a Stunning Strike? ({})", self.r35_focus_left(monk)),
                    vec![feature_option("stunning_strike", "Stunning Strike (1 Focus Point)",
                        format!("Constitution save DC {dc} or Stunned until the start of your next turn; on a success half Speed, and the next attack roll against it has Advantage"),
                        "stunning_strike")],
                    Some("Keep the Focus Point"))
                {
                    FeatureChoice::Pending => return,
                    FeatureChoice::Computer => true,
                    FeatureChoice::Picked(id) => id != "decline",
                }
            };
            if strike {
                self.r35_emit_select_reaction(monk, "stunning_strike");
                self.r35_apply_stunning_strike(monk, target);
            } else {
                self.r35_emit_select_reaction(monk, "none");
            }
        }
    }

    /// Apply a chosen Open Hand Technique mode (Addle, Topple, or Push 15 ft).
    pub fn r35_apply_open_hand(&mut self, monk: usize, target: usize, mode: OpenHandMode) {
        if target >= self.units.len() || self.units[target].dead() {
            return;
        }
        let dc = self.r35_focus_save_dc(monk);
        match mode {
            OpenHandMode::Addle => {
                // Reuses existing Shocking Grasp OA block (clears at start of target's next turn)
                self.druid_state_mut(target).cant_opportunity_attack = true;
                self.log_status(monk, target, |_| "is Addled by {src}: no Opportunity Attacks until the start of its next turn".into());
            }
            OpenHandMode::Topple => {
                let (save_total, roll) = self.save_throw_fmt(target, Ability::Dex);
                let falls = save_total < dc && !self.units[target].t.immune_prone;
                self.log_status(monk, target, |_| format!("{} {{src}}'s Open Hand Topple ({})",
                    if falls { "is knocked Prone by" } else if save_total < dc { "can't be knocked Prone by" } else { "resists" },
                    crate::web_events::fmt_save_info(Ability::Dex, Some(&roll), dc)));
                if falls {
                    self.knock_prone(target);
                }
            }
            OpenHandMode::Push => {
                let (save_total, roll) = self.save_throw_fmt(target, Ability::Str);
                let from = self.units[target].pos;
                let at = self.web_events.as_ref().map(Vec::len);
                if save_total < dc {
                    self.r35_push_away(monk, target, 3); // 15 ft = 3 squares
                }
                let feet = 5 * self.square_distance(from, self.units[target].pos);
                let message = format!("{} ({})",
                    if save_total < dc { format!("is pushed {feet} ft by {{src}}") } else { "resists {src}'s Open Hand Push".into() },
                    crate::web_events::fmt_save_info(Ability::Str, Some(&roll), dc));
                // before whatever the push caused
                if let (Some(at), Some(events)) = (at, self.web_events.as_mut()) {
                    events.insert(at, crate::web_events::WebEv::StatusEffectApplied { src: monk, tgt: target, message });
                }
            }
        }
    }

    /// Push `target` up to `squares` straight away from `source` (`Entity.push_from`):
    /// its whole space must fit at every step, so walls and creatures stop it.
    pub(crate) fn r35_push_away(&mut self, source: usize, target: usize, squares: i32) {
        let dest = self.push_square_dist(target, self.units[source].pos, &[], 5 * squares);
        self.push_to(target, dest);
    }

    /// Apply Stunning Strike (L5, 1 Focus, once/turn, CON save vs Focus DC):
    /// Fail = Stunned until start of Monk's next turn;
    /// Pass = half speed until start of Monk's next turn + next attack roll against target has Advantage.
    pub fn r35_apply_stunning_strike(&mut self, monk: usize, target: usize) {
        if self.r35_focus_remaining(monk) < 1 || self.units[target].dead() {
            return;
        }
        {
            let ms = self.r35_monk_state_mut(monk);
            ms.focus = ms.focus.saturating_sub(1);
            ms.stunning_strike_used_turn = true;
        }
        let dc = self.r35_focus_save_dc(monk);
        let (save_total, roll) = self.save_throw_fmt(target, Ability::Con);
        self.log_status(monk, target, |f| format!("{} ({}; {})",
            if save_total < dc { "is Stunned by {src}'s Stunning Strike until the start of {src}'s next turn" }
            else { "withstands {src}'s Stunning Strike: half Speed, and the next attack roll against it has Advantage" },
            crate::web_events::fmt_save_info(Ability::Con, Some(&roll), dc), f.r35_focus_left(monk)));
        if save_total < dc {
            // Failed CON save: Stunned until start of Monk's next turn (Incapacitated -> breaks Conc & Rage!)
            self.units[target].add_status(St::Stunned);
            if !self.units[target].stunned_by.contains(&monk) {
                self.units[target].stunned_by.push(monk);
            }
            self.lose_dodge_if_ineligible(target);
            self.end_rage_if_incapacitated(target);
            if let Some(conc) = self.units[target].concentration {
                self.dismiss_effect(target, conc);
            }
        } else {
            // Passed CON save (SRD 5.2.1 p. 51): Speed halved + next attack roll against has Advantage
            let old_speed = self.speed_of(target);
            if !self.units[target].stun_pass_half_speed_by.contains(&monk) {
                self.units[target].stun_pass_half_speed_by.push(monk);
            }
            if !self.units[target].stun_pass_next_adv_by.contains(&monk) {
                self.units[target].stun_pass_next_adv_by.push(monk);
            }
            self.adjust_movement_for_speed_change(target, old_speed);
        }
    }

    /// SRD 5.2.1 pp. 51, 182: Shared fall-damage entry point (`1d6`/10 ft, cap `20d6`)
    /// with Monk Slow Fall (L4 Reaction: reduce by `5 * monk_level`; 0-dmg suppresses Prone).
    pub fn r35_apply_fall(&mut self, u: usize, drop_ft: i32) -> i32 {
        if drop_ft < 10 || self.units[u].dead() {
            return 0;
        }
        let dice_count = (drop_ft / 10).min(20);
        let mut raw: i32 = self.roll_dice(u, "dice_roll.fall", dice_count, 6).iter().sum();
        if self.rule_version >= 37
            && self.units[u].t.slow_fall
            && self.units[u].has_reaction()
            && !self.units[u].incapacitated()
        {
            self.units[u].reaction -= 1;
            let reduction = 5 * i32::from(self.units[u].t.monk_level);
            raw = (raw - reduction).max(0);
        }
        if raw <= 0 {
            return 0;
        }
        let mut hs = crate::engine::HitState::default();
        let dealt = self.damage_event(u, u, raw, Dmg::Bludgeoning, false, &mut hs).unwrap_or(0);
        if dealt > 0 && !self.units[u].dead() && !self.units[u].t.immune_prone {
            self.units[u].do_prone();
        }
        dealt
    }

    /// Called at start of `u`'s turn under Rule 35:
    /// resets per-turn Monk flags on `u` and expires Stunning Strike effects owned by `u`.
    pub(crate) fn r35_on_unit_turn_start(&mut self, u: usize) {
        if self.rule_version < 37 {
            return;
        }
        // Stunning Strike is once per turn, anyone's turn (SRD 5.2.1 p. 51).
        for unit in &mut self.units {
            if let Some(ms) = unit.monk_state.as_mut() {
                ms.stunning_strike_used_turn = false;
            }
        }
        if let Some(ms) = self.units[u].monk_state.as_mut() {
            ms.step_of_the_wind_jump_double = false;
        }
        for tgt in 0..self.units.len() {
            let had_stun = !self.units[tgt].stunned_by.is_empty();
            self.units[tgt].stunned_by.retain(|&m| m != u);
            if had_stun && self.units[tgt].stunned_by.is_empty() {
                self.units[tgt].remove_status(St::Stunned);
            }
            let old_speed = self.speed_of(tgt);
            self.units[tgt].stun_pass_half_speed_by.retain(|&m| m != u);
            self.units[tgt].stun_pass_next_adv_by.retain(|&m| m != u);
            self.adjust_movement_for_speed_change(tgt, old_speed);
        }
    }

    /// True if `target` has the one-shot 2024 Stunning Strike pass-save next-attack Advantage.
    #[inline]
    pub fn r35_has_stun_next_adv(&self, target: usize) -> bool {
        self.rule_version >= 37 && !self.units[target].stun_pass_next_adv_by.is_empty()
    }

    /// Consume the one-shot 2024 Stunning Strike pass-save next-attack Advantage on `target`.
    #[inline]
    pub(crate) fn r35_consume_stun_next_adv(&mut self, target: usize) {
        if self.rule_version >= 37 && !self.units[target].stun_pass_next_adv_by.is_empty() {
            self.units[target].stun_pass_next_adv_by.clear();
        }
    }

    /// Emit tape event for Rule 35 Monk actions if recording.
    #[allow(dead_code)]
    pub(crate) fn r35_record_ev(&mut self, _ev: Ev) {}
}

/// Warrior of the Open Hand Technique options (SRD 5.2.1 p. 52).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum OpenHandMode {
    Addle,
    Push,
    Topple,
}

#[cfg(test)]
mod tests {
    use std::sync::Arc;

    use super::*;
    use crate::content::{ContentPool, TemplateRef};
    use crate::map::{Grid, Pos};
    use crate::tape::Placement;
    use crate::trace::Trace;

    fn monk_fight(rows: &[&str], enemy_pos: Pos, monk_lvl: u8) -> Fight {
        let units = ["guy".to_owned(), "skeleton-1".to_owned()];
        let places = [
            Placement { id: units[0].clone(), x: 1, y: 1 },
            Placement { id: units[1].clone(), x: enemy_pos.0, y: enemy_pos.1 },
        ];
        let rows: Vec<_> = rows.iter().map(|r| r.to_string()).collect();
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let mut f = Fight::on_map(ContentPool::global(), grid, &units, &places, 30, Trace::free(7)).unwrap();
        f.order = vec![0, 1];
        f.started = true;
        f.set_rule_version(crate::engine::CURRENT_RULE_VERSION);

        let mut tmpl = (*f.units[0].t).clone();
        tmpl.monk_level = monk_lvl;
        tmpl.attacks.retain(|a| a.item.is_none()); // no greatsword: unarmed
        tmpl.martial_arts = true;
        tmpl.martial_arts_die = if monk_lvl >= 5 { 8 } else { 6 };
        tmpl.focus_max = if monk_lvl >= 2 { monk_lvl } else { 0 };
        tmpl.flurry_of_blows = monk_lvl >= 2;
        tmpl.patient_defense = monk_lvl >= 2;
        tmpl.step_of_the_wind = monk_lvl >= 2;
        tmpl.uncanny_metabolism = monk_lvl >= 2;
        tmpl.deflect_attacks = monk_lvl >= 3;
        tmpl.open_hand_technique = monk_lvl >= 3;
        tmpl.slow_fall = monk_lvl >= 4;
        tmpl.stunning_strike = monk_lvl >= 5;
        tmpl.abil = [10, 18, 14, 8, 15, 12]; // Kahiko L5 scores: STR 10, DEX 18 (+4), WIS 15 (+2)
        tmpl.prof_bonus = if monk_lvl >= 5 { 3 } else { 2 };
        tmpl.speed = if monk_lvl >= 2 { 40 } else { 30 };
        tmpl.max_hp = 38;
        f.units[0].t = TemplateRef::from_arc(Arc::new(tmpl));
        f.units[0].hp = 38;
        f.units[0].action = 1;
        f.units[0].bonus = 1;
        f.units[0].reaction = 1;
        f.units[0].movement = f.speed_of(0);
        f
    }

    #[test]
    fn r35_martial_arts_dex_grapple_dc_and_ba_without_attack_action() {
        let f = monk_fight(&["....."; 4], (2, 1), 5);
        // SRD 5.2.1 pp. 50, 190: DEX (+4) replaces STR (+0) for Unarmed Grapple/Shove DC: 8 + 4 + 3 = 15
        assert_eq!(f.unarmed_save_dc(0), 15);
        assert_eq!(f.r35_focus_save_dc(0), 13); // 8 + WIS(+2) + PB(3)
        // Bonus Unarmed Strike & Flurry offered with NO prior Attack action
        let mut acts = Vec::new();
        f.r35_monk_candidates(0, &mut acts);
        assert!(acts.contains(&Act::MartialArtsUnarmed { target: 1 }));
        assert!(acts.contains(&Act::FlurryOfBlows { target: 1 }));
        assert!(acts.contains(&Act::PatientDefenseDisengage));
        assert!(acts.contains(&Act::PatientDefenseDodge));
        assert!(acts.contains(&Act::StepOfTheWindDash));
        assert!(acts.contains(&Act::StepOfTheWindDisengageDash));
    }

    #[test]
    fn r35_patient_defense_and_step_of_the_wind_0_vs_1_focus_and_jump_double() {
        let mut f = monk_fight(&["....."; 4], (4, 1), 2);
        f.r35_monk_state_mut(0).focus = 0;
        // 0-Focus Patient Defense works at 0 Focus -> Disengage only (not Dodge)
        f.execute_action(0, &Act::PatientDefenseDisengage);
        assert!(f.units[0].disengage);
        assert!(!f.units[0].dodge);
        assert_eq!(f.r35_focus_remaining(0), 0);

        // 1-Focus Step of the Wind -> Disengage + Dash + 2x Jump distance
        f.r35_monk_state_mut(0).focus = 2;
        f.units[0].bonus = 1;
        f.units[0].disengage = false;
        let mv_before = f.units[0].movement;
        assert_eq!(f.r35_jump_distance_ft(0, false), 10);
        f.execute_action(0, &Act::StepOfTheWindDisengageDash);
        assert!(f.units[0].disengage);
        assert_eq!(f.units[0].movement, mv_before + 40);
        assert_eq!(f.r35_focus_remaining(0), 1);
        assert_eq!(f.r35_jump_distance_ft(0, false), 20);
        assert_eq!(f.r35_jump_distance_ft(0, true), 10);
        // Resets at start of Monk's next turn
        f.r35_on_unit_turn_start(0);
        assert_eq!(f.r35_jump_distance_ft(0, false), 10);
    }

    #[test]
    fn r35_uncanny_metabolism_restores_focus_and_hp_once_per_long_rest() {
        let mut f = monk_fight(&["....."; 4], (4, 1), 5);
        f.r35_monk_state_mut(0).focus = 1;
        f.units[0].hp = 20;
        f.r35_offer_uncanny_metabolism(0);
        assert_eq!(f.r35_focus_remaining(0), 5);
        assert!(f.units[0].hp > 20);
        assert!(f.units[0].monk_state.as_ref().unwrap().uncanny_metabolism_used);
        // Second call does not fire again (1/Long Rest)
        f.r35_monk_state_mut(0).focus = 0;
        f.units[0].hp = 10;
        f.r35_offer_uncanny_metabolism(0);
        assert_eq!(f.r35_focus_remaining(0), 0);
        assert_eq!(f.units[0].hp, 10);
    }

    #[test]
    fn r35_deflect_attacks_largest_segment_first_and_zero_damage_redirect() {
        assert_eq!(allocate_deflect_largest_first(&[6, 10, 4], 12), vec![4, 0, 4]);
        assert_eq!(allocate_deflect_largest_first(&[8, 8], 10), vec![0, 6]);
        assert_eq!(allocate_deflect_largest_first(&[5, 3], 20), vec![0, 0]);

        let mut f = monk_fight(&["....."; 4], (2, 1), 5);
        let mut enemy_t = (*f.units[1].t).clone();
        enemy_t.max_hp = 50;
        enemy_t.abil[Ability::Dex as usize] = 1; // -5 DEX save -> guarantees failed redirect save vs DC 13
        f.units[1].t = TemplateRef::from_arc(Arc::new(enemy_t));
        f.units[1].hp = 50;

        let mut weapon_amt = 4;
        let mut sneak_amt = 0;
        let mut riders = vec![];
        let res = f.r35_apply_deflect_attacks(1, 0, &mut weapon_amt, &mut sneak_amt, Dmg::Slashing, &mut riders, false, false).unwrap();
        assert_eq!(res.remaining_total, 0);
        assert_eq!(f.units[0].reaction, 0);
        assert!(f.r35_resolve_deflect_redirect(0, 1, false, Dmg::Slashing));
        assert_eq!(f.r35_focus_remaining(0), 4);
        assert!(f.units[1].hp < 50);
    }

    #[test]
    fn r35_open_hand_addle_push_and_topple() {
        let mut f = monk_fight(&["........"; 4], (2, 1), 3);
        let mut enemy_t = (*f.units[1].t).clone();
        enemy_t.abil[Ability::Str as usize] = 1;
        enemy_t.abil[Ability::Dex as usize] = 1;
        f.units[1].t = TemplateRef::from_arc(Arc::new(enemy_t));

        // Addle blocks OA
        f.r35_apply_open_hand(0, 1, OpenHandMode::Addle);
        assert!(f.units[1].druid_state.as_ref().unwrap().cant_opportunity_attack);

        // Push moves 15 ft (3 squares) from (2,1) -> (5,1)
        f.r35_apply_open_hand(0, 1, OpenHandMode::Push);
        assert_eq!(f.units[1].pos, (5, 1));

        // Topple knocks Prone
        f.r35_apply_open_hand(0, 1, OpenHandMode::Topple);
        assert!(f.units[1].prone());
    }

    #[test]
    fn r35_stunning_strike_pass_half_speed_next_adv_and_fail_stunned_expiry() {
        let mut f = monk_fight(&["....."; 4], (2, 1), 5);
        let base_spd = f.speed_of(1);

        // Force PASS on CON save (huge CON score -> pass DC 13)
        let mut high_con = (*f.units[1].t).clone();
        high_con.abil[Ability::Con as usize] = 30;
        f.units[1].t = TemplateRef::from_arc(Arc::new(high_con));
        f.r35_apply_stunning_strike(0, 1);
        assert!(!f.units[1].has(St::Stunned));
        assert_eq!(f.speed_of(1), base_spd / 2);
        assert!(f.r35_has_stun_next_adv(1));
        f.r35_consume_stun_next_adv(1);
        assert!(!f.r35_has_stun_next_adv(1));

        // Reset at Monk's next turn start
        f.r35_on_unit_turn_start(0);
        assert_eq!(f.speed_of(1), base_spd);

        // Force FAIL on CON save (CON 1 -> fail DC 13)
        let mut low_con = (*f.units[1].t).clone();
        low_con.abil[Ability::Con as usize] = 1;
        f.units[1].t = TemplateRef::from_arc(Arc::new(low_con));
        f.r35_apply_stunning_strike(0, 1);
        assert!(f.units[1].has(St::Stunned));
        assert!(f.units[1].incapacitated());
        assert!(f.auto_fails_save(1, Ability::Str));
        assert!(f.auto_fails_save(1, Ability::Dex));
        // Expires at start of Monk's next turn
        f.r35_on_unit_turn_start(0);
        assert!(!f.units[1].has(St::Stunned));
    }

    #[test]
    fn stunning_strike_ends_on_a_dead_monks_turn() {
        for con in [1, 30] {
            let mut f = monk_fight(&["....."; 4], (2, 1), 5);
            let speed = f.speed_of(1);
            let mut t = (*f.units[1].t).clone();
            t.abil[Ability::Con as usize] = con;
            f.units[1].t = TemplateRef::from_arc(Arc::new(t));
            f.r35_apply_stunning_strike(0, 1);
            assert_eq!((f.units[1].has(St::Stunned), f.r35_has_stun_next_adv(1)), (con == 1, con == 30));
            f.units[0].hp = 0;
            f.units[0].add_status(St::Dead);
            f.turn_idx = 0;
            f.skip_dead_turns();
            assert_eq!(f.current(), 1);
            assert!(!f.units[1].has(St::Stunned) && !f.r35_has_stun_next_adv(1));
            assert_eq!(f.speed_of(1), speed);
        }
    }

    #[test]
    fn stunning_strike_is_once_per_turn_not_per_round() {
        let mut f = monk_fight(&["....."; 4], (2, 1), 5);
        f.r35_apply_stunning_strike(0, 1);
        assert!(f.units[0].monk_state.as_ref().unwrap().stunning_strike_used_turn);
        f.turn_idx = 1;
        f.start_turn();
        assert!(!f.units[0].monk_state.as_ref().unwrap().stunning_strike_used_turn);
    }

    #[test]
    fn spell_attack_uses_up_the_stunning_strike_advantage() {
        let mut f = monk_fight(&["....."; 4], (3, 1), 5);
        f.units[1].stun_pass_next_adv_by.push(0);
        f.evaluate_spell_attack(0, 1, crate::content::SpellId::Firebolt, crate::engine::WeaponKind::spell_ranged(120));
        assert!(!f.r35_has_stun_next_adv(1));
    }

    #[test]
    fn r35_slow_fall_avoids_damage_and_suppresses_prone() {
        let mut f = monk_fight(&["....."; 4], (4, 1), 4); // L4 Slow Fall reduces up to 20 dmg
        let hp_before = f.units[0].hp;
        let dealt = f.r35_apply_fall(0, 20); // 2d6 <= 12 <= 20 -> 0 dmg!
        assert_eq!(dealt, 0);
        assert_eq!(f.units[0].hp, hp_before);
        assert!(!f.units[0].prone());
        assert_eq!(f.units[0].reaction, 0);
    }

    #[test]
    fn r35_kahiko_l1_to_l5_sheets_load_and_fight() {
        let pool = ContentPool::global();
        let expected = [
            ("kahiko_l1", 10, 15, 30, 5, 0, 1),
            ("kahiko_l2", 17, 15, 40, 5, 2, 1),
            ("kahiko", 24, 15, 40, 5, 3, 1),
            ("kahiko_l4", 31, 16, 40, 6, 4, 1),
            ("kahiko_l5", 38, 16, 40, 7, 5, 2),
        ];
        for (id, hp, ac, speed, init, focus, attacks) in expected {
            let tid = pool.tid(id).unwrap_or_else(|| panic!("missing {id}"));
            let t = &pool.templates[tid as usize];
            assert_eq!(t.max_hp, hp, "{id} max_hp");
            assert_eq!(t.ac, ac, "{id} ac");
            assert_eq!(t.speed, speed, "{id} speed");
            assert_eq!(t.init_bonus, init, "{id} init_bonus");
            assert_eq!(t.extra_attacks, attacks, "{id} extra_attacks");
            assert_eq!(t.focus_max, focus, "{id} focus_max");
            assert!(t.martial_arts, "{id} martial_arts");
        }
        // Run a quick live combat with kahiko_l5 vs two skeletons under Rule 35.
        let rows: Vec<_> = ["........"; 6].iter().map(|r| r.to_string()).collect();
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let ids = ["kahiko_l5".to_owned(), "skeleton-1".to_owned(), "skeleton-2".to_owned()];
        let placements = vec![
            Placement { id: "kahiko_l5".into(), x: 2, y: 2 },
            Placement { id: "skeleton-1".into(), x: 3, y: 2 },
            Placement { id: "skeleton-2".into(), x: 2, y: 3 },
        ];
        let mut f = Fight::on_map(pool, grid, &ids, &placements, 10, Trace::free(42)).unwrap();
        f.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
        f.order = vec![0, 1, 2];
        f.started = true;
        f.units[0].action = 1;
        f.units[0].bonus = 1;
        f.units[0].movement = f.speed_of(0);
        assert_eq!(f.units[0].t.monk_level, 5);
        assert_eq!(f.r35_focus_remaining(0), 5);
        let mut acts = Vec::new();
        f.r35_monk_candidates(0, &mut acts);
        assert!(acts.contains(&Act::FlurryOfBlows { target: 1 }));
        assert!(acts.contains(&Act::PatientDefenseDodge));
        assert!(acts.contains(&Act::StepOfTheWindDisengageDash));
        f.execute_action(0, &Act::FlurryOfBlows { target: 1 });
        assert!(f.r35_focus_remaining(0) <= 4);
        assert_eq!(f.units[0].bonus, 0);
    }

    fn push_fight(rows: &[String], monk: Pos, ogre: Pos) -> Fight {
        let units = ["kahiko_l5".to_owned(), "ogre-1".to_owned()];
        let places = [
            Placement { id: units[0].clone(), x: monk.0, y: monk.1 },
            Placement { id: units[1].clone(), x: ogre.0, y: ogre.1 },
        ];
        let grid = Arc::new(Grid::from_rows(rows).unwrap());
        let mut f = Fight::on_map(ContentPool::global(), grid, &units, &places, 30, Trace::free(7)).unwrap();
        f.order = vec![0, 1];
        f.started = true;
        f.round = 1;
        f.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
        f.reset_turn(0);
        f
    }

    #[test]
    fn push_moves_the_whole_space_of_a_large_creature() {
        let open = vec!["............".to_owned(); 8];
        // East, west and diagonal: the ogre's own squares are no obstacle.
        for (monk, ogre, dest) in [((3, 4), (4, 4), (7, 4)), ((8, 4), (6, 4), (3, 4)), ((8, 5), (6, 3), (3, 0)), ((8, 4), (6, 3), (3, 3))] {
            let mut f = push_fight(&open, monk, ogre);
            f.r35_push_away(0, 1, 3);
            assert_eq!(f.units[1].pos, dest, "monk {monk:?}, ogre {ogre:?}");
        }
        // A wall in the path of any of its four squares stops it.
        let mut rows = open.clone();
        rows[5] = "..HH........".to_owned();
        rows[4] = "..HH........".to_owned();
        rows[6] = "..HH........".to_owned();
        rows[3] = "..HH........".to_owned();
        let mut f = push_fight(&rows, (8, 4), (6, 4));
        f.r35_push_away(0, 1, 3);
        assert_eq!(f.units[1].pos, (4, 4));
    }

    #[test]
    fn a_held_non_monk_weapon_stops_the_bonus_strikes() {
        let mut f = monk_fight(&["....."; 4], (2, 1), 5);
        let pool = ContentPool::global();
        let mut tmpl = (*f.units[0].t).clone();
        tmpl.attacks = pool.template(pool.tid("guy").unwrap()).attacks.clone(); // with the greatsword
        f.units[0].t = TemplateRef::from_arc(Arc::new(tmpl));
        for (gear_off, allowed) in [(0, false), (!0, true)] {
            f.units[0].gear_off = gear_off;
            let mut acts = Vec::new();
            f.r35_monk_candidates(0, &mut acts);
            assert_eq!(acts.contains(&Act::MartialArtsUnarmed { target: 1 }), allowed);
        }
    }

    #[test]
    fn sanctuary_does_not_cost_the_monk_his_action() {
        let mut f = monk_fight(&["....."; 4], (2, 1), 5);
        let ward = crate::effects::ObjKind::Sanctuary { target: 1, dc: 40 };
        let obj = f.new_obj(crate::content::SpellId::Sanctuary, ward, 1, Vec::new(), true);
        f.register_effect(1, crate::effects::EffKey::TargetingWard, obj, Some(60));
        let hp = f.units[1].hp;
        f.execute_action(0, &Act::MartialArtsUnarmed { target: 1 });
        assert_eq!((f.units[1].hp, f.units[0].action, f.units[0].bonus), (hp, 1, 0));
    }
}

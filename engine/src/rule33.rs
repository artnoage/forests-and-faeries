//! Rule 33: Five Standard SRD 5.2.1 Actions (Grapple, Shove Prone/Push, Help,
//! Hide Action, Ready Action + Reaction Triggers) and Unified Player Reaction
//! Windows (`PendingDecision` / `AttackContinuation`).

use crate::content::Ability;
use crate::effects::ObjKind;
use crate::engine::{Act, Fight, St};
use crate::map::Pos;
use crate::reactions::{
    AttackContinuation, CommandWord, DecisionClass, PendingDecision, PendingWindowKind,
    ReactionOption, ReactionPref, ReadyPrepared, ReadyState, ReadyTriggerKind, UnarmedOption,
};
use crate::spells::Cast;
use crate::trace::RollMode;

impl Fight {
    // ------------------------------------------------------------------
    // Per-hero reaction preferences & PendingDecision helpers
    // ------------------------------------------------------------------

    /// Effective reaction preference for unit `u`.
    /// For `rule_version < 33` or non-interactive fights, always `Always` (100% byte-identical).
    pub fn effective_reaction_pref(&self, u: usize) -> ReactionPref {
        if self.rule_version < 37 || !self.web_human_reactions {
            return ReactionPref::Always;
        }
        self.units[u].reaction_pref
    }

    pub fn set_reaction_pref(&mut self, u: usize, pref: ReactionPref) {
        if u < self.units.len() {
            self.units[u].reaction_pref = pref;
        }
    }

    /// Whether `u` is currently interactive for reactions/choices.
    pub fn is_interactive_reactor(&self, u: usize) -> bool {
        self.rule_version >= 37
            && self.web_human_reactions
            && self.units.get(u).is_some_and(|x| x.team == 0 || self.web_manual_monsters)
    }

    /// Apply any preference edits queued at the front of the replay stream.
    pub fn drain_replay_pref_edits(&mut self) {
        while let Some(crate::reactions::ReplayStep::SetPref { unit, pref }) =
            self.reaction_replay_queue.front().cloned()
        {
            self.reaction_replay_queue.pop_front();
            self.set_reaction_pref(unit, pref);
        }
    }

    /// Consume a pre-recorded reply (for deterministic save/reload & BatchEnv replay),
    /// then immediately apply any preference edits that were submitted while that
    /// prompt was open so subsequent prompts and final state preserve them.
    pub fn take_replayed_reply(&mut self, actor: usize, window_kind: &str) -> Option<String> {
        self.drain_replay_pref_edits();
        let aid = self.units[actor].id.clone();
        let matches = matches!(
            self.reaction_replay_queue.front(),
            Some(crate::reactions::ReplayStep::Reply(front))
                if front.actor_id == aid && front.window_kind == window_kind
        );
        if matches {
            if let Some(crate::reactions::ReplayStep::Reply(r)) = self.reaction_replay_queue.pop_front() {
                self.drain_replay_pref_edits();
                return Some(r.choice_id);
            }
        }
        None
    }

    /// Allocate the next monotonic window id and store `PendingDecision`.
    /// Guarantees every declinable prompt carries an explicit `"decline"` option
    /// so both UI buttons and Esc/0 shortcuts work identically.
    ///
    /// The first open window wins: a later one belongs to code that still runs after the pause
    /// and is asked again when the action is replayed with the first answer.
    pub fn open_pending_decision(&mut self, mut dec: PendingDecision) -> u64 {
        if let Some(open) = &self.pending_decision {
            return open.window_id;
        }
        if dec.can_decline && !dec.options.iter().any(|o| o.id == "decline") {
            dec.options.push(ReactionOption::decline(&dec.decline_label));
        }
        self.next_window_id += 1;
        dec.window_id = self.next_window_id;
        let id = dec.window_id;
        self.pending_decision = Some(dec);
        id
    }

    /// Validate that `actor` still meets the budget gate for `class`.
    pub fn decision_budget_valid(&self, actor: usize, class: DecisionClass) -> bool {
        let Some(u) = self.units.get(actor) else { return false };
        match class {
            DecisionClass::GenuineReaction => {
                u.conscious() && !u.incapacitated() && u.reaction > 0
            }
            DecisionClass::ZeroCostDefender => {
                // Zero-cost defender choice (Grapple/Shove save choice): NO reaction required,
                // only requires the target not be dead or auto-failing.
                !u.dead() && !self.auto_fails_unarmed_save_2024(actor)
            }
            DecisionClass::PostHitBonusAction => {
                u.conscious() && !u.incapacitated() && u.bonus > 0
            }
            DecisionClass::PostHitFeature => {
                u.conscious() && !u.incapacitated()
            }
        }
    }

    // ------------------------------------------------------------------
    // A1 / A2 / A3 — Grapple & Shove (Unarmed Strike options, SRD pp. 182, 190)
    // ------------------------------------------------------------------

    /// SRD 5.2.1 pp. 184, 190: under 5e-2024, only Paralyzed, Petrified, Stunned,
    /// and Unconscious auto-fail STR/DEX saves (Incapacitated alone does NOT).
    pub fn auto_fails_unarmed_save_2024(&self, tgt: usize) -> bool {
        let u = &self.units[tgt];
        u.has(St::Paralyzed) || u.has(St::Unconscious) || (self.rule_version >= 37 && u.has(St::Stunned))
    }

    /// SRD 5.2.1 p. 182: Grapple requires at least one free hand.
    pub fn has_free_hand(&self, u: usize) -> bool {
        let unit = &self.units[u];
        let mut used = 0.0f64;
        for (idx, &(_, slots)) in unit.t.gear.iter().enumerate() {
            if unit.gear_off & (1u32 << idx) == 0 {
                used += slots;
            }
        }
        // Each creature currently grappled by `u` occupies one hand.
        let grappling_count = self.units.iter().filter(|other| {
            !other.dead() && other.grappled_by.iter().any(|&(g, _)| g == u)
        }).count() as f64;
        (used + grappling_count) <= 1.0
    }

    /// Natural reach for Unarmed Strike Grapple/Shove (5 ft; weapon Reach doesn't extend it).
    pub fn unarmed_reach_ft(&self, u: usize) -> i32 {
        let _ = u;
        5
    }

    /// SRD 5.2.1 pp. 50, 190 Unarmed Strike save DC: `8 + STR mod + PB`
    /// (Rule 35 Monk Martial Arts allows DEX in place of STR).
    pub fn unarmed_save_dc(&self, u: usize) -> i32 {
        let mut ab = self.units[u].str_mod();
        if self.r35_martial_arts_active(u) {
            ab = ab.max(self.units[u].t.dex_mod());
        }
        8 + ab + self.units[u].t.prof_bonus
    }

    /// Whether `u` has an Attack action, Extra Attack slot, or Reaction (for OA) to spend.
    pub fn can_spend_unarmed_slot(&self, u: usize, reaction: bool) -> bool {
        let unit = &self.units[u];
        if !unit.conscious() || unit.incapacitated() {
            return false;
        }
        if reaction {
            return unit.reaction > 0;
        }
        unit.action > 0 || (self.rule_version >= 37 && unit.t.pc && unit.extra_attacks_remaining > 0)
    }

    /// Spend Reaction (OA), Extra Attack slot, or Attack Action (opening Extra Attack slots).
    pub fn spend_unarmed_slot(&mut self, u: usize, reaction: bool) {
        if self.r35_bonus_strike {
            // a Monk's Bonus Action, already spent
            self.units[u].break_stealth();
            return;
        }
        let t = self.units[u].t.clone();
        let unit = &mut self.units[u];
        if reaction {
            unit.reaction = (unit.reaction - 1).max(0);
        } else if self.rule_version >= 37 && t.pc && unit.extra_attacks_remaining > 0 {
            unit.extra_attacks_remaining -= 1;
        } else {
            unit.action = (unit.action - 1).max(0);
            if self.rule_version >= 37 && t.pc && t.extra_attacks > 1 {
                unit.extra_attacks_remaining = i32::from(t.extra_attacks) - 1;
            }
        }
        unit.break_stealth();
    }

    pub fn can_grapple_target(&self, src: usize, tgt: usize, reaction: bool) -> bool {
        if self.rule_version < 37 || src == tgt {
            return false;
        }
        if !self.can_spend_unarmed_slot(src, reaction) || !self.has_free_hand(src) {
            return false;
        }
        let target = &self.units[tgt];
        if target.dead() {
            return false;
        }
        if self.opposing(src, tgt) && self.is_charmed_by(src, tgt) {
            return false;
        }
        if i32::from(target.t.size_rank) - i32::from(self.units[src].t.size_rank) > 1 {
            return false;
        }
        (self.dist(src, tgt) * 5) <= self.unarmed_reach_ft(src) && self.can_see(src, tgt)
    }

    pub fn can_shove_target(&self, src: usize, tgt: usize, reaction: bool) -> bool {
        if self.rule_version < 37 || src == tgt {
            return false;
        }
        if !self.can_spend_unarmed_slot(src, reaction) {
            return false;
        }
        let target = &self.units[tgt];
        if target.dead() {
            return false;
        }
        if self.opposing(src, tgt) && self.is_charmed_by(src, tgt) {
            return false;
        }
        if i32::from(target.t.size_rank) - i32::from(self.units[src].t.size_rank) > 1 {
            return false;
        }
        (self.dist(src, tgt) * 5) <= self.unarmed_reach_ft(src) && self.can_see(src, tgt)
    }

    /// Execute Grapple (SRD 5.2.1 pp. 182, 190).
    pub fn do_grapple(&mut self, src: usize, tgt: usize, reaction: bool) {
        self.resolve_unarmed_option(src, tgt, UnarmedOption::Grapple, reaction, None);
    }

    /// Execute Shove (Knock Prone or Push 5 ft; SRD 5.2.1 p. 190).
    pub fn do_shove(&mut self, src: usize, tgt: usize, push: bool, reaction: bool) {
        let opt = if push { UnarmedOption::ShovePush } else { UnarmedOption::ShoveProne };
        self.resolve_unarmed_option(src, tgt, opt, reaction, None);
    }

    /// Shared 5e-2024 Grapple / Shove resolver with zero-cost defender choice.
    pub fn resolve_unarmed_option(
        &mut self,
        src: usize,
        tgt: usize,
        opt: UnarmedOption,
        reaction: bool,
        explicit_choice: Option<&str>,
    ) {
        if tgt >= self.units.len() || self.units[tgt].dead() {
            return;
        }
        let dc = self.unarmed_save_dc(src);
        let auto_fail = self.auto_fails_unarmed_save_2024(tgt);

        let chosen = if auto_fail {
            "auto_fail".to_string()
        } else if let Some(ch) = explicit_choice {
            ch.to_string()
        } else if let Some(rep) = self.take_replayed_reply(tgt, "grapple_shove_save") {
            rep
        } else if self.is_interactive_reactor(tgt) {
            // Zero-cost defender choice: ALWAYS offered to human defender regardless of ReactionPref
            // and even when reaction == 0!
            let str_m = self.units[tgt].save_mod(Ability::Str);
            let dex_m = self.units[tgt].save_mod(Ability::Dex);
            let sname = self.units[src].prompt_name().to_string();
            let dec = PendingDecision {
                window_id: 0,
                window_key: "grapple_shove_save".into(),
                class: DecisionClass::ZeroCostDefender,
                actor: tgt,
                active_turn_idx: self.turn_idx,
                title: format!("{} — Choose Save", opt.label()),
                prompt: format!("{sname} attempts {} (DC {dc}). Choose your saving throw (no reaction cost):", opt.label()),
                trigger_unit: Some(src),
                options: vec![
                    ReactionOption {
                        id: "strength".into(),
                        label: format!("Strength Save ({str_m:+})"),
                        detail: format!("Roll STR save vs DC {dc}"),
                        blocks_attack: None,
                        kind: "save_str".into(),
                    },
                    ReactionOption {
                        id: "dexterity".into(),
                        label: format!("Dexterity Save ({dex_m:+})"),
                        detail: format!("Roll DEX save vs DC {dc}"),
                        blocks_attack: None,
                        kind: "save_dex".into(),
                    },
                    ReactionOption {
                        id: "fail".into(),
                        label: "Voluntarily Fail".into(),
                        detail: "Fail automatically without rolling".into(),
                        blocks_attack: None,
                        kind: "voluntary_fail".into(),
                    },
                ],
                decline_label: "Voluntarily Fail".into(),
                can_decline: false,
                kind: PendingWindowKind::DefenderSaveChoice {
                    attacker: src,
                    defender: tgt,
                    save_dc: dc,
                    action_kind: opt,
                    as_reaction: reaction,
                },
            };
            self.open_pending_decision(dec);
            return;
        } else if !self.opposing(src, tgt) {
            "fail".to_string()
        } else {
            let str_m = self.units[tgt].save_mod(Ability::Str);
            let dex_m = self.units[tgt].save_mod(Ability::Dex);
            if str_m >= dex_m { "strength".to_string() } else { "dexterity".to_string() }
        };

        let (success, save_roll_total, save_ability) = match chosen.as_str() {
            "auto_fail" | "fail" => (true, None, None),
            "dexterity" => {
                let (tot, _txt) = self.save_with_dc(tgt, Ability::Dex, dc, false, 0, false, false, false);
                (tot < dc, Some(tot), Some("DEX"))
            }
            _ => {
                let (tot, _txt) = self.save_with_dc(tgt, Ability::Str, dc, false, 0, false, false, false);
                (tot < dc, Some(tot), Some("STR"))
            }
        };

        let mut pushed_to: Option<Pos> = None;
        let mut immune = false;
        if success {
            match opt {
                UnarmedOption::Grapple => {
                    if self.units[tgt].t.immune_grappled {
                        immune = true;
                    } else {
                        self.units[tgt].add_status(St::Grappled);
                        if !self.units[tgt].grappled_by.iter().any(|&(g, _)| g == src) {
                            self.units[tgt].grappled_by.push((src, Some(dc)));
                        }
                    }
                }
                UnarmedOption::ShoveProne => {
                    if self.units[tgt].t.immune_prone {
                        immune = true;
                    } else {
                        self.knock_prone(tgt);
                    }
                }
                UnarmedOption::ShovePush => {
                    if let Some(dest) = self.compute_push_5ft(src, tgt) {
                        self.push_to(tgt, dest);
                        pushed_to = Some(dest);
                    }
                }
            }
        }

        self.spend_unarmed_slot(src, reaction);
        self.emit_web(crate::web_events::WebEv::UnarmedOptionResult {
            src,
            tgt,
            opt_key: opt.key(),
            dc,
            save_ability,
            save_total: save_roll_total,
            success: success && !immune,
            immune,
            pushed_to,
            reaction,
        });
    }

    /// Compute the 5-ft directly-away push destination for Shove (Push 5 ft).
    pub fn compute_push_5ft(&self, src: usize, tgt: usize) -> Option<Pos> {
        // `ShoveAction` uses `Entity.push_from`, which measures from the whole
        // space of a Large target.
        let dest = self.push_square_dist(tgt, self.units[src].pos, &[], 5);
        (dest != self.units[tgt].pos).then_some(dest)
    }

    // ------------------------------------------------------------------
    // A4 — Help (Assist Attack & Assist Ability Check / Wake, SRD pp. 182-183)
    // ------------------------------------------------------------------

    pub fn do_help(&mut self, src: usize, target: usize, skill: Option<&'static str>) {
        if target >= self.units.len() || self.units[target].dead() {
            return;
        }
        self.units[src].action = (self.units[src].action - 1).max(0);
        if self.opposing(src, target) {
            // Assist an Attack Roll: distract enemy within 5 ft
            if !self.units[target].help_distract.contains(&src) {
                self.units[target].help_distract.push(src);
            }
            self.emit_web(crate::web_events::WebEv::HelpAction {
                src,
                target,
                mode: "attack",
                skill: None,
                woke: false,
            });
        } else {
            // Assist an Ability Check / Wake sleeping ally within 5 ft
            let woke = if self.units[target].has(St::Unconscious) && self.units[target].hp > 0 {
                self.r29_wake_sleep(target);
                !self.units[target].has(St::Unconscious)
            } else {
                false
            };
            if !woke {
                // Drop any previous ally Help granted by `src`
                for u in &mut self.units {
                    u.help_check.retain(|&(h, _)| h != src);
                }
                self.units[target].help_check.push((src, skill));
            }
            self.emit_web(crate::web_events::WebEv::HelpAction {
                src,
                target,
                mode: if woke { "wake" } else { "check" },
                skill,
                woke,
            });
        }
    }

    /// True if an ally (NOT `attacker` itself!) has an active Help distract mark on `target`.
    pub fn has_help_distract(&self, attacker: usize, target: usize) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        self.units[target].help_distract.iter().any(|&helper| {
            helper != attacker
                && self.units[helper].conscious()
                && self.allies(attacker, helper)
        })
    }

    /// Consume ONE qualifying ally Help distract mark on `target`.
    /// Helper's own attack NEVER consumes its own distract mark (SRD pp. 182-183).
    pub fn consume_help_distract(&mut self, attacker: usize, target: usize) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let pos = self.units[target].help_distract.iter().position(|&helper| {
            helper != attacker
                && self.units[helper].conscious()
                && self.allies(attacker, helper)
        });
        if let Some(i) = pos {
            self.units[target].help_distract.remove(i);
            true
        } else {
            false
        }
    }

    /// Consume a matching ally Help check mark on `actor` for `skill`.
    pub fn consume_help_check(&mut self, actor: usize, skill: &str) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let pos = self.units[actor].help_check.iter().position(|&(_, req)| {
            req.is_none() || req == Some(skill)
        });
        if let Some(i) = pos {
            self.units[actor].help_check.remove(i);
            true
        } else {
            false
        }
    }

    /// Expire Help (both Attack distract and Ability Check) granted BY `helper` at
    /// the start of the HELPER's next turn (SRD pp. 182-183).
    pub fn expire_help_by(&mut self, helper: usize) {
        if self.rule_version < 37 {
            return;
        }
        for u in &mut self.units {
            u.help_distract.retain(|&h| h != helper);
            u.help_check.retain(|&(h, _)| h != helper);
        }
    }

    // ------------------------------------------------------------------
    // A5 — Hide Action (SRD p. 183, reusing Rule 31 unified cover/LOS geometry)
    // ------------------------------------------------------------------

    /// True if `u` is eligible to attempt Hide under 5e-2024 geometry (out of every
    /// conscious enemy's clear sight; heavily obscured or 3/4+/total cover).
    pub fn can_hide_2024(&self, u: usize) -> bool {
        let unit = &self.units[u];
        if !unit.conscious() || unit.incapacitated() || unit.hidden() {
            return false;
        }
        !(0..self.units.len()).any(|o| {
            let x = &self.units[o];
            o != u && !x.dead() && self.opposing(o, u) && x.conscious() && self.sees_hider_clearly(o, u)
        })
    }

    /// Execute the Hide Action (costs 1 Action; DC 15 Stealth check; identical geometry
    /// and roll mechanics to Cunning Action Hide).
    pub fn do_hide_action(&mut self, u: usize) {
        self.notes.hide_attempts += 1;
        let modifier = self.units[u]
            .t
            .nimble_escape
            .or(self.units[u].t.shadow_stealth)
            .unwrap_or(self.units[u].t.stealth_mod)
            + self.r37_stealth_bonus(u);
        let gt = self.gt();
        let poisoned = self.units[u].poisoned() || self.r36_hex_disadvantage_on_check(u, Ability::Dex);
        let feared = self.units[u].frightened_by.iter().any(|&(f, until, _)| gt < until && !self.units[f].dead() && self.can_see(u, f))
            || self.units[u].source_fear.iter().any(|&(f, _, _)| !self.units[f].dead() && self.can_see(u, f));
        let helped = self.consume_help_check(u, "stealth");
        let mode = RollMode::from_flags(helped, poisoned || feared);
        let face = self.roll_d20(u, "dice roll for stealth", mode);
        let mut total = face + modifier;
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
        unit.action = (unit.action - 1).max(0);
    }

    // ------------------------------------------------------------------
    // A6 — Ready Action + Reaction Trigger Dispatch (SRD pp. 186-187)
    // ------------------------------------------------------------------

    pub fn clear_ready_action(&mut self, u: usize) {
        if self.rule_version < 37 || u >= self.units.len() {
            return;
        }
        if let Some(st) = self.units[u].ready_state.take() {
            if st.held_spell_conc {
                if let Some(cid) = self.units[u].concentration {
                    if matches!(self.objs.get(cid as usize).map(|o| &o.kind), Some(ObjKind::HeldSpell { .. })) {
                        self.dismiss_effect(u, cid);
                    }
                }
            }
        }
    }

    /// Declare a Ready Action (costs 1 Action, requires `reaction > 0`, no active Ready).
    /// Readying a spell spends its slot immediately and starts Concentration on `HeldSpell`.
    pub fn do_ready(&mut self, src: usize, trigger: ReadyTriggerKind, prepared: ReadyPrepared) {
        if self.rule_version < 37 || self.units[src].action <= 0 || self.units[src].reaction <= 0 {
            return;
        }
        self.clear_ready_action(src);
        let mut held_spell_conc = false;
        if let ReadyPrepared::Spell { spell, level, .. } = &prepared {
            // "you cast it as normal (expending any resources used to cast it) but hold its energy"
            // (SRD 5.2.1 p. 187), so Silence, the one-slot limit and Invisibility count now.
            let lv = *level as usize;
            if spell.has_verbal() && self.r37_in_silence(src) {
                return;
            }
            if lv > 0 {
                if lv >= self.units[src].slots.len() || self.units[src].slots[lv] <= 0 || self.spent_slot_this_turn(src) {
                    return;
                }
                self.units[src].slots[lv] -= 1;
                self.units[src].last_slot_turn = Some((self.round, self.turn_idx));
            }
            self.resolve_trigger(src, crate::effects::HookEv::SpellCast);
            if let Some(prior_obj) = self.units[src].concentration {
                let prior_spell = self.objs[prior_obj as usize].spell;
                let prior_label = self.objs[prior_obj as usize].conc_label();
                self.dismiss_effect(src, prior_obj);
                self.emit_web(crate::web_events::WebEv::ConcentrationReplaced {
                    caster: src,
                    prior: prior_spell,
                    label: prior_label,
                });
            }
            let obj_id = self.new_obj(*spell, ObjKind::HeldSpell { spell: *spell }, src, vec![src], true);
            self.concentration_on(src, obj_id);
            held_spell_conc = true;
        }
        self.units[src].action = (self.units[src].action - 1).max(0);
        self.units[src].ready_state = Some(ReadyState {
            trigger,
            prepared: prepared.clone(),
            held_spell_conc,
            declared_round: self.round,
        });
        self.emit_web(crate::web_events::WebEv::ReadyDeclared {
            actor: src,
            trigger_label: trigger.label(),
            prepared_key: prepared.key(),
        });
    }

    /// Evaluate and dispatch Readied triggers in `0..units.len()` (`battle.entities`) order.
    pub fn ready_spell_range_ft(spell: crate::content::SpellId) -> i32 {
        use crate::content::SpellId::*;
        match spell {
            ShockingGrasp | CureWounds => 5,
            PoisonSpray => 30,
            ViciousMockery | RayOfFrost | SacredFlame | ProduceFlame | StarryWisp | IceKnife => 60,
            ChromaticOrb => 90,
            Firebolt | GuidingBolt | MagicMissile | SorcerousBurst | EldritchBlast => 120,
            _ => 30,
        }
    }

    pub fn is_healing_ready_spell(spell: crate::content::SpellId) -> bool {
        matches!(spell, crate::content::SpellId::CureWounds)
    }

    /// Resolve a legal target for a Readied attack or spell when a trigger fires.
    /// Offensive readied actions ONLY target living opposing creatures in range and sight
    /// (never an ally and never a 0-HP creature). Healing readied spells ONLY target allies.
    pub fn resolve_ready_target(
        &self,
        readier: usize,
        prepared: &ReadyPrepared,
        event: &str,
        trigger_actor: usize,
        subject_hint: Option<usize>,
    ) -> Option<usize> {
        let valid_hostile = |t: usize, range_ft: i32| -> bool {
            t < self.units.len()
                && t != readier
                && self.opposing(readier, t)
                && !self.units[t].dead()
                && self.units[t].hp > 0
                && (self.dist(readier, t) * 5) <= range_ft
                && self.can_see(readier, t)
        };
        let nearest_hostile = |range_ft: i32, exclude: Option<usize>| -> Option<usize> {
            (0..self.units.len())
                .filter(|&t| Some(t) != exclude && valid_hostile(t, range_ft))
                .min_by_key(|&t| (self.dist(readier, t), t))
        };
        match prepared {
            ReadyPrepared::Attack { atk, target } => {
                if !self.attack_available(readier, *atk) {
                    return None;
                }
                let range_ft = self.units[readier].t.attacks[*atk].range_max;
                if let Some(t) = *target {
                    return valid_hostile(t, range_ft).then_some(t);
                }
                match event {
                    "movement" | "becomes_visible" => valid_hostile(trigger_actor, range_ft).then_some(trigger_actor),
                    "ally_attacks" => subject_hint.filter(|&h| valid_hostile(h, range_ft)),
                    "goes_down" => {
                        if let Some(h) = subject_hint {
                            if valid_hostile(h, range_ft) {
                                return Some(h);
                            }
                        }
                        nearest_hostile(range_ft, Some(trigger_actor))
                    }
                    _ => valid_hostile(trigger_actor, range_ft).then_some(trigger_actor),
                }
            }
            ReadyPrepared::Spell { spell, target, .. } => {
                let range_ft = Self::ready_spell_range_ft(*spell);
                if Self::is_healing_ready_spell(*spell) {
                    let valid_ally = |t: usize| -> bool {
                        t < self.units.len()
                            && self.allies(readier, t)
                            && !self.units[t].dead()
                            && (self.dist(readier, t) * 5) <= range_ft
                            && (t == readier || self.can_see(readier, t) || self.dist(readier, t) <= 1)
                    };
                    if let Some(t) = *target {
                        return valid_ally(t).then_some(t);
                    }
                    return valid_ally(trigger_actor).then_some(trigger_actor);
                }
                if let Some(t) = *target {
                    return valid_hostile(t, range_ft).then_some(t);
                }
                match event {
                    "movement" | "becomes_visible" => valid_hostile(trigger_actor, range_ft).then_some(trigger_actor),
                    "ally_attacks" => subject_hint.filter(|&h| valid_hostile(h, range_ft)),
                    "goes_down" => {
                        if let Some(h) = subject_hint {
                            if valid_hostile(h, range_ft) {
                                return Some(h);
                            }
                        }
                        nearest_hostile(range_ft, Some(trigger_actor))
                    }
                    _ => valid_hostile(trigger_actor, range_ft).then_some(trigger_actor),
                }
            }
            ReadyPrepared::Move { .. } => None,
        }
    }

    /// Whether `observer` can perceive `target` if `target` were standing at anchor `pos`,
    /// matching [`Fight::can_see`] (fog clouds, invisibility, stealth, darkness/darkvision,
    /// blindsight/truesight, and geometric line of sight).
    pub fn can_see_unit_at(&self, observer: usize, target: usize, pos: Pos) -> bool {
        self.can_see_unit_at_ex(observer, target, pos, false)
    }

    pub fn can_see_unit_at_ex(&self, observer: usize, target: usize, pos: Pos, ignore_stealth: bool) -> bool {
        if observer == target {
            return true;
        }
        let obs_pos = self.units[observer].pos;
        if !self.fog_clouds.is_empty() && (self.in_fog_cloud(obs_pos) || self.in_fog_cloud(pos)) {
            let sense = self.units[observer].t.blindsight.max(self.units[observer].t.truesight);
            if !(sense > 0 && self.square_distance(obs_pos, pos) * 5 <= sense && self.clear_sight(obs_pos, pos)) {
                return false;
            }
        }
        if self.units[target].invisible() {
            let negated = self.rule_version >= 37
                && (self.has_effect(target, crate::effects::EffKey::FaerieFire)
                    || self.has_effect(target, crate::effects::EffKey::StarryWisp)
                    || self.has_effect(observer, crate::effects::EffKey::SeeInvisibility));
            if !negated {
                let sense = self.units[observer].t.blindsight.max(self.units[observer].t.truesight);
                if !(sense > 0 && self.square_distance(obs_pos, pos) * 5 <= sense && self.clear_sight(obs_pos, pos)) {
                    return false;
                }
            }
        }
        if !ignore_stealth {
            if let Some(stealth) = self.units[target].hidden_stealth {
                let sense = self.units[observer].t.blindsight;
                if self.passive_perception_against(observer, target) < stealth
                    && !(sense > 0 && self.square_distance(obs_pos, pos) * 5 <= sense)
                {
                    return false;
                }
            }
        }
        let sz = self.effective_token_size(target);
        if sz <= 1 {
            self.sees_lit_square(observer, pos)
        } else {
            crate::engine::UnitCells::new(pos, sz).any(|cell| self.sees_lit_square(observer, cell))
        }
    }

    /// Whether stepping `mover` from `prev` to `cur` may qualify any active Ready
    /// trigger (`movement` or `becomes_visible`) at this exact step — including when
    /// stepping onto `cur` can break the mover's Hidden concealment.
    pub fn step_has_ready_trigger(&self, mover: usize, prev: Pos, cur: Pos) -> bool {
        if self.rule_version < 37 || !self.units[mover].conscious() {
            return false;
        }
        let mover_hidden = self.units[mover].hidden();
        for readier in 0..self.units.len() {
            if readier == mover {
                continue;
            }
            let Some(st) = &self.units[readier].ready_state else { continue };
            if !self.units[readier].conscious()
                || self.units[readier].incapacitated()
                || self.units[readier].reaction <= 0
                || self.effective_reaction_pref(readier) == ReactionPref::Never
            {
                continue;
            }
            if !self.opposing(readier, mover) {
                continue;
            }
            let rp = self.units[readier].pos;
            match st.trigger {
                ReadyTriggerKind::MovementWithinRange { range_ft } => {
                    let prev_ft = (rp.0 - prev.0).abs().max((rp.1 - prev.1).abs()) * 5;
                    let cur_ft = (rp.0 - cur.0).abs().max((rp.1 - cur.1).abs()) * 5;
                    let seen_in_prev = prev_ft <= range_ft && self.can_see_unit_at(readier, mover, prev);
                    let seen_in_cur = cur_ft <= range_ft && self.can_see_unit_at_ex(readier, mover, cur, mover_hidden);
                    if !seen_in_prev && seen_in_cur {
                        return true;
                    }
                }
                ReadyTriggerKind::BecomesVisible => {
                    let seen_prev = self.can_see_unit_at(readier, mover, prev);
                    let seen_cur = self.can_see_unit_at_ex(readier, mover, cur, mover_hidden);
                    if !seen_prev && seen_cur {
                        return true;
                    }
                }
                _ => {}
            }
        }
        false
    }

    pub fn dispatch_ready_triggers(&mut self, event: &str, actor: usize, move_path: Option<&[Pos]>) {
        self.dispatch_ready_triggers_ex(event, actor, move_path, None);
    }

    pub fn dispatch_ready_triggers_ex(
        &mut self,
        event: &str,
        actor: usize,
        move_path: Option<&[Pos]>,
        subject_hint: Option<usize>,
    ) {
        self.dispatch_ready_triggers_full(event, actor, move_path, subject_hint, None);
    }

    pub fn dispatch_ready_triggers_with_prev_sight(
        &mut self,
        event: &str,
        actor: usize,
        move_path: Option<&[Pos]>,
        seen_at_prev: &[bool],
    ) {
        self.dispatch_ready_triggers_full(event, actor, move_path, None, Some(seen_at_prev));
    }

    fn dispatch_ready_triggers_full(
        &mut self,
        event: &str,
        actor: usize,
        move_path: Option<&[Pos]>,
        subject_hint: Option<usize>,
        seen_at_prev: Option<&[bool]>,
    ) {
        if self.rule_version < 37 || self.pending_decision.is_some() {
            return;
        }
        let n = self.units.len();
        for readier in 0..n {
            if readier == actor {
                continue;
            }
            let Some(st) = self.units[readier].ready_state.clone() else { continue };
            if !self.units[readier].conscious() || self.units[readier].incapacitated() || self.units[readier].reaction <= 0 {
                continue;
            }
            // If readied spell lost Concentration, clear it cleanly.
            if st.held_spell_conc {
                let still_conc = self.units[readier].concentration.is_some_and(|cid| {
                    matches!(self.objs.get(cid as usize).map(|o| &o.kind), Some(ObjKind::HeldSpell { .. }))
                });
                if !still_conc {
                    self.clear_ready_action(readier);
                    continue;
                }
            }
            if !self.ready_trigger_matches(readier, &st.trigger, event, actor, move_path, seen_at_prev, subject_hint) {
                continue;
            }

            let resolved_tgt = match &st.prepared {
                ReadyPrepared::Move { .. } => None,
                _ => {
                    let Some(t) = self.resolve_ready_target(readier, &st.prepared, event, actor, subject_hint) else {
                        continue;
                    };
                    Some(t)
                }
            };

            let pref = self.effective_reaction_pref(readier);
            if pref == ReactionPref::Never {
                continue;
            }
            if let Some(rep) = self.take_replayed_reply(readier, "ready_trigger") {
                if rep != "decline" {
                    self.execute_ready_release(readier, actor, resolved_tgt);
                    if self.pending_decision.is_some() {
                        return;
                    }
                }
                continue;
            }
            if self.is_interactive_reactor(readier) && pref == ReactionPref::Ask {
                let tname = self.units[actor].prompt_name().to_string();
                let prep_label = self.ready_prepared_label(readier, &st.prepared);
                let (prompt, opt_label, opt_detail) = if let Some(rt) = resolved_tgt {
                    let rt_name = self.units[rt].prompt_name().to_string();
                    (
                        format!("{} ({tname}). Release {prep_label} at {rt_name} as a Reaction?", st.trigger.label()),
                        format!("Release: {prep_label} -> {rt_name}"),
                        format!("Spend Reaction to target {rt_name} with {prep_label}"),
                    )
                } else {
                    (
                        format!("{} ({tname}). Release {prep_label} as a Reaction?", st.trigger.label()),
                        format!("Release: {prep_label}"),
                        format!("Spend Reaction to execute {prep_label}"),
                    )
                };
                let dec = PendingDecision {
                    window_id: 0,
                    window_key: "ready_trigger".into(),
                    class: DecisionClass::GenuineReaction,
                    actor: readier,
                    active_turn_idx: self.turn_idx,
                    title: "Readied Action Triggered".into(),
                    prompt,
                    trigger_unit: resolved_tgt.or(Some(actor)),
                    options: vec![ReactionOption {
                        id: "release".into(),
                        label: opt_label,
                        detail: opt_detail,
                        blocks_attack: None,
                        kind: "ready_release".into(),
                    }],
                    decline_label: "Ignore Trigger".into(),
                    can_decline: true,
                    kind: PendingWindowKind::ReadyTrigger {
                        readier,
                        trigger_unit: actor,
                        resolved_target: resolved_tgt,
                        trigger_event: event.to_string(),
                    },
                };
                self.open_pending_decision(dec);
                return;
            }
            self.execute_ready_release(readier, actor, resolved_tgt);
            if self.pending_decision.is_some() {
                return;
            }
        }
    }

    pub fn ready_prepared_label(&self, readier: usize, prepared: &ReadyPrepared) -> String {
        match prepared {
            ReadyPrepared::Attack { atk, .. } => self.units.get(readier)
                .and_then(|u| u.t.attacks.get(*atk))
                .map(|a| a.name.to_string())
                .unwrap_or_else(|| "Attack".into()),
            ReadyPrepared::Spell { spell, level, .. } => {
                let name = crate::present_text::spell_display_name(spell.key());
                if *level > 0 { format!("{name} (L{level})") } else { name }
            }
            ReadyPrepared::Move { destination } => format!("Move to [{}, {}]", destination.0, destination.1),
        }
    }

    fn ready_trigger_matches(
        &self,
        readier: usize,
        trigger: &ReadyTriggerKind,
        event: &str,
        actor: usize,
        move_path: Option<&[Pos]>,
        seen_at_prev: Option<&[bool]>,
        subject_hint: Option<usize>,
    ) -> bool {
        match (*trigger, event) {
            (ReadyTriggerKind::MovementWithinRange { range_ft }, "movement") => {
                if !self.opposing(readier, actor) || !self.can_see(readier, actor) {
                    return false;
                }
                let rp = self.units[readier].pos;
                if let Some(path) = move_path {
                    if path.len() >= 2 {
                        let start_ft = (rp.0 - path[0].0).abs().max((rp.1 - path[0].1).abs()) * 5;
                        let seen_prev = seen_at_prev
                            .and_then(|s| s.get(readier).copied())
                            .unwrap_or_else(|| self.can_see_unit_at(readier, actor, path[0]));
                        if start_ft <= range_ft && seen_prev {
                            return false;
                        }
                        return path[1..].iter().any(|&step| {
                            (rp.0 - step.0).abs().max((rp.1 - step.1).abs()) * 5 <= range_ft
                                && self.can_see_unit_at(readier, actor, step)
                        });
                    }
                }
                (self.dist(readier, actor) * 5) <= range_ft
            }
            (ReadyTriggerKind::BecomesVisible, "becomes_visible") => {
                if !self.opposing(readier, actor) || !self.can_see(readier, actor) {
                    return false;
                }
                if let Some(path) = move_path {
                    if path.len() >= 2 {
                        let seen_prev = seen_at_prev
                            .and_then(|s| s.get(readier).copied())
                            .unwrap_or_else(|| self.can_see_unit_at(readier, actor, path[0]));
                        if seen_prev {
                            return false;
                        }
                    }
                }
                true
            }
            (ReadyTriggerKind::AllyAttacks, "ally_attacks") => {
                // SRD 5.2.1 Ready ("a perceivable circumstance") & Natural20 ready_action.py:
                // perceiving either the attacking ally OR the attacked target (e.g. a Fire Bolt
                // striking an adjacent foe while a pillar hides the caster) triggers Ready.
                self.allies(readier, actor)
                    && (self.can_see(readier, actor)
                        || subject_hint.is_some_and(|t| self.can_see(readier, t)))
            }
            (ReadyTriggerKind::GoesDown { allies_only }, "goes_down") => {
                if allies_only { self.allies(readier, actor) } else { self.opposing(readier, actor) }
            }
            _ => false,
        }
    }

    /// Release a readied Attack, Spell, or Move as a Reaction (SRD pp. 186-187).
    pub fn execute_ready_release(&mut self, readier: usize, trigger_actor: usize, resolved_target: Option<usize>) {
        let Some(st) = self.units[readier].ready_state.clone() else { return };
        if !self.units[readier].conscious() || self.units[readier].reaction <= 0 {
            return;
        }
        self.clear_ready_action(readier);
        self.emit_web(crate::web_events::WebEv::ReadyFired {
            actor: readier,
            trigger_unit: resolved_target.unwrap_or(trigger_actor),
            prepared_key: st.prepared.key(),
        });
        match st.prepared {
            ReadyPrepared::Attack { atk, target } => {
                let tgt_opt = resolved_target
                    .or(target)
                    .filter(|&t| t < self.units.len() && self.opposing(readier, t) && !self.units[t].dead() && self.units[t].hp > 0);
                if let Some(tgt) = tgt_opt {
                    if self.attack_available(readier, atk) {
                        let range_max = self.units[readier].t.attacks[atk].range_max;
                        if (self.dist(readier, tgt) * 5) <= range_max && self.can_see(readier, tgt) {
                            self.do_attack(readier, atk, tgt, true);
                            self.note_noise(readier);
                            if self.pending_decision.is_none() {
                                // Flush pooled Concentration saves immediately upon Readied attack damage
                                // (mirrors `execute_oa_attack` / `Battle.commit`, SRD 5.2.1 p. 363).
                                if self.rule_version >= 37 { self.check_incapacitated_concentration_breaks(); }
                                self.flush_pending_concentration();
                                if self.rule_version >= 37 { self.check_wild_shape_incapacitated_reverts(); }
                                self.expire_timed_conditions();
                            }
                            return;
                        }
                    }
                }
                self.units[readier].reaction = (self.units[readier].reaction - 1).max(0);
            }
            ReadyPrepared::Spell { spell, level, target } => {
                self.units[readier].reaction = (self.units[readier].reaction - 1).max(0);
                let healing = Self::is_healing_ready_spell(spell);
                let range_ft = Self::ready_spell_range_ft(spell);
                let tgt_opt = resolved_target.or(target).filter(|&t| {
                    if t >= self.units.len() || self.units[t].dead() || (self.dist(readier, t) * 5) > range_ft {
                        return false;
                    }
                    if healing {
                        self.allies(readier, t)
                    } else {
                        self.opposing(readier, t) && self.units[t].hp > 0 && self.can_see(readier, t)
                    }
                });
                if let Some(tgt) = tgt_opt {
                    // Slot was already paid when Ready was declared -> cast with free=true so no double-spend.
                    let cast = Cast {
                        spell,
                        at_level: level,
                        free: true,
                        targets: vec![tgt],
                        multi: false,
                        point: Some(self.units[tgt].pos),
                        mm: None,
                        heightened_target: None,
                        dt: None,
                        cmd: None, hex_ability: None,
                    };
                    self.do_cast_reaction_free_slot(readier, &cast);
                    self.note_noise(readier);
                    if self.pending_decision.is_none() {
                        if self.rule_version >= 37 { self.check_incapacitated_concentration_breaks(); }
                        self.flush_pending_concentration();
                        if self.rule_version >= 37 { self.check_wild_shape_incapacitated_reverts(); }
                        self.expire_timed_conditions();
                    }
                }
            }
            ReadyPrepared::Move { destination } => {
                self.units[readier].reaction = (self.units[readier].reaction - 1).max(0);
                let start = self.units[readier].pos;
                let max_steps = (self.speed_of(readier) / 5).max(0) as usize;
                if max_steps > 0 && destination != start {
                    let mut path = vec![start];
                    let mut cur = start;
                    while cur != destination && path.len() - 1 < max_steps {
                        let next = (
                            cur.0 + (destination.0 - cur.0).signum(),
                            cur.1 + (destination.1 - cur.1).signum(),
                        );
                        if !self.placeable(readier, next) {
                            break;
                        }
                        path.push(next);
                        cur = next;
                    }
                    if path.len() >= 2 {
                        // Held move provokes OAs normally (nested continuation preserves turn_idx!)
                        self.do_reaction_move(readier, &path);
                    }
                }
            }
        }
    }

    // ------------------------------------------------------------------
    // A8 — Unarmed Strike OA options + Shield human any-hit + Rule 34 Smite hook
    // ------------------------------------------------------------------

    /// Build OA choices for an interactive reactor (melee weapons + Unarmed Strike options).
    pub fn oa_options_for_reactor(&self, reactor: usize, mover: usize) -> Vec<ReactionOption> {
        let mut opts = Vec::new();
        let unit = &self.units[reactor];
        for (atk_i, def) in unit.t.attacks.iter().enumerate() {
            if def.ranged || def.thrown || !self.attack_available(reactor, atk_i) {
                continue;
            }
            if (self.dist(reactor, mover) * 5) <= def.range_max && self.can_see(reactor, mover) {
                let (mut to_hit, mut dmg, _) = self.attack_numbers_ex(reactor, atk_i, false);
                let is_shillelagh = self.rule_version >= 37
                    && self.has_shillelagh(reactor)
                    && def.melee_type
                    && matches!(def.name, "club" | "quarterstaff" | "Club" | "Quarterstaff");
                // Monk Martial Arts (DEX + MA die) on Unarmed Strike / Monk weapons.
                // `attack_numbers_ex` already applies DEX for `Finesse`/`Dex` attacks;
                // only shift from STR to DEX when `def.ability` is `Str`.
                if self.rule_version >= 37 && self.r35_martial_arts_active(reactor)
                    && (def.name == "unarmed_attack" || self.r35_is_monk_attack(reactor, atk_i))
                {
                    if matches!(def.ability, crate::content::AtkAbility::Str) {
                        let dex = crate::content::ability_mod(unit.t.abil[1]);
                        let str_m = unit.str_mod();
                        if dex > str_m {
                            to_hit += dex - str_m;
                            dmg.modifier += dex - str_m;
                        }
                    }
                    let ma = i32::from(unit.t.martial_arts_die);
                    if ma > dmg.sides {
                        dmg.count = 1;
                        dmg.sides = ma;
                    }
                }
                let dmg_desc = if dmg.sides == 0 {
                    // SRD 5.2.1 p. 190: Unarmed Strike deals 1 + STR modifier (no die).
                    let flat = (dmg.count + dmg.modifier).max(0);
                    format!("{flat} bludgeoning")
                } else if is_shillelagh {
                    format!("{}d{}{:+} force", dmg.count, dmg.sides, dmg.modifier)
                } else {
                    format!("{}d{}{:+}", dmg.count, dmg.sides, dmg.modifier)
                };
                opts.push(ReactionOption {
                    id: format!("oa_atk:{atk_i}"),
                    label: format!("{} (Opportunity Attack)", crate::present_text::title_words(def.name)),
                    detail: format!("Melee attack ({to_hit:+}, {dmg_desc})"),
                    blocks_attack: None,
                    kind: "oa_attack".into(),
                });
                // SRD 5.2.1 p. 222 Sacred Weapon: each time you hit with the imbued weapon,
                // you may deal Radiant damage instead of its normal type (including OAs).
                if self.rule_version >= 37
                    && self.r34_default_weapon_handle(reactor, atk_i)
                        .is_some_and(|w| self.r34_sacred_weapon_active(reactor, w))
                {
                    let rad_dmg = if dmg.sides == 0 {
                        let flat = (dmg.count + dmg.modifier).max(0);
                        format!("{flat} radiant")
                    } else {
                        format!("{}d{}{:+} radiant", dmg.count, dmg.sides, dmg.modifier)
                    };
                    opts.push(ReactionOption {
                        id: format!("oa_atk_radiant:{atk_i}"),
                        label: format!("{} · Radiant (Opportunity Attack)", crate::present_text::title_words(def.name)),
                        detail: format!("Melee attack ({to_hit:+}, {rad_dmg})"),
                        blocks_attack: None,
                        kind: "oa_attack".into(),
                    });
                }
            }
        }
        // SRD 5.2.1 pp. 185, 190: Unarmed Strike OA also allows Grapple and Shove (Prone / Push)
        if self.rule_version >= 37 {
            let dc = self.unarmed_save_dc(reactor);
            if self.can_grapple_target(reactor, mover, true) {
                opts.push(ReactionOption {
                    id: "oa_grapple".into(),
                    label: "Grapple (Opportunity Attack)".into(),
                    detail: format!("Unarmed Strike — STR/DEX save DC {dc}"),
                    blocks_attack: None,
                    kind: "oa_grapple".into(),
                });
            }
            if self.can_shove_target(reactor, mover, true) {
                if !self.units[mover].t.immune_prone && !self.units[mover].prone() {
                    opts.push(ReactionOption {
                        id: "oa_shove_prone".into(),
                        label: "Shove: Knock Prone (OA)".into(),
                        detail: format!("Unarmed Strike — STR/DEX save DC {dc}"),
                        blocks_attack: None,
                        kind: "oa_shove_prone".into(),
                    });
                }
                if self.compute_push_5ft(reactor, mover).is_some() {
                    opts.push(ReactionOption {
                        id: "oa_shove_push".into(),
                        label: "Shove: Push 5 ft (OA)".into(),
                        detail: format!("Unarmed Strike — STR/DEX save DC {dc}"),
                        blocks_attack: None,
                        kind: "oa_shove_push".into(),
                    });
                }
            }
        }
        opts
    }

    /// Answer an open `PendingDecision` (used by `WebArena::react`, `BatchEnv`, and unit tests).
    /// Returns `Ok(true)` if the decision was accepted/executed, `Ok(false)` if declined,
    /// or `Err(msg)` if invalid/stale.
    pub fn answer_pending_decision(&mut self, window_id: u64, choice_id: &str) -> Result<bool, String> {
        let Some(dec) = self.pending_decision.clone() else {
            return Err("No pending reaction or decision.".into());
        };
        if dec.window_id != window_id {
            return Err("That reaction prompt is no longer active.".into());
        }
        let is_decline = choice_id == "decline";
        if is_decline && !dec.can_decline {
            return Err("This choice cannot be declined; pick one of the available options.".into());
        }
        if !is_decline && !dec.options.iter().any(|o| o.id == choice_id) {
            return Err(format!("Unknown reaction choice {choice_id:?}."));
        }
        if !self.decision_budget_valid(dec.actor, dec.class) {
            self.pending_decision = None;
            self.pending_checkpoint = None;
            return Err("Reactor is no longer eligible for this decision.".into());
        }
        self.pending_decision = None;

        // Checkpoint-replay resumption: handles Shield, Uncanny Dodge, Cutting Words,
        // OA, Ready, DefenderSaveChoice, and ANY nested chain with 100% identical RNG!
        if let Some(mut cp) = self.pending_checkpoint.take() {
            let reply = crate::reactions::ReactionReply {
                actor_id: self.units[dec.actor].id.clone(),
                window_kind: dec.window_key.clone(),
                choice_id: choice_id.to_string(),
            };
            cp.resolved_replies.push(crate::reactions::ReplayStep::Reply(reply));
            let next_wid = self.next_window_id;
            let mut replayed = (*cp.fight_before).clone();
            replayed.pending_checkpoint = None;
            replayed.next_window_id = next_wid;
            replayed.reaction_replay_queue = std::collections::VecDeque::from(cp.resolved_replies.clone());
            *self = replayed;
            self.execute_action_inner(cp.actor, &cp.act);
            self.drain_replay_pref_edits();
            if self.pending_decision.is_some() {
                self.pending_checkpoint = Some(cp);
            }
            return Ok(!is_decline && choice_id != "fail");
        }

        match dec.kind {
            PendingWindowKind::DefenderSaveChoice { attacker, defender, action_kind, as_reaction, .. } => {
                self.resolve_unarmed_option(attacker, defender, action_kind, as_reaction, Some(choice_id));
                Ok(choice_id != "fail")
            }
            PendingWindowKind::ReadyTrigger { readier, trigger_unit, resolved_target, .. } => {
                if is_decline {
                    // Per `docs/REACTIONS.md`: declining logs nothing and spends no reaction.
                    Ok(false)
                } else {
                    self.execute_ready_release(readier, trigger_unit, resolved_target);
                    Ok(true)
                }
            }
            PendingWindowKind::OpportunityAttack { mover, mut path, step_index, remaining_reactors, cursor } => {
                let reactor = dec.actor;
                let was_prone = self.units[mover].prone();
                let was_turned = self.rule_version >= 37 && self.is_turned(mover);
                if !is_decline {
                    if let Some(rest) = choice_id.strip_prefix("oa_atk_radiant:") {
                        if let Ok(atk) = rest.parse::<usize>() {
                            self.execute_oa_attack_ex(reactor, atk, mover, true);
                        }
                    } else if let Some(rest) = choice_id.strip_prefix("oa_atk:") {
                        if let Ok(atk) = rest.parse::<usize>() {
                            self.execute_oa_attack(reactor, atk, mover);
                        }
                    } else if choice_id == "oa_grapple" {
                        self.do_grapple(reactor, mover, true);
                    } else if choice_id == "oa_shove_prone" {
                        self.do_shove(reactor, mover, false, true);
                    } else if choice_id == "oa_shove_push" {
                        self.do_shove(reactor, mover, true, true);
                    }
                }
                // Revalidate mover before continuing remaining reactors / move!
                let stopped = !self.units[mover].conscious()
                    || (self.units[mover].prone() && (!was_prone || !self.creature_space_rules))
                    || (was_turned && !self.is_turned(mover))
                    || self.units[mover].is_grappled()
                    || (self.pending_decision.is_none() && self.reclamp_move_tail(mover, &mut path, cursor));
                if stopped {
                    self.settle_stopped_mover(mover, &path[..step_index.min(path.len())]);
                    // Mover stays at last legal square; remaining reactors are skipped and never asked!
                    return Ok(!is_decline);
                }
                if self.pending_decision.is_some() {
                    // Inner decision opened (e.g. defender save choice on OA Grapple/Shove)
                    return Ok(!is_decline);
                }
                self.resume_oa_chain(mover, path, step_index, remaining_reactors, cursor);
                Ok(!is_decline)
            }
            PendingWindowKind::Shield { defender, slot_levels, .. } => {
                if is_decline {
                    Ok(false)
                } else {
                    let lv = choice_id
                        .strip_prefix("shield_l")
                        .and_then(|s| s.parse::<usize>().ok())
                        .or_else(|| slot_levels.first().copied())
                        .unwrap_or(1);
                    self.apply_shield_reaction(defender, lv);
                    Ok(true)
                }
            }
            PendingWindowKind::UncannyDodge { defender, .. } => {
                if is_decline {
                    Ok(false)
                } else {
                    self.units[defender].reaction = (self.units[defender].reaction - 1).max(0);
                    Ok(true)
                }
            }
            PendingWindowKind::CuttingWords { .. } | PendingWindowKind::ClassFeature { .. } => {
                Ok(!is_decline)
            }
            PendingWindowKind::PostHitSmiteOffer { continuation } => {
                // Rule 34 Paladin hook: store continuation settlement cleanly.
                let _ = continuation;
                Ok(!is_decline)
            }
            PendingWindowKind::HellishRebuke { attacker } => {
                // Damage outside an action (start of a turn): the Rebuke resolves here.
                let level = choice_id.strip_prefix("rebuke_l").and_then(|l| l.parse::<usize>().ok());
                if let Some(level) = level.filter(|&l| !self.units[attacker].dead() && self.units[dec.actor].slots[l] > 0) {
                    self.r36_cast_hellish_rebuke(dec.actor, attacker, level);
                }
                Ok(!is_decline)
            }
            PendingWindowKind::SpellFeature => Ok(!is_decline),
        }
    }

    /// Rule 34 Paladin continuation readiness contract constructor.
    pub fn build_attack_continuation(
        &self,
        attacker: usize,
        final_target: usize,
        weapon_idx: usize,
        attack_roll: i32,
        is_crit: bool,
        rolled_weapon_damage: i32,
        defender_reactions_done: bool,
    ) -> AttackContinuation {
        AttackContinuation {
            original_turn_idx: self.turn_idx,
            attacker,
            final_target,
            weapon_idx,
            attack_roll,
            is_crit,
            rolled_weapon_damage,
            defender_reactions_done,
        }
    }

    // ------------------------------------------------------------------
    // Rule 33 Candidate Builders (AI parity per A7 + Human/Web v36 full set)
    // ------------------------------------------------------------------

    /// Default native AI candidates for Rule 33 (matching `GenericController.VALID_AI_MOVE_TYPES`:
    /// includes `grapple`, `shove` knock-prone, `help`, `hide`; omits `push` and `ready` per A7).
    pub fn push_rule33_ai_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 || !self.units[u].conscious() || self.units[u].incapacitated() {
            return;
        }
        // Grapple & Shove (Knock Prone) on adjacent enemies
        for t in 0..self.units.len() {
            if t == u || self.units[t].dead() || !self.opposing(u, t) {
                continue;
            }
            if self.can_grapple_target(u, t, false) && !self.units[t].is_grappled() {
                out.push(Act::Grapple { target: t, reaction: false });
            }
            if self.can_shove_target(u, t, false) && !self.units[t].prone() {
                out.push(Act::Shove { target: t, push: false, reaction: false });
            }
        }
        // Help (Assist Attack on enemy within 5 ft; Wake sleeping ally within 5 ft)
        if self.units[u].action > 0 {
            for t in 0..self.units.len() {
                if t == u || self.units[t].dead() || (self.dist(u, t) * 5) > 5 || !self.can_see(u, t) {
                    continue;
                }
                if self.opposing(u, t) {
                    out.push(Act::Help { target: t, skill: None });
                } else if self.units[t].has(St::Unconscious) && self.units[t].hp > 0 {
                    out.push(Act::Help { target: t, skill: None });
                }
            }
            // Hide Action (only when 2024 can_hide_2024 holds)
            if self.can_hide_2024(u) {
                out.push(Act::Hide);
            }
        }
    }

    /// Human / Web v36 + External RL candidates for ALL 5 standard actions
    /// (Grapple, Shove Prone & Push 5 ft, Help Attack & Ability Check/Wake, Hide Action, Ready).
    pub fn push_rule33_human_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 || !self.units[u].conscious() || self.units[u].incapacitated() {
            return;
        }
        for t in 0..self.units.len() {
            if t == u || self.units[t].dead() || !self.opposing(u, t) {
                continue;
            }
            if self.can_grapple_target(u, t, false) {
                out.push(Act::Grapple { target: t, reaction: false });
            }
            if self.can_shove_target(u, t, false) {
                if !self.units[t].t.immune_prone && !self.units[t].prone() {
                    out.push(Act::Shove { target: t, push: false, reaction: false });
                }
                if self.compute_push_5ft(u, t).is_some() {
                    out.push(Act::Shove { target: t, push: true, reaction: false });
                }
            }
        }
        if self.units[u].action > 0 {
            let prof_skills = self.helper_proficient_skills(u);
            for t in 0..self.units.len() {
                if t == u || self.units[t].dead() || (self.dist(u, t) * 5) > 5 || !self.can_see(u, t) {
                    continue;
                }
                if self.opposing(u, t) {
                    out.push(Act::Help { target: t, skill: None });
                } else if self.units[t].has(St::Unconscious) && self.units[t].hp > 0 {
                    out.push(Act::Help { target: t, skill: None });
                } else {
                    for &sk in &prof_skills {
                        out.push(Act::Help { target: t, skill: Some(sk) });
                    }
                }
            }
            if self.can_hide_2024(u) {
                out.push(Act::Hide);
            }
            // Structured Ready declarations (SRD 5.2.1 pp. 186-187; Draft 4 §4.5):
            // requires Action + Reaction > 0 + no active Ready.
            if self.units[u].reaction > 0 && self.units[u].ready_state.is_none() {
                // 1. All eligible equipped weapons across all 4 signed-off trigger families
                for (atk_i, def) in self.units[u].t.attacks.iter().enumerate() {
                    if !self.attack_available(u, atk_i) || def.no_damage || def.save_attack.is_some() {
                        continue;
                    }
                    let r_ft = if def.ranged { def.range_max.min(30).max(5) } else { def.range_max.max(5) };
                    let triggers = [
                        ReadyTriggerKind::MovementWithinRange { range_ft: r_ft },
                        ReadyTriggerKind::BecomesVisible,
                        ReadyTriggerKind::AllyAttacks,
                        ReadyTriggerKind::GoesDown { allies_only: false },
                        ReadyTriggerKind::GoesDown { allies_only: true },
                    ];
                    for trig in triggers {
                        out.push(Act::Ready {
                            trigger: trig,
                            prepared: ReadyPrepared::Attack { atk: atk_i, target: None },
                        });
                    }
                }
                // 2. Eligible 1-action spells & cantrips (single-target attack/save/healing)
                if let Some(caster) = self.units[u].t.caster.as_ref() {
                    use crate::content::SpellId::*;
                    let mut seen_spells = Vec::new();
                    for &sp in &caster.spells {
                        if seen_spells.contains(&sp) || (sp.has_verbal() && self.r37_in_silence(u)) { continue; }
                        let min_lv = sp.level();
                        if min_lv > 0 && self.spent_slot_this_turn(u) { continue; }
                        let cast_lv = if min_lv == 0 {
                            0
                        } else if let Some(lv) = self.next_slot(u, min_lv) {
                            lv
                        } else {
                            continue;
                        };
                        let offensive = matches!(
                            sp,
                            Firebolt | RayOfFrost | SacredFlame | GuidingBolt | MagicMissile
                                | SorcerousBurst | ChromaticOrb | ProduceFlame | StarryWisp
                                | PoisonSpray | ViciousMockery | ShockingGrasp | IceKnife | EldritchBlast
                        );
                        let healing = matches!(sp, CureWounds);
                        if !offensive && !healing {
                            continue;
                        }
                        seen_spells.push(sp);
                        if offensive {
                            let r_ft = if matches!(sp, ShockingGrasp) { 5 } else { 30 };
                            for trig in [
                                ReadyTriggerKind::MovementWithinRange { range_ft: r_ft },
                                ReadyTriggerKind::BecomesVisible,
                                ReadyTriggerKind::AllyAttacks,
                                ReadyTriggerKind::GoesDown { allies_only: false },
                            ] {
                                out.push(Act::Ready {
                                    trigger: trig,
                                    prepared: ReadyPrepared::Spell { spell: sp, level: cast_lv, target: None },
                                });
                            }
                        } else if healing {
                            out.push(Act::Ready {
                                trigger: ReadyTriggerKind::GoesDown { allies_only: true },
                                prepared: ReadyPrepared::Spell { spell: sp, level: cast_lv, target: None },
                            });
                        }
                    }
                }
                // 3. Held Move (up to Speed on release; deterministic destination step)
                if self.speed_of(u) >= 5 {
                    let origin = self.units[u].pos;
                    let nearest_enemy = (0..self.units.len())
                        .filter(|&o| o != u && !self.units[o].dead() && self.opposing(u, o))
                        .min_by_key(|&o| self.dist(u, o));
                    let mut best_dest: Option<Pos> = None;
                    let mut best_score = i32::MIN;
                    for dy in -1..=1 {
                        for dx in -1..=1 {
                            if dx == 0 && dy == 0 { continue; }
                            let p = (origin.0 + dx, origin.1 + dy);
                            if !self.placeable(u, p) { continue; }
                            let sc = if let Some(e) = nearest_enemy {
                                let ep = self.units[e].pos;
                                (p.0 - ep.0).abs().max((p.1 - ep.1).abs())
                            } else {
                                0
                            };
                            if sc > best_score {
                                best_score = sc;
                                best_dest = Some(p);
                            }
                        }
                    }
                    if let Some(dest) = best_dest {
                        out.push(Act::Ready {
                            trigger: ReadyTriggerKind::MovementWithinRange { range_ft: 5 },
                            prepared: ReadyPrepared::Move { destination: dest },
                        });
                    }
                }
            }
        }
    }

    /// AI scoring for Rule 33 standard actions (matching `GenericController`).
    pub fn score_rule33_action(&self, u: usize, act: &Act) -> Option<f64> {
        match act {
            Act::Grapple { target, .. } => {
                let mut s = 0.8;
                if self.units[*target].is_grappled() {
                    s -= 0.4;
                }
                if self.enemy_in_melee_range(u) {
                    s += 0.35;
                }
                Some(s)
            }
            Act::Shove { target, push, .. } => {
                let mut s = 0.8;
                if *push {
                    s += 0.25;
                } else if self.units[*target].prone() {
                    s -= 0.5;
                } else if self.enemy_in_melee_range(u) {
                    s += 0.35;
                }
                Some(s)
            }
            Act::Help { target, .. } => {
                if self.opposing(u, *target) {
                    if self.units[*target].help_distract.contains(&u) {
                        Some(-0.5)
                    } else {
                        Some(0.6)
                    }
                } else if self.units[*target].has(St::Unconscious) && self.units[*target].hp > 0 {
                    Some(2.0)
                } else {
                    Some(0.2)
                }
            }
            Act::Hide => {
                if self.can_hide_2024(u) { Some(0.6) } else { Some(-1.0) }
            }
            Act::Ready { .. } => Some(-1.0), // Ready omitted from default native AI menu (A7)
            _ => None,
        }
    }

    // ------------------------------------------------------------------
    // 5-word Command (SRD 5.2.1 p. 117, matching Joseph master 8296f66a)
    // ------------------------------------------------------------------

    /// Enforce an active 5-word Command directive on `u`'s turn at `rule_version >= 33`.
    pub fn apply_command_word_effect(&mut self, u: usize, word: CommandWord, caster: usize) {
        match word {
            CommandWord::Grovel => {
                self.units[u].add_status(St::Prone);
                self.units[u].action = 0;
                self.units[u].bonus = 0;
                self.units[u].movement = 0;
            }
            CommandWord::Halt => {
                self.units[u].action = 0;
                self.units[u].bonus = 0;
                self.units[u].movement = 0;
            }
            CommandWord::Drop => {
                // Target drops held item and ends its turn (SRD 5.2.1 p. 117)
                self.units[u].action = 0;
                self.units[u].bonus = 0;
                self.units[u].movement = 0;
            }
            CommandWord::Approach => {
                // Move toward caster by shortest direct route, then end turn
                let target_pos = self.units[caster].pos;
                let max_steps = (self.speed_of(u) / 5).max(0) as usize;
                let mut path = vec![self.units[u].pos];
                let mut cur = self.units[u].pos;
                while path.len() - 1 < max_steps {
                    let d = (cur.0 - target_pos.0).abs().max((cur.1 - target_pos.1).abs());
                    if d <= 1 {
                        break;
                    }
                    let next = (
                        cur.0 + (target_pos.0 - cur.0).signum(),
                        cur.1 + (target_pos.1 - cur.1).signum(),
                    );
                    if !self.placeable(u, next) {
                        break;
                    }
                    path.push(next);
                    cur = next;
                }
                if path.len() >= 2 {
                    self.move_to(u, *path.last().unwrap());
                }
                self.units[u].action = 0;
                self.units[u].bonus = 0;
                self.units[u].movement = 0;
            }
            CommandWord::Flee => {
                // Move away from caster using fastest available route, then end turn
                let caster_pos = self.units[caster].pos;
                let max_steps = (self.speed_of(u) / 5).max(0) as usize;
                let mut cur = self.units[u].pos;
                for _ in 0..max_steps {
                    let next = (
                        cur.0 + (cur.0 - caster_pos.0).signum(),
                        cur.1 + (cur.1 - caster_pos.1).signum(),
                    );
                    if next == cur || !self.placeable(u, next) {
                        break;
                    }
                    cur = next;
                }
                if cur != self.units[u].pos {
                    self.move_to(u, cur);
                }
                self.units[u].action = 0;
                self.units[u].bonus = 0;
                self.units[u].movement = 0;
            }
        }
    }

    /// SRD 5.2.1 p. 183: skills actually rolled in combat in which `helper` has proficiency.
    pub fn helper_proficient_skills(&self, helper: usize) -> Vec<&'static str> {
        let u = &self.units[helper];
        let pb = u.t.prof_bonus.max(2);
        let ab_mod = |a: Ability| (u.t.abil[a.idx()] - 10).div_euclid(2);
        let mut out = Vec::new();
        // skills = [medicine, athletics, acrobatics]
        if u.t.skills[1] >= ab_mod(Ability::Str) + pb {
            out.push("athletics");
        }
        if u.t.skills[2] >= ab_mod(Ability::Dex) + pb {
            out.push("acrobatics");
        }
        let eff_stealth = u.t.nimble_escape.or(u.t.shadow_stealth).unwrap_or(u.t.stealth_mod);
        if eff_stealth >= ab_mod(Ability::Dex) + pb {
            out.push("stealth");
        }
        if u.t.skills[0] >= ab_mod(Ability::Wis) + pb {
            out.push("medicine");
        }
        out
    }

    /// SRD 5.2.1 p. 116 / Natural20 `GenericController._command_action` + `_command_move`:
    /// enforce Command (Flee / Approach / Grovel / Halt / Drop) on AI turns.
    pub fn command_directive_action(&self, u: usize, word: CommandWord, caster: usize, cands: &[Act]) -> Option<Act> {
        match word {
            CommandWord::Grovel | CommandWord::Halt | CommandWord::Drop => None,
            CommandWord::Flee => {
                // Fastest available means away from caster: Dash first, then max-distance Move, NEVER attack.
                if self.units[u].action > 0 {
                    if cands.iter().any(|a| matches!(a, Act::Dash)) {
                        return Some(Act::Dash);
                    }
                    // Even if Dash wasn't in move candidates, Dash is legal when action > 0
                    return Some(Act::Dash);
                }
                if caster >= self.units.len() {
                    return None;
                }
                let cpos = self.units[caster].pos;
                let mut best_d = self.dist(u, caster);
                let mut best: Option<Act> = None;
                for a in cands {
                    if let Act::Move(path) = a {
                        if path.len() >= 2 {
                            if let Some(&end) = path.last() {
                                let d = (end.0 - cpos.0).abs().max((end.1 - cpos.1).abs());
                                if d > best_d {
                                    best_d = d;
                                    best = Some(a.clone());
                                }
                            }
                        }
                    }
                }
                best
            }
            CommandWord::Approach => {
                if caster >= self.units.len() || self.dist(u, caster) <= 1 {
                    return None;
                }
                let route = self.command_approach_route(u, caster);
                let steps = |p: Pos| route[self.grid.index(p.0, p.1)];
                let mut best_d = steps(self.units[u].pos);
                let mut best: Option<Act> = None;
                for a in cands {
                    if let Act::Move(path) = a {
                        if let Some(&end) = path.last().filter(|&&p| steps(p) < best_d) {
                            best_d = steps(end);
                            best = Some(a.clone());
                        }
                    }
                }
                best
            }
        }
    }

    /// Command (Approach), "the shortest and most direct route" (SRD 5.2.1 p. 116): steps
    /// from each square to the nearest free one within 5 feet of the caster, around walls
    /// and creatures; to the caster itself when all of those are taken or cut off.
    fn command_approach_route(&self, u: usize, caster: usize) -> Vec<u16> {
        let occupied = self.pursuit_occupied(u);
        let goals: Vec<Pos> = (0..self.grid.cells()).map(|i| self.grid.pos_of(i))
            .filter(|&p| self.dist_at(u, p, caster) == 1 && self.placeable(u, p)
                && self.token_at(p).map_or(true, |o| o == u))
            .collect();
        let route = self.pursuit_distances(u, &goals, &occupied);
        let here = self.units[u].pos;
        if route[self.grid.index(here.0, here.1)] < u16::MAX {
            return route;
        }
        self.pursuit_distances(u, &[self.units[caster].pos], &occupied)
    }

    /// Filter human / manual-monster candidates when under Command (Flee / Approach / etc.)
    /// so ordinary weapon attacks and spells are NOT offered while obeying Command (SRD p. 116).
    pub fn filter_command_human_candidates(&self, u: usize, acts: &mut Vec<Act>) {
        if self.rule_version < 37 {
            return;
        }
        let Some((word, caster)) = self.units[u].command_word else { return };
        match word {
            CommandWord::Grovel | CommandWord::Halt | CommandWord::Drop => {
                acts.clear();
            }
            CommandWord::Flee => {
                let cpos = self.units[caster].pos;
                let cur_d = self.dist(u, caster);
                let has_action = self.units[u].action > 0;
                acts.retain(|a| match a {
                    Act::Dash => has_action,
                    Act::Move(path) => path.last().is_some_and(|&end| {
                        (end.0 - cpos.0).abs().max((end.1 - cpos.1).abs()) > cur_d
                    }),
                    _ => false,
                });
            }
            CommandWord::Approach => {
                if self.dist(u, caster) <= 1 {
                    acts.clear();
                    return;
                }
                let route = self.command_approach_route(u, caster);
                let steps = |p: Pos| route[self.grid.index(p.0, p.1)];
                let here = steps(self.units[u].pos);
                acts.retain(|a| matches!(a, Act::Move(path) if path.last().is_some_and(|&p| steps(p) < here)));
            }
        }
    }

    /// SRD 5.2.1 p. 116: a manually controlled creature under Command (Flee or Approach)
    /// cannot skip its turn in place while legal Dash or movement progress remains.
    pub fn command_blocks_end_turn(&self, u: usize) -> Option<&'static str> {
        if self.rule_version < 37 || u >= self.units.len() || !self.units[u].conscious() {
            return None;
        }
        let Some((word, caster)) = self.units[u].command_word else { return None };
        let cpos = self.units[caster].pos;
        let cur_d = self.dist(u, caster);
        match word {
            CommandWord::Flee => {
                if self.units[u].action > 0 {
                    return Some("You must obey Command (Flee): use Dash or move away before ending the turn.");
                }
                let paths = crate::batch::movement_paths(self, u, 0, false, None);
                if paths.iter().any(|p| p.last().is_some_and(|&end| (end.0 - cpos.0).abs().max((end.1 - cpos.1).abs()) > cur_d)) {
                    return Some("You must obey Command (Flee): use Dash or move away before ending the turn.");
                }
                None
            }
            CommandWord::Approach => {
                if cur_d <= 1 {
                    return None;
                }
                let paths = crate::batch::movement_paths(self, u, 0, false, None);
                let route = self.command_approach_route(u, caster);
                let steps = |p: Pos| route[self.grid.index(p.0, p.1)];
                let here = steps(self.units[u].pos);
                if paths.iter().any(|p| p.last().is_some_and(|&end| steps(end) < here)) {
                    return Some("You must obey Command (Approach): move toward the caster before ending the turn.");
                }
                None
            }
            CommandWord::Grovel | CommandWord::Halt | CommandWord::Drop => None,
        }
    }
}

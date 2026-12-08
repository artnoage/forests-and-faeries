//! Rule 36 Warlock mechanics — Fiend Patron, levels 1–5 (SRD 5.2.1, pp. 70–76, 127, 129, 140).
//!
//! Strictly gated on `self.rule_version >= 36` so Rules 1..35 stay byte-identical.

use crate::content::{ability_mod, Ability, Dmg, SpellId};
use crate::effects::{HookEv, ObjKind};
use crate::engine::{Act, Fight, HitState, WeaponKind};
use crate::reactions::{DecisionClass, PendingDecision, PendingWindowKind, ReactionOption, ReactionPref};
use crate::spells::Cast;
use crate::web_events::WebEv;

enum BeamTarget {
    At(usize),
    Lost,
    Pending,
}

/// Per-unit mutable Warlock combat state (lazily allocated only when needed).
#[derive(Clone, Debug, Default)]
pub struct WarlockState {
    pub hex_target: Option<usize>,
    pub hex_ability: Option<Ability>,
    /// `(round, active_turn_unit)` when `hex_target` dropped to 0 HP.
    /// Transferring Hex via Bonus Action requires a LATER turn (SRD p. 140).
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
            let msg = format!("is now cursed by {{src}}'s Hex (Disadvantage on {} checks)", hex_ability_key(ab).to_uppercase());
            self.emit_web(WebEv::StatusEffectApplied {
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

    /// Called right after `dropped` transitions from `hp_before > 0` to `hp <= 0` (`!already_down`).
    /// 1) Notes Hex target drop turn for later-turn Bonus Action transfer.
    /// 2) Triggers Fiend Patron — Dark One's Blessing (SRD 5.2.1 p. 76).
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
                    let msg = format!("gains {grant} Temporary HP from Dark One's Blessing");
                    self.emit_web(WebEv::StatusEffectApplied {
                        src: w,
                        tgt: w,
                        message: msg,
                    });
                }
            }
        }
    }

    /// Cast Eldritch Blast (SRD 5.2.1 p. 127): 1-4 ranged spell attacks (1d10 Force). Each beam is
    /// rolled, applied and (Repelling Blast, p. 74) pushed before the next one, as for Scorching Ray.
    pub(crate) fn r36_cast_eldritch_blast(&mut self, u: usize, c: &Cast) {
        let bonus = if self.units[u].t.agonizing_blast {
            ability_mod(self.units[u].t.abil[Ability::Cha.idx()])
        } else {
            0
        };
        let wk = WeaponKind::spell_ranged(120);
        for beam in 0..self.r36_eldritch_blast_beams(u) {
            if !self.units[u].conscious() {
                break;
            }
            let Some(&planned) = c.targets.get(beam).or(c.targets.last()) else { break };
            let target = match self.r36_beam_target(u, planned, beam) {
                BeamTarget::At(t) => t,
                BeamTarget::Lost => break,
                BeamTarget::Pending => return,
            };
            let (hit, nat20, dismisses, t, atk_fmt) = self.evaluate_spell_attack(u, target, SpellId::EldritchBlast, wk);
            if self.pending_decision.is_some() {
                return;
            }
            for (du, eid) in dismisses {
                self.dismiss_effect(du, eid);
            }
            if !hit {
                self.emit_web(WebEv::AttackOutcome {
                    src: u,
                    tgt: Some(t),
                    src_pos: self.units[u].pos,
                    tgt_pos: self.units[t].pos,
                    attack_name: "eldritch_blast",
                    spell_style: Some("eldritch_blast"),
                    ranged_weapon: false,
                    hit: false,
                    crit: false,
                    reaction: false,
                    save: None,
                    save_info: None,
                    dt: None,
                    raw_damage: 0,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    rage_bonus: 0,
                    atk_roll_fmt: atk_fmt,
                    dmg_roll_fmt: None,
                });
                continue;
            }
            let crit = nat20
                || (self.feet(u, t) <= 5
                    && (self.units[t].has(crate::engine::St::Paralyzed) || self.units[t].unconscious()));
            let rolls = self.roll_dice(u, "spells.generic_damage", if crit { 2 } else { 1 }, 10);
            let damage = rolls.iter().sum::<i32>() + bonus;
            let dmg_fmt = self.web_events.is_some()
                .then(|| crate::web_events::fmt_dice_roll(10, &rolls, bonus, false, damage));
            self.spell_damage_with_web(
                u, t, damage, false, true, Dmg::Force, crit, true, None, None,
                "eldritch_blast", "eldritch_blast", atk_fmt, dmg_fmt, &mut HitState::default(),
            );
            if self.pending_decision.is_some() {
                return;
            }
            if self.units[u].t.repelling_blast && !self.r36_repelling_blast(u, t) {
                return;
            }
        }
    }

    /// The target of beam number `beam`: the planned one, or a new one when it already fell.
    fn r36_beam_target(&mut self, u: usize, planned: usize, beam: usize) -> BeamTarget {
        if beam == 0 || !self.units[planned].dead() {
            return BeamTarget::At(planned);
        }
        let key = "eldritch_beam";
        let choices: Vec<usize> = (0..self.units.len())
            .filter(|&t| !self.units[t].dead() && self.opposing(u, t) && self.feet(u, t) <= 120 && self.can_see(u, t))
            .collect();
        let new_target = if let Some(reply) = self.take_replayed_reply(u, key) {
            choices.iter().copied().find(|&t| reply == format!("beam:{}", self.units[t].id))
        } else if self.is_interactive_reactor(u) && choices.len() > 1 {
            let options = choices.iter().map(|&t| ReactionOption {
                id: format!("beam:{}", self.units[t].id),
                label: format!("Aim at {}", self.units[t].prompt_name()),
                detail: format!("{} ft away", self.feet(u, t)),
                blocks_attack: None,
                kind: "eldritch_blast".into(),
            }).collect();
            let prompt = format!("{} already fell. Choose a target for beam {}.", self.units[planned].prompt_name(), beam + 1);
            self.r36_feature_window(u, None, key, "Eldritch Blast", prompt, options, "Lose the beam");
            return BeamTarget::Pending;
        } else {
            self.scorching_ray_retarget(u, planned)
        };
        match new_target {
            Some(t) => {
                let message = format!("is targeted by a redirected Eldritch Blast beam from {{src}} ({} already fell)",
                    self.units[planned].prompt_name());
                self.emit_web(WebEv::StatusEffectApplied { src: u, tgt: t, message });
                BeamTarget::At(t)
            }
            None => BeamTarget::Lost,
        }
    }

    /// Repelling Blast (SRD 5.2.1 p. 74): "you can push the creature up to 10 feet straight away
    /// from you". A player chooses the distance; the AI always pushes 10 ft. False while asking.
    fn r36_repelling_blast(&mut self, u: usize, t: usize) -> bool {
        if self.units[t].dead() || self.units[t].t.size_rank > 3 {
            return true;
        }
        let key = "repelling_blast";
        let squares = if let Some(reply) = self.take_replayed_reply(u, key) {
            match reply.as_str() { "push_10" => 2, "push_5" => 1, _ => 0 }
        } else if self.is_interactive_reactor(u) {
            let options = [10, 5].into_iter().map(|feet| ReactionOption {
                id: format!("push_{feet}"),
                label: format!("Push {feet} ft"),
                detail: "Straight away from you".into(),
                blocks_attack: None,
                kind: key.into(),
            }).collect();
            let prompt = format!("Your beam hit {}. Push it away from you?", self.units[t].prompt_name());
            self.r36_feature_window(u, Some(t), key, "Repelling Blast", prompt, options, "Don't push");
            return false;
        } else {
            2
        };
        if squares > 0 {
            let from = self.units[t].pos;
            self.r35_push_away(u, t, squares);
            let moved = self.square_distance(from, self.units[t].pos) * 5;
            let message = if moved > 0 {
                format!("is pushed {moved} ft by {{src}}'s Repelling Blast")
            } else {
                "can't be pushed by {src}'s Repelling Blast: the way is blocked".to_string()
            };
            self.emit_web(WebEv::StatusEffectApplied { src: u, tgt: t, message });
        }
        self.pending_decision.is_none()
    }

    /// Ask a player for a free choice inside their own spell or attack.
    #[allow(clippy::too_many_arguments)]
    fn r36_feature_window(&mut self, u: usize, about: Option<usize>, key: &str, title: &str, prompt: String,
                          options: Vec<ReactionOption>, decline: &str) {
        let mut options = options;
        let mut no = ReactionOption::decline(decline);
        no.detail = String::new();
        options.push(no);
        self.open_pending_decision(PendingDecision {
            window_id: 0,
            window_key: key.into(),
            class: DecisionClass::PostHitFeature,
            actor: u,
            active_turn_idx: self.turn_idx,
            title: title.into(),
            prompt,
            trigger_unit: about,
            options,
            decline_label: decline.into(),
            can_decline: true,
            kind: PendingWindowKind::SpellFeature,
        });
    }

    /// A new Concentration spell ends the old one as soon as it is cast (SRD 5.2.1 p. 179).
    pub(crate) fn r36_replace_concentration(&mut self, u: usize) {
        if let Some(prior) = self.units[u].concentration {
            let old = &self.objs[prior as usize];
            let event = WebEv::ConcentrationReplaced { caster: u, prior: old.spell, label: old.conc_label() };
            self.dismiss_effect(u, prior);
            self.emit_web(event);
        }
    }

    /// Cast Hex (SRD 5.2.1 p. 140): Bonus Action, 90 ft, Concentration, +1d6 Necrotic on attack hits
    /// + Disadvantage on ability checks with chosen ability.
    pub(crate) fn r36_cast_hex(&mut self, u: usize, c: &Cast) {
        let Some(&target) = c.targets.first() else { return };
        let ab = c.hex_ability.unwrap_or(Ability::Str);
        self.r36_replace_concentration(u);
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
            let msg = format!("is cursed by {{src}}'s Hex (Disadvantage on {} checks)", hex_ability_key(ab).to_uppercase());
            self.emit_web(WebEv::StatusEffectApplied {
                src: u,
                tgt: target,
                message: msg,
            });
        }
    }

    /// Cast False Life (SRD 5.2.1 p. 129): Action, Self, 2d4+4 (+5/slot above 1st) Temp HP.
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
            let msg = format!("gains {amount} Temporary HP from False Life");
            self.emit_web(WebEv::StatusEffectApplied {
                src: u,
                tgt: u,
                message: msg,
            });
        }
    }

    /// Hellish Rebuke (SRD 5.2.1 p. 140): a Reaction taken "in response to taking damage from a
    /// creature that you can see within 60 feet". It follows the damage, so a Warlock dropped to
    /// 0 HP can't cast it, and damage that Temporary HP absorb counts (p. 18).
    pub(crate) fn r36_try_hellish_rebuke(&mut self, defender: usize, attacker: usize) {
        if self.rule_version < 37 || defender == attacker || self.units[attacker].dead() {
            return;
        }
        let unit = &self.units[defender];
        if !unit.t.caster.as_ref().is_some_and(|cs| cs.reaction_spells.contains(&SpellId::HellishRebuke)) {
            return;
        }
        if !self.decision_budget_valid(defender, DecisionClass::GenuineReaction)
            || !unit.has_reaction()
            || self.is_raging(defender)
            || self.r37_in_silence(defender)
            || self.spent_slot_this_turn(defender)
            || self.feet(defender, attacker) > 60
            || !self.can_see(defender, attacker)
            || self.is_charmed_by(defender, attacker)
        {
            return;
        }
        let levels: Vec<usize> = (1..unit.slots.len()).filter(|&l| unit.slots[l] > 0).collect();
        let Some(&lowest) = levels.first() else { return };
        let key = "hellish_rebuke";
        let pref = self.effective_reaction_pref(defender);
        if pref == ReactionPref::Never {
            return;
        }
        let level = if let Some(reply) = self.take_replayed_reply(defender, key) {
            match reply.strip_prefix("rebuke_l").and_then(|l| l.parse().ok()).filter(|l| levels.contains(l)) {
                Some(level) => level,
                None => return,
            }
        } else if self.is_interactive_reactor(defender) && pref == ReactionPref::Ask {
            let options = levels.iter().map(|&l| ReactionOption {
                id: format!("rebuke_l{l}"),
                label: format!("Cast Hellish Rebuke (Level {l} slot)"),
                detail: format!("{}d10 Fire damage, half on a successful Dexterity save", l + 1),
                blocks_attack: None,
                kind: key.into(),
            }).collect();
            let prompt = format!("{} damaged you. Cast Hellish Rebuke?", self.units[attacker].prompt_name());
            self.open_pending_decision(PendingDecision {
                window_id: 0,
                window_key: key.into(),
                class: DecisionClass::GenuineReaction,
                actor: defender,
                active_turn_idx: self.turn_idx,
                title: "Hellish Rebuke".into(),
                prompt,
                trigger_unit: Some(attacker),
                options,
                decline_label: "Decline".into(),
                can_decline: true,
                kind: PendingWindowKind::HellishRebuke { attacker },
            });
            return;
        } else {
            // "Always" and the AI never burn an ally.
            if !self.opposing(defender, attacker) {
                return;
            }
            let act = Act::Spell(Box::new(Cast {
                spell: SpellId::HellishRebuke,
                at_level: lowest as i32,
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
            if self.select_reaction(defender, vec![act]).is_none() {
                return;
            }
            lowest
        };
        self.r36_cast_hellish_rebuke(defender, attacker, level);
    }

    pub(crate) fn r36_cast_hellish_rebuke(&mut self, defender: usize, attacker: usize, level: usize) {
        let unit = &mut self.units[defender];
        unit.reaction = 0;
        unit.slots[level] -= 1;
        unit.last_slot_turn = Some((self.round, self.turn_idx));
        self.resolve_trigger(defender, HookEv::SpellCast);

        let dc = self.spell_dc_for(defender, SpellId::HellishRebuke);
        let auto_fail = self.auto_fails_save(attacker, Ability::Dex);
        let (save_total, save_fmt) = self.save_with_dc(attacker, Ability::Dex, dc, false, 0, true, false, false);
        let saved = !auto_fail && save_total >= dc;
        let rolls = self.roll_dice(defender, "spells.generic_damage", level as i32 + 1, 10);
        let full: i32 = rolls.iter().sum();
        let damage = if saved { full / 2 } else { full };
        let event_at = self.web_events.as_ref().map(Vec::len);
        self.emit_web(WebEv::AttackOutcome {
            src: defender,
            tgt: Some(attacker),
            src_pos: self.units[defender].pos,
            tgt_pos: self.units[attacker].pos,
            attack_name: "hellish_rebuke",
            spell_style: Some("hellish_rebuke"),
            ranged_weapon: false,
            hit: true,
            crit: false,
            reaction: true,
            save: Some(crate::web_events::SaveOutcome::from_check(saved, !auto_fail)),
            save_info: Some(crate::web_events::fmt_save_info(Ability::Dex, (!auto_fail).then_some(save_fmt.as_str()), dc)),
            dt: Some(Dmg::Fire),
            raw_damage: damage,
            applied_damage: 0,
            resisted: self.damage_resisted(attacker, Dmg::Fire),
            immune: self.damage_immune(attacker, Dmg::Fire),
            vulnerable: self.damage_vulnerable(attacker, Dmg::Fire),
            rage_bonus: 0,
            atk_roll_fmt: None,
            dmg_roll_fmt: Some(crate::web_events::fmt_dice_roll(10, &rolls, 0, saved, damage)),
        });
        let applied = self.take_damage(attacker, damage, Dmg::Fire, false, None, Some(defender));
        self.set_web_applied(event_at, applied);
    }

    /// Fill in the damage of the `AttackOutcome` emitted at `index` before it was applied, so
    /// that the log names the hit before the fall it causes.
    pub(crate) fn set_web_applied(&mut self, index: Option<usize>, applied: Option<i32>) {
        if let (Some(i), Some(events)) = (index, &mut self.web_events) {
            if let Some(WebEv::AttackOutcome { applied_damage, .. }) = events.get_mut(i) {
                *applied_damage = applied.unwrap_or(0).max(0);
            }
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

        f.take_damage(1, 20, Dmg::Force, false, None, Some(0));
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

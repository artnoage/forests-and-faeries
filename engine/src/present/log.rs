use std::collections::HashSet;

use serde_json::{json, Map, Value};

use crate::content::SpellId;
use crate::engine::{Act, St};
use crate::spells::Cast;
use crate::map::Pos;
use crate::present_text;
use crate::web_events::{DeathSave, SaveOutcome, WebEv};

use super::*;

impl WebArena {
    // ------------------------------------------------------------------
    // Event -> Visual Effects + Chronicle Lines
    // ------------------------------------------------------------------

    pub(super) fn nearest_stench_source(&self, victim: usize) -> usize {
        let f = self.fight.as_ref().unwrap();
        let vpos = f.units[victim].pos;
        let mut best: Option<(i32, usize)> = None;
        for o in 0..f.units.len() {
            if o == victim || f.units[o].t.stench_dc.is_none() || f.units[o].dead() {
                continue;
            }
            let d = f.square_distance(f.units[o].pos, vpos);
            if best.map_or(true, |b| d < b.0) {
                best = Some((d, o));
            }
        }
        best.map_or(victim, |b| b.1)
    }

    pub(super) fn nearest_cleric(&self, victim: usize) -> usize {
        let f = self.fight.as_ref().unwrap();
        let vpos = f.units[victim].pos;
        let mut best: Option<(i32, usize)> = None;
        for o in 0..f.units.len() {
            if f.units[o].team == 0 && f.units[o].conscious() && self.unit_content(o) == "elion" {
                let d = f.square_distance(f.units[o].pos, vpos);
                if best.map_or(true, |b| d < b.0) {
                    best = Some((d, o));
                }
            }
        }
        best.map_or(victim, |b| b.1)
    }

    pub(super) fn log_death_save(&mut self, u: usize, outcome: DeathSave, round: i32) {
        let name = self.unit_display_name(u);
        let text = match &outcome {
            DeathSave::Roll { passed, description, stabilized, regained_hp } => {
                let label = if *passed { "death save" } else { "death fail" };
                let suffix = if self.replay_version >= 40 {
                    if *regained_hp {
                        " — regains 1 HP!"
                    } else if *stabilized {
                        " — stabilizes!"
                    } else {
                        let unit = &self.fight.as_ref().unwrap().units[u];
                        if unit.dead() || unit.hp > 0 { "" } else {
                            &format!(" ({} of 3 successes, {} of 3 failures)", unit.death_saves, unit.death_fails)
                        }
                    }
                } else {
                    ""
                };
                format!("{name}: {label} {description}.{suffix}")
            }
            DeathSave::Damage { .. } if self.replay_version < 19 => format!("{name}: death fail ."),
            DeathSave::Damage { failures: 2 } => format!("{name} takes a critical hit: 2 death-save failures."),
            DeathSave::Damage { .. } => format!("{name} takes damage while unconscious: 1 death-save failure."),
        };
        self.push_log(&text, "info", round);
        if self.replay_version >= 40 {
            if let DeathSave::Roll { passed, description, stabilized, regained_hp } = outcome {
                let unit = &self.fight.as_ref().unwrap().units[u];
                let label = if regained_hp { "BACK TO 1 HP" } else if stabilized { "STABLE" }
                    else if unit.dead() { "DEAD" } else if passed { "DEATH SAVE PASSED" }
                    else { "DEATH SAVE FAILED" };
                let effect = json!({
                    "type": "attack", "style": "touch", "variant": "death_save_roll", "amount": 0,
                    "outcome": if passed { "hit" } else { "miss" }, "text": label, "subline": description,
                    "source_id": unit.id, "target_id": unit.id,
                    "source": {"x": unit.pos.0, "y": unit.pos.1}, "target": {"x": unit.pos.0, "y": unit.pos.1},
                });
                self.push_effect(effect.as_object().unwrap().clone());
            }
        }
    }

    /// Process events emitted by Ready trigger dispatches so released attacks,
    /// spells, and moves log their full hit/miss/damage/save lines and timeline entries.
    pub(super) fn process_ready_events(&mut self, evs: Vec<WebEv>) {
        if evs.is_empty() {
            return;
        }
        let mut split_indices: Vec<usize> = evs
            .iter()
            .enumerate()
            .filter_map(|(i, e)| matches!(e, WebEv::ReadyFired { .. }).then_some(i))
            .collect();
        if split_indices.is_empty() {
            self.process_non_action_events(evs);
            return;
        }
        split_indices.push(evs.len());
        let mut iter = evs.into_iter().enumerate().peekable();
        // Any non-Ready events before the first ReadyFired
        let first_idx = split_indices[0];
        if first_idx > 0 {
            let mut prefix = Vec::with_capacity(first_idx);
            while let Some(&(i, _)) = iter.peek() {
                if i >= first_idx { break; }
                prefix.push(iter.next().unwrap().1);
            }
            self.process_non_action_events(prefix);
        }
        for win in split_indices.windows(2) {
            let end_idx = win[1];
            let mut seg = Vec::new();
            while let Some(&(i, _)) = iter.peek() {
                if i >= end_idx { break; }
                seg.push(iter.next().unwrap().1);
            }
            if seg.is_empty() {
                continue;
            }
            let (readier, trigger_unit, prepared_key) = match &seg[0] {
                WebEv::ReadyFired { actor, trigger_unit, prepared_key } => (*actor, *trigger_unit, prepared_key.clone()),
                _ => {
                    self.process_non_action_events(seg);
                    continue;
                }
            };
            let synth_act = if let Some(rest) = prepared_key.strip_prefix("atk:") {
                let atk = rest.split(':').next().and_then(|s| s.parse::<usize>().ok()).unwrap_or(0);
                Act::Attack { atk, target: trigger_unit, reaction: true }
            } else if let Some(rest) = prepared_key.strip_prefix("spell:") {
                let mut parts = rest.split(':');
                let sp_key = parts.next().unwrap_or("");
                let lv = parts.next().and_then(|s| s.parse::<i32>().ok()).unwrap_or(0);
                if let Some(sp) = SpellId::from_key(sp_key) {
                    let point = self.fight.as_ref().and_then(|f| f.units.get(trigger_unit).map(|u| u.pos));
                    Act::Spell(Box::new(Cast {
                        spell: sp,
                        at_level: lv,
                        free: true,
                        targets: vec![trigger_unit],
                        multi: false,
                        point,
                        mm: None,
                        heightened_target: None,
                        dt: None,
                        cmd: None, hex_ability: None,
                    }))
                } else {
                    Act::Attack { atk: 0, target: trigger_unit, reaction: true }
                }
            } else {
                Act::Move(Vec::new())
            };
            let before = self.presentation_snapshot();
            let first_effect = self.effect_counter;
            let (moves, blind_tgt) = self.process_action_events(readier, &synth_act, None, seg, false);
            self.record_action(readier, &synth_act, None, blind_tgt, before, first_effect, moves, true);
        }
    }

    pub(super) fn process_non_action_events(&mut self, evs: Vec<WebEv>) {
        for ev in evs {
            match ev {
                WebEv::RageEnded { target } => {
                    if !self.concealed_from_heroes(target) {
                        let who = self.unit_display_name(target);
                        self.push_log(&format!("{who}’s Rage ends."), "status", self.current_round());
                    }
                }
                WebEv::Initiative { u, roll_total } => {
                    let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                    self.initiative_rolls.insert(uid, roll_total);
                }
                WebEv::StenchSave { source, victim, victim_pos, total, dc, passed } => {
                    let ghast = if self.replay_version >= 19 { source } else { self.nearest_stench_source(victim) };
                    let hide_ghast = self.replay_version >= 19
                        && self.concealed_from_heroes(ghast)
                        && !self.concealed_from_heroes(victim);
                    if self.replay_version >= 19 {
                        let who = self.unit_display_name(victim);
                        let name = if hide_ghast { "something unseen" } else { self.unit_display_name(ghast) };
                        let result = if passed { "succeeds" } else { "fails" };
                        let effect = if passed { "immune to this Stench for 24 hours" } else { "Poisoned until the start of its next turn" };
                        self.push_log(&format!("{who} {result} on the Constitution save against {name}'s Stench ({total} vs DC {dc}) and is {effect}."), "status", self.current_round());
                    }
                    let (src_id, sp, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[ghast].id.clone(), f.units[ghast].pos, f.units[victim].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("undead"));
                    m.insert("variant".into(), json!("stench"));
                    m.insert("source_id".into(), if hide_ghast { Value::Null } else { json!(src_id) });
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if passed { "RESISTS STENCH" } else { "POISONED" }));
                    let eff_src = if hide_ghast { victim_pos } else { sp };
                    m.insert("source".into(), json!({"x": eff_src.0, "y": eff_src.1}));
                    m.insert("target".into(), json!({"x": victim_pos.0, "y": victim_pos.1}));
                    if let Some(eff) = self.push_effect(m) {
                        self.pending_effects.push(eff);
                    }
                }
                WebEv::IncorporealDamage { target, roll, applied, round } => {
                    if !self.concealed_from_heroes(target) {
                        let name = self.unit_display_name(target);
                        self.push_log(&format!("{name} ends its turn inside a wall and takes {applied} force damage (d10({roll}) = {roll})."), "damage", round);
                    }
                }
                WebEv::DeathSave { u, outcome, round } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        self.log_death_save(u, outcome, round);
                    }
                }
                WebEv::Died { u, pos, monster, reason } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                        continue;
                    }
                    if monster {
                        let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("touch"));
                        m.insert("variant".into(), json!("dissolve"));
                        m.insert("source_id".into(), json!(uid));
                        m.insert("target_id".into(), json!(uid));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!(" "));
                        m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                        m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                        if let Some(eff) = self.push_effect(m) {
                            self.pending_effects.push(eff);
                        }
                    }
                    let r = self.current_round();
                    let name = self.unit_display_name(u).to_string();
                    let msg = match reason.filter(|_| self.replay_version >= 40) {
                        Some(why) => format!("{name} falls dead ({why})."),
                        None => format!("{name} falls dead."),
                    };
                    self.push_log(&msg, "end", r);
                }
                WebEv::TurnEnded { u, reason } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        let r = self.current_round();
                        let name = self.unit_display_name(u).to_string();
                        self.push_log(&format!("{name} recovers from being turned ({reason})."), "info", r);
                    }
                }
                WebEv::BardicInspirationSpent { target, pos, roll, die_sides, old_total, new_total, threshold, succeeded, roll_kind } => {
                    let r = self.current_round();
                    let who = self.unit_display_name(target).to_string();
                    let outcome = if succeeded { "turning the failure into a success" } else { "still falling short" };
                    let gap = (threshold - old_total).max(1);
                    let sides = if die_sides > 0 { die_sides } else { 6 };
                    self.push_log(
                        &format!("{who} auto-triggers Bardic Inspiration on {roll_kind} (missed by {gap} ≤ {sides}): +1d{sides}({roll}) raises {old_total} to {new_total} vs {threshold}, {outcome}."),
                        "status",
                        r,
                    );
                    let uid = self.fight.as_ref().unwrap().units[target].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("buff"));
                    m.insert("variant".into(), json!("bardic_inspiration"));
                    m.insert("source_id".into(), json!(uid));
                    m.insert("target_id".into(), json!(uid));
                    m.insert("outcome".into(), json!(if succeeded { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(format!("INSPIRED +{roll}")));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    if let Some(eff) = self.push_effect(m) {
                        self.pending_effects.push(eff);
                    }
                }
                WebEv::VileAppearanceSave { source, victim, dc, passed, roll_fmt } if self.replay_version >= 40 => {
                    if self.concealed_from_heroes(victim) {
                        continue;
                    }
                    let r = self.current_round();
                    let who = self.unit_display_name(victim).to_string();
                    let src_name = if self.concealed_from_heroes(source) {
                        "something unseen".to_string()
                    } else {
                        self.unit_display_name(source).to_string()
                    };
                    let verb = if passed { "succeeds on" } else { "fails" };
                    let effect = if passed {
                        "and is immune to its Vile Appearance for 24 hours"
                    } else {
                        "and is Frightened until the start of its next turn"
                    };
                    self.push_log(
                        &format!("{who} {verb} its WIS save ({roll_fmt} vs DC {dc}) against {src_name}'s Vile Appearance {effect}."),
                        if passed { "miss" } else { "status" },
                        r,
                    );
                }
                WebEv::LuringSongRepeatSave { tgt, harpy, dc, passed, roll_fmt } if self.replay_version >= 40 => {
                    if self.concealed_from_heroes(tgt) {
                        continue;
                    }
                    let r = self.current_round();
                    let who = self.unit_display_name(tgt).to_string();
                    let hname = if self.concealed_from_heroes(harpy) {
                        "something unseen".to_string()
                    } else {
                        self.unit_display_name(harpy).to_string()
                    };
                    let verb = if passed { "succeeds on" } else { "fails" };
                    let effect = if passed {
                        "and breaks free (immune for 24 hours)"
                    } else {
                        "and remains Charmed and Incapacitated"
                    };
                    self.push_log(
                        &format!("{who} {verb} its WIS save ({roll_fmt} vs DC {dc}) against {hname}'s Luring Song {effect}."),
                        if passed { "info" } else { "status" },
                        r,
                    );
                }
                WebEv::CharmEnded { target, source } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(target) {
                        let r = self.current_round();
                        let tname = self.unit_display_name(target).to_string();
                        let sname = if self.concealed_from_heroes(source) { "something unseen".to_string() } else { self.unit_display_name(source).to_string() };
                        self.push_log(&format!("{tname} is no longer Charmed by {sname}."), "info", r);
                    }
                }
                WebEv::SanctuaryEnded { target } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(target) {
                        let r = self.current_round();
                        let tname = self.unit_display_name(target).to_string();
                        self.push_log(&format!("{tname}'s Sanctuary ends."), "status", r);
                    }
                }
                WebEv::DeathBurstUse { src } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(src) {
                        let r = self.current_round();
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} erupts in a Death Burst!"), "hit", r);
                    }
                }
                WebEv::DeathBurstTarget { src, tgt, save, save_info, dt, dmg_roll_fmt, applied_damage, resisted, immune, vulnerable, .. } if self.replay_version >= 40 => {
                    if self.concealed_from_heroes(tgt) {
                        continue;
                    }
                    let r = self.current_round();
                    let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                    let tgt_name = self.unit_display_name(tgt).to_string();
                    let verb = match save {
                        SaveOutcome::Made => "makes its save",
                        SaveOutcome::Failed => "fails its save",
                        SaveOutcome::AutomaticFailure => "automatically fails its save",
                    };
                    let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                    let dmg_note = dt.map(|ty| {
                        let roll = dmg_roll_fmt.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                        let mod_note = if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 40 && vulnerable { " (vulnerable)" } else { "" };
                        format!(" and takes {applied_damage} {} damage{roll}{mod_note}", ty.name())
                    }).unwrap_or_default();
                    self.push_log(
                        &format!("{tgt_name} {verb}{sinfo} against {src_name}'s Death Burst{dmg_note}."),
                        if applied_damage > 0 { "hit" } else { "miss" },
                        r,
                    );
                }
                WebEv::PfegWarded { tgt, src, condition } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let r = self.current_round();
                        let tname = self.unit_display_name(tgt).to_string();
                        let sname = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        self.push_log(&format!("{tname}'s Protection from Evil and Good wards off {condition} from {sname}."), "info", r);
                    }
                }
                WebEv::StatusEffectApplied { src, tgt, message } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let r = self.current_round();
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let resolved = message.replace("{src}", &src_name);
                        self.push_log(&format!("{tgt_name} {resolved}."), "status", r);
                    }
                }
                WebEv::RechargeRoll { src, ability, roll, min_roll, recharged } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(src) {
                        let r = self.current_round();
                        let name = self.unit_display_name(src).to_string();
                        let outcome = if recharged { "recharged!" } else { "still spent." };
                        self.push_log(&format!("{name} rolls d6({roll}) to recharge {ability} (needs {min_roll}+) — {outcome}"), "info", r);
                    }
                }
                WebEv::BerserkCheck { u, roll, triggered } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(u) {
                        let r = self.current_round();
                        let name = self.unit_display_name(u).to_string();
                        let outcome = if triggered { "goes Berserk!" } else { "stays calm." };
                        self.push_log(&format!("{name} rolls Berserk (d6({roll}) = {roll}): {outcome}"), if triggered { "status" } else { "info" }, r);
                    }
                }
                WebEv::SearingSmiteTick { src, tgt, applied, raw: _, roll_fmt, resisted, immune, vulnerable } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let r = self.current_round();
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let mod_note = if immune { " (immune)" } else if resisted { " (resists)" } else if vulnerable { " (vulnerable)" } else { "" };
                        let roll_note = if roll_fmt.is_empty() { String::new() } else { format!(" ({roll_fmt})") };
                        self.push_log(
                            &format!("{tgt_name} takes {applied} fire damage from {src_name}'s Searing Smite{roll_note}{mod_note}."),
                            if applied > 0 { "hit" } else { "miss" },
                            r,
                        );
                    }
                }
                WebEv::SpellConditionSave { src, tgt, spell, save, save_info, immune, afflicted, effect } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let r = self.current_round();
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        if immune {
                            self.push_log(&format!("{tgt_name} is immune to {effect} against {src_name}'s {spell}."), "miss", r);
                        } else {
                            let verb = match save {
                                SaveOutcome::Made => "makes its save",
                                SaveOutcome::Failed => "fails its save",
                                SaveOutcome::AutomaticFailure => "automatically fails its save",
                            };
                            let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                            let eff = if spell == "Searing Smite" {
                                if afflicted { " (Searing Smite continues)".to_string() } else { " (Searing Smite ends)".to_string() }
                            } else if afflicted {
                                format!(" and is {effect}")
                            } else {
                                String::new()
                            };
                            self.push_log(
                                &format!("{tgt_name} {verb}{sinfo} against {src_name}'s {spell}{eff}."),
                                if afflicted { "status" } else { "miss" },
                                r,
                            );
                        }
                    }
                }
                _ => {}
            }
        }
    }

    pub(super) fn effect_style_for(&self, action_src: usize, act: &Act, ev_src: usize, attack_name: &str, spell_style: Option<&str>, ranged_weapon: bool) -> &'static str {
        let own_spell = action_src == ev_src
            && matches!(act, Act::Spell(_) | Act::DragonsBreathExhale | Act::SpiritualWeaponAttack { .. } | Act::DivineSpark { .. });
        if !own_spell {
            match attack_name {
                "rotting_fist" => return "rotting_fist",
                "dreadful_glare" => return "dreadful_glare",
                _ => {}
            }
        }
        if own_spell {
            let key = match act {
                Act::Spell(c) => c.spell.key(),
                Act::DragonsBreathExhale => "dragons_breath_exhale",
                Act::SpiritualWeaponAttack { .. } => "spiritual_weapon_attack",
                Act::DivineSpark { .. } => "divine_spark",
                _ => "",
            };
            return match key {
                "firebolt" => "firebolt",
                "scorching_ray" => "scorching_ray",
                "magic_missile" => "magic_missile",
                "sorcerous_burst" => "sorcerous_burst",
                "sacred_flame" => "sacred_flame",
                "guiding_bolt" => "guiding_bolt",
                "divine_spark" => "divine_spark",
                "fireball" if self.replay_version >= 40 => "fireball_burst",
                "burning_hands" | "fireball" => "burning_hands",
                "thunderwave" => "thunderwave",
                "lightning_bolt" if self.replay_version >= 40 => "lightning",
                "shatter" | "lightning_bolt" => "shatter",
                "ice_knife" if self.replay_version >= 40 => "ice_knife",
                "shocking_grasp" | "call_lightning" if self.replay_version >= 40 => "lightning",
                "hypnotic_pattern" => "faerie_fire",
                "acid_splash" => "acid_splash",
                "dragons_breath_exhale" => "dragons_breath",
                "chromatic_orb" => "chromatic_orb",
                "ray_of_frost" => "ray_of_frost",
                "ray_of_sickness" if self.replay_version >= 40 => "ray_of_sickness",
                "faerie_fire" => "faerie_fire",
                "see_invisibility" => "see_invisibility",
                "vicious_mockery" => "vicious_mockery",
                "starry_wisp" => "starry_wisp",
                "poison_spray" => "poison_spray",
                "spiritual_weapon" | "spiritual_weapon_attack" => "spiritual_weapon",
                "command" => "command",
                _ => "generic",
            };
        }
        if self.replay_version >= 40 {
            match attack_name {
                "unarmed_attack" => return "punch",
                "flurry_of_blows" | "flurry_kick" => return "kick",
                _ => {}
            }
        }
        if self.replay_version >= 40 {
            match attack_name {
                "produce_flame" => return "firebolt",
                "call_lightning" => return "lightning",
                "lands_aid" => return "lands_aid",
                "mockery" => return "vicious_mockery",
                "death_glare" => return "dreadful_glare",
                "steam_breath" => return "steam",
                "shock" => return "lightning",
                _ => {}
            }
        }
        match attack_name {
            "life_drain" => "life_drain",
            "necrotic_sword" | "necrotic_bow" => "necrotic",
            "draining_swipe" => "draining_swipe",
            "burning_hands" => "burning_hands",
            "thunderwave" => "thunderwave",
            "shatter" => "shatter",
            "acid_splash" => "acid_splash",
            "sacred_flame" => "sacred_flame",
            "guiding_bolt" => "guiding_bolt",
            "chromatic_orb" => "chromatic_orb",
            _ => {
                if let Some(s) = spell_style {
                    match s {
                        "spiritual_weapon" => "spiritual_weapon",
                        _ => if ranged_weapon { "arrow" } else { "slash" },
                    }
                } else if ranged_weapon {
                    "arrow"
                } else {
                    "slash"
                }
            }
        }
    }

    pub(super) fn square_radius_cells(&self, center: Pos, radius: i32) -> Vec<Pos> {
        let f = self.fight.as_ref().unwrap();
        let (x0, y0) = center;
        let mut cells = Vec::new();
        for x in (x0 - radius).max(0)..=(x0 + radius).min(f.grid.w - 1) {
            for y in (y0 - radius).max(0)..=(y0 + radius).min(f.grid.h - 1) {
                cells.push((x, y));
            }
        }
        cells
    }

    pub(super) fn action_area_info(&self, src: usize, act: &Act, exhale_aim: Option<Pos>) -> Option<(Pos, Vec<[i32; 2]>)> {
        let f = self.fight.as_ref()?;
        let origin = f.units[src].pos;
        match act {
            Act::LandsAid { center, .. } => {
                let sq = f.squares_in_radius(*center, 10, true);
                if sq.is_empty() {
                    None
                } else {
                    Some((*center, sq.into_iter().map(|(x, y)| [x, y]).collect()))
                }
            }
            Act::DragonsBreathExhale => {
                let aim = exhale_aim?;
                let sq = f.squares_in_cone(origin, aim, 3, true);
                if sq.is_empty() {
                    None
                } else {
                    Some((aim, sq.into_iter().map(|(x, y)| [x, y]).collect()))
                }
            }
            Act::NpcAreaAbility { idx, target } if self.replay_version >= 40 => {
                let def = &f.units[src].t.area_abilities[*idx];
                let aim = target.unwrap_or(origin);
                let cells = if matches!(def.shape, "radius" | "self" | "emanation") {
                    f.squares_in_radius(origin, def.range, true)
                } else {
                    f.squares_in_cone(origin, aim, (def.range / 5).max(1), true)
                };
                Some((aim, cells.into_iter().map(|(x, y)| [x, y]).collect()))
            }
            Act::CallLightningBolt { center } if self.replay_version >= 40 => {
                let cells = self.square_radius_cells(*center, 1).into_iter().map(|(x, y)| [x, y]).collect();
                Some((*center, cells))
            }
            Act::Spell(c) => {
                let p = c.point.or_else(|| {
                    if self.replay_version >= 40 && c.spell == SpellId::IceKnife {
                        c.targets.first().map(|&t| f.units[t].pos)
                    } else { None }
                })?;
                let sq = match c.spell {
                    SpellId::BurningHands => f.squares_in_cone(origin, p, 3, true),
                    SpellId::Thunderwave => f.cube_squares(origin, p, 3),
                    SpellId::AcidSplash => f.squares_in_radius(p, 5, true),
                    SpellId::Shatter => f.squares_in_radius(p, 10, true),
                    SpellId::FaerieFire => f.faerie_fire_squares(p),
                    SpellId::Fireball if self.replay_version >= 40 => f.squares_in_radius(p, 20, true),
                    SpellId::LightningBolt if self.replay_version >= 40 => f.squares_in_line(origin, p, 100, 5),
                    SpellId::HypnoticPattern if self.replay_version >= 40 => f.cube_area_squares(p, 30),
                    SpellId::Entangle if self.replay_version >= 40 => f.entangle_squares(p),
                    SpellId::FogCloud if self.replay_version >= 40 => self.square_radius_cells(p, 4 * c.at_level.max(1)),
                    SpellId::SpikeGrowth | SpellId::Silence if self.replay_version >= 40 => {
                        f.squares_in_radius(p, 20, false)
                    }
                    SpellId::CallLightning | SpellId::Sleep | SpellId::IceKnife if self.replay_version >= 40 => {
                        self.square_radius_cells(p, 1)
                    }
                    _ => return None,
                };
                if sq.is_empty() {
                    None
                } else {
                    Some((p, sq.into_iter().map(|(x, y)| [x, y]).collect()))
                }
            }
            _ => None,
        }
    }

    pub(super) fn process_action_events(
        &mut self,
        action_src: usize,
        act: &Act,
        exhale_aim: Option<Pos>,
        evs: Vec<WebEv>,
        was_hidden: bool,
    ) -> (Vec<Value>, Option<usize>) {
        let round = self.current_round();
        let mut moves = Vec::new();
        let mut blind_hit_target = None;
        let mut last_hit_effect_id: HashMap<usize, i64> = HashMap::new();
        let mut area_attached = false;
        let area_data = self.action_area_info(action_src, act, exhale_aim);
        let hidden_actor = self.replay_version >= 19 && self.concealed_from_heroes(action_src);

        // Action-level chronicle events (`dodge`, `dash`, `stand`)
        if !hidden_actor {
            match act {
                Act::Dash => {
                    let who = self.unit_display_name(action_src).to_string();
                    self.push_log(&format!("{who} uses Dash."), "info", round);
                }
                Act::Dodge => {
                    let who = self.unit_display_name(action_src).to_string();
                    self.push_log(&format!("{who} uses Dodge."), "info", round);
                }
                Act::Stand => {
                    let who = self.unit_display_name(action_src).to_string();
                    self.push_log(&format!("{who} stands up."), "info", round);
                }
                _ => {}
            }
        }

        // Magic Missile's darts strike simultaneously. Show every dart before a resulting fall.
        let evs = if self.replay_version >= 19 && matches!(act, Act::Spell(c) if c.spell == SpellId::MagicMissile) {
            let (mut darts, consequences): (Vec<_>, Vec<_>) = evs.into_iter().partition(|e|
                !matches!(e, WebEv::Died { .. } | WebEv::Unconscious { .. } | WebEv::DeathSave { .. }));
            darts.extend(consequences);
            darts
        } else if self.replay_version < 40 && matches!(act, Act::TurnUndead) {
            // Legacy wire parity (< v40): `turn_undead_action.py` logged `Turned` before `TurnUndeadSave`.
            let mut reordered = Vec::with_capacity(evs.len());
            let mut pending_save: Option<WebEv> = None;
            for e in evs {
                match e {
                    WebEv::TurnUndeadSave { .. } => {
                        if let Some(prev) = pending_save.replace(e) {
                            reordered.push(prev);
                        }
                    }
                    WebEv::Turned { .. } => {
                        reordered.push(e);
                        if let Some(prev) = pending_save.take() {
                            reordered.push(prev);
                        }
                    }
                    other => {
                        if let Some(prev) = pending_save.take() {
                            reordered.push(prev);
                        }
                        reordered.push(other);
                    }
                }
            }
            if let Some(prev) = pending_save {
                reordered.push(prev);
            }
            reordered
        } else { evs };
        for ev in evs {
            match ev {
                WebEv::RageEnded { target } => {
                    if !self.concealed_from_heroes(target) {
                        let who = self.unit_display_name(target);
                        self.push_log(&format!("{who}’s Rage ends."), "status", self.current_round());
                    }
                }
                WebEv::HiddenFound { target } => {
                    let who = self.unit_display_name(target);
                    self.push_log(&format!("{who} is spotted and loses Hidden."), "status", round);
                }
                WebEv::HideResult { actor, total, seen } if self.replay_version >= 19 => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(actor) {
                        if !was_hidden {
                            // The creature was visible before this action and the heroes just
                            // watched it slip out of sight (without revealing its Stealth roll).
                            let who = self.unit_display_name(actor).to_string();
                            self.push_log_raw(&format!("{who} attempts to hide, and slips out of sight."), "status", round);
                        }
                    } else if !(self.replay_version >= 19 && was_hidden) {
                        let who = self.unit_display_name(actor).to_string();
                        let result = if self.replay_version >= 40 {
                            if seen {
                                "fails — an enemy can see the attempt".to_string()
                            } else if total < 15 {
                                "fails — the check falls short".to_string()
                            } else {
                                format!("{who} is hidden")
                            }
                        } else if seen {
                            "an enemy can see the attempt".to_string()
                        } else if total < 15 {
                            "the check falls short".to_string()
                        } else {
                            "the creature is hidden".to_string()
                        };
                        self.push_log(&format!("{who} attempts to hide (Stealth {total} vs DC 15), and {result}."), "status", round);
                    }
                }
                WebEv::SapApplied { source, target } if self.replay_version >= 19 => {
                    let name = self.unit_display_name(target);
                    let who = self.unit_display_name(source);
                    self.push_log(&format!("{who}'s Sap gives {name} Disadvantage on its next attack roll before {who}'s next turn."), "status", round);
                }
                WebEv::EmpoweredReroll { caster, sides, old, new } if self.replay_version >= 19 => {
                    let who = self.unit_display_name(caster);
                    self.push_log(&format!("{who} uses Empowered Spell to reroll a d{sides} from {old} to {new}."), "spell", round);
                }
                WebEv::Redirected { boss, ally } if self.replay_version >= 19 => {
                    let text = format!("{} uses Redirect Attack. {} becomes the target.",
                                       self.unit_display_name(boss), self.unit_display_name(ally));
                    self.push_log(&text, "info", round);
                }
                WebEv::BlindHitTarget { target } => {
                    blind_hit_target = Some(target);
                }
                WebEv::BlindMiss { src, src_pos, square, attack_name, ranged_weapon, atk_roll_fmt }
                    if self.replay_version >= 19 =>
                {
                    let src_name = self.unit_display_name(src).to_string();
                    let pretty_atk = attack_name.replace('_', " ");
                    let cell = cell_label(square);
                    let _ = atk_roll_fmt;
                    self.push_log(&format!("{src_name}: {pretty_atk} misses at {cell}."), "miss", round);
                    let style = self.effect_style_for(action_src, act, src, attack_name, None, ranged_weapon);
                    let src_id = self.fight.as_ref().unwrap().units[src].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(null));
                    m.insert("style".into(), json!(style));
                    m.insert("outcome".into(), json!("miss"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("MISS"));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": square.0, "y": square.1}));
                    m.insert("attack".into(), json!(attack_name));
                    self.push_effect(m);
                }
                WebEv::SavageRoll { source, sides, kept, discarded } => {
                    let who = self.unit_display_name(source);
                    let show = |dice: &[i32]| crate::web_events::fmt_dice_roll(sides, dice, 0, false, dice.iter().sum());
                    self.push_log(&format!("{who} uses Savage Attacker. Kept {}, discarded {}.", show(&kept), show(&discarded)), "info", round);
                }
                WebEv::LifeDrainMaximum { target, before, after } => {
                    let who = self.unit_display_name(target);
                    self.push_log(&format!("Life Drain reduces {who}'s maximum HP from {before} to {after}."), "status", round);
                }
                WebEv::RayAtCorpse { src, target } => {
                    let caster = self.unit_display_name(src);
                    let name = self.unit_display_name(target);
                    self.push_log(&format!("{caster}'s next Scorching Ray strikes {name}, who is already dead."), "info", round);
                }
                WebEv::SpellRayRetarget { src, from, to } if self.replay_version >= 40 => {
                    let who = self.unit_display_name(src);
                    let old_name = self.unit_display_name(from);
                    let new_name = self.unit_display_name(to);
                    self.push_log(
                        &format!("{who}'s Scorching Ray retargets from fallen {old_name} to {new_name}."),
                        "spell",
                        round,
                    );
                }
                WebEv::SpellRayRetarget { .. } => {}
                WebEv::WildShape { u, pos, form, temp_hp } => {
                    self.push_wild_shape_effect(u, pos, Some((&form, temp_hp)));
                }
                WebEv::WildShapeRevert { u, pos, involuntary } => {
                    self.push_wild_shape_effect(u, pos, None);
                    if self.replay_version >= 40 && involuntary && !self.concealed_from_heroes(u) {
                        let who = self.unit_display_name(u);
                        self.push_log(&format!("{who} reverts from Wild Shape."), "status", round);
                    }
                }
                WebEv::RelentlessEndurance { u, pos } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(u) {
                        let who = self.unit_display_name(u).to_string();
                        self.push_log(&format!("{who} drops to 1 HP instead (Relentless Endurance)."), "status", round);
                        let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("buff"));
                        m.insert("variant".into(), json!("relentless_endurance"));
                        m.insert("source_id".into(), json!(uid));
                        m.insert("target_id".into(), json!(uid));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!("RELENTLESS ENDURANCE"));
                        m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                        m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                        self.push_effect(m);
                    }
                }
                WebEv::UncannyDodge { tgt, src, before, after } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt);
                        let att = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        self.push_log(
                            &format!("{who} uses Uncanny Dodge (Reaction) against {att}, halving the damage from {before} to {after}."),
                            "status",
                            round,
                        );
                    }
                }
                WebEv::HomunculusBiteSave { src, tgt, dc, total, passed, fail_by_5, unconscious_applied } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt);
                        let att = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        if passed {
                            self.push_log(&format!("{who} makes its CON save ({total} vs DC {dc}) against {att}'s bite venom."), "miss", round);
                        } else if fail_by_5 && unconscious_applied {
                            self.push_log(&format!("{who} fails its CON save by 5 or more ({total} vs DC {dc}) against {att}'s bite venom and is Poisoned and Unconscious (wakes on damage)."), "status", round);
                        } else {
                            self.push_log(&format!("{who} fails its CON save ({total} vs DC {dc}) against {att}'s bite venom and is Poisoned."), "status", round);
                        }
                    }
                }
                WebEv::CunningStrikeResult { src, tgt, strike, dc, save_total, passed, immune, withdraw_ft } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(src);
                        let foe = self.unit_display_name(tgt);
                        if strike == "Withdraw" {
                            self.push_log(&format!("{who} uses Cunning Strike: Withdraw (up to {withdraw_ft} ft without provoking Opportunity Attacks)."), "status", round);
                        } else if immune {
                            self.push_log(&format!("{foe} is immune to {who}'s Cunning Strike ({strike})."), "miss", round);
                        } else if let Some(tot) = save_total {
                            let ab = if strike == "Trip" { "DEX" } else { "CON" };
                            let eff = if strike == "Trip" { "falls Prone" } else { "is Poisoned" };
                            if passed {
                                self.push_log(&format!("{foe} makes its {ab} save ({tot} vs DC {dc}) against {who}'s Cunning Strike ({strike})."), "miss", round);
                            } else {
                                self.push_log(&format!("{foe} fails its {ab} save ({tot} vs DC {dc}) against {who}'s Cunning Strike ({strike}) and {eff}."), "status", round);
                            }
                        }
                    }
                }
                WebEv::SleepImmune { src, tgt, reason } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt);
                        let caster = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        self.push_log(&format!("{who} automatically succeeds on its save against {caster}'s Sleep ({reason})."), "miss", round);
                    }
                }
                WebEv::RepeatConditionSave { tgt, spell, ability, dc, total, passed, ended, next_effect } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt);
                        let ab = match ability {
                            crate::content::Ability::Str => "STR", crate::content::Ability::Dex => "DEX", crate::content::Ability::Con => "CON",
                            crate::content::Ability::Int => "INT", crate::content::Ability::Wis => "WIS", crate::content::Ability::Cha => "CHA",
                        };
                        if passed && ended {
                            self.push_log(&format!("{who} makes its end-of-turn {ab} save ({total} vs DC {dc}) and shakes off {spell}."), "status", round);
                        } else if let Some(eff) = next_effect {
                            self.push_log(&format!("{who} fails its end-of-turn {ab} save ({total} vs DC {dc}) against {spell} and becomes {eff}."), "status", round);
                        } else {
                            self.push_log(&format!("{who} fails its end-of-turn {ab} save ({total} vs DC {dc}) against {spell}."), "info", round);
                        }
                    }
                }
                WebEv::RelentlessEndurance { .. }
                | WebEv::UncannyDodge { .. }
                | WebEv::HomunculusBiteSave { .. }
                | WebEv::CunningStrikeResult { .. }
                | WebEv::SleepImmune { .. }
                | WebEv::RepeatConditionSave { .. } => {}
                WebEv::FirstAid { src, tgt, src_pos, tgt_pos, roll_fmt, dc, success } => {
                    let who = self.unit_display_name(src).to_string();
                    let ally = self.unit_display_name(tgt).to_string();
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    if success {
                        self.push_log(&format!("{who} stabilizes {ally} with First Aid (Medicine {roll_fmt} vs DC {dc})."), "status", round);
                    } else {
                        self.push_log(&format!("{who} fails to stabilize {ally} with First Aid (Medicine {roll_fmt} vs DC {dc})."), "miss", round);
                    }
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if success { "heal" } else { "touch" }));
                    m.insert("variant".into(), json!("first_aid"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!(if success { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if success { "STABILIZED" } else { "FIRST AID FAILED" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::EscapeGrapple { src, grappler, src_pos, grappler_pos: _, skill, roll_fmt, dc_text, success } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(src) { continue; }
                    let who = self.unit_display_name(src).to_string();
                    let foe = self.unit_display_name(grappler).to_string();
                    let src_id = self.fight.as_ref().unwrap().units[src].id.clone();
                    if success {
                        self.push_log(&format!("{who} escapes {foe}'s grapple ({skill} {roll_fmt} vs {dc_text})."), "status", round);
                    } else {
                        self.push_log(&format!("{who} fails to escape {foe}'s grapple ({skill} {roll_fmt} vs {dc_text})."), "miss", round);
                    }
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if success { "buff" } else { "touch" }));
                    m.insert("variant".into(), json!("escape_grapple"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(src_id));
                    m.insert("outcome".into(), json!(if success { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if success { "ESCAPED" } else { "GRAPPLED" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    self.push_effect(m);
                }
                WebEv::BreakFree { src, tgt, src_pos, roll_fmt, dc, success } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(src) { continue; }
                    let who = self.unit_display_name(src).to_string();
                    let src_id = self.fight.as_ref().unwrap().units[src].id.clone();
                    if src != tgt {
                        let ally = self.unit_display_name(tgt).to_string();
                        let verb = if success { "frees" } else { "fails to free" };
                        let tone = if success { "status" } else { "miss" };
                        self.push_log(&format!("{who} {verb} {ally} from restraint (Athletics {roll_fmt} vs DC {dc})."), tone, round);
                    } else if success {
                        self.push_log(&format!("{who} breaks free from restraint (Athletics {roll_fmt} vs DC {dc})."), "status", round);
                    } else {
                        self.push_log(&format!("{who} fails to break free from restraint (Athletics {roll_fmt} vs DC {dc})."), "miss", round);
                    }
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if success { "buff" } else { "touch" }));
                    m.insert("variant".into(), json!("break_free"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(src_id));
                    m.insert("outcome".into(), json!(if success { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if success { "BROKE FREE" } else { "RESTRAINED" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    self.push_effect(m);
                }
                WebEv::AttackOutcome {
                    src,
                    tgt,
                    src_pos,
                    tgt_pos,
                    attack_name,
                    spell_style,
                    ranged_weapon,
                    hit,
                    crit,
                    reaction,
                    save,
                    save_info,
                    dt,
                    raw_damage,
                    applied_damage,
                    resisted,
                    immune,
                    vulnerable,
                    rage_bonus,
                    atk_roll_fmt,
                    dmg_roll_fmt,
                } => {
                    if self.replay_version < 40 && hit && save == Some(SaveOutcome::Failed) && dt.is_none() {
                        continue;
                    }
                    let src_name = self.unit_display_name(src).to_string();
                    let tgt_name = tgt.map(|t| self.unit_display_name(t).to_string()).unwrap_or_else(|| "creature".to_string());
                    let hide_tgt = self.replay_version >= 19
                        && tgt.is_some_and(|t| self.concealed_from_heroes(t))
                        && !self.concealed_from_heroes(src);
                    let pretty_atk = if self.replay_version >= 19 && spell_style.is_some() {
                        self.spell_display_name(spell_style.unwrap())
                    } else if self.replay_version >= 40 {
                        present_text::title_words(attack_name)
                    } else { attack_name.replace('_', " ") };
                    let check = atk_roll_fmt.as_deref().map(|r| format!(" (attack {r})")).unwrap_or_default();
                    let mod_note = if self.replay_version >= 40 {
                        if immune { " (immune)" } else if resisted { " (resists)" } else if vulnerable { " (vulnerable)" } else { "" }
                    } else { "" };
                    let current_text = self.replay_version >= 19;
                    if let Some(result) = save.filter(|_| current_text) {
                        let verb = match result {
                            SaveOutcome::Made => "makes its save",
                            SaveOutcome::Failed => "fails its save",
                            SaveOutcome::AutomaticFailure => "automatically fails its save",
                        };
                        let sinfo = if self.replay_version >= 40 {
                            save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default()
                        } else {
                            String::new()
                        };
                        let name = if self.replay_version >= 40 && attack_name == "lands_aid" {
                            "Land's Aid".to_string()
                        } else if self.replay_version >= 40 && spell_style.is_some() {
                            self.spell_display_name(spell_style.unwrap())
                        } else {
                            present_text::title_words(attack_name.trim_start_matches("spell."))
                        };
                        let damage = dt.map(|ty| {
                            let roll = dmg_roll_fmt.as_deref().map(|r| format!(" ({r})")).unwrap_or_default();
                            if self.replay_version >= 40 && resisted && !immune && raw_damage > applied_damage && matches!(result, SaveOutcome::Made) {
                                format!(" and takes {applied_damage} {} damage{roll} (half on save, then resisted)", ty.name())
                            } else {
                                format!(" and takes {applied_damage} {} damage{roll}{mod_note}", ty.name())
                            }
                        }).unwrap_or_default();
                        let potent = self.replay_version >= 19 && matches!(result, SaveOutcome::Made)
                            && matches!(spell_style, Some("acid_splash" | "sacred_flame"))
                            && self.fight.as_ref().unwrap().units[src].t.potent_cantrip && dt.is_some();
                        let feature = if potent { " (Potent Cantrip)" } else { "" };
                        let subject = if hide_tgt { "Something unseen" } else { tgt_name.as_str() };
                        self.push_log(&format!("{subject} {verb}{sinfo} against {src_name}'s {name}{damage}{feature}."), if hit { "hit" } else { "miss" }, round);
                    } else if !hit && dt.is_some() && self.replay_version >= 19 {
                        let damage_type = dt.unwrap().name();
                        let roll = dmg_roll_fmt.as_deref().unwrap_or("");
                        let target_label = if hide_tgt { "something unseen" } else { tgt_name.as_str() };
                        self.push_log(&format!("{src_name}: {pretty_atk} misses {target_label}{check}. Potent Cantrip deals {applied_damage} {damage_type} damage ({roll}){mod_note}."), "miss", round);
                    } else if hit {
                        let dt_str = dt.map_or("", |d| d.name());
                        let dmg_str = dmg_roll_fmt.as_deref().unwrap_or("");
                        let amount = if current_text { applied_damage } else { raw_damage };
                        let verb = if crit && self.replay_version >= 19 { "critically hits" } else { "hits" };
                        let target_label = if hide_tgt { "something unseen" } else { tgt_name.as_str() };
                        let rage_note = if self.replay_version >= 40 && rage_bonus > 0 {
                            format!(" (includes +{rage_bonus} Rage)")
                        } else {
                            String::new()
                        };
                        self.push_log(
                            &format!("{src_name}: {pretty_atk} {verb} {target_label}{check}; {dmg_str}{rage_note} → {amount} {dt_str} damage{mod_note}."),
                            "hit",
                            round,
                        );
                    } else if self.replay_version >= 19 && attack_name == "aid" {
                        let reason = if tgt.is_some_and(|t| self.fight.as_ref().unwrap().aid_effect(t).is_some()) {
                            "already has Aid of equal or greater strength"
                        } else { "is unaffected by Aid" };
                        self.push_log(&format!("{tgt_name} {reason}."), "info", round);
                    } else if self.replay_version >= 40 && spell_style == Some("magic_missile") {
                        self.push_log(&format!("{tgt_name}'s Shield blocks {src_name}'s Magic Missile dart."), "miss", round);
                    } else {
                        self.push_log(&format!("{src_name}: {pretty_atk} misses {tgt_name}{check}."), "miss", round);
                    }

                    if let Some(t) = tgt {
                        let style = self.effect_style_for(action_src, act, src, attack_name, spell_style, ranged_weapon);
                        let (src_id, tgt_id) = {
                            let f = self.fight.as_ref().unwrap();
                            (f.units[src].id.clone(), f.units[t].id.clone())
                        };
                        let blind_direct_hit = hit
                            && matches!(act, Act::BlindAttack { .. })
                            && self.replay_version >= 19
                            && !self.concealed_from_heroes(src)
                            && self.concealed_from_heroes(t);
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("source_id".into(), json!(src_id));
                        m.insert("target_id".into(), if blind_direct_hit { Value::Null } else { json!(tgt_id) });
                        m.insert("style".into(), json!(style));
                        m.insert("outcome".into(), json!(if hit { "hit" } else { "miss" }));
                        m.insert("amount".into(), json!(applied_damage.max(0)));
                        m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                        m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                        m.insert("damage_type".into(), json!(dt.map_or("", |d| d.name())));
                        m.insert("attack".into(), json!(attack_name));
                        if style == "command" {
                            m.insert("text".into(), json!(if hit { "GROVEL" } else { "RESISTS" }));
                        }
                        if !area_attached {
                            if let Some((aim, ref cells)) = area_data {
                                area_attached = true;
                                m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                            }
                        }
                        if hit {
                            m.insert("crit".into(), json!(crit));
                        }
                        if reaction {
                            m.insert("reaction".into(), json!(true));
                        }
                        if let Some(result) = save.filter(|s| current_text || *s != SaveOutcome::AutomaticFailure) {
                            // Earlier web recordings used the presence of damage to infer a failed save.
                            let made = if current_text { result == SaveOutcome::Made } else { !hit };
                            m.insert("save".into(), json!(if made { "made" } else { "failed" }));
                            if !hit && style == "dreadful_glare" {
                                m.insert("text".into(), json!("RESISTS"));
                            }
                        }
                        let created = self.push_effect(m);
                        if hit {
                            if let Some(eid) = created.as_ref().and_then(|v| v.get("id")).and_then(Value::as_i64) {
                                last_hit_effect_id.insert(t, eid);
                            }
                        }
                    }
                }
                WebEv::RiderDamage { tgt, applied_damage, dt, plain_roll, advantage_roll, resisted, immune, vulnerable } => {
                    if self.replay_version >= 19 {
                        let name = if self.replay_version >= 19 && self.concealed_from_heroes(tgt) {
                            "Something unseen"
                        } else {
                            self.unit_display_name(tgt)
                        };
                        // "Hunter's Mark: d6(4) = 4" names its source
                        let named = |roll: &str| roll.split_once(": ")
                            .map(|(name, dice)| format!(" from {name} ({dice})"));
                        let rider = match (advantage_roll, plain_roll) {
                            (Some(roll), _) | (None, Some(roll)) if self.replay_version >= 40 && named(&roll).is_some() => named(&roll).unwrap(),
                            (Some(roll), _) => format!(" from the advantage rider ({roll})"),
                            (_, Some(roll)) => format!(" ({roll})"),
                            _ => String::new(),
                        };
                        let mod_note = if self.replay_version >= 40 {
                            if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 40 && vulnerable { " (vulnerable)" } else { "" }
                        } else { "" };
                        self.push_log(&format!("{name} takes {applied_damage} additional {} damage{rider}{mod_note}.", dt.name()), "hit", round);
                    }
                    if let Some(&eid) = last_hit_effect_id.get(&tgt) {
                        for eff in self.effects.iter_mut().rev() {
                            if eff.get("id").and_then(Value::as_i64) == Some(eid) {
                                if let Some(obj) = eff.as_object_mut() {
                                    let prev = obj.get("rider").and_then(Value::as_i64).unwrap_or(0);
                                    obj.insert("rider".into(), json!(prev + applied_damage.max(0) as i64));
                                    let types = obj.entry("rider_types").or_insert_with(|| json!([]));
                                    if let Some(arr) = types.as_array_mut() {
                                        arr.push(json!(dt.name()));
                                    }
                                }
                                break;
                            }
                        }
                    }
                }
                WebEv::SanctuarySave { attacker, warded, total, dc } => {
                    if self.replay_version >= 19 {
                        let name = self.unit_display_name(attacker);
                        let target = self.unit_display_name(warded);
                        let result = if total >= dc { "makes" } else { "fails" };
                        let effect = if total >= dc { "The attack proceeds" } else { "The attack is lost" };
                        self.push_log(&format!("{name} {result} the Wisdom save against Sanctuary on {target} ({total} vs DC {dc}). {effect}."), "status", round);
                    }
                }
                WebEv::ShieldCast { u, pos, slot_level, attacker, attack_name, total, ac } => {
                    if self.replay_version >= 19 {
                        let name = self.unit_display_name(u);
                        let source = self.unit_display_name(attacker);
                        let attack = present_text::title_words(attack_name);
                        if self.replay_version >= 40 && (attack_name == "magic_missile" || (total == 0 && ac == 0)) {
                            let new_ac = self.fight.as_ref().map(|f| f.units[u].t.ac + 5).unwrap_or(ac + 5);
                            self.push_log(&format!("{name} casts Shield against {source}'s Magic Missile, spending a level {slot_level} slot. AC rises to {new_ac} and Magic Missile deals no damage."), "status", round);
                        } else {
                            self.push_log(&format!("{name} casts Shield against {source}'s {attack} (attack {total} vs AC {ac}), spending a level {slot_level} slot. AC rises to {}.", ac + 5), "status", round);
                        }
                    } else if self.replay_version >= 19 {
                        let name = self.unit_display_name(u);
                        self.push_log(&format!("{name} casts Shield as a reaction, spending a level {slot_level} slot for +5 AC."), "status", round);
                    }
                    let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("touch"));
                    m.insert("variant".into(), json!("shield"));
                    m.insert("source_id".into(), json!(uid));
                    m.insert("target_id".into(), json!(uid));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("SHIELD +5 AC"));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    self.push_effect(m);
                }
                WebEv::DragonsBreathBuff { caster, target, src_pos, tgt_pos } => {
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[caster].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("dragons_breath"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("BREATH"));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::MassiveDamage { target, excess, maximum } if self.replay_version >= 19 => {
                    let name = self.unit_display_name(target);
                    self.push_log(&format!("{name} suffers massive damage ({excess} damage beyond 0 HP, maximum {maximum} HP)."), "damage", round);
                }
                WebEv::ConcentrationLost { caster, spell, reason } => {
                    let who = self.unit_display_name(caster);
                    let sname = if self.replay_version >= 40 {
                        self.spell_display_name(spell.key())
                    } else {
                        spell.name().to_string()
                    };
                    self.push_log(&format!("{who} loses concentration on {sname} ({reason})."), "status", round);
                }
                WebEv::ConcentrationReplaced { caster, prior, label } => {
                    if !self.concealed_from_heroes(caster) {
                        let who = self.unit_display_name(caster);
                        let old = match label.filter(|_| self.replay_version >= 40) {
                            Some(l) => l.to_string(),
                            None => self.spell_display_name(prior.key()),
                        };
                        self.push_log(&format!("{who}’s concentration on {old} ends."), "spell", round);
                    }
                }
                WebEv::HealingBlocked { target } => {
                    if !self.concealed_from_heroes(target) {
                        let who = self.unit_display_name(target);
                        self.push_log(&format!("Mummy Rot prevents {who} from regaining hit points."), "info", round);
                    }
                }
                WebEv::ThunderwavePush { target, from, to } => {
                    if !self.concealed_from_heroes(target) {
                        let who = self.unit_display_name(target);
                        let feet = (from.0 - to.0).abs().max((from.1 - to.1).abs()) * 5;
                        let text = if feet == 0 {
                            format!("Thunderwave cannot push {who} out of [{}, {}].", from.0, from.1)
                        } else {
                            format!("Thunderwave pushes {who} {feet} ft from [{}, {}] to [{}, {}].", from.0, from.1, to.0, to.1)
                        };
                        self.push_log(&text, "spell", round);
                    }
                }
                WebEv::ConcentrationEnded { target, spell, label } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(target)) {
                        let who = self.unit_display_name(target);
                        let name = match label.filter(|_| self.replay_version >= 40) {
                            Some(l) => l.to_string(),
                            None => self.spell_display_name(spell.key()),
                        };
                        self.push_log(&format!("{who} loses concentration on {name} at 0 HP."), "status", round);
                    }
                }
                WebEv::ConcentrationSave { target, spell, label, roll, dc, passed } if self.replay_version >= 19 => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(target)) {
                        let who = self.unit_display_name(target);
                        let name = match label.filter(|_| self.replay_version >= 40) {
                            Some(l) => l.to_string(),
                            None => self.spell_display_name(spell.key()),
                        };
                        let outcome = if passed { "maintains" } else { "loses" };
                        self.push_log(&format!("{who} {outcome} concentration on {name} (CON save {roll} vs DC {dc})."), "status", round);
                    }
                }
                WebEv::OrbLeap { from, to } if self.replay_version >= 19 => {
                    self.push_log(&format!("Chromatic Orb leaps from {} to {}.", self.unit_display_name(from), self.unit_display_name(to)), "spell", round);
                }
                WebEv::Graze { src, tgt, src_pos, tgt_pos, dmg, dt, unseen } => {
                    let hide_target = self.replay_version >= 19
                        && (self.concealed_from_heroes(tgt)
                            || (unseen && !self.finished && self.monster_control != "manual"));
                    if self.replay_version >= 19 {
                        let target_label = if hide_target { "something unseen" } else { self.unit_display_name(tgt) };
                        self.push_log(&format!("{} deals {dmg} {} damage to {target_label} with Graze on the miss.",
                            self.unit_display_name(src), dt.name()), "hit", round);
                    }
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("touch"));
                    m.insert("variant".into(), json!("graze"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), if hide_target { json!(null) } else { json!(tgt_id) });
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if dmg > 0 { format!("GRAZE −{dmg}") } else { "GRAZE".to_string() }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::SecondWind { u, pos, roll_fmt, healed } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(u) { continue; }
                    let who = self.unit_display_name(u).to_string();
                    if self.replay_version >= 19 && self.fight.as_ref().unwrap().units[u].cursed {
                        self.push_log(&format!("{who} uses Second Wind."), "info", round);
                        continue;
                    }
                    if self.replay_version >= 40 {
                        self.push_log(&format!("{who} uses Second Wind ({roll_fmt}), regaining {healed} HP."), "info", round);
                    } else {
                        self.push_log(&format!("{who} uses Second Wind: {roll_fmt} healing."), "info", round);
                    }
                    if self.replay_version >= 40 {
                        let tsm = self.fight.as_ref().unwrap().units[u].tactical_shift_movement;
                        if tsm >= 5 {
                            self.push_log(
                                &format!("{who} can move up to {tsm} ft without opportunity attacks (Tactical Shift)."),
                                "info",
                                round,
                            );
                        }
                    }
                    let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("heal"));
                    m.insert("source_id".into(), json!(uid));
                    m.insert("target_id".into(), json!(uid));
                    m.insert("style".into(), json!("touch"));
                    m.insert("variant".into(), json!("second_wind"));
                    m.insert("outcome".into(), json!("heal"));
                    m.insert("amount".into(), json!(healed.max(0)));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    self.push_effect(m);
                }
                WebEv::SpellHeal { caster, target, src_pos, tgt_pos, style_key, healed, roll } => {
                    if self.replay_version >= 19 {
                        let name = self.unit_display_name(target);
                        let spell = if self.replay_version >= 40 && style_key == "lands_aid" {
                            "Land's Aid".to_string()
                        } else { present_text::title_words(style_key) };
                        let show_roll = style_key != "divine_spark" || self.replay_version >= 40;
                        let roll = roll.filter(|_| show_roll).map(|r| format!(" ({r})")).unwrap_or_default();
                        let capped_msg = if self.replay_version >= 40 && healed == 0 {
                            format!("{name} is already at full HP ({spell}{roll}).")
                        } else if self.replay_version >= 40 {
                            let rolled_gt = roll.rsplit('=').next().and_then(|s| s.trim().trim_end_matches(')').parse::<i32>().ok()).is_some_and(|raw| raw > healed);
                            if rolled_gt {
                                format!("{name} regains {healed} HP from {spell}{roll} (capped at max HP).")
                            } else {
                                format!("{name} regains {healed} HP from {spell}{roll}.")
                            }
                        } else {
                            format!("{name} regains {healed} HP from {spell}{roll}.")
                        };
                        self.push_log(&capped_msg, "spell", round);
                    }
                    let style = match style_key {
                        "divine_spark" => "divine_spark",
                        "cure_wounds" => "cure_wounds",
                        "healing_word" => "healing_word",
                        "preserve_life" => "preserve_life",
                        _ => "heal",
                    };
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[caster].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("heal"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("style".into(), json!(style));
                    m.insert("outcome".into(), json!("heal"));
                    m.insert("amount".into(), json!(healed.max(0)));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::UnarmedOptionResult { src, tgt, opt_key, dc, save_ability, save_total, success, immune, pushed_to, reaction } => {
                    let sname = self.unit_display_name(src).to_string();
                    let tname = self.unit_display_name(tgt).to_string();
                    let label = match opt_key {
                        "grapple" => "Grapple",
                        "shove_push" => "Shove (Push 5 ft)",
                        _ => "Shove (Knock Prone)",
                    };
                    let rx = if reaction { " as an Opportunity Attack" } else { "" };
                    let save_str = match (save_ability, save_total) {
                        (Some(ab), Some(tot)) => format!(" ({ab} save {tot} vs DC {dc})"),
                        _ => format!(" (auto-fail vs DC {dc})"),
                    };
                    let outcome = if immune {
                        format!("{tname} is immune")
                    } else if success {
                        match opt_key {
                            "grapple" => format!("{tname} is Grappled"),
                            "shove_push" => match pushed_to {
                                Some((x, y)) => format!("{tname} is pushed to [{x}, {y}]"),
                                None => format!("{tname} cannot be pushed further"),
                            },
                            _ => format!("{tname} is knocked Prone"),
                        }
                    } else {
                        format!("{tname} resists")
                    };
                    self.push_log(&format!("{sname} attempts {label} on {tname}{rx}{save_str}: {outcome}."), if success && !immune { "hit" } else { "miss" }, round);
                }
                WebEv::HelpAction { src, target, mode, skill, woke } => {
                    let sname = self.unit_display_name(src).to_string();
                    let tname = self.unit_display_name(target).to_string();
                    let msg = if woke {
                        format!("{sname} uses Help to wake {tname} from sleep.")
                    } else if mode == "attack" {
                        format!("{sname} uses Help to distract {tname} (next ally attack roll has Advantage).")
                    } else {
                        let sk = skill.unwrap_or("ability");
                        format!("{sname} uses Help to assist {tname} ({sk} check Advantage until {sname}'s next turn).")
                    };
                    self.push_log(&msg, "status", round);
                }
                WebEv::ReadyDeclared { actor, trigger_label, prepared_key } => {
                    let who = self.unit_display_name(actor).to_string();
                    let prep = if self.replay_version >= 40 {
                        self.format_ready_prepared(actor, &prepared_key)
                    } else {
                        prepared_key
                    };
                    self.push_log(&format!("{who} takes the Ready action ({trigger_label} -> {prep})."), "status", round);
                }
                WebEv::ReadyFired { actor, trigger_unit, prepared_key } => {
                    let who = self.unit_display_name(actor).to_string();
                    let trig = self.unit_display_name(trigger_unit).to_string();
                    let prep = if self.replay_version >= 40 {
                        self.format_ready_prepared(actor, &prepared_key)
                    } else {
                        prepared_key
                    };
                    self.push_log(&format!("{who} releases their Readied action ({prep}) triggered by {trig}."), "status", round);
                }
                WebEv::TempHpAbsorbed { target, absorbed } => {
                    if self.replay_version >= 40 && absorbed > 0 {
                        let who = self.unit_display_name(target).to_string();
                        self.push_log(&format!("{who}'s Temporary HP absorbs {absorbed} damage."), "status", round);
                    }
                }
                WebEv::TurnUndeadNoTargets { cleric } => {
                    let who = self.unit_display_name(cleric).to_string();
                    self.push_log(&format!("{who} channels divine energy, but no undead are within 30 ft."), "spell", round);
                }
                WebEv::TurnUndeadSave { cleric, target, src_pos, tgt_pos, passed, destroyed, immune_frightened: _, roll_fmt, dc } => {
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[cleric].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("turn_undead"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!(if passed { "miss" } else { "hit" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("destroyed".into(), json!(destroyed));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);

                    let tname = self.unit_display_name(target).to_string();
                    let outcome = if destroyed {
                        "is destroyed"
                    } else if passed {
                        "resists"
                    } else {
                        "fails the save"
                    };
                    self.push_log(&format!("{tname} {outcome} (WIS save {roll_fmt} vs DC {dc})."), "spell", round);
                }
                WebEv::SearUndeadDamage { cleric, target, applied, raw: _, roll_fmt, resisted, immune, vulnerable } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(target) {
                        let cname = self.unit_display_name(cleric).to_string();
                        let tname = self.unit_display_name(target).to_string();
                        let mod_note = if immune { " (immune)" } else if resisted { " (resists)" } else if vulnerable { " (vulnerable)" } else { "" };
                        let roll_note = if roll_fmt.is_empty() { String::new() } else { format!(" ({roll_fmt})") };
                        self.push_log(
                            &format!("{tname} takes {applied} radiant damage from {cname}'s Sear Undead{roll_note}{mod_note}."),
                            if applied > 0 { "hit" } else { "miss" },
                            round,
                        );
                    }
                }
                WebEv::Turned { target, immune_frightened } => {
                    let tname = self.unit_display_name(target).to_string();
                    if self.replay_version >= 40 && immune_frightened {
                        self.push_log(&format!("{tname} is turned (immune to Frightened; Incapacitated only) and flees."), "spell", round);
                    } else {
                        self.push_log(&format!("{tname} is turned and flees."), "spell", round);
                    }
                }
                WebEv::TurnEnded { u, reason } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        let name = self.unit_display_name(u).to_string();
                        self.push_log(&format!("{name} recovers from being turned ({reason})."), "info", round);
                    }
                }
                WebEv::UndeadFortitude { u, pos, success, roll, dc } => {
                    if self.replay_version >= 19 {
                        let name = self.unit_display_name(u);
                        let outcome = if success { "succeeds and stays at 1 HP" } else { "fails" };
                        self.push_log(&format!("{name} {outcome} on Undead Fortitude (CON save {roll} vs DC {dc})."), "status", round);
                    } else {
                        let name = self.unit_display_name(u).to_string();
                        let msg = if success { "keeps it standing at 1 HP" } else { "fails" };
                        self.push_log(&format!("{name}'s Undead Fortitude {msg}."), "info", round);
                    }
                    if success {
                        let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("undead"));
                        m.insert("variant".into(), json!("fortitude"));
                        m.insert("source_id".into(), json!(uid));
                        m.insert("target_id".into(), json!(uid));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!("UNDEAD FORTITUDE"));
                        m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                        m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                        self.push_effect(m);
                    }
                }
                WebEv::StrengthDrain { attacker, target, src_pos, tgt_pos, drain, strength_before, died } => {
                    if self.replay_version >= 19 {
                        let source = self.unit_display_name(attacker);
                        let who = self.unit_display_name(target);
                        let remaining = (strength_before - drain).max(0);
                        let text = format!("{source}'s Strength Drain rolls 1d4 = {drain}, reducing {who}'s Strength from {strength_before} to {remaining}.");
                        self.push_log(&text, "status", round);
                    }
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[attacker].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("undead"));
                    m.insert("variant".into(), json!("strength_drain"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if died { "STR 0".to_string() } else { format!("STR −{drain}") }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::Died { u, pos, monster, reason } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                        continue;
                    }
                    if monster {
                        let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("touch"));
                        m.insert("variant".into(), json!("dissolve"));
                        m.insert("source_id".into(), json!(uid));
                        m.insert("target_id".into(), json!(uid));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!(" "));
                        m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                        m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                        self.push_effect(m);
                    }
                    let name = self.unit_display_name(u).to_string();
                    let msg = match reason.filter(|_| self.replay_version >= 40) {
                        Some(why) => format!("{name} falls dead ({why})."),
                        None => format!("{name} falls dead."),
                    };
                    self.push_log(&msg, "end", round);
                }
                WebEv::DeathSave { u, outcome, .. } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        self.log_death_save(u, outcome, round);
                    }
                }
                WebEv::Unconscious { u } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        let name = self.unit_display_name(u).to_string();
                        self.push_log(&format!("{name} falls unconscious."), "end", round);
                    }
                }
                WebEv::MoveExecuted { u, path } => {
                    if self.concealed_from_heroes(u) { continue; }
                    let cells: Vec<[i32; 2]> = path.iter().map(|&(x, y)| [x, y]).collect();
                    if cells.len() >= 2 && cells[0] != *cells.last().unwrap() {
                        let name = self.unit_display_name(u).to_string();
                        let a = cells[0];
                        let b = *cells.last().unwrap();
                        if self.replay_version >= 19 && !self.fight.as_ref().unwrap().units[u].conscious() {
                            self.push_log(&format!("{name}'s movement ended at [{}, {}].", b[0], b[1]), "info", round);
                        } else {
                            self.push_log(&format!("{name} moves from [{}, {}] to [{}, {}].", a[0], a[1], b[0], b[1]), "info", round);
                        }
                    }
                    let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                    moves.push(json!({"source_id": uid, "path": cells}));
                }
                WebEv::BardicInspirationGranted { src, tgt, src_pos, tgt_pos, die } => {
                    let who = self.unit_display_name(src).to_string();
                    let ally = self.unit_display_name(tgt).to_string();
                    let sides = die.strip_prefix("1d").unwrap_or("6");
                    self.push_log(
                        &format!("{who} grants {ally} Bardic Inspiration ({die}, 1 hour; auto-triggers on an attack or saving throw that misses by 1–{sides})."),
                        "spell",
                        round,
                    );
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("buff"));
                    m.insert("variant".into(), json!("bardic_inspiration"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(format!("INSPIRED ({die})")));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::BardicInspirationSpent { target, pos, roll, die_sides, old_total, new_total, threshold, succeeded, roll_kind } => {
                    let who = self.unit_display_name(target).to_string();
                    let outcome = if succeeded { "turning the failure into a success" } else { "still falling short" };
                    let gap = (threshold - old_total).max(1);
                    let sides = if die_sides > 0 { die_sides } else { 6 };
                    self.push_log(
                        &format!("{who} auto-triggers Bardic Inspiration on {roll_kind} (missed by {gap} ≤ {sides}): +1d{sides}({roll}) raises {old_total} to {new_total} vs {threshold}, {outcome}."),
                        "status",
                        round,
                    );
                    let uid = self.fight.as_ref().unwrap().units[target].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("buff"));
                    m.insert("variant".into(), json!("bardic_inspiration"));
                    m.insert("source_id".into(), json!(uid));
                    m.insert("target_id".into(), json!(uid));
                    m.insert("outcome".into(), json!(if succeeded { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(format!("INSPIRED +{roll}")));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    self.push_effect(m);
                }
                WebEv::CuttingWordsAttack { bard, attacker, target, bard_pos, attacker_pos, roll, old_total, new_total, ac, turned_miss } => {
                    let bname = self.unit_display_name(bard).to_string();
                    let aname = self.unit_display_name(attacker).to_string();
                    let tname = self.unit_display_name(target).to_string();
                    let die = self.fight.as_ref().map(|f| f.units[bard].t.bardic_inspiration_die)
                        .filter(|d| d.sides > 0).map_or_else(|| "1d6".to_string(), |d| d.text());
                    let outcome = if turned_miss { "turning the hit into a miss" } else { "the attack still hits" };
                    let margin = (old_total - ac).max(0);
                    let msg = if self.replay_version >= 40 {
                        format!("{bname} uses Cutting Words against {aname}'s attack on {tname}: −{die}({roll}) lowers {old_total} to {new_total} vs AC {ac} ({outcome}).")
                    } else {
                        format!("{bname} auto-triggers Cutting Words reaction (non-crit hit beat AC by {margin} ≤ 5) against {aname}'s attack on {tname}: −{die}({roll}) lowers {old_total} to {new_total} vs AC {ac} ({outcome}).")
                    };
                    self.push_log(&msg, "status", round);
                    let (bard_id, atk_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[bard].id.clone(), f.units[attacker].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("cutting_words"));
                    m.insert("variant".into(), json!("cutting_words"));
                    m.insert("source_id".into(), json!(bard_id));
                    m.insert("target_id".into(), json!(atk_id));
                    m.insert("outcome".into(), json!(if turned_miss { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("reaction".into(), json!(true));
                    m.insert("text".into(), json!(if turned_miss { format!("CUTTING WORDS −{roll} (MISS)") } else { format!("CUTTING WORDS −{roll}") }));
                    m.insert("source".into(), json!({"x": bard_pos.0, "y": bard_pos.1}));
                    m.insert("target".into(), json!({"x": attacker_pos.0, "y": attacker_pos.1}));
                    self.push_effect(m);
                }
                WebEv::CuttingWordsDamage { bard, attacker, target, bard_pos, target_pos, roll, old_damage, new_damage, shared_roll } => {
                    let bname = self.unit_display_name(bard).to_string();
                    let aname = self.unit_display_name(attacker).to_string();
                    let tname = self.unit_display_name(target).to_string();
                    let die = self.fight.as_ref().map(|f| f.units[bard].t.bardic_inspiration_die)
                        .filter(|d| d.sides > 0).map_or_else(|| "1d6".to_string(), |d| d.text());
                    let scope = if shared_roll {
                        format!("{aname}'s damage roll")
                    } else {
                        format!("{aname}'s damage on {tname}")
                    };
                    let msg = if self.replay_version >= 40 {
                        format!("{bname} uses Cutting Words against {scope}: −{die}({roll}) reduces {old_damage} to {new_damage} damage.")
                    } else {
                        format!("{bname} auto-triggers Cutting Words reaction (lethal damage) against {scope}: −{die}({roll}) reduces {old_damage} to {new_damage} damage.")
                    };
                    self.push_log(&msg, "status", round);
                    let (bard_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[bard].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("cutting_words"));
                    m.insert("variant".into(), json!("cutting_words"));
                    m.insert("source_id".into(), json!(bard_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("reaction".into(), json!(true));
                    m.insert("text".into(), json!(format!("CUTTING WORDS −{roll} DMG")));
                    m.insert("source".into(), json!({"x": bard_pos.0, "y": bard_pos.1}));
                    m.insert("target".into(), json!({"x": target_pos.0, "y": target_pos.1}));
                    self.push_effect(m);
                }
                WebEv::CuttingWordsCheck { bard, roller, bard_pos, roller_pos, roll, old_total, new_total, threshold, turned_fail, check_kind } => {
                    let bname = self.unit_display_name(bard).to_string();
                    let rname = self.unit_display_name(roller).to_string();
                    let die = self.fight.as_ref().map(|f| f.units[bard].t.bardic_inspiration_die)
                        .filter(|d| d.sides > 0).map_or_else(|| "1d6".to_string(), |d| d.text());
                    let outcome = if turned_fail { "turning the success into a failure" } else { "the check still succeeds" };
                    let margin = (old_total - threshold).max(0);
                    let msg = if self.replay_version >= 40 {
                        format!("{bname} uses Cutting Words against {rname}'s {check_kind}: −{die}({roll}) lowers {old_total} to {new_total} vs DC {threshold} ({outcome}).")
                    } else {
                        format!("{bname} auto-triggers Cutting Words reaction (check beat DC by {margin} ≤ 5) against {rname}'s {check_kind}: −{die}({roll}) lowers {old_total} to {new_total} vs DC {threshold} ({outcome}).")
                    };
                    self.push_log(&msg, "status", round);
                    let (bard_id, roller_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[bard].id.clone(), f.units[roller].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("cutting_words"));
                    m.insert("variant".into(), json!("cutting_words"));
                    m.insert("source_id".into(), json!(bard_id));
                    m.insert("target_id".into(), json!(roller_id));
                    m.insert("outcome".into(), json!(if turned_fail { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("reaction".into(), json!(true));
                    m.insert("text".into(), json!(if turned_fail { format!("CUTTING WORDS −{roll} (FAIL)") } else { format!("CUTTING WORDS −{roll}") }));
                    m.insert("source".into(), json!({"x": bard_pos.0, "y": bard_pos.1}));
                    m.insert("target".into(), json!({"x": roller_pos.0, "y": roller_pos.1}));
                    self.push_effect(m);
                }
                WebEv::FaerieFireTarget { caster, target, src_pos, tgt_pos, dc, roll_fmt, outlined } => {
                    if !outlined && self.concealed_from_heroes(target) {
                        continue;
                    }
                    let cname = self.unit_display_name(caster).to_string();
                    let tname = self.unit_display_name(target).to_string();
                    if outlined {
                        let msg = if roll_fmt == "0 = 1" || roll_fmt.is_empty() {
                            format!("{tname} automatically fails its DEX save against {cname}'s Faerie Fire (vs DC {dc}) and is outlined in dim light (no Invisible benefit; attacks against it have Advantage).")
                        } else {
                            format!("{tname} fails its DEX save against {cname}'s Faerie Fire ({roll_fmt} vs DC {dc}) and is outlined in dim light (no Invisible benefit; attacks against it have Advantage).")
                        };
                        self.push_log(&msg, "hit", round);
                    } else {
                        self.push_log(
                            &format!("{tname} succeeds on its DEX save against {cname}'s Faerie Fire ({roll_fmt} vs DC {dc})."),
                            "miss",
                            round,
                        );
                    }
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[caster].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("faerie_fire"));
                    m.insert("variant".into(), json!("faerie_fire"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!(if outlined { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("save".into(), json!(if outlined { "failed" } else { "made" }));
                    m.insert("text".into(), json!(if outlined { "FAERIE FIRE" } else { "RESISTS" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    if !area_attached {
                        if let Some((aim, ref cells)) = area_data {
                            area_attached = true;
                            m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                        }
                    }
                    self.push_effect(m);
                }
                WebEv::SeeInvisibilityCast { caster, pos } => {
                    let cname = self.unit_display_name(caster).to_string();
                    self.push_log(
                        &format!("{cname} now sees Invisible creatures as if they were visible (1 hour, no concentration)."),
                        "spell",
                        round,
                    );
                    let cid = self.fight.as_ref().unwrap().units[caster].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("buff"));
                    m.insert("variant".into(), json!("see_invisibility"));
                    m.insert("source_id".into(), json!(cid));
                    m.insert("target_id".into(), json!(cid));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("SEE INVISIBILITY"));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    self.push_effect(m);
                }
                WebEv::NpcAreaAbilityUse { src, label } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} uses {label}."), "hit", round);
                    }
                }
                WebEv::NpcAreaAbilityTarget { src, tgt, src_pos, tgt_pos, label, save, save_info, dt, dmg_roll_fmt, applied_damage, resisted, immune, vulnerable, speed_penalty } if self.replay_version >= 40 => {
                    let hide_tgt = self.concealed_from_heroes(tgt) && !self.concealed_from_heroes(src);
                    let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                    let tgt_name = if hide_tgt { "Something unseen".to_string() } else { self.unit_display_name(tgt).to_string() };
                    let verb = match save {
                        SaveOutcome::Made => "makes its save",
                        SaveOutcome::Failed => "fails its save",
                        SaveOutcome::AutomaticFailure => "automatically fails its save",
                    };
                    let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                    let dmg_note = dt.map(|ty| {
                        let roll = dmg_roll_fmt.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                        let mod_note = if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 40 && vulnerable { " (vulnerable)" } else { "" };
                        format!(" and takes {applied_damage} {} damage{roll}{mod_note}", ty.name())
                    }).unwrap_or_default();
                    let speed_note = speed_penalty.map(|p| format!(" and loses {p} ft of speed")).unwrap_or_default();
                    self.push_log(
                        &format!("{tgt_name} {verb}{sinfo} against {src_name}'s {label}{dmg_note}{speed_note}."),
                        if applied_damage > 0 || speed_penalty.is_some() { "hit" } else { "miss" },
                        round,
                    );
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if self.replay_version >= 40 { "steam" } else { "burning_hands" }));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), if hide_tgt { Value::Null } else { json!(tgt_id) });
                    m.insert("outcome".into(), json!(if applied_damage > 0 { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(applied_damage.max(0)));
                    m.insert("damage_type".into(), json!(dt.map_or("", |d| d.name())));
                    m.insert("attack".into(), json!(label));
                    m.insert("save".into(), json!(if save == SaveOutcome::Made { "made" } else { "failed" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    if !area_attached {
                        if let Some((aim, ref cells)) = area_data {
                            area_attached = true;
                            m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                        }
                    }
                    self.push_effect(m);
                }
                WebEv::DeathBurstUse { src } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} erupts in a Death Burst!"), "hit", round);
                    }
                }
                WebEv::DeathBurstTarget { src, tgt, src_pos, tgt_pos, save, save_info, dt, dmg_roll_fmt, applied_damage, resisted, immune, vulnerable } if self.replay_version >= 40 => {
                    let hide_tgt = self.concealed_from_heroes(tgt) && !self.concealed_from_heroes(src);
                    let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                    let tgt_name = if hide_tgt { "Something unseen".to_string() } else { self.unit_display_name(tgt).to_string() };
                    let verb = match save {
                        SaveOutcome::Made => "makes its save",
                        SaveOutcome::Failed => "fails its save",
                        SaveOutcome::AutomaticFailure => "automatically fails its save",
                    };
                    let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                    let dmg_note = dt.map(|ty| {
                        let roll = dmg_roll_fmt.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                        let mod_note = if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 40 && vulnerable { " (vulnerable)" } else { "" };
                        format!(" and takes {applied_damage} {} damage{roll}{mod_note}", ty.name())
                    }).unwrap_or_default();
                    self.push_log(
                        &format!("{tgt_name} {verb}{sinfo} against {src_name}'s Death Burst{dmg_note}."),
                        if applied_damage > 0 { "hit" } else { "miss" },
                        round,
                    );
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if self.replay_version >= 40 { "fireball_burst" } else { "fireball" }));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), if hide_tgt { Value::Null } else { json!(tgt_id) });
                    m.insert("outcome".into(), json!(if applied_damage > 0 { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(applied_damage.max(0)));
                    m.insert("damage_type".into(), json!(dt.map_or("", |d| d.name())));
                    m.insert("attack".into(), json!("death_burst"));
                    m.insert("save".into(), json!(if save == SaveOutcome::Made { "made" } else { "failed" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::NpcTeleport { src, label, from, to } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} uses {label} from [{}, {}] to [{}, {}].", from.0, from.1, to.0, to.1), "info", round);
                        let uid = self.fight.as_ref().unwrap().units[src].id.clone();
                        moves.push(json!({"source_id": uid, "path": [[from.0, from.1], [to.0, to.1]]}));
                    }
                }
                WebEv::LuringSong { src, outcomes, .. } if self.replay_version >= 40 => {
                    let src_name = if self.concealed_from_heroes(src) { "Something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                    self.push_log(&format!("{src_name} sings a Luring Song."), "spell", round);
                    for (t, save, save_info, immune) in outcomes {
                        if self.concealed_from_heroes(t) {
                            continue;
                        }
                        let tname = self.unit_display_name(t).to_string();
                        if immune {
                            self.push_log(&format!("{tname} is immune to Charmed against {src_name}'s Luring Song."), "miss", round);
                        } else {
                            let verb = if save == SaveOutcome::Made { "makes its save" } else { "fails its save" };
                            let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                            let effect = if save == SaveOutcome::Made {
                                " (immune for 24 hours)"
                            } else {
                                " and is Charmed and Incapacitated"
                            };
                            self.push_log(&format!("{tname} {verb}{sinfo} against {src_name}'s Luring Song{effect}."), if save == SaveOutcome::Made { "miss" } else { "status" }, round);
                        }
                    }
                }
                WebEv::LuringSongRepeatSave { tgt, harpy, dc, passed, roll_fmt } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt).to_string();
                        let hname = if self.concealed_from_heroes(harpy) { "something unseen".to_string() } else { self.unit_display_name(harpy).to_string() };
                        let verb = if passed { "succeeds on" } else { "fails" };
                        let effect = if passed { "and breaks free (immune for 24 hours)" } else { "and remains Charmed and Incapacitated" };
                        self.push_log(&format!("{who} {verb} its WIS save ({roll_fmt} vs DC {dc}) against {hname}'s Luring Song {effect}."), if passed { "info" } else { "status" }, round);
                    }
                }
                WebEv::VileAppearanceSave { source, victim, dc, passed, roll_fmt } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(victim) {
                        let who = self.unit_display_name(victim).to_string();
                        let src_name = if self.concealed_from_heroes(source) { "something unseen".to_string() } else { self.unit_display_name(source).to_string() };
                        let verb = if passed { "succeeds on" } else { "fails" };
                        let effect = if passed { "and is immune to its Vile Appearance for 24 hours" } else { "and is Frightened until the start of its next turn" };
                        self.push_log(&format!("{who} {verb} its WIS save ({roll_fmt} vs DC {dc}) against {src_name}'s Vile Appearance {effect}."), if passed { "miss" } else { "status" }, round);
                    }
                }
                WebEv::ConsumeLifeHeal { src, roll_fmt, healed } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} regains {healed} HP from Consume Life ({roll_fmt})."), "heal", round);
                    }
                }
                WebEv::OnHitSave { src, tgt, attack_name, ability, dc, passed, roll_fmt, condition } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        let atk = present_text::title_words(attack_name);
                        let verb = if passed { "makes its" } else { "fails its" };
                        let eff = if passed { String::new() } else { format!(" and is {condition}") };
                        self.push_log(
                            &format!("{tgt_name} {verb} {} save ({roll_fmt} vs DC {dc}) against {src_name}'s {atk}{eff}.", ability.label()),
                            if passed { "miss" } else { "status" },
                            round,
                        );
                    }
                }
                WebEv::StatusEffectApplied { src, tgt, message } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let resolved = message.replace("{src}", &src_name);
                        self.push_log(&format!("{tgt_name} {resolved}."), "status", round);
                    }
                }
                WebEv::CharmEnded { target, source } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(target) {
                        let tname = self.unit_display_name(target).to_string();
                        let sname = if self.concealed_from_heroes(source) { "something unseen".to_string() } else { self.unit_display_name(source).to_string() };
                        self.push_log(&format!("{tname} is no longer Charmed by {sname}."), "info", round);
                    }
                }
                WebEv::SanctuaryEnded { target } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(target) {
                        let tname = self.unit_display_name(target).to_string();
                        self.push_log(&format!("{tname}'s Sanctuary ends."), "status", round);
                    }
                }
                WebEv::Stabilized { src, tgt } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tname = self.unit_display_name(tgt).to_string();
                        let _ = src;
                        self.push_log(&format!("{tname} stabilizes."), "heal", round);
                    }
                }
                WebEv::SpellConditionSave { src, tgt, spell, save, save_info, immune, afflicted, effect } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        if immune {
                            self.push_log(&format!("{tgt_name} is immune to {effect} against {src_name}'s {spell}."), "miss", round);
                        } else {
                            let verb = match save {
                                SaveOutcome::Made => "makes its save",
                                SaveOutcome::Failed => "fails its save",
                                SaveOutcome::AutomaticFailure => "automatically fails its save",
                            };
                            let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                            let eff = if afflicted { format!(" and is {effect}") } else { String::new() };
                            self.push_log(
                                &format!("{tgt_name} {verb}{sinfo} against {src_name}'s {spell}{eff}."),
                                if afflicted { "status" } else { "miss" },
                                round,
                            );
                        }
                    }
                }
                WebEv::SpellRiderNote { tgt, message, .. } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tname = self.unit_display_name(tgt).to_string();
                        self.push_log(&format!("{tname} {message}."), "status", round);
                    }
                }
                WebEv::PfegWarded { tgt, src, condition } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tname = self.unit_display_name(tgt).to_string();
                        let sname = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        self.push_log(&format!("{tname}'s Protection from Evil and Good wards off {condition} from {sname}."), "info", round);
                    }
                }
                WebEv::AidApplied { tgt, bonus, hp_after, max_hp, revived } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tname = self.unit_display_name(tgt).to_string();
                        let msg = if revived {
                            format!("{tname} gains +{bonus} max HP from Aid and regains consciousness ({hp_after}/{max_hp} HP).")
                        } else {
                            format!("{tname} gains +{bonus} HP and max HP from Aid ({hp_after}/{max_hp} HP).")
                        };
                        self.push_log(&msg, "heal", round);
                    }
                }
                WebEv::RechargeRoll { src, ability, roll, min_roll, recharged } if self.replay_version >= 40 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        let outcome = if recharged { "recharged!" } else { "still spent." };
                        self.push_log(&format!("{name} rolls d6({roll}) to recharge {ability} (needs {min_roll}+) — {outcome}"), "info", round);
                    }
                }
                _ => {}
            }
        }
        if !area_attached {
            if self.replay_version >= 40 {
                if let Some((aim, cells)) = area_data {
                    let (style, text) = match act {
                        Act::Spell(c) => match c.spell {
                            SpellId::Fireball => ("fireball_burst", "FIREBALL"),
                            SpellId::LightningBolt | SpellId::CallLightning => ("lightning", c.spell.name()),
                            SpellId::HypnoticPattern => ("faerie_fire", "HYPNOTIC PATTERN"),
                            SpellId::Entangle => ("entangle", "ENTANGLE"),
                            SpellId::FogCloud => ("fog_cloud", "FOG CLOUD"),
                            SpellId::Sleep => ("sleep", "SLEEP"),
                            SpellId::IceKnife => ("ice_knife", "ICE KNIFE"),
                            SpellId::BurningHands => ("burning_hands", "BURNING HANDS"),
                            SpellId::FaerieFire => ("faerie_fire", "FAERIE FIRE"),
                            SpellId::Thunderwave => ("thunderwave", "THUNDERWAVE"),
                            SpellId::Shatter => ("shatter", "SHATTER"),
                            SpellId::AcidSplash => ("acid_splash", "ACID SPLASH"),
                            _ => ("buff", c.spell.name()),
                        },
                        Act::NpcAreaAbility { idx, .. } => ("steam", self.fight.as_ref().unwrap().units[action_src].t.area_abilities[*idx].label),
                        Act::LandsAid { .. } => ("lands_aid", "LAND'S AID"),
                        Act::DragonsBreathExhale => ("dragons_breath", "DRAGON'S BREATH"),
                        Act::CallLightningBolt { .. } => ("lightning", "CALL LIGHTNING"),
                        _ => ("buff", "AREA"),
                    };
                    let unit = &self.fight.as_ref().unwrap().units[action_src];
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(style));
                    m.insert("variant".into(), json!("area_cast"));
                    m.insert("source_id".into(), json!(unit.id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(text));
                    m.insert("source".into(), json!({"x": unit.pos.0, "y": unit.pos.1}));
                    m.insert("target".into(), json!({"x": aim.0, "y": aim.1}));
                    m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                    self.push_effect(m);
                }
            } else if let (Act::Spell(c), Some((aim, ref cells))) = (act, &area_data) {
                if c.spell == SpellId::FaerieFire {
                    let (src_id, src_pos) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[action_src].id.clone(), f.units[action_src].pos)
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("faerie_fire"));
                    m.insert("variant".into(), json!("faerie_fire"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(null));
                    m.insert("outcome".into(), json!("miss"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("FAERIE FIRE"));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": aim.0, "y": aim.1}));
                    m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                    self.push_effect(m);
                }
            }
        }
        (moves, blind_hit_target)
    }

    pub(super) fn record_action(
        &mut self,
        src: usize,
        act: &Act,
        exhale_aim: Option<Pos>,
        blind_hit_target: Option<usize>,
        before: Value,
        first_effect: i64,
        moves: Vec<Value>,
        opportunity: bool,
    ) {
        // 1. `_glare_effects`: failed save on a `save_attack` with `no_damage` (Dreadful Glare)
        if let Act::Attack { atk, target, .. } = *act {
            let (is_glare, atk_name, sp, tp, frightened, src_id, tgt_id, t_display) = {
                let f = self.fight.as_ref().unwrap();
                let def = &f.units[src].t.attacks[atk];
                (
                    def.save_attack.is_some() && def.no_damage,
                    def.name,
                    f.units[src].pos,
                    f.units[target].pos,
                    f.units[target].has(St::Frightened),
                    f.units[src].id.clone(),
                    f.units[target].id.clone(),
                    self.unit_display_name(target).to_string(),
                )
            };
            if is_glare {
                let already_shown = self.effects.iter().any(|e| {
                    e.get("id").and_then(Value::as_i64).unwrap_or(0) > first_effect
                        && e.get("attack").and_then(Value::as_str) == Some(atk_name)
                        && e.get("target_id").and_then(Value::as_str) == Some(tgt_id.as_str())
                });
                if !already_shown {
                    let style = if atk_name == "dreadful_glare" { "dreadful_glare" } else { "generic" };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(style));
                    m.insert("attack".into(), json!(atk_name));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("save".into(), json!("failed"));
                    m.insert("text".into(), json!(if frightened { "FRIGHTENED" } else { "SAVE FAILED" }));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("source".into(), json!({"x": sp.0, "y": sp.1}));
                    m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
                    self.push_effect(m);
                    let r = self.current_round();
                    let extra = if frightened { " and is frightened" } else { "" };
                    self.push_log(
                        &format!("{t_display} fails the save against {}{extra}.", atk_name.replace('_', " ")),
                        "hit",
                        r,
                    );
                }
            }
        }

        // 2. `_flourish` (`UndeadWebArena._flourish`)
        self.emit_flourishes(src, act, first_effect);

        // 3. `_ff_flourish` (`FFArena._ff_flourish`)
        self.emit_ff_flourishes(src, act);

        // 4. `_condition_flourishes` (`UndeadWebArena._condition_flourishes`)
        self.emit_condition_flourishes(&before);

        if self.replay_version >= 40 && !self.concealed_from_heroes(src) {
            self.emit_action_cue(src, act, first_effect);
        }

        // 5. Assemble record (`Arena._record_action` + `FFArena._record_action`)
        self.action_counter += 1;
        let mut rec_effects: Vec<Value> = self
            .effects
            .iter()
            .filter(|e| e.get("id").and_then(Value::as_i64).unwrap_or(0) > first_effect)
            .cloned()
            .collect();
        if !self.pending_effects.is_empty() {
            let mut combined = std::mem::take(&mut self.pending_effects);
            combined.extend(rec_effects);
            rec_effects = combined;
        }
        if opportunity {
            for eff in &mut rec_effects {
                if let Some(obj) = eff.as_object_mut() {
                    obj.insert("opportunity".into(), json!(true));
                }
            }
        }

        let descriptor = self.describe_candidate(src, act, exhale_aim, blind_hit_target);
        let mut draws = self.drain_record_draws();
        if self.replay_version >= 19
            && ((matches!(
                act,
                Act::BlindAttack { .. }
                    | Act::BlindTwoWeaponAttack { .. }
                    | Act::BlindMartialArtsUnarmed { .. }
                    | Act::BlindFlurryOfBlows { .. }
                    | Act::SacredBlindAttack { .. }
            ) && blind_hit_target.is_none())
                || self.concealed_from_heroes(src))
        {
            draws.clear();
        }
        let src_id = self.fight.as_ref().unwrap().units[src].id.clone();
        let after = self.presentation_snapshot();

        let mut rec = Map::new();
        rec.insert("id".into(), json!(self.action_counter));
        rec.insert("revision".into(), json!(self.revision + 1));
        rec.insert("kind".into(), json!(act.kind()));
        rec.insert("source_id".into(), json!(src_id));
        rec.insert("effects".into(), json!(rec_effects));
        rec.insert("moves".into(), json!(moves));
        rec.insert("before".into(), before);
        rec.insert("after".into(), after);
        rec.insert("descriptor".into(), json!(descriptor));
        rec.insert("draws".into(), json!(draws));
        if opportunity {
            rec.insert("opportunity".into(), json!(true));
        }
        if self.timeline.len() >= MAX_TIMELINE {
            self.timeline.pop_front();
        }
        self.timeline.push_back(Value::Object(rec));
    }

    pub(super) fn describe_candidate(&self, src: usize, act: &Act, exhale_aim: Option<Pos>, blind_hit_target: Option<usize>) -> String {
        if let (Act::DragonsBreathExhale, Some((x, y))) = (act, exhale_aim) {
            return format!("dragons_breath_exhale:@{x},{y}");
        }
        if let (Act::BlindAttack { atk, .. }, Some(tgt)) = (act, blind_hit_target) {
            if !(self.replay_version >= 19 && self.concealed_from_heroes(tgt)) {
                let f = self.fight.as_ref().unwrap();
                let def = &f.units[src].t.attacks[*atk];
                let thrown = if def.thrown { ":thrown" } else { "" };
                return format!("attack:{}{thrown}:>{}", def.name, f.units[tgt].id);
            }
        }
        self.fight.as_ref().unwrap().describe(src, act)
    }

    pub(super) fn emit_flourishes(&mut self, src: usize, act: &Act, first_effect: i64) {
        let mut buff_list: Vec<(usize, &'static str, String)> = Vec::new();
        if let Act::Spell(c) = act {
            let buff_txt = match c.spell {
                SpellId::Bless => Some(("bless", "BLESSED")),
                SpellId::Aid => Some(("aid", "AID +5")),
                SpellId::ShieldOfFaith => Some(("shield_of_faith", "SHIELDED")),
                SpellId::Sanctuary => Some(("sanctuary", "SANCTUARY")),
                SpellId::ProtectionFromEvilAndGood => Some(("protection_from_evil_and_good", "WARDED")),
                SpellId::Blur => Some(("blur", "BLUR")),
                SpellId::LesserRestoration => Some(("lesser_restoration", "CLEANSED")),
                SpellId::BeaconOfHope => Some(("beacon_of_hope", "HOPE")),
                SpellId::ProtectionFromEnergy => Some(("protection_from_energy", "WARDED")),
                _ => None,
            };
            if let Some((variant, text)) = buff_txt {
                let tgts: Vec<usize> = if c.targets.is_empty() { vec![src] } else { c.targets.clone() };
                for t in tgts {
                    buff_list.push((t, variant, text.to_string()));
                }
            }
            if c.spell == SpellId::Command {
                let (src_id, sp) = {
                    let f = self.fight.as_ref().unwrap();
                    (f.units[src].id.clone(), f.units[src].pos)
                };
                for &t in &c.targets {
                    let (tgt_id, tp) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[t].id.clone(), f.units[t].pos)
                    };
                    let shown = self.effects.iter().any(|e| {
                        e.get("id").and_then(Value::as_i64).unwrap_or(0) > first_effect
                            && e.get("style").and_then(Value::as_str) == Some("command")
                            && e.get("target_id").and_then(Value::as_str) == Some(tgt_id.as_str())
                    });
                    if !shown {
                        if self.replay_version >= 19 {
                            let caster = self.unit_display_name(src);
                            let target = self.unit_display_name(t);
                            self.push_log(&format!("{target} fails its save against {caster}'s Command."), "spell", self.current_round());
                        }
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("command"));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!("GROVEL"));
                        m.insert("source_id".into(), json!(src_id));
                        m.insert("target_id".into(), json!(tgt_id));
                        m.insert("source".into(), json!({"x": sp.0, "y": sp.1}));
                        m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
                        self.push_effect(m);
                    }
                }
            }
            if let Some(mm) = c.mm {
                let txt = mm.key().replace("_spell", "").to_uppercase();
                buff_list.push((src, "metamagic", txt));
            }
        }
        if matches!(act, Act::InnateSorcery) {
            buff_list.push((src, "innate_sorcery", "INNATE SORCERY".to_string()));
        }
        if matches!(act, Act::ActionSurge) {
            buff_list.push((src, "action_surge", "ACTION SURGE".to_string()));
        }
        if matches!(act, Act::Move(_)) && self.fight.as_ref().unwrap().is_turned(src) {
            let cleric = self.nearest_cleric(src);
            let (cid, cp, tid, tp) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[cleric].id.clone(), f.units[cleric].pos, f.units[src].id.clone(), f.units[src].pos)
            };
            let mut m = Map::new();
            m.insert("type".into(), json!("attack"));
            m.insert("style".into(), json!("touch"));
            m.insert("variant".into(), json!("flee"));
            m.insert("source_id".into(), json!(cid));
            m.insert("target_id".into(), json!(tid));
            m.insert("outcome".into(), json!("hit"));
            m.insert("amount".into(), json!(0));
            m.insert("text".into(), json!("FLEES"));
            m.insert("source".into(), json!({"x": cp.0, "y": cp.1}));
            m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
            self.push_effect(m);
        }

        let (src_id, sp) = {
            let f = self.fight.as_ref().unwrap();
            (f.units[src].id.clone(), f.units[src].pos)
        };
        for (entity, variant, text) in buff_list {
            let (tgt_id, tp) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[entity].id.clone(), f.units[entity].pos)
            };
            let mut m = Map::new();
            m.insert("type".into(), json!("attack"));
            m.insert("style".into(), json!("buff"));
            m.insert("variant".into(), json!(variant));
            m.insert("source_id".into(), json!(src_id));
            m.insert("target_id".into(), json!(tgt_id));
            m.insert("outcome".into(), json!("hit"));
            m.insert("amount".into(), json!(0));
            m.insert("text".into(), json!(text));
            m.insert("source".into(), json!({"x": sp.0, "y": sp.1}));
            m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
            self.push_effect(m);
        }
    }

    pub(super) fn emit_ff_flourishes(&mut self, src: usize, act: &Act) {
        let mut items: Vec<(usize, &'static str, &'static str)> = Vec::new();
        if let Act::Spell(c) = act {
            if c.spell == SpellId::MageArmor {
                let tgts: Vec<usize> = if c.targets.is_empty() { vec![src] } else { c.targets.clone() };
                for t in tgts {
                    items.push((t, "mage_armor", "MAGE ARMOR"));
                }
            }
            if self.replay_version >= 19 && c.spell == SpellId::Invisibility {
                let tgts: Vec<usize> = if c.targets.is_empty() { vec![src] } else { c.targets.clone() };
                for t in tgts {
                    if !self.concealed_from_heroes(t) {
                        let who = self.unit_display_name(t).to_string();
                        self.push_log(&format!("{who} becomes invisible."), "status", self.current_round());
                        items.push((t, "invisibility", "INVISIBLE"));
                    }
                }
            }
        }
        if !(self.replay_version >= 19 && self.concealed_from_heroes(src)) {
            match act {
                Act::Dodge => items.push((src, "dodge", "DODGE")),
                Act::Dash => items.push((src, "dash", "DASH")),
                Act::DashBonus => items.push((src, "dash_bonus", "DASH")),
                Act::SteadyAim => items.push((src, "steady_aim", "STEADY AIM")),
                Act::AdrenalineRush => items.push((src, "adrenaline_rush", "ADRENALINE")),
                Act::Disengage => items.push((src, "disengage", "DISENGAGE")),
                Act::DisengageBonus => items.push((src, "disengage_bonus", "DISENGAGE")),
                Act::HideBonus => items.push((src, "hide_bonus", "HIDE")),
                Act::Stand => items.push((src, "stand", "STAND")),
                Act::Rage => items.push((src, "rage", "RAGE")),
                Act::ExtendRage => items.push((src, "extend_rage", "RAGE")),
                Act::RecklessAttack => items.push((src, "reckless_attack", "RECKLESS")),
                Act::NpcVanish if self.replay_version >= 19 => {
                    let who = self.unit_display_name(src).to_string();
                    self.push_log(&format!("{who} vanishes from sight."), "status", self.current_round());
                    items.push((src, "invisibility", "INVISIBLE"));
                }
                Act::PatientDefenseDisengage if self.replay_version >= 40 => {
                    items.push((src, "disengage_bonus", "DISENGAGE"));
                }
                Act::PatientDefenseDodge if self.replay_version >= 40 => {
                    items.push((src, "dodge", "PATIENT DEFENSE"));
                }
                Act::StepOfTheWindDash if self.replay_version >= 40 => {
                    items.push((src, "dash_bonus", "DASH"));
                }
                Act::StepOfTheWindDisengageDash if self.replay_version >= 40 => {
                    items.push((src, "dash_bonus", "STEP OF THE WIND"));
                }
                Act::UncannyMetabolism if self.replay_version >= 40 => {
                    items.push((src, "uncanny_metabolism", "FOCUS"));
                }
                Act::HexTransfer { .. } if self.replay_version >= 40 => {
                    items.push((src, "hex", "HEX"));
                }
                Act::MoveHuntersMark { .. } if self.replay_version >= 40 => {
                    items.push((src, "hunters_mark", "HUNTER'S MARK"));
                }
                _ => {}
            }
        }
        let (src_id, sp) = {
            let f = self.fight.as_ref().unwrap();
            (f.units[src].id.clone(), f.units[src].pos)
        };
        for (entity, variant, text) in items {
            let (tgt_id, tp) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[entity].id.clone(), f.units[entity].pos)
            };
            let mut m = Map::new();
            m.insert("type".into(), json!("attack"));
            m.insert("style".into(), json!("buff"));
            m.insert("variant".into(), json!(variant));
            m.insert("source_id".into(), json!(src_id));
            m.insert("target_id".into(), json!(tgt_id));
            m.insert("outcome".into(), json!("hit"));
            m.insert("amount".into(), json!(0));
            m.insert("text".into(), json!(text));
            m.insert("source".into(), json!({"x": sp.0, "y": sp.1}));
            m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
            self.push_effect(m);
        }
    }

    /// Show actions that have no damage, healing or existing flourish. The cue
    /// declares the action taken. Actual saves, HP and conditions have their own events.
    pub(super) fn emit_action_cue(&mut self, src: usize, act: &Act, first_effect: i64) {
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[src];
        if self.effects.iter().rev().take_while(|e| e["id"].as_i64().unwrap_or_default() > first_effect)
            .any(|e| e["source_id"].as_str() == Some(unit.id.as_str()))
        {
            return;
        }
        let (style, name, target) = match act {
            Act::Spell(c) => {
                let style = match c.spell {
                    SpellId::MistyStep => "teleport",
                    SpellId::ProduceFlame => "firebolt",
                    SpellId::Shillelagh | SpellId::Barkskin | SpellId::Longstrider => "entangle",
                    _ => "buff",
                };
                (style, c.spell.name().to_owned(), c.targets.first().copied())
            }
            Act::WildShape { form_idx } => {
                let name = unit.t.wild_shape_forms.get(*form_idx).map(|s| present_text::title_words(s)).unwrap_or_else(|| "Wild Shape".into());
                ("wild_shape", name, None)
            }
            Act::RevertWildShape => ("wild_shape", "REVERT WILD SHAPE".into(), None),
            Act::NpcTeleport { idx, .. } => ("teleport", present_text::title_words(unit.t.teleports[*idx].name), None),
            Act::NpcAreaAbility { idx, .. } => ("buff", present_text::title_words(unit.t.area_abilities[*idx].name), None),
            Act::LuringSong => ("vicious_mockery", "LURING SONG".into(), None),
            Act::CreateSpellSlot { .. } | Act::ConvertSpellSlot { .. } => ("buff", "FONT OF MAGIC".into(), None),
            Act::FontOfInspiration { .. } => ("buff", "FONT OF INSPIRATION".into(), None),
            Act::WildResurgence { .. } => ("wild_shape", "WILD RESURGENCE".into(), None),
            Act::FirstAid { target } | Act::FirstAidBonus { target } => ("buff", "FIRST AID".into(), Some(*target)),
            Act::ShakeAwake { target } => ("buff", "SHAKE AWAKE".into(), Some(*target)),
            Act::DropGrapple { target } => ("buff", "RELEASE GRAPPLE".into(), Some(*target)),
            _ => return,
        };
        let aim = &f.units[target.unwrap_or(src)];
        let m = json!({
            "type": "attack", "style": style, "variant": "action_cue", "outcome": "hit", "amount": 0,
            "text": name.to_uppercase(), "source_id": unit.id, "target_id": aim.id,
            "source": {"x": unit.pos.0, "y": unit.pos.1}, "target": {"x": aim.pos.0, "y": aim.pos.1},
        });
        self.push_effect(m.as_object().unwrap().clone());
    }

    pub(super) fn emit_condition_flourishes(&mut self, before: &Value) {
        let mut had: HashMap<String, HashSet<String>> = HashMap::new();
        if let Some(arr) = before.get("units").and_then(Value::as_array) {
            for u in arr {
                if let Some(id) = u.get("id").and_then(Value::as_str) {
                    let set: HashSet<String> = u
                        .get("conditions")
                        .and_then(Value::as_array)
                        .map(|cs| cs.iter().filter_map(Value::as_str).map(str::to_string).collect())
                        .unwrap_or_default();
                    had.insert(id.to_string(), set);
                }
            }
        }
        let order: Vec<usize> = self.fight.as_ref().unwrap().order.clone();
        for u in order {
            if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                continue;
            }
            let (uid, pos, is_paralyzed) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[u].id.clone(), f.units[u].pos, f.units[u].has(St::Paralyzed))
            };
            let prev = had.get(&uid);
            if is_paralyzed && !prev.map_or(false, |s| s.contains("paralyzed")) {
                let mut m = Map::new();
                m.insert("type".into(), json!("attack"));
                m.insert("style".into(), json!("undead"));
                m.insert("variant".into(), json!("paralyzed"));
                m.insert("source_id".into(), json!(uid));
                m.insert("target_id".into(), json!(uid));
                m.insert("outcome".into(), json!("hit"));
                m.insert("amount".into(), json!(0));
                m.insert("text".into(), json!("PARALYZED"));
                m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                self.push_effect(m);
            }
        }
    }

}

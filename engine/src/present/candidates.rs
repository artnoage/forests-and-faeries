use std::collections::{HashSet, VecDeque};

use serde_json::{json, Map, Value};

use crate::content::SpellId;
use crate::effects::EffKey;
use crate::engine::{Act, Fight, St};
use crate::map::Pos;
use crate::present_text;
use crate::spells::Cast;

use super::*;

impl WebArena {
    // ------------------------------------------------------------------
    // Human Candidate List (`FFArena._build_candidates`)
    // ------------------------------------------------------------------

    pub(super) fn movement_candidates(&self, actor: usize) -> Vec<Act> {
        let f = self.fight.as_ref().unwrap();
        let budget = f.units[actor].available_movement().div_euclid(5);
        if budget <= 0 || f.units[actor].riding.is_some() {
            return Vec::new();
        }
        if self.replay_version >= 19 {
            let masked = if self.replay_version >= 19 && f.units[actor].team == 0 {
                (0..f.units.len()).filter(|&i| self.concealed_from_heroes(i)).fold(0, |m, i| m | 1 << i)
            } else { 0 };
            return crate::batch::movement_paths(f, actor, masked, false, None).into_iter().map(Act::Move).collect();
        }
        let origin = f.units[actor].pos;
        let mut results: Vec<Vec<Pos>> = Vec::new();

        // 1. Native 8-neighbour one-step moves (`autobuild(MoveAction)`)
        for dx in -1..=1 {
            for dy in -1..=1 {
                if dx == 0 && dy == 0 {
                    continue;
                }
                let next = (origin.0 + dx, origin.1 + dy);
                if !self.bidir_passable(f, actor, origin, next) || !f.placeable(actor, next) {
                    continue;
                }
                let trial = [origin, next];
                let (moves, _) = f.compute_actual_moves(actor, &trial, budget);
                if moves.len() > 1 {
                    results.push(moves);
                }
            }
        }

        // 2. Cardinal BFS (`(0, -1), (-1, 0), (1, 0), (0, 1)`) keeping distinct paths
        let mut queue: VecDeque<Vec<Pos>> = VecDeque::new();
        let mut visited: HashSet<Pos> = HashSet::new();
        queue.push_back(vec![origin]);
        visited.insert(origin);

        while let Some(path) = queue.pop_front() {
            let (x, y) = *path.last().unwrap();
            for (dx, dy) in [(0, -1), (-1, 0), (1, 0), (0, 1)] {
                let (nx, ny) = (x + dx, y + dy);
                if visited.contains(&(nx, ny)) || !f.grid.in_bounds(nx, ny) {
                    continue;
                }
                if !self.bidir_passable(f, actor, (x, y), (nx, ny)) || !f.placeable(actor, (nx, ny)) {
                    continue;
                }
                let mut trial = path.clone();
                trial.push((nx, ny));
                let (actual, _) = f.compute_actual_moves(actor, &trial, budget);
                if actual != trial {
                    continue;
                }
                visited.insert((nx, ny));
                if !results.iter().any(|r| r == &trial) {
                    results.push(trial.clone());
                }
                queue.push_back(trial);
            }
        }

        results.into_iter().map(Act::Move).collect()
    }

    pub(super) fn bidir_passable(&self, f: &Fight, actor: usize, from: Pos, to: Pos) -> bool {
        f.grid.in_bounds(to.0, to.1) && f.passable(actor, to) && f.passable(actor, from)
    }

    pub(super) fn build_candidates(&mut self) {
        if self.cache_revision == Some(self.revision) {
            return;
        }
        self.candidates.clear();
        self.action_views.clear();
        self.areas.clear();
        self.cache_revision = Some(self.revision);
        if self.in_setup || self.finished {
            return;
        }
        let Some(f_ref) = &self.fight else { return };
        let actor = self.acting_unit(f_ref);
        if self.replay_version >= 19 && self.concealed_from_heroes(actor) {
            return;
        }

        let mut raw_cands: Vec<HumanCandidate> = Vec::new();
        let incap = self.fight.as_ref().unwrap().units[actor].incapacitated();
        if self.interrupted_move.is_some() {
            raw_cands.extend(self.movement_candidates(actor).into_iter().filter(|act|
                matches!(act, Act::Move(path) if f_ref.champion_move_fits(actor, path)))
                .map(|act| HumanCandidate { act, exhale_aim: None }));
        } else if let Some(rays) = f_ref.pending_rays(actor) {
            raw_cands.extend(f_ref.ray_choices(actor, rays).into_iter()
                .map(|act| HumanCandidate { act, exhale_aim: None }));
        } else if incap {
            let f_mut = self.fight.as_mut().unwrap();
            if let Some(step) = f_mut.flee_step(actor).or_else(|| f_mut.lure_step(actor)) {
                raw_cands.push(HumanCandidate { act: Act::Move(step), exhale_aim: None });
            } else if f_mut.can_move_incapacitated(actor) {
                let speed = f_mut.speed_of(actor);
                if f_mut.units[actor].prone() && f_mut.units[actor].stand_movement() >= speed / 2 {
                    raw_cands.push(HumanCandidate { act: Act::Stand, exhale_aim: None });
                }
                raw_cands.extend(self.movement_candidates(actor).into_iter()
                    .map(|act| HumanCandidate { act, exhale_aim: None }));
            }
        } else {
            // 1. Attacks & BlindAttacks
            let mut non_spell = Vec::new();
            {
                let f = self.fight.as_mut().unwrap();
                let refresh = !f.units[actor].t.pc
                    || (0..f.units[actor].t.attacks.len()).any(|a| f.can_attack(actor, a))
                    || (f.units[actor].bonus > 0 && f.units[actor].two_weapon);
                let sensed = if self.replay_version < 19 && refresh {
                    let (entries, heard) = f.sensed_split(actor);
                    Some(
                        entries
                            .into_iter()
                            .enumerate()
                            .filter(|&(_, (c, _))| !f.allies(actor, c))
                            .map(|(k, (_, p))| (p, k < heard))
                            .collect::<Vec<_>>(),
                    )
                } else {
                    None
                };
                // For replay_version >= 19 (web human turns only; batch trainer & AI untouched):
                // every weapon attack can target any legal square in reach/range without Total
                // Cover, regardless of whether an unseen creature is there (SRD 5.2.1 "Unseen
                // Attackers and Targets"). Squares holding a visible conscious creature (ally or
                // enemy already targeted by Act::Attack) are excluded so visible targets use
                // direct attacks and allies aren't misclicked.
                let visible_conscious_squares: HashSet<Pos> = if self.replay_version >= 19 {
                    (0..f.units.len())
                        .filter(|&u| u != actor && f.units[u].conscious() && f.can_see(actor, u))
                        .flat_map(|u| f.unit_cells(u))
                        .collect()
                } else {
                    HashSet::new()
                };
                for (ai, def) in f.units[actor].t.attacks.iter().enumerate() {
                    if !f.can_attack(actor, ai) || !f.attack_available(actor, ai) {
                        continue;
                    }
                    let mut visible_target_squares: HashSet<Pos> = HashSet::new();
                    for t in 0..f.units.len() {
                        if t == actor || !f.opposing(actor, t) || f.units[t].dead() || !f.can_see(actor, t) {
                            continue;
                        }
                        if f.dist(actor, t) * 5 > def.range_max {
                            continue;
                        }
                        if def.save_immune && f.units[t].save_immune_to.contains(&(actor, def.name)) {
                            continue;
                        }
                        if f.rule_version() >= 37 && f.is_charmed_by(actor, t) {
                            continue;
                        }
                        visible_target_squares.extend(f.unit_cells(t));
                        non_spell.push(Act::Attack { atk: ai, target: t, reaction: false });
                        f.r34_sacred_attack_candidates(actor, ai, t, &mut non_spell);
                        if self.replay_version >= 40
                            && f.rule_version() >= 37
                            && f.units[actor].t.cunning_strike
                            && f.preview_sneak_attack_eligible(actor, t, ai)
                        {
                            for strike in [
                                crate::rogue::CunningStrike::Trip,
                                crate::rogue::CunningStrike::Withdraw,
                                crate::rogue::CunningStrike::Poison,
                            ] {
                                if f.can_cunning_strike(actor, t, strike) {
                                    non_spell.push(Act::CunningStrikeAttack { atk: ai, target: t, strike });
                                }
                            }
                        }
                    }
                    if self.replay_version >= 19 {
                        if def.save_attack.is_none() && !def.no_damage {
                            let here = f.units[actor].pos;
                            let span = i32::from(if self.replay_version >= 40 {
                                f.effective_token_size(actor)
                            } else {
                                f.units[actor].t.token_size
                            }) - 1;
                            let reach_sq = (def.range_max / 5).max(1);
                            let x0 = (here.0 - reach_sq).max(0);
                            let x1 = (here.0 + span + reach_sq).min(self.grid.w - 1);
                            let y0 = (here.1 - reach_sq).max(0);
                            let y1 = (here.1 + span + reach_sq).min(self.grid.h - 1);
                            for y in y0..=y1 {
                                for x in x0..=x1 {
                                    let sq = (x, y);
                                    if visible_target_squares.contains(&sq) || visible_conscious_squares.contains(&sq) {
                                        continue;
                                    }
                                    if f.can_blind_attack_from_unit(actor, sq, def.range_max) {
                                        non_spell.push(Act::BlindAttack { atk: ai, square: sq, heard: false });
                                        if self.replay_version >= 40 && f.rule_version >= 37 {
                                            f.r34_sacred_blind_attack_candidates(actor, ai, sq, &mut non_spell);
                                        }
                                    }
                                }
                            }
                        }
                    } else if let Some(ref s_list) = sensed {
                        if def.save_attack.is_none() {
                            let mut seen = Vec::new();
                            for &(sq, heard) in s_list {
                                if seen.contains(&sq) {
                                    continue;
                                }
                                seen.push(sq);
                                if f.can_blind_attack_from_unit(actor, sq, def.range_max) {
                                    non_spell.push(Act::BlindAttack { atk: ai, square: sq, heard });
                                }
                            }
                        }
                    }
                }

                f.mount_action_candidates(actor, &mut non_spell, true);
                if f.rule_version >= 37 {
                    f.steed_bonus_candidates(actor, &mut non_spell, true);
                }
                let unit = &f.units[actor];
                if unit.action > 0 {
                    non_spell.push(Act::Dodge);
                    non_spell.push(Act::Dash);
                    if f.rule_version() >= 17 { non_spell.push(Act::Disengage); }
                    if f.rule_version() >= 17 {
                        if f.units[actor].t.pc {
                            for t in 0..f.units.len() {
                                if t != actor
                                    && f.allies(actor, t)
                                    && !f.units[t].dead()
                                    && f.units[t].unconscious()
                                    && !f.units[t].has(St::Stable)
                                    && (f.rule_version() < 37 || f.units[t].hp <= 0)
                                    && (f.dist(actor, t) == 1 || (f.rule_version() >= 37 && f.dist(actor, t) == 0))
                                    && f.can_see(actor, t)
                                {
                                    non_spell.push(Act::FirstAid { target: t });
                                }
                            }
                        }
                        if f.units[actor].is_grappled() {
                            let grapplers: Vec<usize> = f.units[actor].grappled_by.iter().map(|&(g, _)| g).collect();
                            for g in grapplers {
                                non_spell.push(Act::EscapeGrapple { target: g });
                            }
                        }
                        if f.units[actor].conscious() && !f.active_effects(actor, EffKey::EscapableRestraint).is_empty() {
                            non_spell.push(Act::BreakFree { target: actor });
                        }
                        f.r37_free_ally_candidates(actor, &mut non_spell);
                    }
                }
                if unit.t.second_wind_uses > 0
                    && unit.bonus > 0
                    && unit.second_wind_count > 0
                    && (unit.hp < f.max_hp_of(actor) || (f.rule_version() >= 37 && unit.t.tactical_shift))
                {
                    non_spell.push(Act::SecondWind);
                }
                if unit.t.action_surge_uses > 0 && !unit.action_surge_flag && unit.action_surge_count > 0 {
                    non_spell.push(Act::ActionSurge);
                }
                let mut touch = Vec::new();
                f.lay_on_hands_candidates(actor, &mut touch);
                non_spell.extend(touch.into_iter().filter(|act| match act {
                    Act::LayOnHands { target, .. } => f.allies(actor, *target) || f.can_see(actor, *target),
                    _ => false,
                }));
                if f.r34_can_dismiss_sacred_weapon(actor) {
                    non_spell.push(Act::DismissSacredWeapon);
                }
                if f.can_divine_sense(actor) {
                    non_spell.push(Act::DivineSense);
                }
                f.r35_monk_candidates(actor, &mut non_spell);
                if self.replay_version >= 40
                    && f.rule_version >= 37
                    && f.units[actor].t.monk_level > 0
                    && f.units[actor].conscious()
                    && !f.units[actor].incapacitated()
                    && f.units[actor].bonus > 0
                    && f.r35_unarmed_attack_index(actor).is_some()
                {
                    let can_ma = f.r35_martial_arts_active(actor);
                    let can_flurry = f.units[actor].t.flurry_of_blows && f.r35_focus_remaining(actor) >= 1;
                    if can_ma || can_flurry {
                        let here = f.units[actor].pos;
                        let span = i32::from(f.effective_token_size(actor)) - 1;
                        let x0 = (here.0 - 1).max(0);
                        let x1 = (here.0 + span + 1).min(self.grid.w - 1);
                        let y0 = (here.1 - 1).max(0);
                        let y1 = (here.1 + span + 1).min(self.grid.h - 1);
                        for y in y0..=y1 {
                            for x in x0..=x1 {
                                let sq = (x, y);
                                if visible_conscious_squares.contains(&sq) {
                                    continue;
                                }
                                if f.can_blind_attack_from_unit(actor, sq, 5) {
                                    if can_ma {
                                        non_spell.push(Act::BlindMartialArtsUnarmed { square: sq });
                                    }
                                    if can_flurry {
                                        non_spell.push(Act::BlindFlurryOfBlows { square: sq });
                                    }
                                }
                            }
                        }
                    }
                }
                f.r36_push_hex_transfer_candidates(actor, &mut non_spell);
                f.r37_push_move_hm_candidates(actor, &mut non_spell);
                f.r37_push_horde_breaker_candidates(actor, &mut non_spell);
                if unit.t.nimble_escape.is_some() && unit.bonus > 0 {
                    non_spell.push(Act::DisengageBonus);
                }
                if unit.bonus > 0 && (unit.t.nimble_escape.is_some() || f.shadow_can_hide(actor)) {
                    non_spell.push(Act::HideBonus);
                }
                let speed = f.speed_of(actor);
                let stand_mv = if f.rule_version() >= 37 {
                    f.units[actor].stand_movement()
                } else {
                    f.units[actor].available_movement()
                };
                if f.units[actor].prone() && speed > 0 && stand_mv >= speed / 2 {
                    non_spell.push(Act::Stand);
                }
                if f.units[actor].t.pc {
                    f.feature_candidates(actor, &mut non_spell);
                    f.barbarian_candidates(actor, &mut non_spell);
                    non_spell.extend(f.bardic_inspiration_candidates(actor));
                    if f.rule_version() >= 37 {
                        let before_r28 = non_spell.len();
                        f.push_rule28_candidates(actor, &mut non_spell);
                        if self.replay_version >= 40 && f.units[actor].t.cunning_strike {
                            let mut extra_cs = Vec::new();
                            for a in &non_spell[before_r28..] {
                                if let Act::TwoWeaponAttack { atk, target, nick, strike: None } = *a {
                                    if f.preview_sneak_attack_eligible(actor, target, atk) {
                                        for strike in [
                                            crate::rogue::CunningStrike::Trip,
                                            crate::rogue::CunningStrike::Withdraw,
                                            crate::rogue::CunningStrike::Poison,
                                        ] {
                                            if f.can_cunning_strike(actor, target, strike) {
                                                extra_cs.push(Act::TwoWeaponAttack {
                                                    atk,
                                                    target,
                                                    nick,
                                                    strike: Some(strike),
                                                });
                                            }
                                        }
                                    }
                                }
                            }
                            non_spell.extend(extra_cs);
                        }
                        if self.replay_version >= 40 {
                            if let Some(first_atk) = f.units[actor].two_weapon_atk {
                                if !f.units[actor].light_extra_attack_used {
                                    let first_def = f.units[actor].t.attacks.get(first_atk);
                                    let here = f.units[actor].pos;
                                    let span = i32::from(f.effective_token_size(actor)) - 1;
                                    let mut blind_tw = Vec::new();
                                    for (atk_i, def) in f.units[actor].t.attacks.iter().enumerate() {
                                        if !def.light || !f.attack_available(actor, atk_i) || def.save_attack.is_some() || def.no_damage {
                                            continue;
                                        }
                                        if let Some(d1) = first_def {
                                            if d1.name == def.name && !f.has_second_weapon_copy(actor, def) {
                                                continue;
                                            }
                                        }
                                        let is_nick = f.can_use_nick(actor, first_atk, atk_i);
                                        if !is_nick && f.units[actor].bonus <= 0 {
                                            continue;
                                        }
                                        let reach_sq = (def.range_max / 5).max(1);
                                        let x0 = (here.0 - reach_sq).max(0);
                                        let x1 = (here.0 + span + reach_sq).min(self.grid.w - 1);
                                        let y0 = (here.1 - reach_sq).max(0);
                                        let y1 = (here.1 + span + reach_sq).min(self.grid.h - 1);
                                        for y in y0..=y1 {
                                            for x in x0..=x1 {
                                                let sq = (x, y);
                                                if visible_conscious_squares.contains(&sq) {
                                                    continue;
                                                }
                                                if f.can_blind_attack_from_unit(actor, sq, def.range_max) {
                                                    blind_tw.push(Act::BlindTwoWeaponAttack { atk: atk_i, square: sq, nick: is_nick });
                                                }
                                            }
                                        }
                                    }
                                    non_spell.extend(blind_tw);
                                }
                            }
                        }
                    }
                    if f.rule_version() >= 37 {
                        f.add_druid_actions(actor, &mut non_spell);
                        non_spell.retain(|a| !matches!(a, Act::LandsAid { .. }));
                        non_spell.extend(f.human_lands_aid_candidates(actor));
                    }
                    if f.rule_version() >= 37 {
                        f.push_rule33_human_candidates(actor, &mut non_spell);
                        f.r35_monk_option_candidates(actor, &mut non_spell);
                    }
                }
                if self.replay_version >= 40 && self.monster_control == "manual" {
                    f.npc_special_candidates(actor, &mut non_spell, true);
                }
                non_spell.retain(|a| !matches!(a, Act::DragonsBreathExhale));
            }
            for a in non_spell {
                raw_cands.push(HumanCandidate { act: a, exhale_aim: None });
            }

            // 2. Spells (`auto_target=False`)
            let mut spells = Vec::new();
            {
                let f = self.fight.as_mut().unwrap();
                if f.units[actor].t.caster.is_some() {
                    f.units[actor].pools_init = true;
                    if self.replay_version >= 40 {
                        f.web_spell_candidates(actor, &mut spells);
                    } else {
                        f.human_spell_candidates(actor, &mut spells);
                    }
                }
            }
            for a in spells {
                raw_cands.push(HumanCandidate { act: a, exhale_aim: None });
            }

            // 3. Aimed `DragonsBreathExhale` (`_exhale_actions`)
            {
                let f = self.fight.as_ref().unwrap();
                if f.active_breath(actor).is_some() && f.units[actor].action > 0 {
                    let origin = f.units[actor].pos;
                    for aim in f.cone_aims(origin) {
                        if !f.squares_in_cone(origin, aim, 3, true).is_empty() {
                            raw_cands.push(HumanCandidate { act: Act::DragonsBreathExhale, exhale_aim: Some(aim) });
                        }
                    }
                }
            }

            // 4. Movement (`_movement_actions`)
            for m in self.movement_candidates(actor) {
                raw_cands.push(HumanCandidate { act: m, exhale_aim: None });
            }
            // 5. Rule 33 / Web v36: enforce Command (Flee / Approach / etc.) on manual turns too!
            if self.replay_version >= 40 {
                let f = self.fight.as_ref().unwrap();
                if f.units[actor].command_word.is_some() {
                    let mut acts: Vec<Act> = raw_cands.iter().map(|c| c.act.clone()).collect();
                    f.filter_command_human_candidates(actor, &mut acts);
                    raw_cands = acts.into_iter().map(|act| HumanCandidate { act, exhale_aim: None }).collect();
                }
            }
        }

        // Filter (`_human_filter`) and build sort keys (`FFArena._build_candidates`)
        let mut keyed: Vec<(FFArenaKey, HumanCandidate, Vec<usize>, Vec<String>, Option<Pos>, &'static str, Option<Pos>)> = Vec::new();
        for cand in raw_cands {
            if let Act::Spell(ref c) = cand.act {
                if let Some(ht) = c.heightened_target.filter(|_| c.point.is_some() || c.multi) {
                    if self.concealed_from_heroes(ht) {
                        continue;
                    }
                    // One candidate per aim: the player picks the Heightened target (`allocation.rs`).
                    let same_aim = |last: &HumanCandidate| matches!(&last.act, Act::Spell(l)
                        if l.point.is_some() && **l == crate::spells::Cast { heightened_target: l.heightened_target, ..(**c).clone() });
                    if self.replay_version >= 40 && keyed.last().is_some_and(|k| same_aim(&k.1)) {
                        continue;
                    }
                }
            }
            let (targets, target_ids, dest, weapon, point, spell_opt, at_lvl_str, mm_str, mode_str, thrown_str, path_str) = {
                let f = self.fight.as_ref().unwrap();
                match &cand.act {
                    Act::Move(path) => {
                        let d = path.last().copied();
                        (Vec::new(), Vec::new(), d, "", None, None, "None".into(), "None".into(), "None".into(), "None".into(), py_path_str(Some(path)))
                    }
                    Act::Attack { atk, target, .. } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        let thrown = if f.units[actor].t.pc { Some(def.thrown) } else { def.thrown.then_some(true) };
                        let thrown_s = if f.units[actor].t.pc { py_bool_opt_str(Some(def.thrown)) } else { py_bool_opt_str(if def.thrown { Some(true) } else { Some(false) }) };
                        let _ = thrown;
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            "None".into(),
                            thrown_s,
                            "None".into(),
                        )
                    }
                    Act::BlindAttack { atk, square, .. } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        let thrown_s = py_bool_opt_str(Some(def.thrown));
                        // In v19+, sort square attacks deterministically by coordinate AFTER
                        // direct visible-target attacks (never revealing hidden occupancy).
                        let sort_tids = if self.replay_version >= 19 {
                            vec![format!("~{:02},{:02}", square.0, square.1)]
                        } else {
                            Vec::new()
                        };
                        (Vec::new(), sort_tids, None, def.name, None, None, "None".into(), "None".into(), "None".into(), thrown_s, "None".into())
                    }
                    Act::SteedHeal { target } | Act::SteedGlare { target } => (
                        vec![*target], vec![f.units[*target].id.clone()], None, "", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::SteedFeyStep { destination } => (
                        Vec::new(), Vec::new(), Some(*destination), "", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::HexTransfer { target } | Act::MoveHuntersMark { target } => (
                        vec![*target], vec![f.units[*target].id.clone()], None, "", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::HordeBreakerAttack { atk, target } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target], vec![f.units[*target].id.clone()], None, def.name, None, None,
                            "None".into(), "None".into(), "None".into(), py_bool_opt_str(Some(def.thrown)), "None".into(),
                        )
                    }
                    Act::MartialArtsUnarmed { target } | Act::FlurryOfBlows { target } => (
                        vec![*target], vec![f.units[*target].id.clone()], None, "unarmed_attack", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::BlindMartialArtsUnarmed { square } | Act::BlindFlurryOfBlows { square } => (
                        Vec::new(), vec![format!("~{:02},{:02}", square.0, square.1)], None, "unarmed_attack", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::MonkUnarmedOption { target, option, flurry } => (
                        vec![*target], vec![f.units[*target].id.clone()], None, "unarmed_attack", None, None, "None".into(),
                        "None".into(), format!("{}{}", option.key(), if *flurry { "_flurry" } else { "" }), "None".into(), "None".into(),
                    ),
                    Act::MountSteed { steed } => (
                        vec![*steed], vec![f.units[*steed].id.clone()], Some(f.units[*steed].pos),
                        "", None, None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::MoveSteed { path } => (
                        Vec::new(), Vec::new(), path.last().copied(), "", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(),
                        path.iter().map(|(x, y)| format!("{x},{y}")).collect::<Vec<_>>().join(";"),
                    ),
                    Act::DismountSteed { pos } => (
                        Vec::new(), Vec::new(), Some(*pos), "", None, None, "None".into(), "None".into(),
                        "None".into(), "None".into(), "None".into(),
                    ),
                    Act::FindSteed { kind, pos, level, free } => (
                        Vec::new(), Vec::new(), None, "", Some(*pos), Some(SpellId::FindSteed),
                        level.to_string(), "None".into(), kind.key().into(),
                        if *free { "free".into() } else { "slot".into() }, "None".into(),
                    ),
                    Act::MagicWeapon { holder, weapon, level, free } => (
                        vec![*holder], vec![f.units[*holder].id.clone()], None, "", None,
                        Some(SpellId::MagicWeapon), level.to_string(), "None".into(),
                        if *free { "free".into() } else { "slot".into() }, "None".into(),
                        f.r34_weapon_label(*holder, *weapon),
                    ),
                    Act::SacredWeaponAttack { atk, target, choice } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target], vec![f.units[*target].id.clone()], None, def.name, None, None,
                            "None".into(), "None".into(), choice.key().into(), py_bool_opt_str(Some(def.thrown)),
                            choice.weapon.copy.to_string(),
                        )
                    }
                    Act::SacredBlindAttack { atk, square, choice } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            Vec::new(), vec![format!("~{:02},{:02}", square.0, square.1)], None, def.name, None, None,
                            "None".into(), "None".into(), choice.key().into(), py_bool_opt_str(Some(def.thrown)),
                            choice.weapon.copy.to_string(),
                        )
                    }
                    Act::Cleave { atk, target } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            "None".into(),
                            py_bool_opt_str(Some(def.thrown)),
                            "None".into(),
                        )
                    }
                    Act::Spell(c) => {
                        let tids: Vec<String> = c.targets.iter().map(|&t| f.units[t].id.clone()).collect();
                        let mm = match (c.mm, c.heightened_target.filter(|_| c.point.is_some() || c.multi)) {
                            (Some(m), Some(ht)) => format!("{}:{}", m.key(), f.units[ht].id),
                            (Some(m), None) => m.key().to_string(),
                            (None, _) => "None".to_string(),
                        };
                        (
                            c.targets.clone(),
                            tids,
                            None,
                            "",
                            c.point,
                            Some(c.spell),
                            c.at_level.to_string(),
                            mm,
                            c.hex_ability.map_or_else(|| "None".into(), |ab| ab.short().into()),
                            "None".into(),
                            "None".into(),
                        )
                    }
                    Act::CreateSpellSlot { level } | Act::ConvertSpellSlot { level } | Act::FontOfInspiration { level } => (
                        Vec::new(), Vec::new(), None, "", None, None, level.to_string(),
                        "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::DivineSpark { target, heal, .. } => {
                        let mode = if *heal { "heal" } else { "harm" };
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            "",
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            mode.into(),
                            "None".into(),
                            "None".into(),
                        )
                    }
                    Act::LayOnHands { target, heal, cure_poison } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        heal.to_string(),
                        "None".into(),
                        if *cure_poison { "heal_poison".into() } else { "heal".into() },
                        "None".into(),
                        "None".into(),
                    ),
                    Act::PreserveLife(_) => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::SpiritualWeaponMove { to } => (Vec::new(), Vec::new(), None, "", Some(*to), None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into()),
                    Act::SpiritualWeaponAttack { target } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::DragonsBreathExhale => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        cand.exhale_aim,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::TwoWeaponAttack { atk, target, strike, .. } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            strike.map_or_else(|| "None".into(), |s| s.key().into()),
                            py_bool_opt_str(Some(def.thrown)),
                            "None".into(),
                        )
                    }
                    Act::BlindTwoWeaponAttack { atk, square, .. } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            Vec::new(),
                            vec![format!("~{:02},{:02}", square.0, square.1)],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            "None".into(),
                            py_bool_opt_str(Some(def.thrown)),
                            "None".into(),
                        )
                    }
                    Act::CunningStrikeAttack { atk, target, strike } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            strike.key().into(),
                            py_bool_opt_str(Some(def.thrown)),
                            "None".into(),
                        )
                    }
                    Act::WildShape { form_idx } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        format!("ws_{form_idx}"),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::RevertWildShape => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "revert_ws".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::LandsAid { center, .. } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        Some(*center),
                        None,
                        "None".into(),
                        "None".into(),
                        "lands_aid".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::WildResurgence { to_spell_slot, slot_level } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        slot_level.to_string(),
                        "None".into(),
                        if *to_spell_slot { "ws_to_slot".into() } else { "slot_to_ws".into() },
                        "None".into(),
                        "None".into(),
                    ),
                    Act::ProduceFlameThrow { target } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "produce_flame_throw".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::NpcAreaAbility { idx, target } => (
                        Vec::new(), Vec::new(), None, f.units[actor].t.area_abilities[*idx].name,
                        *target, None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::NpcTeleport { idx, dest } => (
                        Vec::new(), Vec::new(), Some(*dest), f.units[actor].t.teleports[*idx].name,
                        Some(*dest), None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::CallLightningBolt { center } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        Some(*center),
                        None,
                        "None".into(),
                        "None".into(),
                        "call_lightning_bolt".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::CunningStrikeWithdraw(path) => (
                        Vec::new(),
                        Vec::new(),
                        path.last().copied(),
                        "",
                        path.last().copied(),
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::Shove { target, push, .. } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        if *push { "push".into() } else { "prone".into() },
                        "None".into(),
                        "None".into(),
                    ),
                    Act::Help { target, skill } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        skill.unwrap_or("none").into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::Ready { trigger, prepared } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        format!("{}:{}", trigger.key(), prepared.key()),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::Grapple { target, .. }
                    | Act::FirstAid { target }
                    | Act::FirstAidBonus { target }
                    | Act::EscapeGrapple { target }
                    | Act::BardicInspiration { target }
                    | Act::ShakeAwake { target } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::BreakFree { target } if *target != actor => (
                        vec![*target], vec![f.units[*target].id.clone()], None, "", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::BreakFree { .. } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    _ => (Vec::new(), Vec::new(), None, "", None, None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into()),
                }
            };

            // Earlier recordings filtered aim points by actual enemy occupancy.
            // Current players can aim at any legal square without learning who is hidden there.
            if let Some(pt) = point.filter(|_| self.replay_version < 19) {
                if matches!(cand.act, Act::Spell(_) | Act::DragonsBreathExhale) && spell_opt != Some(SpellId::DragonsBreath) {
                    if let Some((_, cells)) = self.action_area_info(actor, &cand.act, Some(pt)) {
                        let f = self.fight.as_ref().unwrap();
                        let has_foe = cells.iter().any(|&[x, y]| {
                            f.token_at((x, y))
                                .map_or(false, |e| e != actor && f.opposing(actor, e) && (self.replay_version < 19 || !f.units[e].dead()))
                        });
                        if !has_foe {
                            continue;
                        }
                    }
                }
            }

            let spell_or_weapon = match spell_opt {
                Some(s) => s.key().to_string(),
                None => weapon.to_string(),
            };
            let sort_key = FFArenaKey {
                action_type: cand.act.kind().to_string(),
                spell_or_weapon,
                target_ids: target_ids.clone(),
                destination: py_dest_str(dest),
                point: py_point_str(point),
                at_level: at_lvl_str,
                metamagic: mm_str,
                mode: mode_str,
                thrown: thrown_str,
                path: path_str,
            };
            keyed.push((sort_key, cand, targets, target_ids, dest, weapon, point));
        }

        keyed.sort_by(|a, b| a.0.cmp(&b.0));

        for (idx, (_, cand, targets, target_ids, dest, weapon, point)) in keyed.into_iter().enumerate() {
            let view = self.build_action_view(idx, actor, &cand, &targets, &target_ids, dest, weapon, point);
            let aid = view.get("id").and_then(Value::as_str).unwrap().to_string();
            self.candidates.insert(aid, cand);
            self.action_views.push(view);
        }
    }

    #[allow(clippy::too_many_arguments)]
    pub(super) fn build_action_view(
        &mut self,
        index: usize,
        actor: usize,
        cand: &HumanCandidate,
        targets: &[usize],
        target_ids: &[String],
        dest: Option<Pos>,
        weapon: &'static str,
        point: Option<Pos>,
    ) -> Value {
        let kind = cand.act.kind();
        let spell_opt: Option<&Cast> = match &cand.act {
            Act::Spell(c) => Some(c),
            _ => None,
        };
        let allocation = spell_opt.and_then(|c| self.web_allocation(actor, c));
        let spell_key = spell_opt.map(|c| c.spell.key());

        let category = match kind {
            "move" => "move",
            "attack" | "cleave" => "attack",
            "spell" | "dragons_breath_exhale" | "spiritual_weapon_attack" | "spiritual_weapon_move" => "spell",
            "dodge" => "dodge",
            "dash" => "dash",
            "stand" => "stand",
            _ => "feature",
        };

        let mut label = match kind {
            "second_wind" => "Second Wind".to_string(),
            "action_surge" => "Action Surge".to_string(),
            "divine_spark" => "Divine Spark".to_string(),
            "channel_divinity_turn_undead" => "Turn Undead".to_string(),
            "divine_sense" => "Divine Sense".to_string(),
            "mount_steed" => "Mount Steed".into(),
            "dismount_steed" => "Dismount".into(),
            "move_steed" => "Move Steed".into(),
            "steed_dash" => "Steed Dash".into(),
            "steed_disengage" => "Steed Disengage".into(),
            "steed_dodge" => "Steed Dodge".into(),
            "steed_heal" => "Healing Touch".into(),
            "steed_glare" => "Fell Glare".into(),
            "steed_fey_step" => "Fey Step".into(),
            "sacred_weapon_attack" => "Sacred Weapon".to_string(),
            "dismiss_sacred_weapon" => "Dismiss Sacred Weapon".to_string(),
            "preserve_life" if self.replay_version >= 19 => {
                if let Act::PreserveLife(alloc) = &cand.act {
                    let splits = alloc.iter().map(|&(target, hp)| format!("{} +{hp} HP", self.unit_display_name(target)))
                        .collect::<Vec<_>>().join(", ");
                    format!("Preserve Life ({splits})")
                } else { "Preserve Life".to_string() }
            }
            "preserve_life" => "Preserve Life".to_string(),
            "innate_sorcery" => "Innate Sorcery".to_string(),
            "dragons_breath_exhale" => "Dragon's Breath: exhale".to_string(),
            "spiritual_weapon_attack" => "Spiritual Weapon: strike".to_string(),
            "spiritual_weapon_move" => "Spiritual Weapon: move".to_string(),
            "disengage" | "disengage_bonus" => "Disengage".to_string(),
            "hide_bonus" => "Hide".to_string(),
            "rage" => "Rage".to_string(),
            "extend_rage" => "Extend Rage".to_string(),
            "reckless_attack" => "Reckless Attack".to_string(),
            "cleave" => "Cleave".to_string(),
            "first_aid" => "First Aid".to_string(),
            "escape_grapple" => "Escape Grapple".to_string(),
            "break_free" => "Break Free".to_string(),
            "bardic_inspiration" => "Bardic Inspiration".to_string(),
            "npc_area_ability" | "npc_teleport" => present_text::title_words(weapon),
            "npc_vanish" => "Vanish".to_string(),
            "flurry_of_blows" => "Flurry of Blows".to_string(),
            _ if spell_key.is_some() => self.spell_display_name(spell_key.unwrap()),
            "attack" => present_text::title_words(weapon),
            _ => present_text::title_words(kind),
        };

        match &cand.act {
            Act::CreateSpellSlot { level } => label = format!("Font of Magic: create level {level} spell slot ({} sorcery points)", Fight::slot_creation_cost(*level)),
            Act::ConvertSpellSlot { level } => label = format!("Font of Magic: convert level {level} spell slot to sorcery points"),
            Act::FontOfInspiration { level } => label = format!("Font of Inspiration: spend level {level} slot (+1 Bardic Inspiration)"),
            Act::ShakeAwake { target } => {
                let ally = self.unit_display_name(*target);
                label = format!("Shake Awake ({ally})");
            }
            Act::DashBonus => label = "Dash (Cunning Action)".into(),
            Act::SteadyAim => label = "Steady Aim (Bonus: Advantage, Speed 0)".into(),
            Act::AdrenalineRush => label = "Adrenaline Rush (Bonus: Dash + Temp HP)".into(),
            Act::TwoWeaponAttack { atk, nick, strike, .. } => {
                let w = present_text::title_words(weapon);
                let is_thrown = self.replay_version >= 40
                    && self.fight.as_ref().is_some_and(|f| f.units[actor].t.attacks.get(*atk).is_some_and(|a| a.thrown));
                let base = match (is_thrown, *nick) {
                    (true, true) => format!("{w} (thrown, Nick)"),
                    (true, false) => format!("{w} (thrown, Off-Hand Bonus)"),
                    (false, true) => format!("{w} (Nick)"),
                    (false, false) => format!("{w} (Off-Hand Bonus)"),
                };
                label = match strike {
                    Some(s) => format!("{base} — Cunning Strike: {} (-1d6)", s.label()),
                    None => base,
                };
            }
            Act::BlindTwoWeaponAttack { atk, nick, .. } => {
                let w = present_text::title_words(weapon);
                let is_thrown = self.replay_version >= 40
                    && self.fight.as_ref().is_some_and(|f| f.units[actor].t.attacks.get(*atk).is_some_and(|a| a.thrown));
                label = match (is_thrown, *nick) {
                    (true, true) => format!("{w} (thrown, Nick)"),
                    (true, false) => format!("{w} (thrown, Off-Hand Bonus)"),
                    (false, true) => format!("{w} (Nick)"),
                    (false, false) => format!("{w} (Off-Hand Bonus)"),
                };
            }
            Act::Grapple { target, .. } => {
                let t = self.unit_display_name(*target);
                label = format!("Grapple ({t})");
            }
            Act::Shove { target, push, .. } => {
                let t = self.unit_display_name(*target);
                label = if *push { format!("Shove: Push 5 ft ({t})") } else { format!("Shove: Knock Prone ({t})") };
            }
            Act::MartialArtsUnarmed { .. } | Act::BlindMartialArtsUnarmed { .. } => label = "Bonus Unarmed Strike".into(),
            Act::MonkUnarmedOption { option, flurry, .. } => {
                label = if *flurry { format!("Flurry of Blows: {}, then strike", option.label()) }
                    else { format!("Bonus Unarmed Strike: {}", option.label()) };
            }
            Act::PatientDefenseDisengage => label = "Patient Defense: Disengage".into(),
            Act::PatientDefenseDodge => label = "Patient Defense: Disengage + Dodge".into(),
            Act::StepOfTheWindDash => label = "Step of the Wind: Dash".into(),
            Act::StepOfTheWindDisengageDash => label = "Step of the Wind: Disengage + Dash".into(),
            Act::Help { target, skill } => {
                let t = self.unit_display_name(*target);
                label = match skill {
                    Some(sk) => format!("Help: {} ({t})", present_text::title_words(sk)),
                    None => format!("Help ({t})"),
                };
            }
            Act::Hide => label = "Hide (Action)".into(),
            Act::HexTransfer { .. } => label = "Move Hex".into(),
            Act::MoveHuntersMark { .. } => label = "Move Hunter's Mark".into(),
            Act::HordeBreakerAttack { .. } => label = format!("Horde Breaker: {}", present_text::title_words(weapon)),
            Act::BreakFree { target } if *target != actor => label = "Free an Ally".into(),
            Act::Spell(c) if c.hex_ability.is_some() => {
                label = format!("Hex ({})", c.hex_ability.map_or("", |ab| ab.label()));
            }
            Act::Spell(c) if self.replay_version >= 40 && c.spell == SpellId::Command => {
                if let Some(word) = c.cmd {
                    label = format!("Command ({})", present_text::title_words(word.key()));
                }
            }
            Act::Ready { trigger, prepared } => {
                let prep_label = match prepared {
                    crate::reactions::ReadyPrepared::Attack { atk, .. } => {
                        let a_opt = self.fight.as_ref().unwrap().units[actor].t.attacks.get(*atk);
                        let w = a_opt.map(|a| a.name).unwrap_or("attack");
                        let base = present_text::title_words(w);
                        if a_opt.is_some_and(|a| a.thrown) { format!("{base} (Thrown)") } else { base }
                    }
                    crate::reactions::ReadyPrepared::Spell { spell, .. } => self.spell_display_name(spell.key()),
                    crate::reactions::ReadyPrepared::Move { .. } => "Move".to_string(),
                };
                let target_hint = match prepared {
                    crate::reactions::ReadyPrepared::Move { .. } => "",
                    crate::reactions::ReadyPrepared::Spell { spell, .. }
                        if crate::engine::Fight::is_healing_ready_spell(*spell) =>
                    {
                        " [targets downed ally]"
                    }
                    _ => match trigger {
                        crate::reactions::ReadyTriggerKind::AllyAttacks => " [targets attacked enemy]",
                        crate::reactions::ReadyTriggerKind::GoesDown { allies_only: true } => " [targets attacker/enemy]",
                        crate::reactions::ReadyTriggerKind::GoesDown { allies_only: false } => " [targets next enemy]",
                        _ => " [targets triggering enemy]",
                    },
                };
                let conc_warn = if matches!(prepared, crate::reactions::ReadyPrepared::Spell { .. })
                    && self.fight.as_ref().is_some_and(|f| f.units[actor].concentration.is_some())
                {
                    " [ends Concentration]"
                } else {
                    ""
                };
                label = format!("Ready: {} → {prep_label}{target_hint}{conc_warn}", trigger.label());
            }
            Act::CunningStrikeAttack { strike, .. } => {
                let w = present_text::title_words(weapon);
                label = format!("{w} — Cunning Strike: {} (-1d6)", strike.label());
            }
            Act::CunningStrikeWithdraw(path) => {
                let dest = path.last().copied().unwrap_or((0, 0));
                label = format!("Withdraw to {},{} (no OA)", dest.0, dest.1);
            }
            Act::FirstAidBonus { target } => {
                let ally = self.unit_display_name(*target);
                label = format!("Fast Hands: Healer's Kit ({ally})");
            }
            Act::WildShape { form_idx } => {
                let form = self.fight.as_ref().unwrap().units[actor].t.wild_shape_forms.get(*form_idx).map(|s| s.as_str()).unwrap_or("beast").to_string();
                label = format!("Wild Shape: {}", present_text::title_words(&form));
            }
            Act::RevertWildShape => label = "Revert Wild Shape".to_string(),
            Act::LandsAid { .. } => label = "Land's Aid".to_string(),
            Act::FindSteed { kind, .. } => {
                label = format!("Find Steed · {}", present_text::title_words(kind.key()));
            }
            Act::MagicWeapon { holder, weapon, .. } => {
                let name = self.fight.as_ref().unwrap().r34_weapon_label(*holder, *weapon);
                label = format!("Magic Weapon · {}", present_text::title_words(&name));
            }
            Act::SacredWeaponAttack { choice, .. } | Act::SacredBlindAttack { choice, .. } => {
                let how = if choice.radiant { "Radiant" } else { "Weapon damage" };
                label = format!("Sacred Weapon · {} · {how}", present_text::title_words(weapon));
            }
            Act::LayOnHands { heal, cure_poison, .. } => {
                let effect = match (*heal, *cure_poison) {
                    (0, _) => "remove Poisoned".into(),
                    (n, true) => format!("heal {n} HP and remove Poisoned"),
                    (n, false) => format!("heal {n} HP"),
                };
                label = format!("Lay on Hands ({effect})");
            }
            Act::WildResurgence { to_spell_slot, slot_level } => {
                label = if *to_spell_slot { "Wild Resurgence (WS -> L1 Slot)".to_string() }
                        else { format!("Wild Resurgence (L{slot_level} Slot -> WS)") };
            }
            Act::ProduceFlameThrow { target } => {
                let foe = self.unit_display_name(*target);
                label = format!("Produce Flame: Hurl ({foe})");
            }
            Act::CallLightningBolt { center } => label = format!("Call Lightning Bolt at {},{}", center.0, center.1),
            _ => {}
        }

        if self.replay_version >= 19 {
            if self.replay_version < 19 {
                if let Act::BlindAttack { square: (x, y), heard, .. } = &cand.act {
                    let sense = if *heard { "heard" } else { "last known" };
                    label.push_str(&format!(" at unseen square {x},{y} ({sense})"));
                }
            }
            if let Some(c) = spell_opt.filter(|c| matches!(c.spell, SpellId::ChromaticOrb | SpellId::SorcerousBurst) || self.replay_version >= 19 && c.spell == SpellId::DragonsBreath || self.replay_version >= 40 && c.spell == SpellId::ProtectionFromEnergy) {
                if let Some(dt) = c.dt { label.push_str(&format!(" ({})", dt.name())); }
            }
        }
        if self.replay_version >= 19 && spell_key == Some("mage_armor") {
            let f = self.fight.as_ref().unwrap();
            if targets.first().is_some_and(|&t| f.has_spell_effect(t, EffKey::AcOverride, SpellId::MageArmor)) {
                label.push_str(" (already active)");
            }
        }
        if self.replay_version >= 40 && spell_key == Some("lesser_restoration") {
            let f = self.fight.as_ref().unwrap();
            if targets.first().is_some_and(|&t| !f.units[t].has(St::Paralyzed) && !f.units[t].poisoned()) {
                label.push_str(" (no curable condition)");
            }
        }
        if self.replay_version >= 40 && matches!(cand.act, Act::TurnUndead) {
            let f = self.fight.as_ref().unwrap();
            let visible_undead = f.turn_undead_targets(actor).into_iter().filter(|&t| {
                f.opposing(actor, t)
                    && !self.concealed_from_heroes(t)
                    && !self.invisible_unseen_by_heroes(t)
            }).count();
            if visible_undead == 0 {
                label.push_str(" (no visible undead within 30 ft)");
            }
        }

        let f = self.fight.as_ref().unwrap();
        // Every creature this action can target, not only the default targets of an allocation.
        let reachable: &[usize] = allocation.as_ref().filter(|_| point.is_none()).map_or(targets, |a| &a.pool);
        let ray = spell_opt.filter(|c| self.replay_version == 19 && c.spell == SpellId::ScorchingRay).map(|c| {
            let number = f.pending_rays(actor).map_or(1, |rays| rays.next);
            (number, crate::spells::ScorchingRays::count(c.at_level))
        });
        let mut aid_no_hp = Vec::new();
        if let Some(c) = spell_opt.filter(|c| self.replay_version >= 19 && c.spell == SpellId::Aid) {
            let bonus = 5 * (1 + (c.at_level - 2).max(0));
            for &t in reachable {
                if f.units[t].hp == 0 && f.aid_effect(t).is_some_and(|old| old >= bonus) {
                    aid_no_hp.push(t);
                }
            }
        }
        let mode_opt: Option<&str> = match &cand.act {
            Act::DivineSpark { heal, .. } => Some(if *heal { "heal" } else { "harm" }),
            _ => None,
        };
        let mm_opt: Option<&str> = spell_opt.and_then(|c| c.mm.map(|m| m.key()));

        let mut option_parts: Vec<String> = Vec::new();
        if let Some(m) = mode_opt {
            option_parts.push(m.replace('_', " "));
        }
        if let Some(mm) = mm_opt {
            if let Some(ht) = spell_opt.and_then(|c| c.heightened_target.filter(|_| allocation.is_none() && (c.point.is_some() || c.multi))) {
                option_parts.push(format!("{} ({})", mm.replace('_', " "), self.unit_display_name(ht)));
            } else {
                option_parts.push(mm.replace('_', " "));
            }
        }

        // Exact `UndeadWebArena._cost` + `FFArena._action_view`
        let cost = match (kind, &cand.act) {
            (_, Act::FindSteed { level, free, .. }) => {
                if *free { "action · Faithful Steed free cast".to_string() }
                else { format!("action + level {level} slot") }
            }
            (_, Act::MagicWeapon { level, free, .. }) => {
                if *free { "bonus action · free cast".to_string() }
                else { format!("bonus action + level {level} slot") }
            }
            (kind, _) => match kind {
            "spell" if ray.is_some_and(|(number, _)| number > 1) => "part of the same cast".to_string(),
            "move" => {
                if let Act::Move(p) = &cand.act {
                    let steps = if self.replay_version >= 19 {
                        let f = self.fight.as_ref().unwrap();
                        p.iter().skip(1).map(|&q| {
                            if self.replay_version >= 19 && f.token_at(q).is_some_and(|i| self.concealed_from_heroes(i)) {
                                1 + f.units[actor].prone() as i32
                            } else { f.step_cost(actor, q) }
                        }).sum()
                    } else {
                        p.len() as i32 - 1
                    };
                    format!("{} ft", steps * 5)
                } else {
                    "0 ft".to_string()
                }
            }
            "stand" => {
                let speed = self.fight.as_ref().unwrap().speed_of(actor);
                format!("{} ft of movement", speed / 2)
            }
            "create_spell_slot" | "disengage_bonus" | "hide_bonus" | "rage" | "extend_rage" => "bonus action".to_string(),
            "martial_arts_unarmed" | "patient_defense_disengage" | "step_of_the_wind_dash" => "bonus action".to_string(),
            "monk_unarmed_option" if matches!(cand.act, Act::MonkUnarmedOption { flurry: false, .. }) => "bonus action".to_string(),
            "flurry_of_blows" | "monk_unarmed_option" | "patient_defense_dodge" | "step_of_the_wind_disengage_dash" =>
                "bonus action · 1 Focus Point".to_string(),
            "bardic_inspiration" => "bonus action · Bardic Inspiration".to_string(),
            "divine_sense" => "bonus action · Channel Divinity".to_string(),
            "dash_bonus" | "steady_aim" | "adrenaline_rush" | "hex_transfer" | "move_hunters_mark" | "revert_wild_shape" => "bonus action".to_string(),
            "wild_shape" => "bonus action · 1 Wild Shape".to_string(),
            "two_weapon_attack" if matches!(&cand.act, Act::TwoWeaponAttack { nick: false, .. } | Act::BlindTwoWeaponAttack { nick: false, .. }) => "bonus action".to_string(),
            "two_weapon_attack" => "part of the Attack action".to_string(),
            "first_aid" if matches!(&cand.act, Act::FirstAidBonus { .. }) => "bonus action".to_string(),
            "dismiss_sacred_weapon" => "free".to_string(),
            "mount_steed" | "dismount_steed" => format!("{} ft of movement", f.speed_of(actor) / 2),
            "steed_dash" | "steed_disengage" | "steed_dodge" => "steed’s action".to_string(),
            "move_steed" => "steed’s movement".to_string(),
            "steed_heal" | "steed_glare" | "steed_fey_step" if f.riding_controlled(actor).is_some() =>
                "steed’s bonus action · once per Long Rest".into(),
            "steed_heal" | "steed_glare" | "steed_fey_step" => "bonus action · once per Long Rest".into(),
            "sacred_weapon_attack" => {
                if matches!(&cand.act, Act::SacredWeaponAttack { choice, .. } | Act::SacredBlindAttack { choice, .. } if choice.activate) {
                    "attack · Channel Divinity".to_string()
                } else {
                    "attack".to_string()
                }
            }
            "convert_spell_slot" | "font_of_inspiration" | "reckless_attack" | "cleave" | "horde_breaker_attack" => "free".to_string(),
            _ => {
                let template = &f.units[actor].t;
                let npc_bonus = match &cand.act {
                    Act::NpcTeleport { idx, .. } => template.teleports[*idx].bonus_action,
                    Act::NpcAreaAbility { idx, .. } => template.area_abilities[*idx].bonus_action,
                    Act::NpcVanish => template.vanish.as_ref().is_some_and(|v| v.bonus_action),
                    _ => false,
                };
                let bonus = npc_bonus || matches!(kind, "second_wind" | "lay_on_hands" | "spiritual_weapon_attack" | "spiritual_weapon_move" | "innate_sorcery")
                    || (self.replay_version < 19 && kind == "dragons_breath_exhale")
                    || (self.replay_version >= 19 && spell_opt.is_some_and(|c| c.spell.bonus_action()));
                let mut text = if bonus {
                    "bonus action".to_string()
                } else if kind == "action_surge" {
                    "free".to_string()
                } else if matches!(kind, "divine_spark" | "channel_divinity_turn_undead" | "preserve_life") {
                    "action · Channel Divinity".to_string()
                } else if kind == "lands_aid" {
                    "action · 1 Wild Shape".to_string()
                } else {
                    "action".to_string()
                };
                if let Some(c) = spell_opt {
                    if self.replay_version >= 19 && c.free {
                        if template.caster.as_ref().is_some_and(|t| f.rule_version >= 37 && t.at_will.contains(&c.spell)) {
                            text.push_str(" · no spell slot");
                        } else {
                            text.push_str(&format!(" + {} free cast", self.free_cast_source(actor, c.spell)));
                        }
                    } else if c.at_level > 0 {
                        text.push_str(&format!(" + level {} slot", c.at_level));
                    }
                    if c.mm.is_some() {
                        text.push_str(" + sorcery points");
                    }
                }
                text
            }
        },
        };

        let mut description = label.clone();
        if !option_parts.is_empty() {
            description.push_str(&format!(" ({})", option_parts.join(", ")));
        }
        let blind_dis = true;
        if !targets.is_empty() {
            let names: Vec<&str> = targets.iter().map(|&t| self.unit_display_name(t)).collect();
            description.push_str(" → ");
            description.push_str(&names.join(", "));
        } else if let Some(square) = match &cand.act {
            Act::BlindAttack { square, .. }
            | Act::BlindTwoWeaponAttack { square, .. }
            | Act::BlindMartialArtsUnarmed { square }
            | Act::BlindFlurryOfBlows { square }
            | Act::SacredBlindAttack { square, .. } => Some(*square),
            _ => None,
        } {
            if self.replay_version >= 19 {
                description.push_str(&format!(" → {} (Disadvantage — unseen target)", cell_label(square)));
            }
        } else if let Some((px, py)) = point {
            if category == "spell" {
                let col = (b'A' + (px as u8)) as char;
                description.push_str(&format!(" → {col}{}", py + 1));
            }
        }
        if let Some((dx, dy)) = dest {
            if kind == "move" {
                description = format!("Move to {dx}, {dy}");
            }
        }
        if kind == "stand" {
            description = "Stand up from prone".to_string();
        }
        if kind == "bardic_inspiration" {
            let die = f.units[actor].t.bardic_inspiration_die;
            let sides = if die.sides > 0 { die.sides } else { 6 };
            let die_text = if die.sides > 0 { die.text() } else { "1d6".to_string() };
            description.push_str(&format!(" ({die_text} for 1h; auto-triggers when an attack or saving throw fails by 1–{sides})"));
        }

        let is_thrown = match &cand.act {
            Act::Attack { atk, .. }
            | Act::BlindAttack { atk, .. }
            | Act::BlindTwoWeaponAttack { atk, .. }
            | Act::SacredBlindAttack { atk, .. } => self.fight.as_ref().unwrap().units[actor].t.attacks[*atk].thrown,
            _ => false,
        };
        let mut option_str = if option_parts.is_empty() { None } else { Some(option_parts.join(" · ")) };
        if kind == "attack" && is_thrown {
            option_str = Some("thrown".to_string());
            label = format!("{label} (thrown)");
        }

        let aim = match &cand.act {
            Act::BlindAttack { square, .. }
            | Act::BlindTwoWeaponAttack { square, .. }
            | Act::BlindMartialArtsUnarmed { square }
            | Act::BlindFlurryOfBlows { square }
            | Act::SacredBlindAttack { square, .. } if self.replay_version >= 19 => Some(*square),
            Act::Move(_) | Act::MoveSteed { .. } | Act::DismountSteed { .. }
                | Act::SteedFeyStep { .. } => dest,
            _ => point,
        };
        let is_square_attack = self.replay_version >= 19
            && matches!(
                &cand.act,
                Act::BlindAttack { .. }
                    | Act::BlindTwoWeaponAttack { .. }
                    | Act::BlindMartialArtsUnarmed { .. }
                    | Act::BlindFlurryOfBlows { .. }
                    | Act::SacredBlindAttack { .. }
            );
        let mut view = Map::new();
        view.insert("id".into(), json!(format!("r{}-{index}", self.revision)));
        view.insert("kind".into(), json!(kind));
        view.insert("category".into(), json!(category));
        view.insert("label".into(), json!(label));
        if !(kind != "move" && (target_ids.len() > 1 || point.is_some())) {
            view.insert("description".into(), json!(description));
        }
        if !target_ids.is_empty() && !is_square_attack {
            view.insert("target_id".into(), json!(target_ids[0]));
            view.insert("target_ids".into(), json!(target_ids));
        }
        if is_square_attack {
            view.insert("square_attack".into(), json!(true));
            view.insert("disadvantage".into(), json!(blind_dis));
        }
        if let Some((ax, ay)) = aim {
            view.insert("x".into(), json!(ax));
            view.insert("y".into(), json!(ay));
        }
        view.insert("cost".into(), json!(cost));
        if let Some((number, count)) = ray {
            view.insert("ray_number".into(), json!(number));
            view.insert("ray_count".into(), json!(count));
        }
        if let Some(a) = &allocation {
            let mut limits = Map::new();
            if point.is_none() {
                limits.insert("min".into(), json!(a.min));
                limits.insert("max".into(), json!(a.max));
                limits.insert("repeat".into(), json!(a.repeat));
                if let Some(ft) = a.apart_ft { limits.insert("apart_ft".into(), json!(ft)); }
                if spell_opt.is_some_and(|c| c.heightened_target.is_some()) {
                    limits.insert("heightened".into(), json!(true));
                }
            }
            limits.insert("targets".into(), json!(a.pool.iter().map(|&t| &f.units[t].id).collect::<Vec<_>>()));
            view.insert("allocation".into(), Value::Object(limits));
        }
        if !aid_no_hp.is_empty() {
            view.insert("aid_no_hp_targets".into(), json!(aid_no_hp.iter().map(|&t| &f.units[t].id).collect::<Vec<_>>()));
        }
        if let Act::CreateSpellSlot { level } | Act::ConvertSpellSlot { level } | Act::FontOfInspiration { level } = &cand.act {
            view.insert("at_level".into(), json!(level));
        }
        if let Some(c) = spell_opt {
            view.insert("spell".into(), json!(c.spell.key()));
            if self.replay_version >= 19 && c.free { view.insert("free_cast".into(), json!(true)); }
            view.insert("spell_level".into(), json!(c.spell.level()));
            view.insert("at_level".into(), json!(c.at_level));
            if let Some(mm) = c.mm {
                view.insert("metamagic".into(), json!(mm.key()));
            }
        }
        let special_cast = match &cand.act {
            Act::FindSteed { level, free, .. } => Some((SpellId::FindSteed, *level, *free)),
            Act::MagicWeapon { level, free, .. } => Some((SpellId::MagicWeapon, *level, *free)),
            _ => None,
        };
        if let Some((spell, level, free)) = special_cast {
            view.insert("spell".into(), json!(spell.key()));
            view.insert("spell_level".into(), json!(spell.level()));
            view.insert("at_level".into(), json!(level));
            if free { view.insert("free_cast".into(), json!(true)); }
        }
        if let Some(m) = mode_opt {
            view.insert("mode".into(), json!(m));
        }
        if let Some(opt) = option_str {
            view.insert("option".into(), json!(opt));
        }
        if let Act::Move(p) | Act::MoveSteed { path: p } = &cand.act {
            let path_json: Vec<[i32; 2]> = p.iter().map(|&(x, y)| [x, y]).collect();
            view.insert("path".into(), json!(path_json));
        }
        if let Act::LandsAid { center, damage_targets, heal_target } = &cand.act {
            let f = self.fight.as_ref().unwrap();
            let su: Vec<Value> = f.lands_aid_sphere_units(*center).into_iter().filter(|&u| !self.concealed_from_heroes(u)).map(|u| {
                json!({
                    "id": f.units[u].id,
                    "idx": u,
                    "name": self.unit_display_name(u),
                    "team": f.units[u].team,
                    "hp": f.units[u].hp,
                    "max_hp": f.max_hp_of(u),
                })
            }).collect();
            view.insert("sphere_units".into(), json!(su));
            let dmg_ids: Vec<&str> = damage_targets.iter().copied().filter(|&u| !self.concealed_from_heroes(u)).map(|u| f.units[u].id.as_str()).collect();
            view.insert("damage_target_ids".into(), json!(dmg_ids));
            if let Some(ht) = heal_target {
                view.insert("heal_target_id".into(), json!(f.units[*ht].id));
            }
        }

        let area_aim = point.or_else(|| {
            if self.replay_version >= 40 && spell_key == Some("ice_knife") {
                targets.first().map(|&t| self.fight.as_ref().unwrap().units[t].pos)
            } else { None }
        });
        if let Some((px, py)) = area_aim {
            let akey = if self.replay_version >= 40 && spell_key == Some("fog_cloud") {
                format!("fog_cloud:{}@{px},{py}", spell_opt.unwrap().at_level)
            } else {
                format!("{}@{px},{py}", spell_key.unwrap_or(kind))
            };
            if !self.areas.contains_key(&akey) {
                let cells = self.action_area_info(actor, &cand.act, Some((px, py))).map(|(_, c)| c).unwrap_or_default();
                self.areas.insert(akey.clone(), cells);
            }
            let cells = self.areas.get(&akey).cloned().unwrap_or_default();
            if !cells.is_empty() {
                view.insert("area".into(), json!(akey));
                let f = self.fight.as_ref().unwrap();
                let caught = if self.replay_version >= 19 {
                    let exclude = if matches!(&cand.act, Act::LandsAid { .. })
                        || matches!(&cand.act, Act::Spell(c) if matches!(c.spell, SpellId::AcidSplash | SpellId::Shatter | SpellId::FaerieFire))
                        || (self.replay_version >= 40 && matches!(&cand.act, Act::Spell(c) if c.spell == SpellId::IceKnife))
                    {
                        None
                    } else {
                        Some(actor)
                    };
                    let squares: Vec<Pos> = cells.iter().map(|&[x, y]| (x, y)).collect();
                    f.creatures_in_squares(&squares, exclude)
                } else {
                    let mut occupants = Vec::new();
                    for [x, y] in cells {
                        if let Some(u) = f.token_at((x, y)) {
                            if u != actor && !occupants.contains(&u) { occupants.push(u); }
                        }
                    }
                    occupants
                };
                let affected: Vec<usize> = if self.replay_version >= 40 && matches!(spell_key, Some("fog_cloud")) {
                    Vec::new()
                } else { caught };
                let hits: Vec<String> = affected.iter()
                    .filter(|&&u| f.opposing(actor, u) && (self.replay_version < 19 || !f.units[u].hidden() || f.can_see(actor, u)))
                    .map(|&u| f.units[u].id.clone()).collect();
                let allies: Vec<String> = if self.replay_version >= 40 {
                    match &cand.act {
                        Act::LandsAid { damage_targets, .. } => damage_targets.iter()
                            .filter(|&&u| !f.opposing(actor, u))
                            .map(|&u| f.units[u].id.clone()).collect(),
                        _ => affected.iter().filter(|&&u| !f.opposing(actor, u)).map(|&u| f.units[u].id.clone()).collect(),
                    }
                } else {
                    affected.iter().filter(|&&u| !f.opposing(actor, u)).map(|&u| f.units[u].id.clone()).collect()
                };
                if self.replay_version >= 19 || !hits.is_empty() {
                    view.insert("hits".into(), json!(hits));
                }
                if self.replay_version >= 19 || !allies.is_empty() {
                    view.insert("allies".into(), json!(allies));
                }
            }
        }

        if self.replay_version >= 19 {
            let f = self.fight.as_ref().unwrap();
            let here = f.units[actor].pos;
            let origin = match &cand.act {
                Act::Attack { atk, .. } | Act::Cleave { atk, .. }
                    if f.units[actor].t.attacks[*atk].save_attack.is_none_or(|(ab, _)| ab == crate::content::Ability::Dex) => Some(here),
                Act::DragonsBreathExhale => Some(here),
                Act::SpiritualWeaponAttack { target } => Some(f.force_attack_origin(actor, *target, f.active_force(actor))),
                Act::Spell(c) => match c.spell {
                    SpellId::AcidSplash => c.point,
                    SpellId::Fireball if self.replay_version >= 40 => c.point,
                    SpellId::SpiritualWeapon => c.targets.first().map(|&t| f.force_attack_origin(actor, t, None)),
                    SpellId::BurningHands | SpellId::GuidingBolt | SpellId::RayOfFrost | SpellId::Firebolt
                    | SpellId::SorcerousBurst | SpellId::ScorchingRay | SpellId::ChromaticOrb
                    | SpellId::StarryWisp | SpellId::PoisonSpray => Some(here),
                    SpellId::LightningBolt if self.replay_version >= 40 => Some(here),
                    SpellId::RayOfSickness if self.replay_version >= 40 => Some(here),
                    _ => None,
                },
                _ => None,
            };
            if let Some(origin) = origin {
                let hidden = crate::encode::masked_from(f, f.units[actor].team);
                let mut bonuses = serde_json::Map::new();
                let affected = ["hits", "allies"].into_iter().flat_map(|key| view.get(key).and_then(Value::as_array))
                    .flatten().filter_map(Value::as_str);
                let aimed = reachable.iter().map(|&t| f.units[t].id.as_str());
                for id in aimed.chain(affected) {
                    if let Some(t) = f.units.iter().position(|unit| unit.id == id) {
                        let area = matches!(&cand.act, Act::DragonsBreathExhale)
                            || matches!(&cand.act, Act::Spell(c) if matches!(c.spell, SpellId::AcidSplash | SpellId::BurningHands | SpellId::Fireball | SpellId::LightningBolt));
                        let from_actor = !area && (matches!(&cand.act, Act::Attack { .. } | Act::Cleave { .. } | Act::DragonsBreathExhale) || matches!(&cand.act, Act::Spell(c) if !matches!(c.spell, SpellId::AcidSplash | SpellId::Fireball | SpellId::SpiritualWeapon)));
                        let bonus = if area {
                            f.known_point_cover(origin, t, hidden)
                        } else if self.replay_version >= 40 && from_actor {
                            f.known_cover_from_unit(actor, t, hidden)
                        } else {
                            f.known_cover((!area).then_some(actor), origin, t, hidden)
                        };
                        if bonus > 0 && hidden & (1 << t) == 0 { bonuses.insert(id.to_owned(), json!(bonus)); }
                    }
                }
                if !bonuses.is_empty() { view.insert("cover".into(), Value::Object(bonuses)); }
            }
        }
        if self.replay_version >= 40 {
            let f = self.fight.as_ref().unwrap();
            let unit = &f.units[actor];
            match &cand.act {
                Act::SecondWind => {
                    view.insert("uses_left".into(), json!(unit.second_wind_count));
                    view.insert("uses_max".into(), json!(unit.t.second_wind_uses));
                }
                Act::ActionSurge => {
                    view.insert("uses_left".into(), json!(unit.action_surge_count));
                    view.insert("uses_max".into(), json!(unit.t.action_surge_uses));
                }
                Act::Spell(c) if c.spell == SpellId::Sleep => {
                    let immune_targets: Vec<String> = target_ids.iter().filter_map(|id| {
                        let u = f.units.iter().find(|x| &x.id == id)?;
                        if u.t.immune_exhaustion || u.t.immune_incapacitated {
                            Some(id.clone())
                        } else {
                            None
                        }
                    }).collect();
                    if !immune_targets.is_empty() {
                        view.insert("immune_targets".into(), json!(immune_targets));
                        view.insert("immune_note".into(), json!("Target immune to Exhaustion/Sleep"));
                    }
                }
                Act::Spell(c) if c.spell == SpellId::Command => {
                    if let Some(word) = c.cmd {
                        view.insert("command_word".into(), json!(word.key()));
                    }
                }
                _ => {}
            }
        }
        Value::Object(view)
    }

}

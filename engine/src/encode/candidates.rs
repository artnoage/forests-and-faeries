use crate::content::{Ability, Dice, Dmg, OnHit, SpellId};
use crate::dice::{plus_string_modifier, prob_at_least, save_fail_chance};
use crate::effects::{EffKey, ObjKind};
use crate::engine::{Act, Fight, St, UnitCells, WeaponKind};
use crate::map::Pos;
use crate::spells::{Cast, Mm};
use crate::trace::RollMode;

use super::features::{b, dice_stats, Ctx};
use super::obs::INF;
use super::schema::*;

// ----------------------------------------------------------------------------
// Candidates
// ----------------------------------------------------------------------------

/// Target pointers with multiplicity (at most `T`, first come first kept).
#[derive(Default)]
pub(super) struct Targets {
    pub(super) list: [(usize, u8); T],
    pub(super) len: usize,
}

impl Targets {
    fn add(&mut self, u: usize) {
        for e in self.list[..self.len].iter_mut() {
            if e.0 == u {
                e.1 = e.1.saturating_add(1);
                return;
            }
        }
        if self.len < T {
            self.list[self.len] = (u, 1);
            self.len += 1;
        }
    }
}

/// Per-target sums of the rules estimates.
#[derive(Default)]
struct Est {
    p_sum: f64,
    p_n: f64,
    dmg_enemies: f64,
    dmg_allies: f64,
    heal: f64,
    enemies: Vec<usize>,
    allies: Vec<usize>,
    adv: bool,
    dis: bool,
    crit: f64,
    downed: bool,
    concentration: bool,
    /// Expected damage to the first enemy target and its hit points.
    lethal: Option<(f64, i32)>,
}

impl Est {
    /// One target hit `count` times with success chance `p` for `dmg`
    /// expected damage in total (after resistance).
    fn hit(&mut self, f: &Fight, a: usize, t: usize, count: f64, p: f64, dmg: f64) {
        let enemy = f.units[t].team != f.units[a].team;
        if enemy {
            self.p_sum += p * count;
            self.p_n += count;
            self.dmg_enemies += dmg;
            if !self.enemies.contains(&t) {
                self.enemies.push(t);
            }
            if self.lethal.is_none() {
                self.lethal = Some((dmg, f.units[t].hp));
                self.downed = !f.units[t].conscious();
            }
            if dmg > 0.0 && f.units[t].concentration.is_some() {
                self.concentration = true;
            }
        } else {
            self.dmg_allies += dmg;
            if !self.allies.contains(&t) {
                self.allies.push(t);
            }
        }
    }

    fn ally(&mut self, t: usize, heal: f64) {
        self.heal += heal;
        if !self.allies.contains(&t) {
            self.allies.push(t);
        }
    }

    fn write(&self, row: &mut [f32]) {
        row[ai!("p_success")] = if self.p_n > 0.0 { (self.p_sum / self.p_n) as f32 } else { 0.0 };
        row[ai!("exp_dmg_enemies_div40")] = (self.dmg_enemies / 40.0) as f32;
        row[ai!("exp_heal_div20")] = (self.heal / 20.0) as f32;
        row[ai!("exp_dmg_allies_div40")] = (self.dmg_allies / 40.0) as f32;
        row[ai!("enemies_affected_div4")] = self.enemies.len() as f32 / 4.0;
        row[ai!("allies_affected_div4")] = self.allies.len() as f32 / 4.0;
        row[ai!("advantage")] = b(self.adv);
        row[ai!("disadvantage")] = b(self.dis);
        row[ai!("target_downed")] = b(self.downed);
        row[ai!("provokes_concentration")] = b(self.concentration);
        row[ai!("p_crit")] = self.crit as f32;
        if let Some((d, hp)) = self.lethal {
            row[ai!("lethal_frac")] = (d / hp.max(1) as f64).min(1.0) as f32;
        }
    }
}

/// The candidate row of `act` for actor `a`; returns (cell, spell id, attack id).
pub(super) fn encode_cand(cx: &Ctx, a: usize, act: &Act, row: &mut [f32], tg: &mut Targets) -> (i16, i16, i16) {
    let f = cx.f;
    let unit = &f.units[a];
    let mut cell: i16 = -1;
    let mut spell_id: i16 = -1;
    let mut attack_id: i16 = -1;
    let mut est = Est::default();
    match act {
        Act::EndTurn => {
            row[ai!("is_end_turn")] = 1.0;
            row[ai!("no_cost")] = 1.0;
        }
        Act::Move(path) => {
            let from = unit.pos;
            let dest = *path.last().unwrap_or(&from);
            cell = cx.canvas(dest) as i16;
            let difficult = f.difficult(a, dest) && !unit.t.fly;
            // movement spent: every step of the path (a one-square move: one step)
            let mut cost = 0;
            for &p in path.iter().skip(1) {
                cost += 1 + (f.difficult(a, p) && !unit.t.fly) as i32 + unit.prone() as i32;
            }
            row[ai!("move_squares_div12")] = cost as f32 / 12.0;
            let (dx, dy) = ((dest.0 - from.0).signum(), (dest.1 - from.1).signum());
            let dir = match (dx, dy) {
                (-1, -1) => Some(0),
                (0, -1) => Some(1),
                (1, -1) => Some(2),
                (-1, 0) => Some(3),
                (1, 0) => Some(4),
                (-1, 1) => Some(5),
                (0, 1) => Some(6),
                (1, 1) => Some(7),
                _ => None,
            };
            if let Some(d) = dir {
                row[ai!("dir_nw") + d] = 1.0;
            }
            let g = &f.grid;
            if !f.any_large {
                let es = |p: Pos| -> f32 {
                    let s = cx.sc.enemy_steps[g.index(p.0, p.1)];
                    if s == INF { 1.0 } else { (s as f32).min(32.0) / 32.0 }
                };
                row[ai!("enemy_steps_before_div32")] = es(from);
                row[ai!("enemy_steps_after_div32")] = es(dest);
                let oas = f.opportunity_attacks(a, path).iter().filter(|&&(e, _)| !cx.masked(e)).count();
                row[ai!("opportunity_attacks_div4")] = oas as f32 / 4.0;
                let di = g.index(dest.0, dest.1);
                row[ai!("dest_threat_div4")] = cx.sc.threat[di] as f32 / 4.0;
                row[ai!("dest_exposure_div4")] = cx.sc.exposure[di] as f32 / 4.0;
                let (mut leaves, mut enters) = (false, false);
                for (e, eu) in f.units.iter().enumerate() {
                    if !cx.enemy(e) || !eu.conscious() || cx.masked(e) {
                        continue;
                    }
                    if let Some(reach) = eu.t.melee_ft {
                        let before = f.within_reach(eu.pos, from, reach);
                        let after = f.within_reach(eu.pos, dest, reach);
                        leaves |= before && !after;
                        enters |= !before && after;
                    }
                }
                row[ai!("leaves_enemy_reach")] = b(leaves);
                row[ai!("enters_enemy_reach")] = b(enters);
            } else {
                encode_move_multisquare(cx, a, path, from, dest, row);
            }
            row[ai!("dest_difficult")] = b(difficult);
            row[ai!("prone_move")] = b(unit.prone());
            if cx.v2 {
                row[ai!("dest_sees_fear_source")] = b(sees_fear_source_from(cx, a, dest));
                row[ai!("dest_visited")] = b(unit.trail.contains(&dest));
                // the path starts on the mover's square
                row[ai!("path_steps_div12")] = path.len().saturating_sub(1) as f32 / 12.0;
            }
        }
        Act::Attack { atk, target, reaction } => {
            attack_id = cx.ids.attack[unit.tid as usize][*atk];
            if *reaction {
                row[ai!("uses_reaction")] = 1.0;
                row[ai!("is_opportunity_attack")] = 1.0;
            } else if unit.t.attacks[*atk].bonus_action {
                row[ai!("uses_bonus_action")] = 1.0;
            } else {
                row[ai!("uses_action")] = 1.0;
            }
            weapon_descriptor(f, a, *atk, Some(*target), false, row);
            attack_estimate(f, a, *atk, *target, false, &mut est);
            tg.add(*target);
            if cx.v2 {
                attack_riders(f, a, *atk, Some((*target, est.p_sum)), cx.version, row);
            }
        }
        Act::BlindAttack { atk, square, .. } => {
            attack_id = cx.ids.attack[unit.tid as usize][*atk];
            row[ai!("uses_action")] = 1.0;
            row[ai!("blind")] = 1.0;
            cell = cx.canvas(*square) as i16;
            // an unseen creature standing there is attacked normally
            // (`_resolve_blind_attack`); an empty square is a certain miss,
            // and so is the square of a creature masked from the view team
            let occupant = (0..f.units.len())
                .find(|&o| o != a && f.unit_occupies(o, *square) && !f.units[o].dead() && !f.can_see(a, o))
                .filter(|&o| !cx.masked(o));
            weapon_descriptor(f, a, *atk, occupant, false, row);
            if let Some(o) = occupant {
                attack_estimate(f, a, *atk, o, false, &mut est);
            }
            if cx.v2 {
                attack_riders(f, a, *atk, occupant.map(|o| (o, est.p_sum)), cx.version, row);
            }
        }
        Act::Dash => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("dash_squares_div12")] = (f.speed_of(a) / 5) as f32 / 12.0;
        }
        Act::Disengage => {
            row[ai!("uses_action")] = 1.0;
        }
        Act::Dodge => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("dodge")] = 1.0;
        }
        Act::Stand => {
            row[ai!("stand")] = 1.0;
            row[ai!("move_squares_div12")] = (f.speed_of(a) / 2 / 5) as f32 / 12.0;
        }
        Act::SecondWind => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
            row[ai!("heals")] = 1.0;
            let (mean, _, _) = dice_stats(unit.t.second_wind_die);
            est.p_sum = 1.0;
            est.p_n = 1.0;
            est.ally(a, regained(f, a, mean.min(missing_hp(f, a))));
        }
        Act::ActionSurge => {
            row[ai!("no_cost")] = 1.0;
            row[ai!("action_surge")] = 1.0;
        }
        // G8b: Nimble Escape's bonus actions (the kind is in `cand_ids`)
        Act::DisengageBonus | Act::HideBonus => {
            row[ai!("uses_bonus_action")] = 1.0;
        }
        // a native reaction option, never an external row
        Act::RedirectAttack { ally, .. } => {
            row[ai!("uses_reaction")] = 1.0;
            tg.add(*ally);
        }
        // Chruna (GENERAL_ENV.md "Chruna"): the kind is in `cand_ids`; the
        // rage and reckless state are not visible in v2 (documented gaps)
        Act::Rage => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("duration_div10")] = 1.0;
        }
        Act::ExtendRage => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::RecklessAttack => {
            row[ai!("no_cost")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::Cleave { atk, target } => {
            attack_id = cx.ids.attack[unit.tid as usize][*atk];
            row[ai!("no_cost")] = 1.0;
            weapon_descriptor(f, a, *atk, Some(*target), true, row);
            attack_estimate(f, a, *atk, *target, true, &mut est);
            tg.add(*target);
            if cx.v2 {
                attack_riders(f, a, *atk, Some((*target, est.p_sum)), cx.version, row);
            }
        }
        Act::FirstAid { target } => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("heals")] = 1.0;
            tg.add(*target);
            let p = prob_at_least(20, plus_string_modifier(unit.medicine_mod()), 10, RollMode::Normal);
            est.p_sum = p;
            est.p_n = 1.0;
            est.ally(*target, 0.0);
        }
        Act::EscapeGrapple { target } => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
            tg.add(*target);
            let dc = unit.grappled_by.iter().find(|&&(g, _)| g == *target).and_then(|&(_, d)| d).unwrap_or(10);
            row[ai!("save_dc_div20")] = dc as f32 / 20.0;
            let best_mod = unit.athletics_mod().max(unit.acrobatics_mod());
            est.p_sum = prob_at_least(20, plus_string_modifier(best_mod), dc, RollMode::Normal);
            est.p_n = 1.0;
        }
        Act::BreakFree { target } => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
            tg.add(*target);
            let dc = f
                .active_effects(*target, EffKey::EscapableRestraint)
                .into_iter()
                .find_map(|o| match f.objs[o as usize].kind {
                    ObjKind::EntangleRestraint { dc, .. } => Some(dc),
                    _ => None,
                })
                .unwrap_or(10);
            row[ai!("save_dc_div20")] = dc as f32 / 20.0;
            est.p_sum = prob_at_least(20, plus_string_modifier(unit.athletics_mod()), dc, RollMode::Normal);
            est.p_n = 1.0;
        }
        Act::DropGrapple { target } => {
            row[ai!("no_cost")] = 1.0;
            row[ai!("forced")] = 1.0;
            tg.add(*target);
        }
        Act::NpcAreaAbility { idx, target } => {
            let def = &unit.t.area_abilities[*idx];
            if def.bonus_action {
                row[ai!("uses_bonus_action")] = 1.0;
            } else {
                row[ai!("uses_action")] = 1.0;
            }
            row[ai!("save_based")] = 1.0;
            row[ai!("save_vs_str") + def.save.idx()] = 1.0;
            row[ai!("save_dc_div20")] = def.dc as f32 / 20.0;
            row[ai!("half_on_save")] = b(def.half_on_success);
            if def.shape == "cone" {
                row[ai!("area_cone")] = 1.0;
            } else {
                row[ai!("area_sphere")] = 1.0;
            }
            let (mean, max, _) = dice_stats(def.damage);
            row[ai!("dmg_mean_div20")] = (mean / 20.0) as f32;
            row[ai!("dmg_max_div40")] = (max / 40.0) as f32;
            row[ai!("dmg_acid") + def.damage_type as usize] = 1.0;
            if let Some(p) = *target {
                cell = cx.canvas(p) as i16;
            }
            let squares = match def.shape {
                "radius" | "self" | "emanation" => f.squares_in_radius(unit.pos, def.range, true),
                _ => match *target {
                    Some(dir) => f.squares_in_cone(unit.pos, dir, (def.range / 5).max(1), true),
                    None => Vec::new(),
                },
            };
            for c in f.creatures_in_squares(&squares, Some(a)) {
                if cx.masked(c) {
                    continue;
                }
                tg.add(c);
                area_save(f, a, c, def.save, def.dc, mean, def.half_on_success, def.damage_type, false, &mut est);
            }
        }
        Act::NpcTeleport { idx, dest } => {
            let def = &unit.t.teleports[*idx];
            if def.bonus_action {
                row[ai!("uses_bonus_action")] = 1.0;
            } else {
                row[ai!("uses_action")] = 1.0;
            }
            row[ai!("targets_self")] = 1.0;
            let rng = if def.tree_stride { def.tree_range } else { def.range };
            row[ai!("range_div120")] = rng as f32 / 120.0;
            if cx.version.is_v4_plus() {
                row[ai!("is_teleport")] = 1.0;
            }
            cell = cx.canvas(*dest) as i16;
            est.p_sum = 1.0;
            est.p_n = 1.0;
        }
        Act::LuringSong => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("concentration")] = 1.0;
            row[ai!("ends_concentration")] = b(unit.concentration.is_some());
            row[ai!("save_based")] = 1.0;
            row[ai!("save_vs_wis")] = 1.0;
            if cx.version.is_v4_plus() {
                row[ai!("rider_charm")] = 1.0;
            }
            if let Some(cfg) = unit.t.luring_song {
                row[ai!("save_dc_div20")] = cfg.dc as f32 / 20.0;
                for t in f.luring_song_targets(a) {
                    if cx.masked(t) {
                        continue;
                    }
                    tg.add(t);
                    let p = if f.units[t].t.immune_charmed {
                        0.0
                    } else {
                        f.save_fail_probability_ex(t, Ability::Wis, cfg.dc, f.units[t].t.fey_ancestry, false)
                    };
                    est.hit(f, a, t, 1.0, p, 0.0);
                }
            }
        }
        Act::NpcVanish => {
            if unit.t.vanish.as_ref().is_none_or(|v| v.bonus_action) {
                row[ai!("uses_bonus_action")] = 1.0;
            } else {
                row[ai!("uses_action")] = 1.0;
            }
            row[ai!("targets_self")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("concentration")] = 1.0;
            row[ai!("ends_concentration")] = b(unit.concentration.is_some());
            est.p_sum = 1.0;
            est.p_n = 1.0;
            est.ally(a, 0.0);
        }
        Act::BardicInspiration { target } => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("range_div120")] = 60.0 / 120.0;
            row[ai!("duration_div10")] = 1.0;
            if matches!(cx.version, Version::V5 | Version::V6) {
                row[ai!("bardic_inspiration")] = 1.0;
            }
            tg.add(*target);
            est.p_sum = 1.0;
            est.p_n = 1.0;
            est.ally(*target, 0.0);
        }
        Act::Spell(c) => {
            spell_id = cx.ids.spell(c.spell);
            spell_row(cx, a, c, row, tg, &mut est);
            if let Some(p) = c.point {
                cell = cx.canvas(p) as i16;
            }
        }
        Act::TurnUndead => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("channel_divinity")] = 1.0;
            row[ai!("save_vs_wis")] = 1.0;
            row[ai!("save_based")] = 1.0;
            let dc = f.spell_dc(a);
            row[ai!("save_dc_div20")] = dc as f32 / 20.0;
            let mut live = 0;
            let mut p_fright = 0.0;
            for t in f.turn_undead_targets(a) {
                if !f.opposing(a, t) || cx.masked(t) {
                    continue;
                }
                tg.add(t);
                if f.units[t].conscious() && !f.is_turned(t) {
                    live += 1;
                    let p = f.save_fail_chance_est(t, Ability::Wis, dc);
                    est.hit(f, a, t, 1.0, p, 0.0);
                    // a turned creature is also Frightened unless immune (`apply_turn`)
                    if !f.units[t].t.immune_frightened {
                        p_fright += p;
                    }
                }
            }
            row[ai!("turn_undead_targets_div4")] = live as f32 / 4.0;
            if cx.v2 {
                row[ai!("rider_frighten")] = 1.0;
                if live > 0 {
                    row[ai!("p_frighten")] = (p_fright / live as f64) as f32;
                }
            }
        }
        Act::DivineSpark { target, heal, dt } => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("channel_divinity")] = 1.0;
            let m = f.spell_mod(a);
            let amount = 4.5 + m as f64;
            tg.add(*target);
            if *heal {
                row[ai!("spark_heal")] = 1.0;
                row[ai!("heals")] = 1.0;
                est.p_sum = 1.0;
                est.p_n = 1.0;
                est.ally(*target, regained(f, *target, amount.min(missing_hp(f, *target)).max(0.0)));
            } else {
                row[ai!("spark_harm")] = 1.0;
                let dc = f.spell_dc(a);
                row[ai!("save_vs_con")] = 1.0;
                row[ai!("save_based")] = 1.0;
                row[ai!("save_dc_div20")] = dc as f32 / 20.0;
                row[ai!("half_on_save")] = 1.0;
                row[ai!("dmg_mean_div20")] = (amount / 20.0) as f32;
                row[ai!("dmg_max_div40")] = (8 + m) as f32 / 40.0;
                row[ai!("dmg_acid") + *dt as usize] = 1.0;
                let fail = f.save_fail_chance_est(*target, Ability::Con, dc);
                let mult = f.damage_multiplier_est(*target, *dt);
                let dmg = (fail * amount + (1.0 - fail) * (amount / 2.0).floor()) * mult;
                est.hit(f, a, *target, 1.0, fail, dmg);
            }
        }
        Act::PreserveLife(alloc) => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("channel_divinity")] = 1.0;
            row[ai!("heals")] = 1.0;
            let total: i32 = alloc.iter().map(|e| e.1).sum();
            row[ai!("preserve_life_div20")] = total as f32 / 20.0;
            est.p_sum = 1.0;
            est.p_n = 1.0;
            for &(c, amount) in alloc {
                tg.add(c);
                est.ally(c, regained(f, c, amount as f64));
            }
        }
        Act::MountSteed { steed } => {
            tg.add(*steed);
            cell = cx.canvas(f.units[*steed].pos) as i16;
        }
        Act::DismountSteed { pos } => cell = cx.canvas(*pos) as i16,
        Act::MoveSteed { path } => {
            if let Some(&pos) = path.last() {
                cell = cx.canvas(pos) as i16;
            }
        }
        Act::SteedDash | Act::SteedDisengage | Act::SteedDodge => {},
        Act::SteedHeal { target } | Act::SteedGlare { target } => {
            row[ai!("uses_bonus_action")] = 1.0;
            tg.add(*target);
        }
        Act::SteedFeyStep { destination } => {
            row[ai!("uses_bonus_action")] = 1.0;
            cell = cx.canvas(*destination) as i16;
        }
        Act::FindSteed { pos, level, free, .. } => {
            spell_id = cx.ids.spell(SpellId::FindSteed);
            row[ai!("spell")] = 1.0;
            row[ai!("uses_action")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("free_cast")] = b(*free);
            row[ai!("cast_level_div9")] = *level as f32 / 9.0;
            cell = cx.canvas(*pos) as i16;
        }
        Act::MagicWeapon { holder, level, free, .. } => {
            spell_id = cx.ids.spell(SpellId::MagicWeapon);
            row[ai!("spell")] = 1.0;
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("free_cast")] = b(*free);
            row[ai!("cast_level_div9")] = *level as f32 / 9.0;
            tg.add(*holder);
        }
        Act::SacredWeaponAttack { target, choice, .. } => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("channel_divinity")] = b(choice.activate);
            tg.add(*target);
        }
        Act::SacredBlindAttack { square, choice, .. } => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("channel_divinity")] = b(choice.activate);
            cell = cx.canvas(*square) as i16;
        }
        Act::DismissSacredWeapon => row[ai!("no_cost")] = 1.0,
        Act::MartialArtsUnarmed { target } | Act::FlurryOfBlows { target } | Act::MonkUnarmedOption { target, .. } => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("range_div120")] = 5.0 / 120.0;
            tg.add(*target);
        }
        Act::BlindMartialArtsUnarmed { square } | Act::BlindFlurryOfBlows { square } => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("range_div120")] = 5.0 / 120.0;
            cell = cx.canvas(*square) as i16;
        }
        Act::BlindTwoWeaponAttack { atk, square, nick } => {
            let def = &f.units[a].t.attacks[*atk];
            row[ai!("uses_bonus_action")] = b(!*nick);
            row[ai!("range_div120")] = (def.range_max.max(def.range) as f32 / 120.0).min(1.0);
            cell = cx.canvas(*square) as i16;
        }
        Act::PatientDefenseDisengage
        | Act::PatientDefenseDodge
        | Act::StepOfTheWindDash
        | Act::StepOfTheWindDisengageDash => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::UncannyMetabolism => {
            row[ai!("no_cost")] = 1.0;
            row[ai!("heals")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::HexTransfer { target } | Act::MoveHuntersMark { target } => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("range_div120")] = 90.0 / 120.0;
            tg.add(*target);
        }
        Act::HordeBreakerAttack { atk, target } => {
            let def = &f.units[a].t.attacks[*atk];
            row[ai!("no_cost")] = 1.0;
            row[ai!("range_div120")] = (def.range_max.max(def.range) as f32 / 120.0).min(1.0);
            tg.add(*target);
        }
        Act::EnsnaringStrike { target, .. } => {
            row[ai!("uses_bonus_action")] = 1.0;
            tg.add(*target);
        }
        Act::DeflectAttacksReaction => {
            row[ai!("targets_self")] = 1.0;
        }
        Act::DeflectAttacksRedirect { target } => {
            tg.add(*target);
        }
        Act::OpenHandChoice { .. } | Act::StunningStrikeChoice => {
            row[ai!("no_cost")] = 1.0;
        }
        Act::DivineSense => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("channel_divinity")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::LayOnHands { target, heal, .. } => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("heals")] = b(*heal > 0);
            row[ai!("range_div120")] = 5.0 / 120.0;
            tg.add(*target);
            est.p_sum = 1.0;
            est.p_n = 1.0;
            est.ally(*target, regained(f, *target, f64::from(*heal)));
        }
        Act::SpiritualWeaponMove { to } => {
            row[ai!("uses_bonus_action")] = 1.0;
            spell_id = cx.ids.spell(SpellId::SpiritualWeapon);
            cell = cx.canvas(*to) as i16;
        }
        Act::SpiritualWeaponAttack { target } => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("spiritual_weapon_attack")] = 1.0;
            row[ai!("spell_attack_roll")] = 1.0;
            row[ai!("melee")] = 1.0;
            spell_id = cx.ids.spell(SpellId::SpiritualWeapon);
            tg.add(*target);
            if let Some(force) = f.active_force(a) {
                if let ObjKind::Force { level, modifier, .. } = f.objs[force as usize].kind {
                    let n = 1 + (level - 2).max(0);
                    spell_attack_damage(f, f.force_attack_origin(a, *target, Some(force)), a, *target, WeaponKind::melee(), n, 8, modifier, Dmg::Force, 1.0, row, &mut est);
                }
            }
        }
        Act::FontOfInspiration { level } => {
            row[ai!("no_cost")] = 1.0;
            row[ai!("targets_self")] = 1.0;
            row[ai!("slot_level_div9")] = *level as f32 / 9.0;
        }
        Act::ShakeAwake { target } => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("range_div120")] = 5.0 / 120.0;
            est.p_sum = 1.0;
            est.p_n = 1.0;
            est.ally(*target, 0.0);
        }
        Act::DashBonus => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::SteadyAim => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::AdrenalineRush => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::TwoWeaponAttack { atk, target, nick, .. } => {
            attack_id = cx.ids.attack[unit.tid as usize][*atk];
            if *nick {
                row[ai!("no_cost")] = 1.0;
            } else {
                row[ai!("uses_bonus_action")] = 1.0;
            }
            weapon_descriptor(f, a, *atk, Some(*target), false, row);
            attack_estimate(f, a, *atk, *target, false, &mut est);
            tg.add(*target);
            if cx.v2 {
                attack_riders(f, a, *atk, Some((*target, est.p_sum)), cx.version, row);
            }
        }
        Act::CunningStrikeAttack { atk, target, .. } => {
            attack_id = cx.ids.attack[unit.tid as usize][*atk];
            row[ai!("uses_action")] = 1.0;
            weapon_descriptor(f, a, *atk, Some(*target), false, row);
            attack_estimate(f, a, *atk, *target, false, &mut est);
            tg.add(*target);
            if cx.v2 {
                attack_riders(f, a, *atk, Some((*target, est.p_sum)), cx.version, row);
            }
        }
        Act::CunningStrikeWithdraw(path) => {
            row[ai!("no_cost")] = 1.0;
            let dest = *path.last().unwrap_or(&unit.pos);
            cell = cx.canvas(dest) as i16;
        }
        Act::FirstAidBonus { target } => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("heals")] = 1.0;
            tg.add(*target);
            est.p_sum = 1.0;
            est.p_n = 1.0;
            est.ally(*target, 0.0);
        }
        Act::WildShape { .. } | Act::RevertWildShape => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::LandsAid { center, .. } | Act::CallLightningBolt { center } => {
            row[ai!("uses_action")] = 1.0;
            cell = cx.canvas(*center) as i16;
        }
        Act::WildResurgence { .. } => {
            row[ai!("no_cost")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::ProduceFlameThrow { target } => {
            row[ai!("uses_action")] = 1.0;
            tg.add(*target);
        }
        Act::Grapple { target, reaction } | Act::Shove { target, reaction, .. } => {
            if *reaction {
                row[ai!("no_cost")] = 1.0;
            } else {
                row[ai!("uses_action")] = 1.0;
            }
            tg.add(*target);
        }
        Act::Help { target, .. } => {
            row[ai!("uses_action")] = 1.0;
            tg.add(*target);
        }
        Act::Hide | Act::Ready { .. } => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
        }
        Act::CreateSpellSlot { level } => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("targets_self")] = 1.0;
            row[ai!("cast_level_div9")] = *level as f32 / 9.0;
            row[ai!("sorcery_points_div5")] = Fight::slot_creation_cost(*level) as f32 / 5.0;
        }
        Act::ConvertSpellSlot { level } => {
            row[ai!("no_cost")] = 1.0;
            row[ai!("targets_self")] = 1.0;
            row[ai!("slot_level_div9")] = *level as f32 / 9.0;
        }
        Act::InnateSorcery => {
            row[ai!("uses_bonus_action")] = 1.0;
            row[ai!("innate_sorcery")] = 1.0;
            row[ai!("targets_self")] = 1.0;
            row[ai!("buff")] = 1.0;
            row[ai!("duration_div10")] = 1.0;
        }
        Act::DragonsBreathExhale => {
            row[ai!("uses_action")] = 1.0;
            row[ai!("breath_exhale")] = 1.0;
            row[ai!("area_cone")] = 1.0;
            row[ai!("half_on_save")] = 1.0;
            row[ai!("save_vs_dex")] = 1.0;
            row[ai!("save_based")] = 1.0;
            if let Some(obj) = f.active_breath(a) {
                if let ObjKind::Breath { dt, dice, .. } = f.objs[obj as usize].kind {
                    let dc = f.spell_dc_for(f.objs[obj as usize].source, SpellId::DragonsBreath);
                    row[ai!("save_dc_div20")] = dc as f32 / 20.0;
                    let d = Dice::new(dice, 6, 0);
                    let (mean, max, _) = dice_stats(d);
                    row[ai!("dmg_mean_div20")] = (mean / 20.0) as f32;
                    row[ai!("dmg_max_div40")] = (max / 40.0) as f32;
                    row[ai!("dmg_acid") + dt as usize] = 1.0;
                    if let (_, Some(aim)) = f.best_cone(a, dt, dice, dc) {
                        cell = cx.canvas(aim) as i16;
                        let squares = f.squares_in_cone(unit.pos, aim, 3, true);
                        for c in f.creatures_in_squares(&squares, Some(a)) {
                            if cx.masked(c) {
                                continue;
                            }
                            tg.add(c);
                            area_save(f, a, c, Ability::Dex, dc - f.save_cover_from_unit(a, c, Ability::Dex), mean, true, dt, false, &mut est);
                        }
                    }
                }
            }
        }
    }
    est.write(row);
    if tg.list[..tg.len].iter().any(|&(u, _)| u == a) {
        row[ai!("targets_self")] = 1.0;
    }
    (cell, spell_id, attack_id)
}

/// The `ember-gen-v2` rider descriptors of an attack row (content data, so a
/// new creature with these keys needs no new ids) and, with a target and the
/// row's success chance `p` (a hit, or a failed save), the chance that the
/// curse or the fear takes hold: `p` unless the rider can't apply (the
/// target is dead or already cursed; immune to Frightened or warded against
/// the attacker by Protection from Evil and Good, as `apply_source_fear`).
fn attack_riders(f: &Fight, a: usize, atk: usize, target: Option<(usize, f64)>, version: Version, row: &mut [f32]) {
    let def = &f.units[a].t.attacks[atk];
    let curse = def.on_hit.iter().any(|o| matches!(o, OnHit::Curse));
    let fright = def.on_hit.iter().any(|o| matches!(o, OnHit::Frighten));
    row[ai!("rider_curse")] = b(curse);
    row[ai!("rider_frighten")] = b(fright);
    row[ai!("kill_at_zero")] = b(def.kill_at_zero);
    row[ai!("no_damage")] = b(def.no_damage);
    row[ai!("immune_on_save")] = b(def.save_immune);
    if version.is_v4_plus() {
        row[ai!("rider_push")] = b(def.on_hit.iter().any(|o| matches!(o, OnHit::Push { .. })));
        row[ai!("rider_grapple")] = b(def.on_hit.iter().any(|o| matches!(o, OnHit::Grapple { .. })));
        row[ai!("rider_charm")] = b(def.on_hit.iter().any(|o| matches!(o, OnHit::Charm { .. })));
        row[ai!("rider_consume_life")] = b(def.on_hit.iter().any(|o| matches!(o, OnHit::ConsumeLife { .. })));
    }
    if let Some((t, p)) = target {
        let tu = &f.units[t];
        if curse && !tu.dead() && !tu.cursed {
            row[ai!("p_curse")] = p as f32;
        }
        if fright && !tu.dead() && !tu.t.immune_frightened && !f.pfeg_wards(t, a) {
            row[ai!("p_frighten")] = p as f32;
        }
    }
}

#[cold]
#[inline(never)]
fn encode_move_multisquare(cx: &Ctx, a: usize, path: &[Pos], from: Pos, dest: Pos, row: &mut [f32]) {
    let f = cx.f;
    let g = &f.grid;
    let a_sz = f.effective_token_size(a);
    let es = |p: Pos| -> f32 {
        let s = if a_sz == 1 {
            cx.sc.enemy_steps[g.index(p.0, p.1)]
        } else {
            UnitCells::new(p, a_sz)
                .filter(|c| g.in_bounds(c.0, c.1))
                .map(|c| cx.sc.enemy_steps[g.index(c.0, c.1)])
                .min()
                .unwrap_or(INF)
        };
        if s == INF {
            1.0
        } else {
            (s as f32).min(32.0) / 32.0
        }
    };
    row[ai!("enemy_steps_before_div32")] = es(from);
    row[ai!("enemy_steps_after_div32")] = es(dest);
    let oas = f.opportunity_attacks(a, path).iter().filter(|&&(e, _)| !cx.masked(e)).count();
    row[ai!("opportunity_attacks_div4")] = oas as f32 / 4.0;
    let (dest_threat, dest_exposure) = if a_sz == 1 {
        let di = g.index(dest.0, dest.1);
        (cx.sc.threat[di], cx.sc.exposure[di])
    } else {
        let mut th = 0u8;
        let mut ex = 0u8;
        for c in UnitCells::new(dest, a_sz) {
            if g.in_bounds(c.0, c.1) {
                let ci = g.index(c.0, c.1);
                th = th.max(cx.sc.threat[ci]);
                ex = ex.max(cx.sc.exposure[ci]);
            }
        }
        (th, ex)
    };
    row[ai!("dest_threat_div4")] = dest_threat as f32 / 4.0;
    row[ai!("dest_exposure_div4")] = dest_exposure as f32 / 4.0;
    let (mut leaves, mut enters) = (false, false);
    for (e, eu) in f.units.iter().enumerate() {
        if !cx.enemy(e) || !eu.conscious() || cx.masked(e) {
            continue;
        }
        if let Some(reach) = eu.t.melee_ft {
            let e_sz = f.effective_token_size(e);
            let before = f.within_reach_footprints(eu.pos, e_sz, from, a_sz, reach);
            let after = f.within_reach_footprints(eu.pos, e_sz, dest, a_sz, reach);
            leaves |= before && !after;
            enters |= !before && after;
        }
    }
    row[ai!("leaves_enemy_reach")] = b(leaves);
    row[ai!("enters_enemy_reach")] = b(enters);
}

#[cold]
#[inline(never)]
fn sees_fear_source_from_multisquare(cx: &Ctx, a: usize, p: Pos) -> bool {
    let f = cx.f;
    let a_sz = f.effective_token_size(a);
    let mut m = cx.sc.fear[a];
    while m != 0 {
        let s = m.trailing_zeros() as usize;
        m &= m - 1;
        if cx.masked(s) {
            continue;
        }
        let src = &f.units[s];
        if src.hidden_stealth.is_some_and(|st| f.passive_perception_against(a, s) < st) {
            continue;
        }
        if a_sz == 1 && f.effective_token_size(s) == 1 {
            if f.grid.los(p, src.pos) {
                return true;
            }
        } else if UnitCells::new(p, a_sz)
            .filter(|c1| f.grid.in_bounds(c1.0, c1.1))
            .any(|c1| f.unit_cells(s).any(|c2| f.grid.in_bounds(c2.0, c2.1) && f.grid.los(c1, c2)))
        {
            return true;
        }
    }
    false
}

/// The actor at `p` would see an active source of its Frightened
/// (`Fight::can_see` from `p`; sources masked from the view are skipped).
fn sees_fear_source_from(cx: &Ctx, a: usize, p: Pos) -> bool {
    let f = cx.f;
    if f.any_large {
        return sees_fear_source_from_multisquare(cx, a, p);
    }
    let mut m = cx.sc.fear[a];
    while m != 0 {
        let s = m.trailing_zeros() as usize;
        m &= m - 1;
        if cx.masked(s) {
            continue;
        }
        let src = &f.units[s];
        if src.hidden_stealth.is_some_and(|st| f.passive_perception_against(a, s) < st) {
            continue;
        }
        if f.grid.los(p, src.pos) {
            return true;
        }
    }
    false
}

/// Hit points a heal restores: none on a cursed creature (Mummy status; the
/// rules estimate `exp_heal_div20` shows the curse to the policy).
fn regained(f: &Fight, t: usize, amount: f64) -> f64 {
    if f.units[t].cursed {
        0.0
    } else {
        amount
    }
}

fn missing_hp(f: &Fight, t: usize) -> f64 {
    if f.units[t].dead() {
        return 0.0;
    }
    (f.max_hp_of(t) - f.units[t].hp.max(0)).max(0) as f64
}

/// The weapon part of an attack row (the attack's own numbers).
fn weapon_descriptor(f: &Fight, a: usize, atk: usize, target: Option<usize>, cleave: bool, row: &mut [f32]) {
    let def = &f.units[a].t.attacks[atk];
    let (to_hit, dmg, graze) = f.attack_numbers_ex(a, atk, cleave);
    row[ai!("weapon_attack")] = 1.0;
    row[ai!("melee")] = b(!def.ranged);
    row[ai!("ranged")] = b(def.ranged);
    row[ai!("thrown")] = b(def.thrown);
    if !def.ranged {
        row[ai!("reach_div10")] = def.range as f32 / 10.0;
    }
    row[ai!("range_div120")] = def.range as f32 / 120.0;
    row[ai!("long_range_div600")] = def.range_max as f32 / 600.0;
    if let Some(t) = target {
        row[ai!("uses_long_range")] = b(def.ranged && f.dist(a, t) * 5 > def.range);
    }
    let (mut mean, mut max, _) = dice_stats(dmg);
    // Berserker Frenzy dice when a hit would get them (Chruna)
    if let Some(n) = f.frenzy_dice(a, def) {
        mean += 3.5 * n as f64;
        max += 6.0 * n as f64;
    }
    if !def.no_damage {
        row[ai!("dmg_acid") + def.damage_type as usize] = 1.0;
    }
    for (d, dt) in &def.additional {
        let (m, x, _) = dice_stats(*d);
        mean += m;
        max += x;
        row[ai!("dmg_acid") + *dt as usize] = 1.0;
    }
    row[ai!("dmg_mean_div20")] = (mean / 20.0) as f32;
    row[ai!("dmg_max_div40")] = (max / 40.0) as f32;
    if let Some((ab, dc)) = def.save_attack {
        row[ai!("save_based")] = 1.0;
        row[ai!("save_dc_div20")] = dc as f32 / 20.0;
        row[ai!("save_vs_str") + ab.idx()] = 1.0;
    } else {
        row[ai!("to_hit_div10")] = to_hit as f32 / 10.0;
    }
    for oh in &def.on_hit {
        match oh {
            OnHit::SaveCondition { .. } => row[ai!("rider_paralysis")] = 1.0,
            OnHit::LifeDrain => row[ai!("rider_life_drain")] = 1.0,
            OnHit::StrengthDrain => row[ai!("rider_strength_drain")] = 1.0,
            // no v1 slot: the attack-name embedding tells them apart (Mummy status)
            OnHit::Curse
            | OnHit::Frighten
            | OnHit::Push { .. }
            | OnHit::Grapple { .. }
            | OnHit::Charm { .. }
            | OnHit::ConsumeLife { .. }
            | OnHit::Prone { .. } => {}
        }
    }
    row[ai!("rider_sap")] = b(def.sap);
    row[ai!("graze_div5")] = graze.unwrap_or(0).max(0) as f32 / 5.0;
    // `condition: advantage` riders (G8b goblins; not in the dice mean/max)
    row[ai!("rider_adv_damage")] = b(!def.additional_adv.is_empty());
    row[ai!("multiattack_member")] = b(def.multiattack_group.is_some());
}

/// `AttackAction.ai_value`'s chance (`prob_at_least` with the attack's
/// advantage, or `save_fail_chance`), the critical chance, and the expected
/// damage after resistance (critical dice and Graze included).
fn attack_estimate(f: &Fight, a: usize, atk: usize, t: usize, cleave: bool, est: &mut Est) {
    let unit = &f.units[a];
    let def = &unit.t.attacks[atk];
    let target = &f.units[t];
    let (to_hit, dmg, graze) = f.attack_numbers_ex(a, atk, cleave);
    let mut adv_riders = false;
    let (p, crit) = if let Some((ab, dc)) = def.save_attack {
        let auto = matches!(ab, Ability::Str | Ability::Dex) && target.has(St::Paralyzed);
        (save_fail_chance(dc, target.save_mod(ab) + f.save_cover_from_unit(a, t, ab), auto), 0.0)
    } else {
        let (adv, dis) = f.advantage(a, t, def);
        adv_riders = adv && !dis;
        est.adv |= adv && !dis;
        est.dis |= dis && !adv;
        let mode = Fight::mode_of(adv, dis);
        let p = prob_at_least(20, plus_string_modifier(to_hit), f.attack_ac_from_unit(a, t), mode);
        let c = if unit.t.improved_critical { 0.1 } else { 0.05 };
        let mut crit = match mode {
            RollMode::Advantage => 1.0 - (1.0 - c) * (1.0 - c),
            RollMode::Disadvantage => c * c,
            RollMode::Normal => c,
        };
        if (target.has(St::Paralyzed) || target.unconscious()) && def.melee_type && f.dist(a, t) * 5 <= 5 {
            crit = p;
        }
        (p, crit.min(p))
    };
    let (mut mean, _, mut dice) = dice_stats(dmg);
    if let Some(n) = f.frenzy_dice(a, def) {
        mean += 3.5 * n as f64;
        dice += 3.5 * n as f64;
    }
    let mut exp = f.damage_multiplier(t, def.damage_type) * (p * mean.max(0.0) + crit * dice);
    for (d, dt) in &def.additional {
        let (m, _, dd) = dice_stats(*d);
        exp += f.damage_multiplier(t, *dt) * (p * m + crit * dd);
    }
    if adv_riders {
        for (d, dt) in &def.additional_adv {
            let (m, _, dd) = dice_stats(*d);
            exp += f.damage_multiplier(t, *dt) * (p * m + crit * dd);
        }
    }
    if let Some(g) = graze {
        if g > 0 {
            exp += (1.0 - p) * g as f64 * f.damage_multiplier(t, def.damage_type);
        }
    }
    est.crit = crit;
    est.hit(f, a, t, 1.0, p, exp);
}

/// A spell attack roll against `t` (`spell_attack_estimate`: advantage and
/// Bless included): `n`d`sides` + `flat`, doubled dice on a critical.
#[allow(clippy::too_many_arguments)]
fn spell_attack_damage(
    f: &Fight,
    origin: Pos,
    a: usize,
    t: usize,
    wk: WeaponKind,
    n: i32,
    sides: i32,
    flat: i32,
    dt: Dmg,
    count: f64,
    row: &mut [f32],
    est: &mut Est,
) {
    let (ph, pc) = f.spell_attack_estimate_from(a, t, wk, origin);
    let (adv, dis) = f.advantage_flags(a, t, wk);
    est.adv |= adv && !dis;
    est.dis |= dis && !adv;
    let dice = n as f64 * (sides + 1) as f64 / 2.0;
    let hit = dice + flat as f64;
    let crit = 2.0 * dice + flat as f64;
    let exp = count * f.damage_multiplier(t, dt) * ((ph - pc) * hit + pc * crit);
    row[ai!("dmg_mean_div20")] = (hit / 20.0) as f32;
    row[ai!("dmg_max_div40")] = ((n * sides + flat) as f64 / 40.0) as f32;
    row[ai!("dmg_acid") + dt as usize] = 1.0;
    est.crit = pc;
    est.hit(f, a, t, count, ph, exp);
}

/// One creature in a save-for-damage area (or a single-target save spell).
#[allow(clippy::too_many_arguments)]
fn area_save(f: &Fight, a: usize, c: usize, ab: Ability, dc: i32, full: f64, half: bool, dt: Dmg, heightened: bool, est: &mut Est) {
    let mut p = f.save_fail_probability(c, ab, dc);
    if heightened && f.opposing(a, c) {
        // Heightened Spell: the save with Disadvantage
        let s = 1.0 - p;
        p = 1.0 - s * s;
    }
    let dmg = f.damage_multiplier(c, dt) * (p * full + if half { (1.0 - p) * full / 2.0 } else { 0.0 });
    est.hit(f, a, c, 1.0, p, dmg);
}

/// Durations in rounds (6 s each), for the feature `duration_div10`.
fn duration_rounds(s: SpellId) -> f32 {
    use SpellId::*;
    match s {
        Bless | Sanctuary | Blur | DragonsBreath | SpiritualWeapon | Entangle | FaerieFire | DivineFavor | Heroism => 10.0,
        ShieldOfFaith | ProtectionFromEvilAndGood => 100.0,
        Invisibility | SeeInvisibility => 600.0,
        Aid | MageArmor => 4800.0,
        CharmMonster => 14400.0,
        GuidingBolt | RayOfFrost | RayOfSickness | Command | Shield | ViciousMockery | StarryWisp => 1.0,
        _ => 0.0,
    }
}

fn spell_row(cx: &Ctx, a: usize, c: &Cast, row: &mut [f32], tg: &mut Targets, est: &mut Est) {
    use SpellId::*;
    let f = cx.f;
    let unit = &f.units[a];
    let s = c.spell;
    let level = s.level();
    let at = c.at_level;
    row[ai!("spell")] = 1.0;
    let rays = f.pending_rays(a).filter(|_| s == ScorchingRay);
    if rays.is_some() {
        row[ai!("no_cost")] = 1.0;
    } else if s.bonus_action() {
        row[ai!("uses_bonus_action")] = 1.0;
    } else {
        row[ai!("uses_action")] = 1.0;
    }
    if level > 0 && !c.free && rays.is_none() {
        row[ai!("slot_level_div9")] = at as f32 / 9.0;
    }
    row[ai!("free_cast")] = b(c.free);
    if let Some(mm) = c.mm {
        if !rays.is_some_and(|r| r.paid_empowered) {
            row[ai!("sorcery_points_div5")] = mm.cost() as f32 / 5.0;
        }
        match mm {
            Mm::Empowered => row[ai!("mm_empowered")] = 1.0,
            Mm::Heightened => row[ai!("mm_heightened")] = 1.0,
        }
    }
    row[ai!("spell_level_div9")] = level as f32 / 9.0;
    row[ai!("cast_level_div9")] = if level > 0 { at as f32 / 9.0 } else { 0.0 };
    row[ai!("cantrip")] = b(level == 0);
    row[ai!("concentration")] = b(s.concentration());
    row[ai!("ends_concentration")] = b(s.concentration() && unit.concentration.is_some());
    row[ai!("duration_div10")] = duration_rounds(s).min(10.0) / 10.0;
    let heightened = c.mm == Some(Mm::Heightened);
    let dc = f.spell_dc_for(a, c.spell);
    let save = |row: &mut [f32], ab: Ability, half: bool| {
        row[ai!("save_based")] = 1.0;
        row[ai!("save_dc_div20")] = dc as f32 / 20.0;
        row[ai!("save_vs_str") + ab.idx()] = 1.0;
        row[ai!("half_on_save")] = b(half);
    };
    let dmg_desc = |row: &mut [f32], d: Dice, dt: Dmg| {
        let (mean, max, _) = dice_stats(d);
        row[ai!("dmg_mean_div20")] = (mean / 20.0) as f32;
        row[ai!("dmg_max_div40")] = (max / 40.0) as f32;
        row[ai!("dmg_acid") + dt as usize] = 1.0;
    };
    let t0 = c.targets.first().copied();
    let ranged = |range: i32| WeaponKind::spell_ranged(range);
    match s {
        SacredFlame => {
            save(row, Ability::Dex, false);
            let d = Dice::new(1, 8, 0);
            dmg_desc(row, d, Dmg::Radiant);
            if let Some(t) = t0 {
                tg.add(t);
                area_save(f, a, t, Ability::Dex, dc, dice_stats(d).0, false, Dmg::Radiant, heightened, est);
            }
        }
        GuidingBolt | Firebolt | RayOfFrost | RayOfSickness | ChromaticOrb | SorcerousBurst | SpiritualWeapon
        | StarryWisp | PoisonSpray | IceKnife | ShockingGrasp => {
            row[ai!("spell_attack_roll")] = 1.0;
            if matches!(cx.version, Version::V5 | Version::V6) {
                if s == StarryWisp {
                    row[ai!("spell_starry_wisp")] = 1.0;
                } else if s == PoisonSpray {
                    row[ai!("spell_poison_spray")] = 1.0;
                }
            }
            let (wk, n, sides, flat, dt) = match s {
                GuidingBolt => (ranged(120), 4 + (at - 1).max(0), 6, 0, Dmg::Radiant),
                Firebolt => (ranged(120), 1, 10, 0, Dmg::Fire),
                RayOfFrost => (ranged(60), 1, 8, 0, Dmg::Cold),
                RayOfSickness => (ranged(60), 2 + (at - 1).max(0), 8, 0, Dmg::Poison),
                ChromaticOrb => (ranged(90), 3 + (at - 1).max(0), 8, 0, c.dt.unwrap_or(Dmg::Acid)),
                SorcerousBurst => (ranged(120), 1, 8, 0, c.dt.unwrap_or(Dmg::Acid)),
                StarryWisp => (ranged(60), 1, 8, 0, Dmg::Radiant),
                PoisonSpray => (ranged(30), 1, 12, 0, Dmg::Poison),
                IceKnife => (ranged(60), 1, 10, 0, Dmg::Piercing),
                ShockingGrasp => (WeaponKind::melee(), if f.units[a].t.level >= 5 { 2 } else { 1 }, 8, 0, Dmg::Lightning),
                _ => (WeaponKind::melee(), 1 + (at - 2).max(0), 8, f.spell_mod(a), Dmg::Force),
            };
            if s == SpiritualWeapon {
                row[ai!("melee")] = 1.0;
            } else {
                row[ai!("ranged")] = 1.0;
                row[ai!("range_div120")] = wk.range as f32 / 120.0;
            }
            if let Some(t) = t0 {
                tg.add(t);
                if s == SorcerousBurst {
                    // exploding d8s up to the spellcasting modifier
                    let cap = crate::content::ability_mod(unit.t.abil[Ability::Cha.idx()]).max(0);
                    let hit = 4.5 * crate::sorcerer::expected_dice(1, cap);
                    let crit = 4.5 * crate::sorcerer::expected_dice(2, cap);
                    let (ph, pc) = f.spell_attack_estimate(a, t, wk);
                    let (adv, dis) = f.advantage_flags(a, t, wk);
                    est.adv |= adv && !dis;
                    est.dis |= dis && !adv;
                    row[ai!("dmg_mean_div20")] = (hit / 20.0) as f32;
                    row[ai!("dmg_max_div40")] = (8 * (1 + cap)) as f32 / 40.0;
                    row[ai!("dmg_acid") + dt as usize] = 1.0;
                    est.crit = pc;
                    let exp = f.damage_multiplier(t, dt) * ((ph - pc) * hit + pc * crit);
                    est.hit(f, a, t, 1.0, ph, exp);
                } else {
                    spell_attack_damage(f, if s == SpiritualWeapon { f.force_attack_origin(a, t, None) } else { unit.pos }, a, t, f.kind_for_spell(a, s, wk), n, sides, flat, dt, 1.0, row, est);
                }
            }
        }
        ScorchingRay => {
            row[ai!("spell_attack_roll")] = 1.0;
            row[ai!("ranged")] = 1.0;
            row[ai!("range_div120")] = 1.0;
            let remaining = crate::spells::ScorchingRays::count(at) - rays.map_or(0, |r| r.next - 1);
            row[ai!("projectiles_div5")] = remaining as f32 / 5.0;
            for &t in &c.targets {
                tg.add(t);
            }
            for &(t, m) in &tg.list[..tg.len] {
                spell_attack_damage(f, unit.pos, a, t, f.kind_for_spell(a, s, ranged(120)), 2, 6, 0, Dmg::Fire, m as f64, row, est);
            }
        }
        Shillelagh | ProduceFlame | Longstrider | Barkskin | ProtectionFromPoison | MistyStep | FogCloud => {
            if let Some(t) = t0 { tg.add(t); }
        }
        HoldPerson | Sleep => {
            if let Some(t) = t0 { tg.add(t); }
        }
        CallLightning => {
            dmg_desc(row, Dice::new(3 + (at - 3).max(0), 10, 0), Dmg::Lightning);
        }
        MagicMissile => {
            let darts = 3 + (at - 1).max(0);
            row[ai!("projectiles_div5")] = darts as f32 / 5.0;
            row[ai!("ranged")] = 1.0;
            row[ai!("range_div120")] = 1.0;
            row[ai!("dmg_mean_div20")] = (3.5 / 20.0) as f32;
            row[ai!("dmg_max_div40")] = 5.0 / 40.0;
            row[ai!("dmg_force")] = 1.0;
            for &t in &c.targets {
                tg.add(t);
            }
            for &(t, m) in &tg.list[..tg.len] {
                // Shield blocks the darts
                let shielded = f.has_spell_effect(t, EffKey::AcBonus, SpellId::Shield);
                let p = if shielded { 0.0 } else { 1.0 };
                let dmg = p * m as f64 * 3.5 * f.damage_multiplier(t, Dmg::Force);
                est.hit(f, a, t, m as f64, p, dmg);
            }
        }
        AcidSplash | Shatter | BurningHands | Thunderwave => {
            let (ab, d, dt, half) = match s {
                AcidSplash => (Ability::Dex, Dice::new(1, 6, 0), Dmg::Acid, false),
                Shatter => (Ability::Con, Dice::new(3 + (at - 2).max(0), 8, 0), Dmg::Thunder, true),
                BurningHands => (Ability::Dex, Dice::new(3 + (at - 1).max(0), 6, 0), Dmg::Fire, true),
                _ => (Ability::Con, Dice::new(2 + (at - 1).max(0), 8, 0), Dmg::Thunder, true),
            };
            save(row, ab, half);
            dmg_desc(row, d, dt);
            match s {
                AcidSplash | Shatter => row[ai!("area_sphere")] = 1.0,
                BurningHands => row[ai!("area_cone")] = 1.0,
                _ => row[ai!("area_cube")] = 1.0,
            }
            if let Some(p) = c.point {
                let creatures = match s {
                    AcidSplash => f.creatures_in_squares(&f.squares_in_radius(p, 5, true), None),
                    Shatter => f.creatures_in_squares(&f.squares_in_radius(p, 10, true), None),
                    BurningHands => f.creatures_in_squares(&f.squares_in_cone(unit.pos, p, 3, true), Some(a)),
                    _ => f.creatures_in_squares(&f.cube_squares(unit.pos, p, 3), Some(a)),
                };
                let full = dice_stats(d).0;
                let mut first_enemy = heightened;
                for t in creatures {
                    if cx.masked(t) {
                        continue;
                    }
                    tg.add(t);
                    let h = first_enemy && f.opposing(a, t);
                    if h {
                        first_enemy = false;
                    }
                    let origin = if s == AcidSplash { c.point.unwrap_or(unit.pos) } else { unit.pos };
                    area_save(f, a, t, ab, dc - f.save_cover(origin, t, ab), full, half, dt, h, est);
                }
            }
        }
        Command => {
            save(row, Ability::Wis, false);
            let mut first = heightened;
            for &t in &c.targets {
                tg.add(t);
                let mut p = f.save_fail_probability(t, Ability::Wis, dc);
                if first {
                    let s2 = 1.0 - p;
                    p = 1.0 - s2 * s2;
                    first = false;
                }
                est.hit(f, a, t, 1.0, p, 0.0);
            }
        }
        CureWounds | HealingWord => {
            row[ai!("heals")] = 1.0;
            let sides = if s == CureWounds { 8 } else { 4 };
            let mut mean = (2 * at) as f64 * (sides + 1) as f64 / 2.0 + f.spell_mod(a) as f64;
            est.p_sum = 1.0;
            est.p_n = 1.0;
            if let Some(t) = t0 {
                tg.add(t);
                if unit.t.disciple_of_life && !c.free && !f.units[t].t.undead {
                    mean += (2 + at) as f64;
                }
                est.ally(t, regained(f, t, mean.min(missing_hp(f, t))));
            }
        }
        Aid => {
            row[ai!("heals")] = 1.0;
            row[ai!("buff")] = 1.0;
            let bonus = 5 * (1 + (at - 2).max(0));
            est.p_sum = 1.0;
            est.p_n = 1.0;
            for &t in &c.targets {
                tg.add(t);
                let gain = if f.units[t].dead() || !f.units[t].t.pc || f.aid_effect(t).is_some_and(|x| x >= bonus) {
                    0.0
                } else {
                    bonus as f64
                };
                est.ally(t, gain);
            }
        }
        CharmMonster => {
            save(row, Ability::Wis, false);
            if cx.version.is_v4_plus() {
                row[ai!("rider_charm")] = 1.0;
            }
            for &t in &c.targets {
                tg.add(t);
                let p = if f.units[t].t.immune_charmed {
                    0.0
                } else {
                    let extra_adv = f.units[t].t.fey_ancestry || f.opposing(a, t);
                    f.save_fail_probability_ex(t, Ability::Wis, dc, extra_adv, heightened)
                };
                est.hit(f, a, t, 1.0, p, 0.0);
            }
        }
        Entangle => {
            save(row, Ability::Str, false);
            if cx.version.is_v4_plus() {
                row[ai!("area_square")] = 1.0;
            }
            if let Some(p) = c.point {
                let squares = f.entangle_squares(p);
                let creatures = f.creatures_in_squares(&squares, Some(a));
                let mut first_enemy = heightened;
                for t in creatures {
                    if cx.masked(t) {
                        continue;
                    }
                    tg.add(t);
                    let h = first_enemy && f.opposing(a, t);
                    if h {
                        first_enemy = false;
                    }
                    let fail = if f.units[t].t.immune_restrained {
                        0.0
                    } else {
                        f.save_fail_probability_ex(t, Ability::Str, dc, false, h)
                    };
                    est.hit(f, a, t, 1.0, fail, 0.0);
                }
            }
        }
        FaerieFire => {
            save(row, Ability::Dex, false);
            row[ai!("area_cube")] = 1.0;
            if cx.version.is_v4_plus() {
                row[ai!("area_square")] = 1.0;
            }
            if matches!(cx.version, Version::V5 | Version::V6) {
                row[ai!("spell_faerie_fire")] = 1.0;
            }
            if let Some(p) = c.point {
                let creatures = f.creatures_in_squares(&f.faerie_fire_squares(p), None);
                let mut first_enemy = heightened;
                for t in creatures {
                    if cx.masked(t) {
                        continue;
                    }
                    tg.add(t);
                    let h = first_enemy && f.opposing(a, t);
                    if h {
                        first_enemy = false;
                    }
                    let fail = f.save_fail_probability_ex(t, Ability::Dex, dc, false, h);
                    est.hit(f, a, t, 1.0, fail, 0.0);
                }
            }
        }
        ViciousMockery => {
            save(row, Ability::Wis, false);
            row[ai!("ranged")] = 1.0;
            row[ai!("range_div120")] = 60.0 / 120.0;
            let d = Dice::new(1, 6, 0);
            dmg_desc(row, d, Dmg::Psychic);
            if matches!(cx.version, Version::V5 | Version::V6) {
                row[ai!("spell_vicious_mockery")] = 1.0;
            }
            if let Some(t) = t0 {
                tg.add(t);
                area_save(f, a, t, Ability::Wis, dc, dice_stats(d).0, false, Dmg::Psychic, heightened, est);
            }
        }
        Fireball | LightningBolt => {
            save(row, Ability::Dex, true);
            row[ai!("area_sphere")] = if s == Fireball { 1.0 } else { 0.0 };
            row[ai!("range_div120")] = if s == Fireball { 150.0 / 120.0 } else { 100.0 / 120.0 };
            let n = 8 + (at - 3).max(0);
            let dt = if s == Fireball { Dmg::Fire } else { Dmg::Lightning };
            let d = Dice::new(n, 6, 0);
            dmg_desc(row, d, dt);
            if let Some(p) = c.point {
                let sqs = if s == Fireball {
                    f.squares_in_radius(p, 20, true)
                } else {
                    f.squares_in_line(unit.pos, p, 100, 5)
                };
                let save_origin = if s == Fireball { p } else { unit.pos };
                for t in f.creatures_in_squares(&sqs, Some(a)) {
                    tg.add(t);
                    area_save(f, a, t, Ability::Dex, dc - f.point_save_cover(save_origin, t, Ability::Dex), dice_stats(d).0, true, dt, heightened, est);
                }
            }
        }
        HypnoticPattern => {
            save(row, Ability::Wis, false);
            row[ai!("area_cube")] = 1.0;
            row[ai!("range_div120")] = 1.0;
            row[ai!("duration_div10")] = 1.0;
            if let Some(p) = c.point {
                let sqs = f.cube_area_squares(p, 30);
                for t in f.creatures_in_squares(&sqs, Some(a)) {
                    tg.add(t);
                    let pf = f.save_fail_probability(t, Ability::Wis, dc);
                    est.p_sum += pf;
                    est.p_n += 1.0;
                }
            }
        }
        MassHealingWord => {
            row[ai!("heals")] = 1.0;
            row[ai!("range_div120")] = 60.0 / 120.0;
            let dice = 2 + (at - 3).max(0);
            let mut mean = dice as f64 * 2.5 + f.spell_mod(a) as f64;
            if !c.free && unit.t.disciple_of_life {
                mean += (2 + at) as f64;
            }
            for &t in &c.targets {
                tg.add(t);
                est.ally(t, mean);
            }
        }
        Revivify => {
            row[ai!("heals")] = 1.0;
            row[ai!("range_div120")] = 5.0 / 120.0;
        }
        EldritchBlast => {
            row[ai!("ranged")] = 1.0;
            row[ai!("range_div120")] = 1.0;
            let cha = if unit.t.agonizing_blast {
                crate::content::ability_mod(unit.t.abil[crate::content::Ability::Cha.idx()])
            } else {
                0
            };
            for &t in &c.targets {
                tg.add(t);
            }
            for &(t, m) in &tg.list[..tg.len] {
                spell_attack_damage(
                    f,
                    unit.pos,
                    a,
                    t,
                    f.kind_for_spell(a, s, ranged(120)),
                    1,
                    10,
                    cha,
                    Dmg::Force,
                    m as f64,
                    row,
                    est,
                );
            }
        }
        Hex | HuntersMark => {
            row[ai!("range_div120")] = 90.0 / 120.0;
            if let Some(t) = t0 {
                tg.add(t);
            }
        }
        SpikeGrowth => {
            row[ai!("range_div120")] = 150.0 / 120.0;
        }
        Silence => {
            row[ai!("range_div120")] = 120.0 / 120.0;
        }
        HellishRebuke => {
            row[ai!("range_div120")] = 60.0 / 120.0;
            dmg_desc(row, Dice::new(2 + (at - 1).max(0), 10, 0), Dmg::Fire);
            if let Some(t) = t0 {
                tg.add(t);
            }
        }
        Bless | ShieldOfFaith | ProtectionFromEvilAndGood | Sanctuary | MageArmor | Blur | DragonsBreath
        | LesserRestoration | SpareTheDying | Shield | Invisibility | SeeInvisibility
        | BeaconOfHope | ProtectionFromEnergy | DivineFavor | Heroism
        | DivineSmite | SearingSmite | ShiningSmite | MagicWeapon | FindSteed | FalseLife | EnsnaringStrike | PassWithoutTrace => {
            row[ai!("buff")] = 1.0;
            if s == SeeInvisibility && matches!(cx.version, Version::V5 | Version::V6) {
                row[ai!("spell_see_invisibility")] = 1.0;
            }
            est.p_sum = 1.0;
            est.p_n = 1.0;
            for &t in &c.targets {
                tg.add(t);
                est.ally(t, 0.0);
            }
        }
    }
}

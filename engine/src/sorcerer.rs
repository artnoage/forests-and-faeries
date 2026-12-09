//! Curogana (High Elf Sorcerer 3, Draconic Sorcery): her SRD 5.2 spells
//! (`natural20/spell/srd52_spell_variants.py`, `sphere_save_spells.py`,
//! `sorcerous_burst_spell.py`, `dragons_breath_spell.py`, `blur_spell.py`,
//! `shield_spell.py`), Metamagic (`utils/metamagic.py`), Innate Sorcery
//! (`actions/innate_sorcery_action.py`), the area-target builders and their
//! optimizers (`utils/action_builder.py`), and the unseen-creature memory the
//! optimizers read (`utils/unseen_targets.py`).
//!
//! This work includes material from the System Reference Document 5.2.1
//! ("SRD 5.2.1") by Wizards of the Coast LLC, available at
//! https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative
//! Commons Attribution 4.0 International License.

use crate::web_events::SaveOutcome;
use crate::content::{ability_mod, Ability, Dmg, SpellId};
use crate::effects::{EffKey, HookEv, HookKind, ObjKind};
use crate::engine::{Act, Fight, St, WeaponKind};
use crate::map::Pos;
use crate::spells::{attack_hit_crit, combinations, Cast, Mm, TargetTypes, DOWNED_FOE_WEIGHT, POINTLESS};

pub const BURST_TYPES: [Dmg; 7] = [Dmg::Acid, Dmg::Cold, Dmg::Fire, Dmg::Lightning, Dmg::Poison, Dmg::Psychic, Dmg::Thunder];
pub const ORB_TYPES: [Dmg; 6] = [Dmg::Acid, Dmg::Cold, Dmg::Fire, Dmg::Lightning, Dmg::Poison, Dmg::Thunder];
pub const BREATH_TYPES: [Dmg; 5] = [Dmg::Acid, Dmg::Cold, Dmg::Fire, Dmg::Lightning, Dmg::Poison];
/// Chance that two or more of 3d8 match: 1 - 8*7*6 / 8**3.
const P_LEAP_3D8: f64 = 1.0 - (8.0 * 7.0 * 6.0) / 512.0;
const AI_MAX_DISTINCT: usize = 2;
const HORIZON_EXHALES: f64 = 2.0;
const ACTION_BASELINE: f64 = 3.0;
const BLUR_HORIZON_ROUNDS: f64 = 3.0;

/// A `DieRoll` of a spell damage item (Empowered Spell rewrites its dice).
#[derive(Clone, Debug)]
pub struct RollObj {
    pub sides: i32,
    pub rolls: Vec<i32>,
    pub modifier: i32,
    /// Pre-halving subtraction from Cutting Words (SRD 5.2.1 p. 16 & p. 35).
    pub penalty: i32,
    pub halved: bool,
    /// `DieRoll.half()` records the roll it halves (`source_roll`).
    pub source: Option<usize>,
    /// Sorcerous Burst `(extra_used, cap)` so Empowered Spell rerolls landing on 8
    /// trigger exploding d8s up to the casting's remaining spellcasting-mod cap.
    pub burst_meta: Option<(usize, usize)>,
}

impl RollObj {
    /// `DieRoll.result()`: the sum plus modifier minus any Cutting Words
    /// penalty (clamped at 0), then floored in half when halved.
    pub fn amount(&self) -> i32 {
        let base: i32 = self.rolls.iter().sum::<i32>() + self.modifier;
        let total = if self.penalty > 0 { (base - self.penalty).max(0) } else { base };
        if self.halved {
            total.div_euclid(2)
        } else {
            total
        }
    }
}

/// One `spell_damage` item: `damage` (possibly a halved copy) and the
/// `damage_roll` it came from, both indices into the casting's roll list.
#[derive(Clone, Debug)]
pub struct DmgRef {
    pub t: usize,
    pub dt: Dmg,
    pub crit: bool,
    pub dmg: usize,
    pub droll: usize,
    pub save: Option<SaveOutcome>,
    pub save_info: Option<String>,
    pub atk_roll_fmt: Option<String>,
}

/// Python float `%` for a positive divisor.
fn py_mod(a: f64, b: f64) -> f64 {
    let r = a % b;
    if r != 0.0 && (r < 0.0) != (b < 0.0) {
        r + b
    } else if r == 0.0 {
        0.0f64.copysign(b)
    } else {
        r
    }
}

/// `sorcerous_burst._expected_extra`.
fn expected_extra(pending: i32, cap: i32) -> f64 {
    if pending <= 0 || cap <= 0 {
        return 0.0;
    }
    1.0 + (1.0 / 8.0) * expected_extra(pending, cap - 1) + (7.0 / 8.0) * expected_extra(pending - 1, cap - 1)
}

fn comb(n: i32, k: i32) -> i64 {
    let mut r: i64 = 1;
    for i in 0..k {
        r = r * (n - i) as i64 / (i + 1) as i64;
    }
    r
}

/// `sorcerous_burst.expected_dice`.
pub(crate) fn expected_dice(base: i32, cap: i32) -> f64 {
    let mut total = base as f64;
    for eights in 0..=base {
        let p = comb(base, eights) as f64 * (1.0f64 / 8.0).powf(eights as f64) * (7.0f64 / 8.0).powf((base - eights) as f64);
        total += p * expected_extra(eights, cap);
    }
    total
}

impl Fight {
    // ------------------------------------------------------------------
    // Small queries
    // ------------------------------------------------------------------

    /// `innate_sorcery_active(entity)`.
    pub fn innate_active(&self, u: usize) -> bool {
        self.units[u].innate_until.map_or(false, |x| self.gt() < x)
    }

    /// `Entity.speed()`: walking (or flying) speed after Restrained (0), Ray of Frost
    /// (-10 once, N20-022), and `SpeedPenalty` (e.g. Steam Breath -10).
    pub fn speed_of(&self, u: usize) -> i32 {
        if self.is_restrained(u) || self.has_effect(u, EffKey::HypnoticPattern) {
            return 0;
        }
        // Rule 38 (SRD 5.2.1 pp. 186, 191): Paralyzed, Petrified and Unconscious
        // each set the Speed to 0, and so does Sleep at either stage (natural20's
        // `sleep` status). The engine models no Petrified creature.
        let unit = &self.units[u];
        if self.rule_version >= 38
            && (unit.has(St::Paralyzed) || unit.has(St::Unconscious) || unit.has(St::Dead)
                || unit.druid_state.as_deref().is_some_and(|ds| ds.sleep_stage > 0))
        {
            return 0;
        }
        if self.rule_version >= 37 && self.units[u].steady_aim_zero_speed {
            return 0;
        }
        let mut s = self.units[u].speed();
        if self.rule_version >= 37 && self.has_longstrider(u) && s > 0 {
            s += 10;
        }
        let active = self.active_effects(u, EffKey::SpeedOverride);
        let mut ray_of_frost = false;
        for o in active {
            match self.objs[o as usize].kind {
                ObjKind::SpeedPenalty { penalty, .. } => s = (s - penalty).max(0),
                _ => {
                    if !ray_of_frost {
                        ray_of_frost = true;
                        s = (s - 10).max(0);
                    }
                }
            }
        }
        if self.rule_version >= 37 && self.units[u].mastery_slow_from.is_some() {
            s = (s - 10).max(0);
        }
        if self.rule_version >= 37 && !self.units[u].stun_pass_half_speed_by.is_empty() {
            s /= 2;
        }
        s
    }

    /// `battle.opponents_of(c)` (battle order, not dead).
    pub(crate) fn opponents_of(&self, c: usize) -> Vec<usize> {
        (0..self.units.len()).filter(|&o| !self.units[o].dead() && self.opposing(o, c)).collect()
    }

    /// `combat_comms.can_hear(listener)`.
    pub(crate) fn can_hear(&self, u: usize) -> bool {
        let unit = &self.units[u];
        !unit.dead() && !unit.unconscious() && !unit.has(St::Deafened) && !self.r37_entirely_in_silence(u)
    }

    // ------------------------------------------------------------------
    // Unseen creatures (`utils/unseen_targets.py`)
    // ------------------------------------------------------------------

    /// `sensed_creatures(battle, observer)`: heard and remembered unseen
    /// creatures (refreshing the memory). Returns (creature, square).
    pub fn sensed(&mut self, obs: usize) -> Vec<(usize, Pos)> {
        self.sensed_split(obs).0
    }

    /// `sensed_creatures` with the number of heard entries (they come first;
    /// the rest are `last_known`).
    pub fn sensed_split(&mut self, obs: usize) -> (Vec<(usize, Pos)>, usize) {
        let round = self.round;
        let mut heard: Vec<(usize, Pos)> = Vec::new();
        for c in 0..self.units.len() {
            if c == obs || self.units[c].dead() {
                continue;
            }
            if self.can_see(obs, c) {
                self.units[obs].unseen.retain(|e| e.0 != c);
                continue;
            }
            // `can_hear_location`: a hidden creature is never heard
            if self.can_hear(obs) && !self.units[c].hidden() && self.feet(obs, c) <= 60 {
                let pos = self.units[c].pos;
                let mem = &mut self.units[obs].unseen;
                match mem.iter_mut().find(|e| e.0 == c) {
                    Some(e) => *e = (c, pos, round),
                    None => mem.push((c, pos, round)),
                }
                heard.push((c, pos));
            }
        }
        // the remembered entries, in memory order; stale ones are dropped
        let n = heard.len();
        let mut out = heard;
        let mut i = 0;
        while i < self.units[obs].unseen.len() {
            let (c, pos, r) = self.units[obs].unseen[i];
            if out[..n].iter().any(|h| h.0 == c) {
                i += 1;
                continue;
            }
            if round - r > 2 || self.units[c].dead() {
                self.units[obs].unseen.remove(i);
                continue;
            }
            // Rule 26: a guess at a square the observer can watch is dropped
            // (`battle.can_see(observer, creature, entity_2_pos=pos)`).
            if self.rule_version >= 37 && self.can_see_at(obs, c, pos) {
                self.units[obs].unseen.remove(i);
                continue;
            }
            out.push((c, pos));
            i += 1;
        }
        (out, n)
    }

    /// `can_see(a, b, entity_2_pos=pos)`: would `a` see `b` standing at `pos`?
    pub(crate) fn can_see_at(&mut self, a: usize, b: usize, pos: Pos) -> bool {
        let real = self.units[b].pos;
        if pos == real {
            return self.can_see(a, b);
        }
        self.units[b].pos = pos;
        let seen = self.can_see(a, b);
        self.units[b].pos = real;
        seen
    }

    /// `note_noise(battle, creature)`: an attack or a spell reveals the
    /// creature's square to everyone who can hear but not see it.
    pub fn note_noise(&mut self, src: usize) {
        if self.units[src].dead() {
            return;
        }
        let pos = self.units[src].pos;
        let round = self.round;
        for obs in 0..self.units.len() {
            if obs == src || !self.can_hear(obs) || self.can_see(obs, src) {
                continue;
            }
            let mem = &mut self.units[obs].unseen;
            match mem.iter_mut().find(|e| e.0 == src) {
                Some(e) => *e = (src, pos, round),
                None => mem.push((src, pos, round)),
            }
        }
    }

    // ------------------------------------------------------------------
    // Area shapes (`Map.squares_in_cone / _in_radius / _in_adjacent_cube`)
    // ------------------------------------------------------------------

    /// `Map.squares_in_cone(origin, direction, range, require_los)`, sorted.
    pub fn squares_in_cone(&self, origin: Pos, dir: Pos, range: i32, require_los: bool) -> Vec<Pos> {
        let (ox, oy) = origin;
        let (dx, dy) = ((dir.0 - ox) as f64, (dir.1 - oy) as f64);
        let facing = dy.atan2(dx);
        let half = 0.5f64.atan();
        let max_dist = range as f64 + 2f64.sqrt() / 2.0;
        let mut out = Vec::new();
        for x in ox - range..=ox + range {
            for y in oy - range..=oy + range {
                if (x, y) == (ox, oy) || !self.grid.in_bounds(x, y) {
                    continue;
                }
                let (vx, vy) = ((x - ox) as f64, (y - oy) as f64);
                if vx.hypot(vy) > max_dist {
                    continue;
                }
                let angle = vy.atan2(vx);
                let delta = py_mod(angle - facing + std::f64::consts::PI, 2.0 * std::f64::consts::PI) - std::f64::consts::PI;
                if delta.abs() > half {
                    continue;
                }
                // Rule 26: every area leaves out squares under Total Cover
                // (SRD 5.2.1 p. 177); `require_los` only matters before.
                if (require_los || self.rule_version >= 37) && !self.clear_effect(origin, (x, y)) {
                    continue;
                }
                out.push((x, y));
            }
        }
        out.sort();
        out
    }

    /// `Map.squares_in_radius(center, radius_ft, require_los)`, sorted.
    pub fn squares_in_radius(&self, c: Pos, radius_ft: i32, require_los: bool) -> Vec<Pos> {
        let r = (radius_ft / 5).max(0);
        let mut out = Vec::new();
        for x in c.0 - r..=c.0 + r {
            for y in c.1 - r..=c.1 + r {
                if !self.grid.in_bounds(x, y) {
                    continue;
                }
                if (require_los || self.rule_version >= 37) && (x, y) != c && !self.clear_effect(c, (x, y)) {
                    continue;
                }
                out.push((x, y));
            }
        }
        out.sort();
        out
    }

    /// `Map.squares_in_adjacent_cube` / `ThunderwaveSpell._cube_squares_from_face`.
    pub fn cube_squares(&self, origin: Pos, toward: Pos, size: i32) -> Vec<Pos> {
        let (ox, oy) = origin;
        let (dx, dy) = (toward.0 - ox, toward.1 - oy);
        let half = size / 2;
        let (x0, x1, y0, y1) = if dx.abs() >= dy.abs() {
            if dx > 0 {
                (ox + 1, ox + size, oy - half, oy + half)
            } else {
                (ox - size, ox - 1, oy - half, oy + half)
            }
        } else if dy > 0 {
            (ox - half, ox + half, oy + 1, oy + size)
        } else {
            (ox - half, ox + half, oy - size, oy - 1)
        };
        let mut out = Vec::new();
        for x in x0..=x1 {
            for y in y0..=y1 {
                if self.grid.in_bounds(x, y) && (x, y) != origin && (self.rule_version < 17 || self.clear_effect(origin, (x, y))) {
                    out.push((x, y));
                }
            }
        }
        out
    }

    /// `spell_ai.cone_directions`: the cone aim points (dx, dy in {-2, 0, 2}).
    pub(crate) fn cone_aims(&self, origin: Pos) -> Vec<Pos> {
        let mut out = Vec::new();
        for dx in -2..=2i32 {
            for dy in -2..=2i32 {
                if dx.abs() == 1 || dy.abs() == 1 || (dx == 0 && dy == 0) {
                    continue;
                }
                let p = (origin.0 + dx, origin.1 + dy);
                if self.grid.in_bounds(p.0, p.1) {
                    out.push(p);
                }
            }
        }
        out
    }

    /// Corpse tokens in an area (coverage count).
    fn corpses_in_squares(&self, squares: &[Pos], exclude: usize) -> u64 {
        if self.rule_version >= 17 {
            if !self.any_large {
                return self.units.iter().enumerate().filter(|(i, unit)| *i != exclude && unit.dead() && squares.contains(&unit.pos)).count() as u64;
            }
            return self
                .units
                .iter()
                .enumerate()
                .filter(|(i, unit)| *i != exclude && unit.dead() && squares.iter().any(|&p| self.unit_occupies(*i, p)))
                .count() as u64;
        }
        let mut found: Vec<usize> = Vec::new();
        for &p in squares {
            if let Some(c) = self.token_at(p) {
                if c != exclude && self.units[c].dead() && !found.contains(&c) {
                    found.push(c);
                }
            }
        }
        found.len() as u64
    }

    /// `creatures_in_squares(map, squares, exclude)`: living creatures.
    pub(crate) fn creatures_in_squares(&self, squares: &[Pos], exclude: Option<usize>) -> Vec<usize> {
        let mut found = Vec::new();
        for &p in squares {
            if let Some(c) = self.token_at(p) {
                if Some(c) != exclude && !self.units[c].dead() && !found.contains(&c) { found.push(c); }
                if self.rule_version >= 17 {
                    for (other, unit) in self.units.iter().enumerate() {
                        if other != c && Some(other) != exclude && !unit.dead() && self.unit_occupies(other, p) && !found.contains(&other) {
                            found.push(other);
                        }
                    }
                }
            }
        }
        found
    }

    // ------------------------------------------------------------------
    // Area-target builders and their optimizers (`action_builder`)
    // ------------------------------------------------------------------

    /// `_awareness` + `_score_squares`.
    fn score_squares(&self, u: usize, squares: &[Pos], sensed: &[(Pos, f64)]) -> f64 {
        let mut score = 0.0;
        for &sq in squares {
            let ent = self.token_at(sq).filter(|&e| !self.units[e].dead());
            if let Some(&(_, weight)) = sensed.iter().find(|e| e.0 == sq) {
                // a creature seen standing there (an ally, a seen foe)
                // overrides the possibly stale memory (N20-020)
                let seen_or_ally =
                    ent.is_some_and(|e| (self.opposing(u, e) && self.can_see(u, e)) || self.allies(u, e));
                if !seen_or_ally {
                    score += weight;
                    continue;
                }
            }
            let Some(e) = ent else { continue };
            if self.opposing(u, e) {
                if self.can_see(u, e) {
                    score += if self.units[e].conscious() { 1.0 } else { 0.5 };
                }
            } else if self.allies(u, e) {
                score -= 1.0;
            }
        }
        score
    }

    /// Squares of unseen foes the caster senses (`_awareness`), with their
    /// weight: 1.0 each before rule 26; rule 26 weighs a heard square 1.0 and
    /// a remembered one 0.35 (`unseen_targets.CONFIDENCE`), the last entry for
    /// a square winning (a dict keyed by square).
    fn sensed_foe_squares(&mut self, u: usize) -> Vec<(Pos, f64)> {
        let (entries, heard) = self.sensed_split(u);
        let weighted = self.rule_version >= 37;
        let mut out: Vec<(Pos, f64)> = Vec::new();
        for (i, &(c, pos)) in entries.iter().enumerate() {
            if self.allies(u, c) {
                continue;
            }
            let w = if weighted && i >= heard { 0.35 } else { 1.0 };
            match out.iter_mut().find(|e| e.0 == pos) {
                Some(e) => e.1 = w,
                None => out.push((pos, w)),
            }
        }
        out
    }

    /// `select_cone` with `optimize_conal_targets`.
    pub(crate) fn cone_target(&mut self, u: usize, range_sq: i32, require_los: bool) -> Option<Pos> {
        let cur = self.units[u].pos;
        let (w, h) = (self.grid.w, self.grid.h);
        let mut positions = Vec::new();
        for dx in -2..=2i32 {
            for dy in -2..=2i32 {
                if dx.abs() == 1 || dy.abs() == 1 || (dx == 0 && dy == 0) {
                    continue;
                }
                let (x, y) = (cur.0 + dx, cur.1 + dy);
                if x < 0 || x > w - 1 || y < 0 || y > h - 1 {
                    continue;
                }
                if self.squares_in_cone(cur, (x, y), range_sq, require_los).is_empty() {
                    continue;
                }
                positions.push((x, y));
            }
        }
        if positions.is_empty() {
            return None;
        }
        let sensed = self.sensed_foe_squares(u);
        let mut best: Option<Pos> = None;
        let mut best_score = 1.0;
        for p in positions {
            let squares = self.squares_in_cone(cur, p, range_sq, true);
            if !squares.is_empty() {
                let score = self.score_squares(u, &squares, &sensed);
                if score >= best_score {
                    best_score = score;
                    best = Some(p);
                }
            }
        }
        best
    }

    /// `select_cube` with `_optimize_cube_targets`.
    fn cube_target(&mut self, u: usize, size: i32) -> Option<Pos> {
        let cur = self.units[u].pos;
        let mut positions = Vec::new();
        for dx in -1..=1i32 {
            for dy in -1..=1i32 {
                if dx == 0 && dy == 0 {
                    continue;
                }
                let p = (cur.0 + dx, cur.1 + dy);
                if !self.grid.in_bounds(p.0, p.1) {
                    continue;
                }
                if self.cube_squares(cur, p, size).is_empty() {
                    continue;
                }
                positions.push(p);
            }
        }
        if positions.is_empty() {
            return None;
        }
        let sensed = self.sensed_foe_squares(u);
        let mut best: Option<Pos> = None;
        let mut best_score = 1.0;
        for p in positions {
            let squares = self.cube_squares(cur, p, size);
            if !squares.is_empty() {
                let score = self.score_squares(u, &squares, &sensed);
                if score >= best_score {
                    best_score = score;
                    best = Some(p);
                }
            }
        }
        best
    }

    /// `select_radius` (range, require_los from the caster) with
    /// `_optimize_radius_targets` (the sphere scored without line of sight).
    pub(crate) fn radius_target(&mut self, u: usize, range_ft: i32, radius_ft: i32, require_los: bool) -> Option<Pos> {
        let cur = self.units[u].pos;
        let max_sq = (range_ft / 5).max(0);
        let mut positions = Vec::new();
        for dx in -max_sq..=max_sq {
            for dy in -max_sq..=max_sq {
                let (x, y) = (cur.0 + dx, cur.1 + dy);
                if !self.grid.in_bounds(x, y) {
                    continue;
                }
                if require_los && !self.clear_effect(cur, (x, y)) {
                    continue;
                }
                positions.push((x, y));
            }
        }
        if positions.is_empty() {
            return None;
        }
        let sensed = self.sensed_foe_squares(u);
        let mut best: Option<Pos> = None;
        let mut best_score = 1.0;
        for p in positions {
            // the sphere's own line-of-sight rule from its center (N20-020)
            let squares = self.squares_in_radius(p, radius_ft, true);
            let score = self.score_squares(u, &squares, &sensed);
            if score >= best_score {
                best_score = score;
                best = Some(p);
            }
        }
        best
    }

    /// `select_square` with `_optimize_square_targets` (e.g. Entangle 20-ft square).
    pub(crate) fn square_target(&mut self, u: usize, range_ft: i32, size_ft: i32) -> Option<Pos> {
        let cur = self.units[u].pos;
        let max_sq = (range_ft / 5).max(0);
        let size_sq = (size_ft / 5).max(1);
        let mut positions = Vec::new();
        for dx in -max_sq..=max_sq {
            for dy in -max_sq..=max_sq {
                let (nx, ny) = (cur.0 + dx, cur.1 + dy);
                if !self.grid.in_bounds(nx, ny) {
                    continue;
                }
                positions.push((nx, ny));
            }
        }
        if positions.is_empty() {
            return None;
        }
        let sensed = self.sensed_foe_squares(u);
        let mut best: Option<Pos> = None;
        let mut best_score = 1.0;
        for (ox, oy) in positions {
            let mut squares = Vec::with_capacity((size_sq * size_sq) as usize);
            for dx in 0..size_sq {
                for dy in 0..size_sq {
                    let (sx, sy) = (ox + dx, oy + dy);
                    if self.grid.in_bounds(sx, sy) {
                        squares.push((sx, sy));
                    }
                }
            }
            let score = self.score_squares(u, &squares, &sensed);
            if score >= best_score {
                best_score = score;
                best = Some((ox, oy));
            }
        }
        best
    }

    /// `EntangleSpell._target_squares`: the 20-ft square (4x4 squares
    /// anchored at `origin`) on the map; rule >= 26 leaves out the squares
    /// under Total Cover from the point of origin (`Map.area_squares_from`,
    /// SRD 5.2.1 p. 177), the origin square always kept.
    pub(crate) fn entangle_squares(&self, origin: Pos) -> Vec<Pos> {
        let mut squares = Vec::with_capacity(16);
        for dx in 0..4 {
            for dy in 0..4 {
                let p = (origin.0 + dx, origin.1 + dy);
                if self.grid.in_bounds(p.0, p.1)
                    && (self.rule_version < 37 || p == origin || self.clear_effect(origin, p))
                {
                    squares.push(p);
                }
            }
        }
        squares
    }

    /// `Faerie Fire` 20-ft Cube (4x4 squares anchored at `origin`): non-wall
    /// squares inside the cube with clear line of effect from `origin`.
    pub(crate) fn faerie_fire_squares(&self, origin: Pos) -> Vec<Pos> {
        let mut squares = Vec::with_capacity(16);
        for dx in 0..4 {
            for dy in 0..4 {
                let p = (origin.0 + dx, origin.1 + dy);
                if self.grid.in_bounds(p.0, p.1)
                    && !self.grid.is_wall(p.0, p.1)
                    && (p == origin || self.clear_effect(origin, p))
                {
                    squares.push(p);
                }
            }
        }
        squares
    }

    /// Optimal 20-ft Cube origin within 60 ft for `Faerie Fire`, strongly
    /// prioritizing heard unseen invisible enemies without reading hidden foes
    /// and strictly preferring ally-free placements whenever a positive one exists.
    /// Natural20 `Map.squares_in_line(origin, direction, length_ft, width_ft)` (5-ft grid).
    pub(crate) fn squares_in_line(&self, origin: Pos, dir: Pos, length_ft: i32, width_ft: i32) -> Vec<Pos> {
        if origin == dir {
            return Vec::new();
        }
        let len_sq = (length_ft / 5).max(1);
        let width_sq = (width_ft / 5).max(1);
        let half = (width_sq - 1) / 2;
        let sx = (dir.0 - origin.0).signum();
        let sy = (dir.1 - origin.1).signum();
        let mut out: Vec<Pos> = Vec::new();
        for step in 1..=len_sq {
            let cx = origin.0 + sx * step;
            let cy = origin.1 + sy * step;
            for ux in -half..=half {
                for uy in -half..=half {
                    let p = (cx + ux, cy + uy);
                    if !self.grid.in_bounds(p.0, p.1) {
                        continue;
                    }
                    if p != origin && !self.clear_effect(origin, p) {
                        continue;
                    }
                    if !out.contains(&p) {
                        out.push(p);
                    }
                }
            }
        }
        out.sort();
        out
    }

    /// AI target optimizer for `select_line` (Lightning Bolt: best 8-direction anchor).
    pub(crate) fn line_target(&mut self, u: usize, length_ft: i32, width_ft: i32) -> Option<Pos> {
        let origin = self.units[u].pos;
        let len_sq = (length_ft / 5).max(1);
        let sensed = self.sensed_foe_squares(u);
        let mut best: Option<Pos> = None;
        let mut best_score = 1.0;
        for (dx, dy) in [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)] {
            let ax = (origin.0 + dx * len_sq).clamp(0, self.grid.w - 1);
            let ay = (origin.1 + dy * len_sq).clamp(0, self.grid.h - 1);
            if (ax, ay) == origin {
                continue;
            }
            let sqs = self.squares_in_line(origin, (ax, ay), length_ft, width_ft);
            let score = self.score_squares(u, &sqs, &sensed);
            if score >= best_score {
                best_score = score;
                best = Some((ax, ay));
            }
        }
        best
    }

    /// 30-ft Cube (or arbitrary size_ft square) from corner `origin` matching `ConditionSaveSpell._area_squares`.
    pub(crate) fn cube_area_squares(&self, origin: Pos, size_ft: i32) -> Vec<Pos> {
        let side = (size_ft / 5).max(1);
        let mut out = Vec::new();
        for dx in 0..side {
            for dy in 0..side {
                let p = (origin.0 + dx, origin.1 + dy);
                if self.grid.in_bounds(p.0, p.1) && (p == origin || self.clear_effect(origin, p)) {
                    out.push(p);
                }
            }
        }
        out.sort();
        out
    }

    pub(crate) fn faerie_fire_target(&mut self, u: usize) -> Option<Pos> {
        let cur = self.units[u].pos;
        let sensed = self.sensed_foe_squares(u);
        let mut best: Option<Pos> = None;
        let mut best_key: Option<(bool, i32, i32)> = None;
        for dx in -12..=12 {
            for dy in -12..=12 {
                let p = (cur.0 + dx, cur.1 + dy);
                if !self.grid.in_bounds(p.0, p.1) || self.grid.is_wall(p.0, p.1) || !self.clear_effect(cur, p) {
                    continue;
                }
                let squares = self.faerie_fire_squares(p);
                if squares.is_empty() {
                    continue;
                }
                let mut score: i32 = 0;
                let mut allies_hit: i32 = 0;
                for &sq in &squares {
                    let ent = self.token_at(sq).filter(|&e| !self.units[e].dead());
                    if sensed.iter().any(|e| e.0 == sq) {
                        let seen_or_ally = ent.is_some_and(|e| (self.opposing(u, e) && self.can_see(u, e)) || self.allies(u, e));
                        if !seen_or_ally {
                            // Unseen heard foe (e.g., invisible Sprite/Will-o'-Wisp): top priority!
                            // Rule 25 (`faerie_fire_spell.py:best_origin`): the +10 holds even
                            // when the foe is already outlined.
                            let already = self.rule_version < 37 && ent.is_some_and(|e| self.has_effect(e, EffKey::FaerieFire));
                            if !already {
                                score += 10;
                            }
                            continue;
                        }
                    }
                    let Some(e) = ent else { continue };
                    if self.has_effect(e, EffKey::FaerieFire) {
                        continue;
                    }
                    if self.opposing(u, e) {
                        if self.can_see(u, e) && self.units[e].conscious() {
                            score += 3;
                        }
                    } else if self.allies(u, e) {
                        score -= 12;
                        allies_hit += 1;
                    }
                }
                if score <= 0 {
                    continue;
                }
                let key = (allies_hit == 0, score, -allies_hit);
                if best_key.map_or(true, |bk| key > bk) {
                    best_key = Some(key);
                    best = Some(p);
                }
            }
        }
        best
    }

    /// `SaveCheck.make(creature, ability, dc)` returning `(passed, rolled, formatted_roll)`.
    /// Identical RNG draws to `save_check_ex`.
    pub(crate) fn save_check_ex_fmt(
        &mut self,
        origin: Option<Pos>,
        c: usize,
        ab: Ability,
        dc: i32,
        disadvantage: bool,
        is_magical: bool,
        is_charmed: bool,
    ) -> (bool, bool, Option<String>) {
        if matches!(ab, Ability::Str | Ability::Dex) && (self.units[c].has(St::Paralyzed) || !self.units[c].conscious()) {
            return (false, false, None);
        }
        let cover = origin.map_or(0, |o| self.point_save_cover(o, c, ab));
        let (total, fmt) = self.save_with_dc(c, ab, dc, disadvantage, cover, is_magical, is_charmed, false);
        let fmt_opt = if fmt.is_empty() { None } else { Some(fmt) };
        (total >= dc, true, fmt_opt)
    }

    /// `SaveCheck.make(creature, ability, dc)` for magical spells (respects Magic Resistance & Fey Ancestry).
    #[allow(dead_code)]
    pub(crate) fn save_check_ex(
        &mut self,
        origin: Option<Pos>,
        c: usize,
        ab: Ability,
        dc: i32,
        disadvantage: bool,
        is_magical: bool,
        is_charmed: bool,
    ) -> (bool, bool) {
        let (passed, rolled, _) = self.save_check_ex_fmt(origin, c, ab, dc, disadvantage, is_magical, is_charmed);
        (passed, rolled)
    }

    // ------------------------------------------------------------------
    // Candidates (`UndeadArena._spell_actions` for Curogana's spells)
    // ------------------------------------------------------------------

    /// `rank_damage_types(targets, types)[0]`: best summed multiplier, SRD order on ties.
    pub fn best_damage_type(&self, targets: &[usize], types: &[Dmg]) -> Dmg {
        let mut best = types[0];
        let mut best_sum = f64::NEG_INFINITY;
        for &k in types {
            let mut sum = 0.0;
            for &t in targets {
                sum += self.damage_multiplier(t, k);
            }
            if sum > best_sum {
                best_sum = sum;
                best = k;
            }
        }
        best
    }

    /// Multisets of `pool` of size `n` with optional `max_distinct` cap.
    fn multisets_inner(pool: &[usize], n: usize, max_distinct: Option<usize>) -> Vec<Vec<usize>> {
        let mut out = Vec::new();
        if pool.is_empty() {
            return out;
        }
        let mut idx = vec![0usize; n];
        loop {
            let combo: Vec<usize> = idx.iter().map(|&i| pool[i]).collect();
            let ok = match max_distinct {
                Some(cap) => {
                    let mut distinct = combo.clone();
                    distinct.dedup();
                    distinct.len() <= cap
                }
                None => true,
            };
            if ok {
                out.push(combo);
            }
            let mut i = n;
            let mut adv = false;
            while i > 0 {
                i -= 1;
                if idx[i] + 1 < pool.len() {
                    let v = idx[i] + 1;
                    for slot in &mut idx[i..] {
                        *slot = v;
                    }
                    adv = true;
                    break;
                }
            }
            if !adv {
                return out;
            }
        }
    }

    fn multisets(pool: &[usize], n: usize) -> Vec<Vec<usize>> {
        Fight::multisets_inner(pool, n, Some(AI_MAX_DISTINCT))
    }

    /// Human `auto_target=False` version of `sorcerer_builds`: all target splits and all valid AoE aim points.
    pub(crate) fn human_sorcerer_builds(&self, u: usize, spell: SpellId, at_level: i32) -> Vec<(Vec<usize>, bool, Option<Pos>, Option<Dmg>)> {
        use SpellId::*;
        let mut out = Vec::new();
        let origin = self.units[u].pos;
        match spell {
            SorcerousBurst | Firebolt | RayOfFrost | ChromaticOrb => {
                let range = match spell {
                    SorcerousBurst | Firebolt => 120,
                    RayOfFrost => 60,
                    _ => 90,
                };
                for t in self.acquire_targets(u, range, TargetTypes::Enemies) {
                    if self.rule_version >= 17 {
                        let choices: &[Dmg] = match spell { ChromaticOrb => &ORB_TYPES, SorcerousBurst => &BURST_TYPES, _ => &[] };
                        if !choices.is_empty() {
                            for &dt in choices { out.push((vec![t], false, None, Some(dt))); }
                            continue;
                        }
                    }
                    let dt = match spell {
                        SorcerousBurst => Some(self.best_damage_type(&[t], &BURST_TYPES)),
                        ChromaticOrb => Some(self.best_damage_type(&[t], &ORB_TYPES)),
                        _ => None,
                    };
                    out.push((vec![t], false, None, dt));
                }
            }
            EldritchBlast => {
                let n = self.r36_eldritch_blast_beams(u);
                let pool = self.acquire_targets(u, 120, TargetTypes::Enemies);
                if n <= 1 {
                    for &t in &pool {
                        out.push((vec![t], false, None, None));
                    }
                } else {
                    for combo in Fight::multisets_inner(&pool, n, None) {
                        out.push((combo, true, None, None));
                    }
                }
            }
            MagicMissile | ScorchingRay => {
                let (n, range) = if spell == MagicMissile { (3 + (at_level - 1), 120) } else { (3 + (at_level - 2).max(0), 120) };
                let mut pool = self.acquire_targets(u, range, TargetTypes::Enemies);
                if pool.is_empty() && spell == MagicMissile {
                    pool = self.acquire_targets(u, range, TargetTypes::Allies);
                }
                for combo in Fight::multisets_inner(&pool, n as usize, None) {
                    out.push((combo, true, None, None));
                }
            }
            Blur | SeeInvisibility => out.push((vec![u], false, None, None)),
            DragonsBreath => {
                let mut pool: Vec<usize> = (0..self.units.len())
                    .filter(|&t| !self.units[t].dead() && self.allies(u, t) && self.can_see(u, t) && self.feet(u, t) <= 5)
                    .collect();
                if !pool.contains(&u) {
                    pool.push(u);
                }
                for t in pool {
                    if self.rule_version >= 17 {
                        for dt in [Dmg::Acid, Dmg::Cold, Dmg::Fire, Dmg::Lightning, Dmg::Poison] {
                            out.push((vec![t], false, None, Some(dt)));
                        }
                    } else {
                        out.push((vec![t], false, None, None));
                    }
                }
            }
            Fireball => {
                let max_sq = 30;
                for dx in -max_sq..=max_sq {
                    for dy in -max_sq..=max_sq {
                        let (nx, ny) = (origin.0 + dx, origin.1 + dy);
                        if self.grid.in_bounds(nx, ny) && self.clear_effect(origin, (nx, ny)) {
                            out.push((Vec::new(), false, Some((nx, ny)), None));
                        }
                    }
                }
            }
            LightningBolt => {
                for dx in -1..=1 {
                    for dy in -1..=1 {
                        if dx == 0 && dy == 0 {
                            continue;
                        }
                        let p = (origin.0 + dx, origin.1 + dy);
                        if self.grid.in_bounds(p.0, p.1) && !self.squares_in_line(origin, p, 100, 5).is_empty() {
                            out.push((Vec::new(), false, Some(p), None));
                        }
                    }
                }
            }
            HypnoticPattern => {
                let origin = self.units[u].pos;
                let max_sq = 24;
                for dx in -max_sq..=max_sq {
                    for dy in -max_sq..=max_sq {
                        let (nx, ny) = (origin.0 + dx, origin.1 + dy);
                        if self.grid.in_bounds(nx, ny) && self.clear_effect(origin, (nx, ny)) {
                            out.push((Vec::new(), false, Some((nx, ny)), None));
                        }
                    }
                }
            }
            MassHealingWord => {
                let mut wounded: Vec<usize> = self
                    .acquire_targets(u, 60, TargetTypes::AlliesSelf)
                    .into_iter()
                    .filter(|&t| !self.units[t].dead() && self.units[t].hp < self.max_hp_of(t))
                    .collect();
                wounded.sort_by(|&a, &b| {
                    let fa = self.units[a].hp as f64 / self.max_hp_of(a).max(1) as f64;
                    let fb = self.units[b].hp as f64 / self.max_hp_of(b).max(1) as f64;
                    fa.partial_cmp(&fb).unwrap_or(std::cmp::Ordering::Equal).then(self.units[a].id.cmp(&self.units[b].id))
                });
                wounded.truncate(6);
                if !wounded.is_empty() {
                    out.push((wounded, true, None, None));
                }
            }
            BeaconOfHope => {
                let pool = self.acquire_targets(u, 30, TargetTypes::AlliesSelfEnemies);
                if pool.len() <= 8 {
                    let mut combos: Vec<Vec<usize>> = Vec::new();
                    for k in 1..=pool.len() {
                        crate::spells::combinations(&pool, k, &mut combos);
                    }
                    for c in combos {
                        out.push((c, true, None, None));
                    }
                } else {
                    let allies = self.acquire_targets(u, 30, TargetTypes::AlliesSelf);
                    if !allies.is_empty() {
                        out.push((allies, true, None, None));
                    }
                    if !pool.is_empty() {
                        out.push((pool.clone(), true, None, None));
                        for t in pool {
                            out.push((vec![t], true, None, None));
                        }
                    }
                }
            }
            Revivify => {
                let gt = self.gt();
                let mut seen: Vec<Pos> = Vec::new();
                for t in 0..self.units.len() {
                    if self.units[t].dead() && !self.opposing(u, t) && gt - self.units[t].dead_at <= 60 && self.feet(u, t) <= 5 {
                        let p = self.units[t].pos;
                        if !seen.contains(&p) {
                            seen.push(p);
                            out.push((Vec::new(), false, Some(p), None));
                        }
                    }
                }
            }
            ProtectionFromEnergy => {
                const ENERGY_TYPES: [Dmg; 5] = [Dmg::Acid, Dmg::Cold, Dmg::Fire, Dmg::Lightning, Dmg::Thunder];
                let pool = self.acquire_targets(u, 5, TargetTypes::AlliesSelf);
                for dt in ENERGY_TYPES {
                    for &t in &pool {
                        out.push((vec![t], false, None, Some(dt)));
                    }
                }
            }
            AcidSplash | Shatter => {
                let max_sq = 12;
                for dx in -max_sq..=max_sq {
                    for dy in -max_sq..=max_sq {
                        let (nx, ny) = (origin.0 + dx, origin.1 + dy);
                        if !self.grid.in_bounds(nx, ny) {
                            continue;
                        }
                        if (spell == Shatter || spell == AcidSplash) && !self.clear_effect(origin, (nx, ny)) {
                            continue;
                        }
                        out.push((Vec::new(), false, Some((nx, ny)), None));
                    }
                }
            }
            BurningHands => {
                for p in self.cone_aims(origin) {
                    if !self.squares_in_cone(origin, p, 3, true).is_empty() {
                        out.push((Vec::new(), false, Some(p), None));
                    }
                }
            }
            Thunderwave => {
                for dx in -1..=1 {
                    for dy in -1..=1 {
                        if dx == 0 && dy == 0 {
                            continue;
                        }
                        let p = (origin.0 + dx, origin.1 + dy);
                        if self.grid.in_bounds(p.0, p.1) && !self.cube_squares(origin, p, 3).is_empty() {
                            out.push((Vec::new(), false, Some(p), None));
                        }
                    }
                }
            }
            Command => {
                let (range, types, num, min) = (60, TargetTypes::Enemies, 1 + (at_level - 1).max(0), 1);
                let pool = self.acquire_targets(u, range, types);
                if num == 1 {
                    for t in pool {
                        out.push((vec![t], false, None, None));
                    }
                } else {
                    let mut combos = Vec::new();
                    for k in min..=num {
                        combinations(&pool, k as usize, &mut combos);
                    }
                    for c in combos {
                        out.push((c, true, None, None));
                    }
                }
            }
            Invisibility => {
                let self_only = self.units[u].t.caster.as_ref().is_some_and(|c| c.self_only.contains(&Invisibility))
                    && (self.rule_version < 37 || at_level <= 2);
                if self_only {
                    out.push((vec![u], false, None, None));
                } else {
                    let pool = self.acquire_targets(u, 5, TargetTypes::AlliesSelf);
                    let num = if self.rule_version >= 37 { (1 + (at_level - 2).max(0)) as usize } else { 1 };
                    if num <= 1 {
                        for t in pool {
                            out.push((vec![t], false, None, None));
                        }
                    } else {
                        let mut combos: Vec<Vec<usize>> = Vec::new();
                        for k in 1..=num.min(pool.len()) {
                            crate::spells::combinations(&pool, k, &mut combos);
                        }
                        for c in combos {
                            out.push((c, true, None, None));
                        }
                    }
                }
            }
            Entangle => {
                let max_sq = 18;
                for dx in -max_sq..=max_sq {
                    for dy in -max_sq..=max_sq {
                        let (nx, ny) = (origin.0 + dx, origin.1 + dy);
                        if self.grid.in_bounds(nx, ny) {
                            out.push((Vec::new(), false, Some((nx, ny)), None));
                        }
                    }
                }
            }
            FaerieFire => {
                let max_sq = 12;
                for dx in -max_sq..=max_sq {
                    for dy in -max_sq..=max_sq {
                        let p = (origin.0 + dx, origin.1 + dy);
                        if self.grid.in_bounds(p.0, p.1)
                            && !self.grid.is_wall(p.0, p.1)
                            && self.clear_effect(origin, p)
                            && !self.faerie_fire_squares(p).is_empty()
                        {
                            out.push((Vec::new(), false, Some(p), None));
                        }
                    }
                }
            }
            ViciousMockery => {
                // SRD 5.2.1: "one creature you can see or hear within range" (60 ft)
                // with an unobstructed path to the target. Non-hidden invisible creatures
                // within earshot can be heard; hidden creatures or targets behind total
                // cover cannot. Rule 31 uses full-footprint sight/partial-wall opening.
                for t in 0..self.units.len() {
                    if t == u || self.units[t].dead() || !self.opposing(u, t) || self.feet(u, t) > 60 {
                        continue;
                    }
                    let ok = if self.rule_version >= 37 {
                        self.can_see(u, t) || (self.can_see_or_hear(u, t) && self.units_clear_sight(u, t))
                    } else {
                        self.can_see_or_hear(u, t) && self.clear_effect(origin, self.units[t].pos)
                    };
                    if ok {
                        out.push((vec![t], false, None, None));
                    }
                }
            }
            _ => {}
        }
        out
    }

    /// The built (target, point) sets of one of Curogana's spells at
    /// `at_level`, before the scenario filters.
    pub(crate) fn sorcerer_builds(&mut self, u: usize, spell: SpellId, at_level: i32) -> Vec<(Vec<usize>, bool, Option<Pos>, Option<Dmg>)> {
        use SpellId::*;
        let mut out = Vec::new();
        match spell {
            SorcerousBurst | Firebolt | RayOfFrost | ChromaticOrb => {
                let range = match spell {
                    SorcerousBurst | Firebolt => 120,
                    RayOfFrost => 60,
                    _ => 90,
                };
                for t in self.acquire_targets(u, range, TargetTypes::Enemies) {
                    let dt = match spell {
                        SorcerousBurst => Some(self.best_damage_type(&[t], &BURST_TYPES)),
                        ChromaticOrb => Some(self.best_damage_type(&[t], &ORB_TYPES)),
                        _ => None,
                    };
                    out.push((vec![t], false, None, dt));
                }
            }
            EldritchBlast => {
                let n = self.r36_eldritch_blast_beams(u);
                let pool = self.acquire_targets(u, 120, TargetTypes::Enemies);
                if n <= 1 {
                    for &t in &pool {
                        out.push((vec![t], false, None, None));
                    }
                } else {
                    for combo in Fight::multisets(&pool, n) {
                        out.push((combo, true, None, None));
                    }
                }
            }
            MagicMissile | ScorchingRay => {
                let (n, range) = if spell == MagicMissile { (3 + (at_level - 1), 120) } else { (3 + (at_level - 2).max(0), 120) };
                // `prefer_enemies`: enemies in range when there are any
                let mut pool = self.acquire_targets(u, range, TargetTypes::Enemies);
                if pool.is_empty() && spell == MagicMissile {
                    pool = self.acquire_targets(u, range, TargetTypes::Allies);
                }
                for combo in Fight::multisets(&pool, n as usize) {
                    out.push((combo, true, None, None));
                }
            }
            Blur | SeeInvisibility => out.push((vec![u], false, None, None)),
            DragonsBreath => {
                let mut pool: Vec<usize> = (0..self.units.len())
                    .filter(|&t| !self.units[t].dead() && self.allies(u, t) && self.can_see(u, t) && self.feet(u, t) <= 5)
                    .collect();
                if !pool.contains(&u) {
                    pool.push(u);
                }
                for t in pool {
                    out.push((vec![t], false, None, None));
                }
            }
            Fireball => {
                if let Some(p) = self.radius_target(u, 150, 20, false) {
                    out.push((Vec::new(), false, Some(p), None));
                }
            }
            LightningBolt => {
                if let Some(p) = self.line_target(u, 100, 5) {
                    out.push((Vec::new(), false, Some(p), None));
                }
            }
            HypnoticPattern => {
                let origin = self.units[u].pos;
                let max_sq = 24;
                for dx in -max_sq..=max_sq {
                    for dy in -max_sq..=max_sq {
                        let (nx, ny) = (origin.0 + dx, origin.1 + dy);
                        if self.grid.in_bounds(nx, ny) {
                            out.push((Vec::new(), false, Some((nx, ny)), None));
                        }
                    }
                }
            }
            MassHealingWord => {
                let mut wounded: Vec<usize> = self
                    .acquire_targets(u, 60, TargetTypes::AlliesSelf)
                    .into_iter()
                    .filter(|&t| !self.units[t].dead() && self.units[t].hp < self.max_hp_of(t))
                    .collect();
                wounded.sort_by(|&a, &b| {
                    let fa = self.units[a].hp as f64 / self.max_hp_of(a).max(1) as f64;
                    let fb = self.units[b].hp as f64 / self.max_hp_of(b).max(1) as f64;
                    fa.partial_cmp(&fb).unwrap_or(std::cmp::Ordering::Equal).then(self.units[a].id.cmp(&self.units[b].id))
                });
                wounded.truncate(6);
                if !wounded.is_empty() {
                    out.push((wounded, true, None, None));
                }
            }
            BeaconOfHope => {
                let allies = self.acquire_targets(u, 30, TargetTypes::AlliesSelf);
                if !allies.is_empty() {
                    out.push((allies, true, None, None));
                }
            }
            Revivify => {
                let gt = self.gt();
                let mut seen: Vec<Pos> = Vec::new();
                for t in 0..self.units.len() {
                    if self.units[t].dead() && !self.opposing(u, t) && gt - self.units[t].dead_at <= 60 && self.feet(u, t) <= 5 {
                        let p = self.units[t].pos;
                        if !seen.contains(&p) {
                            seen.push(p);
                            out.push((Vec::new(), false, Some(p), None));
                        }
                    }
                }
            }
            ProtectionFromEnergy => {
                const ENERGY_TYPES: [Dmg; 5] = [Dmg::Acid, Dmg::Cold, Dmg::Fire, Dmg::Lightning, Dmg::Thunder];
                let pool = self.acquire_targets(u, 5, TargetTypes::AlliesSelf);
                for dt in ENERGY_TYPES {
                    for &t in &pool {
                        out.push((vec![t], false, None, Some(dt)));
                    }
                }
            }
            AcidSplash => {
                if let Some(p) = self.radius_target(u, 60, 5, true) {
                    out.push((Vec::new(), false, Some(p), None));
                }
            }
            Shatter => {
                if let Some(p) = self.radius_target(u, 60, 10, true) {
                    out.push((Vec::new(), false, Some(p), None));
                }
            }
            BurningHands => {
                if let Some(p) = self.cone_target(u, 3, true) {
                    out.push((Vec::new(), false, Some(p), None));
                }
            }
            Thunderwave => {
                if let Some(p) = self.cube_target(u, 3) {
                    out.push((Vec::new(), false, Some(p), None));
                }
            }
            Invisibility => {
                let self_only = self.units[u].t.caster.as_ref().is_some_and(|c| c.self_only.contains(&Invisibility))
                    && (self.rule_version < 37 || at_level <= 2);
                if self_only {
                    out.push((vec![u], false, None, None));
                } else {
                    let pool = self.acquire_targets(u, 5, TargetTypes::AlliesSelf);
                    let num = if self.rule_version >= 37 { (1 + (at_level - 2).max(0)) as usize } else { 1 };
                    if num <= 1 {
                        for t in pool {
                            out.push((vec![t], false, None, None));
                        }
                    } else {
                        let mut combos: Vec<Vec<usize>> = Vec::new();
                        for k in 1..=num.min(pool.len()) {
                            crate::spells::combinations(&pool, k, &mut combos);
                        }
                        for c in combos {
                            out.push((c, true, None, None));
                        }
                    }
                }
            }
            Entangle => {
                if let Some(p) = self.square_target(u, 90, 20) {
                    out.push((Vec::new(), false, Some(p), None));
                }
            }
            FaerieFire => {
                if let Some(p) = self.faerie_fire_target(u) {
                    out.push((Vec::new(), false, Some(p), None));
                }
            }
            ViciousMockery => {
                let origin = self.units[u].pos;
                for t in 0..self.units.len() {
                    if t == u || self.units[t].dead() || !self.opposing(u, t) || self.feet(u, t) > 60 {
                        continue;
                    }
                    let ok = if self.rule_version >= 37 {
                        self.can_see(u, t) || (self.can_see_or_hear(u, t) && self.units_clear_sight(u, t))
                    } else {
                        self.can_see_or_hear(u, t) && self.clear_effect(origin, self.units[t].pos)
                    };
                    if ok {
                        out.push((vec![t], false, None, None));
                    }
                }
            }
            Command => {
                let (range, types, num, min) = (60, TargetTypes::Enemies, 1 + (at_level - 1).max(0), 1);
                let pool = self.acquire_targets(u, range, types);
                if num == 1 {
                    for t in pool {
                        out.push((vec![t], false, None, None));
                    }
                } else {
                    let mut combos = Vec::new();
                    for k in min..=num {
                        combinations(&pool, k as usize, &mut combos);
                    }
                    for c in combos {
                        out.push((c, true, None, None));
                    }
                }
            }
            _ => {}
        }
        out
    }

    /// `metamagic.variants(action)`: Empowered then Heightened, when known,
    /// affordable and eligible.
    pub(crate) fn metamagic_variants(&self, u: usize, base: &Cast, out: &mut Vec<Act>) {
        use SpellId::*;
        let Some(caster) = self.units[u].t.caster.as_ref() else { return };
        if caster.metamagic.is_empty() {
            return;
        }
        let knows = |m: Mm| caster.metamagic.contains(&m);
        let sp = self.units[u].sorcery_points;
        // eligible: Empowered needs a YAML `damage_type`; Heightened a save
        let empowered = matches!(base.spell, AcidSplash | Firebolt | RayOfFrost | BurningHands | Thunderwave | Shatter
            | ScorchingRay | MagicMissile | ChromaticOrb | SacredFlame | GuidingBolt
            | ViciousMockery | StarryWisp | PoisonSpray | Fireball | LightningBolt)
            || (self.rule_version >= 37 && base.spell == SorcerousBurst);
        let heightened = matches!(base.spell, AcidSplash | BurningHands | Thunderwave | Shatter | Command | SacredFlame
            | FaerieFire | ViciousMockery | Fireball | LightningBolt | HypnoticPattern)
            || (self.rule_version >= 37 && matches!(base.spell, PoisonSpray | RayOfSickness))
            || (self.rule_version >= 37 && matches!(base.spell, HoldPerson | Sleep));
        if knows(Mm::Empowered) && sp >= Mm::Empowered.cost() && empowered {
            let mut v = base.clone();
            v.mm = Some(Mm::Empowered);
            out.push(Act::Spell(Box::new(v)));
        }
        if knows(Mm::Heightened) && sp >= Mm::Heightened.cost() && heightened {
            if self.rule_version < 37 {
                let mut v = base.clone();
                v.mm = Some(Mm::Heightened);
                v.heightened_target = None;
                out.push(Act::Spell(Box::new(v)));
            } else {
                for ht in self.heightened_eligible_targets(u, base) {
                    let mut v = base.clone();
                    v.mm = Some(Mm::Heightened);
                    v.heightened_target = Some(ht);
                    out.push(Act::Spell(Box::new(v)));
                }
            }
        }
    }

    /// Living opposing creatures affected by `base` that can be chosen as the
    /// single target of Heightened Spell (SRD 5.2.1 p. 67), in battle unit order.
    pub(crate) fn heightened_eligible_targets(&self, u: usize, base: &Cast) -> Vec<usize> {
        use SpellId::*;
        if let Some(p) = base.point {
            if base.spell == Sleep {
                return self.sleep_2024_save_targets(u, p);
            }
            let origin = self.units[u].pos;
            let squares = match base.spell {
                AcidSplash => self.squares_in_radius(p, 5, true),
                Shatter => self.squares_in_radius(p, 10, true),
                Fireball => self.squares_in_radius(p, 20, true),
                BurningHands => self.squares_in_cone(origin, p, 3, true),
                Thunderwave => self.cube_squares(origin, p, 3),
                LightningBolt => self.squares_in_line(origin, p, 100, 5),
                FaerieFire => {
                    let mut sqs = Vec::new();
                    for dx in 0..4 {
                        for dy in 0..4 {
                            let sq = (p.0 + dx, p.1 + dy);
                            if self.grid.in_bounds(sq.0, sq.1) && !self.grid.is_wall(sq.0, sq.1) {
                                sqs.push(sq);
                            }
                        }
                    }
                    sqs
                }
                HypnoticPattern => {
                    let mut sqs = Vec::new();
                    for dx in 0..6 {
                        for dy in 0..6 {
                            let sq = (p.0 + dx, p.1 + dy);
                            if self.grid.in_bounds(sq.0, sq.1) && !self.grid.is_wall(sq.0, sq.1) {
                                sqs.push(sq);
                            }
                        }
                    }
                    sqs
                }
                Sleep => self.squares_in_radius(p, 5, true),
                _ => Vec::new(),
            };
            let exclude_caster = matches!(base.spell, BurningHands | Thunderwave | LightningBolt);
            let mut in_area = vec![false; self.units.len()];
            for sq in squares {
                if let Some(occ) = self.token_at(sq) {
                    if !self.units[occ].dead() && (!exclude_caster || occ != u) {
                        in_area[occ] = true;
                    }
                }
            }
            (0..self.units.len()).filter(|&i| in_area[i]).collect()
        } else {
            let mut out = Vec::new();
            for &t in &base.targets {
                if !self.units[t].dead() && !out.contains(&t) {
                    out.push(t);
                }
            }
            out
        }
    }

    /// `metamagic_ai_delta(action, battle, base_score)`.
    pub(crate) fn metamagic_delta(&self, c: &Cast, base_score: f64) -> f64 {
        let Some(mm) = c.mm else { return 0.0 };
        let base = base_score.max(0.0);
        let cost = 0.6 * mm.cost() as f64;
        match mm {
            Mm::Empowered => 0.15 * base - cost,
            Mm::Heightened => {
                let single = !c.multi && !c.targets.is_empty();
                0.25 * base / (if single { 1.0 } else { 2.0 }) - cost
            }
        }
    }

    /// Slot levels supported by the roster, and their SRD Font of Magic costs.
    pub(crate) fn slot_creation_cost(level: usize) -> i32 {
        [0, 2, 3, 5, 6, 7][level]
    }

    /// Class-feature candidates of the sorcerer and of a Dragon's Breath breather.
    pub fn sorcerer_feature_candidates(&self, u: usize, out: &mut Vec<Act>) {
        let unit = &self.units[u];
        if unit.t.innate_sorcery && unit.innate_sorcery > 0 && !self.innate_active(u) && unit.bonus > 0 {
            out.push(Act::InnateSorcery);
        }
        if self.rule_version >= 17 && unit.t.sorcerer && unit.t.level >= 2 {
            let max_points = unit.t.caster.as_ref().unwrap().sorcery_points;
            for level in 1..unit.slots.len() {
                if unit.bonus > 0 && level as i32 <= (unit.t.level + 1) / 2 && unit.sorcery_points >= Self::slot_creation_cost(level) {
                    out.push(Act::CreateSpellSlot { level });
                }
                if unit.slots[level] > 0 && unit.sorcery_points < max_points {
                    out.push(Act::ConvertSpellSlot { level });
                }
            }
        }
        if self.active_breath(u).is_some() && unit.action > 0 {
            out.push(Act::DragonsBreathExhale);
        }
    }

    // ------------------------------------------------------------------
    // AI values (no dice)
    // ------------------------------------------------------------------

    /// `spell_ai.side_weight`.
    fn side_weight(&self, caster: usize, c: usize) -> f64 {
        let unit = &self.units[c];
        if unit.dead() {
            return 0.0;
        }
        let downed = !unit.conscious();
        if c == caster || self.allies(caster, c) {
            return if downed { -2.0 } else { -1.0 };
        }
        if self.opposing(caster, c) {
            return if downed { 0.25 } else { 1.0 };
        }
        0.0
    }

    /// `save_for_half_damage` (before the type multiplier).
    fn save_for_half(&self, c: usize, ab: Ability, dc: i32, full: f64, half: bool, disadvantage: bool) -> f64 {
        let p_fail = self.save_fail_probability_with_disadvantage(c, ab, dc, disadvantage);
        p_fail * full + if half { (1.0 - p_fail) * full / 2.0 } else { 0.0 }
    }

    /// `area_value` of a save-for-half (or no-damage-on-save) area.
    fn area_save_value(&self, src: usize, origin: Pos, creatures: &[usize], ab: Ability, dc: i32, full: f64, dt: Dmg, half: bool, shatter: bool) -> f64 {
        let mut total = 0.0;
        for &c in creatures {
            let w = self.side_weight(src, c);
            if w != 0.0 {
                let amount = self.save_for_half(c, ab, dc - self.point_save_cover(origin, c, ab), full, half, shatter && self.units[c].t.construct);
                total += w * (self.damage_multiplier(c, dt) * amount);
            }
        }
        total
    }

    /// `single_target_attack_value`.
    fn single_attack_value(&self, caster: usize, t: usize, spell: SpellId, dt: Dmg, hit: f64, crit: f64, range: i32, cantrip: bool) -> f64 {
        if !self.opposing(caster, t) {
            return POINTLESS;
        }
        let mult = self.damage_multiplier(t, dt);
        if mult <= 0.0 {
            return POINTLESS;
        }
        let (p_hit, p_crit) = self.spell_attack_estimate(caster, t, self.kind_for_spell(caster, spell, WeaponKind::spell_ranged(range)));
        let miss = if cantrip && self.units[caster].t.potent_cantrip { hit / 2.0 } else { 0.0 };
        let mut value = mult * ((p_hit - p_crit) * hit + p_crit * crit + (1.0 - p_hit) * miss);
        if !self.units[t].conscious() {
            value *= DOWNED_FOE_WEIGHT;
        }
        value
    }

    /// `_clamped_multi_value` over a sorted multiset of targets.
    fn clamped_multi_value(&self, caster: usize, targets: &[usize], per_hit: impl Fn(&Fight, usize) -> f64) -> f64 {
        let mut uniq: Vec<(usize, i32)> = Vec::new();
        for &t in targets {
            match uniq.iter_mut().find(|e| e.0 == t) {
                Some(e) => e.1 += 1,
                None => uniq.push((t, 1)),
            }
        }
        if uniq.is_empty() {
            return POINTLESS;
        }
        let mut total = 0.0;
        for (t, count) in uniq {
            if !self.opposing(caster, t) {
                return POINTLESS;
            }
            let expected = count as f64 * per_hit(self, t);
            if !self.units[t].conscious() {
                total += expected * DOWNED_FOE_WEIGHT;
            } else {
                total += expected.min(self.units[t].hp.max(1) as f64);
            }
        }
        if total > 0.0 {
            total
        } else {
            POINTLESS
        }
    }

    /// Chromatic Orb leap candidates' best value (`_pick_leap`).
    fn orb_leap(&self, caster: usize, from: usize, used: &[usize], dt: Dmg, hit: f64, crit: f64) -> (Option<usize>, f64) {
        let mut best = None;
        let mut best_value = 0.0;
        for foe in self.opponents_of(caster) {
            if used.contains(&foe) || !self.units[foe].conscious() || !self.can_see(caster, foe) || self.feet(from, foe) > 30 {
                continue;
            }
            let v = self.single_attack_value(caster, foe, SpellId::ChromaticOrb, dt, hit, crit, 90, false);
            if v > best_value {
                best = Some(foe);
                best_value = v;
            }
        }
        (best, best_value)
    }

    /// `active_breath(entity)`: the live Dragon's Breath this creature can exhale.
    pub fn active_breath(&self, u: usize) -> Option<u32> {
        let gt = self.gt();
        let list = self.units[u].effects.iter().find(|(k, _)| *k == EffKey::DragonsBreath)?;
        for e in list.1.iter().rev() {
            if let ObjKind::Breath { .. } = self.objs[e.obj as usize].kind {
                if !self.objs[e.obj as usize].ended && e.exp.map_or(true, |x| x > gt) {
                    return Some(e.obj);
                }
            }
        }
        None
    }

    /// `active_blur(entity)`.
    pub(crate) fn active_blur(&self, u: usize) -> Option<u32> {
        let gt = self.gt();
        let list = self.units[u].effects.iter().find(|(k, _)| *k == EffKey::AttackedAdvantageModifier)?;
        for e in &list.1 {
            if matches!(self.objs[e.obj as usize].kind, ObjKind::Blur) && !self.objs[e.obj as usize].ended && e.exp.map_or(true, |x| x > gt) {
                return Some(e.obj);
            }
        }
        None
    }

    /// Blur has no effect when the attacker perceives the caster with Blindsight or Truesight.
    pub(crate) fn ignores_blur(&self, attacker: usize, caster: usize) -> bool {
        let observer = &self.units[attacker];
        let range = observer.t.blindsight.max(observer.t.truesight);
        range > 0 && self.feet(attacker, caster) <= range && self.units_clear_sight(attacker, caster)
    }

    /// `cone_value(breather, ..., origin, aim, damage_type, dice, dc)`.
    fn cone_value(&self, breather: usize, origin: Pos, aim: Pos, dt: Dmg, dice: i32, dc: i32) -> f64 {
        let squares = self.squares_in_cone(origin, aim, 3, true);
        let creatures = self.creatures_in_squares(&squares, Some(breather));
        let full = dice as f64 * 3.5;
        self.area_save_value(breather, self.units[breather].pos, &creatures, Ability::Dex, dc, full, dt, true, false)
    }

    /// `best_cone(breather, ...)`: (value, aim) of the best exhale.
    pub(crate) fn best_cone(&self, breather: usize, dt: Dmg, dice: i32, dc: i32) -> (f64, Option<Pos>) {
        let origin = self.units[breather].pos;
        let mut best_value = 0.0;
        let mut best_aim = None;
        for aim in self.cone_aims(origin) {
            let v = self.cone_value(breather, origin, aim, dt, dice, dc);
            if best_aim.is_none() || v > best_value + 1e-9 {
                best_value = v;
                best_aim = Some(aim);
            }
        }
        (best_value, best_aim)
    }

    /// `attack_profiles(creature)`: (bonus, average damage, melee, reach ft);
    /// riders without a `condition` only (`additional_damage_entries(action)`).
    pub fn attack_profiles(&self, c: usize) -> Vec<(i32, f64, bool, i32)> {
        let unit = &self.units[c];
        let mut out = Vec::new();
        if !unit.t.pc {
            for a in &unit.t.attacks {
                // one profile per YAML action: an NPC's thrown row (G8b
                // Minion dagger) is the melee row's `thrown:` key
                if a.save_attack.is_some() || a.thrown {
                    continue;
                }
                let mut dmg = if self.rule_version >= 37 {
                    a.damage.average()
                } else {
                    0.0 + a.damage.count as f64 * (a.damage.sides + 1) as f64 / 2.0 + a.damage.modifier as f64
                };
                for (d, _) in &a.additional {
                    dmg += if self.rule_version >= 37 {
                        d.average()
                    } else {
                        d.count as f64 * (d.sides + 1) as f64 / 2.0 + d.modifier as f64
                    };
                }
                out.push((a.to_hit, dmg, !a.ranged, a.range_max));
            }
        }
        if out.is_empty() {
            let m = ability_mod(unit.t.abil[0]).max(ability_mod(unit.t.abil[1]));
            let bonus = unit.t.prof_bonus + m;
            out.push((bonus, 4.5 + m as f64, true, 5));
            out.push((bonus, 4.5 + m as f64, false, 80));
        }
        out
    }

    pub(crate) fn attacks_per_round(&self, c: usize) -> i32 {
        self.units[c].t.multiattack.iter().map(|combo| combo.len() as i32).max().unwrap_or(1)
    }

    pub(crate) fn reach_limit(&self, foe: usize, melee: bool, reach: i32) -> i32 {
        reach + if melee { self.speed_of(foe) } else { 0 }
    }

    /// `blur_prevented_per_round(caster, battle)`.
    fn blur_prevented_per_round(&self, caster: usize) -> f64 {
        let ac = self.armor_class(caster);
        let mut side = vec![caster];
        for a in 0..self.units.len() {
            if a != caster && !self.units[a].dead() && self.allies(a, caster) && self.units[a].conscious() {
                side.push(a);
            }
        }
        let mut total = 0.0;
        for foe in self.opponents_of(caster) {
            if !self.units[foe].conscious() || self.units[foe].incapacitated() || self.ignores_blur(foe, caster) {
                continue;
            }
            let profiles = self.attack_profiles(foe);
            let dist = self.feet(foe, caster);
            let mut best = 0.0f64;
            for &(bonus, damage, melee, reach) in &profiles {
                if dist > self.reach_limit(foe, melee, reach) {
                    continue;
                }
                let p_normal = attack_hit_crit(bonus, ac, false, false).0;
                let p_blurred = attack_hit_crit(bonus, ac, false, true).0;
                best = best.max((p_normal - p_blurred) * damage);
            }
            if best <= 0.0 {
                continue;
            }
            let exposed = side
                .iter()
                .filter(|&&m| profiles.iter().any(|&(_, _, melee, reach)| self.feet(foe, m) <= self.reach_limit(foe, melee, reach)))
                .count() as i32;
            total += best * self.attacks_per_round(foe) as f64 / exposed.max(1) as f64;
        }
        total
    }

    /// `spell_ai.ac_gain_prevented_per_round(target, battle, ac_now, ac_new)`
    /// (Mage Armor): Blur's foe model with the hit chance lost to the higher
    /// AC (no Disadvantage), shared by the target's conscious side.
    pub(crate) fn ac_gain_prevented_per_round(&self, target: usize, ac_now: i32, ac_new: i32) -> f64 {
        if ac_new <= ac_now {
            return 0.0;
        }
        let mut side = vec![target];
        for a in 0..self.units.len() {
            if a != target && !self.units[a].dead() && self.allies(a, target) && self.units[a].conscious() {
                side.push(a);
            }
        }
        let mut total = 0.0;
        for foe in self.opponents_of(target) {
            if !self.units[foe].conscious() || self.units[foe].incapacitated() {
                continue;
            }
            let profiles = self.attack_profiles(foe);
            let dist = self.feet(foe, target);
            let mut best = 0.0f64;
            for &(bonus, damage, melee, reach) in &profiles {
                if dist > self.reach_limit(foe, melee, reach) {
                    continue;
                }
                let gained = attack_hit_crit(bonus, ac_now, false, false).0 - attack_hit_crit(bonus, ac_new, false, false).0;
                best = best.max(gained * damage);
            }
            if best <= 0.0 {
                continue;
            }
            let exposed = side
                .iter()
                .filter(|&&m| profiles.iter().any(|&(_, _, melee, reach)| self.feet(foe, m) <= self.reach_limit(foe, melee, reach)))
                .count() as i32;
            total += best * self.attacks_per_round(foe) as f64 / exposed.max(1) as f64;
        }
        total
    }

    /// `spell_ai.concentration_value(caster)` for the sorcerer's spells.
    fn concentration_value(&self, caster: usize) -> f64 {
        let Some(held) = self.units[caster].concentration else { return 0.0 };
        let obj = &self.objs[held as usize];
        match obj.kind {
            ObjKind::Breath { target, dt, dice } => {
                if obj.ended || self.active_breath(target) != Some(held) {
                    return 0.0;
                }
                let dc = self.spell_dc_for(obj.source, SpellId::DragonsBreath);
                let per = self.best_cone(target, dt, dice, dc).0;
                (HORIZON_EXHALES * (per - ACTION_BASELINE).max(0.0)).max(0.0)
            }
            ObjKind::Blur => {
                if obj.ended || self.active_blur(obj.source) != Some(held) {
                    return 0.0;
                }
                (BLUR_HORIZON_ROUNDS * self.blur_prevented_per_round(obj.source)).max(0.0)
            }
            _ => 4.0,
        }
    }

    /// `ai_value` of Curogana's spells (before Metamagic).
    pub(crate) fn sorcerer_ai_value(&self, u: usize, c: &Cast) -> f64 {
        use SpellId::*;
        let t0 = c.targets.first().copied();
        let dc = self.spell_dc_for(u, c.spell);
        match c.spell {
            SorcerousBurst => {
                let Some(t) = t0 else { return POINTLESS };
                let cap = ability_mod(self.units[u].t.abil[Ability::Cha.idx()]).max(0);
                let base_n = self.cantrip_dice(u);
                let hit = 4.5 * expected_dice(base_n, cap);
                let crit = 4.5 * expected_dice(base_n * 2, cap);
                self.single_attack_value(u, t, c.spell, c.dt.unwrap_or(Dmg::Acid), hit, crit, 120, true)
            }
            Firebolt => {
                let Some(t) = t0 else { return POINTLESS };
                let n = self.cantrip_dice(u) as f64;
                self.single_attack_value(u, t, c.spell, Dmg::Fire, n * 11.0 / 2.0, 2.0 * n * 11.0 / 2.0, 120, true)
            }
            RayOfFrost => {
                let Some(t) = t0 else { return POINTLESS };
                let n = self.cantrip_dice(u) as f64;
                self.single_attack_value(u, t, c.spell, Dmg::Cold, n * 9.0 / 2.0, 2.0 * n * 9.0 / 2.0, 60, true)
            }
            ChromaticOrb => {
                let Some(t) = t0 else { return POINTLESS };
                let n = 3 + (c.at_level - 1).max(0);
                let hit = (n * 1) as f64 * 4.5;
                let crit = (n * 2) as f64 * 4.5;
                let dt = c.dt.unwrap_or(Dmg::Acid);
                let first = self.single_attack_value(u, t, c.spell, dt, hit, crit, 90, false);
                if first <= 0.0 {
                    return first;
                }
                let p_hit = self.spell_attack_estimate(u, t, WeaponKind::spell_ranged(90)).0;
                let (_, leap) = self.orb_leap(u, t, &[t], dt, hit, crit);
                first + p_hit * P_LEAP_3D8 * leap
            }
            MagicMissile => self.clamped_multi_value(u, &c.targets, |f, t| {
                if f.has_spell_effect(t, EffKey::AcBonus, SpellId::Shield) {
                    0.0
                } else {
                    3.5 * f.damage_multiplier(t, Dmg::Force)
                }
            }),
            ScorchingRay => {
                let volley;
                let targets = if self.rule_version == 17 && self.pending_rays(u).is_none() {
                    volley = vec![c.targets[0]; crate::spells::ScorchingRays::count(c.at_level) as usize];
                    &volley
                } else {
                    &c.targets
                };
                self.clamped_multi_value(u, targets, |f, t| {
                    let (p_hit, p_crit) = f.spell_attack_estimate(u, t, WeaponKind::spell_ranged(120));
                    let mult = f.damage_multiplier(t, Dmg::Fire);
                    mult * ((p_hit - p_crit) * 7.0 + p_crit * 2.0 * 7.0)
                })
            }
            Fireball => {
                let Some(p) = c.point else { return POINTLESS };
                let full = (8 + (c.at_level - 3).max(0)) as f64 * 3.5;
                let creatures = self.creatures_in_squares(&self.squares_in_radius(p, 20, true), Some(u));
                let save_origin = if self.rule_version >= 37 { p } else { self.units[u].pos };
                let v = self.area_save_value(u, save_origin, &creatures, Ability::Dex, dc, full, Dmg::Fire, true, false);
                if v > 0.0 { v } else { POINTLESS }
            }
            LightningBolt => {
                let Some(p) = c.point else { return POINTLESS };
                let full = (8 + (c.at_level - 3).max(0)) as f64 * 3.5;
                let creatures = self.creatures_in_squares(&self.squares_in_line(self.units[u].pos, p, 100, 5), Some(u));
                let v = self.area_save_value(u, self.units[u].pos, &creatures, Ability::Dex, dc, full, Dmg::Lightning, true, false);
                if v > 0.0 { v } else { POINTLESS }
            }
            HypnoticPattern => {
                let Some(p) = c.point else { return POINTLESS };
                let sqs = self.cube_area_squares(p, 30);
                let mut val = 0.0;
                for t in self.creatures_in_squares(&sqs, None) {
                    if self.units[t].dead()
                        || self.units[t].t.immune_charmed
                        || self.units[t].has(St::Blinded)
                        || self.has_effect(t, EffKey::HypnoticPattern)
                    {
                        continue;
                    }
                    let p_fail = self.save_fail_probability(t, Ability::Wis, dc);
                    let dpr = self.expected_dpr(t, None);
                    if self.opposing(u, t) {
                        val += p_fail * 2.5 * dpr.max(2.0);
                    } else {
                        val -= p_fail * 3.0 * dpr.max(2.0);
                    }
                }
                val -= self.concentration_cost(u, Some(HypnoticPattern));
                if val > 0.0 { val } else { POINTLESS }
            }
            MassHealingWord => {
                let dice = 2 + (c.at_level - 3).max(0);
                let mut expected = dice as f64 * 2.5 + self.spell_mod(u) as f64;
                if !c.free && self.units[u].t.disciple_of_life {
                    expected += (2 + c.at_level) as f64;
                }
                let mut total = 0.0;
                for &t in &c.targets {
                    if self.units[t].dead() { continue; }
                    let mhp = self.max_hp_of(t);
                    if self.units[t].hp >= mhp { continue; }
                    let eff = expected.min((mhp - self.units[t].hp) as f64);
                    if !self.units[t].conscious() {
                        total += eff + 6.0;
                    } else {
                        total += eff * if (self.units[t].hp as f64) < 0.5 * (mhp as f64) { 1.2 } else { 0.7 };
                    }
                }
                if total > 1.5 { total - 1.5 } else { POINTLESS }
            }
            Revivify => 12.0,
            BeaconOfHope => {
                let new_allies = c.targets.iter().filter(|&&t| !self.units[t].dead() && !self.opposing(u, t) && !self.has_effect(t, EffKey::BeaconOfHope)).count();
                let new_enemies = c.targets.iter().filter(|&&t| !self.units[t].dead() && self.opposing(u, t) && !self.has_effect(t, EffKey::BeaconOfHope)).count();
                if new_allies == 0 || new_enemies > 0 { POINTLESS } else { 2.0 * new_allies as f64 - self.concentration_cost(u, Some(BeaconOfHope)) }
            }
            ProtectionFromEnergy => {
                let Some(t) = t0 else { return POINTLESS };
                if self.has_effect(t, EffKey::ProtectionFromEnergy) { POINTLESS } else { 1.0 - self.concentration_cost(u, Some(ProtectionFromEnergy)) }
            }
            AcidSplash | Shatter => {
                let Some(p) = c.point else { return POINTLESS };
                let (radius, ab, full, dt, half) = if c.spell == AcidSplash {
                    (5, Ability::Dex, self.cantrip_dice(u) as f64 * 3.5, Dmg::Acid, self.units[u].t.potent_cantrip)
                } else {
                    (10, Ability::Con, (3 + (c.at_level - 2).max(0)) as f64 * 4.5, Dmg::Thunder, true)
                };
                let creatures = self.creatures_in_squares(&self.squares_in_radius(p, radius, true), None);
                let v = self.area_save_value(u, p, &creatures, ab, dc, full, dt, half, c.spell == Shatter);
                if v > 0.0 {
                    v
                } else {
                    POINTLESS
                }
            }
            BurningHands => {
                let Some(p) = c.point else { return POINTLESS };
                let squares = self.squares_in_cone(self.units[u].pos, p, 3, true);
                let creatures = self.creatures_in_squares(&squares, Some(u));
                let full = (3 + (c.at_level - 1).max(0)) as f64 * 3.5;
                let v = self.area_save_value(u, self.units[u].pos, &creatures, Ability::Dex, dc, full, Dmg::Fire, true, false);
                if v > 0.0 {
                    v
                } else {
                    POINTLESS
                }
            }
            Thunderwave => {
                let Some(p) = c.point else { return POINTLESS };
                let squares = self.cube_squares(self.units[u].pos, p, 3);
                let creatures = self.creatures_in_squares(&squares, Some(u));
                let full = (2 + (c.at_level - 1).max(0)) as f64 * 4.5;
                let v = self.area_save_value(u, self.units[u].pos, &creatures, Ability::Con, dc, full, Dmg::Thunder, true, false);
                if v > 0.0 {
                    v
                } else {
                    POINTLESS
                }
            }
            DragonsBreath => {
                let Some(b) = t0 else { return POINTLESS };
                if self.units[b].dead() || (b != u && !self.allies(u, b)) || self.active_breath(b).is_some() {
                    return POINTLESS;
                }
                let dt = self.breath_type(u);
                let dice = 3 + (c.at_level - 2).max(0);
                let mut per = self.best_cone(b, dt, dice, dc).0;
                if per <= ACTION_BASELINE {
                    let reach = self.speed_of(b) + 15;
                    let full = dice as f64 * 3.5;
                    for foe in self.visible_foes(u) {
                        if self.feet(b, foe) <= reach {
                            let single = self.damage_multiplier(foe, dt) * self.save_for_half(foe, Ability::Dex, dc, full, true, false);
                            per = per.max(0.75 * single);
                        }
                    }
                }
                let gross = HORIZON_EXHALES * (per - ACTION_BASELINE);
                if gross <= 0.0 {
                    return POINTLESS;
                }
                let net = gross - self.concentration_value(u);
                if net > 0.0 {
                    net
                } else {
                    POINTLESS
                }
            }
            Blur => {
                if self.active_blur(u).is_some() {
                    return POINTLESS;
                }
                let gross = BLUR_HORIZON_ROUNDS * self.blur_prevented_per_round(u);
                if gross <= 0.0 {
                    return POINTLESS;
                }
                let net = gross - self.concentration_value(u);
                if net > 0.0 {
                    net
                } else {
                    POINTLESS
                }
            }
            _ => 0.0,
        }
    }

    fn visible_foes(&self, caster: usize) -> Vec<usize> {
        self.opponents_of(caster).into_iter().filter(|&f| self.units[f].conscious() && self.can_see(caster, f)).collect()
    }

    /// `DragonsBreathSpell.damage_type_for` with `auto`.
    fn breath_type(&self, caster: usize) -> Dmg {
        let foes = self.visible_foes(caster);
        self.best_damage_type(&foes, &BREATH_TYPES)
    }

    /// Innate Sorcery and the exhale (`ai_value`).
    pub(crate) fn sorcerer_feature_value(&self, u: usize, act: &Act) -> f64 {
        match act {
            Act::InnateSorcery => {
                if self.innate_active(u) {
                    return -1.0;
                }
                for e in self.opponents_of(u) {
                    if self.units[e].conscious() && self.can_see(u, e) {
                        return 4.0;
                    }
                }
                -1.0
            }
            Act::DragonsBreathExhale => {
                let Some(obj) = self.active_breath(u) else { return POINTLESS };
                let ObjKind::Breath { dt, dice, .. } = self.objs[obj as usize].kind else { return POINTLESS };
                let dc = self.spell_dc_for(self.objs[obj as usize].source, SpellId::DragonsBreath);
                let (_, aim) = self.best_cone(u, dt, dice, dc);
                let Some(aim) = aim else { return POINTLESS };
                let v = self.cone_value(u, self.units[u].pos, aim, dt, dice, dc);
                if v > 0.0 {
                    v
                } else {
                    POINTLESS
                }
            }
            _ => 0.0,
        }
    }

    // ------------------------------------------------------------------
    // Resolution
    // ------------------------------------------------------------------

    fn new_roll(&mut self, u: usize, tag: &str, n: i32, sides: i32, modifier: i32, rolls: &mut Vec<RollObj>) -> usize {
        let r = self.roll_dice(u, tag, n, sides);
        rolls.push(RollObj { sides, rolls: r, modifier, penalty: 0, halved: false, source: None, burst_meta: None });
        rolls.len() - 1
    }

    fn half_of(rolls: &mut Vec<RollObj>, i: usize) -> usize {
        let mut h = rolls[i].clone();
        h.halved = true;
        h.source = Some(i);
        rolls.push(h);
        rolls.len() - 1
    }

    /// `SaveCheck.make(creature, ability, dc)`: Paralyzed (STR/DEX) and
    /// downed (STR/DEX) creatures fail without rolling (`roll=None` -> `rolled=false`).
    fn save_check_fmt(&mut self, origin: Pos, c: usize, ab: Ability, dc: i32, disadvantage: bool) -> (bool, bool, Option<String>) {
        self.save_check_ex_fmt(Some(origin), c, ab, dc, disadvantage, true, false)
    }

    /// `push_from(map, x, y, distance=10, reserved=...)` for a 1x1 creature:
    /// the push stops short of unplaceable and reserved squares.
    fn push_square(&self, t: usize, from: Pos, reserved: &[Pos]) -> Pos {
        self.push_square_dist(t, from, reserved, 10)
    }

    pub(crate) fn push_square_dist(&self, t: usize, from: Pos, reserved: &[Pos], d: i32) -> Pos {
        let (x, y) = self.units[t].pos;
        let (px, py) = from;
        let eff = i32::from(self.units[t].t.token_size) - 1;
        let in_x = (x..=x + eff).contains(&px);
        let in_y = (y..=y + eff).contains(&py);
        let (mut ox, mut oy): (i32, i32) = (0, 0);
        if in_x && !in_y {
            oy = if py < y { d } else { -d };
        } else if in_y && !in_x {
            ox = if px < x { d } else { -d };
        } else if (px, py) == (x - 1, y - 1) {
            ox = d;
            oy = d;
        } else if (px, py) == (x + eff + 1, y - 1) {
            ox = -d;
            oy = d;
        } else if (px, py) == (x - 1, y + eff + 1) {
            ox = d;
            oy = -d;
        } else if (px, py) == (x + eff + 1, y + eff + 1) {
            ox = -d;
            oy = -d;
        } else {
            if px < x {
                ox = d;
            } else if px > x {
                ox = -d;
            }
            if py < y {
                oy = d;
            } else if py > y {
                oy = -d;
            }
            if ox == 0 && oy == 0 {
                return (x, y);
            }
        }
        let (ox, oy) = (ox.div_euclid(5), oy.div_euclid(5));
        if ox == 0 && oy == 0 {
            return (x, y);
        }
        // A pushed rider passes over the rest of the steed's space.
        let own_mount = |n: Pos| self.units[t].riding.is_some_and(|m| self.unit_occupies(m, n));
        let can_stop = |n: Pos| {
            if !self.grid.in_bounds(n.0, n.1) || !self.placeable(t, n) {
                return false;
            }
            let base = self.units[t].t.token_size;
            let sz = if self.rule_version >= 37 && base > 1 && self.requires_squeeze(t, n) {
                base - 1
            } else {
                base
            };
            if self.rule_version >= 37
                && crate::engine::UnitCells::new(n, sz).any(|c| self.grid.is_wall(c.0, c.1))
            {
                return false;
            }
            if reserved.is_empty() {
                return true;
            }
            !crate::engine::UnitCells::new(n, sz).any(|c| reserved.contains(&c))
        };
        let (sx, sy) = (ox.signum(), oy.signum());
        let mut best = (x, y);
        if ox == 0 {
            for step in 1..=oy.abs() {
                let n = (x, y + step * sy);
                if can_stop(n) {
                    best = n;
                } else if !own_mount(n) {
                    break;
                }
            }
        } else if oy == 0 {
            for step in 1..=ox.abs() {
                let n = (x + step * sx, y);
                if can_stop(n) {
                    best = n;
                } else if !own_mount(n) {
                    break;
                }
            }
        } else {
            let max_steps = ox.abs().max(oy.abs());
            for step in 1..=max_steps {
                let progress = step as f64 / max_steps as f64;
                let n = (x + (ox as f64 * progress) as i32, y + (oy as f64 * progress) as i32);
                if can_stop(n) {
                    best = n;
                } else if !own_mount(n) {
                    break;
                }
            }
        }
        best
    }

    /// Resolve one of Curogana's spells: the draws, as result items.
    pub(crate) fn resolve_sorcerer(&mut self, u: usize, c: &Cast, items: &mut Vec<crate::spells::Item>, rolls: &mut Vec<RollObj>) -> usize {
        let mut rerolled = 0;
        use crate::spells::Item;
        use SpellId::*;
        let t0 = c.targets.first().copied();
        match c.spell {
            SorcerousBurst | Firebolt | RayOfFrost => {
                let action_t = t0.unwrap();
                let range = match c.spell {
                    RayOfFrost => 60,
                    _ => 120,
                };
                let (hit, nat20, dismiss, t, atk_fmt) = self.evaluate_spell_attack(u, action_t, c.spell, WeaponKind::spell_ranged(range));
                if self.pending_decision.is_some() { return rerolled; }
                for d in dismiss {
                    items.push(Item::Dismiss(d.0, d.1));
                }
                if hit || self.units[u].t.potent_cantrip {
                    match c.spell {
                        SorcerousBurst => {
                            let dt = c.dt.unwrap_or(Dmg::Acid);
                            let cap = ability_mod(self.units[u].t.abil[Ability::Cha.idx()]).max(0);
                            let base_n = self.cantrip_dice(u);
                            let n = if nat20 { base_n * 2 } else { base_n };
                            let mut faces = self.roll_dice(u, "spells.sorcerous_burst", n, 8);
                            let mut pending = faces.iter().filter(|&&f| f == 8).count() as i32;
                            let mut extra = 0;
                            while pending > 0 && extra < cap {
                                let f = self.roll_dice(u, "spells.sorcerous_burst", 1, 8)[0];
                                faces.push(f);
                                extra += 1;
                                pending -= 1;
                                if f == 8 {
                                    pending += 1;
                                }
                            }
                            rolls.push(RollObj { sides: 8, rolls: faces, modifier: 0, penalty: 0, halved: false, source: None, burst_meta: Some((extra as usize, cap as usize)) });
                            let i = rolls.len() - 1;
                            items.push(Item::RDamage(DmgRef { t, dt, crit: nat20, dmg: if hit { i } else { Fight::half_of(rolls, i) }, droll: i, save: None, save_info: None, atk_roll_fmt: atk_fmt }));
                        }
                        Firebolt => {
                            let base_n = self.cantrip_dice(u);
                            let i = self.new_roll(u, "spells.generic_damage", if nat20 { base_n * 2 } else { base_n }, 10, 0, rolls);
                            items.push(Item::RDamage(DmgRef { t, dt: Dmg::Fire, crit: nat20, dmg: if hit { i } else { Fight::half_of(rolls, i) }, droll: i, save: None, save_info: None, atk_roll_fmt: atk_fmt }));
                        }
                        _ => {
                            let base_n = self.cantrip_dice(u);
                            let i = self.new_roll(u, "spells.ray_of_frost", if nat20 { base_n * 2 } else { base_n }, 8, 0, rolls);
                            items.push(Item::RDamage(DmgRef { t, dt: Dmg::Cold, crit: nat20, dmg: if hit { i } else { Fight::half_of(rolls, i) }, droll: i, save: None, save_info: None, atk_roll_fmt: atk_fmt }));
                            if hit {
                                items.push(Item::RayOfFrost { t, action_t });
                            }
                        }
                    }
                } else {
                    items.push(Item::SpellMiss { t, save: None, save_info: None, atk_roll_fmt: atk_fmt });
                }
            }
            ChromaticOrb => {
                let mut target = t0.unwrap();
                let dt = c.dt.unwrap_or(Dmg::Acid);
                let mut leaps_left = c.at_level.max(1);
                let mut rerolls_left = if self.rule_version >= 17 && c.mm == Some(Mm::Empowered) {
                    ability_mod(self.units[u].t.abil[Ability::Cha.idx()]).max(1) as usize
                } else { 0 };
                let mut used = vec![target];
                let n = 3 + (c.at_level - 1).max(0);
                let hit_dmg = (n * 1) as f64 * 4.5;
                let crit_dmg = (n * 2) as f64 * 4.5;
                loop {
                    let (hit, nat20, dismiss, hit_t, atk_fmt) = self.evaluate_spell_attack(u, target, ChromaticOrb, WeaponKind::spell_ranged(90));
                    if self.pending_decision.is_some() { return rerolled; }
                    target = hit_t;
                    if !used.contains(&target) {
                        used.push(target);
                    }
                    for d in dismiss {
                        items.push(Item::Dismiss(d.0, d.1));
                    }
                    if !hit {
                        items.push(Item::SpellMiss { t: target, save: None, save_info: None, atk_roll_fmt: atk_fmt });
                        break;
                    }
                    let i = self.new_roll(u, "spells.chromatic_orb", if nat20 { 2 * n } else { n }, 8, 0, rolls);
                    let damage = DmgRef { t: target, dt, crit: nat20, dmg: i, droll: i, save: None, save_info: None, atk_roll_fmt: atk_fmt };
                    if rerolls_left > 0 {
                        let count = self.empower(u, std::slice::from_ref(&damage), rolls, rerolls_left);
                        rerolls_left -= count;
                        rerolled += count;
                    }
                    items.push(Item::RDamage(damage));
                    let faces = &rolls[i].rolls;
                    let mut seen = faces.clone();
                    seen.sort();
                    seen.dedup();
                    let dup = seen.len() != faces.len();
                    if leaps_left <= 0 || !dup {
                        break;
                    }
                    if self.rule_version >= 17 {
                        self.commit_spell_items(u, c, std::mem::take(items), rolls, None);
                        self.expire_timed_conditions();
                    }
                    let (next, _) = self.orb_leap(u, target, &used, dt, hit_dmg, crit_dmg);
                    let Some(next) = next else { break };
                    if self.rule_version >= 17 {
                        self.emit_web(crate::web_events::WebEv::OrbLeap { from: target, to: next });
                    }
                    used.push(next);
                    target = next;
                    leaps_left -= 1;
                }
            }
            MagicMissile => {
                let darts: Vec<usize> = if c.multi { c.targets.clone() } else { vec![t0.unwrap(); (3 + (c.at_level - 1)) as usize] };
                if self.rule_version >= 37 {
                    let mut distinct = Vec::new();
                    for &t in &darts {
                        if !distinct.contains(&t) { distinct.push(t); }
                    }
                    distinct.sort_unstable();
                    for t in distinct {
                        if !self.has_spell_effect(t, EffKey::AcBonus, SpellId::Shield) {
                            match self.check_shield_reaction(u, t, 0, 0, false, false, true, false) {
                                crate::reactions::ShieldOutcome::Pending => return rerolled,
                                crate::reactions::ShieldOutcome::Cast { at_level, .. } => {
                                    self.apply_shield(t);
                                    self.emit_web(crate::web_events::WebEv::ShieldCast {
                                        u: t, pos: self.units[t].pos, slot_level: at_level,
                                        attacker: u, attack_name: "Magic Missile", total: 0, ac: 0,
                                    });
                                }
                                crate::reactions::ShieldOutcome::None => {}
                            }
                        }
                    }
                }
                for t in darts {
                    if self.units[t].t.pc {
                        self.units[t].pools_init = true;
                    }
                    if self.has_spell_effect(t, EffKey::AcBonus, SpellId::Shield) {
                        items.push(Item::SpellMiss { t, save: None, save_info: None, atk_roll_fmt: None });
                        continue;
                    }
                    let i = self.new_roll(u, "spells.magic_missile", 1, 4, 1, rolls);
                    items.push(Item::RDamage(DmgRef { t, dt: Dmg::Force, crit: false, dmg: i, droll: i, save: None, save_info: None, atk_roll_fmt: None }));
                }
            }
            ScorchingRay => {
                for &t in &c.targets {
                    let (hit, nat20, dismiss, t, atk_fmt) = self.evaluate_spell_attack(u, t, ScorchingRay, WeaponKind::spell_ranged(120));
                    if self.pending_decision.is_some() { return rerolled; }
                    for d in dismiss {
                        self.dismiss_effect(d.0, d.1);
                        items.push(Item::Dismiss(d.0, d.1));
                    }
                    if hit {
                        let i = self.new_roll(u, "spells.scorching_ray", if nat20 { 4 } else { 2 }, 6, 0, rolls);
                        items.push(Item::RDamage(DmgRef { t, dt: Dmg::Fire, crit: nat20, dmg: i, droll: i, save: None, save_info: None, atk_roll_fmt: atk_fmt }));
                    } else {
                        items.push(Item::SpellMiss { t, save: None, save_info: None, atk_roll_fmt: atk_fmt });
                    }
                }
            }
            Fireball | LightningBolt => {
                let p = c.point.unwrap();
                let origin = self.units[u].pos;
                let squares = if c.spell == Fireball {
                    self.squares_in_radius(p, 20, true)
                } else {
                    self.squares_in_line(origin, p, 100, 5)
                };
                let targets = self.creatures_in_squares(&squares, Some(u));
                if !targets.is_empty() {
                    let n = 8 + (c.at_level - 3).max(0);
                    let dt = if c.spell == Fireball { Dmg::Fire } else { Dmg::Lightning };
                    let tag = if c.spell == Fireball { "spells.fireball" } else { "spells.lightning_bolt" };
                    let dc = self.spell_dc_for(u, c.spell);
                    let roll = self.new_roll(u, tag, n, 6, 0, rolls);
                    let save_origin = if c.spell == Fireball && self.rule_version >= 37 { p } else { origin };
                    for t in targets {
                        let (passed, rolled, rfmt) = self.save_check_fmt(save_origin, t, Ability::Dex, dc, false);
                        let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(Ability::Dex, rfmt.as_deref(), dc));
                        let dmg = if passed { Fight::half_of(rolls, roll) } else { roll };
                        items.push(Item::RDamage(DmgRef {
                            t,
                            dt,
                            crit: false,
                            dmg,
                            droll: roll,
                            save: Some(SaveOutcome::from_check(passed, rolled)),
                            save_info,
                            atk_roll_fmt: None,
                        }));
                    }
                }
            }
            HypnoticPattern => {
                let p = c.point.unwrap();
                let squares = self.cube_area_squares(p, 30);
                let targets = self.creatures_in_squares(&squares, None);
                let dc = self.spell_dc_for(u, c.spell);
                let mut afflicted = Vec::new();
                let mut afflicted_saves = Vec::new();
                for t in targets {
                    if self.units[t].dead() || self.units[t].t.immune_charmed || self.units[t].has(St::Blinded) {
                        continue;
                    }
                    let (total, rfmt) = self.save_with_dc(t, Ability::Wis, dc, false, 0, true, true, false);
                    let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(Ability::Wis, Some(&rfmt), dc));
                    if total < dc {
                        afflicted.push(t);
                        afflicted_saves.push((t, save_info));
                    } else {
                        items.push(Item::SpellMiss { t, save: Some(SaveOutcome::Made), save_info, atk_roll_fmt: None });
                    }
                }
                if !afflicted.is_empty() {
                    items.push(Item::HypnoticPattern { targets: afflicted, saves: afflicted_saves });
                }
            }
            MassHealingWord => {
                let dice = 2 + (c.at_level - 3).max(0);
                let m = self.spell_mod(u);
                let max_val = dice * 4 + m;
                for &t in &c.targets {
                    if self.units[t].dead() {
                        continue;
                    }
                    let faces = self.roll_dice(u, "spells.cure_wounds", dice, 4);
                    let raw_amount: i32 = faces.iter().sum::<i32>() + m;
                    let amount = if self.has_effect(t, EffKey::BeaconOfHope) { max_val } else { raw_amount };
                    let bonus = if !self.units[u].t.disciple_of_life || c.free { 0 } else { 2 + c.at_level };
                    let roll = self.web_events.as_ref().map(|_| crate::web_events::fmt_dice_roll(4, &faces, m, false, amount));
                    items.push(Item::Heal { t, amount, bonus, roll });
                }
            }
            Revivify => {
                if let Some(p) = c.point {
                    let gt = self.gt();
                    if let Some(corpse) = (0..self.units.len()).find(|&t| self.units[t].dead() && self.units[t].pos == p && gt - self.units[t].dead_at <= 60) {
                        items.push(Item::Revivify { t: corpse });
                    }
                }
            }
            BeaconOfHope => {
                let targets: Vec<usize> = c.targets.iter().copied().filter(|&t| !self.units[t].dead()).collect();
                if !targets.is_empty() {
                    items.push(Item::BeaconOfHope { targets });
                }
            }
            ProtectionFromEnergy => {
                if let (Some(&t), Some(dt)) = (c.targets.first(), c.dt) {
                    if !self.units[t].dead() {
                        items.push(Item::ProtectionFromEnergy { t, dt });
                    }
                }
            }
            AcidSplash | Shatter => {
                let p = c.point.unwrap();
                let (radius, ab, n, sides, dt, half, tag) = if c.spell == AcidSplash {
                    (5, Ability::Dex, self.cantrip_dice(u), 6, Dmg::Acid, self.units[u].t.potent_cantrip, "spells.acid_splash")
                } else {
                    (10, Ability::Con, 3 + (c.at_level - 2).max(0), 8, Dmg::Thunder, true, "spells.shatter")
                };
                let squares = self.squares_in_radius(p, radius, true);
                let dc = self.spell_dc_for(u, c.spell);
                let roll = self.new_roll(u, tag, n, sides, 0, rolls);
                for t in self.creatures_in_squares(&squares, None) {
                    let (passed, rolled, rfmt) = self.save_check_fmt(p, t, ab, dc, c.spell == Shatter && self.units[t].t.construct);
                    let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(ab, rfmt.as_deref(), dc));
                    if passed && !half {
                        items.push(Item::SpellMiss { t, save: Some(SaveOutcome::from_check(passed, rolled)), save_info, atk_roll_fmt: None });
                        continue;
                    }
                    let dmg = if passed { Fight::half_of(rolls, roll) } else { roll };
                    items.push(Item::RDamage(DmgRef { t, dt, crit: false, dmg, droll: roll, save: Some(SaveOutcome::from_check(passed, rolled)), save_info, atk_roll_fmt: None }));
                }
            }
            BurningHands => {
                let p = c.point.unwrap();
                let squares = self.squares_in_cone(self.units[u].pos, p, 3, true);
                let targets = self.creatures_in_squares(&squares, Some(u));
                self.notes.area_corpses += self.corpses_in_squares(&squares, u);
                let dc = self.spell_dc_for(u, c.spell);
                let n = 3 + (c.at_level - 1).max(0);
                let roll = self.new_roll(u, "spells.burning_hands", n, 6, 0, rolls);
                for t in targets {
                    let (passed, rolled, rfmt) = self.save_check_fmt(self.units[u].pos, t, Ability::Dex, dc, false);
                    let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(Ability::Dex, rfmt.as_deref(), dc));
                    let dmg = if passed { Fight::half_of(rolls, roll) } else { roll };
                    items.push(Item::RDamage(DmgRef { t, dt: Dmg::Fire, crit: false, dmg, droll: roll, save: Some(SaveOutcome::from_check(passed, rolled)), save_info, atk_roll_fmt: None }));
                }
            }
            Thunderwave => {
                let p = c.point.unwrap();
                let origin = self.units[u].pos;
                let squares = self.cube_squares(origin, p, 3);
                let targets = self.creatures_in_squares(&squares, Some(u));
                self.notes.area_corpses += self.corpses_in_squares(&squares, u);
                let n = 2 + (c.at_level - 1).max(0);
                let roll = self.new_roll(u, "spells.generic_damage", n, 8, 0, rolls);
                let dc = self.spell_dc_for(u, c.spell);
                let mut claimed: Vec<Pos> = Vec::new();
                let mut pushes = Vec::new();
                for t in targets {
                    let (passed, rolled, rfmt) = self.save_check_fmt(self.units[u].pos, t, Ability::Con, dc, false);
                    let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(Ability::Con, rfmt.as_deref(), dc));
                    let dmg = if passed { Fight::half_of(rolls, roll) } else { roll };
                    items.push(Item::RDamage(DmgRef { t, dt: Dmg::Thunder, crit: false, dmg, droll: roll, save: Some(SaveOutcome::from_check(passed, rolled)), save_info, atk_roll_fmt: None }));
                    if !passed && self.rule_version >= 17 {
                        pushes.push(t);
                    } else if !passed {
                        let to = self.push_square(t, origin, &claimed);
                        claimed.push(to);
                        items.push(Item::Push { t, to });
                    }
                }
                pushes.sort_by_key(|&t| {
                    let (x, y) = self.units[t].pos;
                    std::cmp::Reverse((x - origin.0).abs().max((y - origin.1).abs()))
                });
                items.extend(pushes.into_iter().map(|t| Item::PushFrom { t, origin }));
            }
            DragonsBreath => {
                let b = t0.unwrap_or(u);
                let dt = c.dt.unwrap_or_else(|| self.breath_type(u));
                items.push(Item::Breath { t: b, dt, dice: 3 + (c.at_level - 2).max(0) });
            }
            Blur => items.push(Item::Blur),
            _ => {}
        }
        rerolled
    }

    /// `metamagic._empower`: reroll up to CHA-mod dice below average over the
    /// casting's distinct damage rolls, by identity (N20-016): a halved copy
    /// shares the roll it halves, separate rolls stay separate even with
    /// equal faces. Rerolls go in candidate order (value, roll, die).
    pub(crate) fn empower(&mut self, u: usize, dmgs: &[DmgRef], rolls: &mut [RollObj], limit: usize) -> usize {
        let canonical = |rolls: &[RollObj], mut i: usize| {
            while let Some(s) = rolls[i].source {
                i = s;
            }
            i
        };
        let mut groups: Vec<usize> = Vec::new();
        let mut copies: Vec<(usize, usize)> = Vec::new();
        for d in dmgs {
            for idx in [d.dmg, d.droll] {
                let r = &rolls[idx];
                if r.sides <= 0 || r.rolls.is_empty() {
                    continue;
                }
                let orig = canonical(rolls, idx);
                if orig != idx {
                    copies.push((idx, orig));
                }
                if !groups.contains(&orig) {
                    groups.push(orig);
                }
            }
        }
        let mut cands: Vec<(i32, usize, usize)> = Vec::new();
        for (gi, &g) in groups.iter().enumerate() {
            let avg = (rolls[g].sides + 1) as f64 / 2.0;
            for (di, &v) in rolls[g].rolls.iter().enumerate() {
                if (v as f64) < avg {
                    cands.push((v, gi, di));
                }
            }
        }
        cands.sort();
        let mut changed: Vec<usize> = Vec::new();
        let mut burst_eights: Vec<(usize, usize)> = Vec::new();
        for &(_, gi, di) in cands.iter().take(limit) {
            let g = groups[gi];
            let new = self.roll_dice(u, "empowered_spell", 1, rolls[g].sides)[0];
            self.emit_web(crate::web_events::WebEv::EmpoweredReroll {
                caster: u, sides: rolls[g].sides, old: rolls[g].rolls[di], new,
            });
            rolls[g].rolls[di] = new;
            if !changed.contains(&g) {
                changed.push(g);
            }
            if self.rule_version >= 37 && new == 8 && rolls[g].burst_meta.is_some() {
                if let Some(entry) = burst_eights.iter_mut().find(|(idx, _)| *idx == g) {
                    entry.1 += 1;
                } else {
                    burst_eights.push((g, 1));
                }
            }
        }
        if self.rule_version >= 37 {
            for (g, mut pending) in burst_eights {
                if let Some((mut extra, cap)) = rolls[g].burst_meta {
                    while pending > 0 && extra < cap {
                        let face = self.roll_dice(u, "spells.sorcerous_burst", 1, 8)[0];
                        rolls[g].rolls.push(face);
                        extra += 1;
                        pending -= 1;
                        if face == 8 {
                            pending += 1;
                        }
                    }
                    rolls[g].burst_meta = Some((extra, cap));
                }
            }
        }
        for (copy, orig) in copies {
            if changed.contains(&orig) {
                let faces = rolls[orig].rolls.clone();
                rolls[copy].rolls = faces;
            }
        }
        limit.min(cands.len())
    }

    /// Commit one of the sorcerer's own items.
    pub(crate) fn commit_sorcerer_item(&mut self, u: usize, item: &crate::spells::Item) {
        use crate::spells::Item;
        match item {
            &Item::RayOfFrost { t, action_t } => {
                // `RayOfFrostSpell.end` (`ray_of_frost_spell.py:107-111`) cleans `effect.action.target`
                // (`action_t`, the pre-redirect target), just as `GuidingBoltSpell` uses `spell_obj`.
                let old_speed = self.speed_of(t);
                let obj = self.new_obj(SpellId::RayOfFrost, ObjKind::Spell, u, vec![action_t], false);
                self.add_casted(u, t, obj, None);
                self.register_effect(t, EffKey::SpeedOverride, obj, None);
                self.adjust_movement_for_speed_change(t, old_speed);
                self.lose_dodge_if_ineligible(t);
                self.register_hook(u, HookEv::StartOfTurn, HookKind::RayOfFrostStart, obj, None);
                if !self.units[t].dead() {
                    self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                        src: u,
                        tgt: t,
                        message: "loses 10 ft of speed until the start of {src}'s next turn".to_string(),
                    });
                }
            }
            &Item::Push { t, to } => self.push_to(t, to),
            &Item::PushFrom { t, origin } => {
                if self.rule_version >= 37 && self.units[t].dead() {
                    return;
                }
                let from = self.units[t].pos;
                let to = self.push_square(t, origin, &[]);
                self.push_to(t, to);
                if self.rule_version >= 17 {
                    self.emit_web(crate::web_events::WebEv::ThunderwavePush { target: t, from, to });
                }
            }
            &Item::Breath { t, dt, dice } => {
                let obj = self.new_obj(SpellId::DragonsBreath, ObjKind::Breath { target: t, dt, dice }, u, Vec::new(), true);
                self.register_effect(t, EffKey::DragonsBreath, obj, Some(60));
                self.add_casted(u, t, obj, Some(60));
                self.concentration_on(u, obj);
                let sp = self.units[u].pos;
                let tp = self.units[t].pos;
                self.emit_web(crate::web_events::WebEv::DragonsBreathBuff { caster: u, target: t, src_pos: sp, tgt_pos: tp });
            }
            Item::Blur => {
                let obj = self.new_obj(SpellId::Blur, ObjKind::Blur, u, Vec::new(), true);
                self.register_effect(u, EffKey::AttackedAdvantageModifier, obj, Some(60));
                self.add_casted(u, u, obj, Some(60));
                self.concentration_on(u, obj);
            }
            _ => {}
        }
    }

    // ------------------------------------------------------------------
    // Features: Innate Sorcery, the exhale
    // ------------------------------------------------------------------

    /// Canonical root index of `rolls[i]` (following `half_of` `source` links).
    pub(crate) fn canonical_roll(rolls: &[RollObj], mut i: usize) -> usize {
        while let Some(s) = rolls[i].source {
            i = s;
        }
        i
    }

    /// Evaluate Cutting Words once against a canonical damage roll (`rolls[orig]`)
    /// before halving, propagating any penalty to `orig` and every halved copy.
    pub(crate) fn apply_roll_cutting_words(
        &mut self,
        u: usize,
        orig: usize,
        targets: &[(usize, bool)],
        rolls: &mut [RollObj],
    ) {
        if self.rule_version < 37 || rolls[orig].sides <= 0 || rolls[orig].rolls.is_empty() {
            return;
        }
        let raw = rolls[orig].amount();
        if raw <= 0 {
            return;
        }
        if let Some((_bard, cw_roll, _new_raw)) = self.try_cutting_words_damage_roll(u, raw, targets) {
            for i in 0..rolls.len() {
                if Self::canonical_roll(rolls, i) == orig {
                    rolls[i].penalty += cw_roll;
                }
            }
        }
    }

    pub(crate) fn do_exhale_at(&mut self, u: usize, aim: Pos) {
        let Some(obj) = self.active_breath(u) else { return };
        let ObjKind::Breath { dt, dice, .. } = self.objs[obj as usize].kind else { return };
        let dc = self.spell_dc_for(self.objs[obj as usize].source, SpellId::DragonsBreath);
        let origin = self.units[u].pos;
        let squares = self.squares_in_cone(origin, aim, 3, true);
        let creatures = self.creatures_in_squares(&squares, Some(u));
        let mut rolls = Vec::new();
        let roll = self.new_roll(u, "spells.dragons_breath", dice, 6, 0, &mut rolls);
        let mut hits = Vec::new();
        for t in creatures {
            let (passed, rolled, rfmt) = self.save_check_fmt(self.units[u].pos, t, Ability::Dex, dc, false);
            let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(Ability::Dex, rfmt.as_deref(), dc));
            let dmg = if passed { Fight::half_of(&mut rolls, roll) } else { roll };
            hits.push((t, dmg, SaveOutcome::from_check(passed, rolled), save_info));
        }
        // commit: the action, Cutting Words once on the shared roll, then each damage item
        self.units[u].action = (self.units[u].action - 1).max(0);
        let cw_targets: Vec<(usize, bool)> = hits.iter().map(|&(t, dmg, _, _)| (t, rolls[dmg].halved)).collect();
        self.apply_roll_cutting_words(u, roll, &cw_targets, &mut rolls);
        for (t, dmg, save, save_info) in hits {
            let r = &rolls[dmg];
            let amount = r.amount();
            let dmg_fmt = self.web_events.is_some().then(|| {
                crate::web_events::fmt_dice_roll(r.sides, &r.rolls, r.modifier - r.penalty, r.halved, amount)
            });
            let mut hs = crate::engine::HitState::default();
            self.spell_damage_with_web(u, t, amount, false, false, dt, false, true, Some(save), save_info, "dragons_breath", "dragons_breath", None, dmg_fmt, &mut hs);
        }
    }

    pub(crate) fn do_sorcerer_feature(&mut self, u: usize, act: &Act) {
        match act {
            Act::CreateSpellSlot { level } => {
                let unit = &mut self.units[u];
                unit.sorcery_points -= Self::slot_creation_cost(*level);
                unit.slots[*level] += 1;
                unit.bonus -= 1;
            }
            Act::ConvertSpellSlot { level } => {
                let unit = &mut self.units[u];
                unit.slots[*level] -= 1;
                let max_points = unit.t.caster.as_ref().unwrap().sorcery_points;
                unit.sorcery_points = (unit.sorcery_points + *level as i32).min(max_points);
            }
            Act::InnateSorcery => {
                let unit = &mut self.units[u];
                unit.innate_sorcery = (unit.innate_sorcery - 1).max(0);
                unit.innate_until = Some(self.round * 6 + 60);
                unit.bonus = (unit.bonus - 1).max(0);
            }
            Act::DragonsBreathExhale => {
                let Some(obj) = self.active_breath(u) else { return };
                let ObjKind::Breath { dt, dice, .. } = self.objs[obj as usize].kind else { return };
                let dc = self.spell_dc_for(self.objs[obj as usize].source, SpellId::DragonsBreath);
                let (_, aim) = self.best_cone(u, dt, dice, dc);
                let Some(aim) = aim else { return };
                self.do_exhale_at(u, aim);
            }
            _ => {}
        }
    }

    // ------------------------------------------------------------------
    // Shield (reaction)
    // ------------------------------------------------------------------

    /// `ShieldSpell.after_attack_roll` for a target that knows Shield:
    /// (the +5 blocks this attack, slot level) when it casts.
    pub fn shield_reaction(&mut self, t: usize, total: i32, ac: i32, nat20: bool, nat1: bool) -> Option<(bool, i32)> {
        self.shield_reaction_ex(t, total, ac, nat20, nat1, true)
    }

    /// Rule 33 / Web v36 interactive-capable Shield check.
    /// - Human `Ask`: triggers on ANY hit (`nat20 || (!nat1 && total >= ac)`) or
    ///   Magic Missile targeting, offering every available slot level + explicit Decline.
    /// - Native AI / `Always` / `rule_version <= 32`: 100% byte-identical near-miss filter
    ///   (plus auto-Shield on Magic Missile at `rule_version >= 33` when `Always`).
    pub fn check_shield_reaction(
        &mut self,
        attacker: usize,
        t: usize,
        total: i32,
        ac: i32,
        nat20: bool,
        nat1: bool,
        is_magic_missile: bool,
        record_dec: bool,
    ) -> crate::reactions::ShieldOutcome {
        let outcome = self.decide_shield_reaction(attacker, t, total, ac, nat20, nat1, is_magic_missile, record_dec);
        if self.rule_version >= 37 && matches!(outcome, crate::reactions::ShieldOutcome::Cast { .. }) {
            // Casting Shield is casting a spell: it ends Invisibility (SRD 5.2.1 p. 143).
            self.resolve_trigger(t, HookEv::SpellCast);
        }
        outcome
    }

    #[allow(clippy::too_many_arguments)]
    fn decide_shield_reaction(
        &mut self,
        attacker: usize,
        t: usize,
        total: i32,
        ac: i32,
        nat20: bool,
        nat1: bool,
        is_magic_missile: bool,
        record_dec: bool,
    ) -> crate::reactions::ShieldOutcome {
        use crate::reactions::{DecisionClass, PendingDecision, PendingWindowKind, ReactionOption, ReactionPref, ShieldOutcome};
        let knows = self.units[t].t.caster.as_ref().map_or(false, |c| c.reaction_spells.contains(&SpellId::Shield));
        if !knows {
            return ShieldOutcome::None;
        }
        let able = self.units[t].has_reaction()
            && self.units[t].conscious()
            && !self.units[t].incapacitated()
            && !self.has_spell_effect(t, EffKey::AcBonus, SpellId::Shield)
            && (self.rule_version < 17 || !self.spent_slot_this_turn(t))
            && !self.r37_in_silence(t)
            && self.next_slot(t, 1).is_some();

        if self.rule_version >= 37 {
            let pref = self.effective_reaction_pref(t);
            if pref == ReactionPref::Never {
                return ShieldOutcome::None;
            }
            let hit_trigger = is_magic_missile || nat20 || (!nat1 && total >= ac);
            if !hit_trigger || !able {
                return ShieldOutcome::None;
            }
            let blocks = is_magic_missile || (!nat20 && total < ac + 5);
            if let Some(rep) = self.take_replayed_reply(t, "shield") {
                if rep == "decline" {
                    return ShieldOutcome::None;
                }
                let lv = rep.strip_prefix("shield_l")
                    .and_then(|s| s.parse::<i32>().ok())
                    .filter(|&l| (l as usize) < self.units[t].slots.len() && self.units[t].slots[l as usize] > 0)
                    .or_else(|| self.next_slot(t, 1));
                let Some(at_level) = lv else { return ShieldOutcome::None; };
                let unit = &mut self.units[t];
                unit.reaction = (unit.reaction - 1).max(0);
                unit.slots[at_level as usize] -= 1;
                if self.rule_version >= 17 {
                    unit.last_slot_turn = Some((self.round, self.turn_idx));
                }
                return ShieldOutcome::Cast { blocks, at_level };
            }
            if self.is_interactive_reactor(t) && pref == ReactionPref::Ask {
                let slot_levels: Vec<usize> = (1..self.units[t].slots.len())
                    .filter(|&l| self.units[t].slots[l] > 0)
                    .collect();
                if slot_levels.is_empty() {
                    return ShieldOutcome::None;
                }
                let aname = self.units[attacker].prompt_name().to_string();
                let options: Vec<ReactionOption> = slot_levels.iter().map(|&lv| ReactionOption {
                    id: format!("shield_l{lv}"),
                    label: format!("Cast Shield (Level {lv} slot)"),
                    detail: if is_magic_missile {
                        "Negate all Magic Missile darts and gain +5 AC until next turn".into()
                    } else if blocks {
                        format!("+5 AC ({ac} -> {}) — blocks this hit ({total})", ac + 5)
                    } else {
                        format!("+5 AC ({ac} -> {}) until next turn (this hit still lands)", ac + 5)
                    },
                    blocks_attack: Some(blocks),
                    kind: "shield".into(),
                }).collect();
                let prompt = if is_magic_missile {
                    format!("{aname} targets you with Magic Missile. Cast Shield to negate it and gain +5 AC?")
                } else if nat20 {
                    format!("{aname} scored a Critical Hit (nat 20). Cast Shield for +5 AC against later attacks until your next turn?")
                } else if blocks {
                    format!("{aname} rolled {total} vs AC {ac}. Cast Shield (+5 AC to {}) to block this hit?", ac + 5)
                } else {
                    format!("{aname} rolled {total} vs AC {ac} (still hits even with +5 AC). Cast Shield anyway for +5 AC until your next turn?")
                };
                let dec = PendingDecision {
                    window_id: 0,
                    window_key: "shield".into(),
                    class: DecisionClass::GenuineReaction,
                    actor: t,
                    active_turn_idx: self.turn_idx,
                    title: "Shield Reaction".into(),
                    prompt,
                    trigger_unit: Some(attacker),
                    options,
                    decline_label: "Decline".into(),
                    can_decline: true,
                    kind: PendingWindowKind::Shield {
                        attacker,
                        defender: t,
                        attack_total: total,
                        effective_ac: ac,
                        is_crit: nat20,
                        is_magic_missile,
                        blocks_attack: blocks,
                        slot_levels,
                    },
                };
                self.open_pending_decision(dec);
                return ShieldOutcome::Pending;
            }
            if is_magic_missile {
                let Some(at_level) = self.next_slot(t, 1) else { return ShieldOutcome::None; };
                let unit = &mut self.units[t];
                unit.reaction = (unit.reaction - 1).max(0);
                unit.slots[at_level as usize] -= 1;
                unit.last_slot_turn = Some((self.round, self.turn_idx));
                return ShieldOutcome::Cast { blocks: true, at_level };
            }
        }
        if is_magic_missile {
            return ShieldOutcome::None;
        }
        match self.shield_reaction_ex(t, total, ac, nat20, nat1, record_dec) {
            Some((blocks, at_level)) => ShieldOutcome::Cast { blocks, at_level },
            None => ShieldOutcome::None,
        }
    }

    pub fn shield_reaction_ex(
        &mut self,
        t: usize,
        total: i32,
        ac: i32,
        nat20: bool,
        nat1: bool,
        record_dec: bool,
    ) -> Option<(bool, i32)> {
        // Shield is prepared but not a turn option (not in `spells`)
        let knows = self.units[t].t.caster.as_ref().map_or(false, |c| c.reaction_spells.contains(&SpellId::Shield));
        if !knows {
            return None;
        }
        if self.rule_version >= 37 {
            let pref = self.effective_reaction_pref(t);
            if pref == crate::reactions::ReactionPref::Never {
                return None;
            }
            if let Some(rep) = self.take_replayed_reply(t, "shield") {
                if rep == "decline" {
                    return None;
                }
            }
        }
        if !(ac <= total && total < ac + 5) {
            return None;
        }
        let able = self.units[t].has_reaction()
            && self.units[t].conscious()
            && !self.has_spell_effect(t, EffKey::AcBonus, SpellId::Shield)
            && (self.rule_version < 17 || !self.spent_slot_this_turn(t))
            && !self.r37_in_silence(t)
            && self.next_slot(t, 1).is_some();
        // not offered on a natural 20 (still hits) or a natural 1 (N20-011)
        if nat20 || nat1 {
            if able {
                self.notes.shield_nat += 1;
            }
            return None;
        }
        if !able {
            return None;
        }
        let at_level = self.next_slot(t, 1)?;
        if record_dec {
            let act = Act::Spell(Box::new(Cast {
                spell: SpellId::Shield,
                at_level,
                free: false,
                targets: vec![t],
                multi: false,
                point: None,
                mm: None, heightened_target: None,
                dt: None, cmd: None, hex_ability: None
            }));
            let chosen = self.select_reaction(t, vec![act]);
            chosen.as_ref()?;
        }
        let unit = &mut self.units[t];
        unit.reaction = (unit.reaction - 1).max(0);
        unit.slots[at_level as usize] -= 1;
        if self.rule_version >= 17 {
            unit.last_slot_turn = Some((self.round, self.turn_idx));
        }
        Some((!nat20 && total < ac + 5, at_level))
    }

    /// `ShieldSpell.apply` (at the attack's commit).
    pub(crate) fn apply_shield(&mut self, t: usize) {
        let obj = self.new_obj(SpellId::Shield, ObjKind::Spell, t, vec![t], false);
        self.add_casted(t, t, obj, None);
        self.register_effect(t, EffKey::AcBonus, obj, Some(8 * 60 * 60));
        self.register_hook(t, HookEv::StartOfTurn, HookKind::ShieldStart, obj, None);
    }
}

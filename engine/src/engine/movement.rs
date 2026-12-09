use crate::map::{distance, Pos};

use super::actions::Act;
use super::state::{Fight, St, Unit, UnitCells};

impl Fight {
    // ------------------------------------------------------------------
    // Movement
    // ------------------------------------------------------------------

    #[inline]
    pub(crate) fn step_cost(&self, u: usize, to: Pos) -> i32 {
        let difficult = if self.incorporeal(u) {
            self.grid.is_wall(to.0, to.1) || self.token_at(to).is_some_and(|o| o != u)
        } else {
            self.difficult(u, to) && !self.units[u].t.fly
        };
        let base = 1 + self.units[u].prone() as i32 + i32::from(difficult) + i32::from(self.drag_penalty(u));
        if !self.any_large {
            base
        } else {
            base + self.step_cost_squeeze_multisquare(u, to)
        }
    }

    #[cold]
    #[inline(never)]
    pub(super) fn step_cost_squeeze_multisquare(&self, u: usize, to: Pos) -> i32 {
        if self.rule_version >= 37 && self.units[u].t.token_size > 1 {
            i32::from(self.requires_squeeze(u, to))
        } else {
            0
        }
    }

    /// `compute_actual_moves(entity, path, map, battle, budget)` for paths of
    /// 1x1 creatures without jumps; returns (moves, remaining budget).
    pub fn compute_actual_moves(&self, u: usize, path: &[Pos], budget: i32) -> (Vec<Pos>, i32) {
        self.move_prefix(u, path, budget, false)
    }

    pub(super) fn move_prefix(&self, u: usize, path: &[Pos], budget: i32, in_transit: bool) -> (Vec<Pos>, i32) {
        let mut moves: Vec<Pos> = Vec::with_capacity(path.len());
        let mut budget = budget;
        let frightened = !self.units[u].frightened_by.is_empty() || !self.units[u].source_fear.is_empty();
        for (i, &m) in path.iter().enumerate() {
            if i == 0 {
                moves.push(m);
                continue;
            }
            // Frightened: no willing step closer to a source (`fear.step_toward_fear`, N20-042)
            if frightened && self.step_toward_fear(u, path[i - 1], m) {
                break;
            }
            if !self.passable(u, m) || (self.rule_version >= 17 && !self.step_clears_corner(u, path[i - 1], m)) {
                break;
            }
            let cost = self.step_cost(u, m);
            if self.rule_version >= 17 && budget < cost { break; }
            budget -= cost;
            if budget < 0 { break; }
            moves.push(m);
        }
        while let Some(&last) = moves.last() {
            if in_transit || self.placeable(u, last) {
                break;
            }
            moves.pop();
            if self.rule_version >= 17 { budget += self.step_cost(u, last); }
        }
        (moves, budget)
    }

    pub(crate) fn champion_move_fits(&self, src: usize, path: &[Pos]) -> bool {
        let budget = self.units[src].champion_movement / 5;
        budget > 0 && path.first() == Some(&self.units[src].pos)
            && path.windows(2).all(|step| distance(step[0], step[1]) == 1)
            && self.compute_actual_moves(src, path, budget).0.len() == path.len()
    }

    pub(crate) fn tactical_shift_move_fits(&self, src: usize, path: &[Pos]) -> bool {
        if self.rule_version < 37 || self.units[src].incapacitated() || self.units[src].is_grappled() {
            return false;
        }
        let budget = self.units[src].tactical_shift_movement / 5;
        budget > 0 && path.first() == Some(&self.units[src].pos)
            && path.windows(2).all(|step| distance(step[0], step[1]) == 1)
            && self.compute_actual_moves(src, path, budget).0.len() == path.len()
    }

    pub(crate) fn offer_champion_movement(&mut self, src: usize) {
        if !self.champion_moves_enabled || !self.units[src].t.remarkable_athlete || self.units[src].incapacitated() {
            return;
        }
        let budget = self.speed_of(src) / 2;
        self.units[src].champion_movement = budget;
        if src != self.current() && self.interactive_champion != Some(src) {
            let path = std::mem::take(&mut self.units[src].champion_reaction_path);
            if path.first() == Some(&self.units[src].pos) && self.champion_move_fits(src, &path) {
                let moves = self.prepare_move(src, &path);
                self.commit_move_segment(src, moves);
            }
            self.units[src].champion_movement = 0;
        }
    }

    /// True when `u` is currently taking its turn (or is the controlled steed of the active unit).
    #[inline]
    pub(crate) fn is_active_turn_mover(&self, u: usize) -> bool {
        if !self.started || self.order.is_empty() {
            return false;
        }
        let cur = self.current();
        cur == u || self.units[u].steed.is_some_and(|s| s.owner == cur && self.units[cur].riding == Some(u))
    }

    /// SRD 5.2.1 p. 189: when an active mover's Speed changes mid-turn (e.g.
    /// Stunning Strike saved on an OA, Slow mastery, Ray of Frost, Longstrider,
    /// Restrained), update its remaining turn movement budget by the Speed delta
    /// (or zero it when Speed drops to 0).
    pub(crate) fn adjust_movement_for_speed_change(&mut self, u: usize, old_speed: i32) {
        if self.rule_version < 37 || !self.is_active_turn_mover(u) {
            return;
        }
        let new_speed = self.speed_of(u);
        if new_speed == old_speed {
            return;
        }
        if new_speed <= 0 {
            self.units[u].movement = 0;
        } else {
            self.units[u].movement = (self.units[u].movement + new_speed - old_speed).max(0);
        }
    }

    /// Re-clamp the remaining tail `moves[cursor..]` against `mover`'s live
    /// movement budget after an interrupting OA or Ready reaction. Returns
    /// `true` if `mover` has no movement left to continue past `moves[cursor]`.
    pub(crate) fn reclamp_move_tail(&self, mover: usize, moves: &mut Vec<Pos>, cursor: usize) -> bool {
        if self.rule_version < 37 || cursor >= moves.len() {
            return false;
        }
        if self.speed_of(mover) <= 0 {
            moves.truncate(cursor + 1);
            return true;
        }
        // A Readied move uses the mover's Speed, not what is left of its turn's movement.
        if !self.is_active_turn_mover(mover) {
            return false;
        }
        let tail = self.prepare_move(mover, &moves[cursor..]);
        if tail.len() <= 1 {
            moves.truncate(cursor + 1);
            return true;
        }
        if tail.len() < moves.len() - cursor {
            moves.truncate(cursor);
            moves.extend(tail);
        }
        false
    }

    pub(crate) fn prepare_move(&self, src: usize, path: &[Pos]) -> Vec<Pos> {
        if self.rule_version >= 37 && self.speed_of(src) <= 0 {
            return path.first().copied().into_iter().collect();
        }
        let budget = self.units[src].available_movement().div_euclid(5);
        let (mut moves, _) = self.compute_actual_moves(src, path, budget);
        while let Some(&last) = moves.last() {
            if self.placeable(src, last) {
                break;
            }
            moves.pop();
        }
        moves
    }

    /// `MoveAction.drag_square_free(map, target, grappler, pos, grappler_stay_squares)` (upstream 8f46774a + 1a7eeb03).
    #[cold]
    #[inline(never)]
    pub(super) fn drag_square_free(&self, target: usize, grappler: usize, pos: Pos, grappler_stay: UnitCells) -> bool {
        for c in self.unit_cells_at(target, pos) {
            if !self.grid.in_bounds(c.0, c.1) { continue; }
            if self.grid.is_chasm(c.0, c.1) {
                return false;
            }
            if grappler_stay.into_iter().any(|s| s == c) {
                return false;
            }
            if let Some(o) = self.token_at(c) {
                if o != target && o != grappler {
                    return false;
                }
            }
        }
        true
    }

    /// Rule >= 21 (upstream 8f46774a + 1a7eeb03): compute clamped drag destinations
    /// against pre-move board occupancy & pre-move grappler footprint at `dest`, matching
    /// `MoveAction.resolve` before `MoveAction.apply` executes `move_to`.
    #[cold]
    #[inline(never)]
    pub(super) fn commit_move_r21_grappling(
        &mut self,
        src: usize,
        mut seg: Vec<Pos>,
        cost: i32,
        dest: Pos,
        champion_move: bool,
        ts_move: bool,
    ) {
        let grappler_stay = self.unit_cells_at(src, dest);
        let mut drag_r21: Vec<(usize, Vec<Pos>)> = Vec::with_capacity(self.units[src].grappling.len());
        for (i, &t) in self.units[src].grappling.iter().enumerate() {
            let start_pos = self.units[t].pos;
            let lag = i + 1;
            let mut trail_t: Vec<Pos> = Vec::with_capacity(seg.len() + 1);
            trail_t.push(start_pos);
            if seg.len() > lag {
                trail_t.extend_from_slice(&seg[..seg.len() - lag]);
            }
            while trail_t.len() > 1
                && !self.drag_square_free(t, src, *trail_t.last().unwrap(), grappler_stay)
            {
                trail_t.pop();
            }
            drag_r21.push((t, trail_t));
        }
        let fell = self.r37_walk(src, &mut seg);
        if fell {
            // The grappler dropped on the way: its grapples end and nobody is dragged.
            drag_r21.clear();
        }
        if champion_move {
            self.units[src].champion_movement -= cost * 5;
        } else if ts_move {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = (self.units[src].tactical_shift_movement - cost * 5).max(0);
        } else {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = 0;
            self.units[src].movement -= cost * 5;
        }
        if self.rule_version >= 37 && cost > 0 {
            self.units[src].movement_used_ft += cost * 5;
        }
        let trail = &mut self.units[src].trail;
        for &p in &seg {
            if trail.last() != Some(&p) {
                trail.push(p);
            }
        }
        if fell {
            self.units[src].movement = 0;
        }
        for (t, trail) in drag_r21 {
            let from = self.units[t].pos;
            self.move_to(t, *trail.last().unwrap());
            if self.units[t].pos != from {
                self.r37_forced_steps(t, &trail);
            }
        }
        self.emit_web(crate::web_events::WebEv::MoveExecuted { u: src, path: seg });
    }

    pub(crate) fn commit_move_segment(&mut self, src: usize, moves: Vec<Pos>) {
        self.commit_move_prefix(src, moves, false);
    }

    pub(crate) fn commit_move_prefix(&mut self, src: usize, moves: Vec<Pos>, in_transit: bool) {
        if self.units[src].unconscious() || (self.rule_version >= 17 && self.units[src].dead()) {
            self.units[src].movement = 0;
            return;
        }
        if moves.is_empty() {
            return;
        }
        let budget = self.units[src].available_movement().div_euclid(5);
        let (mut seg, rest) = self.move_prefix(src, &moves, budget, in_transit);
        let mut cost = budget - rest;
        while let Some(&last) = seg.last() {
            if in_transit || self.placeable(src, last) {
                break;
            }
            seg.pop();
            cost = (cost - 1).max(0);
        }
        let Some(&dest) = seg.last() else { return };
        let champion_move = self.champion_move_fits(src, &seg);
        let ts_move = !champion_move && self.tactical_shift_move_fits(src, &seg);
        if self.rule_version >= 37 && self.units[src].is_grappling() {
            self.commit_move_r21_grappling(src, seg, cost, dest, champion_move, ts_move);
            return;
        }
        let mut fell = false;
        if self.rule_version >= 37 {
            fell = self.r37_walk(src, &mut seg);
        } else if self.rule_version >= 17 && self.units.iter().any(Unit::hidden) {
            for &step in seg.iter().skip(1) { self.move_to(src, step); }
        } else {
            self.move_to(src, dest);
        }
        if champion_move {
            self.units[src].champion_movement -= cost * 5;
        } else if ts_move {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = (self.units[src].tactical_shift_movement - cost * 5).max(0);
        } else {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = 0;
            self.units[src].movement -= cost * 5;
        }
        if self.rule_version >= 37 && cost > 0 {
            self.units[src].movement_used_ft += cost * 5;
        }
        if fell {
            self.units[src].movement = 0;
        }
        // the path starts on the mover's square
        let trail = &mut self.units[src].trail;
        for &p in &seg {
            if trail.last() != Some(&p) {
                trail.push(p);
            }
        }
        if self.units[src].is_grappling() && (!self.any_large || self.units[src].t.token_size == 1) {
            // Rules 17-20: lagged drag without drag_square_free; rule 20 skips Large grappler/target.
            let dragged = self.units[src].grappling.clone();
            let mut drag_idx = 0usize;
            for t in dragged {
                if self.any_large && self.units[t].t.token_size > 1 {
                    continue;
                }
                let lag = drag_idx + 1;
                drag_idx += 1;
                if seg.len() > lag {
                    self.move_to(t, seg[seg.len() - 1 - lag]);
                }
            }
        }
        self.emit_web(crate::web_events::WebEv::MoveExecuted { u: src, path: seg });
    }

    /// `MoveAction.resolve` + `apply`.
    pub(super) fn do_move(&mut self, src: usize, path: &[Pos]) {
        if self.units[src].riding.is_some() {
            return;
        }
        let mut moves = self.prepare_move(src, path);
        let champion_fits = self.champion_move_fits(src, path);
        let ts_fits = !champion_fits && self.tactical_shift_move_fits(src, path);
        if !champion_fits && !ts_fits {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = 0;
            moves = self.check_opportunity_attacks(src, moves);
        }
        if self.rule_version >= 37 && self.pending_decision.is_some() {
            return;
        }
        let start_pos = self.units[src].pos;
        self.commit_move_segment(src, moves);
        if self.rule_version >= 37 && self.units[src].pos != start_pos {
            self.dispatch_ready_triggers("movement", src, Some(path));
            if self.pending_decision.is_none() {
                self.dispatch_ready_triggers("becomes_visible", src, Some(path));
            }
        }
    }

    /// `Map.move_to`.
    #[inline]
    pub(crate) fn move_to(&mut self, u: usize, dest: Pos) {
        let from = self.units[u].pos;
        if !self.any_large {
            let fi = self.grid.index(from.0, from.1);
            let di = self.grid.index(dest.0, dest.1);
            if self.rule_version >= 17 && self.occ[fi] == Some(u as u8) {
                // An interrupted legal crossing can temporarily share a creature's square.
                self.occ[fi] = self.units.iter().enumerate().find(|(i, unit)| *i != u && unit.pos == from && (self.rule_version < 17 || !unit.dead())).map(|(i, _)| i as u8);
            } else if self.rule_version < 17 { self.occ[fi] = None; }
            if self.rule_version < 17 || !self.units[u].dead() { self.occ[di] = Some(u as u8); }
            self.units[u].pos = dest;
            if dest != from { self.reveal_exposed_hiders(); }
            return;
        }
        self.move_to_multisquare(u, dest);
        if let Some(steed) = self.units[u].steed {
            if self.units[steed.owner].riding == Some(u) {
                self.units[steed.owner].pos = dest;
            }
        }
    }

    #[cold]
    #[inline(never)]
    pub(super) fn move_to_multisquare(&mut self, u: usize, dest: Pos) {
        let from = self.units[u].pos;
        let base_sz = self.units[u].t.token_size;
        if base_sz == 1 {
            let fi = self.grid.index(from.0, from.1);
            let di = self.grid.index(dest.0, dest.1);
            if self.rule_version >= 17 && self.occ[fi] == Some(u as u8) {
                self.occ[fi] = self.units.iter().enumerate().find(|(i, unit)| *i != u && self.unit_occupies(*i, from) && (self.rule_version < 17 || !unit.dead())).map(|(i, _)| i as u8);
            } else if self.rule_version < 17 { self.occ[fi] = None; }
            if self.rule_version < 17 || !self.units[u].dead() { self.occ[di] = Some(u as u8); }
            self.units[u].pos = dest;
            if dest != from { self.reveal_exposed_hiders(); }
            return;
        }
        let dst_sz = if self.rule_version >= 37 {
            if self.requires_squeeze(u, dest) {
                self.units[u].add_status(St::Squeezed);
                base_sz - 1
            } else {
                self.units[u].remove_status(St::Squeezed);
                base_sz
            }
        } else {
            base_sz
        };
        for c in UnitCells::new(from, base_sz) {
            if !self.grid.in_bounds(c.0, c.1) { continue; }
            let ci = self.grid.index(c.0, c.1);
            if self.rule_version >= 17 && self.occ[ci] == Some(u as u8) {
                self.occ[ci] = self.units.iter().enumerate()
                    .find(|(i, unit)| *i != u && unit.riding.is_none() && self.unit_occupies(*i, c)
                        && (self.rule_version < 17 || !unit.dead()))
                    .map(|(i, _)| i as u8);
            } else if self.rule_version < 17 {
                self.occ[ci] = None;
            }
        }
        self.units[u].pos = dest;
        if self.rule_version < 17 || !self.units[u].dead() {
            for c in UnitCells::new(dest, dst_sz) {
                if self.grid.in_bounds(c.0, c.1) {
                    let ci = self.grid.index(c.0, c.1);
                    self.occ[ci] = Some(u as u8);
                }
            }
        }
        if dest != from { self.reveal_exposed_hiders(); }
    }

    /// Forced movement traverses each square but does not provoke opportunity attacks.
    pub(crate) fn push_to(&mut self, u: usize, dest: Pos) {
        if self.rule_version >= 37 {
            self.push_along(u, dest);
            return;
        }
        if self.rule_version >= 17 && self.units.iter().any(Unit::hidden) {
            let mut pos = self.units[u].pos;
            while pos != dest {
                pos.0 += (dest.0 - pos.0).signum();
                pos.1 += (dest.1 - pos.1).signum();
                self.move_to(u, pos);
            }
        } else {
            self.move_to(u, dest);
        }
    }

    /// `Map.forced_move_to`: mounted creatures first, then square by square
    /// (Spike Growth hurts in each one, SRD 5.2.1 p. 164), then the grapples
    /// the push pulled apart.
    fn push_along(&mut self, u: usize, dest: Pos) {
        let mut pos = self.units[u].pos;
        if dest == pos { return; }
        let step = |p: Pos| (p.0 + (dest.0 - p.0).signum(), p.1 + (dest.1 - p.1).signum());
        let mut swept = Vec::new();
        let mut at = pos;
        while at != dest {
            at = step(at);
            swept.extend(UnitCells::new(at, self.units[u].t.token_size));
        }
        self.r34_before_forced_move(u, &swept);
        while pos != dest && !self.units[u].dead() {
            let next = step(pos);
            self.move_to(u, next);
            self.r37_on_movement_step(u, pos, next);
            pos = next;
        }
        self.move_cache = Default::default();
        self.prune_grapples_around(u);
    }

    /// `opportunity_attack_list` + `retrieve_opportunity_attacks`:
    /// (reactor, index in path where the mover left its reach).
    pub fn opportunity_attacks(&self, mover: usize, path: &[Pos]) -> Vec<(usize, usize)> {
        if self.units[mover].t.flyby && self.units[mover].t.fly {
            return Vec::new();
        }
        let mut entered = vec![false; self.units.len()];
        let mut left = Vec::new();
        for (index, &p) in path.iter().enumerate() {
            for e in 0..self.units.len() {
                if self.units[e].dead() || !self.opposing(e, mover) || (self.rule_version >= 37 && self.cant_opportunity_attack(e)) {
                    continue;
                }
                if self.rule_version >= 17 && self.units[mover].grappling.contains(&e) {
                    continue;
                }
                if self.rule_version >= 37 && self.is_charmed_by(e, mover) {
                    continue;
                }
                if !self.units[e].has_reaction() {
                    continue;
                }
                let Some(reach) = self.units[e].t.melee_ft else { continue };
                if self.within_reach_at(mover, p, e, reach) {
                    entered[e] = true;
                } else if entered[e] {
                    let prov_vis = if self.rule_version >= 37 && index > 0 {
                        // The reactor must see the mover where it leaves its reach (SRD 5.2.1 p. 185).
                        let prev = path[index - 1];
                        if prev == self.units[mover].pos {
                            self.can_see(e, mover)
                        } else if self.grid.light_level(prev) < 2 || self.units[e].has(St::Blinded) {
                            self.clone().can_see_at(e, mover, prev)
                        } else {
                            // From rule 38 the sight test itself (`sees_lit_square`: partial walls
                            // from rule 37, every square of a big observer), as Natural20's
                            // `map.can_see(enemy, mover, entity_2_pos=prev)`. Rule 37 kept the
                            // canonical ray, which misses a reach weapon's attack past a wall corner.
                            let sight = if self.rule_version >= 38 {
                                self.sees_lit_square(e, prev)
                            } else {
                                self.grid.los(self.units[e].pos, prev)
                            };
                            sight
                                && !self.units[mover].hidden()
                                && (!self.units[mover].invisible() || self.can_see(e, mover))
                        }
                    } else {
                        true
                    };
                    if prov_vis {
                        left.push((e, index));
                    }
                    // one opportunity per departure (N20-023)
                    entered[e] = false;
                }
            }
        }
        let disengaged = self.units[mover].disengage;
        left.into_iter().filter(|&(e, _)| self.units[e].has_reaction() && !disengaged).collect()
    }

    /// Execute a single opportunity attack (shared between `Fight::check_opportunity_attacks` and `WebArena::execute_move_with_oas`).
    pub(crate) fn execute_oa_attack(&mut self, reactor: usize, atk: usize, target: usize) {
        self.execute_oa_attack_ex(reactor, atk, target, false);
    }

    pub(crate) fn execute_oa_attack_ex(&mut self, reactor: usize, atk: usize, target: usize, radiant: bool) {
        // the opportunity attack's commit closes the reactor's Cleave window
        self.lapse_cleave(reactor);
        let sacred = if radiant && self.rule_version >= 37 {
            self.r34_default_weapon_handle(reactor, atk)
                .filter(|&w| self.r34_sacred_weapon_active(reactor, w))
                .map(|weapon| crate::rule34::SacredAttack { weapon, activate: false, radiant: true })
        } else {
            None
        };
        if let Some(choice) = sacred {
            self.do_attack_inner(reactor, atk, target, true, false, None, None, None, Some(choice), None);
        } else {
            self.do_attack(reactor, atk, target, true);
        }
        self.note_noise(reactor);
        // the opportunity attack's own `Battle.commit`
        if self.pending_decision.is_none() {
            if self.rule_version >= 37 { self.check_incapacitated_concentration_breaks(); }
            self.flush_pending_concentration();
        }
        if self.rule_version >= 37 { self.check_wild_shape_incapacitated_reverts(); }
        self.expire_timed_conditions();
    }

    /// If `mover` stopped mid-path (e.g. an OA broke Turn Undead, grappled, or knocked prone)
    /// while transiently passing through another living creature's space (SRD 5.2.1 p. 14:
    /// "You can't willingly end a move in a space occupied by another creature"), step back
    /// to the last unoccupied placeable square along `prefix`.
    pub(crate) fn settle_stopped_mover(&mut self, mover: usize, prefix: &[Pos]) {
        if self.rule_version < 37 || self.units[mover].dead() {
            return;
        }
        let cur = self.units[mover].pos;
        let stacked = self.unit_cells(mover).into_iter().any(|cell| {
            self.units.iter().enumerate().any(|(i, other)| {
                i != mover
                    && !other.dead()
                    && other.riding != Some(mover)
                    && self.units[mover].riding != Some(i)
                    && self.unit_occupies(i, cell)
            })
        });
        if stacked || !self.placeable(mover, cur) {
            for &back in prefix.iter().rev().skip(1) {
                if self.placeable(mover, back) {
                    self.move_to(mover, back);
                    return;
                }
            }
        }
    }

    /// `MoveAction.check_opportunity_attacks`.
    pub(super) fn check_opportunity_attacks(&mut self, mover: usize, mut moves: Vec<Pos>) -> Vec<Pos> {
        let oas = self.opportunity_attacks(mover, &moves);
        if self.rule_version >= 37 && self.web_human_reactions && !oas.is_empty() {
            let needs_prompt = oas.iter().any(|&(r, _)| {
                self.is_interactive_reactor(r)
                    && self.effective_reaction_pref(r) == crate::reactions::ReactionPref::Ask
            });
            if needs_prompt {
                self.resume_oa_chain(mover, moves, 0, oas, 0);
                return Vec::new();
            }
        }
        let mut cursor = 0;
        for (reactor, index) in oas {
            if index >= moves.len() {
                continue;
            }
            if self.rule_version >= 17 && index - 1 > cursor {
                self.commit_move_prefix(mover, moves[cursor..index].to_vec(), true);
                cursor = index - 1;
            }
            let was_prone = self.units[mover].prone();
            let was_turned = self.rule_version >= 37 && self.is_turned(mover);
            let original: Vec<Pos> = moves[cursor..index].to_vec();
            if let Some(act) = self.opportunity_attack_listener(reactor, mover) {
                if let Act::Attack { atk, target, .. } = act {
                    self.execute_oa_attack(reactor, atk, target);
                }
            }
            if !self.units[mover].conscious() {
                self.settle_stopped_mover(mover, &moves[..index]);
                return original;
            }
            if self.units[mover].prone() && (!was_prone || !self.creature_space_rules) {
                self.settle_stopped_mover(mover, &moves[..index]);
                return original;
            }
            if was_turned && !self.is_turned(mover) {
                self.settle_stopped_mover(mover, &moves[..index]);
                return original;
            }
            if self.rule_version >= 37 && self.units[mover].is_grappled() {
                self.settle_stopped_mover(mover, &moves[..index]);
                return original;
            }
            if self.rule_version >= 37 && self.reclamp_move_tail(mover, &mut moves, cursor) {
                self.settle_stopped_mover(mover, &moves[..index.min(moves.len())]);
                return original;
            }
        }
        moves[cursor..].to_vec()
    }

    /// Rule 33: resume an Opportunity Attack chain after an interactive reactor answers.
    pub(crate) fn resume_oa_chain(
        &mut self,
        mover: usize,
        mut moves: Vec<Pos>,
        _step_index: usize,
        remaining: Vec<(usize, usize)>,
        mut cursor: usize,
    ) {
        for (i, &(reactor, index)) in remaining.iter().enumerate() {
            if index >= moves.len() {
                continue;
            }
            if self.units[reactor].reaction <= 0 || !self.units[reactor].conscious() {
                continue;
            }
            if index > 0 && index - 1 > cursor {
                self.commit_move_prefix(mover, moves[cursor..index].to_vec(), true);
                cursor = index - 1;
            }
            let was_turned = self.rule_version >= 37 && self.is_turned(mover);
            let pref = self.effective_reaction_pref(reactor);
            if pref == crate::reactions::ReactionPref::Never {
                continue;
            }
            if let Some(rep) = self.take_replayed_reply(reactor, "oa") {
                if rep != "decline" {
                    if let Some(rest) = rep.strip_prefix("oa_atk_radiant:") {
                        if let Ok(atk) = rest.parse::<usize>() {
                            self.execute_oa_attack_ex(reactor, atk, mover, true);
                        }
                    } else if let Some(rest) = rep.strip_prefix("oa_atk:") {
                        if let Ok(atk) = rest.parse::<usize>() {
                            self.execute_oa_attack(reactor, atk, mover);
                        }
                    } else if rep == "oa_grapple" {
                        self.do_grapple(reactor, mover, true);
                    } else if rep == "oa_shove_prone" {
                        self.do_shove(reactor, mover, false, true);
                    } else if rep == "oa_shove_push" {
                        self.do_shove(reactor, mover, true, true);
                    }
                    if self.pending_decision.is_some() {
                        return;
                    }
                }
            } else if self.is_interactive_reactor(reactor) && pref == crate::reactions::ReactionPref::Ask {
                let opts = self.oa_options_for_reactor(reactor, mover);
                if !opts.is_empty() {
                    let mname = self.units[mover].t.name.clone();
                    let dec = crate::reactions::PendingDecision {
                        window_id: 0,
                        window_key: "oa".into(),
                        class: crate::reactions::DecisionClass::GenuineReaction,
                        actor: reactor,
                        active_turn_idx: self.turn_idx,
                        title: "Opportunity Attack".into(),
                        prompt: format!("{mname} leaves your reach. Take an Opportunity Attack?"),
                        trigger_unit: Some(mover),
                        options: opts,
                        decline_label: "Decline".into(),
                        can_decline: true,
                        kind: crate::reactions::PendingWindowKind::OpportunityAttack {
                            mover,
                            path: moves,
                            step_index: index,
                            remaining_reactors: remaining[i + 1..].to_vec(),
                            cursor,
                        },
                    };
                    self.open_pending_decision(dec);
                    return;
                }
            } else if let Some(act) = self.opportunity_attack_listener(reactor, mover) {
                if let Act::Attack { atk, target, .. } = act {
                    self.execute_oa_attack(reactor, atk, target);
                }
                if self.pending_decision.is_some() {
                    return;
                }
            }
            if !self.units[mover].conscious()
                || self.units[mover].prone()
                || self.units[mover].is_grappled()
                || (was_turned && !self.is_turned(mover))
                || self.reclamp_move_tail(mover, &mut moves, cursor)
            {
                self.settle_stopped_mover(mover, &moves[..index.min(moves.len())]);
                return;
            }
        }
        if cursor + 1 < moves.len() {
            self.commit_move_prefix(mover, moves[cursor..].to_vec(), false);
        }
    }

    /// Rule 33: execute a Readied Move as a Reaction (provokes OAs normally).
    pub(crate) fn do_reaction_move(&mut self, mover: usize, path: &[Pos]) {
        if path.len() < 2 {
            return;
        }
        let oas = self.opportunity_attacks(mover, path);
        if !oas.is_empty() && self.web_human_reactions {
            self.resume_oa_chain(mover, path.to_vec(), 0, oas, 0);
            return;
        }
        let rem = self.check_opportunity_attacks(mover, path.to_vec());
        if rem.len() >= 2 && self.units[mover].conscious() {
            if self.rule_version >= 37 {
                let mut walked = rem;
                self.r37_walk(mover, &mut walked);
            } else {
                self.move_to(mover, *rem.last().unwrap());
            }
        }
    }

}

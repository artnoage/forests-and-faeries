use crate::content::{Ability, Dice, Dmg, OnHit, SpellId};
use crate::dice::{expected, plus_string_modifier, prob_at_least};
use crate::effects::{EffKey, ObjKind};
use crate::engine::{Act, Fight, St, UnitCells};
use crate::env::{Env, Unscored};
use crate::map::{Pos, STATIC_PLANES};
use crate::trace::RollMode;

use super::candidates::{encode_cand, Targets};
use super::obs::*;
use super::schema::*;

// ----------------------------------------------------------------------------
// The encoder
// ----------------------------------------------------------------------------

#[inline]
pub(super) fn b(x: bool) -> f32 {
    x as u8 as f32
}

/// `count`d`sides` + `modifier`: (mean, maximum, mean of the dice alone).
pub(super) fn dice_stats(d: Dice) -> (f64, f64, f64) {
    let mean = expected(d.count, d.sides, d.modifier);
    if d.sides > 0 {
        let dice = d.count as f64 * (d.sides + 1) as f64 / 2.0;
        (mean, (d.count * d.sides + d.modifier) as f64, dice)
    } else {
        (mean, (d.count + d.modifier) as f64, 0.0)
    }
}

/// What the encoder knows about the decision: the fight, the view, the
/// actor and the per-call maps.
pub(super) struct Ctx<'a> {
    pub(super) f: &'a Fight,
    pub(super) ids: &'a EncIds,
    pub(super) view: u8,
    pub(super) actor: Option<usize>,
    pub(super) ox: i32,
    pub(super) oy: i32,
    pub(super) sc: &'a Scratch,
    /// Creatures masked from the view team (bit per token).
    pub(super) masked: u32,
    /// Write the `ember-gen-v2` features (the rows are v2-wide).
    pub(super) v2: bool,
    pub(super) version: Version,
}

impl Ctx<'_> {
    #[inline]
    pub(super) fn canvas(&self, p: Pos) -> usize {
        (p.1 + self.oy) as usize * S + (p.0 + self.ox) as usize
    }
    #[inline]
    pub(super) fn enemy(&self, u: usize) -> bool {
        self.f.units[u].team != self.view
    }
    /// Hidden from the view team: its position is not observed.
    #[inline]
    pub(super) fn masked(&self, u: usize) -> bool {
        self.masked & (1 << u) != 0
    }
    /// Steps of the actor's BFS to `p` (`None`: unreachable or off the map).
    #[inline]
    pub(super) fn steps_to(&self, p: Pos) -> Option<u16> {
        let g = &self.f.grid;
        if !g.in_bounds(p.0, p.1) {
            return None;
        }
        let s = self.sc.steps[g.index(p.0, p.1)];
        (s != INF).then_some(s)
    }
}

/// Encode the pending decision of `env` (team `None` or the deciding team),
/// or the final state of a finished game from `team`'s view, with the map
/// at canvas offset `offset` ((0, 0) for evaluation; [`random_offset`] in
/// training). Writes every value of `out` (padding included).
pub fn encode(env: &Env, team: Option<u8>, offset: (i32, i32), obj: &Objective, out: &mut ObsSlot) -> Result<Encoded, String> {
    encode_decision(env, env.decision(), team, offset, obj, out)
}

/// [`encode`] with the rows of `dec` in place of the pending decision's (the
/// destination rows of `batch::MoveMode::Dest`; `dec` must be the pending
/// decision with other rows, or `None` for a final view). A move row may
/// walk several squares (`Act::Move` with the whole path).
pub fn encode_decision(
    env: &Env,
    dec: Option<&crate::env::Decision>,
    team: Option<u8>,
    offset: (i32, i32),
    obj: &Objective,
    out: &mut ObsSlot,
) -> Result<Encoded, String> {
    if dec.is_some() != env.decision().is_some() || dec.zip(env.decision()).is_some_and(|(a, b)| a.actor != b.actor) {
        return Err("the rows must belong to the pending decision".into());
    }
    encode_rows(env, dec, team, offset, obj, out)
}

/// Encode just the critic's state, including the current actor, path costs
/// and trail. No destination menu or candidate buffers are needed.
pub fn encode_value(env: &Env, team: Option<u8>, offset: (i32, i32), obj: &Objective, out: &mut ObsSlot) -> Result<Encoded, String> {
    encode_rows(env, None, team, offset, obj, out)
}

fn encode_rows(
    env: &Env,
    rows: Option<&crate::env::Decision>,
    team: Option<u8>,
    offset: (i32, i32),
    obj: &Objective,
    out: &mut ObsSlot,
) -> Result<Encoded, String> {
    out.check()?;
    let f = &env.fight;
    let pending = env.decision();
    let view = match (pending, team) {
        (Some(d), None) => d.team,
        (Some(d), Some(t)) if t == d.team => t,
        (Some(d), Some(t)) => return Err(format!("the pending decision belongs to team {}, not team {t}", d.team)),
        (None, Some(t)) if t < 2 => t,
        (None, Some(t)) => return Err(format!("team {t}: 0 (heroes) or 1 (monsters)")),
        (None, None) => return Err("no pending decision: a final view needs a team".into()),
    };
    let n = f.units.len();
    if n > N {
        return Err(format!("{n} creatures (the observation holds {N})"));
    }
    let legal = rows.map_or(0, |d| d.legal.len());
    if legal > out.k() {
        return Err(format!("{legal} legal rows, buffers hold {}", out.k()));
    }
    let g = &f.grid;
    let (ox, oy) = offset;
    if ox < 0 || oy < 0 || ox + g.w > S as i32 || oy + g.h > S as i32 {
        return Err(format!("a {}x{} map does not fit the {S}x{S} canvas at offset ({ox}, {oy})", g.w, g.h));
    }
    let ids = EncIds::of(&f.pool);
    let actor = pending.map(|d| d.actor);
    let v2 = out.version != Version::V1;
    SCRATCH.with(|cell| {
        let mut sc = cell.borrow_mut();
        let masked = masked_from(f, view);
        let moves = rows.is_some_and(|d| d.legal.iter().any(|a| matches!(a, Act::Move(_))));
        // destination rows: the enemy distances everywhere, not only around the actor
        let far = rows.is_some_and(|d| d.legal.iter().any(|a| matches!(a, Act::Move(p) if p.len() > 2)));
        prepare(f, view, actor, moves, far, masked, out.version, &mut sc);
        if v2 {
            relation_masks(f, out.version, &mut sc);
        }
        let cx = Ctx { f, ids, view, actor, ox, oy, sc: &sc, masked, v2, version: out.version };
        encode_map(&cx, out.map);
        if v2 {
            if let Some(a) = actor {
                // the trail of this turn (start square, every step, the square now)
                let u = &f.units[a];
                if !f.any_large {
                    for &p in u.trail.iter().chain(std::iter::once(&u.pos)) {
                        if g.in_bounds(p.0, p.1) {
                            out.map[ch::TRAIL * CELLS + cx.canvas(p)] = 1;
                        }
                    }
                } else {
                    paint_multisquare_trail(&cx, a, out.map);
                }
            }
        }
        encode_creatures(&cx, out);
        encode_global(&cx, env, obj, out.global);
        if v2 {
            encode_relations(&cx, out.creature_rel);
        }
        // candidates and native arrays
        let fa = out.version.cand();
        let k = out.k();
        out.cands.fill(0.0);
        out.cand_ids.fill(-1);
        out.cand_tgt.fill(-1);
        out.cand_tgt_n.fill(0);
        out.cand_cell.fill(-1);
        out.native_raw.fill(0.0);
        out.native_dropped.fill(false);
        for m in out.cand_mask.iter_mut() {
            *m = false;
        }
        *out.actor = actor.map_or(-1, |a| a as i16);
        *out.native_choice = -1;
        if let Some(d) = rows {
            let a = d.actor;
            for (r, act) in d.legal.iter().enumerate() {
                let row = &mut out.cands[r * fa..(r + 1) * fa];
                let mut tg = Targets::default();
                let (cell, spell, attack) = encode_cand(&cx, a, act, row, &mut tg);
                out.cand_ids[r * 3] = ids.action(act);
                out.cand_ids[r * 3 + 1] = spell;
                out.cand_ids[r * 3 + 2] = attack;
                out.cand_cell[r] = cell;
                for (j, &(u, m)) in tg.list[..tg.len].iter().enumerate() {
                    out.cand_tgt[r * T + j] = u as i16;
                    out.cand_tgt_n[r * T + j] = m;
                }
                out.cand_mask[r] = true;
            }
            let scored = env.scores();
            match (&d.native_raw, &d.native_dropped, d.native_choice) {
                (Some(raw), Some(dropped), Some(choice)) => {
                    for r in 0..legal {
                        out.native_raw[r] = raw[r] as f32;
                        out.native_dropped[r] = dropped[r];
                    }
                    *out.native_choice = choice as i16;
                }
                _ if scored && d.unscored == Some(Unscored::Stand) => {
                    // Stand first: the native AI stands without scoring; the
                    // Stand row 0, every other row -inf (End Turn included).
                    let choice = d.native_choice.unwrap_or(0);
                    for r in 0..legal {
                        out.native_raw[r] = if r == choice { 0.0 } else { f32::NEG_INFINITY };
                    }
                    *out.native_choice = choice as i16;
                }
                _ => {
                    for r in 0..legal {
                        out.native_raw[r] = f32::NAN;
                    }
                }
            }
            debug_assert!(legal <= k);
        }
        Ok(Encoded { team: view, creatures: n, legal, actor: *out.actor, native_choice: *out.native_choice })
    })
}

#[cold]
#[inline(never)]
fn paint_multisquare_trail(cx: &Ctx, a: usize, map: &mut [u8]) {
    let f = cx.f;
    let g = &f.grid;
    let u = &f.units[a];
    let sz = u.t.token_size;
    for &p in u.trail.iter().chain(std::iter::once(&u.pos)) {
        for cell in UnitCells::new(p, sz) {
            if g.in_bounds(cell.0, cell.1) {
                map[ch::TRAIL * CELLS + cx.canvas(cell)] = 1;
            }
        }
    }
}

#[cold]
#[inline(never)]
fn add_multisquare_exposure(f: &Fight, i: usize, sc: &mut Scratch) {
    let g = &f.grid;
    if f.effective_token_size(i) == 1 {
        if let Some(row) = g.los_from(f.units[i].pos) {
            for (wi, &word) in row.words().iter().enumerate() {
                let mut bits = word;
                while bits != 0 {
                    let idx = wi * 64 + bits.trailing_zeros() as usize;
                    sc.exposure[idx] = sc.exposure[idx].saturating_add(1);
                    bits &= bits - 1;
                }
            }
        }
        return;
    }
    let mut seen = [0u64; CELLS / 64];
    let mut nwords = 0usize;
    for cell in f.unit_cells(i) {
        if let Some(row) = g.los_from(cell) {
            let words = row.words();
            nwords = nwords.max(words.len());
            for (wi, &word) in words.iter().enumerate() {
                seen[wi] |= word;
            }
        }
    }
    for (wi, &word) in seen[..nwords].iter().enumerate() {
        let mut bits = word;
        while bits != 0 {
            let idx = wi * 64 + bits.trailing_zeros() as usize;
            sc.exposure[idx] = sc.exposure[idx].saturating_add(1);
            bits &= bits - 1;
        }
    }
}

#[cold]
#[inline(never)]
fn add_multisquare_threat(f: &Fight, i: usize, reach: i32, sc: &mut Scratch) {
    let g = &f.grid;
    let unit = &f.units[i];
    let r = (2 * reach + 5) / 10;
    let (x0, y0) = unit.pos;
    let eff = f.effective_token_size(i);
    let sz = i32::from(eff);
    if sz == 1 {
        for y in (y0 - r).max(0)..=(y0 + r).min(g.h - 1) {
            for x in (x0 - r).max(0)..=(x0 + r).min(g.w - 1) {
                if f.within_reach(unit.pos, (x, y), reach) {
                    let idx = g.index(x, y);
                    sc.threat[idx] = sc.threat[idx].saturating_add(1);
                }
            }
        }
        return;
    }
    for y in (y0 - r).max(0)..=(y0 + sz - 1 + r).min(g.h - 1) {
        for x in (x0 - r).max(0)..=(x0 + sz - 1 + r).min(g.w - 1) {
            if f.within_reach_footprints(unit.pos, eff, (x, y), 1, reach) {
                let idx = g.index(x, y);
                sc.threat[idx] = sc.threat[idx].saturating_add(1);
            }
        }
    }
}

#[cold]
#[inline(never)]
fn prepare_multisquare_walkable(f: &Fight, a: usize, h: usize, masked: u32, walkable: &mut [u64; 34], free: &mut [u64; 34]) {
    let g = &f.grid;
    for (i, u) in f.units.iter().enumerate() {
        if i != a && masked & (1 << i) == 0 && (f.rule_version() < 17 || !u.dead()) {
            if f.effective_token_size(i) == 1 {
                free[u.pos.1 as usize + 1] &= !(1u64 << u.pos.0);
            } else {
                for cell in f.unit_cells(i) {
                    if g.in_bounds(cell.0, cell.1) {
                        free[cell.1 as usize + 1] &= !(1u64 << cell.0);
                    }
                }
            }
        }
    }
    let a_sz = f.effective_token_size(a);
    if a_sz > 1 {
        for _ in 1..a_sz {
            for y in 1..=h {
                walkable[y] = walkable[y] & (walkable[y] >> 1) & walkable[y + 1] & (walkable[y + 1] >> 1);
                free[y] = free[y] & (free[y] >> 1) & free[y + 1] & (free[y + 1] >> 1);
            }
        }
    }
}

#[cold]
#[inline(never)]
fn prepare_multisquare_mask_steps(f: &Fight, a: usize, masked: u32, sc: &mut Scratch) {
    let g = &f.grid;
    for (i, unit) in f.units.iter().enumerate() {
        if i != a && !unit.dead() && masked & (1 << i) == 0 {
            for cell in f.unit_cells(i) {
                if g.in_bounds(cell.0, cell.1) {
                    sc.steps[g.index(cell.0, cell.1)] = INF;
                }
            }
        }
    }
}

#[cold]
#[inline(never)]
fn prepare_multisquare_enemy_steps(
    f: &Fight,
    view: u8,
    actor: Option<usize>,
    far: bool,
    masked: u32,
    w: usize,
    h: usize,
    free: &[u64; 34],
    sc: &mut Scratch,
) {
    let g = &f.grid;
    let mut start = [0u64; 34];
    for (i, unit) in f.units.iter().enumerate() {
        if unit.team != view && unit.conscious() && masked & (1 << i) == 0 {
            if unit.t.token_size == 1 {
                start[unit.pos.1 as usize + 1] |= 1u64 << unit.pos.0;
            } else {
                for cell in f.unit_cells(i) {
                    if g.in_bounds(cell.0, cell.1) {
                        start[cell.1 as usize + 1] |= 1u64 << cell.0;
                    }
                }
            }
        }
    }
    let a_multi = actor.is_some_and(|a| f.units[a].t.token_size > 1);
    let stop = if far || a_multi { None } else { actor.map(|a| f.units[a].pos) };
    bfs_rows(w, h, free, free, &start, Rule::AStar, stop, &mut sc.enemy_steps);
}

/// The per-call maps: initiative positions, DPR estimates, threat and
/// exposure counts, the actor's BFS and (with move rows) the enemy BFS.
#[inline(never)]
#[allow(clippy::too_many_arguments)]
fn prepare(f: &Fight, view: u8, actor: Option<usize>, moves: bool, far: bool, masked: u32, version: Version, sc: &mut Scratch) {
    let g = &f.grid;
    let cells = g.cells();
    sc.order_pos.clear();
    sc.order_pos.resize(f.units.len(), -1);
    for (p, &u) in f.order.iter().enumerate() {
        sc.order_pos[u] = p as i32;
    }
    sc.dpr.clear();
    for u in 0..f.units.len() {
        let d = if version.is_v4_plus() { dpr_vs_ac14_v4(f, u) } else { dpr_vs_ac14(f, u) };
        sc.dpr.push(d);
    }
    sc.threat[..cells].fill(0);
    sc.exposure[..cells].fill(0);
    let any_large = f.any_large;
    for (i, unit) in f.units.iter().enumerate() {
        if unit.team == view || !unit.conscious() || masked & (1 << i) != 0 {
            continue;
        }
        // exposure: the enemy's line-of-sight row (union across occupied cells for Large/Huge)
        if !any_large {
            if let Some(row) = g.los_from(unit.pos) {
                for (wi, &word) in row.words().iter().enumerate() {
                    let mut bits = word;
                    while bits != 0 {
                        let idx = wi * 64 + bits.trailing_zeros() as usize;
                        sc.exposure[idx] = sc.exposure[idx].saturating_add(1);
                        bits &= bits - 1;
                    }
                }
            }
        } else {
            add_multisquare_exposure(f, i, sc);
        }
        // melee threat: reach squares around its occupied footprint, while it can react
        if let Some(reach) = unit.t.melee_ft {
            if reach > 0 && unit.has_reaction() {
                if !any_large {
                    let r = (2 * reach + 5) / 10;
                    let (x0, y0) = unit.pos;
                    for y in (y0 - r).max(0)..=(y0 + r).min(g.h - 1) {
                        for x in (x0 - r).max(0)..=(x0 + r).min(g.w - 1) {
                            if f.within_reach(unit.pos, (x, y), reach) {
                                let idx = g.index(x, y);
                                sc.threat[idx] = sc.threat[idx].saturating_add(1);
                            }
                        }
                    }
                } else {
                    add_multisquare_threat(f, i, reach, sc);
                }
            }
        }
    }
    // the actor's one-square moves: each step ends on a free square (no
    // creature, no corpse); heroes need both orthogonal squares free for a
    // diagonal step (`move_candidates`)
    sc.steps[..cells].fill(INF);
    let (w, h) = (g.w as usize, g.h as usize);
    let floor = g.floor_rows();
    if let Some(a) = actor {
        let mut walkable = [0u64; 34];
        walkable[1..=h].copy_from_slice(g.non_wall_rows());
        let mut free = [0u64; 34];
        free[1..=h].copy_from_slice(floor);
        if !any_large {
            for (i, u) in f.units.iter().enumerate() {
                if i != a && masked & (1 << i) == 0 && (f.rule_version() < 17 || !u.dead()) {
                    free[u.pos.1 as usize + 1] &= !(1u64 << u.pos.0);
                }
            }
        } else {
            prepare_multisquare_walkable(f, a, h, masked, &mut walkable, &mut free);
        }
        let rule = if version.is_v4_plus() {
            Rule::ClearWallCorner
        } else if f.units[a].t.pc {
            Rule::NoCornerCut
        } else {
            Rule::AnyDiagonal
        };
        let p = f.units[a].pos;
        if f.incorporeal(a) {
            use std::cmp::Reverse;
            let mut queue = std::collections::BinaryHeap::from([Reverse((0u16, p))]);
            sc.steps[g.index(p.0, p.1)] = 0;
            while let Some(Reverse((cost, from))) = queue.pop() {
                if sc.steps[g.index(from.0, from.1)] != cost { continue; }
                for x in from.0 - 1..=from.0 + 1 {
                    for y in from.1 - 1..=from.1 + 1 {
                        if !g.in_bounds(x, y) || f.step_toward_fear(a, from, (x, y)) { continue; }
                        let occupied = f.token_at((x, y)).is_some_and(|o| o != a && masked & (1 << o) == 0);
                        let next = cost + 1 + u16::from(g.is_wall(x, y) || occupied);
                        let i = g.index(x, y);
                        if next < sc.steps[i] {
                            sc.steps[i] = next;
                            queue.push(Reverse((next, (x, y))));
                        }
                    }
                }
            }
            if g.has_chasm() {
                for y in 0..g.h {
                    for x in 0..g.w {
                        if g.is_chasm(x, y) {
                            sc.steps[g.index(x, y)] = INF;
                        }
                    }
                }
            }
            if !any_large {
                for (i, unit) in f.units.iter().enumerate() {
                    if i != a && !unit.dead() && masked & (1 << i) == 0 {
                        sc.steps[g.index(unit.pos.0, unit.pos.1)] = INF;
                    }
                }
            } else {
                prepare_multisquare_mask_steps(f, a, masked, sc);
            }
        } else if f.units[a].frightened_by.is_empty() && f.units[a].source_fear.is_empty() {
            let mut start = [0u64; 34];
            start[p.1 as usize + 1] = 1u64 << p.0;
            bfs_rows(w, h, &free, &walkable, &start, rule, None, &mut sc.steps);
        } else {
            bfs_feared(f, a, w, h, &free, &walkable, rule, &mut sc.steps);
        }
    }
    // steps to the nearest conscious enemy (walls only, the A* neighbour
    // rule), until the actor's square and its neighbours are labelled
    sc.enemy_steps[..cells].fill(INF);
    if moves {
        let mut free = [0u64; 34];
        free[1..=h].copy_from_slice(floor);
        if !any_large {
            let mut start = [0u64; 34];
            for (i, unit) in f.units.iter().enumerate() {
                if unit.team != view && unit.conscious() && masked & (1 << i) == 0 {
                    start[unit.pos.1 as usize + 1] |= 1u64 << unit.pos.0;
                }
            }
            let stop = if far { None } else { actor.map(|a| f.units[a].pos) };
            bfs_rows(w, h, &free, &free, &start, Rule::AStar, stop, &mut sc.enemy_steps);
        } else {
            prepare_multisquare_enemy_steps(f, view, actor, far, masked, w, h, &free, sc);
        }
    }
}

/// The actor's BFS while it is Frightened (Mummy status): a step that brings
/// it closer to a source of its fear is not a move it can make
/// (`Fight::step_toward_fear`, N20-042), so the path cost and reachable
/// channels and the creatures' path costs follow the rule. A plain queue BFS
/// (rare states); otherwise the same neighbours as `bfs_rows` with `rule`.
#[allow(clippy::too_many_arguments)]
fn bfs_feared(f: &Fight, a: usize, w: usize, h: usize, free: &[u64; 34], walkable: &[u64; 34], rule: Rule, steps: &mut [u16]) {
    let is_free = |x: i32, y: i32| {
        x >= 0 && y >= 0 && (x as usize) < w && (y as usize) < h && (free[y as usize + 1] >> x) & 1 == 1
    };
    let is_floor = |x: i32, y: i32| {
        x >= 0 && y >= 0 && (x as usize) < w && (y as usize) < h && (walkable[y as usize + 1] >> x) & 1 == 1
    };
    let start = f.units[a].pos;
    if !is_free(start.0, start.1) {
        return;
    }
    let idx = |p: Pos| p.1 as usize * w + p.0 as usize;
    let mut queue = std::collections::VecDeque::new();
    steps[idx(start)] = 0;
    queue.push_back(start);
    while let Some(p) = queue.pop_front() {
        let d = steps[idx(p)];
        for dy in -1..=1 {
            for dx in -1..=1 {
                if dx == 0 && dy == 0 {
                    continue;
                }
                let n = (p.0 + dx, p.1 + dy);
                if !is_free(n.0, n.1) || steps[idx(n)] != INF {
                    continue;
                }
                if dx != 0 && dy != 0 {
                    let ok = match rule {
                        Rule::AnyDiagonal => true,
                        Rule::NoCornerCut => is_free(p.0 + dx, p.1) && is_free(p.0, p.1 + dy),
                        Rule::ClearWallCorner => is_floor(p.0 + dx, p.1) && is_floor(p.0, p.1 + dy),
                        Rule::AStar => is_free(p.0 + dx, p.1) || is_free(p.0, p.1 + dy),
                    };
                    if !ok {
                        continue;
                    }
                }
                if f.step_toward_fear(a, p, n) {
                    continue;
                }
                steps[idx(n)] = d + 1;
                queue.push_back(n);
            }
        }
    }
}

/// Which diagonal steps a BFS allows.
#[derive(Clone, Copy, PartialEq, Eq)]
enum Rule {
    /// One-square moves of a monster (v1-v3): any diagonal onto a free square.
    AnyDiagonal,
    /// A hero's (v1-v3): both orthogonal squares free (no corner cutting).
    NoCornerCut,
    /// `ember-gen-v4`: both orthogonal squares non-wall (`Fight::step_clears_corner`).
    ClearWallCorner,
    /// natural20's A* neighbours: at least one orthogonal square free.
    AStar,
}

/// Layered BFS on bit rows (bit `x` of row `y + 1`; rows 0 and `h + 1` are
/// empty padding): `steps[y * w + x]` = the layer a free square is first
/// reached in (0 for the start squares), `INF` otherwise. With `stop`, the
/// search ends once that square and its eight neighbours that are free are
/// labelled.
#[allow(clippy::too_many_arguments)]
fn bfs_rows(
    w: usize,
    h: usize,
    free: &[u64; 34],
    walkable: &[u64; 34],
    start: &[u64; 34],
    rule: Rule,
    stop: Option<Pos>,
    steps: &mut [u16],
) {
    let mask = if w >= 64 { u64::MAX } else { (1u64 << w) - 1 };
    let mut visited = [0u64; 34];
    let mut front = [0u64; 34];
    let (mut lo, mut hi) = (usize::MAX, 0usize);
    for y in 1..=h {
        let r = start[y] & free[y];
        front[y] = r;
        visited[y] = r;
        if r != 0 {
            lo = lo.min(y);
            hi = hi.max(y);
            label(r, y, w, 0, steps);
        }
    }
    // the squares whose labels are wanted (stop rule)
    let want = stop.map(|p| {
        let (x, y) = (p.0 as usize, p.1 as usize + 1);
        let band = ((0b111u64 << x) >> 1) & mask;
        [band & free[y - 1], band & free[y], band & free[y + 1]]
    });
    let done = |visited: &[u64; 34]| -> bool {
        match (stop, want) {
            (Some(p), Some(wt)) => {
                let y = p.1 as usize + 1;
                visited[y - 1] & wt[0] == wt[0] && visited[y] & wt[1] == wt[1] && visited[y + 1] & wt[2] == wt[2]
            }
            _ => false,
        }
    };
    let mut layer: u16 = 0;
    let mut next = [0u64; 34];
    while lo <= hi && !done(&visited) {
        layer += 1;
        let (from, to) = (lo.saturating_sub(1).max(1), (hi + 1).min(h));
        let (mut nlo, mut nhi) = (usize::MAX, 0usize);
        for y in from..=to {
            let (up, mid, down) = (front[y - 1], front[y], front[y + 1]);
            let orth = up | down | (mid << 1) | (mid >> 1);
            let diag = match rule {
                Rule::AnyDiagonal => ((up | down) << 1) | ((up | down) >> 1),
                Rule::NoCornerCut => {
                    ((down << 1) & free[y + 1] & (free[y] << 1))
                        | ((down >> 1) & free[y + 1] & (free[y] >> 1))
                        | ((up << 1) & free[y - 1] & (free[y] << 1))
                        | ((up >> 1) & free[y - 1] & (free[y] >> 1))
                }
                Rule::ClearWallCorner => {
                    ((down << 1) & walkable[y + 1] & (walkable[y] << 1))
                        | ((down >> 1) & walkable[y + 1] & (walkable[y] >> 1))
                        | ((up << 1) & walkable[y - 1] & (walkable[y] << 1))
                        | ((up >> 1) & walkable[y - 1] & (walkable[y] >> 1))
                }
                Rule::AStar => {
                    ((down << 1) & (free[y + 1] | (free[y] << 1)))
                        | ((down >> 1) & (free[y + 1] | (free[y] >> 1)))
                        | ((up << 1) & (free[y - 1] | (free[y] << 1)))
                        | ((up >> 1) & (free[y - 1] | (free[y] >> 1)))
                }
            };
            let n = (orth | diag) & free[y] & !visited[y] & mask;
            next[y] = n;
            if n != 0 {
                visited[y] |= n;
                nlo = nlo.min(y);
                nhi = nhi.max(y);
                label(n, y, w, layer, steps);
            }
        }
        for y in lo..=hi {
            front[y] = 0;
        }
        for y in from..=to {
            front[y] = next[y];
            next[y] = 0;
        }
        lo = nlo;
        hi = nhi;
    }
}

#[inline]
fn label(mut bits: u64, y: usize, w: usize, layer: u16, steps: &mut [u16]) {
    let base = (y - 1) * w;
    while bits != 0 {
        let x = bits.trailing_zeros() as usize;
        steps[base + x] = layer;
        bits &= bits - 1;
    }
}

#[cold]
#[inline(never)]
fn paint_actor_los_multi(cx: &Ctx, map: &mut [u8]) {
    let Some(a) = cx.actor else { return };
    let f = cx.f;
    let g = &f.grid;
    let (w, h) = (g.w as usize, g.h as usize);
    let (ox, oy) = (cx.ox as usize, cx.oy as usize);
    let mut bits = [0u64; CELLS / 64];
    let mut any = false;
    for cell in f.unit_cells(a) {
        if let Some(row) = g.los_from(cell) {
            any = true;
            for (wi, &word) in row.words().iter().enumerate() {
                bits[wi] |= word;
            }
        }
    }
    if !any {
        return;
    }
    for y in 0..h {
        let src = y * w;
        let dst = (y + oy) * S + ox;
        let line = &mut map[ch::LOS * CELLS + dst..ch::LOS * CELLS + dst + w];
        for (x, v) in line.iter_mut().enumerate() {
            let idx = src + x;
            *v = ((bits[idx / 64] >> (idx % 64)) & 1) as u8;
        }
    }
}

#[cold]
#[inline(never)]
fn paint_multisquare_unit(cx: &Ctx, i: usize, chan: usize, map: &mut [u8]) {
    let f = cx.f;
    let g = &f.grid;
    for cell in f.unit_cells(i) {
        if g.in_bounds(cell.0, cell.1) {
            map[chan * CELLS + cx.canvas(cell)] = 1;
        }
    }
}

#[inline(never)]
fn encode_map(cx: &Ctx, map: &mut [u8]) {
    let f = cx.f;
    let g = &f.grid;
    let (w, h) = (g.w as usize, g.h as usize);
    let (ox, oy) = (cx.ox as usize, cx.oy as usize);
    let path_start = ch::PATH * CELLS;
    let path_end = path_start + CELLS;
    map[..path_start].fill(0);
    map[path_start..path_end].fill(255);
    map[path_end..].fill(0);
    // static channels (cached per map)
    let st = g.static_planes();
    let wh = w * h;
    for c in 0..STATIC_PLANES {
        let base_src = c * wh;
        let base_dst = c * CELLS + oy * S + ox;
        for y in 0..h {
            let src = &st[base_src + y * w..base_src + y * w + w];
            let dst = base_dst + y * S;
            map[dst..dst + w].copy_from_slice(src);
        }
    }
    debug_assert_eq!(ch::INSIDE, 0);
    // creatures (not those masked from the view team); multi-square creatures paint every occupied cell
    for (i, u) in f.units.iter().enumerate() {
        if cx.masked(i) {
            continue;
        }
        let chan = if u.dead() {
            ch::CORPSE
        } else if Some(i) == cx.actor {
            ch::ACTOR
        } else if u.conscious() {
            if cx.enemy(i) {
                ch::ENEMY
            } else {
                ch::ALLY
            }
        } else if cx.enemy(i) {
            ch::DOWNED_ENEMY
        } else {
            ch::DOWNED_ALLY
        };
        if !f.any_large {
            map[chan * CELLS + cx.canvas(u.pos)] = 1;
        } else {
            paint_multisquare_unit(cx, i, chan, map);
        }
    }
    // threat, exposure, path cost, reachability, line of sight
    let actor = cx.actor.map(|a| &f.units[a]);
    let (step_cost, budget, dash_budget) = match (cx.actor, actor) {
        (Some(a), Some(u)) => {
            let step = 1 + u.prone() as i32;
            let mv = u.available_movement();
            let dash = if u.action > 0 { mv + f.speed_of(a) } else { mv };
            (step, mv.div_euclid(5), dash.div_euclid(5))
        }
        _ => (1, 0, 0),
    };
    let actor_is_large = f.any_large && actor.is_some_and(|u| u.t.token_size > 1);
    let los = if actor_is_large { None } else { actor.and_then(|u| g.los_from(u.pos)) };
    debug_assert_eq!(ch::REACH, ch::PATH + 1);
    for y in 0..h {
        let src = y * w;
        let dst = (y + oy) * S + ox;
        map[ch::THREAT * CELLS + dst..ch::THREAT * CELLS + dst + w].copy_from_slice(&cx.sc.threat[src..src + w]);
        map[ch::EXPOSURE * CELLS + dst..ch::EXPOSURE * CELLS + dst + w].copy_from_slice(&cx.sc.exposure[src..src + w]);
        if actor.is_none() {
            continue;
        }
        let steps = &cx.sc.steps[src..src + w];
        let (path, rest) = map[ch::PATH * CELLS + dst..].split_at_mut(w);
        let reach = &mut rest[CELLS - w..CELLS];
        for ((&s, p_out), r_out) in steps.iter().zip(path.iter_mut()).zip(reach.iter_mut()) {
            if s != INF {
                let cost = s as i32 * step_cost;
                *p_out = cost.min(254) as u8;
                *r_out = if cost <= budget {
                    2
                } else if cost <= dash_budget {
                    1
                } else {
                    0
                };
            }
        }
        if let Some(row) = los {
            let line = &mut map[ch::LOS * CELLS + dst..ch::LOS * CELLS + dst + w];
            for (x, v) in line.iter_mut().enumerate() {
                *v = row.get(src + x) as u8;
            }
        }
    }
    if actor_is_large {
        paint_actor_los_multi(cx, map);
    }
    if cx.version.is_v4_plus() {
        for &tpos in g.trees() {
            if g.in_bounds(tpos.0, tpos.1) {
                map[ch::TREE * CELLS + cx.canvas(tpos)] = 1;
            }
        }
        for obj in &f.objs {
            if obj.ended {
                continue;
            }
            if let ObjKind::Entangle { ref squares, .. } = obj.kind {
                for &sq in squares {
                    if g.in_bounds(sq.0, sq.1) {
                        map[ch::DIFFICULT * CELLS + cx.canvas(sq)] = 1;
                    }
                }
            }
        }
    }
}

/// Expected damage per round of a creature's best available attack against
/// AC 14 (`P(d20 + to-hit >= 14)` x mean, save attacks 0.55 x mean, as
/// `expected_round_damage`), times its attacks per Attack action.
fn dpr_vs_ac14(f: &Fight, u: usize) -> f64 {
    let unit = &f.units[u];
    if unit.dead() {
        return 0.0;
    }
    let mut best = 0.0f64;
    for (k, def) in unit.t.attacks.iter().enumerate() {
        if !f.attack_available(u, k) {
            continue;
        }
        let (to_hit, dmg, _) = f.attack_numbers(u, k);
        let mut mean = expected(dmg.count, dmg.sides, dmg.modifier);
        for (d, _) in &def.additional {
            mean += expected(d.count, d.sides, d.modifier);
        }
        let p = if def.save_attack.is_some() { 0.55 } else { prob_at_least(20, plus_string_modifier(to_hit), 14, RollMode::Normal) };
        best = best.max(p * mean.max(0.0));
    }
    best * attacks_per_action(f, u) as f64
}

fn attacks_per_action(f: &Fight, u: usize) -> i32 {
    let t = &f.units[u].t;
    t.multiattack
        .iter()
        .map(|c| c.len() as i32)
        .max()
        .unwrap_or(1)
        .max(i32::from(t.extra_attacks))
        .max(1)
}

/// `ember-gen-v4`: damaging attacks per Attack action (excludes non-damaging
/// multiattack slots such as Mummy's Dreadful Glare or Dryad's Charm Monster).
fn attacks_per_action_v4(f: &Fight, u: usize) -> i32 {
    let t = &f.units[u].t;
    t.multiattack
        .iter()
        .map(|combo| {
            combo
                .iter()
                .filter(|&&name| t.attacks.iter().any(|a| a.name == name && !a.no_damage))
                .count() as i32
        })
        .max()
        .unwrap_or(1)
        .max(i32::from(t.extra_attacks))
        .max(1)
}

/// `ember-gen-v4`: expected damage per round vs AC 14 summing each slot of the
/// best multiattack combo (so non-damaging slots contribute 0 instead of
/// multiplying the damaging attack).
fn dpr_vs_ac14_v4(f: &Fight, u: usize) -> f64 {
    let unit = &f.units[u];
    if unit.dead() {
        return 0.0;
    }
    let atk_dpr = |k: usize, def: &crate::content::AttackDef| -> f64 {
        if def.no_damage || !f.attack_available(u, k) {
            return 0.0;
        }
        let (to_hit, dmg, _) = f.attack_numbers(u, k);
        let mut mean = expected(dmg.count, dmg.sides, dmg.modifier);
        for (d, _) in &def.additional {
            mean += expected(d.count, d.sides, d.modifier);
        }
        let p = if def.save_attack.is_some() {
            0.55
        } else {
            prob_at_least(20, plus_string_modifier(to_hit), 14, RollMode::Normal)
        };
        p * mean.max(0.0)
    };
    let mut best_single = 0.0f64;
    for (k, def) in unit.t.attacks.iter().enumerate() {
        if !def.bonus_action {
            best_single = best_single.max(atk_dpr(k, def));
        }
    }
    if unit.t.multiattack.is_empty() {
        return if unit.t.extra_attacks > 1 {
            best_single * f64::from(unit.t.extra_attacks)
        } else {
            best_single
        };
    }
    let mut best_combo = best_single;
    for combo in &unit.t.multiattack {
        let mut total = 0.0f64;
        for &slot in combo {
            let mut slot_best = 0.0f64;
            for (k, def) in unit.t.attacks.iter().enumerate() {
                if def.name == slot {
                    slot_best = slot_best.max(atk_dpr(k, def));
                }
            }
            total += slot_best;
        }
        best_combo = best_combo.max(total);
    }
    best_combo
}

#[inline(never)]
fn encode_creatures(cx: &Ctx, out: &mut ObsSlot) {
    let f = cx.f;
    let fc = out.version.creature();
    out.creatures.fill(0.0);
    out.creature_ids.fill(-1);
    for m in out.creature_mask.iter_mut() {
        *m = false;
    }
    for i in 0..f.units.len() {
        let row = &mut out.creatures[i * fc..(i + 1) * fc];
        creature_row(cx, i, row);
        if cx.v2 {
            creature_row_v2(cx, i, row);
        }
        if cx.version.is_v4_plus() {
            creature_row_v4(cx, i, row);
        }
        if matches!(cx.version, Version::V5 | Version::V6) {
            creature_row_v5(cx, i, row);
        }
        let u = &f.units[i];
        out.creature_ids[i * 3] = cx.ids.kind[u.tid as usize];
        out.creature_ids[i * 3 + 1] = cx.ids.character[u.tid as usize];
        out.creature_ids[i * 3 + 2] = u.concentration.map_or(-1, |c| cx.ids.spell(f.objs[c as usize].spell));
        out.creature_mask[i] = true;
    }
}

fn creature_row(cx: &Ctx, i: usize, row: &mut [f32]) {
    let f = cx.f;
    let u = &f.units[i];
    let t = &u.t;
    // relation
    row[ci!("is_actor")] = b(Some(i) == cx.actor);
    row[ci!("ally")] = b(!cx.enemy(i));
    row[ci!("enemy")] = b(cx.enemy(i));
    row[ci!("side_heroes")] = b(u.team == 0);
    row[ci!("is_pc")] = b(t.pc);
    // position (none for a creature masked from the view team)
    let masked = cx.masked(i);
    row[ci!("path_cost_div32")] = -1.0;
    if !masked {
        position_features(cx, i, row);
    }
    // vitals
    let mhp = f.max_hp_of(i);
    let hp = u.hp.max(0);
    row[ci!("hp_div100")] = hp as f32 / 100.0;
    row[ci!("max_hp_div100")] = mhp as f32 / 100.0;
    row[ci!("hp_frac")] = if mhp > 0 { hp as f32 / mhp as f32 } else { 0.0 };
    row[ci!("temp_hp_div100")] = u.temp_hp as f32 / 100.0;
    row[ci!("conscious")] = b(u.conscious());
    row[ci!("dying")] = b(crate::spells::is_dying(f, i));
    row[ci!("stable")] = b(u.has(St::Stable));
    row[ci!("dead")] = b(u.dead());
    row[ci!("death_saves_div3")] = u.death_saves as f32 / 3.0;
    row[ci!("death_fails_div3")] = u.death_fails as f32 / 3.0;
    row[ci!("max_hp_reduction_div100")] = u.max_hp_reduction as f32 / 100.0;
    // defense and movement
    row[ci!("ac_div20")] = f.armor_class(i) as f32 / 20.0;
    row[ci!("speed_div60")] = f.speed_of(i) as f32 / 60.0;
    row[ci!("fly")] = b(t.fly);
    match t.size {
        "small" | "tiny" => row[ci!("size_small")] = 1.0,
        "large" | "huge" | "gargantuan" => row[ci!("size_large")] = 1.0,
        _ => row[ci!("size_medium")] = 1.0,
    }
    // abilities (Strength after drain)
    for ab in Ability::ALL {
        let score = if ab == Ability::Str { u.strength() } else { t.abil[ab.idx()] };
        row[ci!("str_mod_div5") + ab.idx()] = crate::content::ability_mod(score) as f32 / 5.0;
        row[ci!("save_str_div10") + ab.idx()] = u.save_mod(ab) as f32 / 10.0;
    }
    // damage response
    for (k, d) in Dmg::ALL.iter().enumerate() {
        let bit = d.bit();
        row[ci!("resist_acid") + k] = b(t.resist & bit != 0);
        row[ci!("vuln_acid") + k] = b(t.vulnerable & bit != 0);
        row[ci!("immune_acid") + k] = b(t.immune & bit != 0);
    }
    // condition immunities
    row[ci!("cimm_prone")] = b(t.immune_prone);
    row[ci!("cimm_paralyzed")] = b(t.immune_paralyzed);
    row[ci!("cimm_poisoned")] = b(t.immune_poisoned);
    row[ci!("cimm_frightened")] = b(t.immune_frightened);
    row[ci!("cimm_charmed")] = b(t.immune_charmed);
    row[ci!("cimm_exhaustion")] = b(t.immune_exhaustion);
    // conditions
    row[ci!("prone")] = b(u.prone());
    row[ci!("paralyzed")] = b(u.has(St::Paralyzed));
    row[ci!("incapacitated")] = b(u.has(St::Incapacitated));
    row[ci!("frightened")] = b(u.has(St::Frightened));
    row[ci!("poisoned")] = b(u.poisoned());
    row[ci!("turned")] = b(f.is_turned(i));
    row[ci!("dodging")] = b(u.dodge);
    row[ci!("disengaged")] = b(u.disengage);
    row[ci!("commanded")] = b(f.commanded(i));
    row[ci!("hidden")] = b(u.hidden());
    row[ci!("stench_immune_div4")] = u.stench_immune.len() as f32 / 4.0;
    row[ci!("str_drain_div10")] = u.str_drain.unwrap_or(0) as f32 / 10.0;
    // effects and gear
    if !u.effects.is_empty() {
        row[ci!("fx_bless")] = b(f.has_effect(i, EffKey::Bless));
        let ac_fx = f.active_effects(i, EffKey::AcBonus);
        row[ci!("fx_shield")] = b(ac_fx.iter().any(|&o| f.objs[o as usize].spell == SpellId::Shield));
        row[ci!("fx_shield_of_faith")] = b(f.has_spell_effect(i, EffKey::AcBonus, SpellId::ShieldOfFaith));
        row[ci!("fx_blur")] = b(f.active_blur(i).is_some());
        row[ci!("fx_sanctuary")] = b(f.has_effect(i, EffKey::TargetingWard));
        row[ci!("fx_aid_div10")] = f.aid_effect(i).unwrap_or(0) as f32 / 10.0;
        row[ci!("fx_guiding_bolt_mark")] = b(f.has_effect(i, EffKey::TargetedAdvantageOverride));
        row[ci!("fx_protection_evil_good")] =
            b(f.has_spell_effect(i, EffKey::AttackedAdvantageModifier, SpellId::ProtectionFromEvilAndGood));
        row[ci!("fx_ray_of_frost_slow")] = b(!f.active_effects(i, EffKey::SpeedOverride).is_empty());
        row[ci!("fx_dragons_breath")] = b(f.active_breath(i).is_some());
        row[ci!("fx_mage_armor")] = b(f.has_effect(i, EffKey::AcOverride));
    }
    row[ci!("fx_innate_sorcery")] = b(f.innate_active(i));
    row[ci!("fx_spiritual_weapon")] = b(f.active_force(i).is_some());
    row[ci!("fx_sapped")] = b(u.sap.is_some());
    row[ci!("concentrating")] = b(u.concentration.is_some());
    let mut thrown = 0;
    let mut seen_items: u32 = 0;
    for def in &t.attacks {
        if let (true, Some(item)) = (def.thrown, def.item) {
            if seen_items & (1 << item) != 0 {
                continue;
            }
            seen_items |= 1 << item;
            if u.gear_off & (1 << item) == 0 {
                thrown += 1;
            }
            for (k, s) in t.spares.iter().enumerate() {
                if s.0 == item {
                    thrown += u.spares[k];
                }
            }
        }
        // an NPC's thrown row: the items left (a Goblin Minion's daggers)
        if let (true, Some(k)) = (def.thrown, def.npc_item) {
            thrown += u.items[k as usize];
        }
    }
    row[ci!("thrown_left_div2")] = thrown as f32 / 2.0;
    row[ci!("hand_slots_div2")] = f.used_hand_slots(i) as f32 / 2.0;
    row[ci!("wearing_armor")] = b(t.wearing_armor);
    let knows_shield = t.caster.as_ref().is_some_and(|c| c.reaction_spells.contains(&SpellId::Shield));
    row[ci!("can_shield")] = b(knows_shield
        && u.has_reaction()
        && u.conscious()
        && !f.has_spell_effect(i, EffKey::AcBonus, SpellId::Shield)
        && f.next_slot(i, 1).is_some());
    row[ci!("undead_fortitude")] = b(t.undead_fortitude.is_some());
    // turn resources
    row[ci!("action")] = u.action as f32;
    row[ci!("bonus_action")] = u.bonus as f32;
    row[ci!("reaction")] = b(u.has_reaction());
    row[ci!("movement_div60")] = u.available_movement() as f32 / 60.0;
    let ma_left = if t.multiattack.is_empty() {
        0
    } else if cx.version.is_v4_plus() {
        if u.ma_combos.is_empty() {
            u.ma_groups.iter().map(|(_, v)| v.len()).max().unwrap_or(0)
        } else {
            u.ma_combos.iter().map(|c| c.len()).max().unwrap_or(0)
        }
    } else {
        u.ma_groups.iter().map(|(_, v)| v.len()).max().unwrap_or(0)
    };
    row[ci!("multiattack_left_div3")] = ma_left as f32 / 3.0;
    row[ci!("action_surge_active")] = b(u.action_surge_flag);
    row[ci!("slot_spell_cast")] = b(f.spent_slot_this_turn(i));
    // class resources
    row[ci!("slots_l1_div4")] = u.slots[1] as f32 / 4.0;
    row[ci!("slots_l2_div4")] = u.slots[2] as f32 / 4.0;
    row[ci!("slots_l3_div4")] = u.slots[3] as f32 / 4.0;
    row[ci!("sorcery_points_div5")] = u.sorcery_points as f32 / 5.0;
    row[ci!("channel_divinity_div2")] = if t.channel_divinity { u.cd as f32 / 2.0 } else { 0.0 };
    row[ci!("second_wind_div3")] = if t.fighter { u.second_wind_count as f32 / 3.0 } else { 0.0 };
    row[ci!("action_surge_uses")] = if t.fighter { u.action_surge_count as f32 } else { 0.0 };
    row[ci!("free_casts_div2")] = u.free_casts.len() as f32 / 2.0;
    row[ci!("innate_sorcery_uses_div2")] = if t.innate_sorcery { u.innate_sorcery as f32 / 2.0 } else { 0.0 };
    row[ci!("holy_water")] = u.holy_water as f32;
    // offense summary
    let (mut melee_hit, mut ranged_hit, mut range) = (None::<i32>, None::<i32>, 0);
    let mut ranged_attack = false;
    for (k, def) in t.attacks.iter().enumerate() {
        if !f.attack_available(i, k) {
            continue;
        }
        range = range.max(def.range);
        if def.ranged {
            ranged_attack = true;
        }
        if def.save_attack.is_some() {
            continue;
        }
        let to_hit = f.attack_numbers(i, k).0;
        let slot = if def.ranged { &mut ranged_hit } else { &mut melee_hit };
        *slot = Some(slot.map_or(to_hit, |v| v.max(to_hit)));
    }
    row[ci!("melee_to_hit_div10")] = melee_hit.unwrap_or(0) as f32 / 10.0;
    row[ci!("ranged_to_hit_div10")] = ranged_hit.unwrap_or(0) as f32 / 10.0;
    row[ci!("reach_div10")] = t.melee_ft.unwrap_or(0) as f32 / 10.0;
    row[ci!("weapon_range_div120")] = range as f32 / 120.0;
    row[ci!("attacks_per_action_div3")] =
        if cx.version.is_v4_plus() { attacks_per_action_v4(f, i) } else { attacks_per_action(f, i) } as f32 / 3.0;
    row[ci!("dpr_vs_ac14_div20")] = (cx.sc.dpr[i] / 20.0) as f32;
    if let Some(c) = &t.caster {
        use SpellId::*;
        row[ci!("spell_attack_div10")] = c.spell_attack as f32 / 10.0;
        row[ci!("spell_dc_div20")] = f.spell_dc(i) as f32 / 20.0;
        row[ci!("caster")] = 1.0;
        let eff_spells = f.effective_spells(i);
        let has = |l: &[SpellId]| eff_spells.iter().any(|s| l.contains(s));
        let mut area = has(&[AcidSplash, Shatter, BurningHands, Thunderwave, DragonsBreath]);
        if cx.version.is_v4_plus() {
            area |= has(&[Entangle]) || !t.area_abilities.is_empty();
        }
        if matches!(cx.version, Version::V5 | Version::V6) {
            area |= has(&[FaerieFire]);
        }
        row[ci!("has_area_spell")] = b(area);
        row[ci!("has_heal")] = b(has(&[CureWounds, HealingWord, Aid]) || t.divine_spark || t.preserve_life);
        ranged_attack |=
            has(&[SacredFlame, GuidingBolt, SorcerousBurst, Firebolt, RayOfFrost, ChromaticOrb, MagicMissile, ScorchingRay]);
        if cx.version.is_v4_plus() {
            ranged_attack |= has(&[RayOfSickness]);
        }
        if matches!(cx.version, Version::V5 | Version::V6) {
            ranged_attack |= has(&[ViciousMockery, StarryWisp, PoisonSpray]);
        }
    } else {
        if cx.version.is_v4_plus() && !t.area_abilities.is_empty() {
            row[ci!("has_area_spell")] = 1.0;
        }
        row[ci!("has_heal")] = b(t.divine_spark || t.preserve_life);
    }
    row[ci!("has_ranged_attack")] = b(ranged_attack);
    if t.pc {
        row[ci!("level_div5")] = pc_level(&t, cx.version) as f32 / 5.0;
    }
    // initiative
    let pos = cx.sc.order_pos[i];
    if pos >= 0 && !f.order.is_empty() {
        let len = f.order.len() as i32;
        let cur = f.turn_idx as i32;
        row[ci!("turns_until_acts_div24")] = ((pos - cur).rem_euclid(len)) as f32 / 24.0;
        row[ci!("acted_this_round")] = b(pos < cur);
    }
    row[ci!("initiative_div30")] = u.initiative as f32 / 30.0;
    row[ci!("is_current")] = b(Some(i) == cx.actor);
    // traits
    row[ci!("undead")] = b(t.undead);
    row[ci!("elf")] = b(t.elf);
    row[ci!("stench_dc_div20")] = t.stench_dc.unwrap_or(0) as f32 / 20.0;
}

/// Relation channel numbers of `creature_rel` ([`RELATIONS`]).
mod rel {
    pub const FRIGHTENED_OF: usize = 0;
    pub const SAVE_IMMUNE: usize = 1;
    pub const EFFECT_FROM: usize = 2;
    pub const SEES: usize = 3;
    pub const IN_REACH: usize = 4;
}

/// A character's level (the larger of its fighter and caster levels; 0 for
/// monsters).
fn pc_level(t: &crate::content::Template, version: Version) -> i32 {
    if matches!(version, Version::V3 | Version::V4 | Version::V5 | Version::V6) {
        return t.level;
    }
    t.fighter_level.max(t.caster.as_ref().map_or(0, |c| c.level))
}

/// The `ember-gen-v2` relation masks (bit `j` of creature `i`'s mask), for
/// living `i` and `j != i` only:
/// - `fear`: `j` is an active source of `i`'s Frightened: Turn Undead's
///   timed fear before it expires, or a Dreadful Glare's fear until the end of
///   `j`'s next turn (`Fight::step_toward_fear`'s sources);
/// - `immune`: `i` saved against an `immune_on_success` save attack of `j`
///   (`save_immune_to`) or against `j`'s Stench (`stench_immune`);
/// - `effect`: `i` is under an effect `j` caused: an active spell or feature
///   effect with source `j` (Bless, Shield of Faith, Sanctuary, Aid, Guiding
///   Bolt's mark, Protection from Evil and Good, Ray of Frost's slow, Command,
///   Dragon's Breath, ...), Sap from `j`'s hit, `j`'s Stench poison, or
///   turning by `j`'s Turn Undead (`is_turned`'s rule).
fn relation_masks(f: &Fight, version: Version, sc: &mut Scratch) {
    let gt = f.gt();
    let mut alive = 0u32;
    for (j, u) in f.units.iter().enumerate() {
        if !u.dead() {
            alive |= 1 << j;
        }
    }
    sc.fear.clear();
    sc.immune.clear();
    sc.effect.clear();
    for (i, u) in f.units.iter().enumerate() {
        let (mut fear, mut immune, mut effect) = (0u32, 0u32, 0u32);
        if !u.dead() {
            for &(s, until, _) in &u.frightened_by {
                if gt < until {
                    fear |= 1 << s;
                }
            }
            for &(s, _, _) in &u.source_fear {
                fear |= 1 << s;
            }
            for &(s, _) in &u.save_immune_to {
                immune |= 1 << s;
            }
            for &s in &u.stench_immune {
                immune |= 1 << s;
            }
            if version.is_v4_plus() {
                for &(s, until) in &u.luring_song_immune {
                    if gt < until {
                        immune |= 1 << s;
                    }
                }
                for &(s, until) in &u.vile_immune {
                    if gt < until {
                        immune |= 1 << s;
                    }
                }
            }
            for (_, list) in &u.effects {
                for e in list {
                    if e.exp.is_none_or(|x| x > gt) {
                        let o = &f.objs[e.obj as usize];
                        if !o.ended {
                            effect |= 1 << o.source;
                        }
                    }
                }
            }
            if let Some(s) = u.sap {
                effect |= 1 << s;
            }
            for &s in &u.stench_poison {
                effect |= 1 << s;
            }
            for &(s, until, _) in &u.turned_by {
                if gt < until && !f.units[s].incapacitated() {
                    effect |= 1 << s;
                }
            }
            if version.is_v4_plus() {
                for c in &u.charmed_by {
                    if c.until.is_none_or(|x| gt < x) {
                        effect |= 1 << c.source;
                    }
                }
                for &(g, _) in &u.grappled_by {
                    effect |= 1 << g;
                }
                if let Some((h, _, _)) = u.lured_by {
                    effect |= 1 << h;
                }
            }
        }
        let keep = alive & !(1u32 << i);
        sc.fear.push(fear & keep);
        sc.immune.push(immune & keep);
        sc.effect.push(effect & keep);
    }
}

#[inline]
fn has_bit(mask: u32, j: usize) -> bool {
    mask & (1u32 << j) != 0
}

/// `creature_rel[i, j, r]` ([`RELATIONS`]): the three masks, then line of
/// sight and melee reach between living creatures that are not masked from
/// the view team (a hidden creature's position stays unobserved).
#[inline(never)]
fn encode_relations(cx: &Ctx, out: &mut [u8]) {
    out.fill(0);
    let f = cx.f;
    let sc = cx.sc;
    for (i, ui) in f.units.iter().enumerate() {
        if ui.dead() {
            continue;
        }
        let placed = !cx.masked(i);
        for (j, uj) in f.units.iter().enumerate() {
            if j == i || uj.dead() {
                continue;
            }
            let row = &mut out[(i * N + j) * R..(i * N + j + 1) * R];
            row[rel::FRIGHTENED_OF] = has_bit(sc.fear[i], j) as u8;
            row[rel::SAVE_IMMUNE] = has_bit(sc.immune[i], j) as u8;
            row[rel::EFFECT_FROM] = has_bit(sc.effect[i], j) as u8;
            if placed && !cx.masked(j) {
                row[rel::SEES] = f.can_see(i, j) as u8;
                if let Some(reach) = uj.t.melee_ft {
                    row[rel::IN_REACH] = (reach > 0 && if !f.any_large {
                        f.within_reach(uj.pos, ui.pos, reach)
                    } else {
                        f.within_reach_footprints(uj.pos, f.effective_token_size(j), ui.pos, f.effective_token_size(i), reach)
                    }) as u8;
                }
            }
        }
    }
}

/// The `ember-gen-v2` part of a creature's token (indices 160-182).
fn creature_row_v2(cx: &Ctx, i: usize, row: &mut [f32]) {
    let f = cx.f;
    let u = &f.units[i];
    let t = &u.t;
    let sc = cx.sc;
    // fear and curse
    row[ci!("cursed")] = b(u.cursed);
    let fear = sc.fear[i];
    row[ci!("fear_sources_div4")] = fear.count_ones() as f32 / 4.0;
    if !cx.masked(i) {
        // Frightened's Disadvantage: a source in its sight (a position fact)
        let mut m = fear;
        while m != 0 {
            let src = m.trailing_zeros() as usize;
            m &= m - 1;
            if f.can_see(i, src) {
                row[ci!("fear_disadvantage")] = 1.0;
                break;
            }
        }
    }
    row[ci!("frightens_div4")] = sc.fear.iter().filter(|&&m| has_bit(m, i)).count() as f32 / 4.0;
    if let Some(a) = cx.actor {
        row[ci!("fears_actor")] = b(has_bit(fear, a));
        row[ci!("feared_by_actor")] = b(has_bit(sc.fear[a], i));
        row[ci!("save_immune_to_actor")] = b(has_bit(sc.immune[i], a));
        row[ci!("actor_save_immune")] = b(has_bit(sc.immune[a], i));
    }
    // what its available attacks do on a hit or a failed save
    for (k, def) in t.attacks.iter().enumerate() {
        if !f.attack_available(i, k) {
            continue;
        }
        for oh in &def.on_hit {
            let slot = match oh {
                OnHit::SaveCondition { .. } => ci!("atk_paralysis"),
                OnHit::LifeDrain => ci!("atk_life_drain"),
                OnHit::StrengthDrain => ci!("atk_strength_drain"),
                OnHit::Curse => ci!("atk_curse"),
                OnHit::Frighten => ci!("atk_frighten"),
                OnHit::Push { .. } | OnHit::Grapple { .. } | OnHit::Charm { .. } | OnHit::ConsumeLife { .. } | OnHit::Prone { .. } => continue,
            };
            row[slot] = 1.0;
        }
        if def.kill_at_zero {
            row[ci!("atk_kill_at_zero")] = 1.0;
        }
        if def.save_attack.is_some() {
            row[ci!("atk_save")] = 1.0;
        }
        if def.sap {
            row[ci!("atk_sap")] = 1.0;
        }
        if !def.additional_adv.is_empty() {
            row[ci!("atk_adv_damage")] = 1.0;
        }
    }
    // traits and senses
    row[ci!("passive_perception_div20")] = t.passive_perception as f32 / 20.0;
    row[ci!("stealth_total_div20")] = u.hidden_stealth.unwrap_or(0) as f32 / 20.0;
    row[ci!("pfeg_protected")] = b(t.pfeg_protected);
    row[ci!("nimble_escape")] = b(t.nimble_escape.is_some());
    row[ci!("redirect_reaction")] = b(t.swap_retarget.is_some());
    row[ci!("turn_undead")] = b(t.turn_undead);
}

/// The `ember-gen-v4` part of a creature's token (indices 183-199).
fn creature_row_v4(cx: &Ctx, i: usize, row: &mut [f32]) {
    let f = cx.f;
    let u = &f.units[i];
    let t = &u.t;
    row[ci!("size_tiny")] = b(t.size == "tiny");
    row[ci!("charmed")] = b(u.has(St::Charmed));
    row[ci!("grappled")] = b(u.has(St::Grappled));
    row[ci!("grappling")] = b(!u.grappling.is_empty());
    row[ci!("restrained")] = b(f.is_restrained(i));
    row[ci!("invisible")] = b(u.invisible());
    row[ci!("lured")] = b(f.is_lured(i));
    row[ci!("magic_resistance")] = b(t.magic_resistance);
    row[ci!("flyby")] = b(t.flyby);
    row[ci!("blurred_form")] = b(t.blurred_form);
    row[ci!("abduct")] = b(t.abduct);
    row[ci!("death_burst")] = b(t.death_burst.is_some());
    row[ci!("fey_ancestry")] = b(t.fey_ancestry);
    let mut total_recharge = 0u32;
    let mut ready_recharge = 0u32;
    for a in &t.attacks {
        if a.recharge.is_some() {
            total_recharge += 1;
            if !u.recharge_spent.contains(&a.name) {
                ready_recharge += 1;
            }
        }
    }
    for a in &t.area_abilities {
        if a.recharge.is_some() {
            total_recharge += 1;
            if !u.recharge_spent.contains(&a.name) {
                ready_recharge += 1;
            }
        }
    }
    for tp in &t.teleports {
        if tp.recharge.is_some() {
            total_recharge += 1;
            if !u.recharge_spent.contains(&tp.name) {
                ready_recharge += 1;
            }
        }
    }
    if total_recharge > 0 {
        row[ci!("recharge_ready_frac")] = ready_recharge as f32 / total_recharge as f32;
    }
    row[ci!("med_mod_div10")] = u.medicine_mod() as f32 / 10.0;
    row[ci!("ath_mod_div10")] = u.athletics_mod() as f32 / 10.0;
    row[ci!("acr_mod_div10")] = u.acrobatics_mod() as f32 / 10.0;
}

/// The `ember-gen-v5` part of a creature's token (indices 200-207).
fn creature_row_v5(cx: &Ctx, i: usize, row: &mut [f32]) {
    let f = cx.f;
    let u = &f.units[i];
    let t = &u.t;
    row[ci!("bard")] = b(t.bard);
    row[ci!("bardic_inspiration_div5")] = if t.bard { u.bardic_inspiration_count as f32 / 5.0 } else { 0.0 };
    row[ci!("fx_bardic_inspiration")] = b(f.has_effect(i, EffKey::BardicInspiration));
    row[ci!("cutting_words")] = b(t.cutting_words && u.has_reaction() && u.conscious() && u.bardic_inspiration_count > 0);
    row[ci!("fx_faerie_fire")] = b(f.has_effect(i, EffKey::FaerieFire));
    row[ci!("fx_see_invisibility")] = b(f.has_effect(i, EffKey::SeeInvisibility));
    row[ci!("fx_vicious_mockery")] = b(f.has_effect(i, EffKey::ViciousMockery));
    row[ci!("fx_starry_wisp")] = b(f.has_effect(i, EffKey::StarryWisp));
}

#[cold]
#[inline(never)]
fn position_features_multisquare(cx: &Ctx, a: usize, i: usize, ap: Pos, dx: i32, dy: i32, row: &mut [f32]) {
    let f = cx.f;
    let u = &f.units[i];
    let a_eff = f.effective_token_size(a);
    let u_eff = f.effective_token_size(i);
    let a_sz = i32::from(a_eff);
    let u_sz = i32::from(u_eff);
    row[ci!("dist_div32")] = f.dist(a, i) as f32 / 32.0;
    let cheb = if a_sz == 1 && u_sz == 1 {
        dx.abs().max(dy.abs())
    } else {
        Fight::footprint_chebyshev(ap, a_sz, u.pos, u_sz)
    };
    row[ci!("cheb_div32")] = cheb as f32 / 32.0;
    let cost = if i == a {
        Some(0)
    } else if a_sz == 1 && u_sz == 1 {
        let step = 1 + f.units[a].prone() as i32;
        let mut best: Option<i32> = None;
        for nx in -1..=1 {
            for ny in -1..=1 {
                if nx == 0 && ny == 0 {
                    continue;
                }
                if let Some(s) = cx.steps_to((u.pos.0 + nx, u.pos.1 + ny)) {
                    let c = (s as i32 + 1) * step;
                    best = Some(best.map_or(c, |b: i32| b.min(c)));
                }
            }
        }
        best
    } else {
        let step = 1 + f.units[a].prone() as i32;
        let mut best: Option<i32> = None;
        for ax in (u.pos.0 - a_sz)..=(u.pos.0 + u_sz) {
            for ay in (u.pos.1 - a_sz)..=(u.pos.1 + u_sz) {
                if ax + a_sz > u.pos.0 && ax < u.pos.0 + u_sz && ay + a_sz > u.pos.1 && ay < u.pos.1 + u_sz {
                    continue;
                }
                if let Some(s) = cx.steps_to((ax, ay)) {
                    let c = (s as i32 + 1) * step;
                    best = Some(best.map_or(c, |b: i32| b.min(c)));
                }
            }
        }
        best
    };
    if let Some(c) = cost {
        row[ci!("path_cost_div32")] = c as f32 / 32.0;
    }
    if i != a {
        if let Some(reach) = f.units[a].t.melee_ft {
            row[ci!("in_actor_reach")] = b(f.within_reach_footprints(ap, a_eff, u.pos, u_eff, reach));
        }
    }
}

/// The position group of a creature's token (absent when it is masked).
fn position_features(cx: &Ctx, i: usize, row: &mut [f32]) {
    let f = cx.f;
    let u = &f.units[i];
    row[ci!("x_div32")] = (u.pos.0 + cx.ox) as f32 / 32.0;
    row[ci!("y_div32")] = (u.pos.1 + cx.oy) as f32 / 32.0;
    if let Some(a) = cx.actor {
        let ap = f.units[a].pos;
        let (dx, dy) = (u.pos.0 - ap.0, u.pos.1 - ap.1);
        row[ci!("dx_div32")] = dx as f32 / 32.0;
        row[ci!("dy_div32")] = dy as f32 / 32.0;
        if !f.any_large {
            row[ci!("dist_div32")] = f.square_distance(ap, u.pos) as f32 / 32.0;
            row[ci!("cheb_div32")] = dx.abs().max(dy.abs()) as f32 / 32.0;
            let cost = if i == a {
                Some(0)
            } else {
                let step = 1 + f.units[a].prone() as i32;
                let mut best: Option<i32> = None;
                for nx in -1..=1 {
                    for ny in -1..=1 {
                        if nx == 0 && ny == 0 {
                            continue;
                        }
                        if let Some(s) = cx.steps_to((u.pos.0 + nx, u.pos.1 + ny)) {
                            let c = (s as i32 + 1) * step;
                            best = Some(best.map_or(c, |b: i32| b.min(c)));
                        }
                    }
                }
                best
            };
            if let Some(c) = cost {
                row[ci!("path_cost_div32")] = c as f32 / 32.0;
            }
            if i != a {
                if let Some(reach) = f.units[a].t.melee_ft {
                    row[ci!("in_actor_reach")] = b(f.within_reach(ap, u.pos, reach));
                }
            }
        } else {
            position_features_multisquare(cx, a, i, ap, dx, dy, row);
        }
        row[ci!("actor_sees")] = b(f.can_see(a, i));
        row[ci!("sees_actor")] = b(f.can_see(i, a));
    }
}

#[inline(never)]
fn encode_global(cx: &Ctx, env: &Env, obj: &Objective, g: &mut [f32]) {
    let f = cx.f;
    g.fill(0.0);
    g[gi!("round_div30")] = f.round as f32 / 30.0;
    g[gi!("rounds_left_div30")] = (f.max_rounds - f.round).max(0) as f32 / 30.0;
    g[gi!("standing_weight")] = obj.standing_weight;
    g[gi!("objective_health")] = b(obj.health);
    let (mut hp, mut mhp, mut standing, mut count, mut dpr) = ([0i64; 2], [0i64; 2], [0i32; 2], [0i32; 2], [0f64; 2]);
    let (mut levels, mut heroes, mut lo, mut hi) = (0i32, 0i32, i32::MAX, 0i32);
    for (i, u) in f.units.iter().enumerate() {
        let side = cx.enemy(i) as usize;
        hp[side] += if u.dead() { 0 } else { u.hp.max(0) as i64 };
        mhp[side] += f.max_hp_of(i) as i64;
        standing[side] += u.conscious() as i32;
        count[side] += 1;
        if u.conscious() {
            dpr[side] += cx.sc.dpr[i];
        }
        if u.t.pc {
            let level = pc_level(&u.t, cx.version);
            heroes += 1;
            levels += level;
            lo = lo.min(level);
            hi = hi.max(level);
        }
    }
    let frac = |a: i64, b: i64| if b > 0 { a as f32 / b as f32 } else { 0.0 };
    g[gi!("ally_hp_frac")] = frac(hp[0], mhp[0]);
    g[gi!("enemy_hp_frac")] = frac(hp[1], mhp[1]);
    g[gi!("ally_standing_frac")] = frac(standing[0] as i64, count[0] as i64);
    g[gi!("enemy_standing_frac")] = frac(standing[1] as i64, count[1] as i64);
    g[gi!("ally_count_div16")] = count[0] as f32 / 16.0;
    g[gi!("enemy_count_div16")] = count[1] as f32 / 16.0;
    g[gi!("turn_actions_div24")] = env.decision().map_or(0.0, |d| d.step as f32 / 24.0);
    g[gi!("map_w_div32")] = f.grid.w as f32 / 32.0;
    g[gi!("map_h_div32")] = f.grid.h as f32 / 32.0;
    g[gi!("party_level_div5")] = if heroes > 0 { levels as f32 / heroes as f32 / 5.0 } else { 0.0 };
    if cx.v2 && heroes > 0 {
        // mixed parties: the mean (above), the lowest and the highest level
        g[gi!("party_level_min_div5")] = lo as f32 / 5.0;
        g[gi!("party_level_max_div5")] = hi as f32 / 5.0;
    }
    g[gi!("view_heroes")] = b(cx.view == 0);
    g[gi!("has_actor")] = b(cx.actor.is_some());
    g[gi!("finished")] = b(f.finished);
    g[gi!("horizon")] = b(!f.finished && f.round >= f.max_rounds);
    if !f.order.is_empty() {
        g[gi!("round_progress")] = f.turn_idx as f32 / f.order.len() as f32;
    }
    g[gi!("ally_hp_div100")] = hp[0] as f32 / 100.0;
    g[gi!("enemy_hp_div100")] = hp[1] as f32 / 100.0;
    g[gi!("ally_dpr_div50")] = (dpr[0] / 50.0) as f32;
    g[gi!("enemy_dpr_div50")] = (dpr[1] / 50.0) as f32;
    g[gi!("floor_frac")] = f.grid.floor_count() as f32 / f.grid.cells() as f32;
    // Mummy: the actor's attack rolls have Frightened's Disadvantage (a source
    // in sight); cursed creatures (can't regain Hit Points) per side
    if let Some(a) = cx.actor {
        let unit = &f.units[a];
        let gt = f.gt();
        let feared = unit.frightened_by.iter().any(|&(s, until, _)| gt < until && !f.units[s].dead() && f.can_see(a, s))
            || unit.source_fear.iter().any(|&(s, _, _)| !f.units[s].dead() && f.can_see(a, s));
        g[gi!("actor_fear_disadvantage")] = b(feared);
        g[gi!("actor_cursed")] = b(unit.cursed);
    }
    let mut cursed = [0i32; 2];
    for (i, u) in f.units.iter().enumerate() {
        if u.cursed && !u.dead() {
            cursed[cx.enemy(i) as usize] += 1;
        }
    }
    g[gi!("ally_cursed_div4")] = cursed[0] as f32 / 4.0;
    g[gi!("enemy_cursed_div4")] = cursed[1] as f32 / 4.0;
}


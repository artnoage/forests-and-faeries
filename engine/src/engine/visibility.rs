use crate::content::{Ability, SpellId, Template};
use crate::effects::EffKey;
use crate::map::{distance, within_melee, Bits, Grid, Pos};

use super::state::{Fight, St, UnitCells};

impl Fight {
    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------

    #[inline]
    pub fn current(&self) -> usize {
        self.order[self.turn_idx]
    }

    #[inline]
    pub fn opposing(&self, a: usize, b: usize) -> bool {
        self.units[a].team != self.units[b].team
    }

    #[inline]
    pub fn effective_token_size(&self, u: usize) -> u8 {
        if !self.any_large {
            return 1;
        }
        let base = self.units[u].t.token_size;
        if self.rule_version >= 37 && base > 1 && self.units[u].squeezed() {
            base - 1
        } else {
            base
        }
    }

    #[inline]
    pub fn unit_cells_at(&self, u: usize, anchor: Pos) -> UnitCells {
        UnitCells::new(anchor, self.effective_token_size(u))
    }

    #[inline]
    pub fn unit_cells(&self, u: usize) -> UnitCells {
        UnitCells::new(self.units[u].pos, self.effective_token_size(u))
    }

    #[inline]
    pub fn unit_occupies(&self, u: usize, p: Pos) -> bool {
        if !self.any_large {
            return self.units[u].pos == p;
        }
        self.unit_occupies_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn unit_occupies_multisquare(&self, u: usize, p: Pos) -> bool {
        let unit = &self.units[u];
        let s = i32::from(self.effective_token_size(u));
        if s == 1 {
            unit.pos == p
        } else {
            p.0 >= unit.pos.0 && p.0 < unit.pos.0 + s && p.1 >= unit.pos.1 && p.1 < unit.pos.1 + s
        }
    }

    /// Terrain-only footprint check (`s x s` in bounds and passable: walls block
    /// everyone unless incorporeal, chasms block non-flyers).
    #[inline]
    pub(crate) fn footprint_terrain_clear_size(&self, u: usize, anchor: Pos, s: i32) -> bool {
        if anchor.0 < 0 || anchor.1 < 0 || anchor.0 + s > self.grid.w || anchor.1 + s > self.grid.h {
            return false;
        }
        if self.incorporeal(u) {
            return true;
        }
        let fly = self.units[u].t.fly;
        for ox in 0..s {
            for oy in 0..s {
                let blocked = if fly {
                    self.grid.is_wall(anchor.0 + ox, anchor.1 + oy)
                } else {
                    self.grid.is_blocked(anchor.0 + ox, anchor.1 + oy)
                };
                if blocked {
                    return false;
                }
            }
        }
        true
    }

    /// Wall-only footprint check (`s x s` in bounds and wall-free unless incorporeal),
    /// for diagonal corner clearance (chasms do not fill their space).
    #[inline]
    pub(crate) fn footprint_wall_clear(&self, u: usize, anchor: Pos) -> bool {
        let s = i32::from(self.units[u].t.token_size);
        if anchor.0 < 0 || anchor.1 < 0 || anchor.0 + s > self.grid.w || anchor.1 + s > self.grid.h {
            return false;
        }
        if self.incorporeal(u) {
            return true;
        }
        for ox in 0..s {
            for oy in 0..s {
                if self.grid.is_wall(anchor.0 + ox, anchor.1 + oy) {
                    return false;
                }
            }
        }
        true
    }

    #[inline]
    pub(crate) fn footprint_terrain_clear(&self, u: usize, anchor: Pos) -> bool {
        self.footprint_terrain_clear_size(u, anchor, i32::from(self.units[u].t.token_size))
    }

    #[inline]
    pub(crate) fn unit_can_pass_other(&self, mover: usize, other: usize) -> bool {
        if self.incorporeal(mover) || other == mover || !self.opposing(other, mover) || self.units[other].incapacitated() {
            return true;
        }
        if self.creature_space_rules && self.units[other].t.size == "tiny" {
            return true;
        }
        self.units[other].t.size_rank.abs_diff(self.units[mover].t.size_rank) >= 2
    }

    /// Light level at `pos` (0 = Darkness, 1 = Dim Light, 2 = Bright Light),
    /// including 10-ft Dim Light shed by creatures outlined by `Faerie Fire` or
    /// `Starry Wisp` (SRD 5.2.1, rules v18+).
    pub fn effective_light_level(&self, pos: Pos) -> u8 {
        let mut base = self.grid.light_level(pos);
        if self.rule_version >= 37 && base < 2 {
            base = base.max(self.r34_sacred_weapon_light(pos));
            // SRD 5.2.1 p. 156: Produce Flame sheds Bright Light 20 ft (4 sq), Dim Light +20 ft (8 sq).
            for source in 0..self.units.len() {
                if !self.units[source].dead() && self.druid_state(source).is_some_and(|s| s.produce_flame) {
                    for origin in self.unit_cells(source) {
                        let d = self.square_distance(origin, pos);
                        if d <= 8 && self.clear_effect(origin, pos) {
                            base = base.max(if d <= 4 { 2 } else { 1 });
                            if base == 2 { break; }
                        }
                    }
                    if base == 2 { break; }
                }
            }
        }
        if self.rule_version >= 37 && base < 2 && (0..self.units.len()).any(|unit| {
            !self.units[unit].dead() && self.has_effect(unit, EffKey::ShiningSmite)
                && self.unit_cells(unit).any(|origin| {
                    self.square_distance(origin, pos) <= 1 && self.clear_effect(origin, pos)
                })
        }) {
            return 2;
        }
        if base >= 1 || self.rule_version < 37 {
            return base;
        }
        let lit = (0..self.units.len()).any(|o| {
            !self.units[o].dead()
                && (self.has_effect(o, EffKey::FaerieFire) || self.has_effect(o, EffKey::StarryWisp))
                && self.dist_to_square(o, pos) * 5 <= 10
        });
        if lit { 1 } else { 0 }
    }

    /// Check the effect path and the observer's senses at the target square (`Map.can_see_square`).
    #[inline]
    pub(crate) fn sees_lit_square(&self, observer: usize, pos: Pos) -> bool {
        if !self.any_large {
            let u = &self.units[observer];
            if self.rule_version >= 17 && self.grid.in_bounds(pos.0, pos.1) && self.effective_light_level(pos) == 0 {
                let senses = u.t.darkvision.max(u.t.blindsight).max(u.t.truesight);
                if self.square_distance(u.pos, pos) * 5 > senses { return false; }
            }
            return self.clear_sight(u.pos, pos);
        }
        self.sees_lit_square_multisquare(observer, pos)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn sees_lit_square_multisquare(&self, observer: usize, pos: Pos) -> bool {
        let u = &self.units[observer];
        if self.effective_token_size(observer) == 1 {
            if self.rule_version >= 17 && self.grid.in_bounds(pos.0, pos.1) && self.effective_light_level(pos) == 0 {
                let senses = u.t.darkvision.max(u.t.blindsight).max(u.t.truesight);
                if self.square_distance(u.pos, pos) * 5 > senses { return false; }
            }
            return self.clear_sight(u.pos, pos);
        }
        if self.unit_occupies(observer, pos) {
            return true;
        }
        let mut has_los = false;
        let mut sighting_dist = 0;
        for p1 in self.unit_cells(observer) {
            if !self.grid.in_bounds(p1.0, p1.1) {
                continue;
            }
            if self.clear_sight(p1, pos) {
                has_los = true;
                sighting_dist = self.square_distance(p1, pos);
            }
        }
        if !has_los {
            return false;
        }
        if self.rule_version >= 17 && self.grid.in_bounds(pos.0, pos.1) && self.effective_light_level(pos) == 0 {
            let senses = u.t.darkvision.max(u.t.blindsight).max(u.t.truesight);
            if sighting_dist * 5 > senses {
                return false;
            }
        }
        true
    }

    #[inline]
    pub(crate) fn units_clear_sight(&self, a: usize, b: usize) -> bool {
        if !self.any_large {
            return self.clear_sight(self.units[a].pos, self.units[b].pos);
        }
        self.units_clear_sight_multisquare(a, b)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn units_clear_sight_multisquare(&self, a: usize, b: usize) -> bool {
        if self.effective_token_size(a) == 1 && self.effective_token_size(b) == 1 {
            return self.clear_sight(self.units[a].pos, self.units[b].pos);
        }
        for p1 in self.unit_cells(a) {
            if !self.grid.in_bounds(p1.0, p1.1) { continue; }
            for p2 in self.unit_cells(b) {
                if !self.grid.in_bounds(p2.0, p2.1) { continue; }
                if self.clear_sight(p1, p2) {
                    return true;
                }
            }
        }
        false
    }

    #[inline]
    pub(crate) fn sees_hider_clearly(&self, observer: usize, hider: usize) -> bool {
        if !self.any_large {
            let pos = self.units[hider].pos;
            if self.rule_version < 17 { return self.sees_lit_square(observer, pos); }
            return self.effective_light_level(pos) > 0 && self.sees_lit_square(observer, pos)
                && self.grid.corner_wall_grade(self.units[observer].pos, pos) < 3;
        }
        self.sees_hider_clearly_multisquare(observer, hider)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn sees_hider_clearly_multisquare(&self, observer: usize, hider: usize) -> bool {
        let oa = self.effective_token_size(observer);
        let ob = self.effective_token_size(hider);
        if oa == 1 && ob == 1 {
            let pos = self.units[hider].pos;
            if self.rule_version < 17 { return self.sees_lit_square(observer, pos); }
            return self.effective_light_level(pos) > 0 && self.sees_lit_square(observer, pos)
                && self.grid.corner_wall_grade(self.units[observer].pos, pos) < 3;
        }
        if self.rule_version < 17 {
            return self.unit_cells(hider).any(|pos| self.sees_lit_square(observer, pos));
        }
        for p1 in self.unit_cells(observer) {
            if !self.grid.in_bounds(p1.0, p1.1) { continue; }
            for p2 in self.unit_cells(hider) {
                if !self.grid.in_bounds(p2.0, p2.1) { continue; }
                if self.effective_light_level(p2) > 0
                    && self.clear_sight(p1, p2)
                    && self.grid.corner_wall_grade(p1, p2) < 3
                {
                    return true;
                }
            }
        }
        false
    }

    pub(crate) fn reveal_exposed_hiders(&mut self) {
        if self.rule_version < 17 { return; }
        for hider in 0..self.units.len() {
            if !self.units[hider].hidden() { continue; }
            let exposed = (0..self.units.len()).any(|observer| self.opposing(observer, hider)
                && self.units[observer].conscious() && self.sees_hider_clearly(observer, hider));
            if exposed {
                self.units[hider].break_stealth();
                self.emit_web(crate::web_events::WebEv::HiddenFound { target: hider });
            }
        }
    }

    /// Active prepared/known spells for `u`, preserving `curogana`'s legacy
    /// `Burning Hands` spell on `rule_version < 18` so recorded parity/golden
    /// suites stay 100% deterministic.
    pub fn effective_spells(&self, u: usize) -> Vec<SpellId> {
        let Some(caster) = self.units[u].t.caster.as_ref() else {
            return Vec::new();
        };
        let legacy_curogana = crate::special::is_legacy_curogana_burning_hands(&self.units[u].t, self.rule_version);
        caster
            .spells
            .iter()
            .map(|&sp| {
                if legacy_curogana && sp == SpellId::SeeInvisibility {
                    SpellId::BurningHands
                } else {
                    sp
                }
            })
            .collect()
    }

    #[inline]
    pub fn can_see(&self, a: usize, b: usize) -> bool {
        if a == b {
            return true;
        }
        if !self.fog_clouds.is_empty() && (self.in_fog_cloud(self.units[a].pos) || self.in_fog_cloud(self.units[b].pos)) {
            let sense = self.units[a].t.blindsight.max(self.units[a].t.truesight);
            if !(sense > 0 && self.square_distance(self.units[a].pos, self.units[b].pos) * 5 <= sense && self.clear_sight(self.units[a].pos, self.units[b].pos)) {
                return false;
            }
        }
        if !self.any_large {
            if self.units[b].invisible() {
                let negated = self.rule_version >= 37
                    && (self.has_effect(b, EffKey::FaerieFire)
                        || self.has_effect(b, EffKey::StarryWisp)
                        || (self.rule_version >= 37 && self.has_effect(b, EffKey::ShiningSmite))
                        || self.has_effect(a, EffKey::SeeInvisibility));
                if !negated {
                    let sense = self.units[a].t.blindsight.max(self.units[a].t.truesight);
                    if !(sense > 0 && self.square_distance(self.units[a].pos, self.units[b].pos) * 5 <= sense && self.clear_sight(self.units[a].pos, self.units[b].pos)) {
                        return false;
                    }
                }
            }
            if let Some(stealth) = self.units[b].hidden_stealth {
                let sense = self.units[a].t.blindsight;
                if self.passive_perception_against(a, b) < stealth && !(sense > 0 && self.square_distance(self.units[a].pos, self.units[b].pos) * 5 <= sense) {
                    return false;
                }
            }
            return self.sees_lit_square(a, self.units[b].pos);
        }
        self.can_see_multisquare(a, b)
    }

    /// Multi-square `Map.can_see` mirror (`natural20/map.py:2116-2195`): iterates
    /// `entity_1_squares x entity_2_squares` (`ox` outer, `oy` inner), takes max
    /// illumination across visible pairs, and overwrites `sighting_distance` with
    /// the last visible pair (tracked as item #3 in `NATURAL20_ISSUES_FOR_JOSEPH.md`).
    #[cold]
    #[inline(never)]
    pub(super) fn can_see_multisquare(&self, a: usize, b: usize) -> bool {
        if self.effective_token_size(a) == 1 && self.effective_token_size(b) == 1 {
            if self.units[b].invisible() {
                let negated = self.rule_version >= 37
                    && (self.has_effect(b, EffKey::FaerieFire)
                        || self.has_effect(b, EffKey::StarryWisp)
                        || (self.rule_version >= 37 && self.has_effect(b, EffKey::ShiningSmite))
                        || self.has_effect(a, EffKey::SeeInvisibility));
                if !negated {
                    let sense = self.units[a].t.blindsight.max(self.units[a].t.truesight);
                    if !(sense > 0 && self.dist(a, b) * 5 <= sense && self.clear_sight(self.units[a].pos, self.units[b].pos)) {
                        return false;
                    }
                }
            }
            if let Some(stealth) = self.units[b].hidden_stealth {
                let sense = self.units[a].t.blindsight;
                if self.passive_perception_against(a, b) < stealth && !(sense > 0 && self.dist(a, b) * 5 <= sense) {
                    return false;
                }
            }
            return self.sees_lit_square(a, self.units[b].pos);
        }
        if let Some(stealth) = self.units[b].hidden_stealth {
            let sense = self.units[a].t.blindsight;
            if self.passive_perception_against(a, b) < stealth && !(sense > 0 && self.dist(a, b) * 5 <= sense) {
                return false;
            }
        }
        let mut has_los = false;
        let mut max_light = 0u8;
        let mut sighting_dist = 0i32;
        for p1 in self.unit_cells(a) {
            if !self.grid.in_bounds(p1.0, p1.1) { continue; }
            for p2 in self.unit_cells(b) {
                if !self.grid.in_bounds(p2.0, p2.1) { continue; }
                if !self.clear_sight(p1, p2) { continue; }
                has_los = true;
                max_light = max_light.max(self.effective_light_level(p2));
                sighting_dist = self.square_distance(p1, p2);
            }
        }
        if !has_los {
            return false;
        }
        let dist_ft = sighting_dist * 5;
        let ua = &self.units[a];
        if self.units[b].invisible() {
            let negated = self.rule_version >= 37
                && (self.has_effect(b, EffKey::FaerieFire)
                    || self.has_effect(b, EffKey::StarryWisp)
                        || (self.rule_version >= 37 && self.has_effect(b, EffKey::ShiningSmite))
                    || self.has_effect(a, EffKey::SeeInvisibility));
            if !negated {
                let sense = ua.t.blindsight.max(ua.t.truesight);
                if !(sense > 0 && dist_ft <= sense) {
                    return false;
                }
            }
        }
        if self.rule_version >= 17 && max_light == 0 {
            let senses = ua.t.darkvision.max(ua.t.blindsight).max(ua.t.truesight);
            if dist_ft > senses {
                return false;
            }
        }
        true
    }

    /// True if `u` has the Restrained condition (direct status or `restrained_override`, e.g. Entangle).
    pub fn is_restrained(&self, u: usize) -> bool {
        self.units[u].has(St::Restrained) || self.has_effect(u, EffKey::RestrainedOverride)
    }

    /// True if `u` is currently charmed by `charmer` (non-expired, charmer alive).
    pub fn is_charmed_by(&self, u: usize, charmer: usize) -> bool {
        let gt = self.gt();
        self.units[u].charmed_by.iter().any(|c| {
            c.source == charmer
                && c.until.map_or(true, |x| gt < x)
                && !self.units[charmer].dead()
        })
    }

    /// True if `u` is actively lured by a living, non-incapacitated Harpy's Luring Song.
    pub fn is_lured(&self, u: usize) -> bool {
        let Some((harpy, _, _)) = self.units[u].lured_by else { return false };
        let h = &self.units[harpy];
        if h.dead() || h.incapacitated() {
            return false;
        }
        h.concentration
            .is_some_and(|c| matches!(self.objs[c as usize].kind, crate::effects::ObjKind::LuringSong { .. }))
    }

    /// True when `u` is lured and physically able to move toward the Harpy.
    pub fn can_lure_move(&self, u: usize) -> bool {
        if !self.is_lured(u) || self.units[u].dead() {
            return false;
        }
        let unit = &self.units[u];
        !(unit.has(St::Unconscious) || unit.has(St::Dead) || unit.has(St::Paralyzed))
    }

    /// True when moving while grappling slows `u` (not `abduct`, target non-Tiny and within 1 size).
    pub fn drag_penalty(&self, u: usize) -> bool {
        let unit = &self.units[u];
        if !unit.is_grappling() || unit.t.abduct {
            return false;
        }
        let my_rank = unit.t.size_rank as i32;
        unit.grappling.iter().any(|&t| {
            let tr = self.units[t].t.size_rank as i32;
            tr > 0 && (tr - my_rank) >= -1
        })
    }

    /// True if `p` is inside an active `Entangle` difficult-terrain zone.
    pub fn is_entangle_square(&self, p: Pos) -> bool {
        let gt = self.gt();
        let r22 = self.rule_version >= 37;
        self.objs.iter().any(|o| {
            !o.ended
                && match &o.kind {
                    crate::effects::ObjKind::Entangle { squares, expires_at, .. } => {
                        (if r22 { gt <= *expires_at } else { gt < *expires_at }) && squares.contains(&p)
                    }
                    crate::effects::ObjKind::SpikeGrowth { squares, expires_at } if self.rule_version >= 37 => {
                        gt <= *expires_at && squares.contains(&p)
                    }
                    _ => false,
                }
        })
    }

    #[inline]
    pub(crate) fn footprint_chebyshev(pa: Pos, sa: i32, pb: Pos, sb: i32) -> i32 {
        let dx = (pb.0 - (pa.0 + sa - 1)).max(pa.0 - (pb.0 + sb - 1)).max(0);
        let dy = (pb.1 - (pa.1 + sa - 1)).max(pa.1 - (pb.1 + sb - 1)).max(0);
        dx.max(dy)
    }

    #[inline]
    pub fn dist(&self, a: usize, b: usize) -> i32 {
        if !self.any_large {
            return self.square_distance(self.units[a].pos, self.units[b].pos);
        }
        self.dist_multisquare(a, self.units[a].pos, b)
    }

    #[inline]
    pub fn dist_at(&self, a: usize, anchor_a: Pos, b: usize) -> i32 {
        if !self.any_large {
            return self.square_distance(anchor_a, self.units[b].pos);
        }
        self.dist_multisquare(a, anchor_a, b)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn dist_multisquare(&self, a: usize, anchor_a: Pos, b: usize) -> i32 {
        let sa = self.effective_token_size(a);
        let ub = &self.units[b];
        let sb = self.effective_token_size(b);
        if sa == 1 && sb == 1 {
            return self.square_distance(anchor_a, ub.pos);
        }
        if self.rule_version >= 17 {
            return Self::footprint_chebyshev(anchor_a, i32::from(sa), ub.pos, i32::from(sb));
        }
        let mut best = i32::MAX;
        for ca in UnitCells::new(anchor_a, sa) {
            for cb in UnitCells::new(ub.pos, sb) {
                best = best.min(distance(ca, cb));
            }
        }
        best
    }

    #[inline]
    pub fn dist_to_square(&self, u: usize, p: Pos) -> i32 {
        if !self.any_large {
            return self.square_distance(self.units[u].pos, p);
        }
        self.dist_to_square_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn dist_to_square_multisquare(&self, u: usize, p: Pos) -> i32 {
        let unit = &self.units[u];
        let s = self.effective_token_size(u);
        if s == 1 {
            return self.square_distance(unit.pos, p);
        }
        if self.rule_version >= 17 {
            return Self::footprint_chebyshev(unit.pos, i32::from(s), p, 1);
        }
        UnitCells::new(unit.pos, s).map(|c| distance(c, p)).min().unwrap_or(0)
    }

    /// SRD square-grid ranges count the shortest sequence of adjacent squares.
    #[inline]
    pub fn square_distance(&self, a: Pos, b: Pos) -> i32 {
        if self.rule_version >= 17 { (a.0 - b.0).abs().max((a.1 - b.1).abs()) } else { distance(a, b) }
    }

    #[inline]
    pub(crate) fn within_reach(&self, a: Pos, b: Pos, feet: i32) -> bool {
        if self.rule_version >= 17 { self.square_distance(a, b) * 5 <= feet } else { within_melee(a, b, feet) }
    }

    #[inline]
    pub(crate) fn within_reach_at(&self, a: usize, anchor_a: Pos, b: usize, feet: i32) -> bool {
        if !self.any_large {
            return self.within_reach(anchor_a, self.units[b].pos, feet);
        }
        self.within_reach_at_multisquare(a, anchor_a, b, feet)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn within_reach_at_multisquare(&self, a: usize, anchor_a: Pos, b: usize, feet: i32) -> bool {
        if self.effective_token_size(a) == 1 && self.effective_token_size(b) == 1 {
            return self.within_reach(anchor_a, self.units[b].pos, feet);
        }
        self.dist_multisquare(a, anchor_a, b) * 5 <= feet
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn within_reach_footprints(&self, a: Pos, sa: u8, b: Pos, sb: u8, feet: i32) -> bool {
        if !self.any_large || (sa == 1 && sb == 1) {
            return self.within_reach(a, b, feet);
        }
        if self.rule_version >= 17 {
            Self::footprint_chebyshev(a, i32::from(sa), b, i32::from(sb)) * 5 <= feet
        } else {
            UnitCells::new(a, sa)
                .any(|ca| UnitCells::new(b, sb).any(|cb| within_melee(ca, cb, feet)))
        }
    }

    /// Minimum retained engine rule version required by a creature template.
    /// Any post-Rule-17 template (multi-square Large/Huge, L4–L5 classes, Rogue,
    /// Druid, Paladin, Monk, Warlock, Ranger) requires rule 37, or the template's
    /// own `min_rule_version` when that is later.
    #[inline]
    pub fn min_rule_version_for_template(t: &Template) -> i32 {
        let needs_current = t.ranger_level > 0
            || t.hunters_lore
            || t.hunters_prey.is_some()
            || t.warlock_level > 0
            || t.agonizing_blast
            || t.repelling_blast
            || t.dark_ones_blessing
            || t.monk_level > 0
            || t.martial_arts
            || t.flurry_of_blows
            || t.deflect_attacks
            || t.stunning_strike
            || t.lay_on_hands_max > 0
            || t.divine_sense
            || t.archery
            || t.two_weapon_fighting
            || t.druid_level > 0
            || t.bloodied_fury
            || t.sneak_attack_dice > 0
            || t.cunning_action
            || t.steady_aim
            || t.fast_hands
            || t.cunning_strike
            || t.uncanny_dodge
            || t.adrenaline_rush_uses > 0
            || t.relentless_endurance
            || t.aversion_to_fire
            || t.berserk
            || t.lightning_absorption
            || t.sear_undead
            || t.font_of_inspiration
            || t.fast_movement
            || (t.pc && (t.barbarian_level >= 4 || t.fighter_level >= 4))
            || t.extra_attacks > 1
            || t.tactical_shift
            || t.token_size > 1
            || t.attacks.iter().any(|a| {
                a.charge.is_some()
                    || a.vex
                    || a.slow
                    || a.nick
                    || a.homunculus_bite_dc.is_some()
                    || a.on_hit.iter().any(|o| matches!(o, crate::content::OnHit::Prone { .. }))
            })
            || t.caster.as_ref().is_some_and(|c| {
                c.slots[3] > 0
                    || (t.pc && t.level >= 4)
                    || c.spells.iter().chain(c.reaction_spells.iter()).any(|&s| {
                        s.is_post_hit_smite()
                            || matches!(
                                s,
                                SpellId::HuntersMark
                                    | SpellId::EnsnaringStrike
                                    | SpellId::SpikeGrowth
                                    | SpellId::Silence
                                    | SpellId::PassWithoutTrace
                                    | SpellId::EldritchBlast
                                    | SpellId::Hex
                                    | SpellId::HellishRebuke
                                    | SpellId::FalseLife
                                    | SpellId::Heroism
                                    | SpellId::DivineFavor
                                    | SpellId::MagicWeapon
                                    | SpellId::FindSteed
                                    | SpellId::Shillelagh
                                    | SpellId::ProduceFlame
                                    | SpellId::IceKnife
                                    | SpellId::Longstrider
                                    | SpellId::Barkskin
                                    | SpellId::HoldPerson
                                    | SpellId::ProtectionFromPoison
                                    | SpellId::CallLightning
                                    | SpellId::MistyStep
                                    | SpellId::ShockingGrasp
                                    | SpellId::Sleep
                                    | SpellId::FogCloud
                                    | SpellId::Fireball
                                    | SpellId::LightningBolt
                                    | SpellId::MassHealingWord
                                    | SpellId::Revivify
                                    | SpellId::HypnoticPattern
                                    | SpellId::BeaconOfHope
                                    | SpellId::ProtectionFromEnergy
                            )
                    })
            })
            || t.min_rule_version >= 37;
        if needs_current {
            t.min_rule_version.max(37)
        } else {
            1
        }
    }

    /// Validate that `version` is retained and every unit in this fight is supported by it.
    pub fn validate_rule_version(&self, version: i32) -> Result<(), String> {
        super::check_retained_rule_version(version)?;
        for u in &self.units {
            let min = Self::min_rule_version_for_template(&u.t);
            if version < min {
                return Err(format!(
                    "{} ({}) requires rule_version >= {min}, got {version}",
                    u.id, u.t.id
                ));
            }
        }
        Ok(())
    }

    #[inline]
    pub fn token_at(&self, p: Pos) -> Option<usize> {
        if !self.grid.in_bounds(p.0, p.1) {
            return None;
        }
        let top = self.occ[self.grid.index(p.0, p.1)]? as usize;
        if self.rule_version >= 17 && self.units[top].dead() {
            return self.token_at_live_fallback(p);
        }
        Some(top)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn token_at_live_fallback(&self, p: Pos) -> Option<usize> {
        if !self.any_large {
            self.units.iter().position(|unit| unit.pos == p && !unit.dead())
        } else {
            self.units.iter().enumerate().position(|(i, unit)| !unit.dead() && self.unit_occupies(i, p))
        }
    }

    pub fn rule_version(&self) -> i32 {
        self.rule_version
    }

    /// Select the recorded combat rules before initiative or any controller choice.
    /// Panics if a retired intermediate rule version is passed directly.
    pub fn set_rule_version(&mut self, version: i32) {
        if let Err(msg) = super::check_retained_rule_version(version) {
            panic!("{msg}");
        }
        if !self.started {
            for unit in &mut self.units {
                unit.reaction = i32::from(version >= 17);
            }
        }
        self.champion_moves_enabled = version >= 17;
        self.creature_space_rules = version >= 17;
        self.rule_version = version;
        self.sync_sight_grid();
    }

    /// The map's sight rays follow the retained rule versions: symmetric from
    /// rule 17+, canonical Bresenham ray from rule 37.
    pub(crate) fn sync_sight_grid(&mut self) {
        let version = self.rule_version;
        let sym = version >= 17;
        let canon = version >= 37;
        if self.grid.symmetric_sight != sym || self.grid.canonical_sight != canon {
            self.grid = Grid::shared_for_sight(&self.grid.rows, sym, canon).expect("validated map");
        }
    }

    /// SRD cover is directional. Cover sources never add their bonuses together.
    pub fn cover_bonus_from(&self, origin: Pos, target: usize) -> i32 {
        self.known_cover(None, origin, target, 0)
    }

    pub fn cover_bonus_between(&self, src: usize, target: usize) -> i32 {
        self.known_cover_from_unit(src, target, 0)
    }

    #[inline]
    pub(super) fn single_pair_cover(&self, origin: Pos, pos: Pos, hidden: u32, ignore_src: Option<usize>, ignore_tgt: Option<usize>) -> i32 {
        let exclude_self = self.rule_version >= 37;
        let grade = self.grid.corner_cover_grade(origin, pos, |p| {
            self.token_at(p).is_some_and(|u| {
                hidden & (1 << u) == 0
                    && (!exclude_self || (Some(u) != ignore_src && Some(u) != ignore_tgt))
            })
        });
        // Rule 26: `directional_cover` tests `partial_wall_sight` only; the
        // canonical sight ray is no longer implied by it.
        let excluded = if self.rule_version >= 37 { !self.partial_wall_sight(origin, pos) } else { !self.clear_sight(origin, pos) };
        match grade {
            4 if excluded => 0, // Total cover excludes direct targeting.
            3..=4 => 5,
            2 => 2,
            _ => 0,
        }
    }

    /// Mirrors `natural20/utils/ac_utils.py:39-71`:
    /// - rule < 21: returns on the first pair with LOS;
    /// - rule >= 21 (upstream 1a7eeb03): scans every `source_squares x target_squares`
    ///   pair and keeps the greatest cover across all pairs with LOS.
    #[cold]
    #[inline(never)]
    pub(super) fn known_cover_squares(&self, src_cells: UnitCells, src_unit: Option<usize>, target: usize, hidden: u32) -> i32 {
        let mut max_ac = 0;
        for s_pos in src_cells {
            if !self.grid.in_bounds(s_pos.0, s_pos.1) { continue; }
            for t_pos in self.unit_cells(target) {
                if !self.grid.in_bounds(t_pos.0, t_pos.1) { continue; }
                max_ac = max_ac.max(self.single_pair_cover(s_pos, t_pos, hidden, src_unit, Some(target)));
                if self.rule_version < 37 && self.clear_sight(s_pos, t_pos) {
                    return max_ac;
                }
            }
        }
        max_ac
    }

    #[inline]
    /// `src` is the creature attacking from `origin` (Spiritual Weapon: its caster);
    /// its own body never covers the target (`ac_utils.cover_calculation`).
    pub(crate) fn known_cover(&self, src: Option<usize>, origin: Pos, target: usize, hidden: u32) -> i32 {
        if self.rule_version < 17 { return self.known_point_cover(origin, target, hidden); }
        if !self.any_large {
            return self.single_pair_cover(origin, self.units[target].pos, hidden, src, Some(target));
        }
        self.known_cover_multisquare(src, origin, target, hidden)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn known_cover_multisquare(&self, src: Option<usize>, origin: Pos, target: usize, hidden: u32) -> i32 {
        if self.effective_token_size(target) == 1 {
            return self.single_pair_cover(origin, self.units[target].pos, hidden, src, Some(target));
        }
        self.known_cover_squares(UnitCells::new(origin, 1), src, target, hidden)
    }

    #[inline]
    pub(crate) fn known_cover_from_unit(&self, src: usize, target: usize, hidden: u32) -> i32 {
        if self.rule_version < 17 { return self.known_point_cover(self.units[src].pos, target, hidden); }
        if !self.any_large {
            return self.single_pair_cover(self.units[src].pos, self.units[target].pos, hidden, Some(src), Some(target));
        }
        self.known_cover_from_unit_multisquare(src, target, hidden)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn known_cover_from_unit_multisquare(&self, src: usize, target: usize, hidden: u32) -> i32 {
        if self.effective_token_size(src) == 1 && self.effective_token_size(target) == 1 {
            return self.single_pair_cover(self.units[src].pos, self.units[target].pos, hidden, Some(src), Some(target));
        }
        self.known_cover_squares(self.unit_cells(src), Some(src), target, hidden)
    }

    pub(crate) fn known_point_cover(&self, origin: Pos, target: usize, hidden: u32) -> i32 {
        self.known_point_cover_ignoring(origin, target, hidden, None)
    }

    pub(crate) fn known_point_cover_ignoring(&self, origin: Pos, target: usize, hidden: u32, ignore: Option<usize>) -> i32 {
        if self.rule_version < 17 { return 0; }
        let pos = self.units[target].pos;
        let exclude_self = self.rule_version >= 37;
        let (walls, creatures) = self.grid.cover_rays(origin, pos, |p| {
            self.token_at(p).is_some_and(|u| {
                hidden & (1 << u) == 0 && (!exclude_self || (u != target && Some(u) != ignore))
            })
        });
        if self.rule_version >= 37 && !self.clear_effect(origin, pos) {
            return 0;
        }
        if walls == 15 {
            let visible = if self.rule_version >= 17 { self.clear_effect(origin, pos) } else { self.clear_sight(origin, pos) };
            if !visible { return 0; }
        }
        if walls.count_ones() >= 3 { 5 }
        else if (walls | creatures).count_ones() >= 2 { 2 }
        else { 0 }
    }

    pub(crate) fn attack_ac(&self, src: Option<usize>, origin: Pos, target: usize) -> i32 {
        self.armor_class(target) + self.known_cover(src, origin, target, 0)
    }

    pub(crate) fn attack_ac_from_unit(&self, src: usize, target: usize) -> i32 {
        self.armor_class(target) + self.known_cover_from_unit(src, target, 0)
    }

    /// Annotate the roll at resolution, while the target, cover and reaction AC are known.
    pub(crate) fn describe_attack_cover(&self, roll: &mut Option<String>, target: usize, ac: i32, shield: bool) {
        if self.rule_version >= 17 {
            if let Some(text) = roll {
                let cover = ac - self.armor_class(target);
                let effective = ac + if shield { 5 } else { 0 };
                if cover > 0 {
                    text.push_str(&format!(" vs AC {effective} including cover +{cover}"));
                } else if self.rule_version >= 37 {
                    text.push_str(&format!(" vs AC {effective}"));
                }
            }
        }
    }

    pub(crate) fn save_cover(&self, origin: Pos, target: usize, ability: Ability) -> i32 {
        if ability == Ability::Dex { self.cover_bonus_from(origin, target) } else { 0 }
    }

    pub(crate) fn save_cover_from_unit(&self, src: usize, target: usize, ability: Ability) -> i32 {
        if ability == Ability::Dex { self.known_cover_from_unit(src, target, 0) } else { 0 }
    }

    pub(crate) fn point_save_cover(&self, origin: Pos, target: usize, ability: Ability) -> i32 {
        if ability == Ability::Dex { self.known_point_cover(origin, target, 0) } else { 0 }
    }

    pub(crate) fn point_save_cover_ignoring(&self, origin: Pos, target: usize, ability: Ability, ignore: Option<usize>) -> i32 {
        if ability == Ability::Dex { self.known_point_cover_ignoring(origin, target, 0, ignore) } else { 0 }
    }

    pub(crate) fn clear_effect(&self, a: Pos, b: Pos) -> bool {
        if self.rule_version >= 37 {
            if a == b {
                return true;
            }
            if self.grid.is_wall(a.0, a.1)
                || self.grid.is_wall(b.0, b.1)
                || self.grid.corner_wall_grade(a, b) >= 4
            {
                return false;
            }
            return self.grid.los(a, b) || self.grid.wall_cover_mask(a, b) != 15;
        }
        if self.grid.los(a, b) { return true; }
        self.rule_version >= 17 && !self.grid.is_wall(a.0, a.1) && !self.grid.is_wall(b.0, b.1)
            && self.grid.wall_cover_mask(a, b) != 15
    }

    /// `Map.partial_wall_sight(a, b)` (reciprocal): a gap seen from either
    /// end. At Rule 31+, grade 4 (all 16 corner-to-corner rays wall-blocked)
    /// vetoes sight/effect before any quadrant-ray fallback.
    pub(crate) fn partial_wall_sight(&self, a: Pos, b: Pos) -> bool {
        if self.grid.is_wall(a.0, a.1) || self.grid.is_wall(b.0, b.1) {
            return false;
        }
        if self.rule_version >= 37 {
            return self.grid.corner_wall_grade(a, b) < 4;
        }
        self.grid.wall_cover_mask(a, b) != 15
            || self.grid.wall_cover_mask(b, a) != 15
            || self.grid.corner_wall_grade(a, b) < 4
    }

    /// Either creature can look through the same gap. An area has a fixed point of origin.
    pub(crate) fn clear_sight(&self, a: Pos, b: Pos) -> bool {
        if self.rule_version >= 37 {
            return a == b || self.partial_wall_sight(a, b);
        }
        self.clear_effect(a, b) || (self.rule_version >= 17 && self.clear_effect(b, a))
            || (self.rule_version >= 17 && !self.grid.is_wall(a.0, a.1) && !self.grid.is_wall(b.0, b.1)
                && self.grid.corner_wall_grade(a, b) < 4)
    }

    pub(crate) fn incorporeal(&self, u: usize) -> bool {
        self.rule_version >= 17 && self.units[u].t.incorporeal
    }

    #[inline]
    pub(crate) fn step_clears_corner(&self, u: usize, from: Pos, to: Pos) -> bool {
        if !self.any_large {
            return self.incorporeal(u) || self.grid.clears_corner(from, to);
        }
        self.step_clears_corner_multisquare(u, from, to)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn step_clears_corner_multisquare(&self, u: usize, from: Pos, to: Pos) -> bool {
        if self.incorporeal(u) {
            return true;
        }
        if self.units[u].t.token_size == 1 {
            return self.grid.clears_corner(from, to);
        }
        if from.0 == to.0 || from.1 == to.1 {
            return true;
        }
        // `clears_terrain_corner` calls `bidirectionally_passable(..., origin, None, allow_squeeze=False, for_corner=True)`,
        // which checks `origin` as well as both orthogonal neighbors at full footprint size against solid walls only.
        (self.rule_version < 37 || self.footprint_wall_clear(u, from))
            && self.footprint_wall_clear(u, (to.0, from.1))
            && self.footprint_wall_clear(u, (from.0, to.1))
    }

    pub(crate) fn shadow_can_hide(&self, u: usize) -> bool {
        let unit = &self.units[u];
        self.rule_version >= 17 && unit.t.shadow_stealth.is_some() && self.grid.light_level(unit.pos) < 2
    }

    /// `Map.passable(entity, x, y, battle, allow_squeeze)` at an explicit footprint side length `sz`.
    #[cold]
    #[inline(never)]
    pub(crate) fn passable_with_size(&self, u: usize, p: Pos, masked: u32, sz: u8) -> bool {
        if !self.footprint_terrain_clear_size(u, p, i32::from(sz)) {
            return false;
        }
        if self.incorporeal(u) {
            return true;
        }
        for c in UnitCells::new(p, sz) {
            if let Some(o) = self.token_at(c) {
                if (masked & (1 << o)) == 0 && !self.unit_can_pass_other(u, o) {
                    return false;
                }
            }
        }
        true
    }

    /// `movement.requires_squeeze(entity, x, y, map, battle)` (`rule_version >= 21`).
    /// Squeezing only applies when terrain/walls/bounds block the normal footprint,
    /// never because another creature occupies a square in open space (SRD 5.2.1 p. 181).
    #[cold]
    #[inline(never)]
    pub(crate) fn requires_squeeze(&self, u: usize, p: Pos) -> bool {
        let base = self.units[u].t.token_size;
        if self.rule_version < 37 || base <= 1 {
            return false;
        }
        !self.footprint_terrain_clear_size(u, p, i32::from(base))
            && self.passable_with_size(u, p, 0, base - 1)
    }

    /// `Map.passable(entity, x, y, battle, allow_squeeze = rule_version >= 21)`.
    #[inline]
    pub fn passable(&self, u: usize, p: Pos) -> bool {
        if !self.any_large {
            if self.incorporeal(u) { return self.grid.in_bounds(p.0, p.1); }
            let blocked = if self.units[u].t.fly {
                self.grid.is_wall(p.0, p.1)
            } else {
                self.grid.is_blocked(p.0, p.1)
            };
            if blocked {
                return false;
            }
            if let Some(o) = self.token_at(p) {
                if o != u
                    && self.opposing(o, u)
                    && !self.units[o].incapacitated()
                    && !(self.creature_space_rules && self.units[o].t.size == "tiny")
                    && self.units[o].t.size_rank.abs_diff(self.units[u].t.size_rank) < 2
                {
                    return false;
                }
            }
            return true;
        }
        self.passable_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn passable_multisquare(&self, u: usize, p: Pos) -> bool {
        if self.units[u].t.token_size == 1 {
            if self.incorporeal(u) { return self.grid.in_bounds(p.0, p.1); }
            let blocked = if self.units[u].t.fly {
                self.grid.is_wall(p.0, p.1)
            } else {
                self.grid.is_blocked(p.0, p.1)
            };
            if blocked {
                return false;
            }
            if let Some(o) = self.token_at(p) {
                if !self.unit_can_pass_other(u, o) {
                    return false;
                }
            }
            return true;
        }
        self.passable_ignoring_masked(u, p, 0)
    }

    /// Footprint at a proposed step, independent of creatures occupying it.
    /// The mover's current squeeze status describes only the starting square.
    #[inline]
    pub(crate) fn movement_token_size(&self, u: usize, p: Pos) -> u8 {
        let base = self.units[u].t.token_size;
        if self.rule_version >= 37
            && base > 1
            && !self.footprint_terrain_clear_size(u, p, i32::from(base))
        {
            base - 1
        } else {
            base
        }
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn passable_ignoring_masked(&self, u: usize, p: Pos, masked: u32) -> bool {
        self.passable_with_size(u, p, masked, self.movement_token_size(u, p))
    }

    /// `Map.placeable(entity, x, y, battle, squeeze = rule_version >= 21)`.
    #[inline]
    pub fn placeable(&self, u: usize, p: Pos) -> bool {
        if !self.any_large {
            if self.grid.is_chasm(p.0, p.1) || !self.passable(u, p) {
                return false;
            }
            return match self.token_at(p) {
                Some(o) => o == u,
                None => true,
            };
        }
        self.placeable_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn placeable_multisquare(&self, u: usize, p: Pos) -> bool {
        if self.units[u].t.token_size == 1 {
            if self.grid.is_chasm(p.0, p.1) || !self.passable_multisquare(u, p) {
                return false;
            }
            return match self.token_at(p) {
                Some(o) => o == u,
                None => true,
            };
        }
        self.placeable_ignoring_masked(u, p, 0)
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn placeable_with_size(&self, u: usize, p: Pos, masked: u32, sz: u8) -> bool {
        if !self.passable_with_size(u, p, masked, sz) {
            return false;
        }
        for c in UnitCells::new(p, sz) {
            if self.grid.is_chasm(c.0, c.1) {
                return false;
            }
            if let Some(o) = self.token_at(c) {
                if o != u && (masked & (1 << o)) == 0 {
                    return false;
                }
            }
        }
        true
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn placeable_ignoring_masked(&self, u: usize, p: Pos, masked: u32) -> bool {
        let base = self.units[u].t.token_size;
        if self.rule_version < 37 || base <= 1 {
            return self.placeable_with_size(u, p, masked, base);
        }
        let squeeze = !self.footprint_terrain_clear_size(u, p, i32::from(base))
            && self.passable_with_size(u, p, masked, base - 1);
        let sz = if squeeze { base - 1 } else { base };
        self.placeable_with_size(u, p, masked, sz)
    }

    #[inline]
    pub(super) fn difficult_occupant(&self, u: usize, o: usize) -> bool {
        o != u && !self.units[o].dead()
            && (!self.creature_space_rules || (!self.allies(u, o) && self.units[o].t.size != "tiny"))
    }

    /// Occupied or zone difficult terrain under the tape's ruleset (`Map.difficult_terrain`).
    #[inline]
    pub fn difficult(&self, u: usize, p: Pos) -> bool {
        if !self.any_large {
            if self.is_entangle_square(p) {
                return true;
            }
            return match self.token_at(p) {
                Some(o) => self.difficult_occupant(u, o),
                None => false,
            };
        }
        self.difficult_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    pub(super) fn difficult_multisquare(&self, u: usize, p: Pos) -> bool {
        if self.units[u].t.token_size == 1 {
            if self.is_entangle_square(p) {
                return true;
            }
            return match self.token_at(p) {
                Some(o) => self.difficult_occupant(u, o),
                None => false,
            };
        }
        self.difficult_ignoring_masked(u, p, 0)
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn difficult_ignoring_masked(&self, u: usize, p: Pos, masked: u32) -> bool {
        for c in self.unit_cells_at(u, p) {
            if !self.grid.in_bounds(c.0, c.1) || self.unit_occupies(u, c) {
                continue;
            }
            if self.is_entangle_square(c) {
                return true;
            }
            if let Some(o) = self.token_at(c) {
                if (masked & (1 << o)) == 0 && self.difficult_occupant(u, o) {
                    return true;
                }
            }
        }
        false
    }

    /// `Battle.enemy_in_melee_range(source)`.
    pub fn enemy_in_melee_range(&self, s: usize) -> bool {
        for o in 0..self.units.len() {
            if o == s || !self.can_see(s, o) {
                continue;
            }
            let u = &self.units[o];
            if !u.conscious() {
                continue;
            }
            let Some(reach) = u.t.melee_ft else { continue };
            if reach <= 0 {
                continue;
            }
            // distance <= reach / feet_per_grid (float division)
            if self.opposing(s, o) && (self.dist(s, o) as f64) <= reach as f64 / 5.0 {
                return true;
            }
        }
        false
    }

    /// `UndeadArena.enemy_within(entity, squares)` / `GeneralArena.enemy_within` (anchor Chebyshev).
    pub fn enemy_within(&self, s: usize, squares: i32) -> bool {
        let (x, y) = self.units[s].pos;
        self.units.iter().enumerate().any(|(o, u)| {
            o != s
                && u.team != self.units[s].team
                && u.conscious()
                && (u.pos.0 - x).abs().max((u.pos.1 - y).abs()) <= squares
        })
    }

    /// Same component under the A* neighbour rule (a path exists).
    pub fn reachable(&self, a: Pos, b: Pos) -> bool {
        self.grid.reachable(a, b)
    }

    /// Cells counted as difficult terrain for `u`'s pathfinding.
    pub fn occupied_mask(&self, u: usize) -> Bits {
        let mut mask = Bits::new(self.grid.cells());
        for (i, o) in self.occ.iter().enumerate() {
            if let Some(o) = o {
                let o = *o as usize;
                if self.difficult_occupant(u, o) || (self.incorporeal(u) && o != u && !self.units[o].dead()) {
                    mask.set(i);
                }
            }
        }
        if !self.units[u].t.fly {
            let gt = self.gt();
            let r22 = self.rule_version >= 37;
            for obj in &self.objs {
                if !obj.ended {
                    match &obj.kind {
                        crate::effects::ObjKind::Entangle { squares, expires_at, .. }
                            if if r22 { gt <= *expires_at } else { gt < *expires_at } =>
                        {
                            for &(x, y) in squares {
                                if self.grid.in_bounds(x, y) {
                                    mask.set(self.grid.index(x, y));
                                }
                            }
                        }
                        crate::effects::ObjKind::SpikeGrowth { squares, expires_at }
                            if self.rule_version >= 37 && gt <= *expires_at =>
                        {
                            for &(x, y) in squares {
                                if self.grid.in_bounds(x, y) {
                                    mask.set(self.grid.index(x, y));
                                }
                            }
                        }
                        _ => {}
                    }
                }
            }
        }
        mask
    }

}

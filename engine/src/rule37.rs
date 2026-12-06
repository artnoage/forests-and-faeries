//! Rule 37 Ranger mechanics — Hunter subclass, levels 1–5 (SRD 5.2.1, pp. 57–61, 128, 141, 162, 164).
//!
//! Strictly gated on `self.rule_version >= 37` so Rules 1..36 stay byte-identical.

use crate::content::{Ability, Dmg, SpellId};
use crate::effects::{EffKey, HookEv, HookKind, ObjKind};
use crate::engine::{Act, Fight, HitState};
use crate::map::Pos;
use crate::spells::Cast;

/// Hunter L3 Hunter's Prey choice (SRD 5.2.1 p. 61).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum HuntersPrey {
    ColossusSlayer,
    HordeBreaker,
}

/// Per-unit mutable Ranger combat state (lazily allocated only when needed).
#[derive(Clone, Debug, Default)]
pub struct RangerState {
    pub hm_target: Option<usize>,
    /// True once the marked quarry dropped to 0 HP (allows same-turn or later-turn BA transfer, p. 141).
    pub hm_dropped_ready: bool,
    /// `(round, active_turn_unit)` when Colossus Slayer was last used this turn.
    pub colossus_slayer_turn: Option<(i32, usize)>,
    /// Targets attacked with a weapon on the Ranger's current turn (for Horde Breaker).
    pub attacked_turn: Option<(i32, usize)>,
    pub attacked_units: Vec<usize>,
    /// `(round, active_turn_unit)` when Horde Breaker follow-up was used.
    pub horde_breaker_used_turn: Option<(i32, usize)>,
    /// Active Horde Breaker window: `(round, active_turn_unit, atk_idx, eligible_targets)`.
    pub horde_breaker_window: Option<(i32, usize, usize, Vec<usize>)>,
}

/// Resolved post-hit Ensnaring Strike waiting to commit right after the triggering weapon damage.
#[derive(Clone, Debug)]
pub(crate) struct PendingEnsnaringStrike {
    pub slot_level: i32,
    pub dc: i32,
    pub dice: i32,
    pub save_passed: bool,
    pub save_fmt: String,
}

impl Fight {
    /// Lazily access or allocate `RangerState` for `u`.
    pub(crate) fn r37_ranger_state_mut(&mut self, u: usize) -> &mut RangerState {
        self.units[u]
            .ranger_state
            .get_or_insert_with(|| Box::new(RangerState::default()))
    }

    #[inline]
    pub(crate) fn r37_turn_key(&self, fallback: usize) -> (i32, usize) {
        let cur = if self.started && !self.order.is_empty() {
            self.current()
        } else {
            fallback
        };
        (self.round, cur)
    }

    /// True if `caster` currently has an active Hunter's Mark on `target`.
    #[inline]
    pub fn r37_hm_active_on(&self, caster: usize, target: usize) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let Some(rs) = self.units[caster].ranger_state.as_ref() else {
            return false;
        };
        rs.hm_target == Some(target)
            && self.units[caster].concentration.is_some_and(|c| {
                matches!(
                    self.objs.get(c as usize).map(|o| &o.kind),
                    Some(ObjKind::HuntersMark { .. })
                )
            })
    }

    /// Clear `caster`'s Hunter's Mark tracking when concentration ends.
    pub(crate) fn r37_clear_hm(&mut self, caster: usize) {
        if let Some(rs) = self.units[caster].ranger_state.as_mut() {
            rs.hm_target = None;
            rs.hm_dropped_ready = false;
        }
    }

    /// Digest helper: `(marked_target_uid, can_transfer)` if `u` has active Hunter's Mark.
    pub(crate) fn r37_hm_digest(&self, u: usize) -> Option<(String, bool)> {
        if self.rule_version < 37 {
            return None;
        }
        let has_conc = self.units[u].concentration.is_some_and(|id| {
            matches!(
                self.objs.get(id as usize).map(|o| &o.kind),
                Some(ObjKind::HuntersMark { .. })
            )
        });
        if !has_conc {
            return None;
        }
        let rs = self.units[u].ranger_state.as_ref()?;
        let t = rs.hm_target?;
        Some((self.units[t].id.clone(), rs.hm_dropped_ready))
    }

    /// True if `u` can currently use a Bonus Action to transfer Hunter's Mark (same or later turn).
    pub fn r37_can_move_hm(&self, u: usize) -> bool {
        if self.rule_version < 37 || !self.units[u].conscious() || self.units[u].incapacitated() {
            return false;
        }
        if self.units[u].bonus <= 0 {
            return false;
        }
        let has_conc = self.units[u].concentration.is_some_and(|id| {
            matches!(
                self.objs.get(id as usize).map(|o| &o.kind),
                Some(ObjKind::HuntersMark { .. })
            )
        });
        if !has_conc {
            return false;
        }
        let Some(rs) = self.units[u].ranger_state.as_ref() else {
            return false;
        };
        if !rs.hm_dropped_ready {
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

    /// Push all legal `Act::MoveHuntersMark { target }` candidates for `u`.
    pub(crate) fn r37_push_move_hm_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if !self.r37_can_move_hm(u) {
            return;
        }
        for t in 0..self.units.len() {
            if self.units[t].team != self.units[u].team
                && !self.units[t].dead()
                && self.units[t].hp > 0
                && self.feet(u, t) <= 90
                && self.can_see(u, t)
            {
                out.push(Act::MoveHuntersMark { target: t });
            }
        }
    }

    /// Execute `Act::MoveHuntersMark { target }` (Bonus Action, 0 slots, keeps Concentration).
    pub(crate) fn r37_exec_move_hm(&mut self, u: usize, target: usize) {
        self.units[u].bonus = (self.units[u].bonus - 1).max(0);
        let rs = self.r37_ranger_state_mut(u);
        rs.hm_target = Some(target);
        rs.hm_dropped_ready = false;
        if let Some(c) = self.units[u].concentration {
            if let Some(obj) = self.objs.get_mut(c as usize) {
                obj.kind = ObjKind::HuntersMark { target };
                obj.targets = vec![target];
            }
        }
        if self.web_events.is_some() {
            let msg = format!(
                "{} shifts Hunter's Mark to {}.",
                self.units[u].t.name, self.units[target].t.name
            );
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: target,
                message: msg,
            });
        }
    }

    /// Called right after `dropped` transitions from `hp_before > 0` to `hp <= 0` (`!already_down`).
    /// Sets `hm_dropped_ready = true` so the caster can transfer Hunter's Mark via Bonus Action
    /// (including on the same turn if a Bonus Action is available, SRD 5.2.1 p. 141).
    pub(crate) fn r37_on_unit_dropped(&mut self, dropped: usize) {
        if self.rule_version < 37 {
            return;
        }
        for i in 0..self.units.len() {
            if let Some(rs) = self.units[i].ranger_state.as_mut() {
                if rs.hm_target == Some(dropped) {
                    rs.hm_dropped_ready = true;
                }
            }
        }
    }

    /// Cast Hunter's Mark (SRD 5.2.1 p. 141): Bonus Action, 90 ft, Concentration 1h, +1d6 Force on any attack-roll hit.
    pub(crate) fn r37_cast_hunters_mark(&mut self, u: usize, c: &Cast) {
        let Some(&target) = c.targets.first() else { return };
        if let Some(old) = self.units[u].concentration {
            self.dismiss_effect(u, old);
        }
        let obj_id = self.new_obj(
            SpellId::HuntersMark,
            ObjKind::HuntersMark { target },
            u,
            vec![target],
            true,
        );
        self.units[u].concentration = Some(obj_id);
        self.register_effect(u, EffKey::HuntersMark, obj_id, Some(3600));
        let rs = self.r37_ranger_state_mut(u);
        rs.hm_target = Some(target);
        rs.hm_dropped_ready = false;
        if self.web_events.is_some() {
            let msg = format!(
                "{} marks {} with Hunter's Mark.",
                self.units[u].t.name, self.units[target].t.name
            );
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: target,
                message: msg,
            });
        }
    }

    /// Cast Spike Growth (SRD 5.2.1 p. 164): Action, 150 ft, 20-ft radius, Concentration 10m.
    /// Area is Difficult Terrain; every 5-ft step into or within it deals 2d4 Piercing (voluntary & forced).
    pub(crate) fn r37_cast_spike_growth(&mut self, u: usize, c: &Cast) {
        let Some(center) = c.point else { return };
        let squares = self.squares_in_radius(center, 20, false);
        if let Some(old) = self.units[u].concentration {
            self.dismiss_effect(u, old);
        }
        let expires_at = self.gt() + 600;
        let obj_id = self.new_obj(
            SpellId::SpikeGrowth,
            ObjKind::SpikeGrowth {
                squares: squares.clone(),
                expires_at,
            },
            u,
            Vec::new(),
            true,
        );
        self.units[u].concentration = Some(obj_id);
        self.register_effect(u, EffKey::SpikeGrowth, obj_id, Some(600));
        if self.web_events.is_some() {
            let msg = format!(
                "{} sprouts Spike Growth at ({}, {}).",
                self.units[u].t.name, center.0, center.1
            );
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: u,
                message: msg,
            });
        }
    }

    /// Cast Silence (SRD 5.2.1 p. 162): Action, 120 ft, 20-ft radius sphere, Concentration 10m.
    /// Occupants cannot cast spells with a Verbal component, are immune to Thunder damage, and can't hear/speak.
    pub(crate) fn r37_cast_silence(&mut self, u: usize, c: &Cast) {
        let Some(center) = c.point else { return };
        let squares = self.squares_in_radius(center, 20, false);
        if let Some(old) = self.units[u].concentration {
            self.dismiss_effect(u, old);
        }
        let expires_at = self.gt() + 600;
        let obj_id = self.new_obj(
            SpellId::Silence,
            ObjKind::SilenceZone {
                squares: squares.clone(),
                expires_at,
            },
            u,
            Vec::new(),
            true,
        );
        self.units[u].concentration = Some(obj_id);
        self.register_effect(u, EffKey::SilenceZone, obj_id, Some(600));
        self.r37_sync_silence_wards(obj_id);
        if self.web_events.is_some() {
            let msg = format!(
                "{} casts Silence at ({}, {}).",
                self.units[u].t.name, center.0, center.1
            );
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: u,
                message: msg,
            });
        }
    }

    /// True if `p` is inside an active Spike Growth difficult-terrain zone.
    pub fn r37_is_spike_growth_square(&self, p: Pos) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let gt = self.gt();
        self.objs.iter().any(|o| {
            !o.ended
                && match &o.kind {
                    ObjKind::SpikeGrowth { squares, expires_at } => gt <= *expires_at && squares.contains(&p),
                    _ => false,
                }
        })
    }

    /// True if `p` is inside any active Silence sphere.
    pub fn r37_pos_in_silence(&self, p: Pos) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let gt = self.gt();
        self.objs.iter().any(|o| {
            !o.ended
                && match &o.kind {
                    ObjKind::SilenceZone { squares, expires_at } => gt <= *expires_at && squares.contains(&p),
                    _ => false,
                }
        })
    }

    /// True if any square occupied by `u` is inside an active Silence sphere.
    pub fn r37_in_silence(&self, u: usize) -> bool {
        if self.rule_version < 37 {
            return false;
        }
        let pos = self.units[u].pos;
        let sz = i32::from(self.units[u].t.token_size.max(1));
        for dx in 0..sz {
            for dy in 0..sz {
                if self.r37_pos_in_silence((pos.0 + dx, pos.1 + dy)) {
                    return true;
                }
            }
        }
        false
    }

    /// Register `EffKey::ImmunityOverride` (SilenceWard) on every creature currently inside Silence `obj_id`.
    pub(crate) fn r37_sync_silence_wards(&mut self, obj_id: u32) {
        let squares = match self.objs.get(obj_id as usize).map(|o| &o.kind) {
            Some(ObjKind::SilenceZone { squares, .. }) => squares.clone(),
            _ => return,
        };
        let n = self.units.len();
        for i in 0..n {
            if self.units[i].dead() {
                continue;
            }
            let pos = self.units[i].pos;
            let sz = i32::from(self.units[i].t.token_size.max(1));
            let mut inside = false;
            'outer: for dx in 0..sz {
                for dy in 0..sz {
                    if squares.contains(&(pos.0 + dx, pos.1 + dy)) {
                        inside = true;
                        break 'outer;
                    }
                }
            }
            if inside && !self.has_effect(i, EffKey::ImmunityOverride) {
                self.register_effect(i, EffKey::ImmunityOverride, obj_id, None);
            }
        }
    }

    /// Ensure `SilenceWard` is registered on `u` if stepping onto or starting turn in a silenced square.
    pub(crate) fn r37_ensure_silence_ward(&mut self, u: usize) {
        if self.rule_version < 37 || self.units[u].dead() {
            return;
        }
        if !self.r37_in_silence(u) || self.has_effect(u, EffKey::ImmunityOverride) {
            return;
        }
        let gt = self.gt();
        let pos = self.units[u].pos;
        if let Some(oid) = self.objs.iter().enumerate().find_map(|(idx, o)| {
            if o.ended {
                return None;
            }
            match &o.kind {
                ObjKind::SilenceZone { squares, expires_at }
                    if gt <= *expires_at && squares.contains(&pos) =>
                {
                    Some(idx as u32)
                }
                _ => None,
            }
        }) {
            self.register_effect(u, EffKey::ImmunityOverride, oid, None);
        }
    }

    /// Remove `SilenceWard` from all units no longer standing inside any active Silence sphere.
    pub(crate) fn r37_cleanup_silence_wards(&mut self) {
        if self.rule_version < 37 {
            return;
        }
        let n = self.units.len();
        for i in 0..n {
            if !self.r37_in_silence(i) {
                self.units[i]
                    .effects
                    .retain(|(k, _)| *k != EffKey::ImmunityOverride);
                self.units[i].refresh_effect_mask();
                self.units[i]
                    .effect_key_order
                    .retain(|m| *m != crate::effects::MarkSlot::Eff(EffKey::ImmunityOverride));
            }
        }
    }

    /// Fired per 5-ft step (`from -> to`) on BOTH voluntary movement and forced movement (pushes).
    /// Applies 2d4 Piercing from each active Spike Growth zone containing `to`, and updates Silence ward.
    pub(crate) fn r37_on_movement_step(&mut self, u: usize, from: Pos, to: Pos) {
        if self.rule_version < 37 || from == to || self.units[u].dead() {
            return;
        }
        let gt = self.gt();
        let sources: Vec<usize> = self
            .objs
            .iter()
            .filter_map(|o| {
                if o.ended {
                    return None;
                }
                match &o.kind {
                    ObjKind::SpikeGrowth { squares, expires_at }
                        if gt <= *expires_at && squares.contains(&to) =>
                    {
                        Some(o.source)
                    }
                    _ => None,
                }
            })
            .collect();
        for src in sources {
            if self.units[u].dead() {
                break;
            }
            let rolls = self.roll_dice(src, "spells.spike_growth", 2, 4);
            let raw: i32 = rolls.iter().sum();
            let applied = self.take_damage(u, raw, Dmg::Piercing, false, None, Some(src));
            if self.web_events.is_some() {
                let dmg_fmt = crate::web_events::fmt_dice_roll(4, &rolls, 0, false, raw);
                self.emit_web(crate::web_events::WebEv::AttackOutcome {
                    src,
                    tgt: Some(u),
                    src_pos: self.units[src].pos,
                    tgt_pos: to,
                    attack_name: "spike_growth",
                    spell_style: Some("spike_growth"),
                    ranged_weapon: false,
                    hit: true,
                    crit: false,
                    reaction: false,
                    save: None,
                    save_info: None,
                    dt: Some(Dmg::Piercing),
                    raw_damage: raw,
                    applied_damage: applied.unwrap_or(0),
                    resisted: self.damage_resisted(u, Dmg::Piercing),
                    immune: self.damage_immune(u, Dmg::Piercing),
                    vulnerable: self.damage_vulnerable(u, Dmg::Piercing),
                    rage_bonus: 0,
                    atk_roll_fmt: None,
                    dmg_roll_fmt: Some(dmg_fmt),
                });
            }
        }
        if !self.units[u].dead() {
            self.r37_ensure_silence_ward(u);
        }
    }

    /// True if `attacker` has Colossus Slayer available against `target` on this weapon hit.
    #[inline]
    pub fn r37_colossus_slayer_ready(&self, attacker: usize, target: usize, is_weapon: bool) -> bool {
        if self.rule_version < 37 || !is_weapon || attacker == target {
            return false;
        }
        if self.units[attacker].t.ranger_level < 3
            || self.units[attacker].t.hunters_prey != Some(HuntersPrey::ColossusSlayer)
        {
            return false;
        }
        if self.units[target].hp >= self.max_hp_of(target) {
            return false;
        }
        let tk = self.r37_turn_key(attacker);
        self.units[attacker]
            .ranger_state
            .as_ref()
            .is_none_or(|rs| rs.colossus_slayer_turn != Some(tk))
    }

    /// Unified attack-hit damage helper for Rule 37 (handles Hex + Hunter's Mark + Colossus Slayer
    /// in exact Natural20 `attack_util.py` draw order: Hex -> Hunter's Mark -> Colossus Slayer,
    /// combining all damage segments into a single `apply_adjusted_damage` call).
    pub(crate) fn r37_take_attack_damage_with_riders(
        &mut self,
        attacker: usize,
        target: usize,
        dmg: i32,
        dt: Dmg,
        critical: bool,
        is_weapon: bool,
        hit_state: Option<&mut HitState>,
    ) -> Option<i32> {
        let has_hex = self.rule_version >= 37 && self.r36_hex_active_on(attacker, target);
        let has_hm = self.rule_version >= 37 && self.r37_hm_active_on(attacker, target);
        let has_cs = self.r37_colossus_slayer_ready(attacker, target, is_weapon);

        if !has_hex && !has_hm && !has_cs {
            return self.take_damage(target, dmg, dt, critical, hit_state, Some(attacker));
        }

        let n_dice = if critical { 2 } else { 1 };
        let hex_raw = if has_hex {
            let rolls = self.roll_dice(attacker, "spells.hex", n_dice, 6);
            Some(rolls.iter().sum::<i32>())
        } else {
            None
        };
        let hm_raw = if has_hm {
            let rolls = self.roll_dice(attacker, "spells.hunters_mark", n_dice, 6);
            Some(rolls.iter().sum::<i32>())
        } else {
            None
        };
        let cs_raw = if has_cs {
            let tk = self.r37_turn_key(attacker);
            self.r37_ranger_state_mut(attacker).colossus_slayer_turn = Some(tk);
            let rolls = self.roll_dice(attacker, "colossus_slayer", n_dice, 8);
            Some(rolls.iter().sum::<i32>())
        } else {
            None
        };

        if self.rule_version >= 37 && self.try_lightning_absorption(target, dmg, dt) {
            let mut extra_total = 0;
            let mut any_non_immune = false;
            if let Some(h) = hex_raw {
                if let Some(a) = self.adjusted_damage(target, h, Dmg::Necrotic) {
                    extra_total += a;
                    any_non_immune = true;
                }
            }
            if let Some(m) = hm_raw {
                if let Some(a) = self.adjusted_damage(target, m, Dmg::Force) {
                    extra_total += a;
                    any_non_immune = true;
                }
            }
            if let Some(c) = cs_raw {
                if let Some(a) = self.adjusted_damage(target, c, dt) {
                    extra_total += a;
                    any_non_immune = true;
                }
            }
            if !any_non_immune {
                return Some(0);
            }
            return self.apply_adjusted_damage(target, extra_total, dt, critical, hit_state, Some(attacker));
        }

        let was_up = self.units[target].hp > 0;
        // Combine segments per damage type (matching Natural20 damage_event combined riders:
        // Colossus Slayer shares `dt` with primary weapon damage, so Resistance/Immunity applies once).
        let primary_plus_cs = dmg + cs_raw.unwrap_or(0);
        let adj_primary = self.adjusted_damage(target, primary_plus_cs, dt);
        let adj_hex = hex_raw.and_then(|h| self.adjusted_damage(target, h, Dmg::Necrotic));
        let adj_hm = hm_raw.and_then(|m| self.adjusted_damage(target, m, Dmg::Force));
        if adj_primary.is_none() && adj_hex.is_none() && adj_hm.is_none() {
            return None;
        }
        let combined = adj_primary.unwrap_or(0) + adj_hex.unwrap_or(0) + adj_hm.unwrap_or(0);
        let res = self.apply_adjusted_damage(target, combined, dt, critical, hit_state, Some(attacker));
        if self.rule_version >= 37 && was_up && self.units[target].hp <= 0 && self.pending_decision.is_none() {
            self.dispatch_ready_triggers_ex("goes_down", target, None, Some(attacker));
        }
        res
    }

    /// Record a weapon attack on the Ranger's turn and open a Horde Breaker window if eligible
    /// (hit OR miss, once per turn on Ranger's own turn, SRD 5.2.1 p. 61).
    pub(crate) fn r37_record_horde_breaker_attack(
        &mut self,
        src: usize,
        target: usize,
        atk_idx: usize,
        is_reaction: bool,
        is_horde_breaker: bool,
    ) {
        if self.rule_version < 37 || is_reaction {
            return;
        }
        let Some(def) = self.units[src].t.attacks.get(atk_idx) else {
            return;
        };
        if def.name == "unarmed_attack" {
            return;
        }
        let max_range = def.range_max.max(def.range).max(5);
        let cur = if self.started && !self.order.is_empty() {
            self.current()
        } else {
            src
        };
        if cur != src {
            return;
        }
        let tk = (self.round, cur);
        {
            let rs = self.r37_ranger_state_mut(src);
            if rs.attacked_turn != Some(tk) {
                rs.attacked_turn = Some(tk);
                rs.attacked_units.clear();
            }
            if !rs.attacked_units.contains(&target) {
                rs.attacked_units.push(target);
            }
            if is_horde_breaker {
                rs.horde_breaker_used_turn = Some(tk);
                rs.horde_breaker_window = None;
                return;
            }
        }
        if self.units[src].t.ranger_level < 3
            || self.units[src].t.hunters_prey != Some(HuntersPrey::HordeBreaker)
        {
            return;
        }
        if self.units[src]
            .ranger_state
            .as_ref()
            .is_some_and(|rs| rs.horde_breaker_used_turn == Some(tk))
        {
            return;
        }
        if self.units[src].incapacitated() {
            return;
        }
        let attacked: Vec<usize> = self.units[src]
            .ranger_state
            .as_ref()
            .map(|rs| rs.attacked_units.clone())
            .unwrap_or_default();
        let mut cands = Vec::new();
        for foe in 0..self.units.len() {
            if foe == target || self.units[foe].team == self.units[src].team {
                continue;
            }
            if self.units[foe].dead() || self.units[foe].hp <= 0 {
                continue;
            }
            if attacked.contains(&foe) {
                continue;
            }
            if self.feet(target, foe) > 5 || self.feet(src, foe) > max_range || !self.can_see(src, foe) {
                continue;
            }
            cands.push(foe);
        }
        if !cands.is_empty() {
            self.r37_ranger_state_mut(src).horde_breaker_window = Some((tk.0, tk.1, atk_idx, cands));
        }
    }

    /// Push all legal `Act::HordeBreakerAttack { atk, target }` candidates for `u`.
    pub(crate) fn r37_push_horde_breaker_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 || !self.units[u].conscious() || self.units[u].incapacitated() {
            return;
        }
        let tk = self.r37_turn_key(u);
        let Some(rs) = self.units[u].ranger_state.as_ref() else {
            return;
        };
        if rs.horde_breaker_used_turn == Some(tk) {
            return;
        }
        let Some((wr, wu, atk_idx, ref targets)) = rs.horde_breaker_window else {
            return;
        };
        if (wr, wu) != tk {
            return;
        }
        for &t in targets {
            if !self.units[t].dead() && self.units[t].hp > 0 {
                out.push(Act::HordeBreakerAttack { atk: atk_idx, target: t });
            }
        }
    }

    /// Offer post-hit Bonus Action Ensnaring Strike (SRD 5.2.1 p. 128, `WeaponHitSpellOffer`).
    /// Called inside `do_attack` right after damage dice roll, BEFORE damage commits.
    pub(crate) fn r37_offer_ensnaring_strike(
        &mut self,
        src: usize,
        tgt: usize,
        is_weapon: bool,
    ) -> Option<PendingEnsnaringStrike> {
        if self.rule_version < 37 || !is_weapon || src == tgt {
            return None;
        }
        if self.units[src].bonus <= 0 || !self.units[src].conscious() || self.units[src].incapacitated() {
            return None;
        }
        if self.is_raging(src) || self.r37_in_silence(src) || self.spent_slot_this_turn(src) {
            return None;
        }
        let has_es = self.units[src]
            .t
            .caster
            .as_ref()
            .is_some_and(|c| c.reaction_spells.contains(&SpellId::EnsnaringStrike));
        if !has_es {
            return None;
        }
        let mut valid = Vec::new();
        for lvl in 1..self.units[src].slots.len() {
            if self.units[src].slots[lvl] > 0 {
                valid.push(Act::EnsnaringStrike {
                    slot_level: lvl as i32,
                    target: tgt,
                });
            }
        }
        if valid.is_empty() {
            return None;
        }
        let chosen = self.select_reaction(src, valid)?;
        let Act::EnsnaringStrike { slot_level, .. } = chosen else {
            return None;
        };

        // Resolve: spend Bonus Action + slot, break stealth, roll target STR save (Adv if Large+).
        self.units[src].bonus = (self.units[src].bonus - 1).max(0);
        self.units[src].slots[slot_level as usize] -= 1;
        self.units[src].last_slot_turn = Some((self.round, self.turn_idx));
        self.units[src].break_stealth();

        let dc = self.spell_dc_for(src, SpellId::EnsnaringStrike);
        let large_adv = self.units[tgt].t.size_rank >= 3;
        let (save_total, save_fmt) =
            self.save_with_dc(tgt, Ability::Str, dc, large_adv, 0, true, false, false);
        let save_passed = save_total >= dc;
        let dice = 1 + (slot_level - 1).max(0);
        Some(PendingEnsnaringStrike {
            slot_level,
            dc,
            dice,
            save_passed,
            save_fmt,
        })
    }

    /// Commit a resolved post-hit Ensnaring Strike right after the triggering weapon hit damage.
    pub(crate) fn r37_commit_ensnaring_strike(
        &mut self,
        src: usize,
        tgt: usize,
        pending: &PendingEnsnaringStrike,
    ) {
        if pending.save_passed {
            if self.web_events.is_some() {
                let msg = format!(
                    "{} resists {}'s Ensnaring Strike (STR save {} vs DC {}).",
                    self.units[tgt].t.name, self.units[src].t.name, pending.save_fmt, pending.dc
                );
                self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                    src,
                    tgt,
                    message: msg,
                });
            }
            return;
        }
        if self.units[tgt].t.immune_restrained {
            return;
        }
        if let Some(old) = self.units[src].concentration {
            self.dismiss_effect(src, old);
        }
        let obj_id = self.new_obj(
            SpellId::EnsnaringStrike,
            ObjKind::EnsnaringStrike {
                target: tgt,
                dc: pending.dc,
                dice: pending.dice,
            },
            src,
            vec![tgt],
            true,
        );
        self.units[src].concentration = Some(obj_id);
        self.register_effect(tgt, EffKey::RestrainedOverride, obj_id, Some(60));
        self.register_effect(tgt, EffKey::EscapableRestraint, obj_id, Some(60));
        self.register_effect(tgt, EffKey::EnsnaringStrike, obj_id, Some(60));
        self.register_hook(tgt, HookEv::StartOfTurn, HookKind::EnsnaringStrikeStart, obj_id, Some(60));
        if self.web_events.is_some() {
            let msg = format!(
                "{} is Restrained by {}'s Ensnaring Strike (L{}, STR save {} vs DC {}).",
                self.units[tgt].t.name,
                self.units[src].t.name,
                pending.slot_level,
                pending.save_fmt,
                pending.dc
            );
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src,
                tgt,
                message: msg,
            });
        }
    }

    /// Start-of-turn thorny vine damage for Ensnaring Strike (`dice`d6 Piercing).
    pub(crate) fn r37_ensnaring_strike_start_of_turn(&mut self, u: usize, obj_id: u32) {
        if self.units[u].dead() {
            return;
        }
        let Some(obj) = self.objs.get(obj_id as usize) else {
            return;
        };
        if obj.ended {
            return;
        }
        let (src, target, dice) = match obj.kind {
            ObjKind::EnsnaringStrike { target, dice, .. } => (obj.source, target, dice.max(1)),
            _ => return,
        };
        if target != u {
            return;
        }
        let rolls = self.roll_dice(src, "spells.ensnaring_strike", dice, 6);
        let raw: i32 = rolls.iter().sum();
        let applied = self.take_damage(u, raw, Dmg::Piercing, false, None, Some(src));
        if self.web_events.is_some() {
            let dmg_fmt = crate::web_events::fmt_dice_roll(6, &rolls, 0, false, raw);
            self.emit_web(crate::web_events::WebEv::AttackOutcome {
                src,
                tgt: Some(u),
                src_pos: self.units[src].pos,
                tgt_pos: self.units[u].pos,
                attack_name: "ensnaring_strike",
                spell_style: Some("ensnaring_strike"),
                ranged_weapon: false,
                hit: true,
                crit: false,
                reaction: false,
                save: None,
                save_info: None,
                dt: Some(Dmg::Piercing),
                raw_damage: raw,
                applied_damage: applied.unwrap_or(0),
                resisted: self.damage_resisted(u, Dmg::Piercing),
                immune: self.damage_immune(u, Dmg::Piercing),
                vulnerable: self.damage_vulnerable(u, Dmg::Piercing),
                rage_bonus: 0,
                atk_roll_fmt: None,
                dmg_roll_fmt: Some(dmg_fmt),
            });
        }
    }

    /// Hunter's Lore (SRD 5.2.1 p. 61): true while `target` is marked by L3+ Hunter `hunter`'s Hunter's Mark.
    #[inline]
    pub fn r37_hunters_lore_known(&self, hunter: usize, target: usize) -> bool {
        self.rule_version >= 37
            && self.units[hunter].t.ranger_level >= 3
            && self.units[hunter].t.hunters_lore
            && self.r37_hm_active_on(hunter, target)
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

    fn ranger_fight(units: &[&str], pos: &[(i32, i32)], seed: u64) -> Fight {
        let rows = vec!["..........".to_string(); 10];
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let ids: Vec<String> = units.iter().map(|s| s.to_string()).collect();
        let placements: Vec<Placement> = units
            .iter()
            .zip(pos.iter())
            .map(|(id, &(x, y))| Placement {
                id: id.to_string(),
                x,
                y,
            })
            .collect();
        let mut f = Fight::on_map_pool(
            crate::content::PoolRef::from_static(ContentPool::global()),
            grid,
            &ids,
            &placements,
            20,
            Trace::free(seed),
        )
        .unwrap();
        f.rule_version = CURRENT_RULE_VERSION;
        f.started = true;
        f.round = 1;
        f.order = (0..f.units.len()).collect();
        f.turn_idx = 0;
        for i in 0..f.units.len() {
            f.units[i].action = 1;
            f.units[i].bonus = 1;
            f.units[i].reaction = 1;
            f.units[i].movement = f.units[i].t.speed;
        }
        f
    }

    #[test]
    fn r37_hunters_mark_force_rider_and_same_turn_transfer() {
        let mut f = ranger_fight(&["rowan", "skeleton-1", "skeleton-2"], &[(1, 1), (4, 1), (5, 1)], 11);
        let cast = Cast {
            spell: SpellId::HuntersMark,
            at_level: 1,
            free: true,
            targets: vec![1],
            multi: false,
            point: None,
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: None,
        };
        f.do_spell(0, &cast);
        assert!(f.r37_hm_active_on(0, 1));
        assert!(f.r37_hunters_lore_known(0, 1));
        assert_eq!(f.r37_hm_digest(0), Some(("skeleton-1".to_string(), false)));

        // Drop skeleton-1 to 0 HP on the same turn: Hunter's Mark becomes immediately transferable if BA available.
        let mut hs = HitState::default();
        f.r37_take_attack_damage_with_riders(0, 1, 50, Dmg::Piercing, false, true, Some(&mut hs));
        assert_eq!(f.units[1].hp, 0);
        assert_eq!(f.r37_hm_digest(0), Some(("skeleton-1".to_string(), true)));

        // Give Rowan a bonus action (simulating casting HM on a prior turn and killing on this turn).
        f.units[0].bonus = 1;
        assert!(f.r37_can_move_hm(0));
        f.r37_exec_move_hm(0, 2);
        assert!(f.r37_hm_active_on(0, 2));
        assert!(!f.r37_hm_active_on(0, 1));
        assert_eq!(f.units[0].bonus, 0);
    }

    #[test]
    fn r37_colossus_slayer_once_per_turn_injured_only() {
        let mut f = ranger_fight(&["rowan", "wight-1"], &[(1, 1), (4, 1)], 22);
        // Full HP: Colossus Slayer NOT ready.
        assert!(!f.r37_colossus_slayer_ready(0, 1, true));
        // Unarmed strike: NOT ready even when injured.
        f.units[1].hp -= 5;
        assert!(!f.r37_colossus_slayer_ready(0, 1, false));
        // Weapon hit against injured target: ready once per turn.
        assert!(f.r37_colossus_slayer_ready(0, 1, true));
        let hp_before = f.units[1].hp;
        let mut hs = HitState::default();
        f.r37_take_attack_damage_with_riders(0, 1, 1, Dmg::Piercing, false, true, Some(&mut hs));
        assert!(f.units[1].hp <= hp_before - 2, "Colossus Slayer should add 1d8 (>= 1) damage");
        assert!(!f.r37_colossus_slayer_ready(0, 1, true), "once per turn");
    }

    #[test]
    fn r37_spike_growth_voluntary_and_forced_movement() {
        let mut f = ranger_fight(&["rowan_l5", "wight-1"], &[(1, 5), (4, 5)], 33);
        let cast = Cast {
            spell: SpellId::SpikeGrowth,
            at_level: 2,
            free: false,
            targets: vec![],
            multi: false,
            point: Some((6, 5)),
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: None,
        };
        f.do_spell(0, &cast);
        assert!(f.r37_is_spike_growth_square((6, 5)));
        let hp_before = f.units[1].hp;
        // Forced push 2 squares (10 ft) into Spike Growth triggers 2x 2d4 Piercing!
        f.r35_push_away(0, 1, 2);
        assert_eq!(f.units[1].pos, (6, 5));
        assert!(f.units[1].hp <= hp_before - 4, "2 squares of 2d4 piercing >= 4 damage");
    }

    #[test]
    fn r37_silence_blocks_verbal_and_grants_thunder_immunity() {
        let mut f = ranger_fight(&["rowan_l5", "curogana"], &[(1, 5), (5, 5)], 44);
        let cast = Cast {
            spell: SpellId::Silence,
            at_level: 2,
            free: false,
            targets: vec![],
            multi: false,
            point: Some((5, 5)),
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: None,
        };
        f.do_spell(0, &cast);
        assert!(f.r37_in_silence(1));
        assert!(f.damage_immune(1, Dmg::Thunder));
        assert!(!f.can_cast(1, SpellId::Firebolt), "Firebolt has a Verbal component and is blocked by Silence");
        // Dismissing Silence removes thunder immunity and restores Verbal casting.
        let cid = f.units[0].concentration.unwrap();
        f.dismiss_effect(0, cid);
        assert!(!f.r37_in_silence(1));
        assert!(!f.damage_immune(1, Dmg::Thunder));
    }
}

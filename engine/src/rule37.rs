//! Rule 37 Ranger mechanics — Hunter subclass, levels 1–5 (SRD 5.2.1, pp. 57–61, 128, 141, 162, 164).
//!
//! Strictly gated on `self.rule_version >= 37` so Rules 1..36 stay byte-identical.

use crate::content::{Ability, Dmg, SpellId};
use crate::effects::{EffKey, HookEv, HookKind, ObjKind};
use crate::engine::{Act, Fight, HitState};
use crate::map::Pos;
use crate::reactions::{AttackContinuation, DecisionClass, PendingDecision, PendingWindowKind, ReactionOption};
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
    /// Targets attacked on the creature's current turn (for Horde Breaker).
    pub attacked_turn: Option<(i32, usize)>,
    pub attacked_units: Vec<usize>,
    /// `(round, active_turn_unit)` when Horde Breaker follow-up was used.
    pub horde_breaker_used_turn: Option<(i32, usize)>,
    /// Active Horde Breaker window: `(round, active_turn_unit, atk_idx, original_target)`.
    pub horde_breaker_window: Option<(i32, usize, usize, usize)>,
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

pub(crate) enum EnsnaringOffer {
    Declined,
    Pending,
    Cast(PendingEnsnaringStrike),
}

/// How one multi-type hit landed: Hit Points lost to the base damage and to each rider, and the
/// damage taken before Temporary Hit Points.
pub(crate) struct TypedHit {
    pub base_applied: i32,
    pub rider_applied: Vec<i32>,
    pub total: i32,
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

    /// "The target or a creature within reach of it can take an action to make a Strength
    /// (Athletics) check" (Ensnaring Strike, SRD 5.2.1 p. 128). Entangle only lets the creature
    /// itself try (p. 128).
    pub(crate) fn r37_can_free(&self, u: usize, t: usize) -> bool {
        self.rule_version >= 37
            && u != t
            && self.allies(u, t)
            && !self.units[t].dead()
            && self.units[u].action > 0
            && self.units[u].conscious()
            && self.feet(u, t) <= 5
            && self.active_effects(t, EffKey::EscapableRestraint).first()
                .is_some_and(|&obj| matches!(self.objs[obj as usize].kind, ObjKind::EnsnaringStrike { .. }))
    }

    pub(crate) fn r37_free_ally_candidates(&self, u: usize, out: &mut Vec<Act>) {
        out.extend((0..self.units.len()).filter(|&t| self.r37_can_free(u, t)).map(|target| Act::BreakFree { target }));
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
            let msg = "is now marked by {src}'s Hunter's Mark".to_string();
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: target,
                message: msg,
            });
            self.r37_tell_hunters_lore(u, target);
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
        self.r36_replace_concentration(u);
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
            let msg = "is marked by {src}'s Hunter's Mark".to_string();
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: target,
                message: msg,
            });
            self.r37_tell_hunters_lore(u, target);
        }
    }

    /// Cast Spike Growth (SRD 5.2.1 p. 164): Action, 150 ft, 20-ft radius, Concentration 10m.
    /// Area is Difficult Terrain; every 5-ft step into or within it deals 2d4 Piercing (voluntary & forced).
    pub(crate) fn r37_cast_spike_growth(&mut self, u: usize, c: &Cast) {
        let Some(center) = c.point else { return };
        let squares = self.squares_in_radius(center, 20, false);
        self.r36_replace_concentration(u);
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
            let msg = format!("covers the ground around [{}, {}] with Spike Growth", center.0, center.1);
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
        self.r36_replace_concentration(u);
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
            let msg = format!("fills the area around [{}, {}] with Silence", center.0, center.1);
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src: u,
                tgt: u,
                message: msg,
            });
        }
    }

    /// Cast Pass without Trace (SRD 5.2.1 p. 151): Action, Concentration up to 1 hour. The caster
    /// chooses everyone on its side within 30 feet when casting (Natural20 issue #24).
    pub(crate) fn r37_cast_pass_without_trace(&mut self, u: usize) {
        let members: Vec<usize> = (0..self.units.len())
            .filter(|&t| t == u || (self.allies(u, t) && !self.units[t].dead() && self.feet(u, t) <= 30))
            .collect();
        self.r36_replace_concentration(u);
        let obj = self.new_obj(SpellId::PassWithoutTrace, ObjKind::Spell, u, members.clone(), true);
        self.concentration_on(u, obj);
        for &t in &members {
            self.add_casted(u, t, obj, Some(3600));
            self.register_effect(t, EffKey::PassWithoutTrace, obj, Some(3600));
        }
        if self.web_events.is_some() {
            for tgt in members {
                let message = "moves without a trace (+10 to Stealth within 30 ft of {src})".to_string();
                self.emit_web(crate::web_events::WebEv::StatusEffectApplied { src: u, tgt, message });
            }
        }
    }

    /// Bonus to Dexterity (Stealth) checks from Pass without Trace, "while in the aura" (p. 151).
    /// Two castings don't add up (p. 106).
    pub(crate) fn r37_stealth_bonus(&self, u: usize) -> i32 {
        let covered = self.active_effects(u, EffKey::PassWithoutTrace).into_iter().any(|obj| {
            let caster = self.objs[obj as usize].source;
            caster == u || self.feet(caster, u) <= 30
        });
        if covered { 10 } else { 0 }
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

    /// "Entirely inside": Immunity to Thunder damage and Deafened (SRD 5.2.1 p. 162).
    pub(crate) fn r37_entirely_in_silence(&self, u: usize) -> bool {
        let (x, y) = self.units[u].pos;
        let sz = i32::from(self.units[u].t.token_size.max(1));
        self.r37_in_silence(u) && (0..sz).all(|dx| (0..sz).all(|dy| self.r37_pos_in_silence((x + dx, y + dy))))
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

    /// Walk `seg` (which starts on the mover's square) square by square. A creature that drops to
    /// 0 HP on the way stops there: `seg` is cut at that square and the result is true.
    pub(crate) fn r37_walk(&mut self, u: usize, seg: &mut Vec<Pos>) -> bool {
        for i in 1..seg.len() {
            self.move_to(u, seg[i]);
            self.r37_on_movement_step(u, seg[i - 1], seg[i]);
            if !self.units[u].conscious() {
                seg.truncate(i + 1);
                return true;
            }
        }
        false
    }

    /// Zone effects for each square of a push or drag; `trail` starts on the square it left.
    pub(crate) fn r37_forced_steps(&mut self, u: usize, trail: &[Pos]) {
        for step in trail.windows(2) {
            self.r37_on_movement_step(u, step[0], step[1]);
        }
    }

    /// One 5-ft step, willing or forced. Spike Growth (SRD 5.2.1 p. 164): "When a creature moves
    /// into or within the area, it takes 2d4 Piercing damage for every 5 feet it travels." The
    /// ground grows the spikes, so flyers are safe; overlapping castings don't combine (p. 106).
    pub(crate) fn r37_on_movement_step(&mut self, u: usize, from: Pos, to: Pos) {
        if self.rule_version < 37 || from == to || self.units[u].dead() {
            return;
        }
        let gt = self.gt();
        let cells = self.unit_cells_at(u, to);
        let spikes = if self.units[u].t.fly {
            None
        } else {
            self.objs.iter().filter(|o| !o.ended).find_map(|o| match &o.kind {
                ObjKind::SpikeGrowth { squares, expires_at }
                    if gt <= *expires_at && cells.into_iter().any(|c| squares.contains(&c)) => Some(o.source),
                _ => None,
            })
        };
        if let Some(src) = spikes {
            let rolls = self.roll_dice(src, "spells.spike_growth", 2, 4);
            let raw: i32 = rolls.iter().sum();
            let event_at = self.web_events.as_ref().map(Vec::len);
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
                    applied_damage: 0,
                    resisted: self.damage_resisted(u, Dmg::Piercing),
                    immune: self.damage_immune(u, Dmg::Piercing),
                    vulnerable: self.damage_vulnerable(u, Dmg::Piercing),
                    rage_bonus: 0,
                    atk_roll_fmt: None,
                    dmg_roll_fmt: Some(dmg_fmt),
                });
            }
            let applied = self.damage_event(src, u, raw, Dmg::Piercing, false, &mut HitState::default());
            self.set_web_applied(event_at, applied);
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

    /// Roll the extra dice of an attack-roll hit, in Natural20's draw order: Hex (p. 140),
    /// Hunter's Mark (p. 141), Colossus Slayer (p. 61, the weapon's damage type).
    pub(crate) fn r37_roll_hit_riders(&mut self, attacker: usize, target: usize, dt: Dmg, critical: bool, is_weapon: bool)
        -> Vec<(i32, Dmg, Option<String>)> {
        let mut riders = Vec::new();
        if self.rule_version < 37 || attacker == target {
            return riders;
        }
        let dice = if critical { 2 } else { 1 };
        let mut roll = |f: &mut Fight, name: &str, tag: &str, sides: i32, dt: Dmg| {
            let faces = f.roll_dice(attacker, tag, dice, sides);
            let value: i32 = faces.iter().sum();
            let detail = f.web_events.is_some()
                .then(|| format!("{name}: {}", crate::web_events::fmt_dice_roll(sides, &faces, 0, false, value)));
            riders.push((value, dt, detail));
        };
        if self.r36_hex_active_on(attacker, target) {
            roll(self, "Hex", "spells.hex", 6, Dmg::Necrotic);
        }
        if self.r37_hm_active_on(attacker, target) {
            roll(self, "Hunter's Mark", "spells.hunters_mark", 6, Dmg::Force);
        }
        if self.r37_colossus_slayer_ready(attacker, target, is_weapon) {
            let turn = self.r37_turn_key(attacker);
            self.r37_ranger_state_mut(attacker).colossus_slayer_turn = Some(turn);
            roll(self, "Colossus Slayer", "colossus_slayer", 8, dt);
        }
        riders
    }

    /// Apply one hit made of several damage types as a single instance of damage: Resistance and
    /// Vulnerability once per type, then one change of Hit Points.
    pub(crate) fn r37_apply_typed_hit(&mut self, src: usize, tgt: usize, amount: i32, dt: Dmg,
                                      riders: &[(i32, Dmg, Option<String>)], crit: bool, hs: &mut HitState) -> TypedHit {
        let was_up = self.units[tgt].hp > 0;
        let absorbed = self.rule_version >= 37 && self.try_lightning_absorption(tgt, amount, dt);
        let base = if absorbed { 0 } else { self.adjusted_damage(tgt, amount, dt).unwrap_or(0) };
        let mut raw = vec![(dt, if absorbed { 0 } else { amount.max(0) })];
        let mut total = base;
        let temp_hp = self.units[tgt].temp_hp;
        let mut temp = (temp_hp - base).max(0);
        let mut fortitude_type = dt;
        let mut dealt_fire = dt == Dmg::Fire && base > 0;
        let mut rider_applied = Vec::with_capacity(riders.len());
        for &(value, dt, _) in riders {
            let before = raw.iter().find(|(d, _)| *d == dt).map_or(0, |(_, n)| *n);
            let after = before + value.max(0);
            let delta = self.adjusted_damage(tgt, after, dt).unwrap_or(0) - self.adjusted_damage(tgt, before, dt).unwrap_or(0);
            if let Some((_, n)) = raw.iter_mut().find(|(d, _)| *d == dt) { *n = after; } else { raw.push((dt, after)); }
            rider_applied.push((delta - temp).max(0));
            temp = (temp - delta).max(0);
            total += delta;
            if delta > 0 && dt == Dmg::Fire {
                dealt_fire = true;
            }
            if delta > 0 && self.units[tgt].t.undead_fortitude.is_some_and(|(_, bypass)| bypass & dt.bit() != 0) {
                fortitude_type = dt;
            }
        }
        if amount != 0 && src != tgt {
            self.resolve_trigger(src, HookEv::DealtDamage);
        }
        if total > 0 {
            let hp_damage = (total - temp_hp).max(0);
            self.apply_adjusted_damage(tgt, total, fortitude_type, crit, Some(hs), Some(src));
            if dealt_fire && fortitude_type != Dmg::Fire && hp_damage > 0 {
                self.trigger_aversion_to_fire(tgt, Some(src));
            }
            if self.rule_version >= 37 && was_up && self.units[tgt].hp <= 0 && self.pending_decision.is_none() {
                self.dispatch_ready_triggers_ex("goes_down", tgt, None, Some(src));
            }
        }
        TypedHit { base_applied: (base - temp_hp).max(0), rider_applied, total }
    }

    /// Passive Perception of `a` against a hidden `b`: Advantage and Disadvantage on the check are
    /// worth 5 (SRD 5.2.1 p. 186). Hunter's Mark gives Advantage on finding the quarry (p. 141),
    /// Hex can give Disadvantage on Wisdom checks (p. 140).
    #[inline]
    pub(crate) fn passive_perception_against(&self, a: usize, b: usize) -> i32 {
        let base = self.units[a].t.passive_perception;
        if self.rule_version < 37 {
            return base;
        }
        base + 5 * (self.r37_hm_active_on(a, b) as i32 - self.r36_hex_disadvantage_on_check(a, Ability::Wis) as i32)
    }

    /// Remember who `src` attacked on its own turn (weapon, Unarmed Strike or spell attack).
    pub(crate) fn r37_note_attacked(&mut self, src: usize, target: usize) {
        if self.rule_version < 37 || (self.started && !self.order.is_empty() && self.current() != src) {
            return;
        }
        let tk = self.r37_turn_key(src);
        let rs = self.r37_ranger_state_mut(src);
        if rs.attacked_turn != Some(tk) {
            rs.attacked_turn = Some(tk);
            rs.attacked_units.clear();
        }
        if !rs.attacked_units.contains(&target) {
            rs.attacked_units.push(target);
        }
    }

    /// Record an attack on the Ranger's turn and open a Horde Breaker window if eligible
    /// (hit OR miss, once per turn on Ranger's own turn, SRD 5.2.1 p. 61).
    pub(crate) fn r37_record_horde_breaker_attack(&mut self, src: usize, target: usize, atk: usize, is_reaction: bool, is_horde_breaker: bool) {
        if self.rule_version < 37 || is_reaction || (self.started && !self.order.is_empty() && self.current() != src) {
            return;
        }
        self.r37_note_attacked(src, target);
        let tk = self.r37_turn_key(src);
        if is_horde_breaker {
            let rs = self.r37_ranger_state_mut(src);
            rs.horde_breaker_used_turn = Some(tk);
            rs.horde_breaker_window = None;
            return;
        }
        let unit = &self.units[src];
        if unit.t.ranger_level < 3
            || unit.t.hunters_prey != Some(HuntersPrey::HordeBreaker)
            || unit.t.attacks.get(atk).is_none_or(|def| def.name == "unarmed_attack")
            || unit.ranger_state.as_ref().is_some_and(|rs| rs.horde_breaker_used_turn == Some(tk))
            || unit.incapacitated()
        {
            return;
        }
        if !self.r37_horde_breaker_targets(src, atk, target).is_empty() {
            self.r37_ranger_state_mut(src).horde_breaker_window = Some((tk.0, tk.1, atk, target));
        }
    }

    /// Who Horde Breaker can attack right now: "a different creature that is within 5 feet of the
    /// original target, that is within the weapon's range, and that you haven't attacked this turn"
    /// (p. 61). Creatures move between the two attacks, so this is checked at every use.
    fn r37_horde_breaker_targets(&self, src: usize, atk: usize, original: usize) -> Vec<usize> {
        let unit = &self.units[src];
        let Some(def) = unit.t.attacks.get(atk) else { return Vec::new() };
        if !self.attack_available(src, atk) {
            return Vec::new();
        }
        let range = def.range_max.max(def.range).max(5);
        let attacked = unit.ranger_state.as_ref().map(|rs| rs.attacked_units.as_slice()).unwrap_or_default();
        (0..self.units.len())
            .filter(|&foe| {
                let f = &self.units[foe];
                foe != original && f.team != unit.team && !f.dead() && f.hp > 0 && !attacked.contains(&foe)
                    && self.feet(original, foe) <= 5 && self.feet(src, foe) <= range && self.can_see(src, foe)
            })
            .collect()
    }

    /// Push all legal `Act::HordeBreakerAttack { atk, target }` candidates for `u`.
    pub(crate) fn r37_push_horde_breaker_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 || !self.units[u].conscious() || self.units[u].incapacitated() {
            return;
        }
        let tk = self.r37_turn_key(u);
        let Some(rs) = self.units[u].ranger_state.as_ref() else { return };
        match rs.horde_breaker_window {
            Some((round, turn, atk, original)) if (round, turn) == tk && rs.horde_breaker_used_turn != Some(tk) => {
                out.extend(self.r37_horde_breaker_targets(u, atk, original).into_iter()
                    .map(|target| Act::HordeBreakerAttack { atk, target }));
            }
            _ => {}
        }
    }

    /// Offer Ensnaring Strike (SRD 5.2.1 p. 128): a Bonus Action "which you take immediately after
    /// hitting a creature with a weapon", so only on the caster's own turn (p. 10).
    /// Called inside `do_attack` right after the damage roll, before the damage is applied.
    pub(crate) fn r37_offer_ensnaring_strike(&mut self, hit: AttackContinuation, is_weapon: bool) -> EnsnaringOffer {
        let (src, tgt) = (hit.attacker, hit.final_target);
        if self.rule_version < 37 || !is_weapon || src == tgt || self.units[tgt].dead()
            || (self.started && !self.order.is_empty() && self.current() != src)
            || !self.decision_budget_valid(src, DecisionClass::PostHitBonusAction)
            || self.is_raging(src) || self.r37_in_silence(src) || self.spent_slot_this_turn(src)
        {
            return EnsnaringOffer::Declined;
        }
        let unit = &self.units[src];
        if !unit.t.caster.as_ref().is_some_and(|c| c.reaction_spells.contains(&SpellId::EnsnaringStrike)) {
            return EnsnaringOffer::Declined;
        }
        let levels: Vec<usize> = (1..unit.slots.len()).filter(|&l| unit.slots[l] > 0).collect();
        if levels.is_empty() {
            return EnsnaringOffer::Declined;
        }
        let key = "ensnaring_strike";
        let slot_level = if let Some(reply) = self.take_replayed_reply(src, key) {
            match reply.strip_prefix("ensnaring_l").and_then(|l| l.parse().ok()).filter(|l| levels.contains(l)) {
                Some(level) => level,
                None => return EnsnaringOffer::Declined,
            }
        } else if self.is_interactive_reactor(src) {
            let advantage = if self.units[tgt].t.size_rank >= 3 { " It is Large or larger, so it saves with Advantage." } else { "" };
            let mut options: Vec<ReactionOption> = levels.iter().map(|&l| ReactionOption {
                id: format!("ensnaring_l{l}"),
                label: format!("Ensnaring Strike (Level {l})"),
                detail: format!("Bonus Action + level {l} spell slot: Strength save or Restrained, {l}d6 Piercing each turn"),
                blocks_attack: None,
                kind: key.into(),
            }).collect();
            let mut decline = ReactionOption::decline("Decline");
            decline.detail = "Keep your Bonus Action and spell slot".into();
            options.push(decline);
            let ends = self.units[src].concentration.map(|c| format!(" It ends your Concentration on {}.", self.objs[c as usize].spell.name()))
                .unwrap_or_default();
            let prompt = format!("Your attack hit {}. Spend your Bonus Action to cast Ensnaring Strike?{advantage}{ends}",
                self.units[tgt].prompt_name());
            self.open_pending_decision(PendingDecision {
                window_id: 0,
                window_key: key.into(),
                class: DecisionClass::PostHitBonusAction,
                actor: src,
                active_turn_idx: hit.original_turn_idx,
                title: "Ensnaring Strike on hit".into(),
                prompt,
                trigger_unit: Some(tgt),
                options,
                decline_label: "Decline".into(),
                can_decline: true,
                kind: PendingWindowKind::PostHitSmiteOffer { continuation: hit },
            });
            return EnsnaringOffer::Pending;
        } else {
            let offers = levels.iter().map(|&l| Act::EnsnaringStrike { slot_level: l as i32, target: tgt }).collect();
            match self.select_reaction(src, offers) {
                Some(Act::EnsnaringStrike { slot_level, .. }) => slot_level as usize,
                _ => return EnsnaringOffer::Declined,
            }
        };

        let unit = &mut self.units[src];
        unit.bonus = (unit.bonus - 1).max(0);
        unit.slots[slot_level] -= 1;
        unit.last_slot_turn = Some((self.round, self.turn_idx));
        unit.break_stealth();
        self.resolve_trigger(src, HookEv::SpellCast);

        let dc = self.spell_dc_for(src, SpellId::EnsnaringStrike);
        let large_adv = self.units[tgt].t.size_rank >= 3;
        let (save_total, save_fmt) =
            self.save_with_dc(tgt, Ability::Str, dc, false, 0, true, false, large_adv);
        EnsnaringOffer::Cast(PendingEnsnaringStrike {
            slot_level: slot_level as i32,
            dc,
            dice: slot_level as i32,
            save_passed: save_total >= dc,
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
        // Ended here, not at the offer: a Hunter's Mark still adds its die to the hit that came first.
        self.r36_replace_concentration(src);
        if self.units[tgt].dead() || !self.units[src].conscious() {
            return;
        }
        if pending.save_passed {
            if self.web_events.is_some() {
                let msg = format!("resists {{src}}'s Ensnaring Strike (STR save {} vs DC {})", pending.save_fmt, pending.dc);
                self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                    src,
                    tgt,
                    message: msg,
                });
            }
            return;
        }
        if self.units[tgt].t.immune_restrained {
            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                src,
                tgt,
                message: "can't be Restrained: {src}'s Ensnaring Strike has no effect".into(),
            });
            return;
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
                "is Restrained by {{src}}'s Ensnaring Strike (level {}, STR save {} vs DC {})",
                pending.slot_level, pending.save_fmt, pending.dc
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
        let event_at = self.web_events.as_ref().map(Vec::len);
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
                applied_damage: 0,
                resisted: self.damage_resisted(u, Dmg::Piercing),
                immune: self.damage_immune(u, Dmg::Piercing),
                vulnerable: self.damage_vulnerable(u, Dmg::Piercing),
                rage_bonus: 0,
                atk_roll_fmt: None,
                dmg_roll_fmt: Some(dmg_fmt),
            });
        }
        let applied = self.damage_event(src, u, raw, Dmg::Piercing, false, &mut HitState::default());
        self.set_web_applied(event_at, applied);
    }

    /// Hunter's Lore (SRD 5.2.1 p. 61): true while `target` is marked by L3+ Hunter `hunter`'s Hunter's Mark.
    #[inline]
    pub fn r37_hunters_lore_known(&self, hunter: usize, target: usize) -> bool {
        self.rule_version >= 37
            && self.units[hunter].t.ranger_level >= 3
            && self.units[hunter].t.hunters_lore
            && self.r37_hm_active_on(hunter, target)
    }

    /// Tell the player what Hunter's Lore reveals about a new quarry.
    fn r37_tell_hunters_lore(&mut self, hunter: usize, target: usize) {
        if !self.r37_hunters_lore_known(hunter, target) {
            return;
        }
        let t = &self.units[target].t;
        let damage = |mask: u32| Dmg::ALL.iter().filter(|d| mask & u32::from(d.bit()) != 0).map(|d| d.name()).collect::<Vec<_>>();
        let mut immune = damage(u32::from(t.immune));
        immune.extend([
            (t.immune_charmed, "Charmed"), (t.immune_exhaustion, "Exhaustion"), (t.immune_frightened, "Frightened"),
            (t.immune_grappled, "Grappled"), (t.immune_incapacitated, "Incapacitated"), (t.immune_paralyzed, "Paralyzed"),
            (t.immune_poisoned, "Poisoned"), (t.immune_prone, "Prone"), (t.immune_restrained, "Restrained"),
            (t.immune_unconscious, "Unconscious"),
        ].into_iter().filter(|c| c.0).map(|c| c.1));
        let parts: Vec<String> = [("Immunity to", immune), ("Resistance to", damage(u32::from(t.resist))), ("Vulnerability to", damage(u32::from(t.vulnerable)))]
            .into_iter().filter(|(_, list)| !list.is_empty()).map(|(what, list)| format!("{what} {}", list.join(", "))).collect();
        let known = if parts.is_empty() { "no Immunities, Resistances or Vulnerabilities".into() } else { parts.join("; ") };
        let message = format!("has {known} ({{src}}'s Hunter's Lore)");
        self.emit_web(crate::web_events::WebEv::StatusEffectApplied { src: hunter, tgt: target, message });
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
        f.take_damage(1, 50, Dmg::Piercing, false, None, Some(0));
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
        let riders = f.r37_roll_hit_riders(0, 1, Dmg::Piercing, false, true);
        f.r37_apply_typed_hit(0, 1, 1, Dmg::Piercing, &riders, false, &mut HitState::default());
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
        // Cunning Strike Withdraw walks: every square of thorns hurts (SRD 5.2.1 p. 164).
        let (hp_before, moved_before) = (f.units[1].hp, f.units[1].movement_used_ft);
        f.do_cunning_strike_withdraw(1, &[(6, 5), (6, 6), (6, 5), (6, 6)]);
        assert!(f.units[1].hp <= hp_before - 6, "3 squares of 2d4 piercing >= 6 damage");
        assert_eq!(f.units[1].movement_used_ft, moved_before + 15);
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

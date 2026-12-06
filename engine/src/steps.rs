//! Phase 3d: Shared composable `Step` primitives and zero-cost monomorphized
//! `EventSink` (`NoopSink` for `BatchEnv`, `VecSink` for `WebArena`/API).
//!
//! Each primitive encapsulates one atomic combat/spell operation (`target_gate`,
//! `attack_roll`, `saving_throw`, `ability_check`, `roll_damage`,
//! `apply_damage`, `heal`, `apply_effect`, `remove_effect`, `move_forced`,
//! `teleport`, `spawn_zone`, `summon_force`, `modify_resource`) while
//! monomorphizing event emission so headless RL training pays zero allocation
//! overhead via `NoopSink`.

use crate::content::{ability_mod, Ability, Dice, Dmg, SpellId};
use crate::effects::{EffKey, ObjKind};
use crate::engine::{Fight, St, UnitCells};
use crate::map::Pos;
use crate::trace::RollMode;
use crate::web_events::WebEv;

/// Zero-cost monomorphized event sink for engine step primitives.
pub trait EventSink {
    fn enabled(&self) -> bool;
    fn emit(&mut self, ev: WebEv);
}

/// Zero-sized no-op sink compiled away completely in headless `BatchEnv`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct NoopSink;

impl EventSink for NoopSink {
    #[inline(always)]
    fn enabled(&self) -> bool {
        false
    }

    #[inline(always)]
    fn emit(&mut self, _ev: WebEv) {}
}

/// Capturing event sink for `WebArena`, `FightSession` API, and unit tests.
#[derive(Clone, Debug, Default)]
pub struct VecSink(pub Vec<WebEv>);

impl VecSink {
    #[inline]
    pub fn new() -> Self {
        Self(Vec::new())
    }

    #[inline]
    pub fn as_slice(&self) -> &[WebEv] {
        &self.0
    }

    #[inline]
    pub fn into_vec(self) -> Vec<WebEv> {
        self.0
    }
}

impl EventSink for VecSink {
    #[inline]
    fn enabled(&self) -> bool {
        true
    }

    #[inline]
    fn emit(&mut self, ev: WebEv) {
        self.0.push(ev);
    }
}

/// Borrowing adapter bridging `Fight::web_events` into `EventSink`.
pub struct FightWebSink<'a>(pub &'a mut Option<Vec<WebEv>>);

impl EventSink for FightWebSink<'_> {
    #[inline]
    fn enabled(&self) -> bool {
        self.0.is_some()
    }

    #[inline]
    fn emit(&mut self, ev: WebEv) {
        if let Some(buf) = self.0.as_mut() {
            buf.push(ev);
        }
    }
}

/// Result of `attack_roll`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AttackRollResult {
    pub raw: i32,
    pub total: i32,
    pub nat20: bool,
    pub nat1: bool,
    pub hit: bool,
    pub crit: bool,
}

/// Result of `saving_throw`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct SaveRollResult {
    pub raw: i32,
    pub total: i32,
    pub dc: i32,
    pub passed: bool,
}

/// Result of `ability_check`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct CheckRollResult {
    pub raw: i32,
    pub total: i32,
    pub dc: i32,
    pub passed: bool,
}

/// Unit resource pools mutated through `modify_resource`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ResourceKind {
    Action,
    Bonus,
    Reaction,
    SpellSlot(usize),
    ChannelDivinity,
    SorceryPoints,
    BardicInspiration,
    LayOnHands,
    SecondWind,
    ActionSurge,
    RageUses,
    FocusPoints,
}

/// Step 1: Validate target range, sight, and life-state gates.
#[inline]
pub fn target_gate(
    fight: &Fight,
    src: usize,
    tgt: usize,
    range_ft: i32,
    require_sight: bool,
    allow_dead: bool,
) -> bool {
    if src >= fight.units.len() || tgt >= fight.units.len() {
        return false;
    }
    if !allow_dead && fight.units[tgt].dead() {
        return false;
    }
    if fight.dist(src, tgt) * 5 > range_ft {
        return false;
    }
    if require_sight && !fight.can_see(src, tgt) {
        return false;
    }
    true
}

/// Step 2: Resolve a d20 attack roll against `target_ac`.
pub fn attack_roll<S: EventSink>(
    fight: &mut Fight,
    _sink: &mut S,
    attacker: usize,
    tag: &str,
    bonus: i32,
    mode: RollMode,
    target_ac: i32,
) -> AttackRollResult {
    let raw = fight.roll_d20(attacker, tag, mode);
    let nat20 = raw == 20;
    let nat1 = raw == 1;
    let total = raw + bonus;
    let hit = nat20 || (!nat1 && total >= target_ac);
    AttackRollResult { raw, total, nat20, nat1, hit, crit: nat20 }
}

/// Step 3: Resolve an ability saving throw against `dc` (respecting STR/DEX
/// auto-failure while Stunned/Paralyzed/Unconscious).
pub fn saving_throw<S: EventSink>(
    fight: &mut Fight,
    _sink: &mut S,
    tgt: usize,
    ability: Ability,
    dc: i32,
    mode: RollMode,
    tag: &str,
) -> SaveRollResult {
    let auto_fail = matches!(ability, Ability::Str | Ability::Dex)
        && (fight.units[tgt].has(St::Paralyzed)
            || fight.units[tgt].has(St::Stunned)
            || fight.units[tgt].unconscious());
    if auto_fail {
        return SaveRollResult { raw: 0, total: 0, dc, passed: false };
    }
    let raw = fight.roll_d20(tgt, tag, mode);
    let total = raw + fight.units[tgt].save_mod(ability);
    SaveRollResult { raw, total, dc, passed: total >= dc }
}

/// Step 4: Resolve an ability check against `dc`.
pub fn ability_check<S: EventSink>(
    fight: &mut Fight,
    _sink: &mut S,
    u: usize,
    ability: Ability,
    dc: i32,
    mode: RollMode,
    tag: &str,
) -> CheckRollResult {
    let raw = fight.roll_d20(u, tag, mode);
    let score = if ability == Ability::Str {
        fight.units[u].strength()
    } else {
        fight.units[u].t.abil[ability.idx()]
    };
    let total = raw + ability_mod(score);
    CheckRollResult { raw, total, dc, passed: total >= dc }
}

/// Step 5: Roll damage dice (doubling dice count on critical hits).
pub fn roll_damage(fight: &mut Fight, who: usize, dice: Dice, crit: bool, tag: &str) -> i32 {
    let count = if crit { dice.count * 2 } else { dice.count };
    let sum: i32 = if count > 0 && dice.sides > 0 {
        fight.roll_dice(who, tag, count, dice.sides).into_iter().sum()
    } else {
        0
    };
    (sum + dice.modifier).max(0)
}

/// Step 6: Apply typed damage through `Fight::take_damage`, returning actual HP lost.
pub fn apply_damage<S: EventSink>(
    fight: &mut Fight,
    _sink: &mut S,
    src: Option<usize>,
    tgt: usize,
    amount: i32,
    dt: Dmg,
    crit: bool,
) -> i32 {
    fight.take_damage(tgt, amount, dt, crit, None, src).unwrap_or(0)
}

/// Step 7: Heal a creature (respecting dead, cursed/NoHealing, and `max_hp_of`).
pub fn heal<S: EventSink>(
    fight: &mut Fight,
    sink: &mut S,
    tgt: usize,
    amount: i32,
) -> i32 {
    if amount <= 0 || tgt >= fight.units.len() || fight.units[tgt].dead() {
        return 0;
    }
    if fight.units[tgt].cursed {
        fight.notes.heals_blocked += 1;
        return 0;
    }
    let mhp = fight.max_hp_of(tgt);
    let before = fight.units[tgt].hp;
    let after = (before + amount).min(mhp);
    let gained = (after - before).max(0);
    if gained > 0 {
        fight.units[tgt].hp = after;
        if before <= 0 && after > 0 {
            fight.units[tgt].remove_status(St::Unconscious);
            fight.units[tgt].remove_status(St::Stable);
            fight.units[tgt].death_saves = 0;
            fight.units[tgt].death_fails = 0;
        }
        if sink.enabled() {
            sink.emit(WebEv::StatusEffectApplied {
                src: tgt,
                tgt,
                message: format!("{} regains {} HP.", fight.units[tgt].prompt_name(), gained),
            });
        }
    }
    gained
}

/// Step 8: Register an `EffKey` effect descriptor on `target`.
pub fn apply_effect<S: EventSink>(
    fight: &mut Fight,
    _sink: &mut S,
    target: usize,
    key: EffKey,
    obj: u32,
    duration: Option<i32>,
) {
    fight.register_effect(target, key, obj, duration);
}

/// Step 9: Remove an effect object from `target`.
pub fn remove_effect<S: EventSink>(
    fight: &mut Fight,
    _sink: &mut S,
    target: usize,
    obj: u32,
) {
    fight.remove_effect(target, obj);
}

/// Helper: check if `u` can occupy anchor `dest` without overlapping walls or living units.
fn can_occupy_anchor(fight: &Fight, u: usize, dest: Pos) -> bool {
    let size = fight.units[u].t.token_size;
    for (cx, cy) in UnitCells::new(dest, size) {
        if !fight.grid.in_bounds(cx, cy) || fight.grid.is_wall(cx, cy) {
            return false;
        }
        if let Some(o) = fight.occ[fight.grid.index(cx, cy)] {
            if o as usize != u && !fight.units[o as usize].dead() {
                return false;
            }
        }
    }
    true
}

/// Helper: relocate `u` on `Fight::occ` and `Unit::pos`.
fn relocate_unit(fight: &mut Fight, u: usize, dest: Pos) -> Pos {
    let from = fight.units[u].pos;
    let size = fight.units[u].t.token_size;
    for (cx, cy) in UnitCells::new(from, size) {
        let idx = fight.grid.index(cx, cy);
        if fight.occ[idx] == Some(u as u8) {
            fight.occ[idx] = None;
        }
    }
    fight.units[u].pos = dest;
    for (cx, cy) in UnitCells::new(dest, size) {
        let idx = fight.grid.index(cx, cy);
        fight.occ[idx] = Some(u as u8);
    }
    from
}

/// Step 10: Forced movement (e.g. push/pull) — relocates target and fires
/// Spike Growth / Silence movement-step triggers without provoking OAs.
pub fn move_forced<S: EventSink>(
    fight: &mut Fight,
    sink: &mut S,
    target: usize,
    dest: Pos,
) -> bool {
    if target >= fight.units.len() || fight.units[target].dead() || !can_occupy_anchor(fight, target, dest) {
        return false;
    }
    let from = relocate_unit(fight, target, dest);
    fight.r37_on_movement_step(target, from, dest);
    if sink.enabled() {
        sink.emit(WebEv::StatusEffectApplied {
            src: target,
            tgt: target,
            message: format!("{} is moved to ({}, {}).", fight.units[target].prompt_name(), dest.0, dest.1),
        });
    }
    true
}

/// Step 11: Teleport a creature to `dest` (bypasses OAs and Spike Growth step
/// damage, refreshes Silence zone ward cleanly).
pub fn teleport<S: EventSink>(
    fight: &mut Fight,
    sink: &mut S,
    u: usize,
    dest: Pos,
) -> bool {
    if u >= fight.units.len() || fight.units[u].dead() || !can_occupy_anchor(fight, u, dest) {
        return false;
    }
    let _from = relocate_unit(fight, u, dest);
    fight.r37_ensure_silence_ward(u);
    fight.r37_cleanup_silence_wards();
    if sink.enabled() {
        sink.emit(WebEv::StatusEffectApplied {
            src: u,
            tgt: u,
            message: format!("{} teleports to ({}, {}).", fight.units[u].prompt_name(), dest.0, dest.1),
        });
    }
    true
}

/// Step 12: Spawn a persistent concentration spell zone (`Entangle`, `SpikeGrowth`, `SilenceZone`).
pub fn spawn_zone<S: EventSink>(
    fight: &mut Fight,
    sink: &mut S,
    caster: usize,
    spell: SpellId,
    kind: ObjKind,
    label: &str,
) -> u32 {
    let oid = fight.new_obj(spell, kind, caster, Vec::new(), true);
    fight.concentration_on(caster, oid);
    if sink.enabled() {
        sink.emit(WebEv::StatusEffectApplied {
            src: caster,
            tgt: caster,
            message: format!("{} conjures {}.", fight.units[caster].prompt_name(), label),
        });
    }
    oid
}

/// Step 13: Summon a Spiritual Weapon force at `pos`.
pub fn summon_force<S: EventSink>(
    fight: &mut Fight,
    sink: &mut S,
    caster: usize,
    pos: Pos,
    level: i32,
    modifier: i32,
    duration_sec: i32,
) -> u32 {
    let expires_at = fight.gt() + duration_sec;
    let cast_turn = (fight.round, fight.turn_idx);
    let oid = fight.new_obj(
        SpellId::SpiritualWeapon,
        ObjKind::Force { level, pos, modifier, cast_turn, last_attack_turn: None, expires_at },
        caster,
        Vec::new(),
        true,
    );
    fight.set_obj_spell_level(oid, level);
    if sink.enabled() {
        sink.emit(WebEv::StatusEffectApplied {
            src: caster,
            tgt: caster,
            message: format!("{} summons a Spiritual Weapon at ({}, {}).", fight.units[caster].prompt_name(), pos.0, pos.1),
        });
    }
    oid
}

/// Step 14: Add or spend a unit resource pool (clamped at 0), returning the new balance.
pub fn modify_resource<S: EventSink>(
    fight: &mut Fight,
    _sink: &mut S,
    u: usize,
    resource: ResourceKind,
    delta: i32,
) -> i32 {
    let unit = &mut fight.units[u];
    match resource {
        ResourceKind::Action => {
            unit.action = (unit.action + delta).max(0);
            unit.action
        }
        ResourceKind::Bonus => {
            unit.bonus = (unit.bonus + delta).max(0);
            unit.bonus
        }
        ResourceKind::Reaction => {
            unit.reaction = (unit.reaction + delta).max(0);
            unit.reaction
        }
        ResourceKind::SpellSlot(lv) => {
            if lv < unit.slots.len() {
                unit.slots[lv] = (unit.slots[lv] + delta).max(0);
                unit.slots[lv]
            } else {
                0
            }
        }
        ResourceKind::ChannelDivinity => {
            unit.cd = (unit.cd + delta).max(0);
            unit.cd
        }
        ResourceKind::SorceryPoints => {
            unit.sorcery_points = (unit.sorcery_points + delta).max(0);
            unit.sorcery_points
        }
        ResourceKind::BardicInspiration => {
            unit.bardic_inspiration_count = (unit.bardic_inspiration_count + delta).max(0);
            unit.bardic_inspiration_count
        }
        ResourceKind::LayOnHands => {
            let v = (unit.lay_on_hands_remaining as i32 + delta).clamp(0, u8::MAX as i32);
            unit.lay_on_hands_remaining = v as u8;
            v
        }
        ResourceKind::SecondWind => {
            unit.second_wind_count = (unit.second_wind_count + delta).max(0);
            unit.second_wind_count
        }
        ResourceKind::ActionSurge => {
            unit.action_surge_count = (unit.action_surge_count + delta).max(0);
            unit.action_surge_count
        }
        ResourceKind::RageUses => {
            unit.rage_count = (unit.rage_count + delta).max(0);
            unit.rage_count
        }
        ResourceKind::FocusPoints => {
            if let Some(ms) = unit.monk_state.as_deref_mut() {
                let v = (ms.focus as i32 + delta).clamp(0, i32::from(u8::MAX));
                ms.focus = v as u8;
                v
            } else {
                0
            }
        }
    }
}

#[cfg(test)]
mod phase3d_tests {
    use super::*;
    use crate::engine::CURRENT_RULE_VERSION;
    use crate::tape::Placement;
    use crate::trace::Trace;

    fn test_fight() -> Fight {
        let grid = std::sync::Arc::new(crate::map::Grid::from_rows(&["........"; 8]).unwrap());
        let ids: Vec<String> = vec!["ilyra".into(), "goblin_warrior-1".into()];
        let placements = vec![
            Placement { id: "ilyra".into(), x: 1, y: 1 },
            Placement { id: "goblin_warrior-1".into(), x: 4, y: 1 },
        ];
        let mut f = Fight::on_map(
            crate::content::ContentPool::global(),
            grid,
            &ids,
            &placements,
            50,
            Trace::free(123),
        )
        .unwrap();
        f.set_rule_version(CURRENT_RULE_VERSION);
        f.round = 1;
        f
    }

    #[test]
    fn event_sink_noop_is_zero_sized_and_vec_sink_captures() {
        assert_eq!(std::mem::size_of::<NoopSink>(), 0);
        let mut f = test_fight();
        f.units[0].hp = 5;
        let mut noop = NoopSink;
        assert_eq!(heal(&mut f, &mut noop, 0, 3), 3);
        assert_eq!(f.units[0].hp, 8);

        let mut vs = VecSink::new();
        assert_eq!(heal(&mut f, &mut vs, 0, 2), 2);
        assert_eq!(f.units[0].hp, 10);
        assert_eq!(vs.as_slice().len(), 1);
    }

    #[test]
    fn composable_step_primitives_cover_combat_zones_movement_and_resources() {
        let mut f = test_fight();
        let mut sink = VecSink::new();

        // 1. target_gate
        assert!(target_gate(&f, 0, 1, 15, true, false));
        assert!(!target_gate(&f, 0, 1, 10, true, false));

        // 2-5. attack_roll, saving_throw, ability_check, roll_damage
        let atk = attack_roll(&mut f, &mut sink, 0, "step_atk", 5, RollMode::Normal, 12);
        assert_eq!(atk.total, atk.raw + 5);
        let sv = saving_throw(&mut f, &mut sink, 1, Ability::Dex, 14, RollMode::Normal, "step_save");
        assert_eq!(sv.passed, sv.total >= 14);
        let chk = ability_check(&mut f, &mut sink, 0, Ability::Int, 10, RollMode::Normal, "step_chk");
        assert_eq!(chk.passed, chk.total >= 10);
        let dmg = roll_damage(&mut f, 0, Dice::new(2, 6, 3), false, "step_dmg");
        assert!((5..=15).contains(&dmg));

        // 6-7. apply_damage & heal
        let hp0 = f.units[1].hp;
        let dealt = apply_damage(&mut f, &mut sink, Some(0), 1, 3, Dmg::Force, false);
        assert_eq!(dealt, 3);
        assert_eq!(f.units[1].hp, hp0 - 3);
        assert_eq!(heal(&mut f, &mut sink, 1, 2), 2);
        assert_eq!(f.units[1].hp, hp0 - 1);

        // 8-9. apply_effect & remove_effect
        let obj = f.new_obj(SpellId::MageArmor, ObjKind::Spell, 0, vec![0], false);
        apply_effect(&mut f, &mut sink, 0, EffKey::AcOverride, obj, Some(28800));
        assert!(f.has_effect(0, EffKey::AcOverride));
        remove_effect(&mut f, &mut sink, 0, obj);
        assert!(!f.has_effect(0, EffKey::AcOverride));

        // 10-12. spawn_zone (Spike Growth), move_forced (triggers damage), teleport (bypasses damage)
        let sg_exp = f.gt() + 600;
        let _sg = spawn_zone(
            &mut f,
            &mut sink,
            0,
            SpellId::SpikeGrowth,
            ObjKind::SpikeGrowth { squares: vec![(5, 1), (6, 1)], expires_at: sg_exp },
            "Spike Growth",
        );
        let hp_before_push = f.units[1].hp;
        assert!(move_forced(&mut f, &mut sink, 1, (5, 1)));
        assert_eq!(f.units[1].pos, (5, 1));
        assert!(f.units[1].hp < hp_before_push, "forced movement into Spike Growth must deal 2d4 Piercing");

        if !f.units[1].dead() {
            let hp_before_tp = f.units[1].hp;
            assert!(teleport(&mut f, &mut sink, 1, (6, 1)));
            assert_eq!(f.units[1].pos, (6, 1));
            assert_eq!(f.units[1].hp, hp_before_tp, "teleport must bypass Spike Growth step damage");
        }

        // 13-14. summon_force & modify_resource
        let sw = summon_force(&mut f, &mut sink, 0, (2, 2), 2, 4, 60);
        assert_eq!(f.active_forces().len(), 1);
        assert_eq!(f.active_forces()[0].obj, sw);

        let before_l1 = f.units[0].slots[1];
        assert_eq!(modify_resource(&mut f, &mut sink, 0, ResourceKind::SpellSlot(1), -1), (before_l1 - 1).max(0));
        assert_eq!(modify_resource(&mut f, &mut sink, 0, ResourceKind::Action, 1), 1);
        assert_eq!(modify_resource(&mut f, &mut sink, 0, ResourceKind::Action, -5), 0);
        f.assert_effect_masks_synced();
    }
}

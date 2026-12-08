//! Hand-made deterministic, fog-of-war-honest tactical AI for Heroes and Monsters.
//!
//! Designed per `experiments/handmade-ai-20261203/PLAN.md`:
//! - Strictly fog-of-war honest: masks unseen Stealth-hidden enemies via
//!   `encode::masked_from(fight, team)` and never reads their positions, HP, AC,
//!   traits, or implicit AoE aims (including excluding hidden-dependent
//!   `DragonsBreathExhale`). Audible invisible enemies remain known at their
//!   squares with Disadvantage / sight-spell restrictions respected.
//! - Zero Native AI leakage: never reads `ai.rs` scores or mutates `Fight`
//!   during scoring. Deterministic tie-breaking uses an isolated policy seed.
//! - Covers all Rule 17–37 classes, spells (all 70 `SpellId`s), weapon
//!   masteries, conditions, movement/cover/OA geometry, and monster traits.

use std::collections::VecDeque;

use crate::content::{ability_mod, Ability, AdvCond, AtkAbility, AttackDef, Dice, Dmg, OnHit, SpellId, Template};
use crate::druid::cantrip_tier;
use crate::effects::{EffKey, ObjKind};
use crate::encode::masked_from;
use crate::engine::{Act, Fight, St};
use crate::map::Pos;
use crate::rogue::CunningStrike;
use crate::rule34::SacredAttack;
use crate::spells::{Cast, Mm};
use crate::trace::{FastRng, RollMode};

/// Tactical AI difficulty / lookahead profile.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum TacticalProfile {
    /// Seeded near-tie softening over Standard scores (for Story difficulty).
    Story,
    /// Full deterministic greedy tactical scorer (default fast controller).
    Standard,
    /// Standard + bounded top-4 analytic destination move-payoff preview.
    TacticalPreview,
}

/// Tunable tactical weights (frozen once validated on Rule-17 dev split).
#[derive(Clone, Copy, Debug)]
pub struct TacticalWeights {
    pub kill_mult: f64,
    pub conc_break_mult: f64,
    pub focus_primary: f64,
    pub focus_secondary: f64,
    pub revive_mult: f64,
    pub friendly_fire_mult: f64,
    pub oa_risk_mult: f64,
    pub slot_cost_l1: f64,
    pub slot_cost_l2: f64,
    pub slot_cost_l3: f64,
    pub cover_half_val: f64,
    pub cover_three_quarters_val: f64,
    pub kite_step_val: f64,
    pub melee_engage_val: f64,
    pub approach_step_val: f64,
}

impl Default for TacticalWeights {
    fn default() -> Self {
        Self {
            kill_mult: 1.75,
            conc_break_mult: 0.90,
            focus_primary: 0.48,
            focus_secondary: 0.16,
            revive_mult: 2.10,
            friendly_fire_mult: 1.85,
            oa_risk_mult: 1.75,
            slot_cost_l1: 2.0,
            slot_cost_l2: 4.2,
            slot_cost_l3: 6.5,
            cover_half_val: 2.2,
            cover_three_quarters_val: 3.8,
            kite_step_val: 1.05,
            melee_engage_val: 2.6,
            approach_step_val: 1.45,
        }
    }
}

/// Combat role inferred solely from the actor's own sheet (zero name hardcoding).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Role {
    Melee,
    ReachMelee,
    Ranged,
    Caster,
}

#[inline]
fn dice_only_mean(d: Dice) -> f64 {
    if d.count <= 0 {
        0.0
    } else if d.sides <= 0 {
        // Fixed value encoding (e.g. "1+2" -> count=1, sides=0, modifier=2).
        d.count as f64
    } else {
        d.count as f64 * (d.sides as f64 + 1.0) * 0.5
    }
}

#[inline]
fn dice_mean(d: Dice) -> f64 {
    (dice_only_mean(d) + d.modifier as f64).max(0.0)
}

#[inline]
fn dice_max(d: Dice) -> f64 {
    let base = if d.count <= 0 {
        0
    } else if d.sides <= 0 {
        d.count
    } else {
        d.count * d.sides
    };
    (base + d.modifier).max(0) as f64
}

#[inline]
fn caster_mod(f: &Fight, u: usize) -> f64 {
    f.units[u]
        .t
        .caster
        .as_ref()
        .map_or(3, |cs| ability_mod(f.units[u].t.abil[cs.ability.idx()])) as f64
}

/// Fog-of-war-safe snapshot of the battlefield for `actor`'s team.
struct View<'a> {
    f: &'a Fight,
    actor: usize,
    masked: u32,
    /// Living enemies NOT masked (visible OR audible invisible).
    known_enemies: Vec<usize>,
    /// Living enemies directly visible to `actor`.
    visible_enemies: Vec<usize>,
    /// Living allies (including `actor`).
    allies: Vec<usize>,
    /// Downed (`hp == 0 && !dead`) allies.
    downed_allies: Vec<usize>,
    /// Per-unit threat value (0.0 for masked enemies).
    threat: Vec<f64>,
    /// Team-consistent focus-fire bonus per unit (0.0, secondary, or primary).
    focus_bonus: Vec<f64>,
    /// Whether all known standing enemies are currently soft-CC'd (Turned / Hypnotic / Sleep).
    all_enemies_cc: bool,
    /// Number of active standing (non-CC'd, conscious) known enemies.
    active_enemy_count: usize,
    /// Number of standing conscious allies (including actor).
    standing_allies: usize,
    /// Whether any active known enemy is a spellcaster with slots (encourages slight anti-AoE spread).
    enemy_has_aoe_caster: bool,
    /// Whether the fight is in low-tension cleanup (easy to finish with cantrips/weapons).
    cleanup_mode: bool,
    /// Actor's inferred combat role.
    role: Role,
    /// Actor's preferred attack range in feet (5, 10, or ranged/spell).
    preferred_range_ft: i32,
    /// Actor's best immediate standing attack/cantrip value at current position (scaled by multiattack).
    best_now_offense: f64,
    /// Best immediate non-move combat action score from current position (populated from `rows`).
    best_now_action: f64,
    /// Whether any currently reachable `Act::Move` unlocks an offense >= 2.5.
    reachable_offense_exists: bool,
    /// Whether any legal move from `u.pos` (or adjacent step when movement is 0) is productive.
    has_productive_move: bool,
    /// Whether any active terrain hazard (e.g. Spike Growth, Entangle) affects this actor.
    has_active_hazards: bool,
    /// Whether this actor has a melee attack competitive with its ranged attack (no futile Disengage loops).
    has_competitive_melee: bool,
    /// Whether any known enemy threatens `actor` in melee with a reaction available.
    threatened_by_oa: bool,
    /// Fog-of-war-honest shortest walkable steps to any standing unmasked enemy's square (u16::MAX if unreachable).
    walk_dist_any: Vec<u16>,
    /// Fog-of-war-honest shortest walkable steps to primary focus target's square (u16::MAX if unreachable).
    walk_dist_focus: Vec<u16>,
    w: TacticalWeights,
}

impl<'a> View<'a> {
    fn build(f: &'a Fight, actor: usize, w: TacticalWeights) -> Self {
        let team = f.units[actor].team;
        let masked = masked_from(f, team);
        let n = f.units.len();
        let mut known_enemies = Vec::with_capacity(n);
        let mut visible_enemies = Vec::with_capacity(n);
        let mut allies = Vec::with_capacity(n);
        let mut downed_allies = Vec::with_capacity(4);
        let mut threat = vec![0.0f64; n];

        for i in 0..n {
            let u = &f.units[i];
            if u.dead() {
                continue;
            }
            if u.team == team {
                allies.push(i);
                if u.hp <= 0 {
                    downed_allies.push(i);
                }
                threat[i] = estimate_unit_threat(f, i);
            } else if (masked & (1u32 << i)) == 0 {
                known_enemies.push(i);
                if f.can_see(actor, i) {
                    visible_enemies.push(i);
                }
                threat[i] = estimate_unit_threat(f, i);
            }
        }

        let mut active_enemy_count = 0usize;
        let mut enemy_hp_sum = 0.0f64;
        let mut enemy_threat_sum = 0.0f64;
        let mut enemy_has_aoe_caster = false;
        let actor_is_undead = f.units[actor].t.undead;
        for &e in &known_enemies {
            let u = &f.units[e];
            if u.hp > 0 {
                enemy_hp_sum += (u.hp + u.temp_hp) as f64;
                if !is_soft_cc(f, e) && u.conscious() {
                    active_enemy_count += 1;
                    enemy_threat_sum += threat[e];
                    let has_aoe_spell = u.t.caster.as_ref().is_some_and(|c| {
                        u.slots.iter().skip(1).any(|&s| s > 0)
                            && c.spells.iter().any(|sp| matches!(
                                sp,
                                SpellId::Fireball | SpellId::Shatter | SpellId::BurningHands
                                | SpellId::Thunderwave | SpellId::HypnoticPattern | SpellId::Entangle
                                | SpellId::Sleep | SpellId::LightningBolt | SpellId::CallLightning
                                | SpellId::FaerieFire | SpellId::SpikeGrowth
                            ))
                    });
                    if has_aoe_spell || (actor_is_undead && u.t.turn_undead && u.cd > 0) {
                        enemy_has_aoe_caster = true;
                    }
                }
            }
        }
        let all_enemies_cc = !known_enemies.is_empty() && active_enemy_count == 0;

        let mut ally_hp_sum = 0.0f64;
        let mut standing_allies = 0usize;
        for &a in &allies {
            let u = &f.units[a];
            if u.hp > 0 && u.conscious() {
                standing_allies += 1;
                ally_hp_sum += (u.hp + u.temp_hp) as f64;
            }
        }
        let cleanup_mode = active_enemy_count <= 1
            && downed_allies.is_empty()
            && standing_allies >= 2
            && enemy_hp_sum <= 16.0
            && ally_hp_sum > enemy_hp_sum * 2.5
            && enemy_threat_sum < 14.0;

        // Deterministic team-wide focus-fire ranking (pure function of unmasked enemies).
        // Weights threat + concentration + healing against effective AC-adjusted durability.
        let mut ranked: Vec<(usize, f64)> = known_enemies
            .iter()
            .copied()
            .filter(|&e| f.units[e].hp > 0 && !is_soft_cc(f, e))
            .map(|e| {
                let u = &f.units[e];
                let ehp = (u.hp + u.temp_hp).max(1) as f64;
                let ac_factor = 1.0 + ((f.armor_class(e) - 13).clamp(-3, 9) as f64) * 0.11;
                let conc_boost = if u.concentration.is_some() { 1.40 } else { 1.0 };
                let heal_boost = if unit_can_heal(f, e) { 1.40 } else { 1.0 };
                // A hero under Sanctuary comes last: most attacks on it are lost.
                let ward = if f.has_effect(e, EffKey::TargetingWard) { 0.1 } else { 1.0 };
                let score = ward * (threat[e] * conc_boost * heal_boost) / ((ehp + 6.0) * ac_factor);
                (e, score)
            })
            .collect();
        ranked.sort_by(|a, b| {
            b.1.partial_cmp(&a.1)
                .unwrap_or(std::cmp::Ordering::Equal)
                .then_with(|| a.0.cmp(&b.0))
        });

        let mut focus_bonus = vec![0.0f64; n];
        let primary_focus = ranked.first().map(|&(e, _)| e);
        if let Some(&(e0, _)) = ranked.first() {
            focus_bonus[e0] = w.focus_primary;
        }
        if let Some(&(e1, _)) = ranked.get(1) {
            focus_bonus[e1] = w.focus_secondary;
        }

        let (role, preferred_range_ft) = classify_role(f, actor);
        let has_competitive_melee = {
            let un = &f.units[actor];
            let m_best = un.t.attacks.iter().enumerate()
                .filter(|&(ai, a)| !a.ranged && !a.no_damage && a.save_attack.is_none() && f.attack_available(actor, ai))
                .map(|(_, a)| dice_mean(a.damage))
                .fold(0.0f64, f64::max);
            let r_best = un.t.attacks.iter().enumerate()
                .filter(|&(ai, a)| a.ranged && !a.no_damage && a.target_if.is_empty() && f.attack_available(actor, ai))
                .map(|(_, a)| dice_mean(a.damage))
                .fold(0.0f64, f64::max);
            m_best >= 4.0 && (r_best <= 0.0 || m_best >= r_best * 0.70)
        };

        let threatened_by_oa = visible_enemies.iter().any(|&e| {
            let eu = &f.units[e];
            eu.conscious()
                && !eu.incapacitated()
                && eu.has_reaction()
                && !is_soft_cc(f, e)
                && eu.t.melee_ft.is_some_and(|r| r > 0 && f.dist(actor, e) * 5 <= r)
        });

        // General terrain-hazard extra step cost for ground units (None when no active hazards -> zero overhead).
        let hazard_extra: Option<Vec<u8>> = if !f.units[actor].t.fly {
            let mut extra: Option<Vec<u8>> = None;
            let pierce_mult = f.damage_multiplier_est(actor, Dmg::Piercing);
            let spike_step = if pierce_mult > 0.0 {
                ((5.0 * pierce_mult) / 1.5).round().clamp(1.0, 6.0) as u8
            } else {
                0
            };
            for obj in &f.objs {
                if obj.ended {
                    continue;
                }
                match &obj.kind {
                    ObjKind::SpikeGrowth { squares, .. } if spike_step > 0 && !squares.is_empty() => {
                        let buf = extra.get_or_insert_with(|| vec![0u8; f.grid.cells()]);
                        for &(sx, sy) in squares {
                            if f.grid.in_bounds(sx, sy) {
                                let idx = f.grid.index(sx, sy);
                                buf[idx] = buf[idx].saturating_add(spike_step);
                            }
                        }
                    }
                    ObjKind::Entangle { squares, .. } if !squares.is_empty() => {
                        let buf = extra.get_or_insert_with(|| vec![0u8; f.grid.cells()]);
                        for &(sx, sy) in squares {
                            if f.grid.in_bounds(sx, sy) {
                                let idx = f.grid.index(sx, sy);
                                buf[idx] = buf[idx].saturating_add(2);
                            }
                        }
                    }
                    _ => {}
                }
            }
            extra
        } else {
            None
        };
        let has_active_hazards = hazard_extra.is_some();

        // Fog-of-war-honest walkable distance fields seeded ONLY from unmasked standing enemies.
        let active_seeds: Vec<usize> = known_enemies
            .iter()
            .copied()
            .filter(|&e| f.units[e].hp > 0 && (all_enemies_cc || !is_soft_cc(f, e)))
            .collect();
        let fallback_seeds: Vec<usize> = if active_seeds.is_empty() {
            known_enemies.iter().copied().filter(|&e| !f.units[e].dead()).collect()
        } else {
            active_seeds
        };
        let walk_dist_any = bfs_walk_dist_to_units_weighted(f, &fallback_seeds, hazard_extra.as_deref());
        let focus_seeds: Vec<usize> = match primary_focus {
            Some(e) => vec![e],
            None => fallback_seeds,
        };
        let walk_dist_focus = bfs_walk_dist_to_units_weighted(f, &focus_seeds, hazard_extra.as_deref());

        let mut view = Self {
            f,
            actor,
            masked,
            known_enemies,
            visible_enemies,
            allies,
            downed_allies,
            threat,
            focus_bonus,
            all_enemies_cc,
            active_enemy_count,
            standing_allies,
            enemy_has_aoe_caster,
            cleanup_mode,
            role,
            preferred_range_ft,
            best_now_offense: 0.0,
            best_now_action: 0.0,
            reachable_offense_exists: false,
            has_productive_move: true,
            has_active_hazards,
            has_competitive_melee,
            threatened_by_oa,
            walk_dist_any,
            walk_dist_focus,
            w,
        };
        view.best_now_offense = view.best_free_attack_or_cantrip_from(f.units[actor].pos);
        view.best_now_action = view.best_now_offense;
        view
    }

    #[inline]
    fn walk_dist_any_at(&self, pos: Pos) -> i32 {
        if !self.f.grid.in_bounds(pos.0, pos.1) {
            return 99;
        }
        let d = self.walk_dist_any[self.f.grid.index(pos.0, pos.1)];
        if d == u16::MAX { 99 } else { d as i32 }
    }

    #[inline]
    fn walk_dist_focus_at(&self, pos: Pos) -> i32 {
        if !self.f.grid.in_bounds(pos.0, pos.1) {
            return 99;
        }
        let d = self.walk_dist_focus[self.f.grid.index(pos.0, pos.1)];
        if d == u16::MAX { 99 } else { d as i32 }
    }

    #[inline]
    fn is_masked(&self, u: usize) -> bool {
        (self.masked & (1u32 << u)) != 0
    }

    fn slot_cost(&self, level: usize) -> f64 {
        let base = match level {
            0 => 0.0,
            1 => self.w.slot_cost_l1,
            2 => self.w.slot_cost_l2,
            _ => self.w.slot_cost_l3,
        };
        if self.cleanup_mode {
            base * 3.0
        } else if self.f.round == 0 {
            base * 0.75
        } else {
            base
        }
    }

    /// Value of currently held Concentration spell (discourages overwriting a strong buff/CC).
    fn current_concentration_value(&self) -> f64 {
        let Some(cid) = self.f.units[self.actor].concentration else {
            return 0.0;
        };
        let Some(obj) = self.f.objs.get(cid as usize) else {
            return 0.0;
        };
        if obj.ended {
            return 0.0;
        }
        match obj.spell {
            SpellId::Bless => {
                let live = obj.targets.iter().filter(|&&t| !self.f.units[t].dead() && self.f.units[t].hp > 0).count();
                live as f64 * 5.5
            }
            SpellId::HypnoticPattern => {
                let held = self.known_enemies.iter()
                    .filter(|&&e| !self.is_masked(e) && self.f.has_effect(e, EffKey::HypnoticPattern))
                    .map(|&e| self.threat[e])
                    .sum::<f64>();
                held * 1.4
            }
            SpellId::HoldPerson => {
                let held = self.known_enemies.iter()
                    .filter(|&&e| !self.is_masked(e) && self.f.units[e].has(St::Paralyzed))
                    .map(|&e| self.threat[e])
                    .sum::<f64>();
                held * 1.6
            }
            SpellId::Entangle | SpellId::SpikeGrowth | SpellId::CallLightning => 11.0,
            SpellId::ShieldOfFaith | SpellId::Blur | SpellId::ProtectionFromEvilAndGood | SpellId::Heroism => 7.5,
            SpellId::Hex | SpellId::HuntersMark | SpellId::DivineFavor => 6.0,
            SpellId::FaerieFire => 8.0,
            SpellId::BeaconOfHope => 9.0,
            SpellId::Silence | SpellId::FogCloud | SpellId::Invisibility => 5.5,
            _ => {
                if matches!(obj.kind, ObjKind::LuringSong { .. }) {
                    let lured = self.known_enemies.iter()
                        .filter(|&&e| self.f.units[e].lured_by.is_some_and(|(h, _, _)| h == self.actor))
                        .map(|&e| self.threat[e])
                        .sum::<f64>();
                    lured * 1.5 + 4.0
                } else {
                    4.0
                }
            }
        }
    }

    /// Expected value of dealing `exp_dmg` (spread ~`max_dmg`) to enemy `t` with hit probability `p_hit`.
    fn score_damage_to_enemy(&self, t: usize, p_hit: f64, exp_dmg: f64, max_dmg: f64, is_radiant_or_crit: bool) -> f64 {
        if self.is_masked(t) || self.f.units[t].dead() {
            return -20.0;
        }
        let tu = &self.f.units[t];
        // Downed PC (hp == 0, unconscious): high value to permanently eliminate if a healer is alive
        // (especially with 1+ death save failures or melee auto-crit = 2 failures); otherwise finish standing foes first.
        if tu.hp <= 0 {
            let healer_alive = self.known_enemies.iter().any(|&e| {
                e != t && self.f.units[e].hp > 0 && self.f.units[e].conscious() && unit_can_heal(self.f, e)
            });
            let base = if healer_alive {
                if tu.death_fails >= 1 {
                    self.threat[t] * 1.5 + 10.0
                } else {
                    self.threat[t] * 0.65 + 5.5
                }
            } else if self.active_enemy_count == 0 {
                10.0
            } else {
                1.5
            };
            return p_hit * base;
        }

        let soft_cc = is_soft_cc(self.f, t);
        let undead_fort_buf = if tu.t.undead_fortitude.is_some() && !is_radiant_or_crit { 7.0 } else { 0.0 };
        let eff_hp = (tu.hp + tu.temp_hp).max(1) as f64 + undead_fort_buf;
        let useful_dmg = exp_dmg.min(eff_hp * 1.12);

        let cond_dmg = if p_hit > 1e-6 { exp_dmg / p_hit } else { 0.0 };
        let p_kill_given_hit = if cond_dmg <= 0.0 {
            0.0
        } else if cond_dmg >= eff_hp * 1.45 {
            0.96
        } else if max_dmg < eff_hp {
            0.0
        } else {
            ((cond_dmg / eff_hp).powf(1.8)).clamp(0.05, 0.92)
        };
        let p_kill = p_hit * p_kill_given_hit;

        let mut val = useful_dmg + p_kill * self.threat[t] * self.w.kill_mult;

        if tu.concentration.is_some() && p_hit > 0.0 {
            let dc = ((cond_dmg * 0.5).floor() as i32).max(10);
            let p_break = self.f.save_fail_chance_est(t, Ability::Con, dc);
            val += p_hit * p_break * self.threat[t] * self.w.conc_break_mult;
        }

        val *= 1.0 + self.focus_bonus[t];

        if soft_cc && !self.all_enemies_cc {
            if p_kill >= 0.72 {
                val *= 0.65;
            } else {
                val = val * 0.12 - self.threat[t] * 0.65;
            }
        }

        val
    }

    fn score_damage_to_ally(&self, a: usize, p_hit: f64, exp_dmg: f64) -> f64 {
        let au = &self.f.units[a];
        if au.dead() {
            return 0.0;
        }
        if au.hp <= 0 {
            return -p_hit * (self.threat[a] * 2.2 + 12.0);
        }
        let eff_hp = (au.hp + au.temp_hp).max(1) as f64;
        let drop_risk = if exp_dmg >= eff_hp * 0.75 { self.threat[a] * 1.4 } else { 0.0 };
        let conc_risk = if au.concentration.is_some() {
            p_hit * self.f.save_fail_chance_est(a, Ability::Con, 10) * self.threat[a] * 0.9
        } else {
            0.0
        };
        -(exp_dmg * self.w.friendly_fire_mult + drop_risk + conc_risk)
    }

    fn score_heal_ally(&self, a: usize, exp_heal: f64) -> f64 {
        let au = &self.f.units[a];
        if au.dead() || au.cursed || exp_heal <= 0.0 {
            return -5.0;
        }
        let max_hp = self.f.max_hp_of(a).max(1) as f64;
        if au.hp <= 0 {
            let useful = exp_heal.min(max_hp);
            return self.threat[a] * self.w.revive_mult + useful * 0.85 + 10.0;
        }
        let missing = (max_hp - au.hp as f64).max(0.0);
        if missing <= 0.5 {
            return -8.0;
        }
        let useful = exp_heal.min(missing);
        let hp_frac = au.hp as f64 / max_hp;
        let urgency = if hp_frac < 0.30 {
            1.30
        } else if hp_frac < 0.50 {
            0.95
        } else if hp_frac < 0.72 {
            0.55
        } else {
            0.18
        };
        let conc_bonus = if au.concentration.is_some() && hp_frac < 0.55 { 3.0 } else { 0.0 };
        useful * urgency + conc_bonus
    }

    /// Chance that Sanctuary lets `actor` attack `target` (1 without the ward).
    fn ward_pass(&self, target: usize) -> f64 {
        sanctuary_pass(self.f, self.actor, target)
    }

    /// Analytic expected weapon attack value from an arbitrary anchor `origin`.
    fn score_weapon_attack_from(
        &self,
        atk_idx: usize,
        target: usize,
        origin: Pos,
        is_cleave: bool,
        is_two_weapon: bool,
        strike: Option<CunningStrike>,
        sacred: Option<SacredAttack>,
    ) -> f64 {
        let val = self.score_unwarded_attack_from(atk_idx, target, origin, is_cleave, is_two_weapon, strike, sacred);
        let saves = self.f.units[self.actor].t.attacks.get(atk_idx).is_some_and(|d| d.save_attack.is_some());
        if val > 0.0 && !saves { val * self.ward_pass(target) } else { val }
    }

    fn score_unwarded_attack_from(
        &self,
        atk_idx: usize,
        target: usize,
        origin: Pos,
        is_cleave: bool,
        is_two_weapon: bool,
        strike: Option<CunningStrike>,
        sacred: Option<SacredAttack>,
    ) -> f64 {
        if self.is_masked(target) || self.f.units[target].dead() {
            return -30.0;
        }
        let u = &self.f.units[self.actor];
        let Some(def) = u.t.attacks.get(atk_idx) else {
            return -20.0;
        };

        let dist_sq = self.f.dist_at(self.actor, origin, target);
        let dist_ft = dist_sq * 5;
        if dist_ft > def.range_max {
            return -20.0;
        }
        if origin != u.pos && !self.f.grid.line_of_effect(origin, self.f.units[target].pos) {
            return -20.0;
        }

        // Save-based NPC attack (e.g. Mummy Dreadful Glare, Sea Hag Horrific Appearance / Death Glare).
        if let Some((ab, dc)) = def.save_attack {
            let p_fail = self.f.save_fail_chance_est(target, ab, dc);
            let mut val = 0.0;
            if let Some(thresh) = def.drop_to_zero_hp_lte {
                let tu = &self.f.units[target];
                if tu.hp > 0 && tu.hp <= thresh {
                    val += p_fail * (tu.hp as f64 + self.threat[target] * self.w.kill_mult) * (1.0 + self.focus_bonus[target]);
                    return val + if def.bonus_action { 5.0 } else { 0.0 };
                }
            }
            if !def.no_damage {
                let mult = self.damage_mult_for_ai(target, def.damage_type);
                let mean = dice_mean(def.damage) * mult;
                val += self.score_damage_to_enemy(target, p_fail, p_fail * mean, dice_max(def.damage) * mult, def.damage_type == Dmg::Radiant);
            }
            val += self.score_on_hit_riders(target, def, p_fail);
            if def.bonus_action {
                val += 5.0;
            }
            return val;
        }

        let is_ranged = def.ranged;
        let cover = self.f.known_cover(Some(self.actor), origin, target, self.masked);
        let ac = self.f.armor_class(target) + cover;

        let mode = self.estimate_attack_roll_mode(def, target, origin, dist_ft, is_ranged);
        let mut to_hit = def.to_hit;
        if sacred.is_some() {
            to_hit += ability_mod(u.t.abil[Ability::Cha.idx()]).max(1);
        }
        if self.f.has_effect(self.actor, EffKey::Bless) {
            to_hit += 2;
        }
        let crit_thresh = if u.t.improved_critical { 19 } else { 20 };
        let (p_hit, mut p_crit) = attack_probs(to_hit, ac, mode, crit_thresh);
        let tu = &self.f.units[target];
        if dist_ft <= 5 && (tu.unconscious() || tu.has(St::Paralyzed)) {
            p_crit = p_hit;
        }

        // Use versatile two-handed die when at most one hand slot is occupied.
        let used_hands: f64 = u.t.gear.iter().map(|&(_, h)| h).sum();
        let active_die = match def.versatile {
            Some(vd) if used_hands <= 1.0 => vd,
            _ => def.damage,
        };
        let mut dmg_mod = active_die.modifier;
        if is_cleave || is_two_weapon {
            if dmg_mod > 0 {
                dmg_mod = 0;
            }
        }
        if !is_ranged && def.ability == AtkAbility::Str && u.raging {
            dmg_mod += u.t.rage_damage;
        }
        let primary_dice_mean = dice_mean_gwf(active_die, def.gwf);
        let base_hit = (primary_dice_mean + dmg_mod as f64).max(0.0);
        let base_crit_extra = if active_die.sides > 0 { primary_dice_mean } else { 0.0 };

        let primary_dt = if sacred.is_some_and(|s| s.radiant) {
            Dmg::Radiant
        } else {
            def.damage_type
        };
        let p_mult = self.damage_mult_for_ai(target, primary_dt);
        let mut exp_dmg = (p_hit * base_hit + p_crit * base_crit_extra) * p_mult;
        let mut max_dmg = (dice_max(active_die) + (dmg_mod - active_die.modifier) as f64).max(0.0) * p_mult;

        // Graze mastery: guaranteed ability mod damage on miss.
        if let Some(graze_mod) = def.graze {
            if p_hit < 1.0 && graze_mod > 0 {
                exp_dmg += (1.0 - p_hit) * (graze_mod as f64) * p_mult;
            }
        }

        // Additional riders on AttackDef.
        for &(dice, dt) in &def.additional {
            let m = self.damage_mult_for_ai(target, dt);
            exp_dmg += (p_hit * dice_mean(dice) + p_crit * dice_only_mean(dice)) * m;
            max_dmg += dice_max(dice) * m;
        }
        if mode == RollMode::Advantage {
            for &(dice, dt) in &def.additional_adv {
                let m = self.damage_mult_for_ai(target, dt);
                exp_dmg += (p_hit * dice_mean(dice) + p_crit * dice_only_mean(dice)) * m;
                max_dmg += dice_max(dice) * m;
            }
        }

        // Sneak Attack (Rogue).
        if u.t.sneak_attack_dice > 0
            && u.sneak_attack_turn.is_none()
            && (def.ability == AtkAbility::Finesse || is_ranged)
        {
            let ally_adj = self.allies.iter().any(|&a| {
                a != self.actor
                    && self.f.units[a].conscious()
                    && !self.f.units[a].incapacitated()
                    && self.f.dist(a, target) <= 1
            });
            let eligible = mode == RollMode::Advantage || (mode != RollMode::Disadvantage && ally_adj);
            if eligible {
                let sneak_dice = (i32::from(u.t.sneak_attack_dice) - if strike.is_some() { 1 } else { 0 }).max(0);
                if sneak_dice > 0 {
                    exp_dmg += (p_hit + p_crit) * (sneak_dice as f64 * 3.5) * p_mult;
                    max_dmg += sneak_dice as f64 * 6.0 * p_mult;
                }
            }
        }

        // Barbarian Frenzy (+2d6 while Raging + Reckless on first STR melee hit).
        if !is_ranged && !is_cleave && u.raging && u.reckless && u.t.frenzy && !u.frenzy_hit && def.ability == AtkAbility::Str {
            let f_dice = u.t.rage_damage.max(2) as f64 * 3.5;
            exp_dmg += (p_hit + p_crit) * f_dice * p_mult;
            max_dmg += u.t.rage_damage.max(2) as f64 * 6.0 * p_mult;
        }

        // Hex (+1d6 necrotic), Hunter's Mark (+1d6 force), Colossus Slayer (+1d8).
        if self.f.r36_hex_active_on(self.actor, target) {
            let m = self.damage_mult_for_ai(target, Dmg::Necrotic);
            exp_dmg += (p_hit + p_crit) * 3.5 * m;
            max_dmg += 6.0 * m;
        }
        if self.f.r37_hm_active_on(self.actor, target) {
            let m = self.damage_mult_for_ai(target, Dmg::Force);
            exp_dmg += (p_hit + p_crit) * 3.5 * m;
            max_dmg += 6.0 * m;
        }
        if self.f.r37_colossus_slayer_ready(self.actor, target, def.savage) {
            exp_dmg += (p_hit + p_crit) * 4.5 * p_mult;
            max_dmg += 8.0 * p_mult;
        }

        // Savage Attacker bump on first weapon hit of turn.
        if u.t.savage_attacker && def.savage && u.savage_turn.is_none() && def.damage.sides >= 6 {
            exp_dmg += p_hit * (def.damage.sides as f64 * 0.18) * p_mult;
        }

        let is_rad = primary_dt == Dmg::Radiant || p_crit > 0.5;
        let mut val = self.score_damage_to_enemy(target, p_hit, exp_dmg, max_dmg, is_rad);

        // Weapon masteries.
        if def.vex && !tu.dead() && tu.hp > 0 {
            val += p_hit * 2.2;
        }
        if def.sap && !tu.dead() && tu.hp > 0 && !is_soft_cc(self.f, target) {
            val += p_hit * (self.threat[target] * 0.22).min(4.0);
        }
        if def.slow && tu.hp > 0 {
            val += p_hit * 1.4;
        }

        // Cunning Strike rider valuation (forgoes 1d6 Sneak Attack).
        if let Some(cs) = strike {
            let cs_dc = i32::from(u.t.cunning_strike_dc);
            match cs {
                CunningStrike::Trip => {
                    if !tu.prone() && !tu.t.immune_prone && tu.t.size_rank <= 3 {
                        let pf = self.f.save_fail_chance_est(target, Ability::Dex, cs_dc);
                        val += p_hit * pf * (3.5 + self.allies.len().min(3) as f64 * 1.2);
                    }
                }
                CunningStrike::Poison => {
                    if !tu.t.immune_poisoned && !tu.poisoned() && !is_soft_cc(self.f, target) {
                        let pf = self.f.save_fail_chance_est(target, Ability::Con, cs_dc);
                        val += p_hit * pf * (self.threat[target] * 0.55).min(8.0);
                    }
                }
                CunningStrike::Withdraw => {
                    if self.threatened_by_oa || u.hp * 2 < self.f.max_hp_of(self.actor) {
                        val += p_hit * 4.5;
                    } else {
                        val += p_hit * 0.8;
                    }
                }
            }
        }

        val += self.score_on_hit_riders(target, def, p_hit);

        if primary_dt == Dmg::Fire && tu.t.aversion_to_fire && tu.aversion_to_fire_turns == 0 {
            val += p_hit * (self.threat[target] * 0.45);
        }
        if def.kill_at_zero && tu.hp > 0 && tu.hp <= (max_dmg as i32) {
            val += p_hit * 4.0;
        }
        if def.bonus_action {
            val += 5.0;
        }
        // Never throw away your LAST weapon (which leaves e.g. a Goblin Minion permanently disarmed),
        // unless the throw is very likely to finish the target right now.
        if def.thrown {
            if let Some(inv_idx) = def.npc_item {
                let left = u.items.get(inv_idx as usize).copied().unwrap_or(0);
                if left <= 1 && (tu.hp as f64) > exp_dmg * 1.15 {
                    val -= 14.0;
                }
            }
        }

        val
    }

    fn score_on_hit_riders(&self, target: usize, def: &AttackDef, p_hit: f64) -> f64 {
        let tu = &self.f.units[target];
        if tu.hp <= 0 {
            return 0.0;
        }
        let mut bonus = 0.0;
        for oh in &def.on_hit {
            match oh {
                OnHit::SaveCondition { ability, dc, not_undead, not_elf, .. } => {
                    if (*not_undead && tu.t.undead) || (*not_elf && tu.t.elf) || tu.t.immune_paralyzed || tu.has(St::Paralyzed) {
                        continue;
                    }
                    let pf = self.f.save_fail_chance_est(target, *ability, *dc);
                    bonus += p_hit * pf * (self.threat[target] * 1.45 + 6.0);
                }
                OnHit::Frighten => {
                    if !tu.t.immune_frightened {
                        bonus += p_hit * (self.threat[target] * 0.55 + 2.5);
                    }
                }
                OnHit::Prone { max_size_rank } => {
                    if !tu.prone() && !tu.t.immune_prone && tu.t.size_rank <= *max_size_rank {
                        bonus += p_hit * 3.8;
                    }
                }
                OnHit::Grapple { max_size_rank, .. } => {
                    if !tu.is_grappled() && !tu.t.immune_grappled && max_size_rank.is_none_or(|r| tu.t.size_rank <= r) {
                        bonus += p_hit * 3.2;
                    }
                }
                OnHit::Curse => {
                    if !tu.cursed {
                        bonus += p_hit * 5.0;
                    }
                }
                OnHit::StrengthDrain => {
                    let s = tu.strength();
                    let drain_val = if s <= 4 {
                        self.threat[target] * 1.4 + 12.0
                    } else if s <= 9 {
                        8.5
                    } else if s <= 13 {
                        5.5
                    } else {
                        3.8
                    };
                    bonus += p_hit * drain_val;
                }
                OnHit::LifeDrain => {
                    bonus += p_hit * 4.5;
                }
                OnHit::Charm { ai_value, .. } => {
                    if !tu.t.immune_charmed {
                        bonus += p_hit * (*ai_value).max(4.0);
                    }
                }
                OnHit::Push { .. } => {
                    bonus += p_hit * 1.2;
                }
                OnHit::ConsumeLife { heal_die } => {
                    bonus += p_hit * dice_mean(*heal_die) * 0.7;
                }
            }
        }
        if let Some(dc) = def.homunculus_bite_dc {
            if !tu.t.immune_poisoned && !tu.poisoned() {
                let pf = self.f.save_fail_chance_est(target, Ability::Con, dc);
                bonus += p_hit * pf * (self.threat[target] * 0.55 + 3.0);
            }
        }
        bonus
    }

    fn damage_mult_for_ai(&self, target: usize, dt: Dmg) -> f64 {
        if dt == Dmg::Lightning && self.f.units[target].t.lightning_absorption {
            return -1.2;
        }
        self.f.damage_multiplier_est(target, dt)
    }

    fn estimate_attack_roll_mode(
        &self,
        def: &AttackDef,
        target: usize,
        origin: Pos,
        dist_ft: i32,
        is_ranged: bool,
    ) -> RollMode {
        let u = &self.f.units[self.actor];
        let tu = &self.f.units[target];
        let mut adv = false;
        let mut dis = false;

        if u.reckless && !is_ranged && def.ability == AtkAbility::Str {
            adv = true;
        }
        if u.steady_aim_adv || u.vex_target == Some(target) {
            adv = true;
        }
        if u.hidden() || (u.invisible() && tu.t.blindsight <= 0 && !self.f.has_effect(target, EffKey::SeeInvisibility)) {
            adv = true;
        }
        if self.f.has_effect(target, EffKey::FaerieFire)
            || self.f.has_effect(target, EffKey::TargetedAdvantageOverride)
            || tu.has(St::Restrained)
            || tu.has(St::Paralyzed)
            || tu.has(St::Stunned)
            || tu.unconscious()
        {
            adv = true;
        }
        if tu.prone() {
            if dist_ft <= 5 {
                adv = true;
            } else {
                dis = true;
            }
        }
        if u.t.pack_tactics {
            let ally_near = self.allies.iter().any(|&a| {
                a != self.actor
                    && self.f.units[a].conscious()
                    && !self.f.units[a].incapacitated()
                    && self.f.dist(a, target) <= 1
            });
            if ally_near {
                adv = true;
            }
        }
        if matches!(def.advantage_if, Some(AdvCond::TargetGrappledBySource))
            && tu.grappled_by.iter().any(|&(g, _)| g == self.actor)
        {
            adv = true;
        }
        if tu.help_distract.iter().any(|&h| self.f.allies(self.actor, h)) {
            adv = true;
        }

        if u.poisoned() || u.prone() || u.has(St::Restrained) || u.aversion_to_fire_turns > 0 {
            dis = true;
        }
        if tu.dodge && !tu.incapacitated() && !tu.is_grappled() {
            dis = true;
        }
        if tu.invisible() && u.t.blindsight <= 0 && !self.f.has_effect(self.actor, EffKey::SeeInvisibility) {
            dis = true;
        }
        if self.f.has_effect(target, EffKey::AttackedAdvantageModifier) || tu.t.blurred_form {
            dis = true;
        }
        if self.f.has_effect(self.actor, EffKey::ViciousMockery) || u.sap.is_some() {
            dis = true;
        }
        if is_ranged {
            if dist_ft > def.range {
                dis = true;
            }
            let enemy_close = self.visible_enemies.iter().any(|&e| {
                let eu = &self.f.units[e];
                eu.conscious() && !eu.incapacitated() && self.f.dist_at(self.actor, origin, e) <= 1
            });
            if enemy_close {
                dis = true;
            }
        }
        if !u.frightened_by.is_empty() || !u.source_fear.is_empty() {
            dis = true;
        }

        RollMode::from_flags(adv, dis)
    }

    /// Fog-of-war-honest spell attack (p_hit, p_crit) from `origin`, using `known_cover(..., self.masked)`.
    fn spell_attack_probs_from(&self, target: usize, origin: Pos, range_ft: i32) -> (f64, f64) {
        let u = &self.f.units[self.actor];
        let tu = &self.f.units[target];
        let is_ranged = range_ft > 5;
        let dist_ft = self.f.dist_at(self.actor, origin, target) * 5;
        let cover = self.f.known_cover(Some(self.actor), origin, target, self.masked);
        let ac = self.f.armor_class(target) + cover;

        let mut adv = false;
        let mut dis = false;
        if u.innate_sorcery > 0 {
            adv = true;
        }
        if u.hidden() || (u.invisible() && tu.t.blindsight <= 0 && !self.f.has_effect(target, EffKey::SeeInvisibility)) {
            adv = true;
        }
        if self.f.has_effect(target, EffKey::FaerieFire)
            || self.f.has_effect(target, EffKey::TargetedAdvantageOverride)
            || tu.has(St::Restrained)
            || tu.has(St::Paralyzed)
            || tu.has(St::Stunned)
            || tu.unconscious()
        {
            adv = true;
        }
        if tu.prone() {
            if dist_ft <= 5 { adv = true; } else { dis = true; }
        }
        if u.poisoned() || u.prone() || u.has(St::Restrained) || u.aversion_to_fire_turns > 0 {
            dis = true;
        }
        if tu.dodge && !tu.incapacitated() && !tu.is_grappled() {
            dis = true;
        }
        if tu.invisible() && u.t.blindsight <= 0 && !self.f.has_effect(self.actor, EffKey::SeeInvisibility) {
            dis = true;
        }
        if self.f.has_effect(target, EffKey::AttackedAdvantageModifier) || tu.t.blurred_form {
            dis = true;
        }
        if self.f.has_effect(self.actor, EffKey::ViciousMockery) || u.sap.is_some() {
            dis = true;
        }
        if is_ranged {
            let enemy_close = self.visible_enemies.iter().any(|&e| {
                let eu = &self.f.units[e];
                eu.conscious() && !eu.incapacitated() && self.f.dist_at(self.actor, origin, e) <= 1
            });
            if enemy_close {
                dis = true;
            }
        }
        let mode = RollMode::from_flags(adv, dis);
        let mut to_hit = u.t.caster.as_ref().map_or(5, |cs| cs.spell_attack);
        if self.f.has_effect(self.actor, EffKey::Bless) {
            to_hit += 2;
        }
        let (ph, mut pc) = attack_probs(to_hit, ac, mode, 20);
        if dist_ft <= 5 && (tu.unconscious() || tu.has(St::Paralyzed)) {
            pc = ph;
        }
        let ward = self.ward_pass(target);
        (ph * ward, pc * ward)
    }

    /// Effective multiplier for starting an Action with attack `atk_name`: accounts for
    /// Extra Attack and monster `multiattack` combos (e.g. Ghoul 2x Bite vs 1x Claw,
    /// Mummy 2x Rotting Fist + Dreadful Glare, Dryad Vine Lash + Charm Monster).
    fn action_attack_multiplier(&self, atk_name: &str, def: &AttackDef) -> f64 {
        let u = &self.f.units[self.actor];
        if u.action <= 0 {
            return 1.0;
        }
        if !u.t.multiattack.is_empty() {
            let mut best_scale = 1.0f64;
            for combo in &u.t.multiattack {
                if combo.iter().any(|&n| n == atk_name) {
                    // Count remaining entries in this combo (full weight for repeats, 0.75 for secondary rider/spell).
                    let mut scale = 1.0f64;
                    let mut skipped_self = false;
                    for &entry in combo {
                        if !skipped_self && entry == atk_name {
                            skipped_self = true;
                            continue;
                        }
                        if entry == atk_name {
                            scale += 0.90;
                        } else {
                            scale += 0.70;
                        }
                    }
                    if scale > best_scale {
                        best_scale = scale;
                    }
                }
            }
            return best_scale;
        }
        if def.save_attack.is_some() && def.no_damage {
            return 1.0;
        }
        if u.t.extra_attacks > 1 {
            1.0 + (u.t.extra_attacks as f64 - 1.0) * 0.90
        } else {
            1.0
        }
    }

    fn best_free_attack_or_cantrip_from(&self, origin: Pos) -> f64 {
        let u = &self.f.units[self.actor];
        let mut best = 0.0f64;

        if u.action > 0 || u.extra_attacks_remaining > 0 {
            for (ai, def) in u.t.attacks.iter().enumerate() {
                if !self.f.attack_available(self.actor, ai) {
                    continue;
                }
                let atk_scale = if u.action > 0 {
                    self.action_attack_multiplier(def.name, def)
                } else {
                    (u.extra_attacks_remaining as f64).clamp(1.0, 3.0)
                };
                for &e in &self.known_enemies {
                    if self.f.units[e].dead() || !self.f.attack_target_allowed(self.actor, e, def) {
                        continue;
                    }
                    if self.f.dist_at(self.actor, origin, e) * 5 <= def.range_max
                        && self.f.grid.line_of_effect(origin, self.f.units[e].pos)
                    {
                        let v = self.score_weapon_attack_from(ai, e, origin, false, false, None, None) * atk_scale;
                        if v > best {
                            best = v;
                        }
                    }
                }
            }
        }

        if u.action > 0 {
            if let Some(caster) = u.t.caster.as_ref() {
                let tier = cantrip_tier(u.t.level) as f64;
                for &sp in &caster.spells {
                    let (range_ft, mean_dmg, dt, is_save) = match sp {
                        SpellId::Firebolt => (120, 5.5 * tier, Dmg::Fire, None),
                        SpellId::EldritchBlast => (120, 5.5 * tier, Dmg::Force, None),
                        SpellId::RayOfFrost => (60, 4.5 * tier, Dmg::Cold, None),
                        SpellId::SorcerousBurst => (120, 4.8 * tier, Dmg::Fire, None),
                        SpellId::StarryWisp => (60, 4.5 * tier, Dmg::Radiant, None),
                        SpellId::SacredFlame => (60, 4.5 * tier, Dmg::Radiant, Some(Ability::Dex)),
                        SpellId::ViciousMockery => (60, 2.5 * tier, Dmg::Psychic, Some(Ability::Wis)),
                        SpellId::PoisonSpray => (30, 6.5 * tier, Dmg::Poison, None),
                        SpellId::ShockingGrasp => (5, 4.5 * tier, Dmg::Lightning, None),
                        _ => continue,
                    };
                    for &e in &self.known_enemies {
                        if self.f.units[e].dead() {
                            continue;
                        }
                        let d_ft = self.f.dist_at(self.actor, origin, e) * 5;
                        if d_ft > range_ft {
                            continue;
                        }
                        if !self.f.grid.line_of_effect(origin, self.f.units[e].pos) {
                            continue;
                        }
                        let m = self.damage_mult_for_ai(e, dt);
                        let (p, exp) = if let Some(ab) = is_save {
                            let pf = self.f.save_fail_chance_est(e, ab, caster.dc);
                            (pf, pf * mean_dmg * m)
                        } else {
                            let (ph, pc) = self.spell_attack_probs_from(e, origin, range_ft);
                            (ph, (ph + pc) * mean_dmg * m)
                        };
                        let v = self.score_damage_to_enemy(e, p, exp, mean_dmg * 1.8 * m, dt == Dmg::Radiant);
                        if v > best {
                            best = v;
                        }
                    }
                }
            }
        }
        best
    }

    fn score_spell(&self, c: &Cast) -> f64 {
        let u = &self.f.units[self.actor];
        let caster = u.t.caster.as_ref();
        let dc = caster.map_or(13, |cs| cs.dc) + if u.innate_sorcery > 0 { 1 } else { 0 };
        let tier = cantrip_tier(u.t.level) as f64;
        let lvl = c.at_level.max(0) as usize;
        let slot_pen = if c.free || lvl == 0 { 0.0 } else { self.slot_cost(lvl) };
        let mm_pen = match c.mm {
            Some(Mm::Empowered) => 0.9,
            Some(Mm::Heightened) => 1.5,
            None => 0.0,
        };
        let emp_mult = if c.mm == Some(Mm::Empowered) { 1.18 } else { 1.0 };
        let conc_pen = if c.spell.concentration() {
            self.current_concentration_value()
        } else {
            0.0
        };

        let raw = match c.spell {
            SpellId::Firebolt | SpellId::RayOfFrost | SpellId::SorcerousBurst
            | SpellId::StarryWisp | SpellId::PoisonSpray | SpellId::ShockingGrasp
            | SpellId::EldritchBlast | SpellId::GuidingBolt | SpellId::ChromaticOrb
            | SpellId::RayOfSickness | SpellId::IceKnife => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.is_masked(t) || self.f.units[t].dead() {
                    return -20.0;
                }
                let (range_ft, mean_dice, max_dice, dt, rider) = match c.spell {
                    SpellId::Firebolt => (120, 5.5 * tier, 10.0 * tier, Dmg::Fire, 0.0),
                    SpellId::EldritchBlast => {
                        let beams = tier;
                        let agonizing = if u.t.agonizing_blast {
                            ability_mod(u.t.abil[Ability::Cha.idx()]).max(0) as f64
                        } else { 0.0 };
                        let hex_b = if self.f.r36_hex_active_on(self.actor, t) { 3.5 } else { 0.0 };
                        (120, beams * (5.5 + agonizing + hex_b), beams * (10.0 + agonizing + 6.0), Dmg::Force, 0.0)
                    }
                    SpellId::RayOfFrost => (60, 4.5 * tier, 8.0 * tier, Dmg::Cold, 1.4),
                    SpellId::SorcerousBurst => (120, 4.9 * tier, 12.0 * tier, c.dt.unwrap_or(Dmg::Fire), 0.0),
                    SpellId::StarryWisp => (60, 4.5 * tier, 8.0 * tier, Dmg::Radiant, 1.0),
                    SpellId::PoisonSpray => (30, 6.5 * tier, 12.0 * tier, Dmg::Poison, 0.0),
                    SpellId::ShockingGrasp => (5, 4.5 * tier, 8.0 * tier, Dmg::Lightning, 2.2),
                    SpellId::GuidingBolt => {
                        let d = (3 + lvl.max(1)) as f64;
                        (120, d * 3.5, d * 6.0, Dmg::Radiant, 3.2)
                    }
                    SpellId::ChromaticOrb => {
                        let d = (2 + lvl.max(1)) as f64;
                        let dt = c.dt.unwrap_or(Dmg::Thunder);
                        let has_bounce = self.visible_enemies.iter().any(|&e| e != t && self.f.dist(t, e) <= 6);
                        let bounce_mult = if has_bounce { 1.32 } else { 1.0 };
                        (90, d * 4.5 * bounce_mult, d * 8.0, dt, 0.0)
                    }
                    SpellId::RayOfSickness => {
                        let d = (1 + lvl.max(1)) as f64;
                        let pois = if !self.f.units[t].t.immune_poisoned && !self.f.units[t].poisoned() {
                            self.threat[t] * 0.45
                        } else { 0.0 };
                        (60, d * 4.5, d * 8.0, Dmg::Poison, pois)
                    }
                    SpellId::IceKnife => {
                        let splash_d = (1 + lvl.max(1)) as f64;
                        let mut splash_val = 0.0;
                        let tp = self.f.units[t].pos;
                        for &e in &self.known_enemies {
                            if (self.f.units[e].pos.0 - tp.0).abs().max((self.f.units[e].pos.1 - tp.1).abs()) <= 1 {
                                let pf = self.f.save_fail_chance_est(e, Ability::Dex, dc);
                                let m = self.damage_mult_for_ai(e, Dmg::Cold);
                                splash_val += self.score_damage_to_enemy(e, pf, pf * splash_d * 3.5 * m, splash_d * 6.0 * m, false);
                            }
                        }
                        for &a in &self.allies {
                            if (self.f.units[a].pos.0 - tp.0).abs().max((self.f.units[a].pos.1 - tp.1).abs()) <= 1 {
                                let pf = self.f.save_fail_chance_est(a, Ability::Dex, dc);
                                let m = self.damage_mult_for_ai(a, Dmg::Cold);
                                splash_val += self.score_damage_to_ally(a, pf, pf * splash_d * 3.5 * m);
                            }
                        }
                        (60, 5.5, 10.0, Dmg::Piercing, splash_val)
                    }
                    _ => (60, 4.5, 8.0, Dmg::Force, 0.0),
                };
                let (p_hit, p_crit) = self.spell_attack_probs_from(t, u.pos, range_ft);
                let m = self.damage_mult_for_ai(t, dt);
                let mut exp = (p_hit + p_crit) * mean_dice * emp_mult * m;
                if lvl == 0 && u.t.potent_cantrip {
                    exp += (1.0 - p_hit) * 0.5 * mean_dice * emp_mult * m;
                }
                let mut v = self.score_damage_to_enemy(t, p_hit, exp, max_dice * m, dt == Dmg::Radiant) + p_hit * rider;
                if dt == Dmg::Fire && self.f.units[t].t.aversion_to_fire && self.f.units[t].aversion_to_fire_turns == 0 {
                    v += p_hit * self.threat[t] * 0.45;
                }
                // Avoid burning a leveled spell slot to massively overkill a nearly-dead target.
                if lvl >= 1 && !c.free && self.f.units[t].hp > 0 {
                    let ehp = (self.f.units[t].hp + self.f.units[t].temp_hp) as f64;
                    let raw_mean = mean_dice * emp_mult * m;
                    if raw_mean > ehp * 1.75 && ehp <= 8.0 {
                        v -= (raw_mean - ehp) * 0.35;
                    }
                }
                v
            }

            SpellId::ScorchingRay => {
                let rays = if c.targets.is_empty() { lvl.max(2) + 1 } else { c.targets.len() };
                let mut total = 0.0;
                for &t in c.targets.iter().take(rays) {
                    if self.is_masked(t) || self.f.units[t].dead() {
                        continue;
                    }
                    let (p_hit, p_crit) = self.spell_attack_probs_from(t, u.pos, 120);
                    let m = self.damage_mult_for_ai(t, Dmg::Fire);
                    let exp = (p_hit + p_crit) * 7.0 * emp_mult * m;
                    total += self.score_damage_to_enemy(t, p_hit, exp, 12.0 * m, false);
                }
                total
            }

            SpellId::MagicMissile => {
                let mut by_t: Vec<(usize, i32)> = Vec::new();
                for &t in &c.targets {
                    if self.is_masked(t) || self.f.units[t].dead() {
                        continue;
                    }
                    if let Some(e) = by_t.iter_mut().find(|x| x.0 == t) {
                        e.1 += 1;
                    } else {
                        by_t.push((t, 1));
                    }
                }
                let mut total = 0.0;
                for (t, darts) in by_t {
                    let shield_risk = self.f.units[t].has_reaction()
                        && self.f.units[t].t.caster.as_ref().is_some_and(|cs| {
                            cs.reaction_spells.contains(&SpellId::Shield) && self.f.units[t].slots.iter().skip(1).any(|&s| s > 0)
                        });
                    if shield_risk {
                        total += 2.0;
                        continue;
                    }
                    let m = self.damage_mult_for_ai(t, Dmg::Force);
                    let mean = darts as f64 * 3.5 * m;
                    let max_d = darts as f64 * 5.0 * m;
                    let mut v = self.score_damage_to_enemy(t, 1.0, mean, max_d, false);
                    if darts > 1 && self.f.units[t].concentration.is_some() {
                        let p_fail = self.f.save_fail_chance_est(t, Ability::Con, 10);
                        v += (darts - 1) as f64 * p_fail * self.threat[t] * 0.45;
                    }
                    total += v;
                }
                total
            }

            SpellId::SacredFlame | SpellId::ViciousMockery => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.is_masked(t) || self.f.units[t].dead() {
                    return -20.0;
                }
                let (ab, mean_d, max_d, dt, dis_rider) = if c.spell == SpellId::SacredFlame {
                    (Ability::Dex, 4.5 * tier, 8.0 * tier, Dmg::Radiant, 0.0)
                } else {
                    let dis_b = if !self.f.has_effect(t, EffKey::ViciousMockery) && !is_soft_cc(self.f, t) {
                        (self.threat[t] * 0.28).min(5.0)
                    } else { 0.0 };
                    (Ability::Wis, 2.5 * tier, 4.0 * tier, Dmg::Psychic, dis_b)
                };
                let pf = self.f.save_fail_chance_est(t, ab, dc);
                let m = self.damage_mult_for_ai(t, dt);
                let mut exp = pf * mean_d * m;
                if u.t.potent_cantrip {
                    exp += (1.0 - pf) * 0.5 * mean_d * m;
                }
                self.score_damage_to_enemy(t, pf, exp, max_d * m, dt == Dmg::Radiant) + pf * dis_rider
            }

            SpellId::Fireball | SpellId::Shatter | SpellId::AcidSplash | SpellId::CallLightning => {
                let Some(center) = c.point else { return -20.0 };
                let (radius_sq, ab, mean_d, max_d, dt, half_on_save) = match c.spell {
                    SpellId::Fireball => {
                        let d = (5 + lvl.max(3)) as f64;
                        (4, Ability::Dex, d * 3.5, d * 6.0, Dmg::Fire, true)
                    }
                    SpellId::Shatter => {
                        let d = (1 + lvl.max(2)) as f64;
                        (2, Ability::Con, d * 4.5, d * 8.0, Dmg::Thunder, true)
                    }
                    SpellId::CallLightning => {
                        let d = lvl.max(3) as f64;
                        (1, Ability::Dex, d * 5.5, d * 10.0, Dmg::Lightning, true)
                    }
                    _ => (1, Ability::Dex, 3.5 * tier, 6.0 * tier, Dmg::Acid, false),
                };
                self.score_sphere_damage(center, radius_sq, ab, dc, mean_d * emp_mult, max_d, dt, half_on_save, c.heightened_target)
                    + if c.spell == SpellId::CallLightning { 8.0 } else { 0.0 }
            }

            SpellId::BurningHands => {
                let Some(dir) = c.point else { return -20.0 };
                let d = (2 + lvl.max(1)) as f64;
                let sqs = self.f.squares_in_cone(u.pos, dir, 3, false);
                self.score_squares_damage(&sqs, Ability::Dex, dc, d * 3.5 * emp_mult, d * 6.0, Dmg::Fire, true, c.heightened_target)
            }

            SpellId::Thunderwave => {
                let Some(toward) = c.point else { return -20.0 };
                let d = (1 + lvl.max(1)) as f64;
                let sqs = self.f.cube_squares(u.pos, toward, 3);
                self.score_squares_damage(&sqs, Ability::Con, dc, d * 4.5 * emp_mult, d * 8.0, Dmg::Thunder, true, c.heightened_target)
            }

            SpellId::LightningBolt => {
                let Some(dir) = c.point else { return -20.0 };
                let d = (5 + lvl.max(3)) as f64;
                let sqs = line_squares_approx(self.f, u.pos, dir, 20);
                self.score_squares_damage(&sqs, Ability::Dex, dc, d * 3.5 * emp_mult, d * 6.0, Dmg::Lightning, true, c.heightened_target)
            }

            SpellId::HypnoticPattern => {
                let Some(center) = c.point else { return -20.0 };
                let mut total = 0.0;
                for &e in &self.known_enemies {
                    let eu = &self.f.units[e];
                    if eu.hp <= 0 || eu.t.immune_charmed || is_soft_cc(self.f, e) {
                        continue;
                    }
                    if in_cube_centered(eu.pos, center, 3) && self.f.grid.line_of_effect(center, eu.pos) {
                        let pf = self.f.save_fail_chance_adv(e, Ability::Wis, dc, c.heightened_target == Some(e));
                        total += pf * (self.threat[e] * 1.9 + 5.0);
                    }
                }
                for &a in &self.allies {
                    let au = &self.f.units[a];
                    if au.hp > 0 && !au.t.immune_charmed && in_cube_centered(au.pos, center, 3) {
                        let pf = self.f.save_fail_chance_est(a, Ability::Wis, dc);
                        total -= pf * (self.threat[a] * 2.4 + 6.0);
                    }
                }
                total
            }

            SpellId::Entangle => {
                let Some(center) = c.point else { return -20.0 };
                let mut total = 0.0;
                for &e in &self.known_enemies {
                    let eu = &self.f.units[e];
                    if eu.hp > 0 && !eu.has(St::Restrained) && !eu.t.immune_restrained && in_cube_centered(eu.pos, center, 2) {
                        let pf = self.f.save_fail_chance_est(e, Ability::Str, dc);
                        total += pf * (self.threat[e] * 0.95 + 4.5);
                    }
                }
                for &a in &self.allies {
                    let au = &self.f.units[a];
                    if au.hp > 0 && in_cube_centered(au.pos, center, 2) {
                        let pf = self.f.save_fail_chance_est(a, Ability::Str, dc);
                        total -= pf * (self.threat[a] * 1.15 + 4.0);
                    }
                }
                total
            }

            SpellId::FaerieFire => {
                let Some(center) = c.point else { return -20.0 };
                let mut total = 0.0;
                for &e in &self.known_enemies {
                    let eu = &self.f.units[e];
                    if eu.hp > 0 && !self.f.has_effect(e, EffKey::FaerieFire) && in_cube_centered(eu.pos, center, 2) {
                        let pf = self.f.save_fail_chance_est(e, Ability::Dex, dc);
                        let invis_bonus = if eu.invisible() { 8.0 } else { 0.0 };
                        total += pf * (4.8 + invis_bonus + self.threat[e] * 0.35);
                    }
                }
                for &a in &self.allies {
                    if self.f.units[a].hp > 0 && in_cube_centered(self.f.units[a].pos, center, 2) {
                        total -= 3.5;
                    }
                }
                total
            }

            SpellId::Sleep => {
                let Some(center) = c.point else { return -20.0 };
                let mut total = 0.0;
                for &e in &self.known_enemies {
                    let eu = &self.f.units[e];
                    if eu.hp > 0 && !eu.t.elf && !eu.t.undead && !eu.t.immune_exhaustion && !is_soft_cc(self.f, e)
                        && (eu.pos.0 - center.0).abs().max((eu.pos.1 - center.1).abs()) <= 1
                    {
                        let pf = self.f.save_fail_chance_est(e, Ability::Wis, dc);
                        total += pf * (self.threat[e] * 1.45 + 3.5);
                    }
                }
                for &a in &self.allies {
                    let au = &self.f.units[a];
                    if au.hp > 0 && !au.t.elf && (au.pos.0 - center.0).abs().max((au.pos.1 - center.1).abs()) <= 1 {
                        total -= self.threat[a] * 1.6;
                    }
                }
                total
            }

            SpellId::HoldPerson => {
                let mut total = 0.0;
                for &t in &c.targets {
                    if self.is_masked(t) || self.f.units[t].hp <= 0 || !self.f.units[t].t.humanoid
                        || self.f.units[t].t.immune_paralyzed || self.f.units[t].has(St::Paralyzed)
                    {
                        continue;
                    }
                    let pf = self.f.save_fail_chance_adv(t, Ability::Wis, dc, c.heightened_target == Some(t));
                    total += pf * (self.threat[t] * 2.1 + 7.0);
                }
                total
            }

            SpellId::Command => {
                let mut total = 0.0;
                for &t in &c.targets {
                    if self.is_masked(t) || self.f.units[t].hp <= 0 || is_soft_cc(self.f, t) {
                        continue;
                    }
                    let pf = self.f.save_fail_chance_est(t, Ability::Wis, dc);
                    total += pf * (self.threat[t] * 1.15 + 3.5);
                }
                total
            }

            SpellId::CharmMonster => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.is_masked(t) || self.f.units[t].hp <= 0 || self.f.units[t].t.immune_charmed {
                    return -20.0;
                }
                let pf = self.f.save_fail_chance_est(t, Ability::Wis, dc);
                pf * (self.threat[t] * 0.75 + 2.0)
            }

            SpellId::SpikeGrowth => {
                let Some(center) = c.point else { return -20.0 };
                let mut enemies_in = 0;
                for &e in &self.known_enemies {
                    let eu = &self.f.units[e];
                    if eu.hp > 0 && !eu.t.fly && (eu.pos.0 - center.0).abs().max((eu.pos.1 - center.1).abs()) <= 4 {
                        enemies_in += 1;
                    }
                }
                if enemies_in == 0 { -10.0 } else { enemies_in as f64 * 6.5 }
            }

            SpellId::Silence => {
                let Some(center) = c.point else { return -20.0 };
                let mut total = 0.0;
                for &e in &self.known_enemies {
                    let eu = &self.f.units[e];
                    if eu.hp > 0 && eu.t.caster.is_some() && (eu.pos.0 - center.0).abs().max((eu.pos.1 - center.1).abs()) <= 4 {
                        total += self.threat[e] * 0.9;
                    }
                }
                for &a in &self.allies {
                    let au = &self.f.units[a];
                    if au.hp > 0 && au.t.caster.is_some() && (au.pos.0 - center.0).abs().max((au.pos.1 - center.1).abs()) <= 4 {
                        total -= self.threat[a] * 1.1;
                    }
                }
                total
            }

            SpellId::HealingWord => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                let mod_v = caster_mod(self.f, self.actor);
                let disc = if u.t.disciple_of_life && !c.free { (2 + lvl.max(1)) as f64 } else { 0.0 };
                let mean = (lvl.max(1) as f64 * 2.0) * 2.5 + mod_v + disc;
                let bonus_boost = if self.f.units[t].hp <= 0 { 25.0 } else { 0.0 };
                self.score_heal_ally(t, mean) + bonus_boost
            }

            SpellId::CureWounds => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                let tu = &self.f.units[t];
                let max_hp = self.f.max_hp_of(t).max(1);
                let mod_v = caster_mod(self.f, self.actor);
                let disc = if u.t.disciple_of_life && !c.free { (2 + lvl.max(1)) as f64 } else { 0.0 };
                let mean = (lvl.max(1) as f64 * 2.0) * 4.5 + mod_v + disc;
                // Action healing is best reserved for downed or critically wounded allies (<40% HP).
                if tu.hp > 0 && tu.hp * 5 >= max_hp * 2 {
                    self.score_heal_ally(t, mean) * 0.45 - 2.0
                } else {
                    self.score_heal_ally(t, mean)
                }
            }

            SpellId::MassHealingWord => {
                let mod_v = caster_mod(self.f, self.actor);
                let disc = if u.t.disciple_of_life && !c.free { (2 + lvl.max(3)) as f64 } else { 0.0 };
                let mean = 2.0 * 2.5 + mod_v + disc;
                let mut total = 0.0;
                for &t in &c.targets {
                    let v = self.score_heal_ally(t, mean);
                    if v > 0.0 { total += v; }
                }
                if self.downed_allies.len() >= 2 { total += 20.0; }
                total
            }

            SpellId::Aid => {
                let gain = 5.0 * (lvl.max(2) as i32 - 1) as f64;
                let mut total = 0.0;
                for &t in &c.targets {
                    if self.f.units[t].dead() {
                        continue;
                    }
                    if self.f.units[t].hp <= 0 {
                        total += self.score_heal_ally(t, gain) + 12.0;
                    } else if !self.f.has_effect(t, EffKey::HitPointMaxOverride) {
                        total += gain * 0.72;
                    }
                }
                total
            }

            SpellId::Revivify => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.f.units[t].dead() { self.threat[t] * 2.2 + 15.0 } else { -20.0 }
            }

            SpellId::SpareTheDying => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                let tu = &self.f.units[t];
                if tu.hp <= 0 && !tu.dead() && !tu.has(St::Stable) { 8.5 } else { -20.0 }
            }

            SpellId::LesserRestoration => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                let tu = &self.f.units[t];
                if tu.has(St::Paralyzed) {
                    self.threat[t] * 1.6 + 8.0
                } else if tu.poisoned() || tu.has(St::Blinded) {
                    self.threat[t] * 0.55 + 2.0
                } else {
                    -10.0
                }
            }

            SpellId::Bless => {
                if self.cleanup_mode || self.active_enemy_count == 0 {
                    return -8.0;
                }
                let good_targets: usize = c.targets.iter()
                    .filter(|&&t| self.f.units[t].hp > 0 && self.f.units[t].conscious() && !self.f.has_effect(t, EffKey::Bless))
                    .count();
                if good_targets == 0 {
                    -10.0
                } else {
                    let early = if self.f.round <= 1 { 1.40 } else { 0.85 };
                    (good_targets as f64 * 7.8) * early
                }
            }

            SpellId::ShieldOfFaith => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.f.has_effect(t, EffKey::AcBonus) || self.cleanup_mode {
                    -10.0
                } else {
                    let front = self.visible_enemies.iter().any(|&e| self.f.dist(t, e) <= 3);
                    if front { 9.5 } else { 5.0 }
                }
            }

            SpellId::SpiritualWeapon => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.is_masked(t) || self.f.units[t].dead() {
                    return -20.0;
                }
                let mod_v = caster_mod(self.f, self.actor);
                let dice_n = (1 + (lvl.saturating_sub(2)) / 2) as f64;
                let mean = dice_n * 4.5 + mod_v;
                let (p_hit, p_crit) = self.spell_attack_probs_from(t, u.pos, 5);
                let m = self.damage_mult_for_ai(t, Dmg::Force);
                let imm = self.score_damage_to_enemy(t, p_hit, (p_hit * mean + p_crit * dice_n * 4.5) * m, (dice_n * 8.0 + mod_v) * m, false);
                imm + if self.cleanup_mode { 1.0 } else { 7.5 }
            }

            SpellId::MageArmor => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                let dex = ability_mod(self.f.units[t].t.abil[Ability::Dex.idx()]);
                let gain = (13 + dex) - self.f.armor_class(t);
                if gain >= 2 && !self.cleanup_mode { gain as f64 * 4.2 } else { -12.0 }
            }

            SpellId::Barkskin => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                let gain = 17 - self.f.armor_class(t);
                if gain >= 2 && !self.cleanup_mode { gain as f64 * 3.8 } else { -12.0 }
            }

            SpellId::Blur => {
                if self.f.has_effect(self.actor, EffKey::AttackedAdvantageModifier) || self.cleanup_mode {
                    -10.0
                } else if self.threatened_by_oa || self.active_enemy_count >= 2 {
                    9.0
                } else {
                    3.0
                }
            }

            SpellId::Hex => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.is_masked(t) || self.f.units[t].hp <= 0 || self.f.r36_hex_active_on(self.actor, t) || self.cleanup_mode {
                    return -15.0;
                }
                let pre_atk = if u.action > 0 { 115.0 } else { 0.0 };
                7.0 + self.focus_bonus[t] * 10.0 + pre_atk
            }

            SpellId::HuntersMark => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.is_masked(t) || self.f.units[t].hp <= 0 || self.f.r37_hm_active_on(self.actor, t) || self.cleanup_mode {
                    return -15.0;
                }
                let pre_atk = if u.action > 0 || u.extra_attacks_remaining > 0 { 115.0 } else { 0.0 };
                7.5 + self.focus_bonus[t] * 10.0 + pre_atk
            }

            SpellId::DivineFavor => {
                if self.cleanup_mode || self.active_enemy_count == 0 {
                    -10.0
                } else if u.action > 0 || u.extra_attacks_remaining > 0 {
                    112.0
                } else {
                    3.0
                }
            }

            SpellId::Heroism => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.cleanup_mode || self.f.units[t].hp <= 0 { -8.0 } else { 7.5 }
            }

            SpellId::Shillelagh => {
                if u.action > 0 || u.extra_attacks_remaining > 0 { 108.0 } else { 3.0 }
            }

            SpellId::FalseLife => {
                if u.temp_hp >= 10 { -10.0 } else { (12 - u.temp_hp) as f64 * 0.7 }
            }

            SpellId::ProtectionFromEvilAndGood => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                if self.f.has_effect(t, EffKey::AttackedAdvantageModifier) || self.cleanup_mode || self.f.units[t].hp <= 0 {
                    return -12.0;
                }
                let pfeg_enemies = self.known_enemies.iter()
                    .filter(|&&e| self.f.units[e].hp > 0 && !is_soft_cc(self.f, e) && self.f.units[e].t.pfeg_protected)
                    .count();
                if pfeg_enemies >= 2 {
                    15.5
                } else if pfeg_enemies == 1 {
                    10.5
                } else {
                    -10.0
                }
            }

            SpellId::Sanctuary => {
                let Some(&t) = c.targets.first() else { return -20.0 };
                let tu = &self.f.units[t];
                if tu.hp > 0 && tu.hp * 3 < self.f.max_hp_of(t) && tu.concentration.is_some() {
                    8.5
                } else {
                    -2.0
                }
            }

            SpellId::MistyStep => {
                let Some(dest) = c.point else { return -20.0 };
                if self.threatened_by_oa && matches!(self.role, Role::Caster | Role::Ranged) {
                    let cur_min = self.min_enemy_dist(u.pos);
                    let new_min = self.min_enemy_dist(dest);
                    if new_min > cur_min { 12.0 + (new_min - cur_min) as f64 * 2.0 } else { -4.0 }
                } else {
                    -5.0
                }
            }

            SpellId::DragonsBreath => {
                if self.active_enemy_count >= 2 && !self.cleanup_mode { 11.5 } else { 4.5 }
            }

            SpellId::SeeInvisibility => {
                let any_invis = self.known_enemies.iter().any(|&e| self.f.units[e].invisible());
                if any_invis { 14.0 } else { -10.0 }
            }

            SpellId::Invisibility => {
                let target = c.targets.first().copied().unwrap_or(self.actor);
                if self.f.units[target].invisible() || self.cleanup_mode || self.active_enemy_count == 0 {
                    -25.0
                } else if target == self.actor && self.best_now_offense < 3.5 && self.min_enemy_dist(u.pos) >= 2 {
                    // Great opener before closing into melee (e.g. Sprite approaching with Needle Sword).
                    10.5
                } else if self.f.units[target].hp * 3 < self.f.max_hp_of(target) && self.best_now_offense < 6.0 {
                    6.5
                } else {
                    -8.0
                }
            }

            SpellId::BeaconOfHope => {
                let injured = self.allies.iter().filter(|&&a| self.f.units[a].hp * 2 < self.f.max_hp_of(a)).count();
                if injured >= 2 { 10.5 } else { -4.0 }
            }

            SpellId::FogCloud | SpellId::Longstrider | SpellId::ProtectionFromPoison
            | SpellId::ProtectionFromEnergy | SpellId::ProduceFlame => 1.5,

            _ => 1.0,
        };

        raw - slot_pen - mm_pen - conc_pen
    }

    fn score_sphere_damage(
        &self,
        center: Pos,
        radius_sq: i32,
        ab: Ability,
        dc: i32,
        mean_d: f64,
        max_d: f64,
        dt: Dmg,
        half_on_save: bool,
        heightened: Option<usize>,
    ) -> f64 {
        let mut total = 0.0;
        let mut hits = 0;
        for &e in &self.known_enemies {
            let eu = &self.f.units[e];
            if (eu.pos.0 - center.0).abs().max((eu.pos.1 - center.1).abs()) <= radius_sq
                && self.f.grid.line_of_effect(center, eu.pos)
            {
                let pf = self.f.save_fail_chance_adv(e, ab, dc, heightened == Some(e));
                let m = self.damage_mult_for_ai(e, dt);
                let exp = if half_on_save {
                    (pf + (1.0 - pf) * 0.5) * mean_d * m
                } else {
                    pf * mean_d * m
                };
                total += self.score_damage_to_enemy(e, if half_on_save { 1.0 } else { pf }, exp, max_d * m, dt == Dmg::Radiant);
                hits += 1;
            }
        }
        if hits == 0 {
            return -20.0;
        }
        for &a in &self.allies {
            let au = &self.f.units[a];
            if (au.pos.0 - center.0).abs().max((au.pos.1 - center.1).abs()) <= radius_sq
                && self.f.grid.line_of_effect(center, au.pos)
            {
                let pf = self.f.save_fail_chance_est(a, ab, dc);
                let m = self.damage_mult_for_ai(a, dt);
                let exp = if half_on_save {
                    (pf + (1.0 - pf) * 0.5) * mean_d * m
                } else {
                    pf * mean_d * m
                };
                total += self.score_damage_to_ally(a, if half_on_save { 1.0 } else { pf }, exp);
            }
        }
        total
    }

    fn score_squares_damage(
        &self,
        sqs: &[Pos],
        ab: Ability,
        dc: i32,
        mean_d: f64,
        max_d: f64,
        dt: Dmg,
        half_on_save: bool,
        heightened: Option<usize>,
    ) -> f64 {
        let mut total = 0.0;
        let mut hits = 0;
        for &e in &self.known_enemies {
            if self.f.unit_cells(e).any(|c| sqs.contains(&c)) {
                let pf = self.f.save_fail_chance_adv(e, ab, dc, heightened == Some(e));
                let m = self.damage_mult_for_ai(e, dt);
                let exp = if half_on_save {
                    (pf + (1.0 - pf) * 0.5) * mean_d * m
                } else {
                    pf * mean_d * m
                };
                total += self.score_damage_to_enemy(e, if half_on_save { 1.0 } else { pf }, exp, max_d * m, dt == Dmg::Radiant);
                hits += 1;
            }
        }
        if hits == 0 {
            return -20.0;
        }
        for &a in &self.allies {
            if a == self.actor {
                continue;
            }
            if self.f.unit_cells(a).any(|c| sqs.contains(&c)) {
                let pf = self.f.save_fail_chance_est(a, ab, dc);
                let m = self.damage_mult_for_ai(a, dt);
                let exp = if half_on_save {
                    (pf + (1.0 - pf) * 0.5) * mean_d * m
                } else {
                    pf * mean_d * m
                };
                total += self.score_damage_to_ally(a, if half_on_save { 1.0 } else { pf }, exp);
            }
        }
        total
    }

    fn min_enemy_dist(&self, pos: Pos) -> i32 {
        self.known_enemies
            .iter()
            .filter(|&&e| self.f.units[e].hp > 0 && (self.f.units[e].conscious() || self.all_enemies_cc))
            .map(|&e| self.f.dist_at(self.actor, pos, e))
            .min()
            .unwrap_or(99)
    }

    fn path_oa_risk(&self, path: &[Pos]) -> f64 {
        let u = &self.f.units[self.actor];
        if path.len() < 2
            || u.disengage
            || u.t.flyby
            || u.champion_movement > 0
            || u.tactical_shift_movement > 0
        {
            return 0.0;
        }
        let mut risk = 0.0;
        let my_hp = (u.hp + u.temp_hp).max(1) as f64;
        for &e in &self.visible_enemies {
            let eu = &self.f.units[e];
            if !eu.conscious() || eu.incapacitated() || !eu.has_reaction() || is_soft_cc(self.f, e) {
                continue;
            }
            let Some(reach_ft) = eu.t.melee_ft else { continue };
            if reach_ft <= 0 {
                continue;
            }
            let mut provoked = false;
            for w in path.windows(2) {
                let in_before = self.f.dist_at(self.actor, w[0], e) * 5 <= reach_ft;
                let in_after = self.f.dist_at(self.actor, w[1], e) * 5 <= reach_ft;
                if in_before && !in_after {
                    provoked = true;
                    break;
                }
            }
            if provoked {
                let mut oa = estimate_single_melee_dpr(self.f, e, self.actor);
                // Account for scary on-hit OA riders (e.g. Ghast/Ghoul paralyze, Shadow strength drain).
                let has_paralyze = eu.t.attacks.iter().any(|a| {
                    !a.ranged && a.on_hit.iter().any(|o| matches!(o, OnHit::SaveCondition { .. }))
                });
                let has_drain = eu.t.attacks.iter().any(|a| {
                    !a.ranged && a.on_hit.iter().any(|o| matches!(o, OnHit::StrengthDrain | OnHit::LifeDrain))
                });
                if has_paralyze && !u.t.immune_paralyzed && !u.t.elf && !u.t.undead {
                    oa += 8.0;
                }
                if has_drain {
                    oa += 4.5;
                }
                if u.concentration.is_some() {
                    oa += self.current_concentration_value() * 0.35;
                }
                risk += oa;
            }
        }
        if risk > 0.0 && risk >= my_hp * 0.65 {
            risk *= 1.6;
        }
        risk
    }

    fn position_quality(&self, pos: Pos) -> f64 {
        let u = &self.f.units[self.actor];
        let can_act = u.action > 0 || u.extra_attacks_remaining > 0;
        let mut q = 0.0;

        if !u.t.fly && self.f.is_entangle_square(pos) {
            q -= 2.0;
        }
        if !u.t.fly {
            let pierce_mult = self.f.damage_multiplier_est(self.actor, Dmg::Piercing);
            if pierce_mult > 0.0 {
                for obj in &self.f.objs {
                    if !obj.ended {
                        if let ObjKind::SpikeGrowth { squares, .. } = &obj.kind {
                            if squares.contains(&pos) {
                                q -= 2.0 * pierce_mult;
                            }
                        }
                    }
                }
            }
        }
        if !u.t.immune_poisoned {
            for &e in &self.visible_enemies {
                if self.f.units[e].t.stench_dc.is_some()
                    && !u.stench_immune.contains(&e)
                    && self.f.dist_at(self.actor, pos, e) <= 1
                {
                    q -= 2.2;
                }
            }
        }

        // Cover & line-of-effect evaluation using exact Grid::corner_wall_grade (fog-of-war-honest).
        // Iterate over `known_enemies` (NOT just `visible_enemies`) so archers/casters walk around
        // corners to establish line-of-effect to unmasked enemies behind walls!
        // CRITICAL: Never reward breaking line-of-effect BEFORE acting; DO reward popping into
        // cover AFTER spending Action (peek-and-cover kiting).
        let mut any_loe = false;
        let mut best_partial_cover = 0u8;
        let mut full_blocked_ranged = 0usize;
        let mut ranged_threats = 0usize;
        let mut has_standing_known = false;
        for &e in &self.known_enemies {
            let eu = &self.f.units[e];
            if eu.hp > 0 && (eu.conscious() || self.all_enemies_cc) && (self.all_enemies_cc || !is_soft_cc(self.f, e)) {
                has_standing_known = true;
                let loe = self.f.grid.line_of_effect(pos, eu.pos);
                if loe {
                    any_loe = true;
                }
                let has_ranged = eu.t.attacks.iter().any(|a| a.ranged) || eu.t.caster.is_some();
                if has_ranged {
                    ranged_threats += 1;
                    let grade = self.f.grid.corner_wall_grade(eu.pos, pos);
                    if !loe || grade >= 4 {
                        full_blocked_ranged += 1;
                    } else if grade > best_partial_cover {
                        best_partial_cover = grade;
                    }
                }
            }
        }
        // Check whether actor currently has line-of-effect from its starting square.
        // If NOT (e.g. just Dashed to go around a wall), never reward staying out of LOE!
        let has_loe_from_start = self.known_enemies.iter().any(|&e| {
            let eu = &self.f.units[e];
            eu.hp > 0 && (eu.conscious() || self.all_enemies_cc) && (self.all_enemies_cc || !is_soft_cc(self.f, e)) && self.f.grid.line_of_effect(u.pos, eu.pos)
        });
        if ranged_threats > 0 {
            if !can_act && has_loe_from_start && full_blocked_ranged == ranged_threats {
                // Already acted with LOE this turn: ducking completely out of enemy ranged LOE is great!
                q += self.w.cover_three_quarters_val;
            } else if best_partial_cover >= 3 {
                q += self.w.cover_three_quarters_val * 0.85;
            } else if best_partial_cover >= 2 {
                q += self.w.cover_half_val;
            }
        }

        let min_d = self.min_enemy_dist(pos);
        let w_any = self.walk_dist_any_at(pos);
        let w_focus = self.walk_dist_focus_at(pos);
        match self.role {
            Role::Caster | Role::Ranged => {
                if (can_act || !has_loe_from_start) && !any_loe && has_standing_known {
                    // Must walk around corners along BFS path to establish line-of-effect (including after Dash)!
                    q -= 7.0 + (w_any.min(28) as f64) * self.w.approach_step_val;
                } else {
                    if min_d <= 1 {
                        q -= 4.2;
                    } else if min_d == 2 {
                        q -= 0.8;
                    } else if min_d >= 3 && min_d * 5 <= self.preferred_range_ft {
                        q += ((min_d - 2).min(4) as f64) * self.w.kite_step_val;
                    } else if min_d * 5 > self.preferred_range_ft {
                        q -= (w_any.min(24) as f64) * 1.15;
                    }
                    if u.concentration.is_some() && min_d <= 1 {
                        q -= 2.2;
                    }
                }
            }
            Role::ReachMelee => {
                if min_d == 2 && any_loe {
                    q += self.w.melee_engage_val * 1.35;
                } else if min_d == 1 {
                    q += self.w.melee_engage_val * 0.90;
                } else {
                    q -= (w_any.min(30) as f64) * self.w.approach_step_val;
                }
            }
            Role::Melee => {
                if w_focus <= 1 {
                    q += self.w.melee_engage_val * 1.35;
                } else if w_any <= 1 {
                    q += self.w.melee_engage_val;
                } else {
                    // Blend focus walkable distance (70%) + nearest enemy walkable distance (30%).
                    let eff_w = (w_focus.min(30) as f64) * 0.70 + (w_any.min(30) as f64) * 0.30;
                    q -= eff_w * self.w.approach_step_val;
                }
                if u.t.pack_tactics {
                    let pt = self.visible_enemies.iter().any(|&e| {
                        self.f.dist_at(self.actor, pos, e) <= 1
                            && self.allies.iter().any(|&a| a != self.actor && self.f.units[a].conscious() && self.f.dist(a, e) <= 1)
                    });
                    if pt {
                        q += 2.8;
                    }
                }
            }
        }

        // Mild anti-AoE spread when an active enemy spellcaster still has spell slots.
        if self.enemy_has_aoe_caster && self.standing_allies >= 3 {
            let adj_allies = self.allies.iter().filter(|&&a| {
                a != self.actor
                    && self.f.units[a].hp > 0
                    && self.f.units[a].conscious()
                    && (self.f.units[a].pos.0 - pos.0).abs().max((self.f.units[a].pos.1 - pos.1).abs()) <= 1
            }).count();
            if adj_allies >= 2 {
                q -= (adj_allies - 1) as f64 * 1.15;
            }
        }

        if !self.downed_allies.is_empty() && unit_can_touch_revive(self.f, self.actor) {
            let d_down = self.downed_allies.iter().map(|&a| self.f.dist_at(self.actor, pos, a)).min().unwrap_or(99);
            if d_down <= 1 {
                q += 12.0;
            } else {
                q -= d_down as f64 * 1.8;
            }
        }

        q
    }

    fn score_move(&self, path: &[Pos], include_offense_preview: bool) -> f64 {
        if path.len() < 2 {
            return -10.0;
        }
        let u = &self.f.units[self.actor];
        let start = u.pos;
        let dest = *path.last().unwrap();
        if dest == start {
            return -10.0;
        }

        let oa_pen = self.path_oa_risk(path) * self.w.oa_risk_mult;

        let mut spike_pen = 0.0;
        if !u.t.fly {
            let pierce_mult = self.f.damage_multiplier_est(self.actor, Dmg::Piercing);
            if pierce_mult > 0.0 {
                let mut entered = 0usize;
                for obj in &self.f.objs {
                    if !obj.ended {
                        if let ObjKind::SpikeGrowth { squares, .. } = &obj.kind {
                            entered += path[1..].iter().filter(|p| squares.contains(p)).count();
                        }
                    }
                }
                if entered > 0 {
                    let spike_dmg = entered as f64 * 5.0 * pierce_mult;
                    let ehp = (u.hp + u.temp_hp).max(1) as f64;
                    spike_pen = if spike_dmg >= ehp * 0.85 {
                        spike_dmg * 1.5
                    } else {
                        spike_dmg * 0.32
                    };
                }
            }
        }

        let pos_delta = self.position_quality(dest) - self.position_quality(start);
        let step_tie = (path.len() as f64 - 1.0) * 0.04;
        let can_act_after = u.action > 0 || u.extra_attacks_remaining > 0;

        if can_act_after {
            let v_now = self.best_now_action;
            let v_dest = if include_offense_preview {
                self.best_free_attack_or_cantrip_from(dest)
            } else {
                0.0
            };
            if v_dest > v_now + 0.15 && v_dest >= 0.20 {
                // True Bellman comparison: Move directly competes with V_now on the same scale!
                return v_dest * 0.97 + pos_delta * 0.45 - oa_pen - spike_pen - step_tie;
            }
            if v_now >= 0.20 {
                // Already have a real action from current square and moving does not improve it: act first, move after!
                let in_hazard = !u.t.fly && self.f.objs.iter().any(|o| {
                    !o.ended && matches!(&o.kind, ObjKind::SpikeGrowth { squares, .. } if squares.contains(&start))
                });
                if !in_hazard {
                    return (pos_delta - oa_pen - spike_pen) - v_now * 0.65 - 2.0;
                }
            }
            // No immediate attack available from start or dest: pure BFS approach!
            if u.trail.contains(&dest) {
                return -4.0; // never back to a square already walked this turn
            }
            let recent_pen = if u.mem.recent.contains(&dest) { 4.5 } else { 0.0 };
            return pos_delta - oa_pen - spike_pen - recent_pen - step_tie;
        }

        // Action already spent: pure post-action positioning (kite/cover/engage next target),
        // never back to a square already walked this turn.
        if u.trail.contains(&dest) {
            return -4.0;
        }
        if self.role == Role::Melee && self.min_enemy_dist(start) <= 1 && pos_delta < 2.2 {
            return -4.0;
        }
        let recent_pen = if u.mem.recent.contains(&dest) { 5.0 } else { 0.0 };
        let net = pos_delta - oa_pen - spike_pen - recent_pen - step_tie;
        // Require meaningful positional gain after acting to avoid 1-square jiggling.
        if net < 0.35 {
            -2.0
        } else {
            net
        }
    }

    /// Bounded analytic preview for `TacticalPreview`: evaluates whether moving to `origin`
    /// unlocks a high-impact close-range spell or area ability (Turn Undead, Burning Hands,
    /// Thunderwave, NPC cone breath, or Cure Wounds on a downed ally). Strictly fog-of-war honest.
    fn preview_close_special_from(&self, origin: Pos) -> f64 {
        let u = &self.f.units[self.actor];
        let mut best = 0.0f64;

        // Turn Undead from `origin` (30 ft radius = 6 sq).
        if u.t.turn_undead && u.cd > 0 {
            let dc = u.t.caster.as_ref().map_or(13, |c| c.dc);
            let mut total = 0.0;
            for &e in &self.known_enemies {
                let eu = &self.f.units[e];
                if eu.hp > 0 && eu.t.undead && !is_soft_cc(self.f, e) && self.f.dist_at(self.actor, origin, e) <= 6 {
                    let pf = self.f.save_fail_chance_est(e, Ability::Wis, dc);
                    total += pf * (self.threat[e] * 1.4 + 4.0);
                }
            }
            if total > best {
                best = total;
            }
        }

        // Close-range leveled spells (BurningHands, Thunderwave, CureWounds on downed ally).
        if let Some(caster) = u.t.caster.as_ref() {
            let dc = caster.dc + if u.innate_sorcery > 0 { 1 } else { 0 };
            let has_l1 = u.slots.iter().skip(1).any(|&s| s > 0);
            if has_l1 {
                if caster.spells.contains(&SpellId::BurningHands) {
                    let near = self.visible_enemies.iter().any(|&e| self.f.dist_at(self.actor, origin, e) <= 3);
                    if near {
                        for dir in self.f.cone_aims(origin) {
                            let sqs = self.f.squares_in_cone(origin, dir, 3, false);
                            let v = self.score_squares_damage(&sqs, Ability::Dex, dc, 10.5, 18.0, Dmg::Fire, true, None) - self.slot_cost(1);
                            if v > best {
                                best = v;
                            }
                        }
                    }
                }
                if caster.spells.contains(&SpellId::Thunderwave) {
                    let near = self.visible_enemies.iter().any(|&e| self.f.dist_at(self.actor, origin, e) <= 3);
                    if near {
                        for &(dx, dy) in &[(-1, 0), (1, 0), (0, -1), (0, 1)] {
                            let sqs = self.f.cube_squares(origin, (origin.0 + dx, origin.1 + dy), 3);
                            let v = self.score_squares_damage(&sqs, Ability::Con, dc, 9.0, 16.0, Dmg::Thunder, true, None) - self.slot_cost(1);
                            if v > best {
                                best = v;
                            }
                        }
                    }
                }
                if caster.spells.contains(&SpellId::CureWounds) && !self.downed_allies.is_empty() {
                    let mod_v = caster_mod(self.f, self.actor);
                    for &a in &self.downed_allies {
                        if self.f.dist_at(self.actor, origin, a) <= 1 {
                            let v = self.score_heal_ally(a, 9.0 + mod_v) - self.slot_cost(1);
                            if v > best {
                                best = v;
                            }
                        }
                    }
                }
            }
        }

        // NPC close-range cone/cube area abilities (e.g., Steam Mephit Steam Breath).
        for ab_def in &u.t.area_abilities {
            if !u.recharge_spent.contains(&ab_def.name) && ab_def.shape == "cone" {
                let rng_sq = (ab_def.range / 5).max(1);
                if self.visible_enemies.iter().any(|&e| self.f.dist_at(self.actor, origin, e) <= rng_sq) {
                    for dir in self.f.cone_aims(origin) {
                        let sqs = self.f.squares_in_cone(origin, dir, rng_sq, false);
                        let v = self.score_squares_damage(
                            &sqs,
                            ab_def.save,
                            ab_def.dc,
                            dice_mean(ab_def.damage),
                            dice_max(ab_def.damage),
                            ab_def.damage_type,
                            ab_def.half_on_success,
                            None,
                        ) + 2.0;
                        if v > best {
                            best = v;
                        }
                    }
                }
            }
        }

        best
    }

    fn score_act(&self, act: &Act, move_preview: bool) -> f64 {
        let u = &self.f.units[self.actor];
        match act {
            Act::EndTurn => 0.0,
            Act::Stand => 25.0,
            Act::DropGrapple { .. } => 30.0,
            Act::Move(path) => self.score_move(path, move_preview),

            Act::CunningStrikeWithdraw(path) => {
                let dest = *path.last().unwrap_or(&u.pos);
                (self.position_quality(dest) - self.position_quality(u.pos)) + 3.0
            }

            Act::Attack { atk, target, .. } => {
                let single = self.score_weapon_attack_from(*atk, *target, u.pos, false, false, None, None);
                if single <= 0.0 || u.action <= 0 {
                    single
                } else if let Some(def) = u.t.attacks.get(*atk) {
                    single * self.action_attack_multiplier(def.name, def)
                } else {
                    single
                }
            }
            Act::Cleave { atk, target } => {
                self.score_weapon_attack_from(*atk, *target, u.pos, true, false, None, None) + 8.0
            }
            Act::HordeBreakerAttack { atk, target } => {
                self.score_weapon_attack_from(*atk, *target, u.pos, false, false, None, None) + 8.0
            }
            Act::TwoWeaponAttack { atk, target, nick, strike } => {
                let v = self.score_weapon_attack_from(*atk, *target, u.pos, false, true, *strike, None);
                if *nick { v + 6.0 } else { v + 2.0 }
            }
            Act::CunningStrikeAttack { atk, target, strike } => {
                self.score_weapon_attack_from(*atk, *target, u.pos, false, false, Some(*strike), None)
            }
            Act::SacredWeaponAttack { atk, target, choice } => {
                self.score_weapon_attack_from(*atk, *target, u.pos, false, false, None, Some(*choice))
            }

            Act::BlindAttack { atk, heard, .. } => {
                let conf = if *heard { 0.55 } else { 0.18 };
                let dmg = u.t.attacks.get(*atk).map_or(5.0, |a| dice_mean(a.damage));
                conf * dmg - 1.5
            }
            Act::BlindTwoWeaponAttack { .. }
            | Act::BlindMartialArtsUnarmed { .. }
            | Act::BlindFlurryOfBlows { .. }
            | Act::SacredBlindAttack { .. } => -20.0, // players only

            Act::Spell(c) => self.score_spell(c),

            Act::Rage => {
                if u.raging || self.active_enemy_count == 0 {
                    -10.0
                } else {
                    let can_fight = u.action > 0 || u.extra_attacks_remaining > 0 || self.min_enemy_dist(u.pos) <= 6;
                    if can_fight && !self.cleanup_mode { 130.0 } else { -2.0 }
                }
            }
            Act::ExtendRage => {
                if u.raging && self.active_enemy_count > 0 && u.action == 0 { 6.0 } else { -8.0 }
            }
            Act::RecklessAttack => {
                if u.reckless || (u.action == 0 && u.extra_attacks_remaining == 0) {
                    -10.0
                } else {
                    let melee_targets: Vec<usize> = self.visible_enemies.iter().copied()
                        .filter(|&e| self.f.units[e].hp > 0 && self.f.dist(self.actor, e) <= 2)
                        .collect();
                    let adj_enemies = melee_targets.len();
                    let low_hp_danger = u.hp * 3 < self.f.max_hp_of(self.actor) && (!u.raging || adj_enemies >= 2);
                    let only_almost_dead = !melee_targets.is_empty() && melee_targets.iter().all(|&e| self.f.units[e].hp <= 6);
                    if !melee_targets.is_empty() && !low_hp_danger && !(only_almost_dead && u.hp * 2 < self.f.max_hp_of(self.actor)) {
                        126.0
                    } else {
                        -5.0
                    }
                }
            }
            Act::InnateSorcery => {
                if u.innate_sorcery > 0 || self.cleanup_mode || self.active_enemy_count == 0 {
                    -10.0
                } else if u.action > 0 {
                    128.0
                } else {
                    -2.0
                }
            }
            Act::SteadyAim => {
                if u.steady_aim_adv || u.action == 0 {
                    -10.0
                } else if self.best_now_offense > 4.0 && !self.threatened_by_oa {
                    124.0
                } else {
                    -4.0
                }
            }
            Act::ActionSurge => {
                if u.action > 0 || self.cleanup_mode || self.active_enemy_count == 0 {
                    -10.0
                } else {
                    let avail_sq = u.available_movement() / 5;
                    let rng_sq = (self.preferred_range_ft / 5).max(1);
                    let can_reach_attack = self.walk_dist_any_at(u.pos) <= avail_sq + rng_sq + 1;
                    if can_reach_attack { 38.0 } else { -4.0 }
                }
            }
            Act::SecondWind => {
                let max_hp = self.f.max_hp_of(self.actor) as f64;
                let missing = (max_hp - u.hp as f64).max(0.0);
                let mean = dice_mean(u.t.second_wind_die);
                if missing >= mean * 0.88 || u.hp * 2 <= self.f.max_hp_of(self.actor) {
                    self.score_heal_ally(self.actor, mean) + 4.0
                } else {
                    -6.0
                }
            }
            Act::HexTransfer { target } | Act::MoveHuntersMark { target } => {
                if self.is_masked(*target) || self.f.units[*target].hp <= 0 {
                    -15.0
                } else {
                    118.0 + self.focus_bonus[*target] * 12.0
                }
            }

            Act::TurnUndead => {
                let dc = u.t.caster.as_ref().map_or(13, |c| c.dc);
                let mut total = 0.0;
                for &e in &self.known_enemies {
                    let eu = &self.f.units[e];
                    if eu.hp > 0 && eu.t.undead && !is_soft_cc(self.f, e) && self.f.dist(self.actor, e) <= 6 {
                        let pf = self.f.save_fail_chance_est(e, Ability::Wis, dc);
                        let sear = if u.t.sear_undead {
                            let wis = ability_mod(u.t.abil[Ability::Wis.idx()]).max(1) as f64;
                            pf * wis * 4.5 * self.damage_mult_for_ai(e, Dmg::Radiant)
                        } else { 0.0 };
                        total += pf * (self.threat[e] * 1.4 + 4.0) + sear;
                    }
                }
                if total > 10.0 { total } else { -6.0 }
            }
            Act::DivineSpark { target, heal, dt } => {
                let wis = ability_mod(u.t.abil[Ability::Wis.idx()]) as f64;
                let mean = 4.5 + wis;
                if *heal {
                    self.score_heal_ally(*target, mean)
                } else {
                    if self.is_masked(*target) { return -20.0; }
                    let dc = u.t.caster.as_ref().map_or(13, |c| c.dc);
                    let pf = self.f.save_fail_chance_est(*target, Ability::Con, dc);
                    let m = self.damage_mult_for_ai(*target, *dt);
                    let exp = (pf + (1.0 - pf) * 0.5) * mean * m;
                    self.score_damage_to_enemy(*target, 1.0, exp, (8.0 + wis) * m, *dt == Dmg::Radiant)
                }
            }
            Act::PreserveLife(alloc) => {
                let mut total = 0.0;
                for &(t, amt) in alloc {
                    let v = self.score_heal_ally(t, amt as f64);
                    if v > 0.0 { total += v; }
                }
                total - 2.0
            }
            Act::SpiritualWeaponAttack { target } => {
                if self.is_masked(*target) || self.f.units[*target].dead() {
                    return -20.0;
                }
                let mod_v = caster_mod(self.f, self.actor);
                let mean = 4.5 + mod_v;
                let origin = self.f.force_attack_origin(self.actor, *target, None);
                let (p_hit, p_crit) = self.spell_attack_probs_from(*target, origin, 5);
                let m = self.damage_mult_for_ai(*target, Dmg::Force);
                self.score_damage_to_enemy(*target, p_hit, (p_hit * mean + p_crit * 4.5) * m, (8.0 + mod_v) * m, false) + 4.0
            }
            Act::SpiritualWeaponMove { to } => {
                let near = self.visible_enemies.iter().any(|&e| {
                    let ep = self.f.units[e].pos;
                    (ep.0 - to.0).abs().max((ep.1 - to.1).abs()) <= 1
                });
                if near { 3.5 } else { -2.0 }
            }

            Act::BardicInspiration { target } => {
                let tu = &self.f.units[*target];
                if tu.hp > 0 && tu.conscious() && !self.f.has_effect(*target, EffKey::BardicInspiration) && !self.cleanup_mode {
                    6.5 + self.threat[*target] * 0.25
                } else {
                    -6.0
                }
            }
            Act::FontOfInspiration { .. } => -5.0,
            Act::ShakeAwake { target } => {
                if self.f.has_effect(*target, EffKey::HypnoticPattern) || self.f.units[*target].unconscious() {
                    self.threat[*target] * 1.5 + 8.0
                } else {
                    -10.0
                }
            }

            Act::FirstAid { target } => {
                let tu = &self.f.units[*target];
                if tu.hp <= 0 && !tu.dead() && !tu.has(St::Stable) { 9.0 } else { -10.0 }
            }
            Act::FirstAidBonus { target } => {
                let tu = &self.f.units[*target];
                if tu.hp <= 0 && !tu.dead() && !tu.has(St::Stable) { 18.0 } else { -10.0 }
            }

            Act::DashBonus | Act::AdrenalineRush | Act::StepOfTheWindDash => {
                let w_any = self.walk_dist_any_at(u.pos);
                let avail_sq = u.available_movement() / 5;
                let need_dash = !self.known_enemies.is_empty()
                    && self.best_now_action < 2.0
                    && !self.reachable_offense_exists
                    && w_any > avail_sq + (self.preferred_range_ft / 5);
                if need_dash {
                    18.0 + if matches!(act, Act::AdrenalineRush) { 3.0 } else { 0.0 }
                } else if matches!(act, Act::AdrenalineRush) && u.temp_hp == 0 && u.hp * 2 < self.f.max_hp_of(self.actor) {
                    6.0
                } else {
                    -4.0
                }
            }
            Act::DisengageBonus | Act::PatientDefenseDisengage | Act::StepOfTheWindDisengageDash => {
                if self.threatened_by_oa && u.available_movement() >= 10
                    && (matches!(self.role, Role::Ranged | Role::Caster) || u.hp * 3 < self.f.max_hp_of(self.actor))
                {
                    13.5
                } else {
                    -4.0
                }
            }
            Act::PatientDefenseDodge => {
                if self.threatened_by_oa && u.action == 0 && u.hp * 2 < self.f.max_hp_of(self.actor) {
                    6.5
                } else {
                    -3.0
                }
            }
            Act::HideBonus | Act::Hide => {
                let seen = self.visible_enemies.iter().any(|&e| {
                    let eu = &self.f.units[e];
                    eu.conscious() && self.f.sees_hider_clearly(e, self.actor)
                });
                if !seen && !u.hidden() && self.active_enemy_count > 0 {
                    if matches!(act, Act::HideBonus) { 8.5 } else { 3.5 }
                } else {
                    -10.0
                }
            }

            Act::WildShape { .. } => {
                if !self.f.is_wild_shaped(self.actor) && !self.cleanup_mode && u.hp * 2 < self.f.max_hp_of(self.actor) {
                    12.0
                } else if !self.f.is_wild_shaped(self.actor) && self.min_enemy_dist(u.pos) <= 4 && !self.cleanup_mode {
                    8.0
                } else {
                    -6.0
                }
            }
            Act::RevertWildShape => {
                if !self.downed_allies.is_empty() && u.slots.iter().skip(1).any(|&s| s > 0) { 10.0 } else { -12.0 }
            }
            Act::LandsAid { damage_targets, heal_target, .. } => {
                let dc = u.t.caster.as_ref().map_or(13, |c| c.dc);
                let dice_n = if u.t.level >= 10 { 3.0 } else { 2.0 };
                let mean = dice_n * 3.5;
                let mut total = 0.0;
                for &t in damage_targets {
                    if !self.is_masked(t) {
                        let pf = self.f.save_fail_chance_est(t, Ability::Con, dc);
                        let m = self.damage_mult_for_ai(t, Dmg::Necrotic);
                        total += self.score_damage_to_enemy(t, 1.0, (pf + (1.0 - pf) * 0.5) * mean * m, dice_n * 6.0 * m, false);
                    }
                }
                if let Some(h) = heal_target {
                    let hv = self.score_heal_ally(*h, mean);
                    if hv > 0.0 { total += hv; }
                }
                total - 1.5
            }
            Act::CallLightningBolt { center } => {
                let dc = u.t.caster.as_ref().map_or(13, |c| c.dc);
                self.score_sphere_damage(*center, 1, Ability::Dex, dc, 16.5, 30.0, Dmg::Lightning, true, None)
            }
            Act::ProduceFlameThrow { target } => {
                if self.is_masked(*target) { return -20.0; }
                let tier = cantrip_tier(u.t.level) as f64;
                let (ph, pc) = self.spell_attack_probs_from(*target, u.pos, 60);
                let m = self.damage_mult_for_ai(*target, Dmg::Fire);
                self.score_damage_to_enemy(*target, ph, (ph + pc) * 4.5 * tier * m, 8.0 * tier * m, false)
            }

            Act::LayOnHands { target, heal, cure_poison } => {
                let mut v = if *heal > 0 { self.score_heal_ally(*target, *heal as f64) } else { 0.0 };
                if *cure_poison && self.f.units[*target].poisoned() {
                    v += 6.0;
                }
                if self.f.units[*target].hp <= 0 && *heal > 0 {
                    v += 22.0;
                }
                v - 0.5
            }
            Act::MartialArtsUnarmed { target } => {
                if self.is_masked(*target) { return -20.0; }
                let atk = u.t.attacks.iter().position(|a| a.name == "unarmed_attack").unwrap_or(0);
                self.score_weapon_attack_from(atk, *target, u.pos, false, false, None, None) + 3.0
            }
            Act::FlurryOfBlows { target } => {
                if self.is_masked(*target) { return -20.0; }
                let atk = u.t.attacks.iter().position(|a| a.name == "unarmed_attack").unwrap_or(0);
                self.score_weapon_attack_from(atk, *target, u.pos, false, false, None, None) * 1.9 + 4.0
            }
            Act::MonkUnarmedOption { .. } => -20.0, // players only
            Act::UncannyMetabolism => {
                if self.active_enemy_count > 0 { 16.0 } else { -8.0 }
            }

            // Strictly fog-of-war honest Dragon's Breath exhale!
            Act::DragonsBreathExhale => {
                let any_vis_close = self.visible_enemies.iter().any(|&e| self.f.dist(self.actor, e) <= 3);
                if !any_vis_close {
                    return -20.0;
                }
                let dc = u.t.caster.as_ref().map_or(13, |c| c.dc);
                let mut best_cone = -20.0f64;
                for dir in self.f.cone_aims(u.pos) {
                    let sqs = self.f.squares_in_cone(u.pos, dir, 3, false);
                    let v = self.score_squares_damage(&sqs, Ability::Dex, dc, 10.5, 18.0, Dmg::Fire, true, None);
                    if v > best_cone {
                        best_cone = v;
                    }
                }
                best_cone
            }

            Act::NpcAreaAbility { idx, target } => {
                let Some(ab_def) = u.t.area_abilities.get(*idx) else { return -20.0 };
                let sqs = if ab_def.shape == "cone" {
                    let Some(dir) = *target else { return -20.0 };
                    self.f.squares_in_cone(u.pos, dir, (ab_def.range / 5).max(1), false)
                } else {
                    let center = target.unwrap_or(u.pos);
                    self.f.cube_area_squares(center, ab_def.range)
                };
                self.score_squares_damage(
                    &sqs,
                    ab_def.save,
                    ab_def.dc,
                    dice_mean(ab_def.damage),
                    dice_max(ab_def.damage),
                    ab_def.damage_type,
                    ab_def.half_on_success,
                    None,
                ) + 2.0
            }
            Act::NpcTeleport { dest, .. } => {
                let delta = self.position_quality(*dest) - self.position_quality(u.pos);
                let unlock = if u.action > 0 {
                    (self.best_free_attack_or_cantrip_from(*dest) - self.best_now_offense).max(0.0) * 0.9
                } else { 0.0 };
                delta + unlock
            }
            Act::LuringSong => {
                let Some(cfg) = u.t.luring_song else { return -20.0 };
                if self.f.units[self.actor].concentration.is_some() {
                    return -8.0;
                }
                let mut total = 0.0;
                for &e in &self.known_enemies {
                    let eu = &self.f.units[e];
                    if eu.hp > 0 && eu.conscious() && (eu.t.humanoid || eu.t.giant)
                        && !eu.t.immune_charmed
                        && eu.lured_by.is_none()
                        && !eu.luring_song_immune.iter().any(|&(s, _)| s == self.actor)
                        && self.f.dist(self.actor, e) * 5 <= cfg.range
                    {
                        let pf = self.f.save_fail_chance_est(e, Ability::Wis, cfg.dc);
                        total += pf * (self.threat[e] * 1.85 + 6.0);
                    }
                }
                total
            }
            Act::NpcVanish => {
                if !u.invisible() && u.concentration.is_none() && self.active_enemy_count > 0 && self.best_now_action < 3.5 {
                    8.5
                } else {
                    -10.0
                }
            }

            Act::Dash => {
                if !self.has_productive_move {
                    return -10.0;
                }
                let w_any = self.walk_dist_any_at(u.pos);
                let avail_sq = u.available_movement() / 5;
                // Around active terrain hazards, spend base movement first before Dashing so we
                // never burn Dash on movement we won't safely use.
                if self.has_active_hazards && avail_sq > 0 {
                    return -4.0;
                }
                let range_sq = (self.preferred_range_ft / 5).max(1);
                let any_loe_now = self.known_enemies.iter().any(|&e| {
                    let eu = &self.f.units[e];
                    eu.hp > 0 && (eu.conscious() || self.all_enemies_cc) && self.f.grid.line_of_effect(u.pos, eu.pos)
                });
                let offense_thresh = if self.has_active_hazards { 0.40 } else { 2.0 };
                let no_action_now = self.best_now_action < offense_thresh && !self.reachable_offense_exists;
                if no_action_now && !self.known_enemies.is_empty() && (w_any > avail_sq + range_sq || !any_loe_now) {
                    13.5
                } else if no_action_now && !self.known_enemies.is_empty() && avail_sq == 0 && w_any > range_sq {
                    12.5
                } else {
                    -4.0
                }
            }
            Act::Disengage => {
                // Never Disengage-loop as the last standing ally, with competitive melee weapons,
                // nor over real attacks/cantrips!
                let squishy_backline = matches!(self.role, Role::Caster | Role::Ranged)
                    && !self.has_competitive_melee
                    && self.f.armor_class(self.actor) <= 16;
                let protect_conc = u.concentration.is_some()
                    && self.current_concentration_value() >= 8.0
                    && u.hp * 2 < self.f.max_hp_of(self.actor);
                let can_escape = {
                    let max_adj_spd = self.visible_enemies.iter().copied()
                        .filter(|&e| self.f.units[e].conscious() && self.f.dist(self.actor, e) <= 1)
                        .map(|e| self.f.speed_of(e))
                        .max()
                        .unwrap_or(30);
                    let ally_screens = self.allies.iter().any(|&a| {
                        a != self.actor && self.f.units[a].conscious()
                            && self.visible_enemies.iter().any(|&e| self.f.dist(self.actor, e) <= 1 && self.f.dist(a, e) <= 1)
                    });
                    u.available_movement() > max_adj_spd || ally_screens || protect_conc
                };
                if self.standing_allies >= 2
                    && self.threatened_by_oa
                    && u.available_movement() >= 15
                    && squishy_backline
                    && can_escape
                    && (protect_conc || self.best_now_action < 2.0)
                {
                    3.5
                } else {
                    -8.0
                }
            }
            Act::Dodge => {
                // Never Dodge when any productive attack or spell is available (even low-EV swings
                // vs high AC deal chip damage, crit, and threaten concentration).
                if self.active_enemy_count > 0 && self.min_enemy_dist(u.pos) <= 4 {
                    if u.concentration.is_some()
                        && self.standing_allies >= 2
                        && self.current_concentration_value() >= 8.0
                        && u.hp * 5 < self.f.max_hp_of(self.actor) * 2
                        && self.best_now_action < 2.0
                    {
                        2.8
                    } else if self.best_now_action <= 0.05 && !self.reachable_offense_exists {
                        0.45
                    } else {
                        -3.0
                    }
                } else {
                    -4.0
                }
            }
            Act::EscapeGrapple { .. } | Act::BreakFree { .. } => {
                if matches!(self.role, Role::Caster | Role::Ranged) || self.best_now_offense < 4.0 { 6.5 } else { 1.0 }
            }
            Act::Shove { target, push, .. } => {
                if self.is_masked(*target) || self.f.units[*target].hp <= 0 {
                    return -15.0;
                }
                if !*push && !self.f.units[*target].prone() && !self.f.units[*target].t.immune_prone {
                    let melee_allies = self.allies.iter().filter(|&&a| a != self.actor && self.f.dist(a, *target) <= 2).count();
                    if melee_allies >= 2 { 5.5 } else { 1.2 }
                } else {
                    0.5
                }
            }
            Act::Grapple { target, .. } => {
                if self.is_masked(*target) || self.f.units[*target].hp <= 0 || self.f.units[*target].is_grappled() {
                    -15.0
                } else if self.f.units[*target].t.fly {
                    5.0
                } else {
                    1.0
                }
            }
            Act::Help { target, skill } => {
                if skill.is_none() && !self.is_masked(*target) && self.f.units[*target].hp > 0 { 2.5 } else { -4.0 }
            }
            Act::Ready { .. } => {
                if self.best_now_offense <= 0.5 && self.active_enemy_count > 0 { 3.2 } else { -5.0 }
            }

            Act::FindSteed { .. } => if !self.cleanup_mode { 11.0 } else { -6.0 },
            Act::SteedHeal { target } => self.score_heal_ally(*target, 10.0) + 5.0,
            Act::SteedGlare { target } => {
                if self.is_masked(*target) || self.f.units[*target].hp <= 0 { -10.0 } else { 5.5 }
            }
            Act::SteedFeyStep { destination } => (self.position_quality(*destination) - self.position_quality(u.pos)) + 2.0,
            Act::MoveSteed { path } => self.score_move(path, move_preview),
            Act::MountSteed { .. } => 4.0,
            Act::DismountSteed { .. } | Act::SteedDash | Act::SteedDisengage | Act::SteedDodge
            | Act::DismissSacredWeapon | Act::DivineSense | Act::MagicWeapon { .. }
            | Act::CreateSpellSlot { .. } | Act::ConvertSpellSlot { .. } | Act::WildResurgence { .. } => -3.0,

            Act::RedirectAttack { .. }
            | Act::EnsnaringStrike { .. }
            | Act::DeflectAttacksReaction
            | Act::DeflectAttacksRedirect { .. }
            | Act::OpenHandChoice { .. }
            | Act::StunningStrikeChoice => 0.0,
        }
    }
}

/// Score every legal row in `rows` and return the chosen row index.
pub fn choose(
    f: &Fight,
    actor: usize,
    rows: &[Act],
    profile: TacticalProfile,
    policy_seed: u64,
) -> usize {
    choose_with_weights(f, actor, rows, profile, policy_seed, TacticalWeights::default()).0
}

/// Score every legal row with explicit weights, returning `(chosen_row, scores)`.
pub fn choose_with_weights(
    f: &Fight,
    actor: usize,
    rows: &[Act],
    profile: TacticalProfile,
    policy_seed: u64,
    weights: TacticalWeights,
) -> (usize, Vec<f64>) {
    if rows.is_empty() {
        return (0, Vec::new());
    }
    let mut view = View::build(f, actor, weights);
    let mut scores = vec![0.0f64; rows.len()];

    let is_deferred_meta = |a: &Act| {
        matches!(
            a,
            Act::Move(_)
                | Act::MoveSteed { .. }
                | Act::Dash
                | Act::DashBonus
                | Act::AdrenalineRush
                | Act::StepOfTheWindDash
                | Act::Disengage
                | Act::DisengageBonus
                | Act::PatientDefenseDisengage
                | Act::StepOfTheWindDisengageDash
                | Act::Dodge
                | Act::PatientDefenseDodge
                | Act::Ready { .. }
                | Act::NpcVanish
                | Act::EndTurn
        )
    };

    // Pass 1: score all immediate combat/utility actions to establish true `best_now_action`.
    let mut best_now_act = view.best_now_offense;
    for (i, a) in rows.iter().enumerate() {
        if !is_deferred_meta(a) {
            let s = view.score_act(a, false);
            let s = if s.is_finite() { s } else { -1e6 };
            scores[i] = s;
            // Only Action-consuming or combat-productive actions establish `best_now_action`
            // (so free setup buffs like Rage/InnateSorcery don't suppress moving into melee).
            let is_setup_only = matches!(
                a,
                Act::Rage
                    | Act::RecklessAttack
                    | Act::InnateSorcery
                    | Act::SteadyAim
                    | Act::ActionSurge
                    | Act::SecondWind
                    | Act::Stand
                    | Act::DropGrapple { .. }
                    | Act::HexTransfer { .. }
                    | Act::MoveHuntersMark { .. }
                    | Act::BardicInspiration { .. }
            ) || matches!(
                a,
                Act::Spell(c) if matches!(c.spell, SpellId::Hex | SpellId::HuntersMark | SpellId::DivineFavor | SpellId::Shillelagh)
            );
            if !is_setup_only && s > best_now_act {
                best_now_act = s;
            }
        }
    }
    view.best_now_action = best_now_act;

    // Pass 2: score all Move rows and detect whether any reachable square unlocks an attack.
    let can_act = f.units[actor].action > 0 || f.units[actor].extra_attacks_remaining > 0;
    let mut reachable_offense = false;
    let mut best_move_score = f64::NEG_INFINITY;
    for (i, a) in rows.iter().enumerate() {
        if let Act::Move(path) = a {
            if can_act && !reachable_offense {
                if let Some(&dest) = path.last() {
                    if dest != f.units[actor].pos && view.best_free_attack_or_cantrip_from(dest) >= 0.20 {
                        reachable_offense = true;
                    }
                }
            }
            let s = view.score_move(path, true);
            let s = if s.is_finite() { s } else { -1e6 };
            if s > best_move_score {
                best_move_score = s;
            }
            scores[i] = s;
        } else if let Act::MoveSteed { path } = a {
            let s = view.score_move(path, true);
            let s = if s.is_finite() { s } else { -1e6 };
            if s > best_move_score {
                best_move_score = s;
            }
            scores[i] = s;
        }
    }
    view.reachable_offense_exists = reachable_offense;
    view.has_productive_move = if f.units[actor].available_movement() >= 5 {
        best_move_score > 0.15
    } else if f.speed_of(actor) >= 5 && !f.units[actor].is_grappled() {
        // Movement already spent: only Dash if an adjacent placeable step actually makes progress
        // without walking into a lethal hazard.
        let here = f.units[actor].pos;
        let cur_w = view.walk_dist_any_at(here);
        let u = &f.units[actor];
        let ehp = (u.hp + u.temp_hp).max(1) as f64;
        let pierce_mult = if u.t.fly { 0.0 } else { f.damage_multiplier_est(actor, Dmg::Piercing) };
        let mut ok = false;
        for dx in -1..=1 {
            for dy in -1..=1 {
                if dx == 0 && dy == 0 { continue; }
                let nb = (here.0 + dx, here.1 + dy);
                if !f.grid.in_bounds(nb.0, nb.1) || !f.placeable(actor, nb) || !f.step_clears_corner(actor, here, nb) {
                    continue;
                }
                if view.walk_dist_any_at(nb) < cur_w {
                    let spike_hit = pierce_mult > 0.0 && f.objs.iter().any(|o| {
                        !o.ended && matches!(&o.kind, ObjKind::SpikeGrowth { squares, .. } if squares.contains(&nb))
                    });
                    if !spike_hit || 5.0 * pierce_mult < ehp * 0.75 {
                        ok = true;
                        break;
                    }
                }
            }
            if ok { break; }
        }
        ok
    } else {
        false
    };

    // Pass 3: score deferred mobility/defensive actions with exact `best_now_action` and `reachable_offense_exists`.
    for (i, a) in rows.iter().enumerate() {
        if is_deferred_meta(a) && !matches!(a, Act::Move(_) | Act::MoveSteed { .. }) {
            let s = view.score_act(a, false);
            scores[i] = if s.is_finite() { s } else { -1e6 };
        }
    }

    // Pass 4 (TacticalPreview): evaluate top-6 candidate move destinations for close-range AoE / TurnUndead / CureWounds unlock.
    if profile == TacticalProfile::TacticalPreview && f.units[actor].action > 0 {
        let mut move_rows: Vec<(usize, f64)> = rows
            .iter()
            .enumerate()
            .filter_map(|(i, a)| matches!(a, Act::Move(_)).then_some((i, scores[i])))
            .collect();
        move_rows.sort_by(|a, b| {
            b.1.partial_cmp(&a.1)
                .unwrap_or(std::cmp::Ordering::Equal)
                .then_with(|| a.0.cmp(&b.0))
        });
        for &(idx, _) in move_rows.iter().take(6) {
            if let Act::Move(ref path) = rows[idx] {
                if let Some(&dest) = path.last() {
                    let bonus_v = view.preview_close_special_from(dest);
                    if bonus_v > view.best_now_action + 1.0 {
                        let oa_pen = view.path_oa_risk(path) * view.w.oa_risk_mult;
                        let pos_delta = view.position_quality(dest) - view.position_quality(f.units[actor].pos);
                        let step_tie = (path.len() as f64 - 1.0) * 0.04;
                        let cand_s = bonus_v * 0.95 + pos_delta * 0.40 - oa_pen - step_tie;
                        if cand_s > scores[idx] {
                            scores[idx] = cand_s;
                        }
                    }
                }
            }
        }
    }

    if profile == TacticalProfile::Story {
        let max_s = scores.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let temp = 1.6;
        let mut wts = Vec::with_capacity(scores.len());
        let mut sum = 0.0;
        for &s in &scores {
            let w = if s >= max_s - 2.5 { ((s - max_s) / temp).exp() } else { 0.0 };
            wts.push(w);
            sum += w;
        }
        if sum > 0.0 {
            let mut rng = FastRng::new(policy_seed ^ ((f.round as u64) << 32) ^ ((actor as u64) << 16) ^ (f.decisions as u64));
            let u = ((rng.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64)) * sum;
            let mut acc = 0.0;
            for (i, &w) in wts.iter().enumerate() {
                acc += w;
                if w > 0.0 && u < acc {
                    return (i, scores);
                }
            }
        }
    }

    let mut best_idx = 0usize;
    let mut best_score = scores[0];
    for (i, &s) in scores.iter().enumerate().skip(1) {
        if s > best_score + 1e-9 {
            best_score = s;
            best_idx = i;
        } else if (s - best_score).abs() <= 1e-9 {
            let h_new = splitmix64(policy_seed ^ (i as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15));
            let h_old = splitmix64(policy_seed ^ (best_idx as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15));
            if h_new > h_old {
                best_idx = i;
            }
        }
    }
    (best_idx, scores)
}

#[inline]
fn splitmix64(mut x: u64) -> u64 {
    x = x.wrapping_add(0x9E37_79B9_7F4A_7C15);
    x = (x ^ (x >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    x = (x ^ (x >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    x ^ (x >> 31)
}

fn sanctuary_pass(f: &Fight, attacker: usize, target: usize) -> f64 {
    match f.last_effect(target, EffKey::TargetingWard).map(|obj| &f.objs[obj as usize].kind) {
        Some(&ObjKind::Sanctuary { dc, .. }) if target != attacker => 1.0 - f.save_fail_chance_est(attacker, Ability::Wis, dc),
        _ => 1.0,
    }
}

fn is_soft_cc(f: &Fight, u: usize) -> bool {
    let un = &f.units[u];
    f.is_turned(u)
        || f.has_effect(u, EffKey::HypnoticPattern)
        || un.homunculus_sleep
        || un.lured_by.is_some()
        || un.druid_state.as_ref().is_some_and(|ds| ds.sleep_stage > 0)
}

fn unit_can_heal(f: &Fight, u: usize) -> bool {
    let un = &f.units[u];
    if un.lay_on_hands_remaining > 0 || un.t.divine_spark || un.t.preserve_life {
        return true;
    }
    un.t.caster.as_ref().is_some_and(|c| {
        (un.slots.iter().skip(1).any(|&s| s > 0) || !un.free_casts.is_empty())
            && c.spells.iter().any(|sp| matches!(sp, SpellId::HealingWord | SpellId::CureWounds | SpellId::MassHealingWord | SpellId::Aid))
    })
}

fn unit_can_touch_revive(f: &Fight, u: usize) -> bool {
    let un = &f.units[u];
    un.lay_on_hands_remaining > 0
        || un.healers_kit_uses > 0
        || un.t.caster.as_ref().is_some_and(|c| {
            un.slots.iter().skip(1).any(|&s| s > 0) && c.spells.contains(&SpellId::CureWounds)
        })
}

fn estimate_unit_threat(f: &Fight, u: usize) -> f64 {
    let un = &f.units[u];
    if un.dead() {
        return 0.0;
    }
    let best_atk = un.t.attacks.iter().map(|a| {
        let mut d = dice_mean(a.damage);
        for &(ad, _) in &a.additional {
            d += dice_mean(ad);
        }
        d
    }).fold(0.0f64, f64::max);

    let mult_count = if un.t.extra_attacks > 1 {
        un.t.extra_attacks as f64
    } else if !un.t.multiattack.is_empty() {
        un.t.multiattack.iter().map(|m| m.len()).max().unwrap_or(1) as f64
    } else {
        1.0
    };
    let mut dpr = best_atk * mult_count * 0.62;
    if un.t.sneak_attack_dice > 0 {
        dpr += f64::from(un.t.sneak_attack_dice) * 2.4;
    }
    if let Some(c) = un.t.caster.as_ref() {
        let max_slot = un.slots.iter().enumerate().rev().find(|&(_, &cnt)| cnt > 0).map_or(0, |(lvl, _)| lvl);
        let spell_dpr = 4.5 + max_slot as f64 * 3.8 + (c.dc - 12).max(0) as f64 * 0.8;
        if spell_dpr > dpr {
            dpr = spell_dpr;
        }
    }
    let mut t = dpr.max(4.5);
    if un.concentration.is_some() {
        t *= 1.35;
    }
    if un.t.luring_song.is_some() {
        t += 5.0;
    }
    if un.t.attacks.iter().any(|a| a.on_hit.iter().any(|o| matches!(o, OnHit::SaveCondition { .. }))) {
        t += 3.5;
    }
    if unit_can_heal(f, u) {
        t = t * 1.25 + 3.5;
    }
    t
}

fn estimate_single_melee_dpr(f: &Fight, attacker: usize, defender: usize) -> f64 {
    let au = &f.units[attacker];
    let ac = f.armor_class(defender);
    au.t.attacks
        .iter()
        .filter(|a| !a.ranged && a.save_attack.is_none() && !a.no_damage)
        .map(|a| {
            let (ph, pc) = attack_probs(a.to_hit, ac, RollMode::Normal, 20);
            let m = f.damage_multiplier_est(defender, a.damage_type);
            let mut exp = (ph * dice_mean(a.damage) + pc * dice_only_mean(a.damage)) * m;
            for &(ad, dt) in &a.additional {
                exp += (ph * dice_mean(ad) + pc * dice_only_mean(ad)) * f.damage_multiplier_est(defender, dt);
            }
            exp
        })
        .fold(0.0f64, f64::max)
}

fn classify_role(f: &Fight, u: usize) -> (Role, i32) {
    let un = &f.units[u];
    let ac = f.armor_class(u);
    let melee_best = un.t.attacks.iter().enumerate()
        .filter(|&(ai, a)| !a.ranged && !a.no_damage && f.attack_available(u, ai))
        .map(|(_, a)| (dice_mean(a.damage), a.range_max))
        .max_by(|a, b| a.0.partial_cmp(&b.0).unwrap_or(std::cmp::Ordering::Equal));
    let ranged_best = un.t.attacks.iter().enumerate()
        .filter(|&(ai, a)| {
            a.ranged
                && !a.no_damage
                && a.target_if.is_empty() // a sea hag's Death Glare is no reason to keep away
                && f.attack_available(u, ai)
                && !(a.thrown && a.npc_item.is_some_and(|i| un.items.get(i as usize).copied().unwrap_or(0) <= 1))
        })
        .map(|(_, a)| (dice_mean(a.damage), a.range))
        .max_by(|a, b| a.0.partial_cmp(&b.0).unwrap_or(std::cmp::Ordering::Equal));

    // Only treat as Caster if the unit actually has combat/healing spells (NOT utility-only innate casters like Sprite/Mephit).
    let has_combat_spells = un.t.caster.as_ref().is_some_and(|c| {
        let has_dmg_cantrip = c.spells.iter().any(|sp| matches!(
            sp,
            SpellId::Firebolt | SpellId::EldritchBlast | SpellId::RayOfFrost | SpellId::SorcerousBurst
            | SpellId::StarryWisp | SpellId::SacredFlame | SpellId::ViciousMockery | SpellId::AcidSplash
            | SpellId::PoisonSpray | SpellId::ProduceFlame
        ));
        let has_slots = un.slots.iter().skip(1).any(|&s| s > 0);
        let combat_leveled = c.spells.iter().filter(|sp| matches!(
            sp,
            SpellId::GuidingBolt | SpellId::ChromaticOrb | SpellId::MagicMissile | SpellId::ScorchingRay
            | SpellId::Fireball | SpellId::Shatter | SpellId::BurningHands | SpellId::Thunderwave
            | SpellId::LightningBolt | SpellId::IceKnife | SpellId::RayOfSickness | SpellId::HypnoticPattern
            | SpellId::HoldPerson | SpellId::Command | SpellId::Entangle | SpellId::FaerieFire
            | SpellId::Sleep | SpellId::CallLightning | SpellId::SpikeGrowth | SpellId::HealingWord
            | SpellId::MassHealingWord | SpellId::Bless
        )).count();
        has_dmg_cantrip || (has_slots && combat_leveled >= 2)
    });

    if has_combat_spells && !is_raging_class(&un.t) && un.t.extra_attacks <= 1 && un.t.lay_on_hands_max == 0 {
        // Armored clerics/druids prefer mid-range (30 ft) for Turn Undead / Healing Word / Sacred Flame;
        // backline casters prefer 50-60 ft.
        if ac >= 17 {
            return (Role::Caster, 30);
        }
        if melee_best.map_or(true, |(m, _)| m < 9.5) {
            return (Role::Caster, 55);
        }
    }
    if let Some((r_dmg, r_rng)) = ranged_best {
        let m_dmg = melee_best.map_or(0.0, |(m, _)| m);
        // Only classify as Ranged if the ranged weapon actually deals competitive damage (not Sprite's 1-dmg bow vs 6.5 sword!).
        if r_dmg >= 3.0 && r_dmg >= m_dmg * 0.85 && ac <= 17 {
            return (Role::Ranged, r_rng.min(60).max(30));
        }
    }
    if let Some((_, m_rng)) = melee_best {
        if m_rng >= 10 {
            return (Role::ReachMelee, 10);
        }
    }
    (Role::Melee, 5)
}

/// Fog-of-war-honest multi-source shortest distance over static terrain walls (`f.grid.neighbours`),
/// optionally weighted by active terrain hazards (`extra_cost`), seeded ONLY from unmasked enemy squares.
fn bfs_walk_dist_to_units_weighted(f: &Fight, seeds: &[usize], extra_cost: Option<&[u8]>) -> Vec<u16> {
    let cells = f.grid.cells();
    let mut dist = vec![u16::MAX; cells];
    if seeds.is_empty() {
        return dist;
    }
    let Some(extra) = extra_cost else {
        let mut q = VecDeque::with_capacity(cells.min(128));
        for &e in seeds {
            for p in f.unit_cells(e) {
                if f.grid.in_bounds(p.0, p.1) {
                    let idx = f.grid.index(p.0, p.1);
                    if dist[idx] == u16::MAX {
                        dist[idx] = 0;
                        q.push_back(idx);
                    }
                }
            }
        }
        while let Some(cur) = q.pop_front() {
            let nd = dist[cur].saturating_add(1);
            for nb in f.grid.neighbours(cur) {
                let j = nb.i as usize;
                if dist[j] == u16::MAX {
                    dist[j] = nd;
                    q.push_back(j);
                }
            }
        }
        return dist;
    };

    let mut heap = std::collections::BinaryHeap::with_capacity(cells.min(128));
    for &e in seeds {
        for p in f.unit_cells(e) {
            if f.grid.in_bounds(p.0, p.1) {
                let idx = f.grid.index(p.0, p.1);
                if dist[idx] > 0 {
                    dist[idx] = 0;
                    heap.push(std::cmp::Reverse((0u16, idx)));
                }
            }
        }
    }
    while let Some(std::cmp::Reverse((d, cur))) = heap.pop() {
        if d > dist[cur] {
            continue;
        }
        // Moving from `j` into `cur` incurs `1 + extra[cur]` (cost of entering `cur`).
        let step = 1u16.saturating_add(u16::from(extra[cur]));
        let nd = d.saturating_add(step);
        for nb in f.grid.neighbours(cur) {
            let j = nb.i as usize;
            if nd < dist[j] {
                dist[j] = nd;
                heap.push(std::cmp::Reverse((nd, j)));
            }
        }
    }
    dist
}

fn is_raging_class(t: &Template) -> bool {
    t.rage_uses > 0
}

fn dice_mean_gwf(d: Dice, gwf: bool) -> f64 {
    if !gwf || d.sides <= 2 || d.count <= 0 {
        return dice_only_mean(d);
    }
    let s = d.sides as f64;
    let face_sum = (3.0 + 3.0) + (3..=d.sides).map(|v| v as f64).sum::<f64>();
    d.count as f64 * (face_sum / s)
}

fn attack_probs(to_hit: i32, ac: i32, mode: RollMode, crit_thresh: i32) -> (f64, f64) {
    let need = (ac - to_hit).clamp(2, 20);
    let p_norm = ((21 - need) as f64 / 20.0).clamp(0.05, 0.95);
    let p_crit_norm = ((21 - crit_thresh.clamp(18, 20)) as f64 / 20.0).clamp(0.05, 0.15);
    let (ph, pc) = match mode {
        RollMode::Normal => (p_norm, p_crit_norm),
        RollMode::Advantage => (1.0 - (1.0 - p_norm).powi(2), 1.0 - (1.0 - p_crit_norm).powi(2)),
        RollMode::Disadvantage => (p_norm * p_norm, p_crit_norm * p_crit_norm),
    };
    (ph, pc.min(ph))
}

#[inline]
fn in_cube_centered(pos: Pos, center: Pos, half_extent: i32) -> bool {
    (pos.0 - center.0).abs() <= half_extent && (pos.1 - center.1).abs() <= half_extent
}

fn line_squares_approx(f: &Fight, origin: Pos, dir: Pos, max_steps: i32) -> Vec<Pos> {
    let mut out = Vec::new();
    let dx = (dir.0 - origin.0) as f64;
    let dy = (dir.1 - origin.1) as f64;
    let len = (dx * dx + dy * dy).sqrt();
    if len < 1e-6 {
        return out;
    }
    let ux = dx / len;
    let uy = dy / len;
    for s in 1..=max_steps {
        let p = (
            (origin.0 as f64 + ux * s as f64).round() as i32,
            (origin.1 as f64 + uy * s as f64).round() as i32,
        );
        if !f.grid.in_bounds(p.0, p.1) || f.grid.is_wall(p.0, p.1) {
            break;
        }
        if out.last() != Some(&p) {
            out.push(p);
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::batch::{EnvConfig, EpisodeSpec, Game};
    use crate::catalog::Catalog;
    use crate::content::ContentPool;
    use crate::env::{Controller, Env};
    use crate::map::Grid;
    use crate::tape::Placement;
    use crate::trace::Trace;
    use std::sync::Arc;

    #[test]
    fn tactical_ai_strict_fog_of_war_invariance_on_hidden_enemy() {
        let rows = [
            "HHHHHHHHHHHH",
            "H..........H",
            "H...HH.....H",
            "H...HH.....H",
            "H..........H",
            "HHHHHHHHHHHH",
        ];
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let pool = ContentPool::global();

        let units = vec![
            "mara".to_string(),
            "ilyra".to_string(),
            "skeleton-1".to_string(),
            "goblin_warrior-1".to_string(),
        ];
        let places = vec![
            Placement { id: "mara".into(), x: 1, y: 2 },
            Placement { id: "ilyra".into(), x: 1, y: 3 },
            Placement { id: "skeleton-1".into(), x: 6, y: 1 },
            Placement { id: "goblin_warrior-1".into(), x: 8, y: 2 },
        ];
        let env0 = Env::from_units(pool, grid.clone(), &units, &places, 30, 77, [Controller::External, Controller::External], false).unwrap();
        let mut f_a = env0.fight.clone();
        let mara = f_a.units.iter().position(|u| u.id == "mara").unwrap();
        let g = f_a.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
        f_a.units[mara].action = 1;
        f_a.units[mara].bonus = 1;
        f_a.units[mara].movement = 30;
        f_a.units[g].add_status(St::Hidden);
        f_a.units[g].hidden_stealth = Some(30);
        // Move unseen hidden goblin to another unseen square behind the wall.
        let mut f_b = f_a.clone();
        f_b.move_to(g, (9, 3));
        // Explicitly assert the hidden goblin is truly masked from heroes in both states.
        let hero_team = f_a.units[mara].team;
        assert_ne!(masked_from(&f_a, hero_team) & (1 << g), 0, "hidden goblin must be masked in f_a");
        assert_ne!(masked_from(&f_b, hero_team) & (1 << g), 0, "hidden goblin must be masked in f_b");
        // Remove unseen hidden goblin completely (dead).
        let mut f_c = f_a.clone();
        f_c.units[g].hp = 0;
        f_c.units[g].add_status(St::Dead);

        let d_a = f_a.external_decision(mara, false, 0);
        let d_b = f_b.external_decision(mara, false, 0);
        let d_c = f_c.external_decision(mara, false, 0);
        assert_eq!(d_a.legal.len(), d_b.legal.len());
        assert_eq!(d_a.legal.len(), d_c.legal.len());

        let (row_a, scores_a) = choose_with_weights(&f_a, mara, &d_a.legal, TacticalProfile::Standard, 12345, TacticalWeights::default());
        let (row_b, scores_b) = choose_with_weights(&f_b, mara, &d_b.legal, TacticalProfile::Standard, 12345, TacticalWeights::default());
        let (row_c, scores_c) = choose_with_weights(&f_c, mara, &d_c.legal, TacticalProfile::Standard, 12345, TacticalWeights::default());

        assert_eq!(row_a, row_b, "Moving unseen hidden enemy must not change Tactical AI choice");
        assert_eq!(row_a, row_c, "Removing unseen hidden enemy must not change Tactical AI choice");
        assert_eq!(scores_a, scores_b, "Moving unseen hidden enemy must yield identical Tactical AI scores");
        assert_eq!(scores_a, scores_c, "Removing unseen hidden enemy must yield identical Tactical AI scores");

        // Control: an AUDIBLE invisible enemy (Invisible without Hidden) is NOT masked.
        let mut f_inv = f_a.clone();
        f_inv.move_to(g, (6, 3));
        f_inv.units[g].remove_status(St::Hidden);
        f_inv.units[g].hidden_stealth = None;
        f_inv.units[g].add_status(St::Invisible);
        let v_inv = View::build(&f_inv, mara, TacticalWeights::default());
        assert!(v_inv.known_enemies.contains(&g), "Audible invisible enemy must remain in known_enemies");
        assert!(!v_inv.is_masked(g), "Audible invisible enemy must not be masked");
    }

    #[test]
    fn tactical_ai_revives_downed_ally_and_preserves_turned_undead() {
        let rows = [
            "HHHHHHHHHH",
            "H........H",
            "H........H",
            "H........H",
            "H........H",
            "HHHHHHHHHH",
        ];
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let pool = ContentPool::global();
        let units = vec![
            "elion".to_string(),
            "guy".to_string(),
            "ghoul-1".to_string(),
            "ghoul-2".to_string(),
        ];
        let places = vec![
            Placement { id: "elion".into(), x: 2, y: 2 },
            Placement { id: "guy".into(), x: 2, y: 3 },
            Placement { id: "ghoul-1".into(), x: 3, y: 2 },
            Placement { id: "ghoul-2".into(), x: 4, y: 2 },
        ];
        let mut env = Env::from_units(pool, grid, &units, &places, 30, 5, [Controller::External, Controller::External], false).unwrap();
        let elion = env.fight.units.iter().position(|u| u.id == "elion").unwrap();
        let guy = env.fight.units.iter().position(|u| u.id == "guy").unwrap();
        let g1 = env.fight.units.iter().position(|u| u.id == "ghoul-1").unwrap();
        let g2 = env.fight.units.iter().position(|u| u.id == "ghoul-2").unwrap();
        // Force Elion's fresh turn with Guy downed at 0 HP and Ghoul 1 turned.
        env.fight.units[elion].action = 1;
        env.fight.units[elion].bonus = 1;
        env.fight.units[elion].movement = 30;
        env.fight.units[guy].hp = 0;
        env.fight.units[guy].add_status(St::Unconscious);
        env.fight.units[g1].turned_by.push((elion, 9999, true));
        env.fight.units[g1].add_status(St::Frightened);
        env.fight.units[g1].add_status(St::Incapacitated);
        let d = env.fight.external_decision(elion, false, 0);
        let (row, scores) = choose_with_weights(&env.fight, elion, &d.legal, TacticalProfile::Standard, 1, TacticalWeights::default());
        let picked = &d.legal[row];
        assert!(
            matches!(picked, Act::Spell(c) if matches!(c.spell, SpellId::HealingWord | SpellId::CureWounds | SpellId::Aid) && c.targets.contains(&guy))
                || matches!(picked, Act::DivineSpark { target, heal: true, .. } if *target == guy),
            "Expected Elion to revive downed Guy, got {picked:?}"
        );
        let v_g1 = d.legal.iter().enumerate().filter_map(|(i, a)| matches!(a, Act::Attack { target, .. } if *target == g1).then_some(scores[i])).fold(f64::NEG_INFINITY, f64::max);
        let v_g2 = d.legal.iter().enumerate().filter_map(|(i, a)| matches!(a, Act::Attack { target, .. } if *target == g2).then_some(scores[i])).fold(f64::NEG_INFINITY, f64::max);
        if v_g1.is_finite() && v_g2.is_finite() {
            assert!(v_g2 > v_g1, "Active ghoul ({v_g2:.2}) must outscore turned ghoul ({v_g1:.2})");
        }
    }

    #[test]
    fn tactical_ai_plays_full_game_cleanly_in_both_seats() {
        let pool = ContentPool::global();
        let cat = Catalog::builtin(pool).unwrap();
        let entry = cat.entries.first().unwrap();
        let cfg = EnvConfig { scores: false, health: true, max_rounds: 30, standing_weight: 0.5, max_steps: 2000 };
        let spec = EpisodeSpec { encounter: entry.id.clone(), map_seed: 0, layout_seed: 1, dice_seed: 101, offset_x: 0, offset_y: 0 };
        let g1 = Game::new(entry, &spec, [Controller::Tactical, Controller::Native], &[], &cfg, pool).unwrap();
        assert!(g1.done());
        let g2 = Game::new(entry, &spec, [Controller::Native, Controller::Tactical], &[], &cfg, pool).unwrap();
        assert!(g2.done());
        let g3 = Game::new(entry, &spec, [Controller::TacticalPreview, Controller::Story], &[], &cfg, pool).unwrap();
        assert!(g3.done());
    }

    /// A fight in an empty room (18 x 5 squares) with `who` to act.
    fn room(units: &[(&str, i32, i32)], who: usize) -> Fight {
        let wall = "H".repeat(18);
        let floor = format!("H{}H", ".".repeat(16));
        let grid = Arc::new(Grid::from_rows(&[&wall, &floor, &floor, &floor, &wall]).unwrap());
        let ids: Vec<String> = units.iter().map(|u| u.0.to_string()).collect();
        let places: Vec<Placement> = units.iter().map(|&(id, x, y)| Placement { id: id.into(), x, y }).collect();
        let mut f = Fight::on_map(ContentPool::global(), grid, &ids, &places, 30, Trace::free(5)).unwrap();
        f.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
        f.start();
        f.order = (0..units.len()).collect();
        f.turn_idx = who;
        let speed = f.units[who].t.speed;
        let u = &mut f.units[who];
        (u.action, u.bonus, u.movement) = (1, 1, speed);
        f
    }

    fn cast(f: &mut Fight, caster: usize, spell: SpellId, target: usize) {
        f.units[caster].action = 1;
        f.units[caster].bonus = 1;
        let cast = Cast {
            spell, at_level: 1, free: false, targets: vec![target], multi: false, point: None, mm: None,
            heightened_target: None, dt: None, cmd: None, hex_ability: None,
        };
        f.execute_action_inner(caster, &Act::Spell(Box::new(cast)));
    }

    fn picks(f: &Fight, actor: usize, profile: TacticalProfile) -> Act {
        let mut f = f.clone();
        let d = f.external_decision(actor, false, 0);
        d.legal[choose(&f, actor, &d.legal, profile, 3)].clone()
    }

    #[test]
    fn a_hero_under_sanctuary_is_not_the_first_target() {
        let target = |act: &Act| if let Act::Attack { target, .. } = act { Some(*target) } else { None };
        for (warded, other) in [(1, 2), (2, 1)] {
            let mut f = room(&[("elion", 1, 1), ("guy", 7, 2), ("fighter_l5", 10, 2), ("ogre-1", 8, 2)], 3);
            (f.units[1].hp, f.units[2].hp) = (20, 20);
            cast(&mut f, 0, SpellId::Sanctuary, warded);
            assert!(f.has_effect(warded, EffKey::TargetingWard));
            assert_eq!(target(&picks(&f, 3, TacticalProfile::Standard)), Some(other));
            // the only one in reach is still worth a try
            f.move_to(other, (16, 1));
            f.units[other].hp = 0;
            f.units[other].add_status(St::Dead);
            f.units[0].hp = 0;
            f.units[0].add_status(St::Dead);
            assert_eq!(target(&picks(&f, 3, TacticalProfile::Standard)), Some(warded));
        }
    }

    /// Death Glare only works on Frightened creatures: without one the hag must close in.
    #[test]
    fn a_sea_hag_closes_in_and_claws() {
        let mut f = room(&[("guy", 2, 2), ("sea_hag-1", 14, 2)], 1);
        assert_eq!(classify_role(&f, 1).0, Role::Melee);
        match picks(&f, 1, TacticalProfile::Standard) {
            Act::Move(path) => assert!(path.last().unwrap().0 < 14, "{path:?}"),
            act => assert_eq!(act, Act::Dash),
        }
        f.move_to(1, (3, 2));
        assert!(matches!(picks(&f, 1, TacticalProfile::Standard), Act::Attack { target: 0, .. }));
    }

    #[test]
    fn a_move_never_returns_to_a_square_walked_this_turn() {
        let mut f = room(&[("guy", 2, 2), ("ghoul-1", 14, 2)], 1);
        let path = [(14, 2), (13, 2)];
        let score = |f: &Fight| View::build(f, 1, TacticalWeights::default()).score_move(&path, true);
        assert!(score(&f) > 0.0);
        f.units[1].trail = vec![(13, 2), (14, 2)];
        assert!(score(&f) < 0.0);
    }

    #[test]
    fn tactical_ai_does_not_freeze_at_spike_growth_and_throws_javelins() {
        // 1. Ogre with Javelins behind Spike Growth: throws Javelin instead of Dashing without moving!
        let mut f = room(&[("druid_l5", 2, 2), ("ogre-1", 10, 2)], 1);
        let mut sqs = Vec::new();
        for x in 4..=8 {
            for y in 1..=3 {
                sqs.push((x, y));
            }
        }
        f.new_obj(SpellId::SpikeGrowth, ObjKind::SpikeGrowth { squares: sqs.clone(), expires_at: 600 }, 0, Vec::new(), true);
        let pick_ogre = picks(&f, 1, TacticalProfile::Standard);
        assert!(
            matches!(pick_ogre, Act::Attack { target: 0, .. }),
            "Ogre behind Spike Growth must throw Javelin instead of freezing/Dashing, got {pick_ogre:?}"
        );

        // 2. Ghoul when a safe detour exists around Spike Growth: walks AROUND instead of freezing or wading through!
        let tall_rows = [
            "HHHHHHHHHHHHHH",
            "H............H",
            "H............H",
            "H............H",
            "H............H",
            "H............H",
            "HHHHHHHHHHHHHH",
        ];
        let grid = Arc::new(Grid::from_rows(&tall_rows).unwrap());
        let mut f_detour = Fight::on_map(
            ContentPool::global(),
            grid,
            &["druid_l5".into(), "ghoul-1".into()],
            &[Placement { id: "druid_l5".into(), x: 2, y: 2 }, Placement { id: "ghoul-1".into(), x: 9, y: 2 }],
            30,
            Trace::free(5),
        ).unwrap();
        f_detour.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
        f_detour.start();
        f_detour.order = vec![0, 1];
        f_detour.turn_idx = 1;
        (f_detour.units[1].action, f_detour.units[1].bonus, f_detour.units[1].movement) = (1, 1, 30);
        let detour_spikes: Vec<Pos> = (5..=7).flat_map(|x| (1..=3).map(move |y| (x, y))).collect();
        f_detour.new_obj(SpellId::SpikeGrowth, ObjKind::SpikeGrowth { squares: detour_spikes.clone(), expires_at: 600 }, 0, Vec::new(), true);
        // Supply full reachable destinations (as WebArena / BatchEnv do) so the detour path is present.
        let mut d_detour = f_detour.external_decision(1, false, 0);
        for p in crate::batch::destinations(&f_detour, 1, f_detour.units[1].team, &d_detour.legal) {
            d_detour.legal.push(Act::Move(p));
        }
        let chosen_detour = &d_detour.legal[choose(&f_detour, 1, &d_detour.legal, TacticalProfile::Standard, 3)];
        match chosen_detour {
            Act::Move(path) => {
                assert!(path.last().unwrap().0 < 9, "Ghoul should advance toward druid: {path:?}");
                assert!(
                    !path[1..].iter().any(|p| detour_spikes.contains(p)),
                    "Ghoul should walk around Spike Growth when a clear detour exists: {path:?}"
                );
            }
            other => panic!("Expected Move around Spike Growth, got {other:?}"),
        }

        // 3. Healthy Ghoul behind a wall-to-wall 3-square Spike Growth (survivable crossing, no detour, no ranged):
        // moves through instead of Dashing in place!
        let mut fg = room(&[("druid_l5", 2, 2), ("ghoul-1", 8, 2)], 1);
        let choke_spikes: Vec<Pos> = (4..=6).flat_map(|x| (1..=3).map(move |y| (x, y))).collect();
        fg.new_obj(SpellId::SpikeGrowth, ObjKind::SpikeGrowth { squares: choke_spikes, expires_at: 600 }, 0, Vec::new(), true);
        let pick_ghoul = picks(&fg, 1, TacticalProfile::Standard);
        assert!(
            matches!(pick_ghoul, Act::Move(ref p) if p.last().unwrap().0 < 8),
            "Healthy ghoul should move across survivable Spike Growth chokepoint, got {pick_ghoul:?}"
        );

        // 4. Low-HP ghoul that would die crossing spikes must NOT waste its Action on Dash without moving!
        let mut flow = room(&[("druid_l5", 2, 2), ("ghoul-1", 9, 2)], 1);
        flow.units[1].hp = 4;
        flow.new_obj(SpellId::SpikeGrowth, ObjKind::SpikeGrowth { squares: sqs, expires_at: 600 }, 0, Vec::new(), true);
        let pick_low = picks(&flow, 1, TacticalProfile::Standard);
        assert_ne!(pick_low, Act::Dash, "Near-dead ghoul refusing to cross spikes must not waste Action on Dash");
    }

    #[test]
    fn tactical_ai_skeleton_in_melee_fights_with_shortsword_instead_of_disengage_loop() {
        // Two skeletons (so standing_allies >= 2), one adjacent to Mara: must attack with Shortsword, not Disengage-flee!
        let f = room(&[("mara_l4", 5, 2), ("skeleton-1", 6, 2), ("skeleton-2", 12, 2)], 1);
        let picked = picks(&f, 1, TacticalProfile::Standard);
        assert!(
            matches!(picked, Act::Attack { target: 0, .. }),
            "Skeleton in melee with Shortsword must fight instead of Disengage-looping, got {picked:?}"
        );
    }
}

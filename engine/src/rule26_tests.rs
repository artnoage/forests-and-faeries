//! Rule 26: Rust follows the Natural20 catch-up merge (Joseph's master
//! 5a0f2fef on our c965f9a7, morale off). Each test plays the same state at
//! rule 25 and rule 26: rule 25 keeps the old behaviour, rule 26 follows
//! Natural20 (SRD 5.2.1 where it decides).

use std::sync::Arc;

use crate::content::{Ability, ContentPool, Dmg, SpellId};
use crate::effects::{EffKey, ObjKind};
use crate::engine::{Act, Fight, HitState, St, CURRENT_RULE_VERSION};
use crate::map::{squares_in_path, squares_in_path_canonical, Grid, Pos};
use crate::tape::Placement;
use crate::trace::Trace;

fn fight(rows: &[&str], roster: &[(&str, Pos)], rule: i32, seed: u64) -> Fight {
    let units = roster.iter().map(|(id, _)| id.to_string()).collect::<Vec<_>>();
    let places = roster.iter().map(|&(id, (x, y))| Placement { id: id.into(), x, y }).collect::<Vec<_>>();
    let grid = Arc::new(Grid::from_rows(&rows.iter().map(|s| s.to_string()).collect::<Vec<_>>()).unwrap());
    let mut f = Fight::on_map(ContentPool::global(), grid, &units, &places, 30, Trace::free(seed)).unwrap();
    f.order = (0..units.len()).collect();
    f.set_rule_version(rule);
    f
}

fn kill(f: &mut Fight, u: usize) {
    let massive = f.units[u].hp + 2 * f.max_hp_of(u) + 10;
    f.take_damage(u, massive, Dmg::Force, false, None, None);
    assert!(f.units[u].dead(), "{} should be dead", f.units[u].id);
}

fn moves(f: &mut Fight, u: usize) -> Vec<String> {
    let acts = f.available_moves(u);
    acts.iter().filter(|a| matches!(a, Act::Move(_))).map(|a| f.describe(u, a)).collect()
}

/// Mechanism 1: a step blocked only by an ally offers the path through the
/// ally's square to the first square beyond it (SRD 5.2.1 p. 14; Natural20
/// `pass_through_creature_run`); a hostile blocker does not.
#[test]
fn rule26_moves_through_an_ally() {
    let rows = ["........"; 5];
    let roster = [("guy", (1, 2)), ("elion", (2, 2)), ("goblin_minion-1", (1, 3)), ("skeleton-1", (6, 4))];
    for rule in [17, CURRENT_RULE_VERSION] {
        let mut f = fight(&rows, &roster, rule, 5);
        f.units[0].movement = 30;
        let m = moves(&mut f, 0);
        assert_eq!(m.iter().any(|d| d == "move:1,2;2,2;3,2"), rule >= CURRENT_RULE_VERSION, "rule {rule}: {m:?}");
        // the goblin is hostile and conscious: never passed through
        assert!(!m.iter().any(|d| d.starts_with("move:1,2;1,3;")), "rule {rule}: {m:?}");
        let n = m.len();
        let mut uniq = m.clone();
        uniq.sort();
        uniq.dedup();
        assert_eq!(uniq.len(), n, "rule {rule}: each path offered once");
    }
}

/// Mechanism 1: a run of two allies, and an Unconscious foe, can be crossed.
#[test]
fn rule26_moves_through_a_run_of_creatures() {
    let rows = ["........"; 5];
    let roster = [("guy", (0, 2)), ("elion", (1, 2)), ("mara", (2, 2)), ("goblin_minion-1", (0, 3)), ("skeleton-1", (7, 4))];
    let mut f = fight(&rows, &roster, CURRENT_RULE_VERSION, 5);
    f.units[0].movement = 30;
    let m = moves(&mut f, 0);
    assert!(m.iter().any(|d| d == "move:0,2;1,2;2,2;3,2"), "{m:?}");
    // an Unconscious goblin (0 HP) is passable
    f.units[3].hp = 0;
    f.units[3].statuses.push(St::Unconscious);
    let m = moves(&mut f, 0);
    assert!(m.iter().any(|d| d == "move:0,2;0,3;0,4"), "{m:?}");
}

/// Mechanism 3: current-rule sight rays rasterise from the lower endpoint, so
/// A->B and B->A cross the same squares (Natural20 issue #6 item 55).
#[test]
fn rule26_squares_in_path_is_symmetric() {
    for a in [(0, 0), (5, 1), (2, 7), (9, 9)] {
        for b in [(3, 4), (7, 2), (1, 8), (0, 0)] {
            let mut ab = squares_in_path_canonical(a, b, true);
            let mut ba = squares_in_path_canonical(b, a, true);
            ab.sort();
            ba.sort();
            assert_eq!(ab, ba, "{a:?} <-> {b:?}");
            let fwd = squares_in_path_canonical(a, b, true);
            if a != b {
                assert_eq!(fwd.first(), Some(&a));
                assert_eq!(fwd.last(), Some(&b));
                assert_eq!(squares_in_path_canonical(a, b, false).last() != Some(&b), true);
            }
            if b >= a {
                assert_eq!(fwd, squares_in_path(a, b, true));
            }
        }
    }
}

/// Mechanism 3: line of sight is symmetric at current rule and differs from the
/// rule-17 corner-exact walk for some pair near a wall corner.
#[test]
fn rule26_sight_is_canonical_bresenham() {
    let rows = ["..........", "..........", "....HH....", "....HH....", "..........", ".........."];
    let mut differs = 0;
    let f17 = fight(&rows, &[("guy", (0, 0))], 17, 1);
    let fcur = fight(&rows, &[("guy", (0, 0))], CURRENT_RULE_VERSION, 1);
    for ay in 0..6 {
        for ax in 0..10 {
            for by in 0..6 {
                for bx in 0..10 {
                    let (a, b) = ((ax, ay), (bx, by));
                    assert_eq!(fcur.grid.los(a, b), fcur.grid.los(b, a), "{a:?} {b:?}");
                    differs += usize::from(f17.grid.los(a, b) != fcur.grid.los(a, b));
                }
            }
        }
    }
    assert!(differs > 0, "the canonical ray changes some sight lines");
}

/// Mechanism 5 and the review's item 1: damage absorbed by temporary hit
/// points still forces the Concentration save, DC from the full damage.
#[test]
fn rule26_temp_hp_absorbed_damage_still_tests_concentration() {
    let rows = ["........"; 4];
    let roster = [("vesper", (1, 1)), ("goblin_minion-1", (5, 1))];
    for rule in [17, CURRENT_RULE_VERSION] {
        let mut f = fight(&rows, &roster, rule, 9);
        let obj = f.new_obj(SpellId::Bless, ObjKind::Spell, 0, vec![0], true);
        f.units[0].concentration = Some(obj);
        f.units[0].temp_hp = 200;
        // 120 damage, all absorbed: DC 60 cannot be met
        f.take_damage(0, 120, Dmg::Slashing, false, None, Some(1));
        assert_eq!(f.units[0].concentration.is_none(), rule >= CURRENT_RULE_VERSION, "rule {rule}");
    }
}

/// Mechanism 5: a weapon hit's Concentration damage is pooled and saved at
/// the end of the attack's commit, after the hit's riders.
#[test]
fn rule26_weapon_hit_concentration_save_waits_for_the_commit() {
    let rows = ["........"; 4];
    let roster = [("vesper", (1, 1)), ("goblin_minion-1", (5, 1))];
    let mut f = fight(&rows, &roster, CURRENT_RULE_VERSION, 9);
    let obj = f.new_obj(SpellId::Bless, ObjKind::Spell, 0, vec![0], true);
    f.units[0].concentration = Some(obj);
    f.units[0].hp = 200;
    let mut hs = HitState { pool_concentration: true, ..HitState::default() };
    f.take_damage(0, 60, Dmg::Slashing, false, Some(&mut hs), Some(1));
    f.take_damage(0, 60, Dmg::Slashing, false, Some(&mut hs), Some(1));
    assert!(f.units[0].concentration.is_some(), "no save before the commit ends");
    assert_eq!(f.pending_concentration, vec![(hs.concentration_pool, 0, 120)]);
    f.flush_pending_concentration();
    assert!(f.units[0].concentration.is_none(), "one save, DC 60, at the end");
    assert!(f.pending_concentration.is_empty());
}

/// Mechanism 7: dying ends only the creature's own Concentration; its other
/// effects (Mage Armor) stay (SRD 5.2.1 p. 179; Natural20 `make_dead`).
#[test]
fn rule26_death_keeps_non_concentration_effects() {
    let rows = ["........"; 4];
    let roster = [("ilyra", (1, 1)), ("goblin_minion-1", (5, 1))];
    for rule in [17, CURRENT_RULE_VERSION] {
        let mut f = fight(&rows, &roster, rule, 3);
        let armor = f.new_obj(SpellId::MageArmor, ObjKind::Spell, 0, vec![0], true);
        f.add_casted(0, 0, armor, Some(28800));
        f.register_effect(0, EffKey::AcOverride, armor, Some(28800));
        kill(&mut f, 0);
        assert_eq!(f.has_effect(0, EffKey::AcOverride), rule >= CURRENT_RULE_VERSION, "rule {rule}");
    }
}

/// Unconscious creatures fail Strength and Dexterity saves (SRD 5.2.1 p. 191).
#[test]
fn rule26_unconscious_fails_strength_and_dexterity_saves() {
    let rows = ["........"; 4];
    let roster = [("guy", (1, 1)), ("goblin_minion-1", (5, 1))];
    for rule in [17, CURRENT_RULE_VERSION] {
        let mut f = fight(&rows, &roster, rule, 4);
        f.units[0].hp = 0;
        f.units[0].statuses.push(St::Unconscious);
        assert_eq!(f.auto_fails_save(0, Ability::Dex), rule >= CURRENT_RULE_VERSION);
        assert_eq!(f.auto_fails_save(0, Ability::Str), rule >= CURRENT_RULE_VERSION);
        assert!(!f.auto_fails_save(0, Ability::Wis));
        if rule >= CURRENT_RULE_VERSION {
            assert_eq!(f.save_with_dc(0, Ability::Dex, 12, false, 0, false, false, false).0, 1);
        }
    }
}

/// Mechanism 8: a spell attack that hits an Unconscious creature within 5 ft
/// is a Critical Hit (SRD 5.2.1 p. 191), ranged spell attacks included.
#[test]
fn rule26_adjacent_spell_attack_on_the_unconscious_crits() {
    let rows = ["........"; 4];
    let roster = [("ilyra", (1, 1)), ("guy", (2, 1))];
    for rule in [17, CURRENT_RULE_VERSION] {
        let mut crits = 0;
        let mut hits = 0;
        for seed in 0..40 {
            let mut f = fight(&rows, &roster, rule, seed);
            f.units[1].team = f.units[0].team ^ 1;
            f.units[1].hp = 0;
            f.units[1].statuses.push(St::Unconscious);
            let (hit, crit, _, _, _) =
                f.evaluate_spell_attack(0, 1, SpellId::Firebolt, crate::engine::WeaponKind::spell_ranged(120));
            hits += usize::from(hit);
            crits += usize::from(crit);
            if rule >= CURRENT_RULE_VERSION {
                assert_eq!(crit, hit, "seed {seed}: every hit crits");
            }
        }
        assert!(hits > 0);
        if rule < CURRENT_RULE_VERSION {
            assert!(crits < hits, "rule 17 crits only on a natural 20");
        }
    }
}

/// Review item 2 (Natural20 3dfc49d4): every area of effect leaves out the
/// squares under Total Cover from its point of origin (SRD 5.2.1 p. 177),
/// whatever the caller's `require_los`: Entangle's square, a sphere scored
/// without line of sight (Death Burst), and the distance Emanations
/// (Luring Song, Stench). Rule 17 keeps the unfiltered areas.
#[test]
fn rule26_areas_stop_at_total_cover() {
    let rows = ["......", "..H...", "..H...", "..H...", "......"];
    let roster = [("guy", (1, 2)), ("elion", (3, 2)), ("goblin_minion-1", (1, 4))];
    for rule in [17, CURRENT_RULE_VERSION] {
        let f = fight(&rows, &roster, rule, 3);
        let ent = f.entangle_squares((0, 1));
        let radius = f.squares_in_radius((0, 2), 15, false);
        if rule < CURRENT_RULE_VERSION {
            assert_eq!(ent.len(), 16, "rule 17: the whole 20-ft square");
            assert!(radius.contains(&(3, 2)));
        } else {
            assert!(ent.contains(&(0, 1)) && ent.contains(&(1, 2)), "{ent:?}");
            assert!(!ent.contains(&(3, 2)) && !ent.contains(&(2, 2)), "behind and in the wall: {ent:?}");
            assert!(ent.iter().all(|&p| p == (0, 1) || f.clear_effect((0, 1), p)));
            assert!(!radius.contains(&(3, 2)) && radius.contains(&(1, 4)), "{radius:?}");
        }
        assert!(!f.emanation_reaches(0, 1), "the wall gives Total Cover");
        assert!(f.emanation_reaches(0, 2));
    }
}

/// A fight built without `set_rule_version` (`Fight::on_map` stamps
/// `CURRENT_RULE_VERSION`, `Env::from_units`, `ember bench`) plays current rules
/// with the canonical sight ray; rule 17 keeps the non-canonical shared grid.
#[test]
fn rule26_default_fight_uses_the_canonical_sight() {
    use crate::env::{Controller, Env};
    let rows = ["..........", "..........", "....HH....", "....HH....", "..........", ".........."];
    let units = vec!["guy".to_string(), "skeleton-1".to_string()];
    let places = vec![Placement { id: "guy".into(), x: 0, y: 0 }, Placement { id: "skeleton-1".into(), x: 9, y: 5 }];
    let shared = Grid::shared(&rows).unwrap();
    assert!(shared.symmetric_sight && !shared.canonical_sight);
    assert!(CURRENT_RULE_VERSION >= 26);

    let mut f = Fight::on_map(ContentPool::global(), shared.clone(), &units, &places, 30, Trace::free(1)).unwrap();
    assert_eq!(f.rule_version(), CURRENT_RULE_VERSION);
    f.start();
    assert!(f.grid.canonical_sight, "a started default fight sees with the canonical ray");

    let env = Env::from_units(ContentPool::global(), shared.clone(), &units, &places, 30, 1, [Controller::Native; 2], false).unwrap();
    assert!(env.fight.grid.canonical_sight, "Env::from_units plays current rules with the canonical ray");

    let mut f17 = Fight::on_map(ContentPool::global(), shared.clone(), &units, &places, 30, Trace::free(1)).unwrap();
    f17.set_rule_version(17);
    f17.start();
    assert!(!f17.grid.canonical_sight && std::sync::Arc::ptr_eq(&f17.grid, &shared), "rule 17 keeps the shared grid");
}

//! Rule 25: five Rust-vs-Natural20 divergences at the rule-24 pin, fixed on the
//! Rust side (NEW-1, NEW-2, NEW-3, NEW-5) and by the Natural20 re-pin (NEW-4).
//! Each test plays the same state at rule 24 and rule 25: rule 24 keeps the old
//! behaviour byte for byte, rule 25 follows Natural20.

use std::sync::Arc;

use crate::content::{ContentPool, Dmg, SpellId};
use crate::effects::{EffKey, ObjKind};
use crate::engine::{Act, Fight, St};
use crate::map::{Grid, Pos};
use crate::spells::Cast;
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

/// Best native score among the candidates of `u` whose label starts with `prefix`.
fn score_of(f: &mut Fight, u: usize, prefix: &str) -> f64 {
    let cands = f.available_moves(u);
    let (scores, _) = f.sort_with_scores(u, &cands, None);
    let best = cands
        .iter()
        .zip(&scores)
        .filter(|(a, _)| f.describe(u, a).starts_with(prefix))
        .map(|(_, &s)| s)
        .fold(None, |m: Option<f64>, s| Some(m.map_or(s, |m| m.max(s))));
    best.unwrap_or_else(|| panic!("no {prefix} candidate in {:?}", cands.iter().map(|a| f.describe(u, a)).collect::<Vec<_>>()))
}

/// Vesper concentrating on a Faerie Fire that outlines `outlined`.
fn hold_faerie_fire(f: &mut Fight, caster: usize, outlined: &[usize]) -> u32 {
    let obj = f.new_obj(SpellId::FaerieFire, ObjKind::FaerieFire, caster, outlined.to_vec(), true);
    for &t in outlined {
        f.add_casted(caster, t, obj, Some(60));
        f.register_effect(t, EffKey::FaerieFire, obj, Some(60));
    }
    f.units[caster].concentration = Some(obj);
    obj
}

/// NEW-1: dropping a held Faerie Fire costs Natural20's flat 4.0
/// (`spell_ai.concentration_value`; `FaerieFireEffect` has no
/// `ai_concentration_value`), not 2.5 per conscious outlined foe.
#[test]
fn rule25_faerie_fire_concentration_cost_is_flat_4() {
    let rows = ["........"; 7];
    // Three allies to Bless, far from every foe: gained 3 x 1.5 = 4.5 (`bless_value`).
    let roster = [
        ("vesper", (1, 1)), ("guy", (1, 3)), ("elion", (1, 5)), ("mara", (2, 3)),
        ("blink_dog-1", (6, 1)), ("blink_dog-2", (6, 5)), ("goblin_minion-1", (7, 3)),
    ];
    // (outlined foes alive, rule-24 cost): 0 -> 0.0, 1 -> 2.5, 2 -> 5.0; rule 25 charges 4.0 in every case.
    for (alive, cost24) in [(0usize, 0.0f64), (1, 2.5), (2, 5.0)] {
        let mut by_rule = Vec::new();
        for rule in [24, 25] {
            let mut f = fight(&rows, &roster, rule, 7);
            hold_faerie_fire(&mut f, 0, &[4, 5]);
            for dog in [4, 5].into_iter().skip(alive) {
                kill(&mut f, dog);
            }
            f.units[0].action = 1;
            f.units[0].bonus = 1;
            by_rule.push(score_of(&mut f, 0, "spell:bless:L1"));
        }
        let expect = |cost: f64| if 4.5 - cost > 0.0 { 4.5 - cost } else { -1.0 };
        assert!((by_rule[0] - expect(cost24)).abs() < 1e-9, "alive={alive}: rule 24 Bless {}", by_rule[0]);
        assert!((by_rule[1] - expect(4.0)).abs() < 1e-9, "alive={alive}: rule 25 Bless {}", by_rule[1]);
    }
}

/// NEW-1 (origin): Natural20 `best_origin` gives +10 to a heard, unseen foe
/// even when it is already outlined.
#[test]
fn rule25_faerie_fire_origin_counts_heard_outlined_foe() {
    // A wall stub hides the outlined sprite from Vesper; she still hears it.
    let rows = ["............", "............", "....H.......", "....H.......", "............", "............"];
    let roster = [("vesper", (1, 2)), ("sprite-1", (6, 2))];
    let mut got = Vec::new();
    for rule in [24, 25] {
        let mut f = fight(&rows, &roster, rule, 3);
        let obj = f.new_obj(SpellId::FaerieFire, ObjKind::FaerieFire, 0, vec![1], true);
        f.register_effect(1, EffKey::FaerieFire, obj, Some(60));
        assert!(!f.can_see(0, 1), "the wall hides the sprite");
        assert!(f.sensed(0).iter().any(|&(c, _)| c == 1), "Vesper hears the sprite");
        got.push(f.faerie_fire_target(0));
    }
    assert_eq!(got[0], None, "rule 24 skips the already outlined heard foe");
    let p = got[1].expect("rule 25 aims at the heard foe");
    assert!((p.0..p.0 + 4).contains(&6) && (p.1..p.1 + 4).contains(&2), "cube {p:?} covers the sprite");
}

/// NEW-2: the Bardic Inspiration die stays with its holder when the bard dies
/// (SRD 5.2.1 p. 32; Natural20 keeps it in the recipient's `casted_effects`),
/// and the holder can still roll it on a failed D20 Test.
#[test]
fn rule25_bardic_inspiration_survives_the_bards_death() {
    let rows = ["........"; 4];
    let roster = [("vesper", (1, 1)), ("elion", (2, 1)), ("goblin_minion-1", (6, 1))];
    for rule in [24, 25] {
        let mut f = fight(&rows, &roster, rule, 11);
        f.units[0].bonus = 1;
        f.do_bardic_inspiration(0, 1);
        assert!(f.has_effect(1, EffKey::BardicInspiration));
        assert_eq!(f.units[0].casted.is_empty(), rule >= 25, "rule 25 keeps no entry on the bard");
        kill(&mut f, 0);
        assert_eq!(f.has_effect(1, EffKey::BardicInspiration), rule >= 25, "rule {rule}");
        let spent = f.try_bardic_inspiration(1, 10, 12, "saving_throw");
        assert_eq!(spent.is_some(), rule >= 25, "rule {rule}: the holder rolls the die after the bard's death");
        if let Some((rolled, total)) = spent {
            assert!((1..=6).contains(&rolled) && total == 10 + rolled);
            assert!(!f.has_effect(1, EffKey::BardicInspiration), "the die is expended when rolled");
        }
    }
}

/// NEW-3: a Large creature's pursuit search routes through squares it fits only
/// by squeezing, at 2 per squeezed square (`compute_actual_moves` charges the
/// extra foot), instead of refusing them. whispering_glade/twin_owlbears s0,
/// round 0: owlbear-2 at (11, 6) must not Dodge with a squeeze route available.
#[test]
fn rule25_owlbear_pursues_through_a_squeeze() {
    let rows = [
        "HHHHHHHHHHHHHHH", "H.............H", "H..T.......T..H", "H......T......H", "H...H.....H...H", "H.............H",
        "H...H.....H...H", "H......T......H", "H..T.......T..H", "H.............H", "HHHHHHHHHHHHHHH",
    ];
    let roster = [("guy", (10, 3)), ("elion", (2, 5)), ("vesper", (8, 4)), ("owlbear-1", (11, 3)), ("owlbear-2", (11, 6))];
    let mut f = fight(&rows, &roster, 25, 5);
    for (u, hp) in [(0usize, 10), (1, 28), (2, 21), (3, 28), (4, 59)] {
        f.units[u].hp = hp;
    }
    f.units[4].action = 1;
    f.units[4].bonus = 1;
    f.units[4].movement = f.units[4].t.speed;
    let cands = f.available_moves(4);
    let (scores, _) = f.sort_with_scores(4, &cands, None);
    let best_move = cands.iter().zip(&scores).filter(|(a, _)| matches!(a, Act::Move(_))).map(|(_, &s)| s).fold(f64::MIN, f64::max);
    assert!(best_move > -1000.0, "a squeeze route closes the distance: {best_move}");
    let choice = f.move_for(4);
    assert!(!matches!(choice, Some(Act::Dodge)), "owlbear-2 must not Dodge: {choice:?}");
}

/// NEW-3: on open ground (no square needs a squeeze) the rule-25 costs equal the
/// rule-24 step counts everywhere; next to a 1-wide niche, entering the
/// squeeze-only goal costs 2.
#[test]
fn rule25_pursuit_costs_open_ground_and_squeeze_step() {
    let open = [".........."; 8];
    let roster = [("guy", (1, 1)), ("owlbear-1", (6, 5))];
    let goals = [(3, 2), (2, 2)];
    let mut by_rule = Vec::new();
    let mut clear = Vec::new();
    for rule in [24, 25] {
        let f = fight(&open, &roster, rule, 5);
        let occupied = crate::map::Bits::new(f.grid.cells());
        by_rule.push(f.pursuit_distances(1, &goals, &occupied));
        clear = (0..f.grid.cells()).map(|i| f.footprint_terrain_clear(1, f.grid.pos_of(i))).collect();
    }
    for i in 0..clear.len() {
        if clear[i] {
            assert_eq!(by_rule[0][i], by_rule[1][i], "open ground keeps the plain step counts at cell {i}");
        } else {
            // Edge anchors whose 2x2 body would leave the map: unreachable at rule 24,
            // reachable by squeezing at rule 25.
            assert_eq!(by_rule[0][i], u16::MAX);
            assert!(by_rule[1][i] < u16::MAX);
        }
    }

    let niche = ["HHHHHHHHH", "HHH.HHHHH", "HHH.HHHHH", ".........", ".........", ".........", "........."];
    let roster = [("guy", (3, 1)), ("owlbear-1", (3, 5))];
    let mut by_rule = Vec::new();
    for rule in [24, 25] {
        let f = fight(&niche, &roster, rule, 5);
        let occupied = crate::map::Bits::new(f.grid.cells());
        let d = f.pursuit_distances(1, &[(3, 2)], &occupied);
        by_rule.push((d[f.grid.index(3, 3)], d[f.grid.index(3, 5)]));
    }
    assert_eq!(by_rule[0], (1, 3), "rule 24: plain steps out of the squeeze goal");
    assert_eq!(by_rule[1], (2, 4), "rule 25: entering the squeezed goal costs 2");
}

/// NEW-5: Vicious Mockery's effect is registered on the target even when the
/// psychic damage kills it, and is not tied to the caster (no casted entry), so
/// the caster's death leaves it in place, as in Natural20.
#[test]
fn rule25_vicious_mockery_bookkeeping_follows_natural20() {
    let rows = ["........"; 4];
    let roster = [("vesper", (1, 1)), ("goblin_minion-1", (4, 1))];
    let mockery = Cast {
        spell: SpellId::ViciousMockery,
        at_level: 0,
        free: false,
        targets: vec![1],
        multi: false,
        point: None,
        mm: None, heightened_target: None,
        dt: None, cmd: None, hex_ability: None
    };
    for rule in [24, 25] {
        // A failed save on a 1-HP goblin: the d6 kills it.
        let mut killed = false;
        let mut kept_alive = false;
        for seed in 1..200u64 {
            let mut f = fight(&rows, &roster, rule, seed);
            let one_hp = seed % 2 == 0;
            if one_hp {
                f.units[1].hp = 1;
            } else {
                f.units[1].hp = 1000;
            }
            f.units[0].action = 1;
            f.execute_action(0, &Act::Spell(Box::new(mockery.clone())));
            let failed = f.units[1].hp < if one_hp { 1 } else { 1000 };
            if !failed {
                continue;
            }
            if one_hp && !killed {
                killed = true;
                assert!(f.units[1].dead());
                assert_eq!(f.has_effect(1, EffKey::ViciousMockery), rule >= 25, "rule {rule}: mockery on the killed target");
            }
            if !one_hp && !kept_alive && f.has_effect(1, EffKey::ViciousMockery) {
                kept_alive = true;
                assert_eq!(f.units[0].casted.is_empty(), rule >= 25);
                kill(&mut f, 0);
                assert_eq!(f.has_effect(1, EffKey::ViciousMockery), rule >= 25, "rule {rule}: mockery after the caster dies");
            }
            if killed && kept_alive {
                break;
            }
        }
        assert!(killed && kept_alive, "rule {rule}: found both cases");
    }
}

/// NEW-7 (found by the rule-25 replays): Starry Wisp's outline is registered
/// on a target its damage killed, as `StarryWispSpell.apply` does.
#[test]
fn rule25_starry_wisp_on_a_killed_target() {
    let rows = ["........"; 4];
    let roster = [("vesper", (1, 1)), ("goblin_minion-1", (4, 1))];
    let wisp = Cast {
        spell: SpellId::StarryWisp,
        at_level: 0,
        free: false,
        targets: vec![1],
        multi: false,
        point: None,
        mm: None, heightened_target: None,
        dt: None, cmd: None, hex_ability: None
    };
    for rule in [24, 25] {
        let mut checked = false;
        for seed in 1..200u64 {
            let mut f = fight(&rows, &roster, rule, seed);
            f.units[1].hp = 1;
            f.units[0].action = 1;
            f.execute_action(0, &Act::Spell(Box::new(wisp.clone())));
            if f.units[1].dead() {
                assert_eq!(f.has_effect(1, EffKey::StarryWisp), rule >= 25, "rule {rule}: wisp on the killed target");
                checked = true;
                break;
            }
        }
        assert!(checked, "rule {rule}: a hit that kills");
    }
}

/// NEW-4 lives in Natural20 (rule-25 pin): Rust's escape estimate already uses
/// the exported skill modifiers, Jack of All Trades included (Vesper L3
/// Acrobatics +3), and is the same at rules 24 and 25.
#[test]
fn rule25_escape_estimate_uses_exported_skill_modifier() {
    let rows = ["......"; 3];
    let roster = [("vesper", (1, 1)), ("bugbear_warrior-1", (2, 1))];
    let mut got = Vec::new();
    for rule in [24, 25] {
        let mut f = fight(&rows, &roster, rule, 9);
        assert_eq!(f.units[0].acrobatics_mod(), 3, "Dex +2 and Jack of All Trades +1");
        f.units[0].grappled_by.push((1, Some(12)));
        f.units[1].grappling.push(0);
        f.units[0].add_status(St::Grappled);
        f.units[0].action = 1;
        got.push(score_of(&mut f, 0, "escape_grapple"));
    }
    // In melee: 1.0 * p, p = (21 - (12 - 3)) / 20 = 0.60 (Natural20 at 0a21c2b9 estimated 0.55).
    assert_eq!(got, vec![0.6, 0.6]);
}

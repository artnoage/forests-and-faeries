//! Turn Undead expiry at round r+10 and score-independence invariant.
//! (Historical rule-3 192-step trace retired in Consolidation Phase 2 to archived reader 08fd73e.)

use ember_rs::content::{ContentPool, SpellId};
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::env::{Controller, Env};
use ember_rs::map::Grid;
use ember_rs::tape::Placement;
use ember_rs::trace::Trace;

const EXT: Controller = Controller::External;

/// The native score of Elion's best Command on the ghast (unit 1).
fn command_score(f: &Fight) -> f64 {
    let mut f = f.clone();
    f.units[0].action = 1;
    let d = f.external_decision(0, true, 0);
    let raw = d.native_raw.expect("scores");
    d.legal.iter().zip(raw)
        .filter(|(a, _)| matches!(a, Act::Spell(c) if c.spell == SpellId::Command && c.targets == [1]))
        .map(|(_, s)| s)
        .fold(f64::MIN, f64::max)
}

#[test]
fn retired_rule_3_fails_closed_and_lapsed_turn_expires_at_round_11() {
    let err = ember_rs::engine::check_retained_rule_version(3).unwrap_err();
    assert!(err.contains("08fd73e"), "expected archived reader pointer: {err}");

    let rows = vec!["........".to_string(); 6];
    let grid = Grid::shared(&rows).unwrap();
    let ids = vec!["elion".to_string(), "ghast-1".to_string(), "wight-1".to_string()];
    let places = vec![
        Placement { id: "elion".into(), x: 2, y: 2 },
        Placement { id: "ghast-1".into(), x: 4, y: 2 },
        Placement { id: "wight-1".into(), x: 5, y: 2 },
    ];
    let mut f = Fight::on_map(ContentPool::global(), grid, &ids, &places, 30, Trace::free(7)).unwrap();
    f.set_rule_version(CURRENT_RULE_VERSION);
    f.order = vec![0, 1, 2];
    f.round = 1;
    let exp = f.gt() + 60;
    f.units[1].turned_by.push((0, exp, true));
    f.units[1].add_status(St::Incapacitated);
    f.units[2].turned_by.push((0, exp, true));
    f.units[2].add_status(St::Incapacitated);
    // At round 10 (gt == 60 < 66) they remain Turned; at round 11 (gt == 66) expire_timed_conditions clears both.
    f.round = 10;
    f.expire_timed_conditions();
    assert!(f.is_turned(1) && f.is_turned(2));
    // Scoring changes nothing, and the AI only values Command on a creature that can act.
    assert!(command_score(&f) < 0.0, "Command on a Turned ghast is pointless: {}", command_score(&f));
    assert!(f.is_turned(1) && f.is_turned(2));
    f.round = 11;
    f.expire_timed_conditions();
    assert!(command_score(&f) > 0.0, "Command on the ghast counts again: {}", command_score(&f));
    assert!(!f.is_turned(1) && !f.units[1].has(St::Incapacitated));
    assert!(!f.is_turned(2) && !f.units[2].has(St::Incapacitated));
}

#[test]
fn native_scores_do_not_change_the_game() {
    let rows = vec!["........".to_string(); 6];
    let ids = vec!["elion".to_string(), "ghast-1".to_string(), "wight-1".to_string()];
    let places = vec![
        Placement { id: "elion".into(), x: 2, y: 2 },
        Placement { id: "ghast-1".into(), x: 4, y: 2 },
        Placement { id: "wight-1".into(), x: 5, y: 2 },
    ];
    let make = |scores: bool| {
        let grid = Grid::shared(&rows).unwrap();
        let f = Fight::on_map(ContentPool::global(), grid, &ids, &places, 30, Trace::free(19)).unwrap();
        let mut env = Env::new(f, [EXT, EXT], scores);
        for _ in 0..8 {
            if env.decision().is_none() { break; }
            env.step(0).unwrap();
        }
        env
    };
    let on = make(true);
    let off = make(false);
    assert_eq!(on.fight.digest(), off.fight.digest());
    if let Some(d) = off.decision() {
        assert!(d.native_raw.is_none());
    }
}

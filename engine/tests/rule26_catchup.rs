//! Rule 26 (Natural20 catch-up): replays every committed rule-26 tape in
//! `fixtures/r26/` (Natural20-origin `*_n20_*` and Rust-origin `*_rust_*`
//! tapes, each verified against Natural20 at `NATURAL20_COMMIT`) with zero
//! divergences. Every fixture exercises a rule-26 change: replayed as rule 25
//! it diverges (the negative control). Two changes are checked by content:
//! - a move offered through an occupied square (SRD 5.2.1 p. 14);
//! - Protection from Evil and Good's `condition_immunity` effect (p. 157);
//! - a dead creature that keeps a non-Concentration effect (Natural20 `make_dead`);
//! - a creature that dies with Disengage up and loses it.

use std::path::Path;

use ember_rs::batch::{natural20_commit_for_rule_version, NATURAL20_COMMIT, NATURAL20_COMMIT_RULE_25, NATURAL20_COMMIT_RULE_26, NATURAL20_COMMIT_RULE_27};
use ember_rs::content::ContentPool;
use ember_rs::replay::{check_stats, install_quiet_hook, replay_file, replay_tape, Outcome};
use ember_rs::tape::{Ev, Tape};

#[test]
fn rule26_pins() {
    assert_eq!(natural20_commit_for_rule_version(25), NATURAL20_COMMIT_RULE_25);
    assert_eq!(natural20_commit_for_rule_version(26), NATURAL20_COMMIT_RULE_26);
    assert_eq!(natural20_commit_for_rule_version(27), NATURAL20_COMMIT_RULE_27);
    assert_eq!(natural20_commit_for_rule_version(32), NATURAL20_COMMIT.trim());
    assert_ne!(NATURAL20_COMMIT_RULE_25, NATURAL20_COMMIT_RULE_26);
}

fn fixtures() -> Vec<std::path::PathBuf> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r26");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r26/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    files
}

/// `move:x,y;x,y;...` -> the squares after the start.
fn path_squares(desc: &str) -> Vec<[i32; 2]> {
    let Some(rest) = desc.strip_prefix("move:") else { return Vec::new() };
    rest.split(';')
        .skip(1)
        .filter_map(|p| {
            let (x, y) = p.split_once(',')?;
            Some([x.parse().ok()?, y.parse().ok()?])
        })
        .collect()
}

#[test]
fn rule26_fixtures_replay_without_divergence_and_exercise_the_changes() {
    install_quiet_hook();
    let files = fixtures();
    assert!(files.len() >= 9, "expected >= 9 rule-26 fixtures, got {}", files.len());
    let pool = ContentPool::global();
    let pinned = NATURAL20_COMMIT_RULE_26;
    let mut failures = Vec::new();
    let mut saw_move_through = 0;
    let mut saw_pfeg_immunity = false;
    let mut saw_dead_keeps_effect = false;
    let mut saw_dead_loses_disengage = false;
    let mut rule25_diverged = 0;
    let (mut n20_origin, mut rust_origin) = (0, 0);

    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        if name.contains("_n20_") {
            n20_origin += 1;
        } else if name.contains("_rust_") {
            rust_origin += 1;
        }
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 26, "{name}: expected rule version 26");
        assert_eq!(tape.header.n20_commit, pinned, "{name}: expected the rule-26 pin {pinned}");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));

        let mut occupied: Vec<[i32; 2]> = Vec::new();
        let mut disengaged: Vec<String> = Vec::new();
        for ev in &tape.events {
            match ev {
                Ev::State(s) => {
                    for u in &s.units {
                        if u.st.iter().any(|x| x == "dead") {
                            saw_dead_keeps_effect |= !u.fx.is_empty();
                            saw_dead_loses_disengage |= disengaged.contains(&u.id) && !u.bst.iter().any(|x| x == "disengage");
                        }
                    }
                    disengaged = s.units.iter().filter(|u| u.bst.iter().any(|x| x == "disengage")).map(|u| u.id.clone()).collect();
                    occupied = s.units.iter().filter_map(|u| u.pos).collect();
                    if s.units.iter().any(|u| u.fx.iter().any(|x| x.starts_with("condition_immunity:"))) {
                        saw_pfeg_immunity = true;
                    }
                }
                Ev::Dec { cands, .. } => {
                    let through = cands.iter().any(|c| {
                        let sq = path_squares(c);
                        sq.len() >= 2 && sq[..sq.len() - 1].iter().any(|p| occupied.contains(p))
                    });
                    if through {
                        saw_move_through += 1;
                    }
                }
                _ => {}
            }
        }

        match replay_file(f) {
            Ok(Outcome::Match { .. }) => {}
            Ok(Outcome::Diverged(d)) => failures.push(format!("{name}: {d}")),
            Ok(Outcome::Incomplete { consumed, remaining }) => {
                failures.push(format!("{name}: stopped after {consumed} events, {remaining} left"))
            }
            Ok(Outcome::Crashed(m)) => failures.push(format!("{name}: crashed: {m}")),
            Ok(Outcome::Setup(m)) => failures.push(format!("{name}: setup: {m}")),
            Err(e) => failures.push(format!("{name}: {e}")),
        }

        // Negative control: the same tape played by the rule-25 engine diverges.
        let mut old = Tape { header: tape.header.clone(), events: tape.events.clone() };
        old.header.version = 25;
        if !matches!(replay_tape(&old), Outcome::Match { .. }) {
            rule25_diverged += 1;
        }
    }

    assert!(failures.is_empty(), "{} of {} tapes failed:\n{}", failures.len(), files.len(), failures.join("\n"));
    assert!(n20_origin >= 1 && rust_origin >= 1, "both origins: {n20_origin} Natural20, {rust_origin} Rust");
    assert!(saw_move_through > 0, "expected a decision offering a move through an occupied square");
    assert!(saw_pfeg_immunity, "expected Protection from Evil and Good's condition_immunity effect");
    assert!(saw_dead_keeps_effect, "expected a dead creature that keeps an effect");
    assert!(saw_dead_loses_disengage, "expected a creature that dies with Disengage up and loses it");
    assert_eq!(rule25_diverged, files.len(), "every rule-26 fixture must exercise a rule-26 change");
}

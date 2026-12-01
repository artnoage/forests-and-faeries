//! Rule 25: replays every committed Natural20-origin rule-25 tape in
//! `fixtures/r25/` (pinned to `NATURAL20_COMMIT_RULE_25`) with zero divergences, and
//! checks that the fixtures exercise the rule-25 changes:
//! - a Bardic Inspiration die kept, and rolled, after Vesper's death (NEW-2);
//! - a Large creature's chase that routes through squeeze-only squares (NEW-3).
//! Replaying the same tapes as rule 24 must diverge (the negative control).

use std::path::Path;

use ember_rs::batch::{natural20_commit_for_rule_version, NATURAL20_COMMIT, NATURAL20_COMMIT_RULE_24, NATURAL20_COMMIT_RULE_25};
use ember_rs::content::ContentPool;
use ember_rs::engine::CURRENT_RULE_VERSION;
use ember_rs::present::CURRENT_WEB_REPLAY_VERSION;
use ember_rs::replay::{check_stats, install_quiet_hook, replay_file, replay_tape, Outcome};
use ember_rs::tape::{Ev, Tape};

#[test]
fn rule25_versioning_and_pins() {
    assert_eq!(CURRENT_RULE_VERSION, 28);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 30);
    assert_eq!(natural20_commit_for_rule_version(24), NATURAL20_COMMIT_RULE_24);
    assert_eq!(natural20_commit_for_rule_version(25), NATURAL20_COMMIT_RULE_25);
    assert_ne!(NATURAL20_COMMIT_RULE_24, NATURAL20_COMMIT_RULE_25);
    assert_ne!(NATURAL20_COMMIT_RULE_25, NATURAL20_COMMIT.trim());
}

fn fixtures() -> Vec<std::path::PathBuf> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r25");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r25/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    files
}

#[test]
fn rule25_fixtures_replay_without_divergence_and_exercise_the_fixes() {
    install_quiet_hook();
    let files = fixtures();
    assert!(files.len() >= 3, "expected >= 3 rule-25 fixtures, got {}", files.len());
    let pool = ContentPool::global();
    let pinned = NATURAL20_COMMIT_RULE_25;
    let mut failures = Vec::new();
    let mut saw_bi_after_bard_death = false;
    let mut saw_bi_rolled_after_bard_death = false;
    let mut saw_squeeze_chase = false;
    let mut rule24_diverged = 0;

    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 25, "{name}: expected rule version 25");
        assert_eq!(tape.header.n20_commit, pinned, "{name}: expected pinned Rule 25 commit {pinned}");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));

        // NEW-2: after the bard is dead, an ally still holds (and may roll) the die.
        let mut bard_dead = false;
        let mut holders: Vec<String> = Vec::new();
        for ev in &tape.events {
            match ev {
                Ev::State(s) => {
                    bard_dead = s.units.iter().any(|u| u.id.starts_with("vesper") && u.st.iter().any(|x| x == "dead"));
                    holders = s
                        .units
                        .iter()
                        .filter(|u| !u.id.starts_with("vesper") && u.fx.iter().any(|x| x.starts_with("bardic_inspiration:")))
                        .map(|u| u.id.clone())
                        .collect();
                    if bard_dead && !holders.is_empty() {
                        saw_bi_after_bard_death = true;
                    }
                }
                Ev::Draw { who, tag, .. } if bard_dead && tag == "bardic_inspiration" && holders.contains(who) => {
                    saw_bi_rolled_after_bard_death = true;
                }
                _ => {}
            }
        }
        // NEW-3: twin_owlbears, owlbear-2 at (11, 6) reaches the heroes only through squeeze-only
        // squares; it moves (rule 24's search left it a Dodge there).
        let mut owl2_at_start = false;
        for ev in &tape.events {
            match ev {
                Ev::State(s) => {
                    owl2_at_start = s.units.iter().any(|u| u.id == "owlbear-2" && u.pos == Some([11, 6]));
                }
                Ev::Dec { who, chosen, .. } if who == "owlbear-2" && owl2_at_start && chosen.starts_with("move:") => {
                    saw_squeeze_chase = true;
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

        // Negative control: the same tape played by the rule-24 engine diverges.
        let mut old = Tape { header: tape.header.clone(), events: tape.events.clone() };
        old.header.version = 24;
        if !matches!(replay_tape(&old), Outcome::Match { .. }) {
            rule24_diverged += 1;
        }
    }

    assert!(failures.is_empty(), "{} of {} tapes failed:\n{}", failures.len(), files.len(), failures.join("\n"));
    assert!(saw_bi_after_bard_death, "expected a fixture where an ally keeps Bardic Inspiration after Vesper dies");
    assert!(saw_bi_rolled_after_bard_death, "expected a fixture where that ally rolls the die after Vesper's death");
    assert!(saw_squeeze_chase, "expected owlbear-2 to move off (11, 6) through a squeeze route in twin_owlbears");
    assert_eq!(rule24_diverged, files.len(), "every rule-25 fixture must exercise a rule-25 change");
}

//! Rule 37 parity with Natural20: every tape in `fixtures/r37/` replays without a
//! difference. The set-ups are in `validation/rule37-setups.jsonl` (those of the old
//! rule 20-33 tapes, and the new classes at levels 1 to 5); `oracle/validation/
//! record_rule37.py` in the Natural20 tree records all of them again. Rule 37 stays
//! live after rules 38 and 39 (RL training runs at 37), so these tapes keep replaying at 37
//! against the Natural20 commit they were recorded at.

use std::path::{Path, PathBuf};

use ember_rs::batch::NATURAL20_COMMIT_RULE_37;
use ember_rs::content::ContentPool;
use ember_rs::engine::TRAINING_RULE_VERSION;
use ember_rs::replay::{check_stats, install_quiet_hook, replay_file, Outcome};
use ember_rs::tape::Tape;

fn tapes() -> Vec<PathBuf> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r37");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r37/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    files
}

#[test]
fn rule37_tapes_replay_without_divergence() {
    install_quiet_hook();
    let files = tapes();
    let pool = ContentPool::global();
    let pinned = NATURAL20_COMMIT_RULE_37;
    let mut failures = Vec::new();
    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, TRAINING_RULE_VERSION, "{name}: expected rule version {TRAINING_RULE_VERSION}");
        assert_eq!(tape.header.n20_commit, pinned, "{name}: expected pinned commit {pinned}");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));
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
    }
    assert!(failures.is_empty(), "{} of {} r37 tapes failed:\n{}", failures.len(), files.len(), failures.join("\n"));
}

/// A new recording must not quietly lose coverage.
#[test]
fn rule37_tapes_cover_the_old_setups_and_the_rules() {
    let files = tapes();
    let names: Vec<String> = files.iter().map(|f| f.file_name().unwrap().to_string_lossy().into_owned()).collect();
    for (prefix, least) in [
        ("r20_", 6),
        ("r21_", 6),
        ("r22_", 3),
        ("r23_", 3),
        ("r24_", 3),
        ("r25_", 3),
        ("r26_", 11),
        ("r27_", 8),
        ("r28_", 6),
        ("r29_", 10),
        ("r30_", 8),
        ("r31_", 7),
        ("r32_", 9),
        ("r33_", 8),
        // Sera's tapes and Cassian's from level 2 on were retired on 2026-12-10 (fixtures/RETIRED-2026-12-10.md);
        // the rule 39 tapes cover them.
        ("r37_kahiko", 8),
        ("r37_cassian", 2),
        ("r37_rowan", 8),
    ] {
        let n = names.iter().filter(|n| n.starts_with(prefix)).count();
        assert!(n >= least, "{prefix}: {n} tapes, expected at least {least}");
    }
    let text: String = files.iter().map(|f| std::fs::read_to_string(f).unwrap()).collect();
    for what in [
        "\"ear\":",
        "\"tsm\":",
        "\"squeezed\"",
        "condition_immunity",
        "frenzy",
        "uncanny_dodge",
        "hellish_rebuke",
        "ensnaring_strike",
        "cutting_words",
        "\"a\":\"reckless_attack",
        "\"a\":\"cleave",
        "\"a\":\"rage",
        "\"a\":\"action_surge",
        "\"a\":\"two_weapon_attack",
        "\"a\":\"bardic_inspiration",
        "\"a\":\"wild_shape",
        "\"a\":\"break_free",
        "\"a\":\"luring_song",
        "\"a\":\"flurry_of_blows",
        "\"a\":\"patient_defense",
        // find_steed, lay_on_hands and sacred_weapon_attack were Sera's (retired 2026-12-10, see above)
    ] {
        assert!(text.contains(what), "no tape has {what}");
    }
}

#[test]
fn retired_rule_versions_are_refused() {
    let text = std::fs::read_to_string(&tapes()[0]).unwrap();
    let (head, events) = text.split_once('\n').unwrap();
    let mut head: serde_json::Value = serde_json::from_str(head).unwrap();
    for version in [20, 33, 36] {
        head["version"] = version.into();
        let path = std::env::temp_dir().join(format!("ember-retired-{}-{version}.jsonl", std::process::id()));
        std::fs::write(&path, format!("{head}\n{events}")).unwrap();
        let outcome = replay_file(&path);
        std::fs::remove_file(&path).unwrap();
        match outcome {
            Ok(Outcome::Setup(m)) => assert!(m.contains("08fd73e"), "rule {version}: no archived reader hint in {m}"),
            _ => panic!("rule {version}: expected a retired-version error"),
        }
    }
}

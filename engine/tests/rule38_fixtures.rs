//! Rule 38 parity with Natural20: every tape in `fixtures/r38/` replays without a
//! difference. The set-ups are in `validation/rule38-setups.jsonl`: those of the rule
//! 37 tapes, and new ones for the three rule 38 changes (Speed 0 while Paralyzed or
//! Unconscious, the Reaction back at every turn start, the Stunned walk) and for
//! Sleep's first stage, which keeps its Speed and walks like Stunned; and, since the
//! pin `f63c6827`, for three older gaps: Sleep ends with its caster's Concentration,
//! Shake Awake wakes a 2024 sleeper, and a push out of reach ends a grapple. Rule 38
//! stays live after rule 39 (web replay version 41), so these tapes keep replaying
//! at 38 against the Natural20 commit they were recorded at.
//! `oracle/validation/record_rule38.py` in the Natural20 tree records all of them again.

use std::collections::HashMap;
use std::path::{Path, PathBuf};

use ember_rs::batch::NATURAL20_COMMIT_RULE_38;
use ember_rs::content::ContentPool;
use ember_rs::engine::PREVIOUS_RULE_VERSION;
use ember_rs::replay::{check_stats, install_quiet_hook, replay_file, Outcome};
use ember_rs::tape::Tape;
use serde_json::Value;

fn tapes() -> Vec<PathBuf> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r38");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r38/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    files
}

#[test]
fn rule38_tapes_replay_without_divergence() {
    install_quiet_hook();
    let files = tapes();
    let pool = ContentPool::global();
    let pinned = NATURAL20_COMMIT_RULE_38;
    let mut failures = Vec::new();
    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, PREVIOUS_RULE_VERSION, "{name}: expected rule version {PREVIOUS_RULE_VERSION}");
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
    assert!(failures.is_empty(), "{} of {} r38 tapes failed:\n{}", failures.len(), files.len(), failures.join("\n"));
}

/// A new recording must not quietly lose coverage: the rule 37 set-ups are all here.
#[test]
fn rule38_tapes_cover_the_rule37_setups() {
    let names: Vec<String> = tapes().iter().map(|f| f.file_name().unwrap().to_string_lossy().into_owned()).collect();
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
        ("r38_", 3),
        ("r38_sleep_conc_end_", 7),
        ("r38_shake_awake_", 1),
        ("r38_grapple_push_", 1),
    ] {
        let n = names.iter().filter(|n| n.starts_with(prefix)).count();
        assert!(n >= least, "{prefix}: {n} tapes, expected at least {least}");
    }
}

/// Squares a creature covers (`size` in the tape header: Large 2x2, Huge 3x3).
fn footprint(stats: &Value, id: &str, pos: &Value) -> (i64, i64, i64) {
    let side = match stats[id]["size"].as_str() {
        Some("large") => 2,
        Some("huge") => 3,
        Some("gargantuan") => 4,
        _ => 1,
    };
    (pos[0].as_i64().unwrap(), pos[1].as_i64().unwrap(), side)
}

/// Chebyshev distance in squares between two footprints (1 = adjacent).
fn gap(a: (i64, i64, i64), b: (i64, i64, i64)) -> i64 {
    let axis = |a0: i64, an: i64, b0: i64, bn: i64| (b0 - (a0 + an - 1)).max(a0 - (b0 + bn - 1)).max(0);
    axis(a.0, a.2, b.0, b.2).max(axis(a.1, a.2, b.1, b.2))
}

fn has(unit: &Value, status: &str) -> bool {
    unit["st"].as_array().is_some_and(|s| s.iter().any(|x| x == status))
}

/// Each rule 38 change happens in at least one tape: a Stunned creature walks on its
/// own turn, and so does one in Sleep's first stage (only Incapacitated, SRD 5.2.1
/// p. 163); a creature that spent its Reaction gets it back at a turn it starts
/// Paralyzed or Unconscious (rule 37 left it spent until its next active turn); a caster
/// weighs Blur next to a Paralyzed or Unconscious foe (Speed 0).
#[test]
fn rule38_tapes_show_the_rule38_changes() {
    let (mut walks, mut reactions, mut blurs) = (Vec::new(), Vec::new(), Vec::new());
    let mut sleepwalks = Vec::new();
    for f in tapes() {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let text = std::fs::read_to_string(&f).unwrap();
        let mut lines = text.lines();
        let head: Value = serde_json::from_str(lines.next().unwrap()).unwrap();
        let stats = &head["stats"];
        let mut state = Value::Null;
        // creature -> (its Reaction, Paralyzed or Unconscious and alive) in the latest state
        let mut last: HashMap<String, (i64, bool)> = HashMap::new();
        // creatures whose turn started with the Reaction spent while Paralyzed or
        // Unconscious; rule 37 gave it back only at their next active turn
        let mut pending: Vec<String> = Vec::new();
        for line in lines {
            let e: Value = serde_json::from_str(line).unwrap();
            match e["t"].as_str() {
                Some("state") => {
                    for u in e["units"].as_array().unwrap() {
                        let id = u["id"].as_str().unwrap().to_string();
                        let reaction = u["res"][2].as_i64().unwrap_or(1);
                        if reaction == 1 && !has(u, "dead") {
                            if let Some(i) = pending.iter().position(|p| *p == id) {
                                pending.remove(i);
                                reactions.push(format!("{name}: {id}"));
                            }
                        }
                        let down = (has(u, "paralyzed") || has(u, "unconscious")) && !has(u, "dead");
                        last.insert(id, (reaction, down));
                    }
                    state = e;
                }
                Some("turn") => {
                    let who = e["who"].as_str().unwrap();
                    pending.retain(|p| p != who);
                    if last.get(who) == Some(&(0, true)) {
                        pending.push(who.to_string());
                    }
                }
                Some("act") => {
                    let who = e["who"].as_str().unwrap();
                    let me = state["units"].as_array().and_then(|us| us.iter().find(|u| u["id"] == who));
                    let moves = e["a"].as_str().is_some_and(|a| a.starts_with("move:"));
                    if moves && me.is_some_and(|u| has(u, "stunned")) {
                        walks.push(format!("{name}: {who}"));
                    }
                    if moves && me.is_some_and(|u| has(u, "sleep") && !has(u, "unconscious")) {
                        sleepwalks.push(format!("{name}: {who}"));
                    }
                }
                Some("dec") => {
                    let who = e["who"].as_str().unwrap();
                    let weighs_blur = e["cands"].as_array().is_some_and(|c| c.iter().any(|d| d.as_str().is_some_and(|d| d.starts_with("spell:blur:"))));
                    let Some(units) = state["units"].as_array() else { continue };
                    let Some(me) = units.iter().find(|u| u["id"] == who) else { continue };
                    let my_side = stats[who]["npc"].as_bool();
                    let near_down_foe = units.iter().any(|u| {
                        let id = u["id"].as_str().unwrap();
                        stats[id]["npc"].as_bool() != my_side
                            && (has(u, "paralyzed") || has(u, "unconscious"))
                            && !has(u, "dead")
                            && gap(footprint(stats, who, &me["pos"]), footprint(stats, id, &u["pos"])) <= 1
                    });
                    if weighs_blur && near_down_foe {
                        blurs.push(format!("{name}: {who}"));
                    }
                }
                _ => {}
            }
        }
    }
    assert!(!walks.is_empty(), "no tape has a Stunned creature walking on its turn");
    assert!(!sleepwalks.is_empty(), "no tape has a creature in Sleep's first stage walking on its turn");
    assert!(!reactions.is_empty(), "no tape has a Reaction back after a Paralyzed or Unconscious turn");
    assert!(!blurs.is_empty(), "no tape has Blur weighed next to a Paralyzed or Unconscious foe");
}

//! Rule 39 parity with Natural20: every tape in `fixtures/r39/` replays without a
//! difference. The set-ups are in `validation/rule39-setups.jsonl`: those of the rule
//! 38 tapes, and the Sleep candidates of the rule 38 catch-up, among them the ones for
//! the three rule 39 changes: anyone within 5 ft may shake a creature out of the 2024
//! Sleep (SRD 5.2.1 p. 163), Protection from Poison's melee bonus needs a conscious
//! target with an enemy in melee range, and Starry Wisp weighs its rider on a downed
//! target on its own (both natural20's AI scores).
//! `oracle/validation/record_rule39.py` in the Natural20 tree records all of them again.

use std::path::{Path, PathBuf};

use ember_rs::batch::NATURAL20_COMMIT;
use ember_rs::content::ContentPool;
use ember_rs::engine::CURRENT_RULE_VERSION;
use ember_rs::replay::{check_stats, install_quiet_hook, replay_file, Outcome};
use ember_rs::tape::Tape;
use serde_json::Value;

fn tapes() -> Vec<PathBuf> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r39");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r39/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    files
}

#[test]
fn rule39_tapes_replay_without_divergence() {
    install_quiet_hook();
    let files = tapes();
    let pool = ContentPool::global();
    let pinned = NATURAL20_COMMIT.trim();
    let mut failures = Vec::new();
    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, CURRENT_RULE_VERSION, "{name}: expected rule version {CURRENT_RULE_VERSION}");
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
    assert!(failures.is_empty(), "{} of {} r39 tapes failed:\n{}", failures.len(), files.len(), failures.join("\n"));
}

/// A new recording must not quietly lose coverage: the rule 37 and 38 set-ups are all here.
#[test]
fn rule39_tapes_cover_the_rule38_setups() {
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
        ("r37_sera", 8),
        ("r37_kahiko", 8),
        ("r37_cassian", 8),
        ("r37_rowan", 8),
        ("r38_", 3),
        ("r38_sleep_conc_end_", 7),
        ("r38_shake_awake_", 1),
        ("r38_grapple_push_", 1),
        ("r39_sleep_walk_", 20),
        ("r39_pfp_downed_", 3),
        ("r39_starry_wisp_downed_", 4),
    ] {
        let n = names.iter().filter(|n| n.starts_with(prefix)).count();
        assert!(n >= least, "{prefix}: {n} tapes, expected at least {least}");
    }
}

/// Rule 39: anyone within 5 ft may shake a creature out of the 2024 Sleep, on either
/// side. The native AI values it as natural20's `ShakeAwakeAction.ai_value` does:
/// POINTLESS (-1) on a foe, so nobody shakes a foe awake, and at least 3 on an ally.
#[test]
fn rule39_tapes_show_shake_awake_for_anyone() {
    let pool = ContentPool::global();
    let monster = |uid: &str| pool.template(pool.unit_tid(uid).expect("unit content")).monster_side;
    let (mut monsters_shake, mut foes_offered, mut allies_offered) = (Vec::new(), 0, 0);
    for f in tapes() {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let text = std::fs::read_to_string(&f).unwrap();
        for line in text.lines().skip(1) {
            let e: Value = serde_json::from_str(line).unwrap();
            if e["t"] != "dec" {
                continue;
            }
            let who = e["who"].as_str().unwrap();
            let (Some(cands), Some(scores)) = (e["cands"].as_array(), e["scores"].as_array()) else { continue };
            for (cand, score) in cands.iter().zip(scores) {
                let Some(target) = cand.as_str().and_then(|c| c.strip_prefix("shake_awake:>")) else { continue };
                let score = score.as_f64().unwrap();
                if monster(target) == monster(who) {
                    allies_offered += 1;
                    assert!(score >= 3.0, "{name}: {who} values shaking its ally {target} awake at {score}");
                } else {
                    foes_offered += 1;
                    assert_eq!(score, -1.0, "{name}: {who} values shaking its foe {target} awake at {score}");
                }
            }
            if let Some(target) = e["chosen"].as_str().and_then(|c| c.strip_prefix("shake_awake:>")) {
                assert_eq!(monster(target), monster(who), "{name}: {who} shook its foe {target} awake");
                if monster(who) {
                    monsters_shake.push(format!("{name}: {who} -> {target}"));
                }
            }
        }
    }
    assert!(!monsters_shake.is_empty(), "no monster shakes an ally out of Sleep");
    assert!(foes_offered > 0, "no tape offers Shake Awake on a foe");
    assert!(allies_offered > 0, "no tape offers Shake Awake on an ally");
}

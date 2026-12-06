//! Archived Rule-25 fixtures (`fixtures/r25/`):
//! kept intact on disk and retired to archived reader `08fd73e` in Phase 2.

use std::path::Path;

use ember_rs::content::ContentPool;
use ember_rs::engine::CURRENT_RULE_VERSION;
use ember_rs::present::CURRENT_WEB_REPLAY_VERSION;
use ember_rs::replay::{check_stats, replay_file, Outcome};
use ember_rs::tape::Tape;

#[test]
fn rule25_archived_fixtures_intact_and_fail_closed() {
    assert_eq!(CURRENT_RULE_VERSION, 37);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 40);
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r25");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r25/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 3, "expected >= 3 archived rule-25 fixtures, got {}", files.len());
    let pool = ContentPool::global();
    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 25, "{name}: expected rule version 25");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));
        match replay_file(f) {
            Ok(Outcome::Setup(msg)) => assert!(msg.contains("08fd73e"), "{name}: expected archived reader hint, got {msg}"),
            _ => panic!("{name}: expected retired-version Setup error"),
        }
    }
}

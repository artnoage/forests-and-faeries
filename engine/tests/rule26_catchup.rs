//! Archived Rule-26 fixtures (`fixtures/r26/`):
//! kept intact on disk and retired to archived reader `08fd73e` in Phase 2.

use std::path::Path;

use ember_rs::content::ContentPool;
use ember_rs::replay::{check_stats, replay_file, Outcome};
use ember_rs::tape::Tape;

#[test]
fn rule26_archived_fixtures_intact_and_fail_closed() {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r26");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r26/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 9, "expected >= 9 archived rule-26 fixtures, got {}", files.len());
    let pool = ContentPool::global();
    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 26, "{name}: expected rule version 26");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));
        match replay_file(f) {
            Ok(Outcome::Setup(msg)) => assert!(msg.contains("08fd73e"), "{name}: expected archived reader hint, got {msg}"),
            _ => panic!("{name}: expected retired-version Setup error"),
        }
    }
}

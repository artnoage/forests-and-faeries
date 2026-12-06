//! Archived Rule-20 multi-square fixtures (`fixtures/r20/`):
//! kept intact on disk and retired to archived reader `08fd73e` in Phase 2.
//! Live engine must fail closed pointing to archived reader `08fd73e`.

use std::path::Path;

use ember_rs::content::ContentPool;
use ember_rs::replay::{check_stats, replay_file, Outcome};
use ember_rs::tape::Tape;

#[test]
fn multisquare_r20_archived_fixtures_intact_and_fail_closed() {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r20");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r20/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 6, "expected >= 6 archived rule-20 fixtures, got {}", files.len());
    let pool = ContentPool::global();
    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 20, "{name}: expected rule version 20");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));
        match replay_file(f) {
            Ok(Outcome::Setup(msg)) => assert!(msg.contains("08fd73e"), "{name}: expected archived reader hint, got {msg}"),
            other => panic!("{name}: expected retired-version Setup error, got {:?}", other.is_ok()),
        }
    }
}

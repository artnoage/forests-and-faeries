//! The fight: natural20's `Battle` turn loop, actions and rules for the undead
//! scenario, driven the way `scenarios/undead_2024/arena.py` (`UndeadArena`)
//! drives natural20.
//!
//! Each function names the natural20 code it mirrors. Order of random draws
//! is part of the contract: every draw goes through `Trace::draw` with the
//! tag natural20's recorder assigns to the same call.


pub const MAX_ROUNDS: i32 = 50;
pub const CURRENT_RULE_VERSION: i32 = 39;
/// Rule 38 stays live: web sessions on replay version 41 keep it, and the
/// `fixtures/r38` tapes keep replaying at 38.
pub const PREVIOUS_RULE_VERSION: i32 = 38;
/// Rule 37 stays live: the RL training runs pass `--rule-version 37`, and the
/// `fixtures/r37` tapes keep replaying at 37.
pub const TRAINING_RULE_VERSION: i32 = 37;
pub const RETAINED_RULE_VERSIONS: &[i32] =
    &[1, 17, TRAINING_RULE_VERSION, PREVIOUS_RULE_VERSION, CURRENT_RULE_VERSION];
pub const ARCHIVED_READER_TAG: &str =
    "08fd73e434eb59a37451dbf56ab86b2cee7ad3bd (consolidation-p0p1-from-r33.bundle)";

#[inline]
pub const fn is_retained_rule_version(version: i32) -> bool {
    matches!(version, 1 | 17 | TRAINING_RULE_VERSION | PREVIOUS_RULE_VERSION | CURRENT_RULE_VERSION)
}

pub fn check_retained_rule_version(version: i32) -> Result<i32, String> {
    if is_retained_rule_version(version) {
        Ok(version)
    } else if (1..=CURRENT_RULE_VERSION).contains(&version) {
        Err(format!(
            "rule_version={version} was retired in Consolidation Phase 2 \
             (live versions: {{1, 17, {TRAINING_RULE_VERSION}, {PREVIOUS_RULE_VERSION}, {CURRENT_RULE_VERSION}}}); \
             replay archived recordings with archived reader {ARCHIVED_READER_TAG}"
        ))
    } else {
        Err(format!(
            "rule_version must be one of {{1, 17, {TRAINING_RULE_VERSION}, {PREVIOUS_RULE_VERSION}, {CURRENT_RULE_VERSION}}}, not {version}"
        ))
    }
}

mod state;
mod interrupts;
mod actions;
mod visibility;
mod saves;
mod movement;
mod combat;
#[cfg(test)]
mod tests;

pub use actions::{Act, WeaponKind};
pub use combat::apply_gwf;
pub use interrupts::InterruptedMove;
pub use state::{team_name, CharmEntry, Fight, HitState, Memory, Notes, St, StatusList, Unit, UnitCells};

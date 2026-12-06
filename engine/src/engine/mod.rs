//! The fight: natural20's `Battle` turn loop, actions and rules for the undead
//! scenario, driven the way `scenarios/undead_2024/arena.py` (`UndeadArena`)
//! drives natural20.
//!
//! Each function names the natural20 code it mirrors. Order of random draws
//! is part of the contract: every draw goes through `Trace::draw` with the
//! tag natural20's recorder assigns to the same call.


pub const MAX_ROUNDS: i32 = 50;
pub const CURRENT_RULE_VERSION: i32 = 37;

mod state;
mod actions;
mod visibility;
mod saves;
mod movement;
mod combat;
#[cfg(test)]
mod tests;

pub use actions::{Act, WeaponKind};
pub use combat::apply_gwf;
pub use state::{team_name, CharmEntry, Fight, HitState, Memory, Notes, St, Unit, UnitCells};

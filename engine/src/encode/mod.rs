//! The observation encoder (GENERAL_ENV.md §5; stage G5).
//!
//! [`encode`] turns the pending decision of an [`Env`] (or a finished game,
//! from one team's view) into the fixed-layout arrays the Python trainer
//! reads (`ember_rl/general_env.py`, `general_model.py` in
//! natural20-metaskepsis): creature tokens, map channels on a 32x32 canvas,
//! a global vector, candidate rows with creature and cell pointers, and the
//! native-score arrays (distillation targets, never model inputs).
//!
//! It writes into caller-owned buffers ([`ObsSlot`]), so the bindings (G6)
//! can expose them as numpy views without copies; [`Obs`] is an owned
//! buffer for tools and tests. It reads the game only (`&Env`): no state
//! changes, no dice, no native memory (line-of-sight rows of the map are
//! filled lazily, as everywhere else).
//!
//! Every float has a stable name ([`feature_names`], `docs/FEATURES.md`).
//! Any change to a feature's meaning or position bumps [`FEATURE_VERSION`].
//!
//! Interpretations (see GENERAL_ENV.md "G5 status"):
//! - token order is the roster (registration) order; pointers index it;
//! - positions are canvas coordinates (the map offset included);
//! - path costs follow the action space: one-square moves, each ending on a
//!   free square (no creature, no corpse), heroes without corner cutting,
//!   one square of movement per step, two while prone;
//! - "enemy" and "ally" are relative to the view team (the deciding team, or
//!   the named team of a final view);
//! - the rules estimates are the closed forms natural20's scoring uses
//!   (`prob_at_least`, `save_fail_chance`, `spell_attack_estimate`,
//!   `save_fail_probability`, damage multipliers), not the native score;
//! - per-team visibility (G8b): a creature of the other team that is hidden
//!   (`St::Hidden`) and seen by no conscious member of the view team is
//!   *masked*: its token keeps its identity, vitals and resources but no
//!   position (position group zeroed, path cost -1, `hidden` set), it is
//!   absent from every map channel (no token, no threat, no exposure, not an
//!   obstacle of the path-cost BFS), from the enemy distances and the move
//!   rows' reach and opportunity-attack counts, from area-spell target lists
//!   and their estimates, and a blind attack on its square is estimated as on
//!   an empty square. A state without a masked creature encodes exactly as
//!   before (`tests/encode_v1.rs`).
//!
//! Versions ([`Version`], GENERAL_ENV.md "ember-gen-v2"): `ember-gen-v2`
//! (the default) appends features to the creature token, the global vector
//! and the candidate row and adds the pairwise relation array
//! `creature_rel`; `ember-gen-v1` is exactly the v2 arrays' prefixes without
//! `creature_rel`, byte for byte what the v1 encoder wrote
//! (`tests/encode_v1.rs`). The version is chosen per observation buffer
//! ([`ObsSlot::version`]).


#[macro_use]
mod schema;
mod obs;
mod features;
mod candidates;

pub use schema::*;
pub use obs::{masked_from, random_offset, Encoded, Obs, ObsSlot, Objective};
pub use features::{encode, encode_decision, encode_value};

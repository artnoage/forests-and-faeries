//! ember-rs: a fast Rust mirror of the natural20 5e SRD engine, checked
//! against natural20 by exact dice-tape replay. Creatures are data exported
//! from natural20 (`content/`, see `content.rs`); maps are natural20 map
//! rows up to 32x32 (`map.rs`).
//!
//! natural20 is MIT licensed (Copyright (c) 2024 Joseph Dayo); this crate
//! mirrors its rules and keeps that notice (see LICENSE-natural20 and NOTICE). Creature data is
//! SRD 5.2.1 content under CC-BY-4.0 (see `content.rs` and NOTICE).

pub mod ai;
pub mod allocation;
pub mod api;
#[cfg(feature = "parallel")]
pub mod balance;
pub mod barbarian;
pub mod bard;
pub mod druid;
pub mod rogue;
pub mod batch;
pub mod catalog;
pub mod content;
pub mod dice;
pub mod dump;
pub mod effects;
pub mod encode;
pub mod engine;
pub mod env;
pub mod layout;
pub mod map;
pub mod mapgen;
pub mod npz;
pub mod path;
pub mod reactions;
pub mod rule33;
pub mod rule34;
pub mod rule35;
pub mod rule36;
pub mod rule37;
#[cfg(test)]
mod rule37_srd_tests;
pub mod steed;
pub mod steps;
pub mod present;
pub mod present_text;
pub mod replay;
#[cfg(test)]
mod rule25_tests;
#[cfg(test)]
mod rule26_tests;
pub mod spells;
pub mod special;
pub mod sorcerer;
pub mod spec;
pub mod tactical_ai;
pub mod tape;
pub mod trace;
pub mod web_events;

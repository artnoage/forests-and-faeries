//! Forests and Faeries web game presentation engine (`FFArena` in pure Rust).
//!
//! Wraps [`crate::engine::Fight`] and [`crate::trace::Trace`] to produce the
//! exact JSON state and `wire()` responses expected by `game/static/app.js`
//! and `game/frontend/scene3d.js`:
//! - Setup phase, placement validation, manual vs AI monster control;
//! - Human candidate enumeration (`auto_target=False` area placements, target
//!   splits, cardinal BFS + native 1-step movement paths, aimed Dragon's Breath
//!   exhales) sorted in `FFArena` canonical order with `r{revision}-{i}` IDs;
//! - Per-action timeline records (`id`, `revision`, `kind`, `source_id`,
//!   `effects`, `moves`, `before`, `after`, `descriptor`, `draws`, and
//!   standalone `opportunity: true` records inside movement);
//! - `wire()` compaction (`actions` + `action_defs`, recent `timeline`).
//!
//! Supports both `Trace::web_free(seed)` for live play and
//! `Trace::web_replay_draws(draws)` for lockstep parity tests against recorded
//! `FFArena` oracle sessions.

use std::collections::{BTreeMap, HashMap, VecDeque};
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

use crate::content::{ContentDoc, PoolRef, Template, TemplateRef};
use crate::engine::{Act, Fight};
use crate::map::{Grid, Pos};
use crate::tape::{DrawVal, Ev, Placement};
use crate::trace::Trace;

pub const CURRENT_WEB_REPLAY_VERSION: u8 = 42;
/// Web replay version 41 plays rule 38, which stays live.
pub const PREVIOUS_WEB_REPLAY_VERSION: u8 = 41;
/// Web replay version 40 plays rule 37, which stays live.
pub const TRAINING_WEB_REPLAY_VERSION: u8 = 40;
pub const RETAINED_WEB_REPLAY_VERSIONS: &[u8] =
    &[1, 19, TRAINING_WEB_REPLAY_VERSION, PREVIOUS_WEB_REPLAY_VERSION, CURRENT_WEB_REPLAY_VERSION];

#[inline]
pub const fn is_retained_web_replay_version(version: u8) -> bool {
    matches!(version, 1 | 19 | TRAINING_WEB_REPLAY_VERSION | PREVIOUS_WEB_REPLAY_VERSION | CURRENT_WEB_REPLAY_VERSION)
}

pub fn check_retained_web_replay_version(version: u8) -> Result<u8, String> {
    if is_retained_web_replay_version(version) {
        Ok(version)
    } else if (1..=CURRENT_WEB_REPLAY_VERSION).contains(&version) {
        Err(format!(
            "web replay_version={version} was retired in Consolidation Phase 2 \
             (live versions: {{1, 19, {TRAINING_WEB_REPLAY_VERSION}, {PREVIOUS_WEB_REPLAY_VERSION}, {CURRENT_WEB_REPLAY_VERSION}}}); \
             replay archived sessions with archived reader {}",
            crate::engine::ARCHIVED_READER_TAG
        ))
    } else {
        Err(format!(
            "unsupported web replay version {version} (live versions: {{1, 19, {TRAINING_WEB_REPLAY_VERSION}, {PREVIOUS_WEB_REPLAY_VERSION}, {CURRENT_WEB_REPLAY_VERSION}}})"
        ))
    }
}

pub(crate) fn web_replay_rule_version(replay_version: u8) -> i32 {
    match replay_version {
        1 => 1,
        19 => 17,
        TRAINING_WEB_REPLAY_VERSION => crate::engine::TRAINING_RULE_VERSION,
        PREVIOUS_WEB_REPLAY_VERSION => crate::engine::PREVIOUS_RULE_VERSION,
        CURRENT_WEB_REPLAY_VERSION => crate::engine::CURRENT_RULE_VERSION,
        _ => unreachable!("retired web replay_version={replay_version} must be rejected at entry"),
    }
}

fn min_web_replay_version_for_rule(min_rule: i32) -> u8 {
    if min_rule >= crate::engine::CURRENT_RULE_VERSION {
        CURRENT_WEB_REPLAY_VERSION
    } else if min_rule >= crate::engine::PREVIOUS_RULE_VERSION {
        PREVIOUS_WEB_REPLAY_VERSION
    } else if min_rule >= crate::engine::TRAINING_RULE_VERSION {
        TRAINING_WEB_REPLAY_VERSION
    } else if min_rule >= 17 {
        19
    } else {
        1
    }
}
const MAX_LOG: usize = 180;
const MAX_LOG_V29: usize = 2000;
const MAX_TIMELINE: usize = 64;
const MAX_EFFECTS: usize = 96;
const ACTION_CAP: usize = 24;

fn cell_label(p: Pos) -> String {
    let x = p.0.max(0) as u32;
    let mut col = String::new();
    if x >= 26 {
        col.push(char::from_u32(u32::from(b'A') + (x / 26 - 1)).unwrap_or('A'));
    }
    col.push(char::from_u32(u32::from(b'A') + (x % 26)).unwrap_or('A'));
    format!("{col}{}", p.1 + 1)
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct CustomHeroInput {
    pub unit_id: String,
    pub model_key: String,
    pub description: String,
    pub class_id: String,
    #[serde(default)]
    pub subclass_id: Option<String>,
    pub species_label: String,
    pub background_label: String,
    #[serde(default)]
    pub expertise: Vec<String>,
    #[serde(default)]
    pub bonus_proficiencies: Vec<String>,
    #[serde(default)]
    pub owned_equipment: Vec<String>,
    #[serde(default)]
    pub coins_label: String,
    #[serde(default)]
    pub notes: Vec<String>,
    #[serde(default)]
    pub inert_spell_reasons: BTreeMap<String, String>,
    pub doc: Value,
}

#[derive(Clone, Debug)]
pub(crate) struct CustomHeroMeta {
    pub model_key: String,
    pub description: String,
    pub class_id: String,
    pub subclass_id: Option<String>,
    pub species_label: String,
    pub background_label: String,
    pub expertise: Vec<String>,
    pub bonus_proficiencies: Vec<String>,
    pub owned_equipment: Vec<String>,
    pub coins_label: String,
    pub notes: Vec<String>,
    pub inert_spell_reasons: BTreeMap<String, String>,
    pub doc: Arc<ContentDoc>,
}

const ALLOWED_CUSTOM_MODELS: &[&str] = &["guy", "mara", "elion", "curogana", "ilyra", "chruna", "vesper", "naniya", "iak", "sera", "kahiko", "cassian", "rowan"];

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct LevelInput {
    pub encounter_id: String,
    pub preset_id: String,
    pub theme: String,
    pub map_name: String,
    pub rows: Vec<String>,
    pub scene: Value,
    pub level_view: Value,
    pub heroes: Vec<String>,
    /// `(unit_id, content_id, display_name)`
    pub monsters: Vec<(String, String, String)>,
    pub suggested_placements: Vec<Placement>,
    #[serde(default)]
    pub custom_heroes: Vec<CustomHeroInput>,
}

#[derive(Clone, Debug)]
struct RosterUnit {
    id: String,
    content: String,
    team: &'static str, // "heroes" | "monsters"
    name: String,
    t: TemplateRef,
    custom: Option<CustomHeroMeta>,
}

#[derive(Clone, Debug)]
struct HumanCandidate {
    act: Act,
    /// When `act == Act::DragonsBreathExhale`, the player's chosen cone aim.
    exhale_aim: Option<Pos>,
}

#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]
struct FFArenaKey {
    action_type: String,
    spell_or_weapon: String,
    target_ids: Vec<String>,
    destination: String,
    point: String,
    at_level: String,
    metamagic: String,
    mode: String,
    thrown: String,
    path: String,
}

use crate::engine::InterruptedMove;

/// Rule 33 / Web Replay v36 pre-action snapshot so mid-action reaction windows
/// (OA, Shield, Uncanny Dodge, Cutting Words, DefenderSaveChoice, Ready, and any
/// nested chain) replay cleanly with identical deterministic RNG draws and zero
/// double-rolls or double-spends.
struct WebArenaCheckpoint {
    fight_before: Box<Fight>,
    interrupted_move: Option<InterruptedMove>,
    finished: bool,
    winner: Option<String>,
    pending_draws: Vec<Value>,
    recorded_draws: Vec<Value>,
    pending_effects: Vec<Value>,
    effects: VecDeque<Value>,
    effect_counter: i64,
    timeline: VecDeque<Value>,
    action_counter: i64,
    log: VecDeque<Value>,
    log_counter: i64,
    hidden_turn_log: Option<(usize, i32, i64)>,
    src: usize,
    cand: HumanCandidate,
    from_human_perform: bool,
    was_interrupt: bool,
    resolved_steps: Vec<crate::reactions::ReplayStep>,
    deferred_pref_edits: Vec<(usize, crate::reactions::ReactionPref)>,
}

pub struct WebArena {
    level: LevelInput,
    replay_version: u8,
    pool: PoolRef,
    grid: Arc<Grid>,
    roster: Vec<RosterUnit>,
    roster_by_id: HashMap<String, usize>,
    placements: Vec<Placement>,
    monster_control: String, // "ai" | "manual"
    monster_ai: String,      // "native" | "tactical" | "tactical_preview"
    in_setup: bool,
    pub finished: bool,
    pub winner: Option<String>,
    pub revision: i64,
    pub csrf_token: String,
    pub encounter_id: String,
    trace_init: Trace,
    fight: Option<Fight>,
    interrupted_move: Option<InterruptedMove>,
    /// Map from `fight.units` index -> `roster` index, plus reverse.
    fight_to_roster: Vec<usize>,
    roster_to_fight: Vec<Option<usize>>,
    initiative_rolls: HashMap<String, i32>,
    initiative_draws: Vec<Value>,
    pending_draws: Vec<Value>,
    /// Unredacted server-side copy of every draw emitted by `Fight` in exact
    /// replay order (including hidden-monster and blind-miss draws omitted from
    /// the client wire). Never sent over HTTP; used for exact session replay.
    recorded_draws: Vec<Value>,
    pending_effects: Vec<Value>,
    effects: VecDeque<Value>,
    effect_counter: i64,
    timeline: VecDeque<Value>,
    action_counter: i64,
    log: VecDeque<Value>,
    log_counter: i64,
    /// Web v27+: `(actor, round, log id before the turn)` for an AI turn that began
    /// with the actor concealed from heroes (see `anonymize_rehidden_turn`).
    hidden_turn_log: Option<(usize, i32, i64)>,
    cache_revision: Option<i64>,
    candidates: HashMap<String, HumanCandidate>,
    action_views: Vec<Value>,
    areas: BTreeMap<String, Vec<[i32; 2]>>,
    /// Rule 33 / Web Replay v36: pre-action checkpoint while a `PendingDecision` is open.
    pending_checkpoint: Option<Box<WebArenaCheckpoint>>,
    /// Rule 33 / Web Replay v36: resolved reaction choices (accept + decline) in order.
    recorded_reactions: Vec<crate::reactions::ReactionReply>,
    /// Rule 33 / Web Replay v36: deterministic input log for save/reload & replay.
    recorded_inputs: Vec<crate::reactions::WebInputRecord>,
    /// Initial seed (if free-RNG mode) for deterministic session replay export.
    initial_seed: Option<u64>,
}

fn py_point_str(p: Option<Pos>) -> String {
    match p {
        Some((x, y)) => format!("[{x}, {y}]"),
        None => "None".to_string(),
    }
}

fn py_dest_str(p: Option<Pos>) -> String {
    match p {
        Some((x, y)) => format!("[{x}, {y}]"),
        None => "[None, None]".to_string(),
    }
}

fn py_path_str(path: Option<&[Pos]>) -> String {
    match path {
        None => "None".to_string(),
        Some(cells) => {
            let parts: Vec<String> = cells.iter().map(|(x, y)| format!("[{x}, {y}]")).collect();
            format!("[{}]", parts.join(", "))
        }
    }
}

fn py_bool_opt_str(b: Option<bool>) -> String {
    match b {
        None => "None".to_string(),
        Some(true) => "True".to_string(),
        Some(false) => "False".to_string(),
    }
}

fn ev_to_draw_json(ev: &Ev) -> Option<Value> {
    match ev {
        Ev::Draw { who, tag, sides, mode, v, .. } => {
            let val = match v {
                DrawVal::One(x) => json!(*x),
                DrawVal::Two([a, b]) => json!([*a, *b]),
            };
            Some(json!({
                "who": who,
                "tag": tag,
                "sides": *sides,
                "mode": mode,
                "v": val,
            }))
        }
        _ => None,
    }
}

pub fn parse_draw_json(v: &Value) -> Result<Ev, String> {
    let who = v.get("who").and_then(Value::as_str).unwrap_or("").to_string();
    let tag = v.get("tag").and_then(Value::as_str).ok_or("draw missing tag")?.to_string();
    let sides = v.get("sides").and_then(Value::as_i64).ok_or("draw missing sides")? as i32;
    let mode = v.get("mode").and_then(Value::as_str).ok_or("draw missing mode")?.to_string();
    let raw_v = v.get("v").ok_or("draw missing v")?;
    let dv = if let Some(n) = raw_v.as_i64() {
        DrawVal::One(n as i32)
    } else if let Some(arr) = raw_v.as_array() {
        if arr.len() != 2 {
            return Err("draw array v must have 2 elements".to_string());
        }
        let a = arr[0].as_i64().ok_or("draw v[0] int")? as i32;
        let b = arr[1].as_i64().ok_or("draw v[1] int")? as i32;
        DrawVal::Two([a, b])
    } else {
        return Err("invalid draw v".to_string());
    };
    Ok(Ev::Draw { who, tag, sides, mode, v: dv, expr: None })
}


mod arena;
mod candidates;
mod log;
mod wire;
#[cfg(test)]
mod paladin_monk_tests;
#[cfg(test)]
mod warlock_ranger_tests;
#[cfg(test)]
mod tests;

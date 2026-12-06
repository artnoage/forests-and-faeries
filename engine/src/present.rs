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

use std::collections::{BTreeMap, HashMap, HashSet, VecDeque};
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::{json, Map, Value};

use crate::content::{ContentDoc, ContentPool, PoolRef, SpellId, Template, TemplateRef};
use crate::effects::{EffKey, MarkSlot, ObjKind};
use crate::engine::{Act, Fight, St};
use crate::map::{Grid, Pos};
use crate::present_text;
use crate::spells::Cast;
use crate::tape::{DrawVal, Ev, Placement};
use crate::trace::Trace;
use crate::web_events::{DeathSave, SaveOutcome, WebEv};

pub const CURRENT_WEB_REPLAY_VERSION: u8 = 40;

pub(crate) fn web_replay_rule_version(replay_version: u8) -> i32 {
    match replay_version {
        1..=3 => i32::from(replay_version),
        4 => 3,
        5..=18 => i32::from(replay_version - 1),
        19 => 17,
        20 => 18,
        21 => 19,
        22 => 20,
        23 => 21,
        24 => 22,
        25 => 23,
        26 => 24,
        27 => 25,
        28 => 26,
        29 => 27,
        30 => 28,
        31 | 32 => 29,
        33 => 30,
        34 => 31,
        35 => 32,
        37 => 34,
        38 => 35,
        39 => 36,
        40 => 37,
        _ => 33,
    }
}

fn min_web_replay_version_for_rule(min_rule: i32) -> u8 {
    match min_rule {
        37 => 40,
        36 => 39,
        35 => 38,
        34 => 37,
        33 => 36,
        32 => 35,
        31 => 34,
        30 => 33,
        29 => 31,
        28 => 30,
        27 => 29,
        24 => 26,
        23 => 25,
        20 => 22,
        _ => 1,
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

const ALLOWED_CUSTOM_MODELS: &[&str] = &["guy", "mara", "elion", "curogana", "ilyra", "chruna", "vesper", "naniya", "iak", "sera", "kahiko", "cassian"];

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

#[derive(Clone)]
struct InterruptedMove {
    champion: usize,
    mover: usize,
    requested: Vec<Pos>,
    moves: Vec<Pos>,
    opportunities: Vec<(usize, usize)>,
}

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

impl WebArena {
    pub fn new(
        level: LevelInput,
        seed: u64,
        revision: i64,
        csrf_token: String,
        encounter_token: String,
    ) -> Result<Self, String> {
        let mut a = Self::with_trace(level, Trace::web_free(seed), revision, csrf_token, encounter_token, CURRENT_WEB_REPLAY_VERSION)?;
        a.initial_seed = Some(seed);
        Ok(a)
    }

    pub fn with_replay_draws(
        level: LevelInput,
        draws: Vec<Ev>,
        revision: i64,
        csrf_token: String,
        encounter_token: String,
    ) -> Result<Self, String> {
        Self::with_versioned_replay_draws(level, draws, revision, csrf_token, encounter_token, 1)
    }

    pub fn with_versioned_replay_draws(
        level: LevelInput,
        draws: Vec<Ev>,
        revision: i64,
        csrf_token: String,
        encounter_token: String,
        version: u8,
    ) -> Result<Self, String> {
        if !(1..=CURRENT_WEB_REPLAY_VERSION).contains(&version) {
            return Err(format!("unsupported web replay version {version}"));
        }
        Self::with_trace(level, Trace::web_replay_draws(draws), revision, csrf_token, encounter_token, version)
    }

    pub(crate) fn with_trace(
        mut level: LevelInput,
        trace: Trace,
        revision: i64,
        csrf_token: String,
        encounter_token: String,
        replay_version: u8,
    ) -> Result<Self, String> {
        if replay_version == 1 {
            if let Some(view) = level.level_view.as_object_mut() {
                view.remove("hero_level");
                if let Some(party) = view.get_mut("party").and_then(Value::as_array_mut) {
                    for hero in party.iter_mut().filter_map(Value::as_object_mut) {
                        hero.remove("base_id");
                        hero.remove("level");
                    }
                }
            }
        }
        let mut custom_map: HashMap<String, CustomHeroMeta> = HashMap::new();
        let pool: PoolRef = if level.custom_heroes.is_empty() {
            PoolRef::from_static(ContentPool::global())
        } else {
            if level.custom_heroes.len() > 6 {
                return Err("at most 6 custom heroes per encounter".to_string());
            }
            let mut extras: Vec<(ContentDoc, Template)> = Vec::with_capacity(level.custom_heroes.len());
            for ch in &level.custom_heroes {
                if !ALLOWED_CUSTOM_MODELS.contains(&ch.model_key.as_str()) {
                    return Err(format!("custom hero {}: unsupported model_key {:?}", ch.unit_id, ch.model_key));
                }
                if custom_map.contains_key(&ch.unit_id) {
                    return Err(format!("duplicate custom hero unit_id {:?}", ch.unit_id));
                }
                let doc: ContentDoc = serde_json::from_value(ch.doc.clone())
                    .map_err(|e| format!("custom hero {}: invalid content doc: {e}", ch.unit_id))?;
                if doc.id != ch.unit_id {
                    return Err(format!("custom hero unit_id {:?} differs from doc.id {:?}", ch.unit_id, doc.id));
                }
                let tmpl = Template::from_custom_doc(&doc)?;
                let doc_arc = Arc::new(doc.clone());
                custom_map.insert(
                    ch.unit_id.clone(),
                    CustomHeroMeta {
                        model_key: ch.model_key.clone(),
                        description: ch.description.clone(),
                        class_id: ch.class_id.clone(),
                        subclass_id: ch.subclass_id.clone(),
                        species_label: ch.species_label.clone(),
                        background_label: ch.background_label.clone(),
                        expertise: ch.expertise.clone(),
                        bonus_proficiencies: ch.bonus_proficiencies.clone(),
                        owned_equipment: ch.owned_equipment.clone(),
                        coins_label: ch.coins_label.clone(),
                        notes: ch.notes.clone(),
                        inert_spell_reasons: ch.inert_spell_reasons.clone(),
                        doc: doc_arc,
                    },
                );
                extras.push((doc, tmpl));
            }
            ContentPool::global().with_extra_templates(extras)?
        };
        let grid = Arc::new(Grid::from_rows(&level.rows)?);
        let mut roster = Vec::new();
        let mut roster_by_id = HashMap::new();

        for hero in &level.heroes {
            let tid = pool.unit_tid(hero).ok_or_else(|| format!("unknown hero {hero}"))?;
            let t = pool.template_ref(tid);
            let idx = roster.len();
            roster_by_id.insert(hero.clone(), idx);
            let custom = custom_map.remove(hero);
            roster.push(RosterUnit {
                id: hero.clone(),
                content: t.id.to_string(),
                team: "heroes",
                name: t.name.to_string(),
                t,
                custom,
            });
        }
        for (uid, content, display_name) in &level.monsters {
            let tid = pool.unit_tid(uid).ok_or_else(|| format!("unknown monster {uid}"))?;
            let t = pool.template_ref(tid);
            let idx = roster.len();
            roster_by_id.insert(uid.clone(), idx);
            roster.push(RosterUnit {
                id: uid.clone(),
                content: content.clone(),
                team: "monsters",
                name: display_name.clone(),
                t,
                custom: None,
            });
        }
        let min_check_version = web_replay_rule_version(replay_version);
        for ru in &roster {
            let min = Fight::min_rule_version_for_template(&ru.t);
            if min_check_version < min {
                let min_rv = min_web_replay_version_for_rule(min);
                return Err(format!(
                    "{} ({}) requires web replay_version >= {min_rv} (rule_version >= {min}), got replay_version {replay_version} (rule_version {min_check_version})",
                    ru.id, ru.t.id
                ));
            }
        }

        let placements = level.suggested_placements.clone();
        let mut arena = WebArena {
            level,
            replay_version,
            pool,
            grid,
            roster,
            roster_by_id,
            placements,
            monster_control: "ai".to_string(),
            in_setup: true,
            finished: false,
            winner: None,
            revision,
            csrf_token,
            encounter_id: encounter_token,
            trace_init: trace,
            fight: None,
            interrupted_move: None,
            fight_to_roster: Vec::new(),
            roster_to_fight: Vec::new(),
            initiative_rolls: HashMap::new(),
            initiative_draws: Vec::new(),
            pending_draws: Vec::new(),
            recorded_draws: Vec::new(),
            pending_effects: Vec::new(),
            effects: VecDeque::new(),
            effect_counter: 0,
            timeline: VecDeque::new(),
            action_counter: 0,
            log: VecDeque::new(),
            log_counter: 0,
            hidden_turn_log: None,
            cache_revision: None,
            candidates: HashMap::new(),
            action_views: Vec::new(),
            areas: BTreeMap::new(),
            pending_checkpoint: None,
            recorded_reactions: Vec::new(),
            recorded_inputs: Vec::new(),
            initial_seed: None,
        };
        arena.validate_placements_struct(&arena.placements.clone(), "ai")?;
        arena.push_log("Place figures, then Start combat. Each square is 5 feet.", "info", 0);
        Ok(arena)
    }

    pub fn remaining_replay_draws(&self) -> usize {
        match &self.fight {
            Some(f) => f.trace.remaining(),
            None => self.trace_init.remaining(),
        }
    }

    /// Return the full unredacted server-side draw sequence for replay/recording
    /// (flushing any trailing captured draws first). Never exposed on the wire.
    pub fn recorded_draws(&mut self) -> Vec<Value> {
        let trailing = self.take_raw_draws();
        self.pending_draws.extend(trailing);
        self.recorded_draws.clone()
    }

    fn current_round(&self) -> i32 {
        self.fight.as_ref().map_or(0, |f| f.round)
    }

    /// True when `text` mentions any unit currently concealed from heroes (by
    /// display name or id) in v19+ AI games. Every `push_log` call routes
    /// through this single gate so no present or future log line (auras, area
    /// saves, conditions ending, deaths from ongoing damage, reactions) can
    /// leak a concealed unit's name or id onto the wire.
    fn mentions_concealed_unit(&self, text: &str) -> bool {
        if self.replay_version < 19 || self.in_setup || self.finished || self.monster_control == "manual" {
            return false;
        }
        let Some(f) = &self.fight else { return false };
        let mut hidden_needles: Vec<&str> = Vec::new();
        let mut visible_needles: Vec<&str> = Vec::new();
        for u in 0..f.units.len() {
            let name = self.unit_display_name(u);
            let id = f.units[u].id.as_str();
            if self.concealed_from_heroes(u) {
                if !name.is_empty() { hidden_needles.push(name); }
                if !id.is_empty() { hidden_needles.push(id); }
            } else {
                if !name.is_empty() { visible_needles.push(name); }
                if !id.is_empty() { visible_needles.push(id); }
            }
        }
        if hidden_needles.is_empty() {
            return false;
        }
        hidden_needles.iter().any(|&needle| text_mentions_unit_token(text, needle, &visible_needles))
    }

    fn push_log_raw(&mut self, text: &str, tone: &str, round: i32) {
        self.log_counter += 1;
        let cap = if self.replay_version >= 29 { MAX_LOG_V29 } else { MAX_LOG };
        while self.log.len() >= cap {
            self.log.pop_front();
        }
        self.log.push_back(json!({
            "id": self.log_counter,
            "round": round,
            "text": text,
            "tone": tone,
        }));
    }

    /// Web v27+ (Leak C across a whole turn): a creature that began its turn hidden may
    /// show itself mid-turn (an attack ends Hidden, a move brings it into view) and hide
    /// again before the turn ends. The lines written while it was in view named it, so
    /// once it is concealed again at the end of that turn they read "something unseen",
    /// as for every other hidden creature: the log never tells a player who is hiding.
    fn anonymize_rehidden_turn(&mut self, actor: usize) {
        let Some((who, _, from_id)) = self.hidden_turn_log.take() else { return };
        if who != actor || self.finished || !self.concealed_from_heroes(actor) {
            return;
        }
        let f = self.fight.as_ref().unwrap();
        let needles = [self.unit_display_name(actor).to_string(), f.units[actor].id.clone()];
        let visible: Vec<String> = (0..f.units.len())
            .filter(|&u| !self.concealed_from_heroes(u))
            .flat_map(|u| [self.unit_display_name(u).to_string(), f.units[u].id.clone()])
            .collect();
        let visible: Vec<&str> = visible.iter().map(String::as_str).collect();
        for entry in self.log.iter_mut() {
            if entry["id"].as_i64().is_some_and(|id| id > from_id) {
                if let Some(text) = entry["text"].as_str() {
                    let mut out = text.to_string();
                    for needle in &needles {
                        out = replace_unit_token(&out, needle, &visible);
                    }
                    if out != text {
                        entry["text"] = json!(out);
                    }
                }
            }
        }
    }

    fn push_log(&mut self, text: &str, tone: &str, round: i32) {
        if self.mentions_concealed_unit(text) {
            return;
        }
        self.push_log_raw(text, tone, round);
    }

    fn push_effect_raw(&mut self, mut eff: Map<String, Value>) -> Value {
        self.effect_counter += 1;
        eff.insert("id".to_string(), json!(self.effect_counter));
        let val = Value::Object(eff);
        if self.effects.len() >= MAX_EFFECTS {
            self.effects.pop_front();
        }
        self.effects.push_back(val.clone());
        val
    }

    /// Single gate for visual effects/cues: suppresses any effect whose
    /// `source_id` or `target_id` is currently concealed from heroes in v19+.
    fn push_effect(&mut self, eff: Map<String, Value>) -> Option<Value> {
        if self.replay_version >= 19 && !self.in_setup && !self.finished && self.monster_control != "manual" {
            let hidden_ids = self.hidden_unit_ids();
            if !hidden_ids.is_empty() {
                let src_hidden = eff.get("source_id").and_then(Value::as_str).is_some_and(|s| hidden_ids.contains(s));
                let tgt_hidden = eff.get("target_id").and_then(Value::as_str).is_some_and(|s| hidden_ids.contains(s));
                if src_hidden || tgt_hidden {
                    return None;
                }
            }
        }
        Some(self.push_effect_raw(eff))
    }

    fn push_wild_shape_effect(&mut self, u: usize, pos: Pos, form: Option<(&str, i32)>) {
        let uid = &self.fight.as_ref().unwrap().units[u].id;
        let kind = if form.is_some() { "wild_shape" } else { "wild_shape_revert" };
        let mut effect = json!({"kind": kind, "source_id": uid, "unit": uid, "x": pos.0, "y": pos.1});
        if let Some((form, temp_hp)) = form {
            effect["form"] = json!(form);
            effect["temp_hp"] = json!(temp_hp);
        }
        if self.replay_version >= 32 {
            let position = json!({"x": pos.0, "y": pos.1});
            effect["style"] = json!("wild_shape");
            effect["type"] = json!("attack");
            effect["outcome"] = json!("hit");
            effect["amount"] = json!(0);
            effect["text"] = json!(form.map_or_else(|| "REVERT WILD SHAPE".to_owned(), |(name, _)| name.replace('_', " ").to_uppercase()));
            effect["source"] = position.clone();
            effect["target"] = position;
            effect["target_id"] = json!(uid);
        }
        self.push_effect(effect.as_object().unwrap().clone());
    }

    fn validate_placements_json(&self, placements: &Value, monster_control: &Value) -> Result<(Vec<Placement>, String), String> {
        let mc = monster_control
            .as_str()
            .filter(|&s| s == "ai" || s == "manual")
            .ok_or_else(|| "monster_control must be ai or manual.".to_string())?
            .to_string();
        let arr = placements
            .as_array()
            .ok_or_else(|| format!("placements must be a list of at most {} figures.", self.roster.len()))?;
        if arr.len() > self.roster.len() {
            return Err(format!("placements must be a list of at most {} figures.", self.roster.len()));
        }
        let mut parsed = Vec::with_capacity(arr.len());
        let mut seen_ids = HashSet::new();
        let mut seen_cells = HashSet::new();
        for item in arr {
            let obj = item.as_object().ok_or_else(|| "Each placement requires only id, x and y.".to_string())?;
            if obj.len() != 3 || !obj.contains_key("id") || !obj.contains_key("x") || !obj.contains_key("y") {
                return Err("Each placement requires only id, x and y.".to_string());
            }
            // Check figure ID and duplicates BEFORE coordinates (`webgame/arena.py:222-231`).
            let uid = obj["id"]
                .as_str()
                .filter(|&id| self.roster_by_id.contains_key(id))
                .ok_or_else(|| "Unknown or duplicate figure.".to_string())?;
            if !seen_ids.insert(uid.to_string()) {
                return Err("Unknown or duplicate figure.".to_string());
            }
            let xv = &obj["x"];
            let yv = &obj["y"];
            if xv.is_boolean() || yv.is_boolean() {
                return Err("Placement coordinates must be in-bounds integers.".to_string());
            }
            let x = xv
                .as_i64()
                .and_then(|v| i32::try_from(v).ok())
                .ok_or_else(|| "Placement coordinates must be in-bounds integers.".to_string())?;
            let y = yv
                .as_i64()
                .and_then(|v| i32::try_from(v).ok())
                .ok_or_else(|| "Placement coordinates must be in-bounds integers.".to_string())?;
            if !self.grid.in_bounds(x, y) {
                return Err("Placement coordinates must be in-bounds integers.".to_string());
            }
            let sz = i32::from(self.roster[self.roster_by_id[uid]].t.token_size);
            for ox in 0..sz {
                for oy in 0..sz {
                    let (cx, cy) = (x + ox, y + oy);
                    if !self.grid.in_bounds(cx, cy) {
                        return Err("Placement coordinates must be in-bounds integers.".to_string());
                    }
                    if self.grid.is_wall(cx, cy) || !seen_cells.insert((cx, cy)) {
                        return Err("Figures must occupy distinct native walkable cells.".to_string());
                    }
                }
            }
            parsed.push(Placement { id: uid.to_string(), x, y });
        }
        Ok((parsed, mc))
    }

    fn validate_placements_struct(&self, placements: &[Placement], monster_control: &str) -> Result<(), String> {
        if monster_control != "ai" && monster_control != "manual" {
            return Err("monster_control must be ai or manual.".to_string());
        }
        if placements.len() > self.roster.len() {
            return Err(format!("placements must be a list of at most {} figures.", self.roster.len()));
        }
        let mut seen_ids = HashSet::new();
        let mut seen_cells = HashSet::new();
        for p in placements {
            if !self.roster_by_id.contains_key(&p.id) || !seen_ids.insert(p.id.clone()) {
                return Err("Unknown or duplicate figure.".to_string());
            }
            if !self.grid.in_bounds(p.x, p.y) {
                return Err("Placement coordinates must be in-bounds integers.".to_string());
            }
            let sz = i32::from(self.roster[self.roster_by_id[&p.id]].t.token_size);
            for ox in 0..sz {
                for oy in 0..sz {
                    let (cx, cy) = (p.x + ox, p.y + oy);
                    if !self.grid.in_bounds(cx, cy) {
                        return Err("Placement coordinates must be in-bounds integers.".to_string());
                    }
                    if self.grid.is_wall(cx, cy) || !seen_cells.insert((cx, cy)) {
                        return Err("Figures must occupy distinct native walkable cells.".to_string());
                    }
                }
            }
        }
        Ok(())
    }

    fn can_start(&self) -> bool {
        let mut has_hero = false;
        let mut has_monster = false;
        for p in &self.placements {
            if let Some(&ri) = self.roster_by_id.get(&p.id) {
                if self.roster[ri].team == "heroes" {
                    has_hero = true;
                } else {
                    has_monster = true;
                }
            }
        }
        has_hero && has_monster
    }

    fn human_controlled_fight(&self, u: usize) -> bool {
        let f = self.fight.as_ref().unwrap();
        if let Some(steed) = f.units[u].steed {
            if f.units[steed.owner].incapacitated() {
                return false;
            }
        }
        f.units[u].team == 0 || self.monster_control == "manual"
    }

    fn concealed_from_heroes(&self, u: usize) -> bool {
        if self.replay_version < 6 || self.finished || self.monster_control == "manual" { return false; }
        let f = self.fight.as_ref().unwrap();
        // A dead creature is no longer hidden: its death is announced and its body is shown.
        if self.replay_version >= 19 && f.units[u].dead() {
            return false;
        }
        f.units[u].team != 0 && f.units[u].hidden() && !(0..f.units.len()).any(|hero|
            f.units[hero].team == 0 && f.units[hero].conscious() && f.can_see(hero, u))
    }

    /// SRD 5.2.1 ("Invisible" & "Unseen Attackers and Targets"): an invisible
    /// creature that has not taken the Hide action cannot be seen (without
    /// Blindsight/Truesight/See Invisibility), yet its location is still known.
    /// From replay_version >= 20, display is per active hero: solid if outlined
    /// by Faerie Fire / Starry Wisp or seen by the currently acting hero (e.g.
    /// Curogana with See Invisibility), shimmering on other heroes' turns.
    fn invisible_unseen_by_heroes(&self, u: usize) -> bool {
        if self.replay_version < 19 || self.finished || self.monster_control == "manual" {
            return false;
        }
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[u];
        if !(unit.team != 0 && unit.conscious() && unit.invisible() && !self.concealed_from_heroes(u)) {
            return false;
        }
        if self.replay_version >= 20 {
            if f.has_effect(u, EffKey::FaerieFire) || f.has_effect(u, EffKey::StarryWisp) {
                return false;
            }
            if !f.order.is_empty() {
                let active = self.acting_unit(f);
                if f.units[active].team == 0 && f.units[active].conscious() {
                    return !f.can_see(active, u);
                }
            }
            return !(0..f.units.len()).any(|hero| {
                f.units[hero].team == 0
                    && f.units[hero].conscious()
                    && !f.has_effect(hero, EffKey::SeeInvisibility)
                    && f.can_see(hero, u)
            });
        }
        !(0..f.units.len()).any(|hero| {
            f.units[hero].team == 0 && f.units[hero].conscious() && f.can_see(hero, u)
        })
    }

    fn acting_unit(&self, fight: &Fight) -> usize {
        self.interrupted_move.as_ref().map_or_else(|| fight.current(), |m| m.champion)
    }

    fn resume_interrupted_move(&mut self) {
        if let Some(m) = self.interrupted_move.take() {
            self.fight.as_mut().unwrap().units[m.champion].champion_movement = 0;
            self.continue_move(m.mover, &m.requested, m.moves, m.opportunities);
            self.finish_if_needed();
        }
    }

    fn can_act(&self) -> bool {
        if self.in_setup || self.finished {
            return false;
        }
        let Some(f) = &self.fight else { return false };
        if f.order.is_empty() {
            return false;
        }
        self.human_controlled_fight(self.acting_unit(f))
    }

    fn phase(&self) -> &'static str {
        if self.in_setup {
            return "setup";
        }
        if self.finished {
            return "finished";
        }
        let f = self.fight.as_ref().unwrap();
        if f.units[self.acting_unit(f)].team == 0 {
            "hero"
        } else {
            "enemy"
        }
    }

    // ------------------------------------------------------------------
    // Public API mutations (`configure`, `start`, `perform`, `end_turn`, `advance`)
    // ------------------------------------------------------------------

    pub fn configure(&mut self, placements: &Value, monster_control: &Value) -> Result<Value, String> {
        if !self.in_setup {
            return Err("Placement is only available during setup.".to_string());
        }
        let (parsed, mc) = self.validate_placements_json(placements, monster_control)?;
        self.placements = parsed;
        self.monster_control = mc;
        self.revision += 1;
        Ok(self.state())
    }

    pub fn start(&mut self) -> Result<Value, String> {
        if !self.in_setup {
            return Err("Combat has already started.".to_string());
        }
        self.validate_placements_struct(&self.placements.clone(), &self.monster_control)?;
        if !self.can_start() {
            return Err("Place at least one hero and one monster before Start.".to_string());
        }

        let by_id: HashMap<&str, &Placement> = self.placements.iter().map(|p| (p.id.as_str(), p)).collect();
        let mut unit_ids = Vec::new();
        let mut ordered_placements = Vec::new();
        let mut fight_to_roster = Vec::new();
        let mut roster_to_fight = vec![None; self.roster.len()];

        for (ri, ru) in self.roster.iter().enumerate() {
            if let Some(&p) = by_id.get(ru.id.as_str()) {
                let fi = unit_ids.len();
                unit_ids.push(ru.id.clone());
                ordered_placements.push(p.clone());
                fight_to_roster.push(ri);
                roster_to_fight[ri] = Some(fi);
            }
        }

        let mut fight = Fight::on_map_pool(
            self.pool.clone(),
            Arc::clone(&self.grid),
            &unit_ids,
            &ordered_placements,
            crate::engine::MAX_ROUNDS,
            self.trace_init.clone(),
        )?;
        fight.set_rule_version(web_replay_rule_version(self.replay_version));
        fight.web_events = Some(Vec::new());
        fight.web_replay_version = self.replay_version;
        for (fi, &ri) in fight_to_roster.iter().enumerate() {
            fight.units[fi].display_name = self.roster[ri].name.clone();
        }
        if self.replay_version >= 36 {
            fight.web_human_reactions = true;
            fight.web_manual_monsters = self.monster_control == "manual";
            for u in &mut fight.units {
                if u.team == 0 || fight.web_manual_monsters {
                    u.reaction_pref = crate::reactions::ReactionPref::Ask;
                }
            }
        }
        self.in_setup = false;
        self.fight_to_roster = fight_to_roster;
        self.roster_to_fight = roster_to_fight;

        self.fight = Some(fight);

        // Shared `Fight::roll_initiative()` (`F4.6`), logging between `Battle.start()` and `_open_turn()`.
        self.fight.as_mut().unwrap().roll_initiative();
        let init_events = self.fight.as_mut().unwrap().take_web_events();
        self.process_non_action_events(init_events);
        self.push_log("Combat begins — native initiative rolled.", "info", 0);

        self.open_turn_loop();

        let all_draws = self.take_raw_draws();
        let mut init_draws = Vec::new();
        let mut leftover = Vec::new();
        for d in all_draws {
            let is_init = d.get("tag").and_then(Value::as_str).map_or(false, |t| t.contains("initiative"));
            if is_init {
                init_draws.push(d);
            } else {
                leftover.push(d);
            }
        }
        self.initiative_draws = init_draws;
        self.pending_draws.extend(leftover);

        self.revision += 1;
        Ok(self.state())
    }

    /// Parse and strictly validate a custom Land's Aid selection (`la:<x>,<y>:<dmg_idx_csv>:<heal_idx_or_empty>`).
    /// Allows the human player to pick ANY sphere center within 60 ft with LOS, ANY subset of
    /// living creatures in the 10-ft Sphere to damage, and ANY single living creature (or none)
    /// in the Sphere to heal — both out of Wild Shape and while Wild Shaped (SRD 5.2.1 pp. 43, 46).
    fn parse_lands_aid_custom_action(&self, action_id: &str) -> Option<HumanCandidate> {
        let rest = action_id.strip_prefix("la:")?;
        let f = self.fight.as_ref()?;
        if f.rule_version() < 29 {
            return None;
        }
        let actor = self.acting_unit(f);
        let unit = &f.units[actor];
        let ws_left = f.druid_state(actor).map_or(0, |s| s.wild_shape_uses_left);
        if !unit.t.lands_aid || ws_left <= 0 || unit.action <= 0 {
            return None;
        }
        let mut parts = rest.split(':');
        let coords = parts.next()?;
        let dmg_part = parts.next()?;
        let heal_part = parts.next()?;
        if parts.next().is_some() {
            return None;
        }
        let mut xy = coords.split(',');
        let cx: i32 = xy.next()?.parse().ok()?;
        let cy: i32 = xy.next()?.parse().ok()?;
        if xy.next().is_some() {
            return None;
        }
        if cx < 0 || cy < 0 || cx >= f.grid.w || cy >= f.grid.h {
            return None;
        }
        let center = (cx, cy);
        let origin = unit.pos;
        if (cx - origin.0).abs().max((cy - origin.1).abs()) > 12 || !f.clear_effect(origin, center) {
            return None;
        }
        let in_sphere = |idx: usize| -> bool {
            idx < f.units.len()
                && !f.units[idx].dead()
                && (f.units[idx].pos.0 - cx).abs().max((f.units[idx].pos.1 - cy).abs()) <= 2
        };
        let mut damage_targets: Vec<usize> = Vec::new();
        if !dmg_part.is_empty() {
            for tok in dmg_part.split(',') {
                let idx: usize = tok.parse().ok()?;
                if !in_sphere(idx) {
                    return None;
                }
                if !damage_targets.contains(&idx) {
                    damage_targets.push(idx);
                }
            }
        }
        damage_targets.sort_by(|&a, &b| f.units[a].id.cmp(&f.units[b].id));
        let heal_target = if heal_part.is_empty() {
            None
        } else {
            let idx: usize = heal_part.parse().ok()?;
            if !in_sphere(idx) {
                return None;
            }
            Some(idx)
        };
        Some(HumanCandidate {
            act: Act::LandsAid { center, damage_targets, heal_target },
            exhale_aim: None,
        })
    }

    /// Rule 32 / Web Replay v35: parse ordered Scorching Ray allocation `sr:<base_id>:<u0>,<u1>,...`
    /// so player tap order (e.g. A,B,A vs A,A,B) is preserved through legal action ID, execution, and tape.
    fn parse_scorching_ray_ordered_action(&self, action_id: &str) -> Option<HumanCandidate> {
        if self.replay_version < 35 {
            return None;
        }
        let rest = action_id.strip_prefix("sr:")?;
        let (base_id, seq) = rest.split_once(':')?;
        let base = self.candidates.get(base_id)?;
        let Act::Spell(ref base_cast) = base.act else { return None };
        if base_cast.spell != SpellId::ScorchingRay {
            return None;
        }
        let f = self.fight.as_ref()?;
        let actor = self.acting_unit(f);
        let expected_len = crate::spells::ScorchingRays::count(base_cast.at_level) as usize;
        let legal_pool = f.acquire_targets(actor, 120, crate::spells::TargetTypes::Enemies);
        let mut ordered = Vec::with_capacity(expected_len);
        for tok in seq.split(',') {
            let idx: usize = tok.parse().ok()?;
            if !legal_pool.contains(&idx) {
                return None;
            }
            ordered.push(idx);
        }
        if ordered.len() != expected_len {
            return None;
        }
        let mut new_cast = (**base_cast).clone();
        new_cast.targets = ordered;
        new_cast.multi = true;
        let mut cand = base.clone();
        cand.act = Act::Spell(Box::new(new_cast));
        Some(cand)
    }

    pub fn perform(&mut self, action_id: &str) -> Result<Value, String> {
        if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
            return Err("Answer the pending reaction prompt before acting.".to_string());
        }
        if !self.can_act() {
            return Err("It is not a human-controlled combat turn.".to_string());
        }
        self.build_candidates();
        let cand = if let Some(c) = self.candidates.get(action_id).cloned() {
            c
        } else if let Some(c) = self.parse_lands_aid_custom_action(action_id) {
            c
        } else if let Some(c) = self.parse_scorching_ray_ordered_action(action_id) {
            c
        } else {
            return Err("Unknown or unavailable action.".to_string());
        };
        let actor = self.acting_unit(self.fight.as_ref().unwrap());
        let interrupt = self.interrupted_move.is_some();
        let prev_blind = self.fight.as_ref().unwrap().web_human_blind_attack;
        if self.replay_version >= 19 {
            self.fight.as_mut().unwrap().web_human_blind_attack = true;
        }
        if self.replay_version >= 36 {
            self.recorded_inputs.push(crate::reactions::WebInputRecord::Perform {
                action_id: action_id.to_string(),
            });
        }
        self.execute_candidate_with_checkpoint(actor, &cand, true, interrupt);
        if let Some(f) = self.fight.as_mut() {
            f.web_human_blind_attack = prev_blind;
        }
        if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
            self.revision += 1;
            return Ok(self.state());
        }
        if interrupt {
            self.resume_interrupted_move();
        }
        if !self.finished && !self.fight.as_ref().unwrap().units[actor].conscious() {
            self.end_turn_flow();
        }
        self.revision += 1;
        Ok(self.state())
    }

    pub fn end_turn(&mut self) -> Result<Value, String> {
        if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
            return Err("Answer the pending reaction prompt before ending the turn.".to_string());
        }
        if !self.can_act() {
            return Err("It is not a human-controlled combat turn.".to_string());
        }
        if let Some(f) = &self.fight {
            if f.pending_rays(self.acting_unit(f)).is_some() {
                return Err("Choose a target for the next Scorching Ray.".to_string());
            }
            if self.replay_version >= 36 {
                if let Some(msg) = f.command_blocks_end_turn(self.acting_unit(f)) {
                    return Err(msg.to_string());
                }
            }
        }
        if self.replay_version >= 36 {
            self.recorded_inputs.push(crate::reactions::WebInputRecord::EndTurn);
        }
        if self.interrupted_move.is_some() {
            self.resume_interrupted_move();
        } else {
            self.end_turn_flow();
        }
        self.revision += 1;
        Ok(self.state())
    }

    /// Rule 33 / Web v36: answer an open `PendingDecision` (reaction or defender save choice).
    /// Replays from the pre-action `WebArenaCheckpoint` with identical deterministic RNG draws
    /// so OA, Shield, Uncanny Dodge, Cutting Words, Ready, DefenderSaveChoice, and any nested
    /// continuations resolve cleanly with zero double-rolls or double-spends.
    pub fn react(&mut self, window_id: u64, choice_id: &str) -> Result<Value, String> {
        if self.in_setup || self.finished {
            return Err("Combat is not active.".to_string());
        }
        let dec = {
            let Some(f) = self.fight.as_ref() else {
                return Err("No active fight.".to_string());
            };
            let Some(pd) = f.pending_decision.clone() else {
                return Err("No pending reaction prompt.".to_string());
            };
            if pd.window_id != window_id {
                return Err("That reaction prompt is no longer active.".to_string());
            }
            let is_decline = choice_id == "decline";
            if is_decline && !pd.can_decline {
                return Err("This choice cannot be declined; pick one of the available options.".to_string());
            }
            if !is_decline && !pd.options.iter().any(|o| o.id == choice_id) {
                return Err(format!("Unknown reaction choice {choice_id:?}."));
            }
            if !f.decision_budget_valid(pd.actor, pd.class) {
                return Err("Reactor is no longer eligible for this decision.".to_string());
            }
            pd
        };

        let actor_id = self.fight.as_ref().unwrap().units[dec.actor].id.clone();
        let reply = crate::reactions::ReactionReply {
            actor_id: actor_id.clone(),
            window_kind: dec.window_key.clone(),
            choice_id: choice_id.to_string(),
        };
        self.recorded_reactions.push(reply.clone());
        if self.replay_version >= 36 {
            self.recorded_inputs.push(crate::reactions::WebInputRecord::React {
                actor_id,
                window_kind: dec.window_key.clone(),
                choice_id: choice_id.to_string(),
            });
        }

        if let Some(mut cp) = self.pending_checkpoint.take() {
            cp.resolved_steps.push(crate::reactions::ReplayStep::Reply(reply));
            for (unit, pref) in cp.deferred_pref_edits.drain(..) {
                cp.resolved_steps.push(crate::reactions::ReplayStep::SetPref { unit, pref });
            }
            let next_wid = self.fight.as_ref().unwrap().next_window_id;
            let mut restored_fight = (*cp.fight_before).clone();
            restored_fight.pending_checkpoint = None;
            restored_fight.next_window_id = next_wid;
            restored_fight.reaction_replay_queue = VecDeque::from(cp.resolved_steps.clone());
            self.fight = Some(restored_fight);
            self.interrupted_move = cp.interrupted_move.clone();
            self.finished = cp.finished;
            self.winner = cp.winner.clone();
            self.pending_draws = cp.pending_draws.clone();
            self.recorded_draws = cp.recorded_draws.clone();
            self.pending_effects = cp.pending_effects.clone();
            self.effects = cp.effects.clone();
            self.effect_counter = cp.effect_counter;
            self.timeline = cp.timeline.clone();
            self.action_counter = cp.action_counter;
            self.log = cp.log.clone();
            self.log_counter = cp.log_counter;
            self.hidden_turn_log = cp.hidden_turn_log;

            let prev_blind = self.fight.as_ref().unwrap().web_human_blind_attack;
            if cp.from_human_perform && self.replay_version >= 19 {
                self.fight.as_mut().unwrap().web_human_blind_attack = true;
            }
            self.execute_candidate_inner(cp.src, &cp.cand);
            if let Some(f) = self.fight.as_mut() {
                f.web_human_blind_attack = prev_blind;
                f.drain_replay_pref_edits();
            }

            if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                self.pending_checkpoint = Some(cp);
            } else {
                if cp.from_human_perform {
                    if cp.was_interrupt {
                        self.resume_interrupted_move();
                    }
                    if !self.finished && !self.fight.as_ref().unwrap().units[cp.src].conscious() {
                        self.end_turn_flow();
                    }
                }
            }
        } else {
            let f = self.fight.as_mut().unwrap();
            f.answer_pending_decision(window_id, choice_id)?;
            let events = self.fight.as_mut().unwrap().take_web_events();
            self.process_non_action_events(events);
            self.finish_if_needed();
        }
        self.revision += 1;
        Ok(self.state())
    }

    /// Rule 33 / Web v36: update per-hero Always / Ask / Never reaction preference.
    pub fn set_reaction_pref(&mut self, unit_id: &str, pref_str: &str) -> Result<Value, String> {
        let Some(pref) = crate::reactions::ReactionPref::parse(pref_str) else {
            return Err(format!("Invalid reaction preference {pref_str:?}; expected always, ask, or never."));
        };
        let Some(f) = self.fight.as_mut() else {
            return Err("Combat has not started.".to_string());
        };
        let Some(u) = f.units.iter().position(|x| x.id == unit_id) else {
            return Err(format!("Unknown unit {unit_id:?}."));
        };
        f.set_reaction_pref(u, pref);
        if let Some(cp) = self.pending_checkpoint.as_mut() {
            cp.deferred_pref_edits.push((u, pref));
        }
        if self.replay_version >= 36 {
            self.recorded_inputs.push(crate::reactions::WebInputRecord::SetReactionPref {
                unit_id: unit_id.to_string(),
                pref: pref_str.to_string(),
            });
        }
        self.revision += 1;
        Ok(self.state())
    }

    /// Rule 33 / Web Replay v36: return all resolved reaction choices (accept + decline).
    pub fn recorded_reactions(&self) -> Value {
        json!(self.recorded_reactions)
    }

    /// Rule 33 / Web Replay v36: export deterministic session replay / save JSON.
    /// Per `docs/REACTIONS.md`, live mid-prompt `PendingDecision` state is NEVER
    /// serialized: reloading replays committed inputs + resolved reaction choices
    /// and cleanly re-asks any still-open prompt with identical deterministic dice.
    pub fn export_session_replay(&self) -> Value {
        let placements: Vec<Value> = self.placements.iter()
            .map(|p| json!({ "id": p.id, "x": p.x, "y": p.y }))
            .collect();
        json!({
            "replay_version": self.replay_version,
            "seed": self.initial_seed,
            "placements": placements,
            "monster_control": self.monster_control,
            "inputs": self.recorded_inputs,
            "reactions": self.recorded_reactions,
        })
    }

    /// Rule 33 / Web Replay v36: rebuild a `WebArena` from an exported session replay
    /// (including saves captured mid-prompt or at an inner nested decision prompt).
    pub fn from_session_replay(
        level: LevelInput,
        replay: &Value,
        csrf_token: String,
        encounter_token: String,
    ) -> Result<Self, String> {
        let seed = replay.get("seed").and_then(Value::as_u64)
            .ok_or_else(|| "Session replay missing integer seed.".to_string())?;
        let rv = replay.get("replay_version").and_then(Value::as_u64)
            .map(|v| v as u8)
            .unwrap_or(CURRENT_WEB_REPLAY_VERSION);
        let placements = replay.get("placements")
            .ok_or_else(|| "Session replay missing placements.".to_string())?;
        let mc = replay.get("monster_control")
            .ok_or_else(|| "Session replay missing monster_control.".to_string())?;
        let mut arena = Self::with_trace(level, Trace::web_free(seed), 0, csrf_token, encounter_token, rv)?;
        arena.initial_seed = Some(seed);
        arena.configure(placements, mc)?;
        arena.start()?;
        let inputs_val = replay.get("inputs").cloned().unwrap_or_else(|| json!([]));
        let inputs: Vec<crate::reactions::WebInputRecord> = serde_json::from_value(inputs_val)
            .map_err(|e| format!("Invalid session replay inputs: {e}"))?;
        for inp in inputs {
            match inp {
                crate::reactions::WebInputRecord::Perform { action_id } => {
                    arena.perform(&action_id)?;
                }
                crate::reactions::WebInputRecord::EndTurn => {
                    arena.end_turn()?;
                }
                crate::reactions::WebInputRecord::Advance { autoplay } => {
                    arena.advance(autoplay)?;
                }
                crate::reactions::WebInputRecord::SetReactionPref { unit_id, pref } => {
                    arena.set_reaction_pref(&unit_id, &pref)?;
                }
                crate::reactions::WebInputRecord::React { actor_id, window_kind, choice_id } => {
                    let wid = arena.fight.as_ref()
                        .and_then(|f| f.pending_decision.as_ref())
                        .ok_or_else(|| format!("Replay expected open {window_kind} prompt for {actor_id}, but none was open."))?
                        .window_id;
                    arena.react(wid, &choice_id)?;
                }
            }
        }
        Ok(arena)
    }

    fn autoplay_choice_for_pending(&self, pd: &crate::reactions::PendingDecision) -> String {
        if pd.window_key == "shield" {
            if let Some(o) = pd.options.iter().find(|o| o.id != "decline" && o.blocks_attack == Some(true)) {
                return o.id.clone();
            }
            if pd.can_decline {
                return "decline".to_string();
            }
        }
        if pd.window_key == "grapple_shove_save" {
            if let Some(f) = &self.fight {
                let str_b = f.units[pd.actor].save_mod(crate::content::Ability::Str);
                let dex_b = f.units[pd.actor].save_mod(crate::content::Ability::Dex);
                let pick = if dex_b > str_b { "dex" } else { "str" };
                if pd.options.iter().any(|o| o.id == pick) {
                    return pick.to_string();
                }
            }
        }
        pd.options
            .iter()
            .find(|o| o.id != "decline")
            .or_else(|| pd.options.first())
            .map(|o| o.id.clone())
            .unwrap_or_else(|| "decline".to_string())
    }

    pub fn advance(&mut self, autoplay: bool) -> Result<Value, String> {
        if self.in_setup {
            return Err("Start combat before advancing turns.".to_string());
        }
        if self.finished {
            return Err("The battle has finished.".to_string());
        }
        if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
            if !autoplay {
                return Err("Answer the pending reaction prompt before advancing.".to_string());
            }
            // Run Watch / autoplay reaction choices through the exact same checkpoint
            // continuation and input recording path as explicit user answers so multi-reactor
            // chains complete cleanly and save/reload reproduces them bit-for-bit.
            let mut guard = 0usize;
            while let Some(pd) = self.fight.as_ref().and_then(|f| f.pending_decision.clone()) {
                guard += 1;
                if guard > 32 {
                    break;
                }
                let cid = self.autoplay_choice_for_pending(&pd);
                self.react(pd.window_id, &cid)?;
            }
            return Ok(self.state());
        }
        if self.interrupted_move.is_some() {
            if !autoplay {
                return Err("Choose the Champion's move or stay here.".to_string());
            }
            self.resume_interrupted_move();
            self.revision += 1;
            return Ok(self.state());
        }
        let actor = self.fight.as_ref().unwrap().current();
        if self.human_controlled_fight(actor) && !autoplay {
            return Err("Use autoplay=true to automate a human-controlled figure.".to_string());
        }
        if self.replay_version >= 27 {
            let round = self.current_round();
            if self.hidden_turn_log.map_or(true, |(a, r, _)| a != actor || r != round) {
                self.hidden_turn_log = self.concealed_from_heroes(actor).then_some((actor, round, self.log_counter));
            }
        }
        if self.replay_version >= 36 {
            self.recorded_inputs.push(crate::reactions::WebInputRecord::Advance { autoplay });
        }
        let prev_human_react = self.fight.as_ref().unwrap().web_human_reactions;
        if autoplay {
            self.fight.as_mut().unwrap().web_human_reactions = false;
        }
        let mut hit_cap = true;
        let mut actions_taken = 0;
        while actions_taken < ACTION_CAP || self.fight.as_ref().unwrap().pending_rays(actor).is_some() {
            actions_taken += 1;
            if self.finished {
                hit_cap = false;
                break;
            }
            let can_take = self.fight.as_mut().unwrap().can_take_turn(actor);
            if !can_take {
                hit_cap = false;
                break;
            }
            let chosen = self.fight.as_mut().unwrap().move_for(actor);
            let Some(act) = chosen else {
                if self.replay_version >= 36 && actions_taken == 1 {
                    let cmd_opt = self.fight.as_ref().and_then(|f| f.units[actor].command_word);
                    if let Some((word, caster)) = cmd_opt {
                        let who = self.unit_display_name(actor).to_string();
                        let cname = self.unit_display_name(caster).to_string();
                        let r = self.current_round();
                        let msg = match word {
                            crate::reactions::CommandWord::Approach => format!("{who} obeys Command (Approach) and ends its turn (within 5 ft of {cname})."),
                            crate::reactions::CommandWord::Halt => format!("{who} obeys Command (Halt) and takes no actions or movement."),
                            crate::reactions::CommandWord::Grovel => format!("{who} obeys Command (Grovel) and ends its turn Prone."),
                            crate::reactions::CommandWord::Drop => format!("{who} obeys Command (Drop) and ends its turn."),
                            crate::reactions::CommandWord::Flee => format!("{who} obeys Command (Flee) with no further route away from {cname}."),
                        };
                        self.push_log(&msg, "status", r);
                    }
                }
                hit_cap = false;
                break;
            };
            let cand = HumanCandidate { act, exhale_aim: None };
            self.execute_candidate_with_checkpoint(actor, &cand, false, false);
            if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                self.fight.as_mut().unwrap().web_human_reactions = prev_human_react;
                self.revision += 1;
                return Ok(self.state());
            }
            if self.interrupted_move.is_some() {
                self.fight.as_mut().unwrap().web_human_reactions = prev_human_react;
                self.revision += 1;
                return Ok(self.state());
            }
        }
        if let Some(f) = self.fight.as_mut() {
            f.web_human_reactions = prev_human_react;
        }
        if hit_cap && !self.finished {
            let r = self.current_round();
            self.push_log("Controller action limit reached; ending this turn.", "info", r);
        }
        self.anonymize_rehidden_turn(actor);
        if !self.finished {
            self.end_turn_flow();
        }
        self.revision += 1;
        Ok(self.state())
    }

    // ------------------------------------------------------------------
    // Turn flow & action execution
    // ------------------------------------------------------------------

    fn unit_display_name(&self, u: usize) -> &str {
        self.fight_to_roster.get(u).map_or_else(
            || self.fight.as_ref().unwrap().units[u].display_name.as_str(),
            |&r| self.roster[r].name.as_str(),
        )
    }

    fn unit_content<'a>(&'a self, u: usize) -> &'a str {
        self.fight_to_roster.get(u).map_or_else(
            || self.fight.as_ref().unwrap().units[u].t.id.as_ref(),
            |&r| self.roster[r].content.as_str(),
        )
    }

    fn format_ready_prepared(&self, actor: usize, prepared_key: &str) -> String {
        if let Some(rest) = prepared_key.strip_prefix("atk:") {
            let idx = rest.split(':').next().and_then(|s| s.parse::<usize>().ok());
            if let Some(name) = idx.and_then(|i| {
                self.fight.as_ref()
                    .and_then(|f| f.units.get(actor))
                    .and_then(|u| u.t.attacks.get(i))
                    .map(|a| present_text::title_words(&a.name))
            }) {
                return name;
            }
        } else if let Some(rest) = prepared_key.strip_prefix("spell:") {
            if let Some(skey) = rest.split(':').next() {
                return self.spell_display_name(skey);
            }
        } else if let Some(rest) = prepared_key.strip_prefix("move:") {
            let mut it = rest.split(',');
            if let (Some(x), Some(y)) = (it.next(), it.next()) {
                return format!("Move to [{x}, {y}]");
            }
        }
        present_text::title_words(prepared_key)
    }

    fn spell_display_name(&self, key: &str) -> String {
        if self.replay_version < 20 && key == "ray_of_sickness" {
            return present_text::title_words(key);
        }
        present_text::spell_display_name(key)
    }

    fn take_raw_draws(&mut self) -> Vec<Value> {
        let Some(f) = &mut self.fight else { return Vec::new() };
        let draws: Vec<Value> = f.trace.take_captured().iter().filter_map(ev_to_draw_json).collect();
        self.recorded_draws.extend(draws.iter().cloned());
        draws
    }

    fn drain_record_draws(&mut self) -> Vec<Value> {
        let fresh = self.take_raw_draws();
        let mut out = std::mem::take(&mut self.pending_draws);
        out.extend(fresh);
        out
    }

    fn finish_if_needed(&mut self) -> bool {
        let was_finished = self.finished;
        let mut done = self.fight.as_mut().unwrap().finish_if_needed();
        let mut round_cap = false;
        if !done && self.replay_version >= 18 {
            let f = self.fight.as_mut().unwrap();
            if f.max_rounds > 0 && f.round >= f.max_rounds {
                f.finished = true;
                done = true;
                round_cap = true;
            }
        }
        if done && !was_finished {
            self.finished = true;
            let winner_team = if round_cap {
                None
            } else {
                self.fight.as_ref().unwrap().winner.map(|t| if t == 0 { "heroes" } else { "monsters" })
            };
            self.winner = winner_team.map(str::to_string);
            let text = if round_cap {
                let lim = self.fight.as_ref().unwrap().max_rounds;
                format!("The battle ends after {lim} rounds with no winner.")
            } else {
                match winner_team {
                    Some("heroes") => "The heroes are victorious.".to_string(),
                    Some("monsters") => "The monsters are victorious.".to_string(),
                    _ => "No one is left standing.".to_string(),
                }
            };
            let r = self.current_round();
            self.push_log(&text, "end", r);
        }
        done
    }

    fn open_turn_loop(&mut self) {
        while !self.finish_if_needed() {
            let (actor, acted_ready) = self.fight.as_mut().unwrap().open_turn_step();
            let evs = self.fight.as_mut().unwrap().take_web_events();
            let round = self.current_round();
            let who = self.unit_display_name(actor).to_string();
            let hide_turn = self.replay_version >= 19 && self.concealed_from_heroes(actor);
            if acted_ready && self.replay_version >= 15 && !hide_turn {
                self.push_log(&format!("{who} — turn begins."), "turn", round);
            }
            self.process_non_action_events(evs);
            if acted_ready {
                if self.replay_version < 15 && !hide_turn {
                    self.push_log(&format!("{who} — turn begins."), "turn", round);
                }
                return;
            }
            if !hide_turn {
                self.push_log(&format!("{who} cannot act; turn skipped."), "turn", round);
            }
            self.battle_end_and_next_turn();
        }
    }

    fn battle_end_and_next_turn(&mut self) {
        self.fight.as_mut().unwrap().end_and_next_turn();
        let evs = self.fight.as_mut().unwrap().take_web_events();
        self.process_non_action_events(evs);
    }

    fn end_turn_flow(&mut self) {
        self.battle_end_and_next_turn();
        self.open_turn_loop();
    }

    fn execute_candidate_with_checkpoint(
        &mut self,
        src: usize,
        cand: &HumanCandidate,
        from_human_perform: bool,
        was_interrupt: bool,
    ) {
        if self.replay_version >= 36
            && self.fight.as_ref().is_some_and(|f| f.web_human_reactions)
            && self.pending_checkpoint.is_none()
        {
            let mut fight_snap = self.fight.as_ref().unwrap().clone();
            fight_snap.pending_checkpoint = None;
            let cp = WebArenaCheckpoint {
                fight_before: Box::new(fight_snap),
                interrupted_move: self.interrupted_move.clone(),
                finished: self.finished,
                winner: self.winner.clone(),
                pending_draws: self.pending_draws.clone(),
                recorded_draws: self.recorded_draws.clone(),
                pending_effects: self.pending_effects.clone(),
                effects: self.effects.clone(),
                effect_counter: self.effect_counter,
                timeline: self.timeline.clone(),
                action_counter: self.action_counter,
                log: self.log.clone(),
                log_counter: self.log_counter,
                hidden_turn_log: self.hidden_turn_log,
                src,
                cand: cand.clone(),
                from_human_perform,
                was_interrupt,
                resolved_steps: Vec::new(),
                deferred_pref_edits: Vec::new(),
            };
            self.execute_candidate_inner(src, cand);
            if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                self.pending_checkpoint = Some(Box::new(cp));
            }
            return;
        }
        self.execute_candidate_inner(src, cand);
    }

    fn execute_candidate_inner(&mut self, src: usize, cand: &HumanCandidate) {
        let round = self.current_round();
        let who = self.unit_display_name(src).to_string();
        let was_hidden = self.replay_version >= 19 && self.concealed_from_heroes(src);
        let mut deferred_spell_log: Option<String> = None;

        // Pre-action chronicle line (`FFArena._execute`, lines 159-172)
        match &cand.act {
            Act::Spell(c) if self.fight.as_ref().unwrap().pending_rays(src).is_some() => {
                let rays = self.fight.as_ref().unwrap().pending_rays(src).unwrap();
                let line = format!("{who} aims Scorching Ray {} of {}.", rays.next, crate::spells::ScorchingRays::count(c.at_level));
                if was_hidden { deferred_spell_log = Some(line); } else { self.push_log(&line, "spell", round); }
            }
            Act::Spell(c) => {
                let name = self.spell_display_name(c.spell.key());
                let mut extra = Vec::new();
                if c.at_level > c.spell.level() && c.spell.level() >= 0 && c.at_level > 0 {
                    extra.push(format!("at level {}", c.at_level));
                }
                if let Some(mm) = c.mm {
                    if let Some(ht) = c.heightened_target.filter(|_| c.point.is_some() || c.multi) {
                        let ht_name = if self.concealed_from_heroes(ht) { "something unseen" } else { self.unit_display_name(ht) };
                        extra.push(format!("{} on {}", mm.key().replace('_', " "), ht_name));
                    } else {
                        extra.push(mm.key().replace('_', " "));
                    }
                }
                let suffix = if extra.is_empty() { String::new() } else { format!(" ({})", extra.join(", ")) };
                let on_targets = if self.replay_version >= 32 {
                    let mode = c.dt.map(|d| format!(" ({})", d.name())).unwrap_or_default();
                    if let Some(p) = c.point {
                        format!("{mode} at [{}, {}]", p.0, p.1)
                    } else if self.replay_version >= 34 && c.targets.len() == 1 && c.targets[0] == src {
                        format!("{mode} on itself")
                    } else if !c.targets.is_empty() {
                        let names: Vec<&str> = c.targets.iter().map(|&t| {
                            if self.concealed_from_heroes(t) { "something unseen" } else { self.unit_display_name(t) }
                        }).collect();
                        format!("{mode} on {}", names.join(", "))
                    } else { mode }
                } else if self.replay_version >= 29 {
                    if c.spell == SpellId::Entangle {
                        c.point.map(|p| format!(" at [{}, {}]", p.0, p.1)).unwrap_or_default()
                    } else if matches!(
                        c.spell,
                        SpellId::Bless
                            | SpellId::Aid
                            | SpellId::ShieldOfFaith
                            | SpellId::CharmMonster
                            | SpellId::ProtectionFromEvilAndGood
                            | SpellId::Sanctuary
                            | SpellId::MageArmor
                            | SpellId::SpareTheDying
                            | SpellId::LesserRestoration
                            | SpellId::Invisibility
                            | SpellId::DragonsBreath
                            | SpellId::CureWounds
                            | SpellId::HealingWord
                    ) && !c.targets.is_empty()
                    {
                        let names: Vec<String> = c.targets.iter().map(|&t| self.unit_display_name(t).to_string()).collect();
                        let dt_note = if c.spell == SpellId::DragonsBreath {
                            c.dt.map(|d| format!(" ({})", d.name())).unwrap_or_default()
                        } else {
                            String::new()
                        };
                        format!("{dt_note} on {}", names.join(", "))
                    } else {
                        String::new()
                    }
                } else {
                    String::new()
                };
                let line = format!("{who} casts {name}{suffix}{on_targets}.");
                if was_hidden { deferred_spell_log = Some(line); } else { self.push_log(&line, "spell", round); }
            }
            Act::TurnUndead if !was_hidden => self.push_log(&format!("{who} uses Turn Undead."), "spell", round),
            Act::DivineSpark { .. } if !was_hidden => self.push_log(&format!("{who} uses Divine Spark."), "spell", round),
            Act::PreserveLife(_) if !was_hidden => self.push_log(&format!("{who} uses Preserve Life."), "spell", round),
            Act::SacredWeaponAttack { choice, .. } if !was_hidden && choice.activate => {
                self.push_log(&format!("{who} imbues their weapon with Sacred Weapon."), "spell", round);
            }
            Act::DismissSacredWeapon if !was_hidden => {
                self.push_log(&format!("{who} dismisses Sacred Weapon."), "spell", round);
            }
            Act::DivineSense if !was_hidden => self.push_log(&format!("{who} uses Divine Sense."), "spell", round),
            Act::LayOnHands { target, heal, cure_poison } if !was_hidden => {
                let what = match (*heal, *cure_poison) {
                    (0, _) => "removes Poisoned".into(),
                    (n, true) => format!("restores {n} HP and removes Poisoned"),
                    (n, false) => format!("restores {n} HP"),
                };
                self.push_log(&format!("{who} uses Lay on Hands on {} and {what}.", self.unit_display_name(*target)), "spell", round);
            }
            Act::CreateSpellSlot { level } if !was_hidden => self.push_log(&format!("{who} uses Font of Magic to create a level {level} spell slot."), "spell", round),
            Act::ConvertSpellSlot { level } if !was_hidden => self.push_log(&format!("{who} converts a level {level} spell slot into sorcery points."), "spell", round),
            Act::FontOfInspiration { level } if !was_hidden => self.push_log(&format!("{who} uses Font of Inspiration (level {level} slot) to regain Bardic Inspiration."), "spell", round),
            Act::ShakeAwake { target } if !was_hidden => {
                let ally = self.unit_display_name(*target).to_string();
                self.push_log(&format!("{who} shakes {ally} awake."), "info", round);
            }
            Act::DashBonus if !was_hidden => self.push_log(&format!("{who} uses Dash (bonus action)."), "info", round),
            Act::SteadyAim if !was_hidden => self.push_log(&format!("{who} uses Steady Aim (Advantage on next attack; Speed 0)."), "info", round),
            Act::AdrenalineRush if !was_hidden => self.push_log(&format!("{who} uses Adrenaline Rush (Dash + Temporary HP)."), "info", round),
            Act::FirstAidBonus { target } if !was_hidden => {
                let ally = self.unit_display_name(*target).to_string();
                self.push_log(&format!("{who} uses Fast Hands to stabilize {ally} with a Healer's Kit."), "info", round);
            }
            Act::CunningStrikeWithdraw(_) if !was_hidden => self.push_log(&format!("{who} withdraws without provoking Opportunity Attacks."), "info", round),
            Act::WildShape { form_idx } if !was_hidden => {
                let form = self.fight.as_ref().unwrap().units[src].t.wild_shape_forms.get(*form_idx).map(|s| s.as_str()).unwrap_or("beast").to_string();
                let form = if self.replay_version >= 32 { present_text::title_words(&form) } else { form };
                self.push_log(&format!("{who} uses Wild Shape to transform into a {form}."), "spell", round);
            }
            Act::RevertWildShape if !was_hidden => self.push_log(&format!("{who} reverts from Wild Shape."), "spell", round),
            Act::LandsAid { .. } if !was_hidden => self.push_log(&format!("{who} invokes Land's Aid."), "spell", round),
            Act::WildResurgence { to_spell_slot, .. } if !was_hidden => {
                if *to_spell_slot { self.push_log(&format!("{who} uses Wild Resurgence (Wild Shape -> Level 1 Spell Slot)."), "spell", round); }
                else { self.push_log(&format!("{who} uses Wild Resurgence (Spell Slot -> Wild Shape)."), "spell", round); }
            }
            Act::ProduceFlameThrow { .. } if !was_hidden => self.push_log(&format!("{who} hurls fire from Produce Flame."), "spell", round),
            Act::CallLightningBolt { .. } if !was_hidden => self.push_log(&format!("{who} calls down a bolt of lightning!"), "spell", round),
            Act::InnateSorcery if !was_hidden => self.push_log(&format!("{who} uses Innate Sorcery."), "spell", round),
            Act::ActionSurge if !was_hidden => self.push_log(&format!("{who} uses Action Surge."), "spell", round),
            Act::DragonsBreathExhale if !was_hidden => self.push_log(&format!("{who} uses Dragon's Breath: exhale."), "spell", round),
            Act::SpiritualWeaponMove { to } if !was_hidden => self.push_log(&format!("{who} moves Spiritual Weapon to [{}, {}].", to.0, to.1), "spell", round),
            Act::SpiritualWeaponAttack { .. } if !was_hidden => self.push_log(&format!("{who} uses Spiritual Weapon: strike."), "spell", round),
            Act::Disengage if !was_hidden => self.push_log(&format!("{who} uses Disengage."), "info", round),
            Act::DisengageBonus if !was_hidden => self.push_log(&format!("{who} uses Disengage (bonus action)."), "info", round),
            Act::HideBonus if !was_hidden => self.push_log(&format!("{who} uses Hide (bonus action)."), "info", round),
            Act::Rage if !was_hidden => self.push_log(&format!("{who} uses Rage (bonus action)."), "info", round),
            Act::ExtendRage if !was_hidden => self.push_log(&format!("{who} uses Extend Rage (bonus action)."), "info", round),
            Act::RecklessAttack if !was_hidden => self.push_log(&format!("{who} attacks recklessly."), "info", round),
            Act::Cleave { target, .. } if !was_hidden => {
                let tname = self.unit_display_name(*target).to_string();
                self.push_log(&format!("{who} cleaves on into {tname}."), "info", round);
            }
            _ => {}
        }

        if let Act::Move(path) = &cand.act {
            self.execute_move_with_oas(src, path);
        } else {
            let before = self.presentation_snapshot();
            let first_effect = self.effect_counter;
            self.fight.as_mut().unwrap().decisions += 1;
            if let (Act::DragonsBreathExhale, Some(aim)) = (&cand.act, cand.exhale_aim) {
                self.fight.as_mut().unwrap().lapse_cleave(src);
                self.fight.as_mut().unwrap().do_exhale_at(src, aim);
                self.fight.as_mut().unwrap().expire_timed_conditions();
            } else {
                if self.replay_version >= 36 && self.fight.as_ref().is_some_and(|f| f.web_human_reactions) {
                    self.fight.as_mut().unwrap().execute_action_inner(src, &cand.act);
                } else {
                    self.fight.as_mut().unwrap().execute_action(src, &cand.act);
                }
            }
            if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                if self.replay_version >= 36 {
                    if let Some(line) = deferred_spell_log {
                        if !self.concealed_from_heroes(src) {
                            self.push_log(&line, "spell", round);
                        }
                    }
                    let evs = self.fight.as_mut().unwrap().take_web_events();
                    if !evs.is_empty() {
                        let _ = self.process_action_events(src, &cand.act, cand.exhale_aim, evs, was_hidden);
                    }
                }
                return;
            }
            if let Some(line) = deferred_spell_log {
                if !self.concealed_from_heroes(src) {
                    self.push_log(&line, "spell", round);
                }
            }
            let mut evs = self.fight.as_mut().unwrap().take_web_events();
            let ready_split = if self.replay_version >= 36 {
                evs.iter().position(|e| matches!(e, WebEv::ReadyFired { .. }))
            } else {
                None
            };
            let ready_tail = ready_split.map(|idx| evs.split_off(idx));
            let (moves, blind_hit_tgt) = self.process_action_events(src, &cand.act, cand.exhale_aim, evs, was_hidden);
            self.record_action(src, &cand.act, cand.exhale_aim, blind_hit_tgt, before, first_effect, moves, false);
            if let Some(tail) = ready_tail {
                self.process_ready_events(tail);
            }
        }

        self.finish_if_needed();
    }

    fn execute_move_with_oas(&mut self, mover: usize, path: &[Pos]) {
        self.fight.as_mut().unwrap().decisions += 1;
        let f = self.fight.as_ref().unwrap();
        let hidden_contact = |path: &[Pos]| path.iter().skip(1).position(|&p|
            f.token_at(p).is_some_and(|i| self.concealed_from_heroes(i)));
        let mut contact = if self.replay_version >= 8 && f.units[mover].team == 0 {
            hidden_contact(path)
        } else { None };
        // The menu offers destinations using what the party can see. Honor a reachable
        // destination via an open route even if the preview's tie-break hit a hidden enemy.
        let alternative = if self.replay_version >= 9 && contact.is_some() {
            crate::batch::movement_paths(f, mover, 0, false, None).into_iter()
                .find(|route| route.last() == path.last() && hidden_contact(route).is_none())
        } else { None };
        let path = if let Some(ref route) = alternative {
            contact = None;
            route.as_slice()
        } else { path };
        let limit = contact.map_or(path.len(), |i| i + 1);
        let moves = f.prepare_move(mover, &path[..limit]);
        if contact.is_some() { self.push_log("The route is blocked.", "info", self.current_round()); }
        let f = self.fight.as_mut().unwrap();
        let champion_fits = f.champion_move_fits(mover, path);
        let ts_fits = !champion_fits && f.tactical_shift_move_fits(mover, path);
        let oas = if champion_fits || ts_fits {
            Vec::new()
        } else {
            f.units[mover].champion_movement = 0;
            f.units[mover].tactical_shift_movement = 0;
            f.opportunity_attacks(mover, &moves)
        };

        self.continue_move(mover, path, moves, oas);
    }

    fn continue_move(&mut self, mover: usize, path: &[Pos], moves: Vec<Pos>, oas: Vec<(usize, usize)>) {
        if self.replay_version >= 36 {
            self.continue_move_v36(mover, path, moves, oas);
            return;
        }
        self.continue_move_legacy(mover, path, moves, oas);
    }

    /// Web Replay v36: interleave Opportunity Attacks (before leaving `moves[step - 1]`)
    /// and Readied movement/visibility triggers (immediately upon stepping into `moves[step]`),
    /// pausing cleanly via checkpoint-replay and resuming the legal remainder of the path.
    fn continue_move_v36(&mut self, mover: usize, path: &[Pos], mut moves: Vec<Pos>, oas: Vec<(usize, usize)>) {
        let mut cursor = 0usize;
        let mut oa_pos = 0usize;
        let mut step_idx = 1usize;

        while step_idx < moves.len() {
            // Phase A: Opportunity Attacks triggered by leaving moves[step_idx - 1].
            let mut stopped = false;
            while oa_pos < oas.len() && oas[oa_pos].1 == step_idx {
                let (reactor, index) = oas[oa_pos];
                oa_pos += 1;
                if index - 1 > cursor {
                    let before = self.presentation_snapshot();
                    let effect = self.effect_counter;
                    let prefix = moves[cursor..index].to_vec();
                    let action = Act::Move(prefix.clone());
                    let f = self.fight.as_mut().unwrap();
                    f.commit_move_prefix(mover, prefix, true);
                    let events = f.take_web_events();
                    let (trail, hidden) = self.process_action_events(mover, &action, None, events, false);
                    self.record_action(mover, &action, None, hidden, before, effect, trail, false);
                    cursor = index - 1;
                }
                let original: Vec<Pos> = moves[cursor..index].to_vec();
                let (was_prone, was_turned) = {
                    let f = self.fight.as_ref().unwrap();
                    (f.units[mover].prone(), f.is_turned(mover))
                };
                let (skip, replayed, ask_opts) = {
                    let f = self.fight.as_mut().unwrap();
                    if !f.units[mover].conscious()
                        || !f.units[reactor].conscious()
                        || f.units[reactor].incapacitated()
                        || f.units[reactor].reaction <= 0
                    {
                        (true, None, None)
                    } else {
                        let pref = f.effective_reaction_pref(reactor);
                        if pref == crate::reactions::ReactionPref::Never {
                            (true, None, None)
                        } else if let Some(rep) = f.take_replayed_reply(reactor, "oa") {
                            (false, Some(rep), None)
                        } else if f.is_interactive_reactor(reactor) && pref == crate::reactions::ReactionPref::Ask {
                            let opts = f.oa_options_for_reactor(reactor, mover);
                            if opts.is_empty() { (true, None, None) } else { (false, None, Some(opts)) }
                        } else {
                            (false, None, None)
                        }
                    }
                };
                if skip {
                    continue;
                }
                if let Some(opts) = ask_opts {
                    let mname = self.unit_display_name(mover).to_string();
                    let turn_idx = self.fight.as_ref().unwrap().turn_idx;
                    let dec = crate::reactions::PendingDecision {
                        window_id: 0,
                        window_key: "oa".into(),
                        class: crate::reactions::DecisionClass::GenuineReaction,
                        actor: reactor,
                        active_turn_idx: turn_idx,
                        title: "Opportunity Attack".into(),
                        prompt: format!("{mname} leaves your reach. Take an Opportunity Attack?"),
                        trigger_unit: Some(mover),
                        options: opts,
                        decline_label: "Decline".into(),
                        can_decline: true,
                        kind: crate::reactions::PendingWindowKind::OpportunityAttack {
                            mover,
                            path: moves.clone(),
                            step_index: index,
                            remaining_reactors: oas[oa_pos..].to_vec(),
                            cursor,
                        },
                    };
                    self.fight.as_mut().unwrap().open_pending_decision(dec);
                    return;
                }
                if let Some(rep) = replayed {
                    if rep == "decline" {
                        continue;
                    }
                    let oa_before = self.presentation_snapshot();
                    let oa_first_effect = self.effect_counter;
                    let oa_act_opt: Option<Act> = if let Some(rest) = rep.strip_prefix("oa_atk:") {
                        rest.parse::<usize>().ok().map(|atk| Act::Attack { atk, target: mover, reaction: true })
                    } else if rep == "oa_grapple" {
                        Some(Act::Grapple { target: mover, reaction: true })
                    } else if rep == "oa_shove_prone" {
                        Some(Act::Shove { target: mover, push: false, reaction: true })
                    } else if rep == "oa_shove_push" {
                        Some(Act::Shove { target: mover, push: true, reaction: true })
                    } else {
                        None
                    };
                    if let Some(oa) = oa_act_opt {
                        if !self.concealed_from_heroes(mover) && !self.concealed_from_heroes(reactor) {
                            let (x, y) = moves[index - 1];
                            let name = self.unit_display_name(mover);
                            let enemy = self.unit_display_name(reactor);
                            self.push_log(&format!("{enemy} makes an opportunity attack as {name} tries to leave [{x}, {y}]."), "info", self.current_round());
                        }
                        let interactive = self.human_controlled_fight(reactor);
                        {
                            let f = self.fight.as_mut().unwrap();
                            f.interactive_champion = interactive.then_some(reactor);
                            match oa {
                                Act::Attack { atk, target, .. } => f.execute_oa_attack(reactor, atk, target),
                                Act::Grapple { target, .. } => f.do_grapple(reactor, target, true),
                                Act::Shove { target, push, .. } => f.do_shove(reactor, target, push, true),
                                _ => {}
                            }
                            f.interactive_champion = None;
                        }
                        if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                            return;
                        }
                        let oa_evs = self.fight.as_mut().unwrap().take_web_events();
                        let (oa_moves, oa_blind_tgt) = self.process_action_events(reactor, &oa, None, oa_evs, false);
                        self.record_action(reactor, &oa, None, oa_blind_tgt, oa_before, oa_first_effect, oa_moves, true);
                    }
                } else {
                    let oa_act = self.fight.as_mut().unwrap().opportunity_attack_listener(reactor, mover);
                    if let Some(Act::Attack { atk, target, .. }) = oa_act {
                        let oa = Act::Attack { atk, target, reaction: true };
                        if !self.concealed_from_heroes(mover) && !self.concealed_from_heroes(reactor) {
                            let (x, y) = moves[index - 1];
                            let name = self.unit_display_name(mover);
                            let enemy = self.unit_display_name(reactor);
                            self.push_log(&format!("{enemy} makes an opportunity attack as {name} tries to leave [{x}, {y}]."), "info", self.current_round());
                        }
                        let oa_before = self.presentation_snapshot();
                        let oa_first_effect = self.effect_counter;
                        let interactive = self.human_controlled_fight(reactor);
                        let f = self.fight.as_mut().unwrap();
                        f.interactive_champion = interactive.then_some(reactor);
                        f.execute_oa_attack(reactor, atk, target);
                        f.interactive_champion = None;
                        if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                            return;
                        }
                        let oa_evs = self.fight.as_mut().unwrap().take_web_events();
                        let (oa_moves, oa_blind_tgt) = self.process_action_events(reactor, &oa, None, oa_evs, false);
                        self.record_action(reactor, &oa, None, oa_blind_tgt, oa_before, oa_first_effect, oa_moves, true);
                    }
                }
                let stop = {
                    let f = self.fight.as_ref().unwrap();
                    !f.units[mover].conscious()
                        || (f.units[mover].prone() && (!was_prone || !f.creature_space_rules))
                        || (was_turned && !f.is_turned(mover))
                        || f.units[mover].is_grappled()
                };
                if self.fight.as_ref().unwrap().units[reactor].champion_movement > 0 {
                    let remaining = if stop {
                        Vec::new()
                    } else {
                        oas[oa_pos..].iter().map(|&(r, i)| (r, i - cursor)).collect()
                    };
                    self.interrupted_move = Some(InterruptedMove {
                        champion: reactor,
                        mover,
                        requested: path.to_vec(),
                        moves: if stop { original } else { moves[cursor..].to_vec() },
                        opportunities: remaining,
                    });
                    let name = self.unit_display_name(reactor).to_owned();
                    self.push_log(&format!("{name} can move up to half speed after the critical hit."), "info", self.current_round());
                    return;
                }
                if stop {
                    moves.truncate(index);
                    stopped = true;
                    break;
                }
            }
            if stopped {
                break;
            }

            // Phase B: Step into moves[step_idx] and check Ready triggers right at the qualifying square!
            let prev_sq = moves[step_idx - 1];
            let cur_sq = moves[step_idx];
            if self.fight.as_ref().is_some_and(|f| f.step_has_ready_trigger(mover, prev_sq, cur_sq)) {
                let seen_at_prev: Vec<bool> = {
                    let f = self.fight.as_ref().unwrap();
                    (0..f.units.len()).map(|r| f.can_see_unit_at(r, mover, prev_sq)).collect()
                };
                let before = self.presentation_snapshot();
                let effect = self.effect_counter;
                let seg = moves[cursor..=step_idx].to_vec();
                let action = Act::Move(seg.clone());
                let in_transit = step_idx + 1 < moves.len();
                {
                    let f = self.fight.as_mut().unwrap();
                    f.lapse_cleave(mover);
                    f.commit_move_prefix(mover, seg, in_transit);
                }
                let events = self.fight.as_mut().unwrap().take_web_events();
                let (trail, hidden) = self.process_action_events(mover, &action, None, events, false);
                self.record_action(mover, &action, None, hidden, before, effect, trail, false);
                cursor = step_idx;

                let (pos_at_step, was_prone, was_turned) = {
                    let f = self.fight.as_ref().unwrap();
                    (f.units[mover].pos, f.units[mover].prone(), f.is_turned(mover))
                };
                let step_pair = [prev_sq, cur_sq];
                self.fight.as_mut().unwrap().dispatch_ready_triggers_with_prev_sight("movement", mover, Some(&step_pair), &seen_at_prev);
                let r_evs = self.fight.as_mut().unwrap().take_web_events();
                if !r_evs.is_empty() {
                    self.process_ready_events(r_evs);
                }
                if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                    return;
                }
                if self.fight.as_ref().is_some_and(|f| f.units[mover].conscious() && f.units[mover].pos == pos_at_step) {
                    self.fight.as_mut().unwrap().dispatch_ready_triggers_with_prev_sight("becomes_visible", mover, Some(&step_pair), &seen_at_prev);
                    let r_evs2 = self.fight.as_mut().unwrap().take_web_events();
                    if !r_evs2.is_empty() {
                        self.process_ready_events(r_evs2);
                    }
                    if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                        return;
                    }
                }
                let ready_stopped = {
                    let f = self.fight.as_ref().unwrap();
                    !f.units[mover].conscious()
                        || f.units[mover].pos != pos_at_step
                        || f.units[mover].movement <= 0
                        || (f.units[mover].prone() && (!was_prone || !f.creature_space_rules))
                        || (was_turned && !f.is_turned(mover))
                        || f.units[mover].is_grappled()
                };
                if ready_stopped {
                    {
                        let f = self.fight.as_mut().unwrap();
                        if f.units[mover].unconscious() {
                            f.units[mover].movement = 0;
                        }
                        f.expire_timed_conditions();
                    }
                    return;
                }
            }

            step_idx += 1;
        }

        // Phase C: Commit any remaining movement tail after the last OA/Ready split.
        {
            let f = self.fight.as_mut().unwrap();
            if f.units[mover].unconscious() {
                f.units[mover].movement = 0;
            }
        }
        if cursor + 1 < moves.len() {
            let move_before = self.presentation_snapshot();
            let move_first_effect = self.effect_counter;
            {
                let f = self.fight.as_mut().unwrap();
                f.lapse_cleave(mover);
                f.commit_move_segment(mover, moves[cursor..].to_vec());
                f.expire_timed_conditions();
            }
            let mv_evs = self.fight.as_mut().unwrap().take_web_events();
            let mv_act = Act::Move(path.to_vec());
            let (executed_moves, mv_blind_tgt) = self.process_action_events(mover, &mv_act, None, mv_evs, false);
            self.record_action(mover, &mv_act, None, mv_blind_tgt, move_before, move_first_effect, executed_moves, false);
        } else {
            let f = self.fight.as_mut().unwrap();
            f.lapse_cleave(mover);
            f.expire_timed_conditions();
        }
    }

    fn continue_move_legacy(&mut self, mover: usize, path: &[Pos], mut moves: Vec<Pos>, oas: Vec<(usize, usize)>) {
        let mut cursor = 0;
        let mut oas = oas.into_iter();
        while let Some((reactor, index)) = oas.next() {
            if self.replay_version >= 8 && index - 1 > cursor {
                let before = self.presentation_snapshot();
                let effect = self.effect_counter;
                let prefix = moves[cursor..index].to_vec();
                let action = Act::Move(prefix.clone());
                let f = self.fight.as_mut().unwrap();
                f.commit_move_prefix(mover, prefix, true);
                let events = f.take_web_events();
                let (trail, hidden) = self.process_action_events(mover, &action, None, events, false);
                self.record_action(mover, &action, None, hidden, before, effect, trail, false);
                cursor = index - 1;
            }
            let original: Vec<Pos> = moves[cursor..index].to_vec();
            let (was_prone, was_turned) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[mover].prone(), f.rule_version >= 31 && f.is_turned(mover))
            };
            if self.replay_version >= 36 {
                let (skip, replayed, ask_opts) = {
                    let f = self.fight.as_mut().unwrap();
                    if !f.units[mover].conscious()
                        || !f.units[reactor].conscious()
                        || f.units[reactor].incapacitated()
                        || f.units[reactor].reaction <= 0
                    {
                        (true, None, None)
                    } else {
                        let pref = f.effective_reaction_pref(reactor);
                        if pref == crate::reactions::ReactionPref::Never {
                            (true, None, None)
                        } else if let Some(rep) = f.take_replayed_reply(reactor, "oa") {
                            (false, Some(rep), None)
                        } else if f.is_interactive_reactor(reactor) && pref == crate::reactions::ReactionPref::Ask {
                            let opts = f.oa_options_for_reactor(reactor, mover);
                            if opts.is_empty() { (true, None, None) } else { (false, None, Some(opts)) }
                        } else {
                            (false, None, None)
                        }
                    }
                };
                if skip {
                    continue;
                }
                if let Some(opts) = ask_opts {
                    let mname = self.unit_display_name(mover).to_string();
                    let turn_idx = self.fight.as_ref().unwrap().turn_idx;
                    let dec = crate::reactions::PendingDecision {
                        window_id: 0,
                        window_key: "oa".into(),
                        class: crate::reactions::DecisionClass::GenuineReaction,
                        actor: reactor,
                        active_turn_idx: turn_idx,
                        title: "Opportunity Attack".into(),
                        prompt: format!("{mname} leaves your reach. Take an Opportunity Attack?"),
                        trigger_unit: Some(mover),
                        options: opts,
                        decline_label: "Decline".into(),
                        can_decline: true,
                        kind: crate::reactions::PendingWindowKind::OpportunityAttack {
                            mover,
                            path: moves.clone(),
                            step_index: index,
                            remaining_reactors: oas.collect(),
                            cursor,
                        },
                    };
                    self.fight.as_mut().unwrap().open_pending_decision(dec);
                    return;
                }
                if let Some(rep) = replayed {
                    if rep == "decline" {
                        continue;
                    }
                    let oa_before = self.presentation_snapshot();
                    let oa_first_effect = self.effect_counter;
                    let oa_act_opt: Option<Act> = if let Some(rest) = rep.strip_prefix("oa_atk:") {
                        rest.parse::<usize>().ok().map(|atk| Act::Attack { atk, target: mover, reaction: true })
                    } else if rep == "oa_grapple" {
                        Some(Act::Grapple { target: mover, reaction: true })
                    } else if rep == "oa_shove_prone" {
                        Some(Act::Shove { target: mover, push: false, reaction: true })
                    } else if rep == "oa_shove_push" {
                        Some(Act::Shove { target: mover, push: true, reaction: true })
                    } else {
                        None
                    };
                    if let Some(oa) = oa_act_opt {
                        if !self.concealed_from_heroes(mover) && !self.concealed_from_heroes(reactor) {
                            let (x, y) = moves[index - 1];
                            let name = self.unit_display_name(mover);
                            let enemy = self.unit_display_name(reactor);
                            self.push_log(&format!("{enemy} makes an opportunity attack as {name} tries to leave [{x}, {y}]."), "info", self.current_round());
                        }
                        let interactive = self.human_controlled_fight(reactor);
                        {
                            let f = self.fight.as_mut().unwrap();
                            f.interactive_champion = interactive.then_some(reactor);
                            match oa {
                                Act::Attack { atk, target, .. } => f.execute_oa_attack(reactor, atk, target),
                                Act::Grapple { target, .. } => f.do_grapple(reactor, target, true),
                                Act::Shove { target, push, .. } => f.do_shove(reactor, target, push, true),
                                _ => {}
                            }
                            f.interactive_champion = None;
                        }
                        if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                            return;
                        }
                        let oa_evs = self.fight.as_mut().unwrap().take_web_events();
                        let (oa_moves, oa_blind_tgt) = self.process_action_events(reactor, &oa, None, oa_evs, false);
                        self.record_action(reactor, &oa, None, oa_blind_tgt, oa_before, oa_first_effect, oa_moves, true);
                    }
                } else {
                    let oa_act = self.fight.as_mut().unwrap().opportunity_attack_listener(reactor, mover);
                    if let Some(Act::Attack { atk, target, .. }) = oa_act {
                        let oa = Act::Attack { atk, target, reaction: true };
                        if !self.concealed_from_heroes(mover) && !self.concealed_from_heroes(reactor) {
                            let (x, y) = moves[index - 1];
                            let name = self.unit_display_name(mover);
                            let enemy = self.unit_display_name(reactor);
                            self.push_log(&format!("{enemy} makes an opportunity attack as {name} tries to leave [{x}, {y}]."), "info", self.current_round());
                        }
                        let oa_before = self.presentation_snapshot();
                        let oa_first_effect = self.effect_counter;
                        let interactive = self.human_controlled_fight(reactor);
                        let f = self.fight.as_mut().unwrap();
                        f.interactive_champion = interactive.then_some(reactor);
                        f.execute_oa_attack(reactor, atk, target);
                        f.interactive_champion = None;
                        if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                            return;
                        }
                        let oa_evs = self.fight.as_mut().unwrap().take_web_events();
                        let (oa_moves, oa_blind_tgt) = self.process_action_events(reactor, &oa, None, oa_evs, false);
                        self.record_action(reactor, &oa, None, oa_blind_tgt, oa_before, oa_first_effect, oa_moves, true);
                    }
                }
            } else {
                let oa_act = self.fight.as_mut().unwrap().opportunity_attack_listener(reactor, mover);
                if let Some(Act::Attack { atk, target, .. }) = oa_act {
                    let oa = Act::Attack { atk, target, reaction: true };
                    if self.replay_version >= 7 && !self.concealed_from_heroes(mover) && !self.concealed_from_heroes(reactor) {
                        let (x, y) = moves[index - 1];
                        let name = self.unit_display_name(mover);
                        let enemy = self.unit_display_name(reactor);
                        self.push_log(&format!("{enemy} makes an opportunity attack as {name} tries to leave [{x}, {y}]."), "info", self.current_round());
                    }
                    let oa_before = self.presentation_snapshot();
                    let oa_first_effect = self.effect_counter;
                    let interactive = self.human_controlled_fight(reactor);
                    let f = self.fight.as_mut().unwrap();
                    f.interactive_champion = interactive.then_some(reactor);
                    f.execute_oa_attack(reactor, atk, target);
                    f.interactive_champion = None;
                    let oa_evs = self.fight.as_mut().unwrap().take_web_events();
                    let (oa_moves, oa_blind_tgt) = self.process_action_events(reactor, &oa, None, oa_evs, false);
                    self.record_action(reactor, &oa, None, oa_blind_tgt, oa_before, oa_first_effect, oa_moves, true);
                }
            }
            let stop = {
                let f = self.fight.as_ref().unwrap();
                !f.units[mover].conscious()
                    || (f.units[mover].prone() && (!was_prone || !f.creature_space_rules))
                    || (was_turned && !f.is_turned(mover))
                    || (self.replay_version >= 36 && f.units[mover].is_grappled())
            };
            if self.fight.as_ref().unwrap().units[reactor].champion_movement > 0 {
                let remaining = if stop { Vec::new() } else { oas.map(|(r, i)| (r, i - cursor)).collect() };
                self.interrupted_move = Some(InterruptedMove {
                    champion: reactor, mover, requested: path.to_vec(),
                    moves: if stop { original } else { moves[cursor..].to_vec() }, opportunities: remaining,
                });
                let name = self.unit_display_name(reactor).to_owned();
                self.push_log(&format!("{name} can move up to half speed after the critical hit."), "info", self.current_round());
                return;
            }
            if stop {
                moves.truncate(index);
                break;
            }
        }

        // `move_action.py:159-162`: `MoveAction.resolve` sets `movement = 0` when an OA dropped the mover,
        // BEFORE `MoveAction.resolve` returns and BEFORE `PresentationBattle` captures `before` (`F5.5`)!
        {
            let f = self.fight.as_mut().unwrap();
            if f.units[mover].unconscious() {
                f.units[mover].movement = 0;
            }
        }
        let move_before = self.presentation_snapshot();
        let move_first_effect = self.effect_counter;
        {
            let f = self.fight.as_mut().unwrap();
            f.lapse_cleave(mover);
            f.commit_move_segment(mover, moves[cursor..].to_vec());
            f.expire_timed_conditions();
        }
        let mv_evs = self.fight.as_mut().unwrap().take_web_events();
        let mv_act = Act::Move(path.to_vec());
        let (executed_moves, mv_blind_tgt) = self.process_action_events(mover, &mv_act, None, mv_evs, false);
        self.record_action(mover, &mv_act, None, mv_blind_tgt, move_before, move_first_effect, executed_moves, false);
        if self.replay_version >= 36 && self.fight.as_ref().is_some_and(|f| f.pending_decision.is_none()) && moves.len() >= 2 {
            self.fight.as_mut().unwrap().dispatch_ready_triggers("movement", mover, Some(&moves));
            let r_evs = self.fight.as_mut().unwrap().take_web_events();
            if !r_evs.is_empty() {
                self.process_non_action_events(r_evs);
            }
            if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_none()) {
                self.fight.as_mut().unwrap().dispatch_ready_triggers("becomes_visible", mover, Some(&moves));
                let r_evs2 = self.fight.as_mut().unwrap().take_web_events();
                if !r_evs2.is_empty() {
                    self.process_non_action_events(r_evs2);
                }
            }
        }
    }

    // ------------------------------------------------------------------
    // Event -> Visual Effects + Chronicle Lines
    // ------------------------------------------------------------------

    fn nearest_stench_source(&self, victim: usize) -> usize {
        let f = self.fight.as_ref().unwrap();
        let vpos = f.units[victim].pos;
        let mut best: Option<(i32, usize)> = None;
        for o in 0..f.units.len() {
            if o == victim || f.units[o].t.stench_dc.is_none() || f.units[o].dead() {
                continue;
            }
            let d = f.square_distance(f.units[o].pos, vpos);
            if best.map_or(true, |b| d < b.0) {
                best = Some((d, o));
            }
        }
        best.map_or(victim, |b| b.1)
    }

    fn nearest_cleric(&self, victim: usize) -> usize {
        let f = self.fight.as_ref().unwrap();
        let vpos = f.units[victim].pos;
        let mut best: Option<(i32, usize)> = None;
        for o in 0..f.units.len() {
            if f.units[o].team == 0 && f.units[o].conscious() && self.unit_content(o) == "elion" {
                let d = f.square_distance(f.units[o].pos, vpos);
                if best.map_or(true, |b| d < b.0) {
                    best = Some((d, o));
                }
            }
        }
        best.map_or(victim, |b| b.1)
    }

    fn log_death_save(&mut self, u: usize, outcome: DeathSave, round: i32) {
        let name = self.unit_display_name(u);
        let text = match &outcome {
            DeathSave::Roll { passed, description, stabilized, regained_hp } => {
                let label = if *passed { "death save" } else { "death fail" };
                let suffix = if self.replay_version >= 29 {
                    if *regained_hp {
                        " — regains 1 HP!"
                    } else if *stabilized {
                        " — stabilizes!"
                    } else {
                        ""
                    }
                } else {
                    ""
                };
                format!("{name}: {label} {description}.{suffix}")
            }
            DeathSave::Damage { .. } if self.replay_version < 4 => format!("{name}: death fail ."),
            DeathSave::Damage { failures: 2 } => format!("{name} takes a critical hit: 2 death-save failures."),
            DeathSave::Damage { .. } => format!("{name} takes damage while unconscious: 1 death-save failure."),
        };
        self.push_log(&text, "info", round);
        if self.replay_version >= 32 {
            if let DeathSave::Roll { passed, description, stabilized, regained_hp } = outcome {
                let unit = &self.fight.as_ref().unwrap().units[u];
                let label = if regained_hp { "BACK TO 1 HP" } else if stabilized { "STABLE" }
                    else if unit.dead() { "DEAD" } else if passed { "DEATH SAVE PASSED" }
                    else { "DEATH SAVE FAILED" };
                let effect = json!({
                    "type": "attack", "style": "touch", "variant": "death_save_roll", "amount": 0,
                    "outcome": if passed { "hit" } else { "miss" }, "text": label, "subline": description,
                    "source_id": unit.id, "target_id": unit.id,
                    "source": {"x": unit.pos.0, "y": unit.pos.1}, "target": {"x": unit.pos.0, "y": unit.pos.1},
                });
                self.push_effect(effect.as_object().unwrap().clone());
            }
        }
    }

    /// Process events emitted by Ready trigger dispatches so released attacks,
    /// spells, and moves log their full hit/miss/damage/save lines and timeline entries.
    fn process_ready_events(&mut self, evs: Vec<WebEv>) {
        if evs.is_empty() {
            return;
        }
        let mut split_indices: Vec<usize> = evs
            .iter()
            .enumerate()
            .filter_map(|(i, e)| matches!(e, WebEv::ReadyFired { .. }).then_some(i))
            .collect();
        if split_indices.is_empty() {
            self.process_non_action_events(evs);
            return;
        }
        split_indices.push(evs.len());
        let mut iter = evs.into_iter().enumerate().peekable();
        // Any non-Ready events before the first ReadyFired
        let first_idx = split_indices[0];
        if first_idx > 0 {
            let mut prefix = Vec::with_capacity(first_idx);
            while let Some(&(i, _)) = iter.peek() {
                if i >= first_idx { break; }
                prefix.push(iter.next().unwrap().1);
            }
            self.process_non_action_events(prefix);
        }
        for win in split_indices.windows(2) {
            let end_idx = win[1];
            let mut seg = Vec::new();
            while let Some(&(i, _)) = iter.peek() {
                if i >= end_idx { break; }
                seg.push(iter.next().unwrap().1);
            }
            if seg.is_empty() {
                continue;
            }
            let (readier, trigger_unit, prepared_key) = match &seg[0] {
                WebEv::ReadyFired { actor, trigger_unit, prepared_key } => (*actor, *trigger_unit, prepared_key.clone()),
                _ => {
                    self.process_non_action_events(seg);
                    continue;
                }
            };
            let synth_act = if let Some(rest) = prepared_key.strip_prefix("atk:") {
                let atk = rest.split(':').next().and_then(|s| s.parse::<usize>().ok()).unwrap_or(0);
                Act::Attack { atk, target: trigger_unit, reaction: true }
            } else if let Some(rest) = prepared_key.strip_prefix("spell:") {
                let mut parts = rest.split(':');
                let sp_key = parts.next().unwrap_or("");
                let lv = parts.next().and_then(|s| s.parse::<i32>().ok()).unwrap_or(0);
                if let Some(sp) = SpellId::from_key(sp_key) {
                    let point = self.fight.as_ref().and_then(|f| f.units.get(trigger_unit).map(|u| u.pos));
                    Act::Spell(Box::new(Cast {
                        spell: sp,
                        at_level: lv,
                        free: true,
                        targets: vec![trigger_unit],
                        multi: false,
                        point,
                        mm: None,
                        heightened_target: None,
                        dt: None,
                        cmd: None, hex_ability: None,
                    }))
                } else {
                    Act::Attack { atk: 0, target: trigger_unit, reaction: true }
                }
            } else {
                Act::Move(Vec::new())
            };
            let before = self.presentation_snapshot();
            let first_effect = self.effect_counter;
            let (moves, blind_tgt) = self.process_action_events(readier, &synth_act, None, seg, false);
            self.record_action(readier, &synth_act, None, blind_tgt, before, first_effect, moves, true);
        }
    }

    fn process_non_action_events(&mut self, evs: Vec<WebEv>) {
        for ev in evs {
            match ev {
                WebEv::RageEnded { target } => {
                    if !self.concealed_from_heroes(target) {
                        let who = self.unit_display_name(target);
                        self.push_log(&format!("{who}’s Rage ends."), "status", self.current_round());
                    }
                }
                WebEv::Initiative { u, roll_total } => {
                    let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                    self.initiative_rolls.insert(uid, roll_total);
                }
                WebEv::StenchSave { source, victim, victim_pos, total, dc, passed } => {
                    let ghast = if self.replay_version >= 6 { source } else { self.nearest_stench_source(victim) };
                    let hide_ghast = self.replay_version >= 19
                        && self.concealed_from_heroes(ghast)
                        && !self.concealed_from_heroes(victim);
                    if self.replay_version >= 6 {
                        let who = self.unit_display_name(victim);
                        let name = if hide_ghast { "something unseen" } else { self.unit_display_name(ghast) };
                        let result = if passed { "succeeds" } else { "fails" };
                        let effect = if passed { "immune to this Stench for 24 hours" } else { "Poisoned until the start of its next turn" };
                        self.push_log(&format!("{who} {result} on the Constitution save against {name}'s Stench ({total} vs DC {dc}) and is {effect}."), "status", self.current_round());
                    }
                    let (src_id, sp, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[ghast].id.clone(), f.units[ghast].pos, f.units[victim].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("undead"));
                    m.insert("variant".into(), json!("stench"));
                    m.insert("source_id".into(), if hide_ghast { Value::Null } else { json!(src_id) });
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if passed { "RESISTS STENCH" } else { "POISONED" }));
                    let eff_src = if hide_ghast { victim_pos } else { sp };
                    m.insert("source".into(), json!({"x": eff_src.0, "y": eff_src.1}));
                    m.insert("target".into(), json!({"x": victim_pos.0, "y": victim_pos.1}));
                    if let Some(eff) = self.push_effect(m) {
                        self.pending_effects.push(eff);
                    }
                }
                WebEv::IncorporealDamage { target, roll, applied, round } => {
                    if !self.concealed_from_heroes(target) {
                        let name = self.unit_display_name(target);
                        self.push_log(&format!("{name} ends its turn inside a wall and takes {applied} force damage (d10({roll}) = {roll})."), "damage", round);
                    }
                }
                WebEv::DeathSave { u, outcome, round } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        self.log_death_save(u, outcome, round);
                    }
                }
                WebEv::Died { u, pos, monster, reason } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                        continue;
                    }
                    if monster {
                        let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("touch"));
                        m.insert("variant".into(), json!("dissolve"));
                        m.insert("source_id".into(), json!(uid));
                        m.insert("target_id".into(), json!(uid));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!(" "));
                        m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                        m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                        if let Some(eff) = self.push_effect(m) {
                            self.pending_effects.push(eff);
                        }
                    }
                    let r = self.current_round();
                    let name = self.unit_display_name(u).to_string();
                    let msg = match reason.filter(|_| self.replay_version >= 29) {
                        Some(why) => format!("{name} falls dead ({why})."),
                        None => format!("{name} falls dead."),
                    };
                    self.push_log(&msg, "end", r);
                }
                WebEv::TurnEnded { u, reason } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        let r = self.current_round();
                        let name = self.unit_display_name(u).to_string();
                        self.push_log(&format!("{name} recovers from being turned ({reason})."), "info", r);
                    }
                }
                WebEv::BardicInspirationSpent { target, pos, roll, old_total, new_total, threshold, succeeded, roll_kind } => {
                    let r = self.current_round();
                    let who = self.unit_display_name(target).to_string();
                    let outcome = if succeeded { "turning the failure into a success" } else { "still falling short" };
                    let gap = (threshold - old_total).max(1);
                    self.push_log(
                        &format!("{who} auto-triggers Bardic Inspiration on {roll_kind} (missed by {gap} ≤ 6): +1d6({roll}) raises {old_total} to {new_total} vs {threshold}, {outcome}."),
                        "status",
                        r,
                    );
                    let uid = self.fight.as_ref().unwrap().units[target].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("buff"));
                    m.insert("variant".into(), json!("bardic_inspiration"));
                    m.insert("source_id".into(), json!(uid));
                    m.insert("target_id".into(), json!(uid));
                    m.insert("outcome".into(), json!(if succeeded { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(format!("INSPIRED +{roll}")));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    if let Some(eff) = self.push_effect(m) {
                        self.pending_effects.push(eff);
                    }
                }
                WebEv::VileAppearanceSave { source, victim, dc, passed, roll_fmt } if self.replay_version >= 29 => {
                    if self.concealed_from_heroes(victim) {
                        continue;
                    }
                    let r = self.current_round();
                    let who = self.unit_display_name(victim).to_string();
                    let src_name = if self.concealed_from_heroes(source) {
                        "something unseen".to_string()
                    } else {
                        self.unit_display_name(source).to_string()
                    };
                    let verb = if passed { "succeeds on" } else { "fails" };
                    let effect = if passed {
                        "and is immune to its Vile Appearance for 24 hours"
                    } else {
                        "and is Frightened until the start of its next turn"
                    };
                    self.push_log(
                        &format!("{who} {verb} its WIS save ({roll_fmt} vs DC {dc}) against {src_name}'s Vile Appearance {effect}."),
                        if passed { "miss" } else { "status" },
                        r,
                    );
                }
                WebEv::LuringSongRepeatSave { tgt, harpy, dc, passed, roll_fmt } if self.replay_version >= 29 => {
                    if self.concealed_from_heroes(tgt) {
                        continue;
                    }
                    let r = self.current_round();
                    let who = self.unit_display_name(tgt).to_string();
                    let hname = if self.concealed_from_heroes(harpy) {
                        "something unseen".to_string()
                    } else {
                        self.unit_display_name(harpy).to_string()
                    };
                    let verb = if passed { "succeeds on" } else { "fails" };
                    let effect = if passed {
                        "and breaks free (immune for 24 hours)"
                    } else {
                        "and remains Charmed and Incapacitated"
                    };
                    self.push_log(
                        &format!("{who} {verb} its WIS save ({roll_fmt} vs DC {dc}) against {hname}'s Luring Song {effect}."),
                        if passed { "info" } else { "status" },
                        r,
                    );
                }
                WebEv::CharmEnded { target, source } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(target) {
                        let r = self.current_round();
                        let tname = self.unit_display_name(target).to_string();
                        let sname = if self.concealed_from_heroes(source) { "something unseen".to_string() } else { self.unit_display_name(source).to_string() };
                        self.push_log(&format!("{tname} is no longer Charmed by {sname}."), "info", r);
                    }
                }
                WebEv::SanctuaryEnded { target } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(target) {
                        let r = self.current_round();
                        let tname = self.unit_display_name(target).to_string();
                        self.push_log(&format!("{tname}'s Sanctuary ends."), "status", r);
                    }
                }
                WebEv::DeathBurstUse { src } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(src) {
                        let r = self.current_round();
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} erupts in a Death Burst!"), "hit", r);
                    }
                }
                WebEv::DeathBurstTarget { src, tgt, save, save_info, dt, dmg_roll_fmt, applied_damage, resisted, immune, vulnerable, .. } if self.replay_version >= 29 => {
                    if self.concealed_from_heroes(tgt) {
                        continue;
                    }
                    let r = self.current_round();
                    let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                    let tgt_name = self.unit_display_name(tgt).to_string();
                    let verb = match save {
                        SaveOutcome::Made => "makes its save",
                        SaveOutcome::Failed => "fails its save",
                        SaveOutcome::AutomaticFailure => "automatically fails its save",
                    };
                    let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                    let dmg_note = dt.map(|ty| {
                        let roll = dmg_roll_fmt.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                        let mod_note = if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 34 && vulnerable { " (vulnerable)" } else { "" };
                        format!(" and takes {applied_damage} {} damage{roll}{mod_note}", ty.name())
                    }).unwrap_or_default();
                    self.push_log(
                        &format!("{tgt_name} {verb}{sinfo} against {src_name}'s Death Burst{dmg_note}."),
                        if applied_damage > 0 { "hit" } else { "miss" },
                        r,
                    );
                }
                WebEv::PfegWarded { tgt, src, condition } if self.replay_version >= 34 => {
                    if !self.concealed_from_heroes(tgt) {
                        let r = self.current_round();
                        let tname = self.unit_display_name(tgt).to_string();
                        let sname = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        self.push_log(&format!("{tname}'s Protection from Evil and Good wards off {condition} from {sname}."), "info", r);
                    }
                }
                WebEv::RechargeRoll { src, ability, roll, min_roll, recharged } if self.replay_version >= 34 => {
                    if !self.concealed_from_heroes(src) {
                        let r = self.current_round();
                        let name = self.unit_display_name(src).to_string();
                        let outcome = if recharged { "recharged!" } else { "still spent." };
                        self.push_log(&format!("{name} rolls d6({roll}) to recharge {ability} (needs {min_roll}+) — {outcome}"), "info", r);
                    }
                }
                _ => {}
            }
        }
    }

    fn effect_style_for(&self, action_src: usize, act: &Act, ev_src: usize, attack_name: &str, spell_style: Option<&str>, ranged_weapon: bool) -> &'static str {
        let own_spell = action_src == ev_src
            && matches!(act, Act::Spell(_) | Act::DragonsBreathExhale | Act::SpiritualWeaponAttack { .. } | Act::DivineSpark { .. });
        if !own_spell {
            match attack_name {
                "rotting_fist" => return "rotting_fist",
                "dreadful_glare" => return "dreadful_glare",
                _ => {}
            }
        }
        if own_spell {
            let key = match act {
                Act::Spell(c) => c.spell.key(),
                Act::DragonsBreathExhale => "dragons_breath_exhale",
                Act::SpiritualWeaponAttack { .. } => "spiritual_weapon_attack",
                Act::DivineSpark { .. } => "divine_spark",
                _ => "",
            };
            return match key {
                "firebolt" => "firebolt",
                "scorching_ray" => "scorching_ray",
                "magic_missile" => "magic_missile",
                "sorcerous_burst" => "sorcerous_burst",
                "sacred_flame" => "sacred_flame",
                "guiding_bolt" => "guiding_bolt",
                "divine_spark" => "divine_spark",
                "fireball" if self.replay_version >= 32 => "fireball_burst",
                "burning_hands" | "fireball" => "burning_hands",
                "thunderwave" => "thunderwave",
                "lightning_bolt" if self.replay_version >= 32 => "lightning",
                "shatter" | "lightning_bolt" => "shatter",
                "ice_knife" if self.replay_version >= 32 => "ice_knife",
                "shocking_grasp" | "call_lightning" if self.replay_version >= 32 => "lightning",
                "hypnotic_pattern" => "faerie_fire",
                "acid_splash" => "acid_splash",
                "dragons_breath_exhale" => "dragons_breath",
                "chromatic_orb" => "chromatic_orb",
                "ray_of_frost" => "ray_of_frost",
                "ray_of_sickness" if self.replay_version >= 20 => "ray_of_sickness",
                "faerie_fire" => "faerie_fire",
                "see_invisibility" => "see_invisibility",
                "vicious_mockery" => "vicious_mockery",
                "starry_wisp" => "starry_wisp",
                "poison_spray" => "poison_spray",
                "spiritual_weapon" | "spiritual_weapon_attack" => "spiritual_weapon",
                "command" => "command",
                _ => "generic",
            };
        }
        if self.replay_version >= 38 {
            match attack_name {
                "unarmed_attack" => return "punch",
                "flurry_of_blows" | "flurry_kick" => return "kick",
                _ => {}
            }
        }
        if self.replay_version >= 32 {
            match attack_name {
                "produce_flame" => return "firebolt",
                "call_lightning" => return "lightning",
                "lands_aid" => return "lands_aid",
                "mockery" => return "vicious_mockery",
                "death_glare" => return "dreadful_glare",
                "steam_breath" => return "steam",
                "shock" => return "lightning",
                _ => {}
            }
        }
        match attack_name {
            "life_drain" => "life_drain",
            "necrotic_sword" | "necrotic_bow" => "necrotic",
            "draining_swipe" => "draining_swipe",
            "burning_hands" => "burning_hands",
            "thunderwave" => "thunderwave",
            "shatter" => "shatter",
            "acid_splash" => "acid_splash",
            "sacred_flame" => "sacred_flame",
            "guiding_bolt" => "guiding_bolt",
            "chromatic_orb" => "chromatic_orb",
            _ => {
                if let Some(s) = spell_style {
                    match s {
                        "spiritual_weapon" => "spiritual_weapon",
                        _ => if ranged_weapon { "arrow" } else { "slash" },
                    }
                } else if ranged_weapon {
                    "arrow"
                } else {
                    "slash"
                }
            }
        }
    }

    fn square_radius_cells(&self, center: Pos, radius: i32) -> Vec<Pos> {
        let f = self.fight.as_ref().unwrap();
        let (x0, y0) = center;
        let mut cells = Vec::new();
        for x in (x0 - radius).max(0)..=(x0 + radius).min(f.grid.w - 1) {
            for y in (y0 - radius).max(0)..=(y0 + radius).min(f.grid.h - 1) {
                cells.push((x, y));
            }
        }
        cells
    }

    fn action_area_info(&self, src: usize, act: &Act, exhale_aim: Option<Pos>) -> Option<(Pos, Vec<[i32; 2]>)> {
        let f = self.fight.as_ref()?;
        let origin = f.units[src].pos;
        match act {
            Act::LandsAid { center, .. } => {
                let sq = f.squares_in_radius(*center, 10, true);
                if sq.is_empty() {
                    None
                } else {
                    Some((*center, sq.into_iter().map(|(x, y)| [x, y]).collect()))
                }
            }
            Act::DragonsBreathExhale => {
                let aim = exhale_aim?;
                let sq = f.squares_in_cone(origin, aim, 3, true);
                if sq.is_empty() {
                    None
                } else {
                    Some((aim, sq.into_iter().map(|(x, y)| [x, y]).collect()))
                }
            }
            Act::NpcAreaAbility { idx, target } if self.replay_version >= 32 => {
                let def = &f.units[src].t.area_abilities[*idx];
                let aim = target.unwrap_or(origin);
                let cells = if matches!(def.shape, "radius" | "self" | "emanation") {
                    f.squares_in_radius(origin, def.range, true)
                } else {
                    f.squares_in_cone(origin, aim, (def.range / 5).max(1), true)
                };
                Some((aim, cells.into_iter().map(|(x, y)| [x, y]).collect()))
            }
            Act::CallLightningBolt { center } if self.replay_version >= 32 => {
                let cells = self.square_radius_cells(*center, 1).into_iter().map(|(x, y)| [x, y]).collect();
                Some((*center, cells))
            }
            Act::Spell(c) => {
                let p = c.point.or_else(|| {
                    if self.replay_version >= 32 && c.spell == SpellId::IceKnife {
                        c.targets.first().map(|&t| f.units[t].pos)
                    } else { None }
                })?;
                let sq = match c.spell {
                    SpellId::BurningHands => f.squares_in_cone(origin, p, 3, true),
                    SpellId::Thunderwave => f.cube_squares(origin, p, 3),
                    SpellId::AcidSplash => f.squares_in_radius(p, 5, true),
                    SpellId::Shatter => f.squares_in_radius(p, 10, true),
                    SpellId::FaerieFire => f.faerie_fire_squares(p),
                    SpellId::Fireball if self.replay_version >= 32 => f.squares_in_radius(p, 20, true),
                    SpellId::LightningBolt if self.replay_version >= 32 => f.squares_in_line(origin, p, 100, 5),
                    SpellId::HypnoticPattern if self.replay_version >= 32 => f.cube_area_squares(p, 30),
                    SpellId::Entangle if self.replay_version >= 32 => f.entangle_squares(p),
                    SpellId::FogCloud if self.replay_version >= 32 => self.square_radius_cells(p, 4 * c.at_level.max(1)),
                    SpellId::SpikeGrowth | SpellId::Silence if self.replay_version >= 40 => {
                        f.squares_in_radius(p, 20, false)
                    }
                    SpellId::CallLightning | SpellId::Sleep | SpellId::IceKnife if self.replay_version >= 32 => {
                        self.square_radius_cells(p, 1)
                    }
                    _ => return None,
                };
                if sq.is_empty() {
                    None
                } else {
                    Some((p, sq.into_iter().map(|(x, y)| [x, y]).collect()))
                }
            }
            _ => None,
        }
    }

    fn process_action_events(
        &mut self,
        action_src: usize,
        act: &Act,
        exhale_aim: Option<Pos>,
        evs: Vec<WebEv>,
        was_hidden: bool,
    ) -> (Vec<Value>, Option<usize>) {
        let round = self.current_round();
        let mut moves = Vec::new();
        let mut blind_hit_target = None;
        let mut last_hit_effect_id: HashMap<usize, i64> = HashMap::new();
        let mut area_attached = false;
        let area_data = self.action_area_info(action_src, act, exhale_aim);
        let hidden_actor = self.replay_version >= 19 && self.concealed_from_heroes(action_src);

        // Action-level chronicle events (`dodge`, `dash`, `stand`)
        if !hidden_actor {
            match act {
                Act::Dash => {
                    let who = self.unit_display_name(action_src).to_string();
                    self.push_log(&format!("{who} uses Dash."), "info", round);
                }
                Act::Dodge => {
                    let who = self.unit_display_name(action_src).to_string();
                    self.push_log(&format!("{who} uses Dodge."), "info", round);
                }
                Act::Stand => {
                    let who = self.unit_display_name(action_src).to_string();
                    self.push_log(&format!("{who} stands up."), "info", round);
                }
                _ => {}
            }
        }

        // Magic Missile's darts strike simultaneously. Show every dart before a resulting fall.
        let evs = if self.replay_version >= 6 && matches!(act, Act::Spell(c) if c.spell == SpellId::MagicMissile) {
            let (mut darts, consequences): (Vec<_>, Vec<_>) = evs.into_iter().partition(|e|
                !matches!(e, WebEv::Died { .. } | WebEv::Unconscious { .. } | WebEv::DeathSave { .. }));
            darts.extend(consequences);
            darts
        } else if self.replay_version >= 29 && matches!(act, Act::TurnUndead) {
            // Show each target's TurnUndeadSave before its Turned line.
            let mut reordered = Vec::with_capacity(evs.len());
            let mut deferred_turned: Vec<WebEv> = Vec::new();
            for e in evs {
                match e {
                    WebEv::Turned { .. } => deferred_turned.push(e),
                    WebEv::TurnUndeadSave { target, .. } => {
                        reordered.push(e);
                        let mut i = 0;
                        while i < deferred_turned.len() {
                            if matches!(deferred_turned[i], WebEv::Turned { target: t, .. } if t == target) {
                                reordered.push(deferred_turned.remove(i));
                            } else {
                                i += 1;
                            }
                        }
                    }
                    other => reordered.push(other),
                }
            }
            reordered.extend(deferred_turned);
            reordered
        } else { evs };
        for ev in evs {
            match ev {
                WebEv::RageEnded { target } => {
                    if !self.concealed_from_heroes(target) {
                        let who = self.unit_display_name(target);
                        self.push_log(&format!("{who}’s Rage ends."), "status", self.current_round());
                    }
                }
                WebEv::HiddenFound { target } => {
                    let who = self.unit_display_name(target);
                    self.push_log(&format!("{who} is spotted and loses Hidden."), "status", round);
                }
                WebEv::HideResult { actor, total, seen } if self.replay_version >= 6 => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(actor) {
                        if !was_hidden {
                            // The creature was visible before this action and the heroes just
                            // watched it slip out of sight (without revealing its Stealth roll).
                            let who = self.unit_display_name(actor).to_string();
                            self.push_log_raw(&format!("{who} attempts to hide, and slips out of sight."), "status", round);
                        }
                    } else if !(self.replay_version >= 19 && was_hidden) {
                        let who = self.unit_display_name(actor).to_string();
                        let result = if self.replay_version >= 36 {
                            if seen {
                                "fails — an enemy can see the attempt".to_string()
                            } else if total < 15 {
                                "fails — the check falls short".to_string()
                            } else {
                                format!("{who} is hidden")
                            }
                        } else if seen {
                            "an enemy can see the attempt".to_string()
                        } else if total < 15 {
                            "the check falls short".to_string()
                        } else {
                            "the creature is hidden".to_string()
                        };
                        self.push_log(&format!("{who} attempts to hide (Stealth {total} vs DC 15), and {result}."), "status", round);
                    }
                }
                WebEv::SapApplied { source, target } if self.replay_version >= 6 => {
                    let name = self.unit_display_name(target);
                    let who = self.unit_display_name(source);
                    self.push_log(&format!("{who}'s Sap gives {name} Disadvantage on its next attack roll before {who}'s next turn."), "status", round);
                }
                WebEv::EmpoweredReroll { caster, sides, old, new } if self.replay_version >= 6 => {
                    let who = self.unit_display_name(caster);
                    self.push_log(&format!("{who} uses Empowered Spell to reroll a d{sides} from {old} to {new}."), "spell", round);
                }
                WebEv::Redirected { boss, ally } if self.replay_version >= 3 => {
                    let text = format!("{} uses Redirect Attack. {} becomes the target.",
                                       self.unit_display_name(boss), self.unit_display_name(ally));
                    self.push_log(&text, "info", round);
                }
                WebEv::BlindHitTarget { target } => {
                    blind_hit_target = Some(target);
                }
                WebEv::BlindMiss { src, src_pos, square, attack_name, ranged_weapon, atk_roll_fmt }
                    if self.replay_version >= 19 =>
                {
                    let src_name = self.unit_display_name(src).to_string();
                    let pretty_atk = attack_name.replace('_', " ");
                    let cell = cell_label(square);
                    let _ = atk_roll_fmt;
                    self.push_log(&format!("{src_name}: {pretty_atk} misses at {cell}."), "miss", round);
                    let style = self.effect_style_for(action_src, act, src, attack_name, None, ranged_weapon);
                    let src_id = self.fight.as_ref().unwrap().units[src].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(null));
                    m.insert("style".into(), json!(style));
                    m.insert("outcome".into(), json!("miss"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("MISS"));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": square.0, "y": square.1}));
                    m.insert("attack".into(), json!(attack_name));
                    self.push_effect(m);
                }
                WebEv::SavageRoll { source, sides, kept, discarded } => {
                    let who = self.unit_display_name(source);
                    let show = |dice: &[i32]| crate::web_events::fmt_dice_roll(sides, dice, 0, false, dice.iter().sum());
                    self.push_log(&format!("{who} uses Savage Attacker. Kept {}, discarded {}.", show(&kept), show(&discarded)), "info", round);
                }
                WebEv::LifeDrainMaximum { target, before, after } => {
                    let who = self.unit_display_name(target);
                    self.push_log(&format!("Life Drain reduces {who}'s maximum HP from {before} to {after}."), "status", round);
                }
                WebEv::RayAtCorpse { src, target } => {
                    let caster = self.unit_display_name(src);
                    let name = self.unit_display_name(target);
                    self.push_log(&format!("{caster}'s next Scorching Ray strikes {name}, who is already dead."), "info", round);
                }
                WebEv::SpellRayRetarget { src, from, to } if self.replay_version >= 35 => {
                    let who = self.unit_display_name(src);
                    let old_name = self.unit_display_name(from);
                    let new_name = self.unit_display_name(to);
                    self.push_log(
                        &format!("{who}'s Scorching Ray retargets from fallen {old_name} to {new_name}."),
                        "spell",
                        round,
                    );
                }
                WebEv::SpellRayRetarget { .. } => {}
                WebEv::WildShape { u, pos, form, temp_hp } => {
                    self.push_wild_shape_effect(u, pos, Some((&form, temp_hp)));
                }
                WebEv::WildShapeRevert { u, pos, involuntary } => {
                    self.push_wild_shape_effect(u, pos, None);
                    if self.replay_version >= 35 && involuntary && !self.concealed_from_heroes(u) {
                        let who = self.unit_display_name(u);
                        self.push_log(&format!("{who} reverts from Wild Shape."), "status", round);
                    }
                }
                WebEv::RelentlessEndurance { u, pos } if self.replay_version >= 35 => {
                    if !self.concealed_from_heroes(u) {
                        let who = self.unit_display_name(u).to_string();
                        self.push_log(&format!("{who} drops to 1 HP instead (Relentless Endurance)."), "status", round);
                        let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("buff"));
                        m.insert("variant".into(), json!("relentless_endurance"));
                        m.insert("source_id".into(), json!(uid));
                        m.insert("target_id".into(), json!(uid));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!("RELENTLESS ENDURANCE"));
                        m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                        m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                        self.push_effect(m);
                    }
                }
                WebEv::UncannyDodge { tgt, src, before, after } if self.replay_version >= 35 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt);
                        let att = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        self.push_log(
                            &format!("{who} uses Uncanny Dodge (Reaction) against {att}, halving the damage from {before} to {after}."),
                            "status",
                            round,
                        );
                    }
                }
                WebEv::HomunculusBiteSave { src, tgt, dc, total, passed, fail_by_5, unconscious_applied } if self.replay_version >= 35 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt);
                        let att = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        if passed {
                            self.push_log(&format!("{who} makes its CON save ({total} vs DC {dc}) against {att}'s bite venom."), "miss", round);
                        } else if fail_by_5 && unconscious_applied {
                            self.push_log(&format!("{who} fails its CON save by 5 or more ({total} vs DC {dc}) against {att}'s bite venom and is Poisoned and Unconscious (wakes on damage)."), "status", round);
                        } else {
                            self.push_log(&format!("{who} fails its CON save ({total} vs DC {dc}) against {att}'s bite venom and is Poisoned."), "status", round);
                        }
                    }
                }
                WebEv::CunningStrikeResult { src, tgt, strike, dc, save_total, passed, immune, withdraw_ft } if self.replay_version >= 35 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(src);
                        let foe = self.unit_display_name(tgt);
                        if strike == "Withdraw" {
                            self.push_log(&format!("{who} uses Cunning Strike: Withdraw (up to {withdraw_ft} ft without provoking Opportunity Attacks)."), "status", round);
                        } else if immune {
                            self.push_log(&format!("{foe} is immune to {who}'s Cunning Strike ({strike})."), "miss", round);
                        } else if let Some(tot) = save_total {
                            let ab = if strike == "Trip" { "DEX" } else { "CON" };
                            let eff = if strike == "Trip" { "falls Prone" } else { "is Poisoned" };
                            if passed {
                                self.push_log(&format!("{foe} makes its {ab} save ({tot} vs DC {dc}) against {who}'s Cunning Strike ({strike})."), "miss", round);
                            } else {
                                self.push_log(&format!("{foe} fails its {ab} save ({tot} vs DC {dc}) against {who}'s Cunning Strike ({strike}) and {eff}."), "status", round);
                            }
                        }
                    }
                }
                WebEv::SleepImmune { src, tgt, reason } if self.replay_version >= 35 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt);
                        let caster = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        self.push_log(&format!("{who} automatically succeeds on its save against {caster}'s Sleep ({reason})."), "miss", round);
                    }
                }
                WebEv::RepeatConditionSave { tgt, spell, ability, dc, total, passed, ended, next_effect } if self.replay_version >= 35 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt);
                        let ab = match ability {
                            crate::content::Ability::Str => "STR", crate::content::Ability::Dex => "DEX", crate::content::Ability::Con => "CON",
                            crate::content::Ability::Int => "INT", crate::content::Ability::Wis => "WIS", crate::content::Ability::Cha => "CHA",
                        };
                        if passed && ended {
                            self.push_log(&format!("{who} makes its end-of-turn {ab} save ({total} vs DC {dc}) and shakes off {spell}."), "status", round);
                        } else if let Some(eff) = next_effect {
                            self.push_log(&format!("{who} fails its end-of-turn {ab} save ({total} vs DC {dc}) against {spell} and becomes {eff}."), "status", round);
                        } else {
                            self.push_log(&format!("{who} fails its end-of-turn {ab} save ({total} vs DC {dc}) against {spell}."), "info", round);
                        }
                    }
                }
                WebEv::RelentlessEndurance { .. }
                | WebEv::UncannyDodge { .. }
                | WebEv::HomunculusBiteSave { .. }
                | WebEv::CunningStrikeResult { .. }
                | WebEv::SleepImmune { .. }
                | WebEv::RepeatConditionSave { .. } => {}
                WebEv::FirstAid { src, tgt, src_pos, tgt_pos, roll_fmt, dc, success } => {
                    let who = self.unit_display_name(src).to_string();
                    let ally = self.unit_display_name(tgt).to_string();
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    if success {
                        self.push_log(&format!("{who} stabilizes {ally} with First Aid (Medicine {roll_fmt} vs DC {dc})."), "status", round);
                    } else {
                        self.push_log(&format!("{who} fails to stabilize {ally} with First Aid (Medicine {roll_fmt} vs DC {dc})."), "miss", round);
                    }
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if success { "heal" } else { "touch" }));
                    m.insert("variant".into(), json!("first_aid"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!(if success { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if success { "STABILIZED" } else { "FIRST AID FAILED" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::EscapeGrapple { src, grappler, src_pos, grappler_pos: _, skill, roll_fmt, dc_text, success } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(src) { continue; }
                    let who = self.unit_display_name(src).to_string();
                    let foe = self.unit_display_name(grappler).to_string();
                    let src_id = self.fight.as_ref().unwrap().units[src].id.clone();
                    if success {
                        self.push_log(&format!("{who} escapes {foe}'s grapple ({skill} {roll_fmt} vs {dc_text})."), "status", round);
                    } else {
                        self.push_log(&format!("{who} fails to escape {foe}'s grapple ({skill} {roll_fmt} vs {dc_text})."), "miss", round);
                    }
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if success { "buff" } else { "touch" }));
                    m.insert("variant".into(), json!("escape_grapple"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(src_id));
                    m.insert("outcome".into(), json!(if success { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if success { "ESCAPED" } else { "GRAPPLED" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    self.push_effect(m);
                }
                WebEv::BreakFree { src, src_pos, roll_fmt, dc, success } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(src) { continue; }
                    let who = self.unit_display_name(src).to_string();
                    let src_id = self.fight.as_ref().unwrap().units[src].id.clone();
                    if success {
                        self.push_log(&format!("{who} breaks free from restraint (Athletics {roll_fmt} vs DC {dc})."), "status", round);
                    } else {
                        self.push_log(&format!("{who} fails to break free from restraint (Athletics {roll_fmt} vs DC {dc})."), "miss", round);
                    }
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if success { "buff" } else { "touch" }));
                    m.insert("variant".into(), json!("break_free"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(src_id));
                    m.insert("outcome".into(), json!(if success { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if success { "BROKE FREE" } else { "RESTRAINED" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    self.push_effect(m);
                }
                WebEv::AttackOutcome {
                    src,
                    tgt,
                    src_pos,
                    tgt_pos,
                    attack_name,
                    spell_style,
                    ranged_weapon,
                    hit,
                    crit,
                    reaction,
                    save,
                    save_info,
                    dt,
                    raw_damage,
                    applied_damage,
                    resisted,
                    immune,
                    vulnerable,
                    rage_bonus,
                    atk_roll_fmt,
                    dmg_roll_fmt,
                } => {
                    if self.replay_version < 29 && hit && save == Some(SaveOutcome::Failed) && dt.is_none() {
                        continue;
                    }
                    let src_name = self.unit_display_name(src).to_string();
                    let tgt_name = tgt.map(|t| self.unit_display_name(t).to_string()).unwrap_or_else(|| "creature".to_string());
                    let hide_tgt = self.replay_version >= 19
                        && tgt.is_some_and(|t| self.concealed_from_heroes(t))
                        && !self.concealed_from_heroes(src);
                    let pretty_atk = if self.replay_version >= 7 && spell_style.is_some() {
                        self.spell_display_name(spell_style.unwrap())
                    } else if self.replay_version >= 36 {
                        present_text::title_words(attack_name)
                    } else { attack_name.replace('_', " ") };
                    let check = atk_roll_fmt.as_deref().map(|r| format!(" (attack {r})")).unwrap_or_default();
                    let mod_note = if self.replay_version >= 29 {
                        if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 34 && vulnerable { " (vulnerable)" } else { "" }
                    } else { "" };
                    let current_text = self.replay_version >= 4;
                    if let Some(result) = save.filter(|_| current_text) {
                        let verb = match result {
                            SaveOutcome::Made => "makes its save",
                            SaveOutcome::Failed => "fails its save",
                            SaveOutcome::AutomaticFailure => "automatically fails its save",
                        };
                        let sinfo = if self.replay_version >= 29 {
                            save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default()
                        } else {
                            String::new()
                        };
                        let name = if self.replay_version >= 32 && attack_name == "lands_aid" {
                            "Land's Aid".to_string()
                        } else if self.replay_version >= 29 && spell_style.is_some() {
                            self.spell_display_name(spell_style.unwrap())
                        } else {
                            present_text::title_words(attack_name.trim_start_matches("spell."))
                        };
                        let damage = dt.map(|ty| {
                            let roll = dmg_roll_fmt.as_deref().map(|r| format!(" ({r})")).unwrap_or_default();
                            if self.replay_version >= 36 && resisted && !immune && raw_damage > applied_damage && matches!(result, SaveOutcome::Made) {
                                format!(" and takes {applied_damage} {} damage{roll} (half on save, then resisted)", ty.name())
                            } else {
                                format!(" and takes {applied_damage} {} damage{roll}{mod_note}", ty.name())
                            }
                        }).unwrap_or_default();
                        let potent = self.replay_version >= 15 && matches!(result, SaveOutcome::Made)
                            && matches!(spell_style, Some("acid_splash" | "sacred_flame"))
                            && self.fight.as_ref().unwrap().units[src].t.potent_cantrip && dt.is_some();
                        let feature = if potent { " (Potent Cantrip)" } else { "" };
                        let subject = if hide_tgt { "Something unseen" } else { tgt_name.as_str() };
                        self.push_log(&format!("{subject} {verb}{sinfo} against {src_name}'s {name}{damage}{feature}."), if hit { "hit" } else { "miss" }, round);
                    } else if !hit && dt.is_some() && self.replay_version >= 7 {
                        let damage_type = dt.unwrap().name();
                        let roll = dmg_roll_fmt.as_deref().unwrap_or("");
                        let target_label = if hide_tgt { "something unseen" } else { tgt_name.as_str() };
                        self.push_log(&format!("{src_name}: {pretty_atk} misses {target_label}{check}. Potent Cantrip deals {applied_damage} {damage_type} damage ({roll}){mod_note}."), "miss", round);
                    } else if hit {
                        let dt_str = dt.map_or("", |d| d.name());
                        let dmg_str = dmg_roll_fmt.as_deref().unwrap_or("");
                        let amount = if current_text { applied_damage } else { raw_damage };
                        let verb = if crit && self.replay_version >= 15 { "critically hits" } else { "hits" };
                        let target_label = if hide_tgt { "something unseen" } else { tgt_name.as_str() };
                        let rage_note = if self.replay_version >= 29 && rage_bonus > 0 {
                            format!(" (includes +{rage_bonus} Rage)")
                        } else {
                            String::new()
                        };
                        self.push_log(
                            &format!("{src_name}: {pretty_atk} {verb} {target_label}{check}; {dmg_str}{rage_note} → {amount} {dt_str} damage{mod_note}."),
                            "hit",
                            round,
                        );
                    } else if self.replay_version >= 3 && attack_name == "aid" {
                        let reason = if tgt.is_some_and(|t| self.fight.as_ref().unwrap().aid_effect(t).is_some()) {
                            "already has Aid of equal or greater strength"
                        } else { "is unaffected by Aid" };
                        self.push_log(&format!("{tgt_name} {reason}."), "info", round);
                    } else if self.replay_version >= 36 && spell_style == Some("magic_missile") {
                        self.push_log(&format!("{tgt_name}'s Shield blocks {src_name}'s Magic Missile dart."), "miss", round);
                    } else {
                        self.push_log(&format!("{src_name}: {pretty_atk} misses {tgt_name}{check}."), "miss", round);
                    }

                    if let Some(t) = tgt {
                        let style = self.effect_style_for(action_src, act, src, attack_name, spell_style, ranged_weapon);
                        let (src_id, tgt_id) = {
                            let f = self.fight.as_ref().unwrap();
                            (f.units[src].id.clone(), f.units[t].id.clone())
                        };
                        let blind_direct_hit = hit
                            && matches!(act, Act::BlindAttack { .. })
                            && self.replay_version >= 19
                            && !self.concealed_from_heroes(src)
                            && self.concealed_from_heroes(t);
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("source_id".into(), json!(src_id));
                        m.insert("target_id".into(), if blind_direct_hit { Value::Null } else { json!(tgt_id) });
                        m.insert("style".into(), json!(style));
                        m.insert("outcome".into(), json!(if hit { "hit" } else { "miss" }));
                        m.insert("amount".into(), json!(applied_damage.max(0)));
                        m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                        m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                        m.insert("damage_type".into(), json!(dt.map_or("", |d| d.name())));
                        m.insert("attack".into(), json!(attack_name));
                        if style == "command" {
                            m.insert("text".into(), json!(if hit { "GROVEL" } else { "RESISTS" }));
                        }
                        if !area_attached {
                            if let Some((aim, ref cells)) = area_data {
                                area_attached = true;
                                m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                            }
                        }
                        if hit {
                            m.insert("crit".into(), json!(crit));
                        }
                        if reaction {
                            m.insert("reaction".into(), json!(true));
                        }
                        if let Some(result) = save.filter(|s| current_text || *s != SaveOutcome::AutomaticFailure) {
                            // Earlier web recordings used the presence of damage to infer a failed save.
                            let made = if current_text { result == SaveOutcome::Made } else { !hit };
                            m.insert("save".into(), json!(if made { "made" } else { "failed" }));
                            if !hit && style == "dreadful_glare" {
                                m.insert("text".into(), json!("RESISTS"));
                            }
                        }
                        let created = self.push_effect(m);
                        if hit {
                            if let Some(eid) = created.as_ref().and_then(|v| v.get("id")).and_then(Value::as_i64) {
                                last_hit_effect_id.insert(t, eid);
                            }
                        }
                    }
                }
                WebEv::RiderDamage { tgt, applied_damage, dt, plain_roll, advantage_roll, resisted, immune, vulnerable } => {
                    if self.replay_version >= 4 {
                        let name = if self.replay_version >= 19 && self.concealed_from_heroes(tgt) {
                            "Something unseen"
                        } else {
                            self.unit_display_name(tgt)
                        };
                        let rider = match (advantage_roll, plain_roll) {
                            (Some(roll), _) => format!(" from the advantage rider ({roll})"),
                            (_, Some(roll)) => format!(" ({roll})"),
                            _ => String::new(),
                        };
                        let mod_note = if self.replay_version >= 29 {
                            if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 34 && vulnerable { " (vulnerable)" } else { "" }
                        } else { "" };
                        self.push_log(&format!("{name} takes {applied_damage} additional {} damage{rider}{mod_note}.", dt.name()), "hit", round);
                    }
                    if let Some(&eid) = last_hit_effect_id.get(&tgt) {
                        for eff in self.effects.iter_mut().rev() {
                            if eff.get("id").and_then(Value::as_i64) == Some(eid) {
                                if let Some(obj) = eff.as_object_mut() {
                                    let prev = obj.get("rider").and_then(Value::as_i64).unwrap_or(0);
                                    obj.insert("rider".into(), json!(prev + applied_damage.max(0) as i64));
                                    let types = obj.entry("rider_types").or_insert_with(|| json!([]));
                                    if let Some(arr) = types.as_array_mut() {
                                        arr.push(json!(dt.name()));
                                    }
                                }
                                break;
                            }
                        }
                    }
                }
                WebEv::SanctuarySave { attacker, warded, total, dc } => {
                    if self.replay_version >= 5 {
                        let name = self.unit_display_name(attacker);
                        let target = self.unit_display_name(warded);
                        let result = if total >= dc { "makes" } else { "fails" };
                        let effect = if total >= dc { "The attack proceeds" } else { "The attack is lost" };
                        self.push_log(&format!("{name} {result} the Wisdom save against Sanctuary on {target} ({total} vs DC {dc}). {effect}."), "status", round);
                    }
                }
                WebEv::ShieldCast { u, pos, slot_level, attacker, attack_name, total, ac } => {
                    if self.replay_version >= 7 {
                        let name = self.unit_display_name(u);
                        let source = self.unit_display_name(attacker);
                        let attack = present_text::title_words(attack_name);
                        if self.replay_version >= 36 && (attack_name == "magic_missile" || (total == 0 && ac == 0)) {
                            let new_ac = self.fight.as_ref().map(|f| f.units[u].t.ac + 5).unwrap_or(ac + 5);
                            self.push_log(&format!("{name} casts Shield against {source}'s Magic Missile, spending a level {slot_level} slot. AC rises to {new_ac} and Magic Missile deals no damage."), "status", round);
                        } else {
                            self.push_log(&format!("{name} casts Shield against {source}'s {attack} (attack {total} vs AC {ac}), spending a level {slot_level} slot. AC rises to {}.", ac + 5), "status", round);
                        }
                    } else if self.replay_version >= 5 {
                        let name = self.unit_display_name(u);
                        self.push_log(&format!("{name} casts Shield as a reaction, spending a level {slot_level} slot for +5 AC."), "status", round);
                    }
                    let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("touch"));
                    m.insert("variant".into(), json!("shield"));
                    m.insert("source_id".into(), json!(uid));
                    m.insert("target_id".into(), json!(uid));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("SHIELD +5 AC"));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    self.push_effect(m);
                }
                WebEv::DragonsBreathBuff { caster, target, src_pos, tgt_pos } => {
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[caster].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("dragons_breath"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("BREATH"));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::MassiveDamage { target, excess, maximum } if self.replay_version >= 7 => {
                    let name = self.unit_display_name(target);
                    self.push_log(&format!("{name} suffers massive damage ({excess} damage beyond 0 HP, maximum {maximum} HP)."), "damage", round);
                }
                WebEv::ConcentrationLost { caster, spell, reason } => {
                    let who = self.unit_display_name(caster);
                    let sname = if self.replay_version >= 36 {
                        self.spell_display_name(spell.key())
                    } else {
                        spell.name().to_string()
                    };
                    self.push_log(&format!("{who} loses concentration on {sname} ({reason})."), "status", round);
                }
                WebEv::ConcentrationReplaced { caster, prior, label } => {
                    if !self.concealed_from_heroes(caster) {
                        let who = self.unit_display_name(caster);
                        let old = match label.filter(|_| self.replay_version >= 29) {
                            Some(l) => l.to_string(),
                            None => self.spell_display_name(prior.key()),
                        };
                        self.push_log(&format!("{who}’s concentration on {old} ends."), "spell", round);
                    }
                }
                WebEv::HealingBlocked { target } => {
                    if !self.concealed_from_heroes(target) {
                        let who = self.unit_display_name(target);
                        self.push_log(&format!("Mummy Rot prevents {who} from regaining hit points."), "info", round);
                    }
                }
                WebEv::ThunderwavePush { target, from, to } => {
                    if !self.concealed_from_heroes(target) {
                        let who = self.unit_display_name(target);
                        let feet = (from.0 - to.0).abs().max((from.1 - to.1).abs()) * 5;
                        let text = if feet == 0 {
                            format!("Thunderwave cannot push {who} out of [{}, {}].", from.0, from.1)
                        } else {
                            format!("Thunderwave pushes {who} {feet} ft from [{}, {}] to [{}, {}].", from.0, from.1, to.0, to.1)
                        };
                        self.push_log(&text, "spell", round);
                    }
                }
                WebEv::ConcentrationEnded { target, spell, label } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(target)) {
                        let who = self.unit_display_name(target);
                        let name = match label.filter(|_| self.replay_version >= 29) {
                            Some(l) => l.to_string(),
                            None => self.spell_display_name(spell.key()),
                        };
                        self.push_log(&format!("{who} loses concentration on {name} at 0 HP."), "status", round);
                    }
                }
                WebEv::ConcentrationSave { target, spell, label, roll, dc, passed } if self.replay_version >= 7 => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(target)) {
                        let who = self.unit_display_name(target);
                        let name = match label.filter(|_| self.replay_version >= 29) {
                            Some(l) => l.to_string(),
                            None => self.spell_display_name(spell.key()),
                        };
                        let outcome = if passed { "maintains" } else { "loses" };
                        self.push_log(&format!("{who} {outcome} concentration on {name} (CON save {roll} vs DC {dc})."), "status", round);
                    }
                }
                WebEv::OrbLeap { from, to } if self.replay_version >= 7 => {
                    self.push_log(&format!("Chromatic Orb leaps from {} to {}.", self.unit_display_name(from), self.unit_display_name(to)), "spell", round);
                }
                WebEv::Graze { src, tgt, src_pos, tgt_pos, dmg, dt, unseen } => {
                    let hide_target = self.replay_version >= 19
                        && (self.concealed_from_heroes(tgt)
                            || (unseen && !self.finished && self.monster_control != "manual"));
                    if self.replay_version >= 7 {
                        let target_label = if hide_target { "something unseen" } else { self.unit_display_name(tgt) };
                        self.push_log(&format!("{} deals {dmg} {} damage to {target_label} with Graze on the miss.",
                            self.unit_display_name(src), dt.name()), "hit", round);
                    }
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("touch"));
                    m.insert("variant".into(), json!("graze"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), if hide_target { json!(null) } else { json!(tgt_id) });
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if dmg > 0 { format!("GRAZE −{dmg}") } else { "GRAZE".to_string() }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::SecondWind { u, pos, roll_fmt, healed } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(u) { continue; }
                    let who = self.unit_display_name(u).to_string();
                    if self.replay_version >= 9 && self.fight.as_ref().unwrap().units[u].cursed {
                        self.push_log(&format!("{who} uses Second Wind."), "info", round);
                        continue;
                    }
                    if self.replay_version >= 29 {
                        self.push_log(&format!("{who} uses Second Wind ({roll_fmt}), regaining {healed} HP."), "info", round);
                    } else {
                        self.push_log(&format!("{who} uses Second Wind: {roll_fmt} healing."), "info", round);
                    }
                    if self.replay_version >= 25 {
                        let tsm = self.fight.as_ref().unwrap().units[u].tactical_shift_movement;
                        if tsm >= 5 {
                            self.push_log(
                                &format!("{who} can move up to {tsm} ft without opportunity attacks (Tactical Shift)."),
                                "info",
                                round,
                            );
                        }
                    }
                    let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("heal"));
                    m.insert("source_id".into(), json!(uid));
                    m.insert("target_id".into(), json!(uid));
                    m.insert("style".into(), json!("touch"));
                    m.insert("variant".into(), json!("second_wind"));
                    m.insert("outcome".into(), json!("heal"));
                    m.insert("amount".into(), json!(healed.max(0)));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    self.push_effect(m);
                }
                WebEv::SpellHeal { caster, target, src_pos, tgt_pos, style_key, healed, roll } => {
                    if self.replay_version >= 6 {
                        let name = self.unit_display_name(target);
                        let spell = if self.replay_version >= 32 && style_key == "lands_aid" {
                            "Land's Aid".to_string()
                        } else { present_text::title_words(style_key) };
                        let show_roll = style_key != "divine_spark" || self.replay_version >= 29;
                        let roll = roll.filter(|_| show_roll).map(|r| format!(" ({r})")).unwrap_or_default();
                        let capped_msg = if self.replay_version >= 36 && healed == 0 {
                            format!("{name} is already at full HP ({spell}{roll}).")
                        } else if self.replay_version >= 36 {
                            let rolled_gt = roll.rsplit('=').next().and_then(|s| s.trim().trim_end_matches(')').parse::<i32>().ok()).is_some_and(|raw| raw > healed);
                            if rolled_gt {
                                format!("{name} regains {healed} HP from {spell}{roll} (capped at max HP).")
                            } else {
                                format!("{name} regains {healed} HP from {spell}{roll}.")
                            }
                        } else {
                            format!("{name} regains {healed} HP from {spell}{roll}.")
                        };
                        self.push_log(&capped_msg, "spell", round);
                    }
                    let style = match style_key {
                        "divine_spark" => "divine_spark",
                        "cure_wounds" => "cure_wounds",
                        "healing_word" => "healing_word",
                        "preserve_life" => "preserve_life",
                        _ => "heal",
                    };
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[caster].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("heal"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("style".into(), json!(style));
                    m.insert("outcome".into(), json!("heal"));
                    m.insert("amount".into(), json!(healed.max(0)));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::UnarmedOptionResult { src, tgt, opt_key, dc, save_ability, save_total, success, immune, pushed_to, reaction } => {
                    let sname = self.unit_display_name(src).to_string();
                    let tname = self.unit_display_name(tgt).to_string();
                    let label = match opt_key {
                        "grapple" => "Grapple",
                        "shove_push" => "Shove (Push 5 ft)",
                        _ => "Shove (Knock Prone)",
                    };
                    let rx = if reaction { " as an Opportunity Attack" } else { "" };
                    let save_str = match (save_ability, save_total) {
                        (Some(ab), Some(tot)) => format!(" ({ab} save {tot} vs DC {dc})"),
                        _ => format!(" (auto-fail vs DC {dc})"),
                    };
                    let outcome = if immune {
                        format!("{tname} is immune")
                    } else if success {
                        match opt_key {
                            "grapple" => format!("{tname} is Grappled"),
                            "shove_push" => match pushed_to {
                                Some((x, y)) => format!("{tname} is pushed to [{x}, {y}]"),
                                None => format!("{tname} cannot be pushed further"),
                            },
                            _ => format!("{tname} is knocked Prone"),
                        }
                    } else {
                        format!("{tname} resists")
                    };
                    self.push_log(&format!("{sname} attempts {label} on {tname}{rx}{save_str}: {outcome}."), if success && !immune { "hit" } else { "miss" }, round);
                }
                WebEv::HelpAction { src, target, mode, skill, woke } => {
                    let sname = self.unit_display_name(src).to_string();
                    let tname = self.unit_display_name(target).to_string();
                    let msg = if woke {
                        format!("{sname} uses Help to wake {tname} from sleep.")
                    } else if mode == "attack" {
                        format!("{sname} uses Help to distract {tname} (next ally attack roll has Advantage).")
                    } else {
                        let sk = skill.unwrap_or("ability");
                        format!("{sname} uses Help to assist {tname} ({sk} check Advantage until {sname}'s next turn).")
                    };
                    self.push_log(&msg, "status", round);
                }
                WebEv::ReadyDeclared { actor, trigger_label, prepared_key } => {
                    let who = self.unit_display_name(actor).to_string();
                    let prep = if self.replay_version >= 36 {
                        self.format_ready_prepared(actor, &prepared_key)
                    } else {
                        prepared_key
                    };
                    self.push_log(&format!("{who} takes the Ready action ({trigger_label} -> {prep})."), "status", round);
                }
                WebEv::ReadyFired { actor, trigger_unit, prepared_key } => {
                    let who = self.unit_display_name(actor).to_string();
                    let trig = self.unit_display_name(trigger_unit).to_string();
                    let prep = if self.replay_version >= 36 {
                        self.format_ready_prepared(actor, &prepared_key)
                    } else {
                        prepared_key
                    };
                    self.push_log(&format!("{who} releases their Readied action ({prep}) triggered by {trig}."), "status", round);
                }
                WebEv::TempHpAbsorbed { target, absorbed } => {
                    if self.replay_version >= 36 && absorbed > 0 {
                        let who = self.unit_display_name(target).to_string();
                        self.push_log(&format!("{who}'s Temporary HP absorbs {absorbed} damage."), "status", round);
                    }
                }
                WebEv::TurnUndeadNoTargets { cleric } => {
                    let who = self.unit_display_name(cleric).to_string();
                    self.push_log(&format!("{who} channels divine energy, but no undead are within 30 ft."), "spell", round);
                }
                WebEv::TurnUndeadSave { cleric, target, src_pos, tgt_pos, passed, destroyed, immune_frightened: _, roll_fmt, dc } => {
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[cleric].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("turn_undead"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!(if passed { "miss" } else { "hit" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("destroyed".into(), json!(destroyed));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);

                    let tname = self.unit_display_name(target).to_string();
                    let outcome = if destroyed {
                        "is destroyed"
                    } else if passed {
                        "resists"
                    } else {
                        "fails the save"
                    };
                    self.push_log(&format!("{tname} {outcome} (WIS save {roll_fmt} vs DC {dc})."), "spell", round);
                }
                WebEv::Turned { target, immune_frightened } => {
                    let tname = self.unit_display_name(target).to_string();
                    if self.replay_version >= 29 && immune_frightened {
                        self.push_log(&format!("{tname} is turned (immune to Frightened; Incapacitated only) and flees."), "spell", round);
                    } else {
                        self.push_log(&format!("{tname} is turned and flees."), "spell", round);
                    }
                }
                WebEv::TurnEnded { u, reason } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        let name = self.unit_display_name(u).to_string();
                        self.push_log(&format!("{name} recovers from being turned ({reason})."), "info", round);
                    }
                }
                WebEv::UndeadFortitude { u, pos, success, roll, dc } => {
                    if self.replay_version >= 7 {
                        let name = self.unit_display_name(u);
                        let outcome = if success { "succeeds and stays at 1 HP" } else { "fails" };
                        self.push_log(&format!("{name} {outcome} on Undead Fortitude (CON save {roll} vs DC {dc})."), "status", round);
                    }
                    if success {
                        let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("undead"));
                        m.insert("variant".into(), json!("fortitude"));
                        m.insert("source_id".into(), json!(uid));
                        m.insert("target_id".into(), json!(uid));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!("UNDEAD FORTITUDE"));
                        m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                        m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                        self.push_effect(m);
                    }
                    let name = self.unit_display_name(u).to_string();
                    let msg = if success { "keeps it standing at 1 HP" } else { "fails" };
                    self.push_log(&format!("{name}'s Undead Fortitude {msg}."), "info", round);
                }
                WebEv::StrengthDrain { attacker, target, src_pos, tgt_pos, drain, strength_before, died } => {
                    if self.replay_version >= 13 {
                        let source = self.unit_display_name(attacker);
                        let who = self.unit_display_name(target);
                        let remaining = (strength_before - drain).max(0);
                        let text = format!("{source}'s Strength Drain rolls 1d4 = {drain}, reducing {who}'s Strength from {strength_before} to {remaining}.");
                        self.push_log(&text, "status", round);
                    }
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[attacker].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("undead"));
                    m.insert("variant".into(), json!("strength_drain"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(if died { "STR 0".to_string() } else { format!("STR −{drain}") }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::Died { u, pos, monster, reason } => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                        continue;
                    }
                    if monster {
                        let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("touch"));
                        m.insert("variant".into(), json!("dissolve"));
                        m.insert("source_id".into(), json!(uid));
                        m.insert("target_id".into(), json!(uid));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!(" "));
                        m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                        m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                        self.push_effect(m);
                    }
                    let name = self.unit_display_name(u).to_string();
                    let msg = match reason.filter(|_| self.replay_version >= 29) {
                        Some(why) => format!("{name} falls dead ({why})."),
                        None => format!("{name} falls dead."),
                    };
                    self.push_log(&msg, "end", round);
                }
                WebEv::DeathSave { u, outcome, .. } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        self.log_death_save(u, outcome, round);
                    }
                }
                WebEv::Unconscious { u } => {
                    if !(self.replay_version >= 19 && self.concealed_from_heroes(u)) {
                        let name = self.unit_display_name(u).to_string();
                        self.push_log(&format!("{name} falls unconscious."), "end", round);
                    }
                }
                WebEv::MoveExecuted { u, path } => {
                    if self.concealed_from_heroes(u) { continue; }
                    let cells: Vec<[i32; 2]> = path.iter().map(|&(x, y)| [x, y]).collect();
                    if cells.len() >= 2 && cells[0] != *cells.last().unwrap() {
                        let name = self.unit_display_name(u).to_string();
                        let a = cells[0];
                        let b = *cells.last().unwrap();
                        if self.replay_version >= 7 && !self.fight.as_ref().unwrap().units[u].conscious() {
                            self.push_log(&format!("{name}'s movement ended at [{}, {}].", b[0], b[1]), "info", round);
                        } else {
                            self.push_log(&format!("{name} moves from [{}, {}] to [{}, {}].", a[0], a[1], b[0], b[1]), "info", round);
                        }
                    }
                    let uid = self.fight.as_ref().unwrap().units[u].id.clone();
                    moves.push(json!({"source_id": uid, "path": cells}));
                }
                WebEv::BardicInspirationGranted { src, tgt, src_pos, tgt_pos, die } => {
                    let who = self.unit_display_name(src).to_string();
                    let ally = self.unit_display_name(tgt).to_string();
                    self.push_log(
                        &format!("{who} grants {ally} Bardic Inspiration ({die}, 1 hour; auto-triggers on an attack or saving throw that misses by 1–6)."),
                        "spell",
                        round,
                    );
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("buff"));
                    m.insert("variant".into(), json!("bardic_inspiration"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(format!("INSPIRED ({die})")));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::BardicInspirationSpent { target, pos, roll, old_total, new_total, threshold, succeeded, roll_kind } => {
                    let who = self.unit_display_name(target).to_string();
                    let outcome = if succeeded { "turning the failure into a success" } else { "still falling short" };
                    let gap = (threshold - old_total).max(1);
                    self.push_log(
                        &format!("{who} auto-triggers Bardic Inspiration on {roll_kind} (missed by {gap} ≤ 6): +1d6({roll}) raises {old_total} to {new_total} vs {threshold}, {outcome}."),
                        "status",
                        round,
                    );
                    let uid = self.fight.as_ref().unwrap().units[target].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("buff"));
                    m.insert("variant".into(), json!("bardic_inspiration"));
                    m.insert("source_id".into(), json!(uid));
                    m.insert("target_id".into(), json!(uid));
                    m.insert("outcome".into(), json!(if succeeded { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(format!("INSPIRED +{roll}")));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    self.push_effect(m);
                }
                WebEv::CuttingWordsAttack { bard, attacker, target, bard_pos, attacker_pos, roll, old_total, new_total, ac, turned_miss } => {
                    let bname = self.unit_display_name(bard).to_string();
                    let aname = self.unit_display_name(attacker).to_string();
                    let tname = self.unit_display_name(target).to_string();
                    let outcome = if turned_miss { "turning the hit into a miss" } else { "the attack still hits" };
                    let margin = (old_total - ac).max(0);
                    let msg = if self.replay_version >= 36 {
                        format!("{bname} uses Cutting Words against {aname}'s attack on {tname}: −1d6({roll}) lowers {old_total} to {new_total} vs AC {ac} ({outcome}).")
                    } else {
                        format!("{bname} auto-triggers Cutting Words reaction (non-crit hit beat AC by {margin} ≤ 5) against {aname}'s attack on {tname}: −1d6({roll}) lowers {old_total} to {new_total} vs AC {ac} ({outcome}).")
                    };
                    self.push_log(&msg, "status", round);
                    let (bard_id, atk_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[bard].id.clone(), f.units[attacker].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("cutting_words"));
                    m.insert("variant".into(), json!("cutting_words"));
                    m.insert("source_id".into(), json!(bard_id));
                    m.insert("target_id".into(), json!(atk_id));
                    m.insert("outcome".into(), json!(if turned_miss { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("reaction".into(), json!(true));
                    m.insert("text".into(), json!(if turned_miss { format!("CUTTING WORDS −{roll} (MISS)") } else { format!("CUTTING WORDS −{roll}") }));
                    m.insert("source".into(), json!({"x": bard_pos.0, "y": bard_pos.1}));
                    m.insert("target".into(), json!({"x": attacker_pos.0, "y": attacker_pos.1}));
                    self.push_effect(m);
                }
                WebEv::CuttingWordsDamage { bard, attacker, target, bard_pos, target_pos, roll, old_damage, new_damage, shared_roll } => {
                    let bname = self.unit_display_name(bard).to_string();
                    let aname = self.unit_display_name(attacker).to_string();
                    let tname = self.unit_display_name(target).to_string();
                    let scope = if shared_roll {
                        format!("{aname}'s damage roll")
                    } else {
                        format!("{aname}'s damage on {tname}")
                    };
                    let msg = if self.replay_version >= 36 {
                        format!("{bname} uses Cutting Words against {scope}: −1d6({roll}) reduces {old_damage} to {new_damage} damage.")
                    } else {
                        format!("{bname} auto-triggers Cutting Words reaction (lethal damage) against {scope}: −1d6({roll}) reduces {old_damage} to {new_damage} damage.")
                    };
                    self.push_log(&msg, "status", round);
                    let (bard_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[bard].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("cutting_words"));
                    m.insert("variant".into(), json!("cutting_words"));
                    m.insert("source_id".into(), json!(bard_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("reaction".into(), json!(true));
                    m.insert("text".into(), json!(format!("CUTTING WORDS −{roll} DMG")));
                    m.insert("source".into(), json!({"x": bard_pos.0, "y": bard_pos.1}));
                    m.insert("target".into(), json!({"x": target_pos.0, "y": target_pos.1}));
                    self.push_effect(m);
                }
                WebEv::CuttingWordsCheck { bard, roller, bard_pos, roller_pos, roll, old_total, new_total, threshold, turned_fail, check_kind } => {
                    let bname = self.unit_display_name(bard).to_string();
                    let rname = self.unit_display_name(roller).to_string();
                    let outcome = if turned_fail { "turning the success into a failure" } else { "the check still succeeds" };
                    let margin = (old_total - threshold).max(0);
                    let msg = if self.replay_version >= 36 {
                        format!("{bname} uses Cutting Words against {rname}'s {check_kind}: −1d6({roll}) lowers {old_total} to {new_total} vs DC {threshold} ({outcome}).")
                    } else {
                        format!("{bname} auto-triggers Cutting Words reaction (check beat DC by {margin} ≤ 5) against {rname}'s {check_kind}: −1d6({roll}) lowers {old_total} to {new_total} vs DC {threshold} ({outcome}).")
                    };
                    self.push_log(&msg, "status", round);
                    let (bard_id, roller_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[bard].id.clone(), f.units[roller].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("cutting_words"));
                    m.insert("variant".into(), json!("cutting_words"));
                    m.insert("source_id".into(), json!(bard_id));
                    m.insert("target_id".into(), json!(roller_id));
                    m.insert("outcome".into(), json!(if turned_fail { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("reaction".into(), json!(true));
                    m.insert("text".into(), json!(if turned_fail { format!("CUTTING WORDS −{roll} (FAIL)") } else { format!("CUTTING WORDS −{roll}") }));
                    m.insert("source".into(), json!({"x": bard_pos.0, "y": bard_pos.1}));
                    m.insert("target".into(), json!({"x": roller_pos.0, "y": roller_pos.1}));
                    self.push_effect(m);
                }
                WebEv::FaerieFireTarget { caster, target, src_pos, tgt_pos, dc, roll_fmt, outlined } => {
                    if !outlined && self.concealed_from_heroes(target) {
                        continue;
                    }
                    let cname = self.unit_display_name(caster).to_string();
                    let tname = self.unit_display_name(target).to_string();
                    if outlined {
                        self.push_log(
                            &format!("{tname} fails its DEX save against {cname}'s Faerie Fire ({roll_fmt} vs DC {dc}) and is outlined in dim light (no Invisible benefit; attacks against it have Advantage)."),
                            "hit",
                            round,
                        );
                    } else {
                        self.push_log(
                            &format!("{tname} succeeds on its DEX save against {cname}'s Faerie Fire ({roll_fmt} vs DC {dc})."),
                            "miss",
                            round,
                        );
                    }
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[caster].id.clone(), f.units[target].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("faerie_fire"));
                    m.insert("variant".into(), json!("faerie_fire"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("outcome".into(), json!(if outlined { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(0));
                    m.insert("save".into(), json!(if outlined { "failed" } else { "made" }));
                    m.insert("text".into(), json!(if outlined { "FAERIE FIRE" } else { "RESISTS" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    if !area_attached {
                        if let Some((aim, ref cells)) = area_data {
                            area_attached = true;
                            m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                        }
                    }
                    self.push_effect(m);
                }
                WebEv::SeeInvisibilityCast { caster, pos } => {
                    let cname = self.unit_display_name(caster).to_string();
                    self.push_log(
                        &format!("{cname} now sees Invisible creatures as if they were visible (1 hour, no concentration)."),
                        "spell",
                        round,
                    );
                    let cid = self.fight.as_ref().unwrap().units[caster].id.clone();
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("buff"));
                    m.insert("variant".into(), json!("see_invisibility"));
                    m.insert("source_id".into(), json!(cid));
                    m.insert("target_id".into(), json!(cid));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("SEE INVISIBILITY"));
                    m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                    m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                    self.push_effect(m);
                }
                WebEv::NpcAreaAbilityUse { src, label } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} uses {label}."), "hit", round);
                    }
                }
                WebEv::NpcAreaAbilityTarget { src, tgt, src_pos, tgt_pos, label, save, save_info, dt, dmg_roll_fmt, applied_damage, resisted, immune, vulnerable, speed_penalty } if self.replay_version >= 29 => {
                    let hide_tgt = self.concealed_from_heroes(tgt) && !self.concealed_from_heroes(src);
                    let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                    let tgt_name = if hide_tgt { "Something unseen".to_string() } else { self.unit_display_name(tgt).to_string() };
                    let verb = match save {
                        SaveOutcome::Made => "makes its save",
                        SaveOutcome::Failed => "fails its save",
                        SaveOutcome::AutomaticFailure => "automatically fails its save",
                    };
                    let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                    let dmg_note = dt.map(|ty| {
                        let roll = dmg_roll_fmt.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                        let mod_note = if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 34 && vulnerable { " (vulnerable)" } else { "" };
                        format!(" and takes {applied_damage} {} damage{roll}{mod_note}", ty.name())
                    }).unwrap_or_default();
                    let speed_note = speed_penalty.map(|p| format!(" and loses {p} ft of speed")).unwrap_or_default();
                    self.push_log(
                        &format!("{tgt_name} {verb}{sinfo} against {src_name}'s {label}{dmg_note}{speed_note}."),
                        if applied_damage > 0 || speed_penalty.is_some() { "hit" } else { "miss" },
                        round,
                    );
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if self.replay_version >= 32 { "steam" } else { "burning_hands" }));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), if hide_tgt { Value::Null } else { json!(tgt_id) });
                    m.insert("outcome".into(), json!(if applied_damage > 0 { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(applied_damage.max(0)));
                    m.insert("damage_type".into(), json!(dt.map_or("", |d| d.name())));
                    m.insert("attack".into(), json!(label));
                    m.insert("save".into(), json!(if save == SaveOutcome::Made { "made" } else { "failed" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    if !area_attached {
                        if let Some((aim, ref cells)) = area_data {
                            area_attached = true;
                            m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                        }
                    }
                    self.push_effect(m);
                }
                WebEv::DeathBurstUse { src } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} erupts in a Death Burst!"), "hit", round);
                    }
                }
                WebEv::DeathBurstTarget { src, tgt, src_pos, tgt_pos, save, save_info, dt, dmg_roll_fmt, applied_damage, resisted, immune, vulnerable } if self.replay_version >= 29 => {
                    let hide_tgt = self.concealed_from_heroes(tgt) && !self.concealed_from_heroes(src);
                    let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                    let tgt_name = if hide_tgt { "Something unseen".to_string() } else { self.unit_display_name(tgt).to_string() };
                    let verb = match save {
                        SaveOutcome::Made => "makes its save",
                        SaveOutcome::Failed => "fails its save",
                        SaveOutcome::AutomaticFailure => "automatically fails its save",
                    };
                    let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                    let dmg_note = dt.map(|ty| {
                        let roll = dmg_roll_fmt.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                        let mod_note = if immune { " (immune)" } else if resisted { " (resists)" } else if self.replay_version >= 34 && vulnerable { " (vulnerable)" } else { "" };
                        format!(" and takes {applied_damage} {} damage{roll}{mod_note}", ty.name())
                    }).unwrap_or_default();
                    self.push_log(
                        &format!("{tgt_name} {verb}{sinfo} against {src_name}'s Death Burst{dmg_note}."),
                        if applied_damage > 0 { "hit" } else { "miss" },
                        round,
                    );
                    let (src_id, tgt_id) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[src].id.clone(), f.units[tgt].id.clone())
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(if self.replay_version >= 32 { "fireball_burst" } else { "fireball" }));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), if hide_tgt { Value::Null } else { json!(tgt_id) });
                    m.insert("outcome".into(), json!(if applied_damage > 0 { "hit" } else { "miss" }));
                    m.insert("amount".into(), json!(applied_damage.max(0)));
                    m.insert("damage_type".into(), json!(dt.map_or("", |d| d.name())));
                    m.insert("attack".into(), json!("death_burst"));
                    m.insert("save".into(), json!(if save == SaveOutcome::Made { "made" } else { "failed" }));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": tgt_pos.0, "y": tgt_pos.1}));
                    self.push_effect(m);
                }
                WebEv::NpcTeleport { src, label, from, to } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} uses {label} from [{}, {}] to [{}, {}].", from.0, from.1, to.0, to.1), "info", round);
                        let uid = self.fight.as_ref().unwrap().units[src].id.clone();
                        moves.push(json!({"source_id": uid, "path": [[from.0, from.1], [to.0, to.1]]}));
                    }
                }
                WebEv::LuringSong { src, outcomes, .. } if self.replay_version >= 29 => {
                    let src_name = if self.concealed_from_heroes(src) { "Something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                    self.push_log(&format!("{src_name} sings a Luring Song."), "spell", round);
                    for (t, save, save_info, immune) in outcomes {
                        if self.concealed_from_heroes(t) {
                            continue;
                        }
                        let tname = self.unit_display_name(t).to_string();
                        if immune {
                            self.push_log(&format!("{tname} is immune to Charmed against {src_name}'s Luring Song."), "miss", round);
                        } else {
                            let verb = if save == SaveOutcome::Made { "makes its save" } else { "fails its save" };
                            let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                            let effect = if save == SaveOutcome::Made {
                                " (immune for 24 hours)"
                            } else {
                                " and is Charmed and Incapacitated"
                            };
                            self.push_log(&format!("{tname} {verb}{sinfo} against {src_name}'s Luring Song{effect}."), if save == SaveOutcome::Made { "miss" } else { "status" }, round);
                        }
                    }
                }
                WebEv::LuringSongRepeatSave { tgt, harpy, dc, passed, roll_fmt } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(tgt) {
                        let who = self.unit_display_name(tgt).to_string();
                        let hname = if self.concealed_from_heroes(harpy) { "something unseen".to_string() } else { self.unit_display_name(harpy).to_string() };
                        let verb = if passed { "succeeds on" } else { "fails" };
                        let effect = if passed { "and breaks free (immune for 24 hours)" } else { "and remains Charmed and Incapacitated" };
                        self.push_log(&format!("{who} {verb} its WIS save ({roll_fmt} vs DC {dc}) against {hname}'s Luring Song {effect}."), if passed { "info" } else { "status" }, round);
                    }
                }
                WebEv::VileAppearanceSave { source, victim, dc, passed, roll_fmt } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(victim) {
                        let who = self.unit_display_name(victim).to_string();
                        let src_name = if self.concealed_from_heroes(source) { "something unseen".to_string() } else { self.unit_display_name(source).to_string() };
                        let verb = if passed { "succeeds on" } else { "fails" };
                        let effect = if passed { "and is immune to its Vile Appearance for 24 hours" } else { "and is Frightened until the start of its next turn" };
                        self.push_log(&format!("{who} {verb} its WIS save ({roll_fmt} vs DC {dc}) against {src_name}'s Vile Appearance {effect}."), if passed { "miss" } else { "status" }, round);
                    }
                }
                WebEv::ConsumeLifeHeal { src, roll_fmt, healed } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        self.push_log(&format!("{name} regains {healed} HP from Consume Life ({roll_fmt})."), "heal", round);
                    }
                }
                WebEv::OnHitSave { src, tgt, attack_name, ability, dc, passed, roll_fmt, condition } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(tgt) {
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        let atk = present_text::title_words(attack_name);
                        let verb = if passed { "makes its" } else { "fails its" };
                        let eff = if passed { String::new() } else { format!(" and is {condition}") };
                        self.push_log(
                            &format!("{tgt_name} {verb} {} save ({roll_fmt} vs DC {dc}) against {src_name}'s {atk}{eff}.", ability.label()),
                            if passed { "miss" } else { "status" },
                            round,
                        );
                    }
                }
                WebEv::StatusEffectApplied { src, tgt, message } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let resolved = message.replace("{src}", &src_name);
                        self.push_log(&format!("{tgt_name} {resolved}."), "status", round);
                    }
                }
                WebEv::CharmEnded { target, source } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(target) {
                        let tname = self.unit_display_name(target).to_string();
                        let sname = if self.concealed_from_heroes(source) { "something unseen".to_string() } else { self.unit_display_name(source).to_string() };
                        self.push_log(&format!("{tname} is no longer Charmed by {sname}."), "info", round);
                    }
                }
                WebEv::SanctuaryEnded { target } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(target) {
                        let tname = self.unit_display_name(target).to_string();
                        self.push_log(&format!("{tname}'s Sanctuary ends."), "status", round);
                    }
                }
                WebEv::Stabilized { src, tgt } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tname = self.unit_display_name(tgt).to_string();
                        let _ = src;
                        self.push_log(&format!("{tname} stabilizes."), "heal", round);
                    }
                }
                WebEv::SpellConditionSave { src, tgt, spell, save, save_info, immune, afflicted, effect } if self.replay_version >= 29 => {
                    if !self.concealed_from_heroes(tgt) {
                        let src_name = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        let tgt_name = self.unit_display_name(tgt).to_string();
                        if immune {
                            self.push_log(&format!("{tgt_name} is immune to {effect} against {src_name}'s {spell}."), "miss", round);
                        } else {
                            let verb = match save {
                                SaveOutcome::Made => "makes its save",
                                SaveOutcome::Failed => "fails its save",
                                SaveOutcome::AutomaticFailure => "automatically fails its save",
                            };
                            let sinfo = save_info.as_deref().map(|s| format!(" ({s})")).unwrap_or_default();
                            let eff = if afflicted { format!(" and is {effect}") } else { String::new() };
                            self.push_log(
                                &format!("{tgt_name} {verb}{sinfo} against {src_name}'s {spell}{eff}."),
                                if afflicted { "status" } else { "miss" },
                                round,
                            );
                        }
                    }
                }
                WebEv::SpellRiderNote { tgt, message, .. } if self.replay_version >= 34 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tname = self.unit_display_name(tgt).to_string();
                        self.push_log(&format!("{tname} {message}."), "status", round);
                    }
                }
                WebEv::PfegWarded { tgt, src, condition } if self.replay_version >= 34 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tname = self.unit_display_name(tgt).to_string();
                        let sname = if self.concealed_from_heroes(src) { "something unseen".to_string() } else { self.unit_display_name(src).to_string() };
                        self.push_log(&format!("{tname}'s Protection from Evil and Good wards off {condition} from {sname}."), "info", round);
                    }
                }
                WebEv::AidApplied { tgt, bonus, hp_after, max_hp, revived } if self.replay_version >= 34 => {
                    if !self.concealed_from_heroes(tgt) {
                        let tname = self.unit_display_name(tgt).to_string();
                        let msg = if revived {
                            format!("{tname} gains +{bonus} max HP from Aid and regains consciousness ({hp_after}/{max_hp} HP).")
                        } else {
                            format!("{tname} gains +{bonus} HP and max HP from Aid ({hp_after}/{max_hp} HP).")
                        };
                        self.push_log(&msg, "heal", round);
                    }
                }
                WebEv::RechargeRoll { src, ability, roll, min_roll, recharged } if self.replay_version >= 34 => {
                    if !self.concealed_from_heroes(src) {
                        let name = self.unit_display_name(src).to_string();
                        let outcome = if recharged { "recharged!" } else { "still spent." };
                        self.push_log(&format!("{name} rolls d6({roll}) to recharge {ability} (needs {min_roll}+) — {outcome}"), "info", round);
                    }
                }
                _ => {}
            }
        }
        if !area_attached {
            if self.replay_version >= 32 {
                if let Some((aim, cells)) = area_data {
                    let (style, text) = match act {
                        Act::Spell(c) => match c.spell {
                            SpellId::Fireball => ("fireball_burst", "FIREBALL"),
                            SpellId::LightningBolt | SpellId::CallLightning => ("lightning", c.spell.name()),
                            SpellId::HypnoticPattern => ("faerie_fire", "HYPNOTIC PATTERN"),
                            SpellId::Entangle => ("entangle", "ENTANGLE"),
                            SpellId::FogCloud => ("fog_cloud", "FOG CLOUD"),
                            SpellId::Sleep => ("sleep", "SLEEP"),
                            SpellId::IceKnife => ("ice_knife", "ICE KNIFE"),
                            SpellId::BurningHands => ("burning_hands", "BURNING HANDS"),
                            SpellId::FaerieFire => ("faerie_fire", "FAERIE FIRE"),
                            SpellId::Thunderwave => ("thunderwave", "THUNDERWAVE"),
                            SpellId::Shatter => ("shatter", "SHATTER"),
                            SpellId::AcidSplash => ("acid_splash", "ACID SPLASH"),
                            _ => ("buff", c.spell.name()),
                        },
                        Act::NpcAreaAbility { idx, .. } => ("steam", self.fight.as_ref().unwrap().units[action_src].t.area_abilities[*idx].label),
                        Act::LandsAid { .. } => ("lands_aid", "LAND'S AID"),
                        Act::DragonsBreathExhale => ("dragons_breath", "DRAGON'S BREATH"),
                        Act::CallLightningBolt { .. } => ("lightning", "CALL LIGHTNING"),
                        _ => ("buff", "AREA"),
                    };
                    let unit = &self.fight.as_ref().unwrap().units[action_src];
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(style));
                    m.insert("variant".into(), json!("area_cast"));
                    m.insert("source_id".into(), json!(unit.id));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!(text));
                    m.insert("source".into(), json!({"x": unit.pos.0, "y": unit.pos.1}));
                    m.insert("target".into(), json!({"x": aim.0, "y": aim.1}));
                    m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                    self.push_effect(m);
                }
            } else if let (Act::Spell(c), Some((aim, ref cells))) = (act, &area_data) {
                if c.spell == SpellId::FaerieFire {
                    let (src_id, src_pos) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[action_src].id.clone(), f.units[action_src].pos)
                    };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!("faerie_fire"));
                    m.insert("variant".into(), json!("faerie_fire"));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(null));
                    m.insert("outcome".into(), json!("miss"));
                    m.insert("amount".into(), json!(0));
                    m.insert("text".into(), json!("FAERIE FIRE"));
                    m.insert("source".into(), json!({"x": src_pos.0, "y": src_pos.1}));
                    m.insert("target".into(), json!({"x": aim.0, "y": aim.1}));
                    m.insert("area".into(), json!({"aim": [aim.0, aim.1], "cells": cells}));
                    self.push_effect(m);
                }
            }
        }
        (moves, blind_hit_target)
    }

    fn record_action(
        &mut self,
        src: usize,
        act: &Act,
        exhale_aim: Option<Pos>,
        blind_hit_target: Option<usize>,
        before: Value,
        first_effect: i64,
        moves: Vec<Value>,
        opportunity: bool,
    ) {
        // 1. `_glare_effects`: failed save on a `save_attack` with `no_damage` (Dreadful Glare)
        if let Act::Attack { atk, target, .. } = *act {
            let (is_glare, atk_name, sp, tp, frightened, src_id, tgt_id, t_display) = {
                let f = self.fight.as_ref().unwrap();
                let def = &f.units[src].t.attacks[atk];
                (
                    def.save_attack.is_some() && def.no_damage,
                    def.name,
                    f.units[src].pos,
                    f.units[target].pos,
                    f.units[target].has(St::Frightened),
                    f.units[src].id.clone(),
                    f.units[target].id.clone(),
                    self.unit_display_name(target).to_string(),
                )
            };
            if is_glare {
                let already_shown = self.effects.iter().any(|e| {
                    e.get("id").and_then(Value::as_i64).unwrap_or(0) > first_effect
                        && e.get("attack").and_then(Value::as_str) == Some(atk_name)
                        && e.get("target_id").and_then(Value::as_str) == Some(tgt_id.as_str())
                });
                if !already_shown {
                    let style = if atk_name == "dreadful_glare" { "dreadful_glare" } else { "generic" };
                    let mut m = Map::new();
                    m.insert("type".into(), json!("attack"));
                    m.insert("style".into(), json!(style));
                    m.insert("attack".into(), json!(atk_name));
                    m.insert("outcome".into(), json!("hit"));
                    m.insert("amount".into(), json!(0));
                    m.insert("save".into(), json!("failed"));
                    m.insert("text".into(), json!(if frightened { "FRIGHTENED" } else { "SAVE FAILED" }));
                    m.insert("source_id".into(), json!(src_id));
                    m.insert("target_id".into(), json!(tgt_id));
                    m.insert("source".into(), json!({"x": sp.0, "y": sp.1}));
                    m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
                    self.push_effect(m);
                    let r = self.current_round();
                    let extra = if frightened { " and is frightened" } else { "" };
                    self.push_log(
                        &format!("{t_display} fails the save against {}{extra}.", atk_name.replace('_', " ")),
                        "hit",
                        r,
                    );
                }
            }
        }

        // 2. `_flourish` (`UndeadWebArena._flourish`)
        self.emit_flourishes(src, act, first_effect);

        // 3. `_ff_flourish` (`FFArena._ff_flourish`)
        self.emit_ff_flourishes(src, act);

        // 4. `_condition_flourishes` (`UndeadWebArena._condition_flourishes`)
        self.emit_condition_flourishes(&before);

        if self.replay_version >= 32 && !self.concealed_from_heroes(src) {
            self.emit_action_cue(src, act, first_effect);
        }

        // 5. Assemble record (`Arena._record_action` + `FFArena._record_action`)
        self.action_counter += 1;
        let mut rec_effects: Vec<Value> = self
            .effects
            .iter()
            .filter(|e| e.get("id").and_then(Value::as_i64).unwrap_or(0) > first_effect)
            .cloned()
            .collect();
        if !self.pending_effects.is_empty() {
            let mut combined = std::mem::take(&mut self.pending_effects);
            combined.extend(rec_effects);
            rec_effects = combined;
        }
        if opportunity {
            for eff in &mut rec_effects {
                if let Some(obj) = eff.as_object_mut() {
                    obj.insert("opportunity".into(), json!(true));
                }
            }
        }

        let descriptor = self.describe_candidate(src, act, exhale_aim, blind_hit_target);
        let mut draws = self.drain_record_draws();
        if self.replay_version >= 19
            && ((matches!(act, Act::BlindAttack { .. }) && blind_hit_target.is_none())
                || self.concealed_from_heroes(src))
        {
            draws.clear();
        }
        let src_id = self.fight.as_ref().unwrap().units[src].id.clone();
        let after = self.presentation_snapshot();

        let mut rec = Map::new();
        rec.insert("id".into(), json!(self.action_counter));
        rec.insert("revision".into(), json!(self.revision + 1));
        rec.insert("kind".into(), json!(act.kind()));
        rec.insert("source_id".into(), json!(src_id));
        rec.insert("effects".into(), json!(rec_effects));
        rec.insert("moves".into(), json!(moves));
        rec.insert("before".into(), before);
        rec.insert("after".into(), after);
        rec.insert("descriptor".into(), json!(descriptor));
        rec.insert("draws".into(), json!(draws));
        if opportunity {
            rec.insert("opportunity".into(), json!(true));
        }
        if self.timeline.len() >= MAX_TIMELINE {
            self.timeline.pop_front();
        }
        self.timeline.push_back(Value::Object(rec));
    }

    fn describe_candidate(&self, src: usize, act: &Act, exhale_aim: Option<Pos>, blind_hit_target: Option<usize>) -> String {
        if let (Act::DragonsBreathExhale, Some((x, y))) = (act, exhale_aim) {
            return format!("dragons_breath_exhale:@{x},{y}");
        }
        if let (Act::BlindAttack { atk, .. }, Some(tgt)) = (act, blind_hit_target) {
            if !(self.replay_version >= 19 && self.concealed_from_heroes(tgt)) {
                let f = self.fight.as_ref().unwrap();
                let def = &f.units[src].t.attacks[*atk];
                let thrown = if def.thrown { ":thrown" } else { "" };
                return format!("attack:{}{thrown}:>{}", def.name, f.units[tgt].id);
            }
        }
        self.fight.as_ref().unwrap().describe(src, act)
    }

    fn emit_flourishes(&mut self, src: usize, act: &Act, first_effect: i64) {
        let mut buff_list: Vec<(usize, &'static str, String)> = Vec::new();
        if let Act::Spell(c) = act {
            let buff_txt = match c.spell {
                SpellId::Bless => Some(("bless", "BLESSED")),
                SpellId::Aid => Some(("aid", "AID +5")),
                SpellId::ShieldOfFaith => Some(("shield_of_faith", "SHIELDED")),
                SpellId::Sanctuary => Some(("sanctuary", "SANCTUARY")),
                SpellId::ProtectionFromEvilAndGood => Some(("protection_from_evil_and_good", "WARDED")),
                SpellId::Blur => Some(("blur", "BLUR")),
                SpellId::LesserRestoration => Some(("lesser_restoration", "CLEANSED")),
                SpellId::BeaconOfHope => Some(("beacon_of_hope", "HOPE")),
                SpellId::ProtectionFromEnergy => Some(("protection_from_energy", "WARDED")),
                _ => None,
            };
            if let Some((variant, text)) = buff_txt {
                let tgts: Vec<usize> = if c.targets.is_empty() { vec![src] } else { c.targets.clone() };
                for t in tgts {
                    buff_list.push((t, variant, text.to_string()));
                }
            }
            if c.spell == SpellId::Command {
                let (src_id, sp) = {
                    let f = self.fight.as_ref().unwrap();
                    (f.units[src].id.clone(), f.units[src].pos)
                };
                for &t in &c.targets {
                    let (tgt_id, tp) = {
                        let f = self.fight.as_ref().unwrap();
                        (f.units[t].id.clone(), f.units[t].pos)
                    };
                    let shown = self.effects.iter().any(|e| {
                        e.get("id").and_then(Value::as_i64).unwrap_or(0) > first_effect
                            && e.get("style").and_then(Value::as_str) == Some("command")
                            && e.get("target_id").and_then(Value::as_str) == Some(tgt_id.as_str())
                    });
                    if !shown {
                        if self.replay_version >= 4 {
                            let caster = self.unit_display_name(src);
                            let target = self.unit_display_name(t);
                            self.push_log(&format!("{target} fails its save against {caster}'s Command."), "spell", self.current_round());
                        }
                        let mut m = Map::new();
                        m.insert("type".into(), json!("attack"));
                        m.insert("style".into(), json!("command"));
                        m.insert("outcome".into(), json!("hit"));
                        m.insert("amount".into(), json!(0));
                        m.insert("text".into(), json!("GROVEL"));
                        m.insert("source_id".into(), json!(src_id));
                        m.insert("target_id".into(), json!(tgt_id));
                        m.insert("source".into(), json!({"x": sp.0, "y": sp.1}));
                        m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
                        self.push_effect(m);
                    }
                }
            }
            if let Some(mm) = c.mm {
                let txt = mm.key().replace("_spell", "").to_uppercase();
                buff_list.push((src, "metamagic", txt));
            }
        }
        if matches!(act, Act::InnateSorcery) {
            buff_list.push((src, "innate_sorcery", "INNATE SORCERY".to_string()));
        }
        if matches!(act, Act::ActionSurge) {
            buff_list.push((src, "action_surge", "ACTION SURGE".to_string()));
        }
        if matches!(act, Act::Move(_)) && self.fight.as_ref().unwrap().is_turned(src) {
            let cleric = self.nearest_cleric(src);
            let (cid, cp, tid, tp) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[cleric].id.clone(), f.units[cleric].pos, f.units[src].id.clone(), f.units[src].pos)
            };
            let mut m = Map::new();
            m.insert("type".into(), json!("attack"));
            m.insert("style".into(), json!("touch"));
            m.insert("variant".into(), json!("flee"));
            m.insert("source_id".into(), json!(cid));
            m.insert("target_id".into(), json!(tid));
            m.insert("outcome".into(), json!("hit"));
            m.insert("amount".into(), json!(0));
            m.insert("text".into(), json!("FLEES"));
            m.insert("source".into(), json!({"x": cp.0, "y": cp.1}));
            m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
            self.push_effect(m);
        }

        let (src_id, sp) = {
            let f = self.fight.as_ref().unwrap();
            (f.units[src].id.clone(), f.units[src].pos)
        };
        for (entity, variant, text) in buff_list {
            let (tgt_id, tp) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[entity].id.clone(), f.units[entity].pos)
            };
            let mut m = Map::new();
            m.insert("type".into(), json!("attack"));
            m.insert("style".into(), json!("buff"));
            m.insert("variant".into(), json!(variant));
            m.insert("source_id".into(), json!(src_id));
            m.insert("target_id".into(), json!(tgt_id));
            m.insert("outcome".into(), json!("hit"));
            m.insert("amount".into(), json!(0));
            m.insert("text".into(), json!(text));
            m.insert("source".into(), json!({"x": sp.0, "y": sp.1}));
            m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
            self.push_effect(m);
        }
    }

    fn emit_ff_flourishes(&mut self, src: usize, act: &Act) {
        let mut items: Vec<(usize, &'static str, &'static str)> = Vec::new();
        if let Act::Spell(c) = act {
            if c.spell == SpellId::MageArmor {
                let tgts: Vec<usize> = if c.targets.is_empty() { vec![src] } else { c.targets.clone() };
                for t in tgts {
                    items.push((t, "mage_armor", "MAGE ARMOR"));
                }
            }
            if self.replay_version >= 19 && c.spell == SpellId::Invisibility {
                let tgts: Vec<usize> = if c.targets.is_empty() { vec![src] } else { c.targets.clone() };
                for t in tgts {
                    if !self.concealed_from_heroes(t) {
                        let who = self.unit_display_name(t).to_string();
                        self.push_log(&format!("{who} becomes invisible."), "status", self.current_round());
                        items.push((t, "invisibility", "INVISIBLE"));
                    }
                }
            }
        }
        if !(self.replay_version >= 19 && self.concealed_from_heroes(src)) {
            match act {
                Act::Dodge => items.push((src, "dodge", "DODGE")),
                Act::Dash => items.push((src, "dash", "DASH")),
                Act::DashBonus => items.push((src, "dash_bonus", "DASH")),
                Act::SteadyAim => items.push((src, "steady_aim", "STEADY AIM")),
                Act::AdrenalineRush => items.push((src, "adrenaline_rush", "ADRENALINE")),
                Act::Disengage => items.push((src, "disengage", "DISENGAGE")),
                Act::DisengageBonus => items.push((src, "disengage_bonus", "DISENGAGE")),
                Act::HideBonus => items.push((src, "hide_bonus", "HIDE")),
                Act::Stand => items.push((src, "stand", "STAND")),
                Act::Rage => items.push((src, "rage", "RAGE")),
                Act::ExtendRage => items.push((src, "extend_rage", "RAGE")),
                Act::RecklessAttack => items.push((src, "reckless_attack", "RECKLESS")),
                Act::NpcVanish if self.replay_version >= 19 => {
                    let who = self.unit_display_name(src).to_string();
                    self.push_log(&format!("{who} vanishes from sight."), "status", self.current_round());
                    items.push((src, "invisibility", "INVISIBLE"));
                }
                Act::PatientDefenseDisengage if self.replay_version >= 38 => {
                    items.push((src, "disengage_bonus", "DISENGAGE"));
                }
                Act::PatientDefenseDodge if self.replay_version >= 38 => {
                    items.push((src, "dodge", "PATIENT DEFENSE"));
                }
                Act::StepOfTheWindDash if self.replay_version >= 38 => {
                    items.push((src, "dash_bonus", "DASH"));
                }
                Act::StepOfTheWindDisengageDash if self.replay_version >= 38 => {
                    items.push((src, "dash_bonus", "STEP OF THE WIND"));
                }
                Act::UncannyMetabolism if self.replay_version >= 38 => {
                    items.push((src, "uncanny_metabolism", "FOCUS"));
                }
                Act::HexTransfer { .. } if self.replay_version >= 39 => {
                    items.push((src, "hex", "HEX"));
                }
                Act::MoveHuntersMark { .. } if self.replay_version >= 40 => {
                    items.push((src, "hunters_mark", "HUNTER'S MARK"));
                }
                _ => {}
            }
        }
        let (src_id, sp) = {
            let f = self.fight.as_ref().unwrap();
            (f.units[src].id.clone(), f.units[src].pos)
        };
        for (entity, variant, text) in items {
            let (tgt_id, tp) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[entity].id.clone(), f.units[entity].pos)
            };
            let mut m = Map::new();
            m.insert("type".into(), json!("attack"));
            m.insert("style".into(), json!("buff"));
            m.insert("variant".into(), json!(variant));
            m.insert("source_id".into(), json!(src_id));
            m.insert("target_id".into(), json!(tgt_id));
            m.insert("outcome".into(), json!("hit"));
            m.insert("amount".into(), json!(0));
            m.insert("text".into(), json!(text));
            m.insert("source".into(), json!({"x": sp.0, "y": sp.1}));
            m.insert("target".into(), json!({"x": tp.0, "y": tp.1}));
            self.push_effect(m);
        }
    }

    /// Show actions that have no damage, healing or existing flourish. The cue
    /// declares the action taken. Actual saves, HP and conditions have their own events.
    fn emit_action_cue(&mut self, src: usize, act: &Act, first_effect: i64) {
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[src];
        if self.effects.iter().rev().take_while(|e| e["id"].as_i64().unwrap_or_default() > first_effect)
            .any(|e| e["source_id"].as_str() == Some(unit.id.as_str()))
        {
            return;
        }
        let (style, name, target) = match act {
            Act::Spell(c) => {
                let style = match c.spell {
                    SpellId::MistyStep => "teleport",
                    SpellId::ProduceFlame => "firebolt",
                    SpellId::Shillelagh | SpellId::Barkskin | SpellId::Longstrider => "entangle",
                    _ => "buff",
                };
                (style, c.spell.name().to_owned(), c.targets.first().copied())
            }
            Act::WildShape { form_idx } => {
                let name = unit.t.wild_shape_forms.get(*form_idx).map(|s| present_text::title_words(s)).unwrap_or_else(|| "Wild Shape".into());
                ("wild_shape", name, None)
            }
            Act::RevertWildShape => ("wild_shape", "REVERT WILD SHAPE".into(), None),
            Act::NpcTeleport { idx, .. } => ("teleport", present_text::title_words(unit.t.teleports[*idx].name), None),
            Act::NpcAreaAbility { idx, .. } => ("buff", present_text::title_words(unit.t.area_abilities[*idx].name), None),
            Act::LuringSong => ("vicious_mockery", "LURING SONG".into(), None),
            Act::CreateSpellSlot { .. } | Act::ConvertSpellSlot { .. } => ("buff", "FONT OF MAGIC".into(), None),
            Act::FontOfInspiration { .. } => ("buff", "FONT OF INSPIRATION".into(), None),
            Act::WildResurgence { .. } => ("wild_shape", "WILD RESURGENCE".into(), None),
            Act::FirstAid { target } | Act::FirstAidBonus { target } => ("buff", "FIRST AID".into(), Some(*target)),
            Act::ShakeAwake { target } => ("buff", "SHAKE AWAKE".into(), Some(*target)),
            Act::DropGrapple { target } => ("buff", "RELEASE GRAPPLE".into(), Some(*target)),
            _ => return,
        };
        let aim = &f.units[target.unwrap_or(src)];
        let m = json!({
            "type": "attack", "style": style, "variant": "action_cue", "outcome": "hit", "amount": 0,
            "text": name.to_uppercase(), "source_id": unit.id, "target_id": aim.id,
            "source": {"x": unit.pos.0, "y": unit.pos.1}, "target": {"x": aim.pos.0, "y": aim.pos.1},
        });
        self.push_effect(m.as_object().unwrap().clone());
    }

    fn emit_condition_flourishes(&mut self, before: &Value) {
        let mut had: HashMap<String, HashSet<String>> = HashMap::new();
        if let Some(arr) = before.get("units").and_then(Value::as_array) {
            for u in arr {
                if let Some(id) = u.get("id").and_then(Value::as_str) {
                    let set: HashSet<String> = u
                        .get("conditions")
                        .and_then(Value::as_array)
                        .map(|cs| cs.iter().filter_map(Value::as_str).map(str::to_string).collect())
                        .unwrap_or_default();
                    had.insert(id.to_string(), set);
                }
            }
        }
        let order: Vec<usize> = self.fight.as_ref().unwrap().order.clone();
        for u in order {
            if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                continue;
            }
            let (uid, pos, is_paralyzed) = {
                let f = self.fight.as_ref().unwrap();
                (f.units[u].id.clone(), f.units[u].pos, f.units[u].has(St::Paralyzed))
            };
            let prev = had.get(&uid);
            if is_paralyzed && !prev.map_or(false, |s| s.contains("paralyzed")) {
                let mut m = Map::new();
                m.insert("type".into(), json!("attack"));
                m.insert("style".into(), json!("undead"));
                m.insert("variant".into(), json!("paralyzed"));
                m.insert("source_id".into(), json!(uid));
                m.insert("target_id".into(), json!(uid));
                m.insert("outcome".into(), json!("hit"));
                m.insert("amount".into(), json!(0));
                m.insert("text".into(), json!("PARALYZED"));
                m.insert("source".into(), json!({"x": pos.0, "y": pos.1}));
                m.insert("target".into(), json!({"x": pos.0, "y": pos.1}));
                self.push_effect(m);
            }
        }
    }

    // ------------------------------------------------------------------
    // Human Candidate List (`FFArena._build_candidates`)
    // ------------------------------------------------------------------

    fn movement_candidates(&self, actor: usize) -> Vec<Act> {
        let f = self.fight.as_ref().unwrap();
        let budget = f.units[actor].available_movement().div_euclid(5);
        if budget <= 0 || f.units[actor].riding.is_some() {
            return Vec::new();
        }
        if self.replay_version >= 3 {
            let masked = if self.replay_version >= 8 && f.units[actor].team == 0 {
                (0..f.units.len()).filter(|&i| self.concealed_from_heroes(i)).fold(0, |m, i| m | 1 << i)
            } else { 0 };
            return crate::batch::movement_paths(f, actor, masked, false, None).into_iter().map(Act::Move).collect();
        }
        let origin = f.units[actor].pos;
        let mut results: Vec<Vec<Pos>> = Vec::new();

        // 1. Native 8-neighbour one-step moves (`autobuild(MoveAction)`)
        for dx in -1..=1 {
            for dy in -1..=1 {
                if dx == 0 && dy == 0 {
                    continue;
                }
                let next = (origin.0 + dx, origin.1 + dy);
                if !self.bidir_passable(f, actor, origin, next) || !f.placeable(actor, next) {
                    continue;
                }
                let trial = [origin, next];
                let (moves, _) = f.compute_actual_moves(actor, &trial, budget);
                if moves.len() > 1 {
                    results.push(moves);
                }
            }
        }

        // 2. Cardinal BFS (`(0, -1), (-1, 0), (1, 0), (0, 1)`) keeping distinct paths
        let mut queue: VecDeque<Vec<Pos>> = VecDeque::new();
        let mut visited: HashSet<Pos> = HashSet::new();
        queue.push_back(vec![origin]);
        visited.insert(origin);

        while let Some(path) = queue.pop_front() {
            let (x, y) = *path.last().unwrap();
            for (dx, dy) in [(0, -1), (-1, 0), (1, 0), (0, 1)] {
                let (nx, ny) = (x + dx, y + dy);
                if visited.contains(&(nx, ny)) || !f.grid.in_bounds(nx, ny) {
                    continue;
                }
                if !self.bidir_passable(f, actor, (x, y), (nx, ny)) || !f.placeable(actor, (nx, ny)) {
                    continue;
                }
                let mut trial = path.clone();
                trial.push((nx, ny));
                let (actual, _) = f.compute_actual_moves(actor, &trial, budget);
                if actual != trial {
                    continue;
                }
                visited.insert((nx, ny));
                if !results.iter().any(|r| r == &trial) {
                    results.push(trial.clone());
                }
                queue.push_back(trial);
            }
        }

        results.into_iter().map(Act::Move).collect()
    }

    fn bidir_passable(&self, f: &Fight, actor: usize, from: Pos, to: Pos) -> bool {
        f.grid.in_bounds(to.0, to.1) && f.passable(actor, to) && f.passable(actor, from)
    }

    fn build_candidates(&mut self) {
        if self.cache_revision == Some(self.revision) {
            return;
        }
        self.candidates.clear();
        self.action_views.clear();
        self.areas.clear();
        self.cache_revision = Some(self.revision);
        if self.in_setup || self.finished {
            return;
        }
        let Some(f_ref) = &self.fight else { return };
        let actor = self.acting_unit(f_ref);
        if self.replay_version >= 19 && self.concealed_from_heroes(actor) {
            return;
        }

        let mut raw_cands: Vec<HumanCandidate> = Vec::new();
        let incap = self.fight.as_ref().unwrap().units[actor].incapacitated();
        if self.interrupted_move.is_some() {
            raw_cands.extend(self.movement_candidates(actor).into_iter().filter(|act|
                matches!(act, Act::Move(path) if f_ref.champion_move_fits(actor, path)))
                .map(|act| HumanCandidate { act, exhale_aim: None }));
        } else if let Some(rays) = f_ref.pending_rays(actor) {
            raw_cands.extend(f_ref.ray_choices(actor, rays).into_iter()
                .map(|act| HumanCandidate { act, exhale_aim: None }));
        } else if incap {
            if let Some(step) = self.fight.as_mut().unwrap().flee_step(actor) {
                raw_cands.push(HumanCandidate { act: Act::Move(step), exhale_aim: None });
            }
        } else {
            // 1. Attacks & BlindAttacks
            let mut non_spell = Vec::new();
            {
                let f = self.fight.as_mut().unwrap();
                let refresh = !f.units[actor].t.pc
                    || (0..f.units[actor].t.attacks.len()).any(|a| f.can_attack(actor, a))
                    || (f.units[actor].bonus > 0 && f.units[actor].two_weapon);
                let sensed = if self.replay_version < 19 && refresh {
                    let (entries, heard) = f.sensed_split(actor);
                    Some(
                        entries
                            .into_iter()
                            .enumerate()
                            .filter(|&(_, (c, _))| !f.allies(actor, c))
                            .map(|(k, (_, p))| (p, k < heard))
                            .collect::<Vec<_>>(),
                    )
                } else {
                    None
                };
                // For replay_version >= 19 (web human turns only; batch trainer & AI untouched):
                // every weapon attack can target any legal square in reach/range without Total
                // Cover, regardless of whether an unseen creature is there (SRD 5.2.1 "Unseen
                // Attackers and Targets"). Squares holding a visible conscious creature (ally or
                // enemy already targeted by Act::Attack) are excluded so visible targets use
                // direct attacks and allies aren't misclicked.
                let visible_conscious_squares: HashSet<Pos> = if self.replay_version >= 19 {
                    (0..f.units.len())
                        .filter(|&u| u != actor && f.units[u].conscious() && f.can_see(actor, u))
                        .flat_map(|u| f.unit_cells(u))
                        .collect()
                } else {
                    HashSet::new()
                };
                for (ai, def) in f.units[actor].t.attacks.iter().enumerate() {
                    if !f.can_attack(actor, ai) || !f.attack_available(actor, ai) {
                        continue;
                    }
                    let mut visible_target_squares: HashSet<Pos> = HashSet::new();
                    for t in 0..f.units.len() {
                        if t == actor || !f.opposing(actor, t) || f.units[t].dead() || !f.can_see(actor, t) {
                            continue;
                        }
                        if f.dist(actor, t) * 5 > def.range_max {
                            continue;
                        }
                        if def.save_immune && f.units[t].save_immune_to.contains(&(actor, def.name)) {
                            continue;
                        }
                        if f.rule_version() >= 30 && f.is_charmed_by(actor, t) {
                            continue;
                        }
                        visible_target_squares.extend(f.unit_cells(t));
                        non_spell.push(Act::Attack { atk: ai, target: t, reaction: false });
                        if self.replay_version >= 35
                            && f.rule_version() >= 32
                            && f.units[actor].t.cunning_strike
                            && f.preview_sneak_attack_eligible(actor, t, ai)
                        {
                            for strike in [
                                crate::rogue::CunningStrike::Trip,
                                crate::rogue::CunningStrike::Withdraw,
                                crate::rogue::CunningStrike::Poison,
                            ] {
                                if f.can_cunning_strike(actor, t, strike) {
                                    non_spell.push(Act::CunningStrikeAttack { atk: ai, target: t, strike });
                                }
                            }
                        }
                    }
                    if self.replay_version >= 19 {
                        if def.save_attack.is_none() && !def.no_damage {
                            let here = f.units[actor].pos;
                            let span = i32::from(if self.replay_version >= 23 {
                                f.effective_token_size(actor)
                            } else {
                                f.units[actor].t.token_size
                            }) - 1;
                            let reach_sq = (def.range_max / 5).max(1);
                            let x0 = (here.0 - reach_sq).max(0);
                            let x1 = (here.0 + span + reach_sq).min(self.grid.w - 1);
                            let y0 = (here.1 - reach_sq).max(0);
                            let y1 = (here.1 + span + reach_sq).min(self.grid.h - 1);
                            for y in y0..=y1 {
                                for x in x0..=x1 {
                                    let sq = (x, y);
                                    if visible_target_squares.contains(&sq) || visible_conscious_squares.contains(&sq) {
                                        continue;
                                    }
                                    if f.can_blind_attack_from_unit(actor, sq, def.range_max) {
                                        non_spell.push(Act::BlindAttack { atk: ai, square: sq, heard: false });
                                    }
                                }
                            }
                        }
                    } else if let Some(ref s_list) = sensed {
                        if def.save_attack.is_none() {
                            let mut seen = Vec::new();
                            for &(sq, heard) in s_list {
                                if seen.contains(&sq) {
                                    continue;
                                }
                                seen.push(sq);
                                if f.can_blind_attack_from_unit(actor, sq, def.range_max) {
                                    non_spell.push(Act::BlindAttack { atk: ai, square: sq, heard });
                                }
                            }
                        }
                    }
                }

                f.mount_action_candidates(actor, &mut non_spell, true);
                if f.rule_version >= 34 {
                    f.steed_bonus_candidates(actor, &mut non_spell, true);
                }
                let unit = &f.units[actor];
                if unit.action > 0 {
                    non_spell.push(Act::Dodge);
                    non_spell.push(Act::Dash);
                    if f.rule_version() >= 6 { non_spell.push(Act::Disengage); }
                    if f.rule_version() >= 16 {
                        if f.units[actor].t.pc {
                            for t in 0..f.units.len() {
                                if t != actor
                                    && f.allies(actor, t)
                                    && !f.units[t].dead()
                                    && f.units[t].unconscious()
                                    && !f.units[t].has(St::Stable)
                                    && (f.rule_version() < 32 || f.units[t].hp <= 0)
                                    && (f.dist(actor, t) == 1 || (f.rule_version() >= 28 && f.dist(actor, t) == 0))
                                    && f.can_see(actor, t)
                                {
                                    non_spell.push(Act::FirstAid { target: t });
                                }
                            }
                        }
                        if f.units[actor].is_grappled() {
                            let grapplers: Vec<usize> = f.units[actor].grappled_by.iter().map(|&(g, _)| g).collect();
                            for g in grapplers {
                                non_spell.push(Act::EscapeGrapple { target: g });
                            }
                        }
                        if f.units[actor].conscious() && !f.active_effects(actor, EffKey::EscapableRestraint).is_empty() {
                            non_spell.push(Act::BreakFree { target: actor });
                        }
                    }
                }
                if unit.t.second_wind_uses > 0
                    && unit.bonus > 0
                    && unit.second_wind_count > 0
                    && (unit.hp < f.max_hp_of(actor) || (f.rule_version() >= 23 && unit.t.tactical_shift))
                {
                    non_spell.push(Act::SecondWind);
                }
                if unit.t.action_surge_uses > 0 && !unit.action_surge_flag && unit.action_surge_count > 0 {
                    non_spell.push(Act::ActionSurge);
                }
                let mut touch = Vec::new();
                f.lay_on_hands_candidates(actor, &mut touch);
                non_spell.extend(touch.into_iter().filter(|act| match act {
                    Act::LayOnHands { target, .. } => f.allies(actor, *target) || f.can_see(actor, *target),
                    _ => false,
                }));
                if f.r34_can_dismiss_sacred_weapon(actor) {
                    non_spell.push(Act::DismissSacredWeapon);
                }
                if f.can_divine_sense(actor) {
                    non_spell.push(Act::DivineSense);
                }
                f.r35_monk_candidates(actor, &mut non_spell);
                f.r36_push_hex_transfer_candidates(actor, &mut non_spell);
                f.r37_push_move_hm_candidates(actor, &mut non_spell);
                f.r37_push_horde_breaker_candidates(actor, &mut non_spell);
                if unit.t.nimble_escape.is_some() && unit.bonus > 0 {
                    non_spell.push(Act::DisengageBonus);
                }
                if unit.bonus > 0 && (unit.t.nimble_escape.is_some() || f.shadow_can_hide(actor)) {
                    non_spell.push(Act::HideBonus);
                }
                let speed = f.speed_of(actor);
                let stand_mv = if f.rule_version() >= 23 {
                    f.units[actor].stand_movement()
                } else {
                    f.units[actor].available_movement()
                };
                if f.units[actor].prone() && speed > 0 && stand_mv >= speed / 2 {
                    non_spell.push(Act::Stand);
                }
                if f.units[actor].t.pc {
                    f.feature_candidates(actor, &mut non_spell);
                    f.barbarian_candidates(actor, &mut non_spell);
                    non_spell.extend(f.bardic_inspiration_candidates(actor));
                    if f.rule_version() >= 27 {
                        f.font_of_inspiration_candidates(actor, &mut non_spell);
                        f.shake_awake_candidates(actor, &mut non_spell);
                    }
                    if f.rule_version() >= 28 {
                        f.push_rule28_candidates(actor, &mut non_spell);
                    }
                    if f.rule_version() >= 29 {
                        f.add_druid_actions(actor, &mut non_spell);
                        non_spell.retain(|a| !matches!(a, Act::LandsAid { .. }));
                        non_spell.extend(f.human_lands_aid_candidates(actor));
                    }
                    if f.rule_version() >= 33 {
                        f.push_rule33_human_candidates(actor, &mut non_spell);
                    }
                }
                if self.replay_version >= 32 && self.monster_control == "manual" {
                    f.npc_special_candidates(actor, &mut non_spell, true);
                }
                non_spell.retain(|a| !matches!(a, Act::DragonsBreathExhale));
            }
            for a in non_spell {
                raw_cands.push(HumanCandidate { act: a, exhale_aim: None });
            }

            // 2. Spells (`auto_target=False`)
            let mut spells = Vec::new();
            {
                let f = self.fight.as_mut().unwrap();
                if f.units[actor].t.caster.is_some() {
                    f.units[actor].pools_init = true;
                    f.human_spell_candidates(actor, &mut spells);
                }
            }
            for a in spells {
                raw_cands.push(HumanCandidate { act: a, exhale_aim: None });
            }

            // 3. Aimed `DragonsBreathExhale` (`_exhale_actions`)
            {
                let f = self.fight.as_ref().unwrap();
                if f.active_breath(actor).is_some() && f.units[actor].action > 0 {
                    let origin = f.units[actor].pos;
                    for aim in f.cone_aims(origin) {
                        if !f.squares_in_cone(origin, aim, 3, true).is_empty() {
                            raw_cands.push(HumanCandidate { act: Act::DragonsBreathExhale, exhale_aim: Some(aim) });
                        }
                    }
                }
            }

            // 4. Movement (`_movement_actions`)
            for m in self.movement_candidates(actor) {
                raw_cands.push(HumanCandidate { act: m, exhale_aim: None });
            }
            // 5. Rule 33 / Web v36: enforce Command (Flee / Approach / etc.) on manual turns too!
            if self.replay_version >= 36 {
                let f = self.fight.as_ref().unwrap();
                if f.units[actor].command_word.is_some() {
                    let mut acts: Vec<Act> = raw_cands.iter().map(|c| c.act.clone()).collect();
                    f.filter_command_human_candidates(actor, &mut acts);
                    raw_cands = acts.into_iter().map(|act| HumanCandidate { act, exhale_aim: None }).collect();
                }
            }
        }

        // Filter (`_human_filter`) and build sort keys (`FFArena._build_candidates`)
        let mut keyed: Vec<(FFArenaKey, HumanCandidate, Vec<usize>, Vec<String>, Option<Pos>, &'static str, Option<Pos>)> = Vec::new();
        for cand in raw_cands {
            if let Act::Spell(ref c) = cand.act {
                if let Some(ht) = c.heightened_target.filter(|_| c.point.is_some() || c.multi) {
                    if self.concealed_from_heroes(ht) {
                        continue;
                    }
                }
            }
            let (targets, target_ids, dest, weapon, point, spell_opt, at_lvl_str, mm_str, mode_str, thrown_str, path_str) = {
                let f = self.fight.as_ref().unwrap();
                match &cand.act {
                    Act::Move(path) => {
                        let d = path.last().copied();
                        (Vec::new(), Vec::new(), d, "", None, None, "None".into(), "None".into(), "None".into(), "None".into(), py_path_str(Some(path)))
                    }
                    Act::Attack { atk, target, .. } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        let thrown = if f.units[actor].t.pc { Some(def.thrown) } else { def.thrown.then_some(true) };
                        let thrown_s = if f.units[actor].t.pc { py_bool_opt_str(Some(def.thrown)) } else { py_bool_opt_str(if def.thrown { Some(true) } else { Some(false) }) };
                        let _ = thrown;
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            "None".into(),
                            thrown_s,
                            "None".into(),
                        )
                    }
                    Act::BlindAttack { atk, square, .. } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        let thrown_s = py_bool_opt_str(Some(def.thrown));
                        // In v19+, sort square attacks deterministically by coordinate AFTER
                        // direct visible-target attacks (never revealing hidden occupancy).
                        let sort_tids = if self.replay_version >= 19 {
                            vec![format!("~{:02},{:02}", square.0, square.1)]
                        } else {
                            Vec::new()
                        };
                        (Vec::new(), sort_tids, None, def.name, None, None, "None".into(), "None".into(), "None".into(), thrown_s, "None".into())
                    }
                    Act::SteedHeal { target } | Act::SteedGlare { target } => (
                        vec![*target], vec![f.units[*target].id.clone()], None, "", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::SteedFeyStep { destination } => (
                        Vec::new(), Vec::new(), Some(*destination), "", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::MartialArtsUnarmed { target } | Act::FlurryOfBlows { target } => (
                        vec![*target], vec![f.units[*target].id.clone()], None, "unarmed_attack", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::MountSteed { steed } => (
                        vec![*steed], vec![f.units[*steed].id.clone()], Some(f.units[*steed].pos),
                        "", None, None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::MoveSteed { path } => (
                        Vec::new(), Vec::new(), path.last().copied(), "", None, None,
                        "None".into(), "None".into(), "None".into(), "None".into(),
                        path.iter().map(|(x, y)| format!("{x},{y}")).collect::<Vec<_>>().join(";"),
                    ),
                    Act::DismountSteed { pos } => (
                        Vec::new(), Vec::new(), Some(*pos), "", None, None, "None".into(), "None".into(),
                        "None".into(), "None".into(), "None".into(),
                    ),
                    Act::FindSteed { kind, pos, level, free } => (
                        Vec::new(), Vec::new(), None, "", Some(*pos), Some(SpellId::FindSteed),
                        level.to_string(), "None".into(), kind.key().into(),
                        if *free { "free".into() } else { "slot".into() }, "None".into(),
                    ),
                    Act::MagicWeapon { holder, weapon, level, free } => (
                        vec![*holder], vec![f.units[*holder].id.clone()], None, "", None,
                        Some(SpellId::MagicWeapon), level.to_string(), "None".into(),
                        if *free { "free".into() } else { "slot".into() }, "None".into(),
                        f.r34_weapon_label(*holder, *weapon),
                    ),
                    Act::SacredWeaponAttack { atk, target, choice } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target], vec![f.units[*target].id.clone()], None, def.name, None, None,
                            "None".into(), "None".into(), choice.key().into(), py_bool_opt_str(Some(def.thrown)),
                            choice.weapon.copy.to_string(),
                        )
                    }
                    Act::Cleave { atk, target } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            "None".into(),
                            py_bool_opt_str(Some(def.thrown)),
                            "None".into(),
                        )
                    }
                    Act::Spell(c) => {
                        let tids: Vec<String> = c.targets.iter().map(|&t| f.units[t].id.clone()).collect();
                        let mm = match (c.mm, c.heightened_target.filter(|_| c.point.is_some() || c.multi)) {
                            (Some(m), Some(ht)) => format!("{}:{}", m.key(), f.units[ht].id),
                            (Some(m), None) => m.key().to_string(),
                            (None, _) => "None".to_string(),
                        };
                        (
                            c.targets.clone(),
                            tids,
                            None,
                            "",
                            c.point,
                            Some(c.spell),
                            c.at_level.to_string(),
                            mm,
                            "None".into(),
                            "None".into(),
                            "None".into(),
                        )
                    }
                    Act::CreateSpellSlot { level } | Act::ConvertSpellSlot { level } | Act::FontOfInspiration { level } => (
                        Vec::new(), Vec::new(), None, "", None, None, level.to_string(),
                        "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::DivineSpark { target, heal, .. } => {
                        let mode = if *heal { "heal" } else { "harm" };
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            "",
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            mode.into(),
                            "None".into(),
                            "None".into(),
                        )
                    }
                    Act::LayOnHands { target, heal, cure_poison } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        heal.to_string(),
                        "None".into(),
                        if *cure_poison { "heal_poison".into() } else { "heal".into() },
                        "None".into(),
                        "None".into(),
                    ),
                    Act::PreserveLife(_) => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::SpiritualWeaponMove { to } => (Vec::new(), Vec::new(), None, "", Some(*to), None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into()),
                    Act::SpiritualWeaponAttack { target } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::DragonsBreathExhale => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        cand.exhale_aim,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::TwoWeaponAttack { atk, target, .. } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            "None".into(),
                            py_bool_opt_str(Some(def.thrown)),
                            "None".into(),
                        )
                    }
                    Act::CunningStrikeAttack { atk, target, strike } => {
                        let def = &f.units[actor].t.attacks[*atk];
                        (
                            vec![*target],
                            vec![f.units[*target].id.clone()],
                            None,
                            def.name,
                            None,
                            None,
                            "None".into(),
                            "None".into(),
                            strike.key().into(),
                            py_bool_opt_str(Some(def.thrown)),
                            "None".into(),
                        )
                    }
                    Act::WildShape { form_idx } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        format!("ws_{form_idx}"),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::RevertWildShape => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "revert_ws".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::LandsAid { center, .. } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        Some(*center),
                        None,
                        "None".into(),
                        "None".into(),
                        "lands_aid".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::WildResurgence { to_spell_slot, slot_level } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        slot_level.to_string(),
                        "None".into(),
                        if *to_spell_slot { "ws_to_slot".into() } else { "slot_to_ws".into() },
                        "None".into(),
                        "None".into(),
                    ),
                    Act::ProduceFlameThrow { target } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "produce_flame_throw".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::NpcAreaAbility { idx, target } => (
                        Vec::new(), Vec::new(), None, f.units[actor].t.area_abilities[*idx].name,
                        *target, None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::NpcTeleport { idx, dest } => (
                        Vec::new(), Vec::new(), Some(*dest), f.units[actor].t.teleports[*idx].name,
                        Some(*dest), None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into(),
                    ),
                    Act::CallLightningBolt { center } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        Some(*center),
                        None,
                        "None".into(),
                        "None".into(),
                        "call_lightning_bolt".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::CunningStrikeWithdraw(path) => (
                        Vec::new(),
                        Vec::new(),
                        path.last().copied(),
                        "",
                        path.last().copied(),
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::Shove { target, push, .. } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        if *push { "push".into() } else { "prone".into() },
                        "None".into(),
                        "None".into(),
                    ),
                    Act::Help { target, skill } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        skill.unwrap_or("none").into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::Ready { trigger, prepared } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        format!("{}:{}", trigger.key(), prepared.key()),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::Grapple { target, .. }
                    | Act::FirstAid { target }
                    | Act::FirstAidBonus { target }
                    | Act::EscapeGrapple { target }
                    | Act::BardicInspiration { target }
                    | Act::ShakeAwake { target } => (
                        vec![*target],
                        vec![f.units[*target].id.clone()],
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    Act::BreakFree { .. } => (
                        Vec::new(),
                        Vec::new(),
                        None,
                        "",
                        None,
                        None,
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                        "None".into(),
                    ),
                    _ => (Vec::new(), Vec::new(), None, "", None, None, "None".into(), "None".into(), "None".into(), "None".into(), "None".into()),
                }
            };

            // Earlier recordings filtered aim points by actual enemy occupancy.
            // Current players can aim at any legal square without learning who is hidden there.
            if let Some(pt) = point.filter(|_| self.replay_version < 7) {
                if matches!(cand.act, Act::Spell(_) | Act::DragonsBreathExhale) && spell_opt != Some(SpellId::DragonsBreath) {
                    if let Some((_, cells)) = self.action_area_info(actor, &cand.act, Some(pt)) {
                        let f = self.fight.as_ref().unwrap();
                        let has_foe = cells.iter().any(|&[x, y]| {
                            f.token_at((x, y))
                                .map_or(false, |e| e != actor && f.opposing(actor, e) && (self.replay_version < 3 || !f.units[e].dead()))
                        });
                        if !has_foe {
                            continue;
                        }
                    }
                }
            }

            let spell_or_weapon = match spell_opt {
                Some(s) => s.key().to_string(),
                None => weapon.to_string(),
            };
            let sort_key = FFArenaKey {
                action_type: cand.act.kind().to_string(),
                spell_or_weapon,
                target_ids: target_ids.clone(),
                destination: py_dest_str(dest),
                point: py_point_str(point),
                at_level: at_lvl_str,
                metamagic: mm_str,
                mode: mode_str,
                thrown: thrown_str,
                path: path_str,
            };
            keyed.push((sort_key, cand, targets, target_ids, dest, weapon, point));
        }

        keyed.sort_by(|a, b| a.0.cmp(&b.0));

        for (idx, (_, cand, targets, target_ids, dest, weapon, point)) in keyed.into_iter().enumerate() {
            let view = self.build_action_view(idx, actor, &cand, &targets, &target_ids, dest, weapon, point);
            let aid = view.get("id").and_then(Value::as_str).unwrap().to_string();
            self.candidates.insert(aid, cand);
            self.action_views.push(view);
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn build_action_view(
        &mut self,
        index: usize,
        actor: usize,
        cand: &HumanCandidate,
        targets: &[usize],
        target_ids: &[String],
        dest: Option<Pos>,
        weapon: &'static str,
        point: Option<Pos>,
    ) -> Value {
        let kind = cand.act.kind();
        let spell_opt: Option<&Cast> = match &cand.act {
            Act::Spell(c) => Some(c),
            _ => None,
        };
        let spell_key = spell_opt.map(|c| c.spell.key());

        let category = match kind {
            "move" => "move",
            "attack" | "cleave" => "attack",
            "spell" | "dragons_breath_exhale" | "spiritual_weapon_attack" | "spiritual_weapon_move" => "spell",
            "dodge" => "dodge",
            "dash" => "dash",
            "stand" => "stand",
            _ => "feature",
        };

        let mut label = match kind {
            "second_wind" => "Second Wind".to_string(),
            "action_surge" => "Action Surge".to_string(),
            "divine_spark" => "Divine Spark".to_string(),
            "channel_divinity_turn_undead" => "Turn Undead".to_string(),
            "divine_sense" => "Divine Sense".to_string(),
            "mount_steed" => "Mount Steed".into(),
            "dismount_steed" => "Dismount".into(),
            "move_steed" => "Move Steed".into(),
            "steed_dash" => "Steed Dash".into(),
            "steed_disengage" => "Steed Disengage".into(),
            "steed_dodge" => "Steed Dodge".into(),
            "steed_heal" => "Healing Touch".into(),
            "steed_glare" => "Fell Glare".into(),
            "steed_fey_step" => "Fey Step".into(),
            "sacred_weapon_attack" => "Sacred Weapon".to_string(),
            "dismiss_sacred_weapon" => "Dismiss Sacred Weapon".to_string(),
            "preserve_life" if self.replay_version >= 7 => {
                if let Act::PreserveLife(alloc) = &cand.act {
                    let splits = alloc.iter().map(|&(target, hp)| format!("{} +{hp} HP", self.unit_display_name(target)))
                        .collect::<Vec<_>>().join(", ");
                    format!("Preserve Life ({splits})")
                } else { "Preserve Life".to_string() }
            }
            "preserve_life" => "Preserve Life".to_string(),
            "innate_sorcery" => "Innate Sorcery".to_string(),
            "dragons_breath_exhale" => "Dragon's Breath: exhale".to_string(),
            "spiritual_weapon_attack" => "Spiritual Weapon: strike".to_string(),
            "spiritual_weapon_move" => "Spiritual Weapon: move".to_string(),
            "disengage" | "disengage_bonus" => "Disengage".to_string(),
            "hide_bonus" => "Hide".to_string(),
            "rage" => "Rage".to_string(),
            "extend_rage" => "Extend Rage".to_string(),
            "reckless_attack" => "Reckless Attack".to_string(),
            "cleave" => "Cleave".to_string(),
            "first_aid" => "First Aid".to_string(),
            "escape_grapple" => "Escape Grapple".to_string(),
            "break_free" => "Break Free".to_string(),
            "bardic_inspiration" => "Bardic Inspiration".to_string(),
            "npc_area_ability" | "npc_teleport" => present_text::title_words(weapon),
            "npc_vanish" => "Vanish".to_string(),
            _ if spell_key.is_some() => self.spell_display_name(spell_key.unwrap()),
            "attack" => present_text::title_words(weapon),
            _ => present_text::title_words(kind),
        };

        match &cand.act {
            Act::CreateSpellSlot { level } => label = format!("Font of Magic: create level {level} spell slot ({} sorcery points)", Fight::slot_creation_cost(*level)),
            Act::ConvertSpellSlot { level } => label = format!("Font of Magic: convert level {level} spell slot to sorcery points"),
            Act::FontOfInspiration { level } => label = format!("Font of Inspiration: spend level {level} slot (+1 Bardic Inspiration)"),
            Act::ShakeAwake { target } => {
                let ally = self.unit_display_name(*target);
                label = format!("Shake Awake ({ally})");
            }
            Act::DashBonus => label = "Dash (Cunning Action)".into(),
            Act::SteadyAim => label = "Steady Aim (Bonus: Advantage, Speed 0)".into(),
            Act::AdrenalineRush => label = "Adrenaline Rush (Bonus: Dash + Temp HP)".into(),
            Act::TwoWeaponAttack { atk, nick, .. } => {
                let w = present_text::title_words(weapon);
                let is_thrown = self.replay_version >= 36
                    && self.fight.as_ref().is_some_and(|f| f.units[actor].t.attacks.get(*atk).is_some_and(|a| a.thrown));
                label = match (is_thrown, *nick) {
                    (true, true) => format!("{w} (thrown, Nick)"),
                    (true, false) => format!("{w} (thrown, Off-Hand Bonus)"),
                    (false, true) => format!("{w} (Nick)"),
                    (false, false) => format!("{w} (Off-Hand Bonus)"),
                };
            }
            Act::Grapple { target, .. } => {
                let t = self.unit_display_name(*target);
                label = format!("Grapple ({t})");
            }
            Act::Shove { target, push, .. } => {
                let t = self.unit_display_name(*target);
                label = if *push { format!("Shove: Push 5 ft ({t})") } else { format!("Shove: Knock Prone ({t})") };
            }
            Act::Help { target, skill } => {
                let t = self.unit_display_name(*target);
                label = match skill {
                    Some(sk) => format!("Help: {} ({t})", present_text::title_words(sk)),
                    None => format!("Help ({t})"),
                };
            }
            Act::Hide => label = "Hide (Action)".into(),
            Act::Spell(c) if self.replay_version >= 36 && c.spell == SpellId::Command => {
                if let Some(word) = c.cmd {
                    label = format!("Command ({})", present_text::title_words(word.key()));
                }
            }
            Act::Ready { trigger, prepared } => {
                let prep_label = match prepared {
                    crate::reactions::ReadyPrepared::Attack { atk, .. } => {
                        let a_opt = self.fight.as_ref().unwrap().units[actor].t.attacks.get(*atk);
                        let w = a_opt.map(|a| a.name).unwrap_or("attack");
                        let base = present_text::title_words(w);
                        if a_opt.is_some_and(|a| a.thrown) { format!("{base} (Thrown)") } else { base }
                    }
                    crate::reactions::ReadyPrepared::Spell { spell, .. } => self.spell_display_name(spell.key()),
                    crate::reactions::ReadyPrepared::Move { .. } => "Move".to_string(),
                };
                let target_hint = match prepared {
                    crate::reactions::ReadyPrepared::Move { .. } => "",
                    crate::reactions::ReadyPrepared::Spell { spell, .. }
                        if crate::engine::Fight::is_healing_ready_spell(*spell) =>
                    {
                        " [targets downed ally]"
                    }
                    _ => match trigger {
                        crate::reactions::ReadyTriggerKind::AllyAttacks => " [targets attacked enemy]",
                        crate::reactions::ReadyTriggerKind::GoesDown { allies_only: true } => " [targets attacker/enemy]",
                        crate::reactions::ReadyTriggerKind::GoesDown { allies_only: false } => " [targets next enemy]",
                        _ => " [targets triggering enemy]",
                    },
                };
                let conc_warn = if matches!(prepared, crate::reactions::ReadyPrepared::Spell { .. })
                    && self.fight.as_ref().is_some_and(|f| f.units[actor].concentration.is_some())
                {
                    " [ends Concentration]"
                } else {
                    ""
                };
                label = format!("Ready: {} → {prep_label}{target_hint}{conc_warn}", trigger.label());
            }
            Act::CunningStrikeAttack { strike, .. } => {
                let w = present_text::title_words(weapon);
                label = format!("{w} — Cunning Strike: {} (-1d6)", strike.label());
            }
            Act::CunningStrikeWithdraw(path) => {
                let dest = path.last().copied().unwrap_or((0, 0));
                label = format!("Withdraw to {},{} (no OA)", dest.0, dest.1);
            }
            Act::FirstAidBonus { target } => {
                let ally = self.unit_display_name(*target);
                label = format!("Fast Hands: Healer's Kit ({ally})");
            }
            Act::WildShape { form_idx } => {
                let form = self.fight.as_ref().unwrap().units[actor].t.wild_shape_forms.get(*form_idx).map(|s| s.as_str()).unwrap_or("beast").to_string();
                label = format!("Wild Shape: {}", present_text::title_words(&form));
            }
            Act::RevertWildShape => label = "Revert Wild Shape".to_string(),
            Act::LandsAid { .. } => label = "Land's Aid".to_string(),
            Act::FindSteed { kind, .. } => {
                label = format!("Find Steed · {}", present_text::title_words(kind.key()));
            }
            Act::MagicWeapon { holder, weapon, .. } => {
                let name = self.fight.as_ref().unwrap().r34_weapon_label(*holder, *weapon);
                label = format!("Magic Weapon · {}", present_text::title_words(&name));
            }
            Act::SacredWeaponAttack { choice, .. } => {
                let how = if choice.radiant { "Radiant" } else { "Weapon damage" };
                label = format!("Sacred Weapon · {} · {how}", present_text::title_words(weapon));
            }
            Act::LayOnHands { heal, cure_poison, .. } => {
                let effect = match (*heal, *cure_poison) {
                    (0, _) => "remove Poisoned".into(),
                    (n, true) => format!("heal {n} HP and remove Poisoned"),
                    (n, false) => format!("heal {n} HP"),
                };
                label = format!("Lay on Hands ({effect})");
            }
            Act::WildResurgence { to_spell_slot, slot_level } => {
                label = if *to_spell_slot { "Wild Resurgence (WS -> L1 Slot)".to_string() }
                        else { format!("Wild Resurgence (L{slot_level} Slot -> WS)") };
            }
            Act::ProduceFlameThrow { target } => {
                let foe = self.unit_display_name(*target);
                label = format!("Produce Flame: Hurl ({foe})");
            }
            Act::CallLightningBolt { center } => label = format!("Call Lightning Bolt at {},{}", center.0, center.1),
            _ => {}
        }

        if self.replay_version >= 7 {
            if self.replay_version < 19 {
                if let Act::BlindAttack { square: (x, y), heard, .. } = &cand.act {
                    let sense = if *heard { "heard" } else { "last known" };
                    label.push_str(&format!(" at unseen square {x},{y} ({sense})"));
                }
            }
            if let Some(c) = spell_opt.filter(|c| matches!(c.spell, SpellId::ChromaticOrb | SpellId::SorcerousBurst) || self.replay_version >= 8 && c.spell == SpellId::DragonsBreath || self.replay_version >= 29 && c.spell == SpellId::ProtectionFromEnergy) {
                if let Some(dt) = c.dt { label.push_str(&format!(" ({})", dt.name())); }
            }
        }
        if self.replay_version >= 6 && spell_key == Some("mage_armor") {
            let f = self.fight.as_ref().unwrap();
            if targets.first().is_some_and(|&t| f.has_spell_effect(t, EffKey::AcOverride, SpellId::MageArmor)) {
                label.push_str(" (already active)");
            }
        }
        if self.replay_version >= 29 && spell_key == Some("lesser_restoration") {
            let f = self.fight.as_ref().unwrap();
            if targets.first().is_some_and(|&t| !f.units[t].has(St::Paralyzed) && !f.units[t].poisoned()) {
                label.push_str(" (no curable condition)");
            }
        }
        if self.replay_version >= 29 && matches!(cand.act, Act::TurnUndead) {
            let f = self.fight.as_ref().unwrap();
            let visible_undead = f.turn_undead_targets(actor).into_iter().filter(|&t| {
                f.opposing(actor, t)
                    && !self.concealed_from_heroes(t)
                    && !self.invisible_unseen_by_heroes(t)
            }).count();
            if visible_undead == 0 {
                label.push_str(" (no visible undead within 30 ft)");
            }
        }

        let f = self.fight.as_ref().unwrap();
        let ray = spell_opt.filter(|c| (15..35).contains(&self.replay_version) && c.spell == SpellId::ScorchingRay).map(|c| {
            let number = f.pending_rays(actor).map_or(1, |rays| rays.next);
            (number, crate::spells::ScorchingRays::count(c.at_level))
        });
        let mut aid_no_hp = Vec::new();
        if let Some(c) = spell_opt.filter(|c| self.replay_version >= 15 && c.spell == SpellId::Aid) {
            let bonus = 5 * (1 + (c.at_level - 2).max(0));
            for &t in targets {
                if f.units[t].hp == 0 && f.aid_effect(t).is_some_and(|old| old >= bonus) {
                    aid_no_hp.push(t);
                }
            }
        }
        let mode_opt: Option<&str> = match &cand.act {
            Act::DivineSpark { heal, .. } => Some(if *heal { "heal" } else { "harm" }),
            _ => None,
        };
        let mm_opt: Option<&str> = spell_opt.and_then(|c| c.mm.map(|m| m.key()));

        let mut option_parts: Vec<String> = Vec::new();
        if let Some(m) = mode_opt {
            option_parts.push(m.replace('_', " "));
        }
        if let Some(mm) = mm_opt {
            if let Some(ht) = spell_opt.and_then(|c| c.heightened_target.filter(|_| c.point.is_some() || c.multi)) {
                option_parts.push(format!("{} ({})", mm.replace('_', " "), self.unit_display_name(ht)));
            } else {
                option_parts.push(mm.replace('_', " "));
            }
        }

        // Exact `UndeadWebArena._cost` + `FFArena._action_view`
        let cost = match (kind, &cand.act) {
            (_, Act::FindSteed { level, free, .. }) => {
                if *free { "action · Faithful Steed free cast".to_string() }
                else { format!("action + level {level} slot") }
            }
            (_, Act::MagicWeapon { level, free, .. }) => {
                if *free { "bonus action · free cast".to_string() }
                else { format!("bonus action + level {level} slot") }
            }
            (kind, _) => match kind {
            "spell" if ray.is_some_and(|(number, _)| number > 1) => "part of the same cast".to_string(),
            "move" => {
                if let Act::Move(p) = &cand.act {
                    let steps = if self.replay_version >= 3 {
                        let f = self.fight.as_ref().unwrap();
                        p.iter().skip(1).map(|&q| {
                            if self.replay_version >= 9 && f.token_at(q).is_some_and(|i| self.concealed_from_heroes(i)) {
                                1 + f.units[actor].prone() as i32
                            } else { f.step_cost(actor, q) }
                        }).sum()
                    } else {
                        p.len() as i32 - 1
                    };
                    format!("{} ft", steps * 5)
                } else {
                    "0 ft".to_string()
                }
            }
            "stand" => {
                let speed = self.fight.as_ref().unwrap().speed_of(actor);
                format!("{} ft of movement", speed / 2)
            }
            "create_spell_slot" | "disengage_bonus" | "hide_bonus" | "rage" | "extend_rage" => "bonus action".to_string(),
            "bardic_inspiration" => "bonus action · Bardic Inspiration".to_string(),
            "divine_sense" => "bonus action · Channel Divinity".to_string(),
            "dismiss_sacred_weapon" => "free".to_string(),
            "mount_steed" | "dismount_steed" => format!("{} ft of movement", f.speed_of(actor) / 2),
            "steed_dash" | "steed_disengage" | "steed_dodge" => "steed’s action".to_string(),
            "move_steed" => "steed’s movement".to_string(),
            "steed_heal" | "steed_glare" | "steed_fey_step" => "bonus action · once per Long Rest".into(),
            "sacred_weapon_attack" => {
                if matches!(&cand.act, Act::SacredWeaponAttack { choice, .. } if choice.activate) {
                    "attack · Channel Divinity".to_string()
                } else {
                    "attack".to_string()
                }
            }
            "convert_spell_slot" | "font_of_inspiration" | "reckless_attack" | "cleave" => "free".to_string(),
            _ => {
                let template = &f.units[actor].t;
                let npc_bonus = match &cand.act {
                    Act::NpcTeleport { idx, .. } => template.teleports[*idx].bonus_action,
                    Act::NpcAreaAbility { idx, .. } => template.area_abilities[*idx].bonus_action,
                    Act::NpcVanish => template.vanish.as_ref().is_some_and(|v| v.bonus_action),
                    _ => false,
                };
                let bonus = npc_bonus || matches!(kind, "second_wind" | "lay_on_hands" | "spiritual_weapon_attack" | "spiritual_weapon_move" | "innate_sorcery")
                    || (self.replay_version < 3 && kind == "dragons_breath_exhale")
                    || (self.replay_version >= 3 && spell_opt.is_some_and(|c| c.spell.bonus_action()));
                let mut text = if bonus {
                    "bonus action".to_string()
                } else if kind == "action_surge" {
                    "free".to_string()
                } else if matches!(kind, "divine_spark" | "channel_divinity_turn_undead" | "preserve_life") {
                    "action · Channel Divinity".to_string()
                } else if kind == "lands_aid" {
                    "action · 1 Wild Shape".to_string()
                } else {
                    "action".to_string()
                };
                if let Some(c) = spell_opt {
                    if self.replay_version >= 3 && c.free {
                        if self.replay_version >= 20 && c.spell == SpellId::RayOfSickness {
                            text.push_str(" + Abyssal Legacy free cast");
                        } else {
                            text.push_str(" + Magic Initiate free cast");
                        }
                    } else if c.at_level > 0 {
                        text.push_str(&format!(" + level {} slot", c.at_level));
                    }
                    if c.mm.is_some() {
                        text.push_str(" + sorcery points");
                    }
                }
                text
            }
        },
        };

        let mut description = label.clone();
        if !option_parts.is_empty() {
            description.push_str(&format!(" ({})", option_parts.join(", ")));
        }
        let blind_dis = true;
        if !targets.is_empty() {
            let names: Vec<&str> = targets.iter().map(|&t| self.unit_display_name(t)).collect();
            description.push_str(" → ");
            description.push_str(&names.join(", "));
        } else if let Act::BlindAttack { square, .. } = &cand.act {
            if self.replay_version >= 19 {
                description.push_str(&format!(" → {} (Disadvantage — unseen target)", cell_label(*square)));
            }
        } else if let Some((px, py)) = point {
            if category == "spell" {
                let col = (b'A' + (px as u8)) as char;
                description.push_str(&format!(" → {col}{}", py + 1));
            }
        }
        if let Some((dx, dy)) = dest {
            if kind == "move" {
                description = format!("Move to {dx}, {dy}");
            }
        }
        if kind == "stand" {
            description = "Stand up from prone".to_string();
        }
        if kind == "bardic_inspiration" {
            description.push_str(" (1d6 for 1h; auto-triggers when an attack or saving throw fails by 1–6)");
        }

        let is_thrown = match &cand.act {
            Act::Attack { atk, .. } | Act::BlindAttack { atk, .. } => self.fight.as_ref().unwrap().units[actor].t.attacks[*atk].thrown,
            _ => false,
        };
        let mut option_str = if option_parts.is_empty() { None } else { Some(option_parts.join(" · ")) };
        if kind == "attack" && is_thrown {
            option_str = Some("thrown".to_string());
            label = format!("{label} (thrown)");
        }

        let aim = match &cand.act {
            Act::BlindAttack { square, .. } if self.replay_version >= 7 => Some(*square),
            Act::Move(_) | Act::MoveSteed { .. } | Act::DismountSteed { .. }
                | Act::SteedFeyStep { .. } => dest,
            _ => point,
        };
        let is_square_attack = self.replay_version >= 19 && matches!(&cand.act, Act::BlindAttack { .. });
        let mut view = Map::new();
        view.insert("id".into(), json!(format!("r{}-{index}", self.revision)));
        view.insert("kind".into(), json!(kind));
        view.insert("category".into(), json!(category));
        view.insert("label".into(), json!(label));
        if !(kind != "move" && (target_ids.len() > 1 || point.is_some())) {
            view.insert("description".into(), json!(description));
        }
        if !target_ids.is_empty() && !is_square_attack {
            view.insert("target_id".into(), json!(target_ids[0]));
            view.insert("target_ids".into(), json!(target_ids));
        }
        if is_square_attack {
            view.insert("square_attack".into(), json!(true));
            view.insert("disadvantage".into(), json!(blind_dis));
        }
        if let Some((ax, ay)) = aim {
            view.insert("x".into(), json!(ax));
            view.insert("y".into(), json!(ay));
        }
        view.insert("cost".into(), json!(cost));
        if let Some((number, count)) = ray {
            view.insert("ray_number".into(), json!(number));
            view.insert("ray_count".into(), json!(count));
        }
        if self.replay_version >= 35 {
            if let Some(c) = spell_opt.filter(|c| c.spell == SpellId::ScorchingRay) {
                let mut map = Map::new();
                for &t in &c.targets {
                    map.insert(f.units[t].id.clone(), json!(t));
                }
                view.insert("ray_target_idx".into(), Value::Object(map));
            }
        }
        if !aid_no_hp.is_empty() {
            view.insert("aid_no_hp_targets".into(), json!(aid_no_hp.iter().map(|&t| &f.units[t].id).collect::<Vec<_>>()));
        }
        if let Act::CreateSpellSlot { level } | Act::ConvertSpellSlot { level } | Act::FontOfInspiration { level } = &cand.act {
            view.insert("at_level".into(), json!(level));
        }
        if let Some(c) = spell_opt {
            view.insert("spell".into(), json!(c.spell.key()));
            if self.replay_version >= 10 && c.free { view.insert("free_cast".into(), json!(true)); }
            view.insert("spell_level".into(), json!(c.spell.level()));
            view.insert("at_level".into(), json!(c.at_level));
            if let Some(mm) = c.mm {
                view.insert("metamagic".into(), json!(mm.key()));
            }
        }
        let special_cast = match &cand.act {
            Act::FindSteed { level, free, .. } => Some((SpellId::FindSteed, *level, *free)),
            Act::MagicWeapon { level, free, .. } => Some((SpellId::MagicWeapon, *level, *free)),
            _ => None,
        };
        if let Some((spell, level, free)) = special_cast {
            view.insert("spell".into(), json!(spell.key()));
            view.insert("spell_level".into(), json!(spell.level()));
            view.insert("at_level".into(), json!(level));
            if free { view.insert("free_cast".into(), json!(true)); }
        }
        if let Some(m) = mode_opt {
            view.insert("mode".into(), json!(m));
        }
        if let Some(opt) = option_str {
            view.insert("option".into(), json!(opt));
        }
        if let Act::Move(p) | Act::MoveSteed { path: p } = &cand.act {
            let path_json: Vec<[i32; 2]> = p.iter().map(|&(x, y)| [x, y]).collect();
            view.insert("path".into(), json!(path_json));
        }
        if let Act::LandsAid { center, damage_targets, heal_target } = &cand.act {
            let f = self.fight.as_ref().unwrap();
            let su: Vec<Value> = f.lands_aid_sphere_units(*center).into_iter().filter(|&u| !self.concealed_from_heroes(u)).map(|u| {
                json!({
                    "id": f.units[u].id,
                    "idx": u,
                    "name": self.unit_display_name(u),
                    "team": f.units[u].team,
                    "hp": f.units[u].hp,
                    "max_hp": f.max_hp_of(u),
                })
            }).collect();
            view.insert("sphere_units".into(), json!(su));
            let dmg_ids: Vec<&str> = damage_targets.iter().copied().filter(|&u| !self.concealed_from_heroes(u)).map(|u| f.units[u].id.as_str()).collect();
            view.insert("damage_target_ids".into(), json!(dmg_ids));
            if let Some(ht) = heal_target {
                view.insert("heal_target_id".into(), json!(f.units[*ht].id));
            }
        }

        let area_aim = point.or_else(|| {
            if self.replay_version >= 32 && spell_key == Some("ice_knife") {
                targets.first().map(|&t| self.fight.as_ref().unwrap().units[t].pos)
            } else { None }
        });
        if let Some((px, py)) = area_aim {
            let akey = if self.replay_version >= 32 && spell_key == Some("fog_cloud") {
                format!("fog_cloud:{}@{px},{py}", spell_opt.unwrap().at_level)
            } else {
                format!("{}@{px},{py}", spell_key.unwrap_or(kind))
            };
            if !self.areas.contains_key(&akey) {
                let cells = self.action_area_info(actor, &cand.act, Some((px, py))).map(|(_, c)| c).unwrap_or_default();
                self.areas.insert(akey.clone(), cells);
            }
            let cells = self.areas.get(&akey).cloned().unwrap_or_default();
            if !cells.is_empty() {
                view.insert("area".into(), json!(akey));
                let f = self.fight.as_ref().unwrap();
                let caught = if self.replay_version >= 3 {
                    let exclude = if matches!(&cand.act, Act::LandsAid { .. })
                        || matches!(&cand.act, Act::Spell(c) if matches!(c.spell, SpellId::AcidSplash | SpellId::Shatter | SpellId::FaerieFire))
                        || (self.replay_version >= 36 && matches!(&cand.act, Act::Spell(c) if c.spell == SpellId::IceKnife))
                    {
                        None
                    } else {
                        Some(actor)
                    };
                    let squares: Vec<Pos> = cells.iter().map(|&[x, y]| (x, y)).collect();
                    f.creatures_in_squares(&squares, exclude)
                } else {
                    let mut occupants = Vec::new();
                    for [x, y] in cells {
                        if let Some(u) = f.token_at((x, y)) {
                            if u != actor && !occupants.contains(&u) { occupants.push(u); }
                        }
                    }
                    occupants
                };
                let affected: Vec<usize> = if self.replay_version >= 32 && matches!(spell_key, Some("fog_cloud")) {
                    Vec::new()
                } else { caught };
                let hits: Vec<String> = affected.iter()
                    .filter(|&&u| f.opposing(actor, u) && (self.replay_version < 6 || !f.units[u].hidden() || f.can_see(actor, u)))
                    .map(|&u| f.units[u].id.clone()).collect();
                let allies: Vec<String> = if self.replay_version >= 36 {
                    match &cand.act {
                        Act::LandsAid { damage_targets, .. } => damage_targets.iter()
                            .filter(|&&u| !f.opposing(actor, u))
                            .map(|&u| f.units[u].id.clone()).collect(),
                        _ => affected.iter().filter(|&&u| !f.opposing(actor, u)).map(|&u| f.units[u].id.clone()).collect(),
                    }
                } else {
                    affected.iter().filter(|&&u| !f.opposing(actor, u)).map(|&u| f.units[u].id.clone()).collect()
                };
                if self.replay_version >= 7 || !hits.is_empty() {
                    view.insert("hits".into(), json!(hits));
                }
                if self.replay_version >= 7 || !allies.is_empty() {
                    view.insert("allies".into(), json!(allies));
                }
            }
        }

        if self.replay_version >= 10 {
            let f = self.fight.as_ref().unwrap();
            let here = f.units[actor].pos;
            let origin = match &cand.act {
                Act::Attack { atk, .. } | Act::Cleave { atk, .. }
                    if f.units[actor].t.attacks[*atk].save_attack.is_none_or(|(ab, _)| ab == crate::content::Ability::Dex) => Some(here),
                Act::DragonsBreathExhale => Some(here),
                Act::SpiritualWeaponAttack { target } => Some(f.force_attack_origin(actor, *target, f.active_force(actor))),
                Act::Spell(c) => match c.spell {
                    SpellId::AcidSplash => c.point,
                    SpellId::SpiritualWeapon => c.targets.first().map(|&t| f.force_attack_origin(actor, t, None)),
                    SpellId::BurningHands | SpellId::GuidingBolt | SpellId::RayOfFrost | SpellId::Firebolt
                    | SpellId::SorcerousBurst | SpellId::ScorchingRay | SpellId::ChromaticOrb
                    | SpellId::StarryWisp | SpellId::PoisonSpray => Some(here),
                    SpellId::RayOfSickness if self.replay_version >= 20 => Some(here),
                    _ => None,
                },
                _ => None,
            };
            if let Some(origin) = origin {
                let hidden = crate::encode::masked_from(f, f.units[actor].team);
                let mut bonuses = serde_json::Map::new();
                let affected = ["hits", "allies"].into_iter().flat_map(|key| view.get(key).and_then(Value::as_array))
                    .flatten().filter_map(Value::as_str);
                for id in target_ids.iter().map(String::as_str).chain(affected) {
                    if let Some(t) = f.units.iter().position(|unit| unit.id == id) {
                        let area = matches!(&cand.act, Act::DragonsBreathExhale)
                            || matches!(&cand.act, Act::Spell(c) if matches!(c.spell, SpellId::AcidSplash | SpellId::BurningHands));
                        let from_actor = !area && (matches!(&cand.act, Act::Attack { .. } | Act::Cleave { .. } | Act::DragonsBreathExhale) || matches!(&cand.act, Act::Spell(c) if !matches!(c.spell, SpellId::AcidSplash | SpellId::SpiritualWeapon)));
                        let bonus = if area {
                            f.known_point_cover(origin, t, hidden)
                        } else if self.replay_version >= 33 && from_actor {
                            f.known_cover_from_unit(actor, t, hidden)
                        } else {
                            f.known_cover(origin, t, hidden)
                        };
                        if bonus > 0 && hidden & (1 << t) == 0 { bonuses.insert(id.to_owned(), json!(bonus)); }
                    }
                }
                if !bonuses.is_empty() { view.insert("cover".into(), Value::Object(bonuses)); }
            }
        }
        if self.replay_version >= 36 {
            let f = self.fight.as_ref().unwrap();
            let unit = &f.units[actor];
            match &cand.act {
                Act::SecondWind => {
                    view.insert("uses_left".into(), json!(unit.second_wind_count));
                    view.insert("uses_max".into(), json!(unit.t.second_wind_uses));
                }
                Act::ActionSurge => {
                    view.insert("uses_left".into(), json!(unit.action_surge_count));
                    view.insert("uses_max".into(), json!(unit.t.action_surge_uses));
                }
                Act::Spell(c) if c.spell == SpellId::Sleep => {
                    let immune_targets: Vec<String> = target_ids.iter().filter_map(|id| {
                        let u = f.units.iter().find(|x| &x.id == id)?;
                        if u.t.immune_exhaustion || u.t.immune_incapacitated {
                            Some(id.clone())
                        } else {
                            None
                        }
                    }).collect();
                    if !immune_targets.is_empty() {
                        view.insert("immune_targets".into(), json!(immune_targets));
                        view.insert("immune_note".into(), json!("Target immune to Exhaustion/Sleep"));
                    }
                }
                Act::Spell(c) if c.spell == SpellId::Command => {
                    if let Some(word) = c.cmd {
                        view.insert("command_word".into(), json!(word.key()));
                    }
                }
                _ => {}
            }
        }
        Value::Object(view)
    }

    // ------------------------------------------------------------------
    // State, Snapshots & `wire()`
    // ------------------------------------------------------------------

    fn unit_marks(&self, u: usize) -> Vec<&'static str> {
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[u];
        let gt = f.gt();
        let mut marks: Vec<&'static str> = Vec::new();

        for slot in &unit.effect_key_order {
            match *slot {
                MarkSlot::StrengthOverride => {
                    if unit.str_drain.is_some() && !marks.contains(&"strength_drain") {
                        marks.push("strength_drain");
                    }
                }
                MarkSlot::HealOverride => {
                    if unit.cursed && !marks.contains(&"cursed") {
                        marks.push("cursed");
                    }
                }
                MarkSlot::Eff(key) => {
                    let Some((_, list)) = unit.effects.iter().find(|(k, _)| *k == key) else { continue };
                    for entry in list {
                        if !entry.exp.map_or(true, |x| x > gt) {
                            continue;
                        }
                        let obj = &f.objs[entry.obj as usize];
                        if obj.ended {
                            continue;
                        }
                        let name = match key {
                            EffKey::TargetedAdvantageOverride => Some("guiding_bolt"),
                            EffKey::SpeedOverride => Some("slowed"),
                            EffKey::Bless => Some("bless"),
                            EffKey::AcBonus if obj.spell == SpellId::ShieldOfFaith => Some("shield_of_faith"),
                            EffKey::TargetingWard => Some("sanctuary"),
                            EffKey::AttackedAdvantageModifier => match obj.kind {
                                ObjKind::Blur => Some("blur"),
                                _ if obj.spell == SpellId::ProtectionFromEvilAndGood => Some("protection"),
                                _ => None,
                            },
                            EffKey::HitPointMaxOverride => Some("aid"),
                            EffKey::FaerieFire => Some("faerie_fire"),
                            EffKey::SeeInvisibility => Some("see_invisibility"),
                            EffKey::BardicInspiration => Some("bardic_inspiration"),
                            EffKey::ViciousMockery => Some("vicious_mockery"),
                            EffKey::StarryWisp => Some("starry_wisp"),
                            EffKey::BeaconOfHope => Some("beacon_of_hope"),
                            EffKey::ProtectionFromEnergy => Some("protection_from_energy"),
                            EffKey::HypnoticPattern => Some("hypnotic_pattern"),
                            _ => None,
                        };
                        if let Some(n) = name {
                            if !marks.contains(&n) {
                                marks.push(n);
                            }
                        }
                    }
                }
            }
        }
        for (st, name) in [(St::Paralyzed, "paralyzed"), (St::Frightened, "frightened")] {
            if unit.has(st) && !marks.contains(&name) {
                marks.push(name);
            }
        }
        if unit.t.stench_dc.is_some() && !unit.dead() {
            marks.push("stench");
        }
        if unit.t.sorcerer && f.innate_active(u) {
            marks.push("innate_sorcery");
        }
        if self.replay_version >= 31 {
            if let Some(ds) = f.druid_state(u) {
                if ds.wild_shape.is_some() { marks.push("wild_shape"); }
                if ds.barkskin { marks.push("barkskin"); }
                if ds.shillelagh { marks.push("shillelagh"); }
                if ds.produce_flame { marks.push("produce_flame"); }
                if ds.longstrider { marks.push("longstrider"); }
                if ds.protection_from_poison { marks.push("protection_from_poison"); }
                if ds.call_lightning.is_some() { marks.push("call_lightning"); }
                if ds.sleep_stage > 0 { marks.push("sleep"); }
            }
        }
        marks
    }

    fn zones_view(&self) -> Vec<Value> {
        let Some(f) = &self.fight else { return Vec::new() };
        let gt = f.gt();
        let r22 = f.rule_version >= 22;
        let mut out = Vec::new();
        for (idx, obj) in f.objs.iter().enumerate() {
            if obj.ended {
                continue;
            }
            if let ObjKind::Entangle { squares, dc, expires_at, .. } = &obj.kind {
                if (if r22 { gt <= *expires_at } else { gt < *expires_at }) && !squares.is_empty() {
                    let cells: Vec<[i32; 2]> = squares.iter().map(|&(x, y)| [x, y]).collect();
                    out.push(json!({
                        "id": format!("entangle-{idx}"),
                        "kind": "entangle",
                        "label": format!("Entangle (difficult terrain, DC {dc})"),
                        "cells": cells,
                    }));
                }
            }
        }
        if self.replay_version >= 32 && !f.fog_clouds.is_empty() {
            let cells: Vec<[i32; 2]> = self.level.rows.iter().enumerate().flat_map(|(y, row)| {
                (0..row.len()).filter_map(move |x| {
                    f.in_fog_cloud((x as i32, y as i32)).then_some([x as i32, y as i32])
                })
            }).collect();
            out.push(json!({"id": "fog-cloud", "kind": "fog_cloud", "label": "Fog Cloud", "cells": cells}));
        }
        out
    }

    fn forces_view(&self) -> Vec<Value> {
        let Some(f) = &self.fight else { return Vec::new() };
        let mut out = Vec::new();
        for (ri, ru) in self.roster.iter().enumerate() {
            if ru.team != "heroes" {
                continue;
            }
            let Some(u) = self.roster_to_fight.get(ri).copied().flatten() else { continue };
            if let Some(force) = f.active_force(u) {
                if let ObjKind::Force { pos, .. } = f.objs[force as usize].kind {
                    out.push(json!({
                        "id": format!("force-{}", ru.id),
                        "owner_id": ru.id,
                        "kind": "spiritual_weapon",
                        "x": pos.0,
                        "y": pos.1,
                    }));
                }
            }
        }
        out
    }

    fn resources_view(&self, actor: Option<usize>) -> Value {
        let Some(u) = actor else {
            return json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0});
        };
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[u];
        let mut pools: Vec<Value> = Vec::new();
        if let Some(c) = unit.t.caster.as_ref() {
            if self.replay_version >= 3 {
                for &spell in &c.free_casts {
                    let text = spell.key().replace('_', " ");
                    let src_label = if f.rule_version >= 34 && spell == SpellId::DivineSmite {
                        "Paladin’s Smite"
                    } else if f.rule_version >= 34 && spell == SpellId::FindSteed {
                        "Faithful Steed"
                    } else if self.replay_version >= 20 && spell == SpellId::RayOfSickness {
                        "Abyssal Legacy"
                    } else {
                        "Magic Initiate"
                    };
                    pools.push(json!({"label": format!("{src_label} ({text})"), "value": i32::from(unit.free_casts.contains(&spell)), "max": 1}));
                }
            }
            for lvl in 1..c.slots.len() {
                if c.slots[lvl] > 0 || (self.replay_version >= 34 && unit.slots[lvl] > 0) {
                    pools.push(json!({
                        "label": format!("Level {lvl} slots"),
                        "value": unit.slots[lvl],
                        "max": if self.replay_version >= 34 { c.slots[lvl].max(unit.slots[lvl]) } else { c.slots[lvl] },
                    }));
                }
            }
            if c.diamond > 0 {
                pools.push(json!({
                    "label": "Diamond (300 GP)",
                    "value": unit.diamond,
                    "max": c.diamond,
                }));
            }
        }
        if f.rule_version >= 34 && unit.t.lay_on_hands_max > 0 {
            pools.push(json!({
                "label": "Lay on Hands", "value": unit.lay_on_hands_remaining,
                "max": unit.t.lay_on_hands_max,
            }));
        }
        if unit.t.fighter {
            let sw_max = if self.replay_version >= 36 { json!(unit.t.second_wind_uses) } else { Value::Null };
            pools.push(json!({"label": "Second Wind", "value": unit.second_wind_count, "max": sw_max}));
            if self.replay_version < 29 || unit.t.action_surge_uses > 0 {
                let as_max = if self.replay_version >= 36 { json!(unit.t.action_surge_uses) } else { Value::Null };
                pools.push(json!({"label": "Action Surge", "value": unit.action_surge_count, "max": as_max}));
            }
        }
        if unit.t.channel_divinity {
            let max_cd = unit.t.caster.as_ref().map(|c| c.channel_divinity);
            pools.push(json!({"label": "Channel Divinity", "value": unit.cd, "max": max_cd}));
        }
        if unit.t.sorcerer {
            let max_sp = unit.t.caster.as_ref().map_or(0, |c| c.sorcery_points);
            pools.push(json!({"label": "Sorcery points", "value": unit.sorcery_points, "max": max_sp}));
            pools.push(json!({"label": "Innate Sorcery", "value": unit.innate_sorcery, "max": null}));
            if f.innate_active(u) {
                pools.push(json!({"label": "Innate Sorcery", "value": "active", "max": null}));
            }
        }
        if unit.t.barbarian {
            pools.push(json!({"label": "Rage", "value": unit.rage_count, "max": null}));
            if f.is_raging(u) {
                pools.push(json!({"label": "Raging", "value": "active", "max": null}));
            }
            if unit.reckless {
                pools.push(json!({"label": "Reckless", "value": "active", "max": null}));
            }
        }
        if unit.t.bard {
            let bi_label = if self.replay_version >= 29 {
                format!("Bardic Inspiration ({})", unit.t.bardic_inspiration_die.text())
            } else {
                "Bardic Inspiration (1d6)".to_string()
            };
            pools.push(json!({
                "label": bi_label,
                "value": unit.bardic_inspiration_count,
                "max": unit.t.bardic_inspiration_uses,
            }));
        }
        if self.replay_version >= 31 {
            if unit.t.druid_level > 0 && unit.t.wild_shape_uses > 0 {
                let left = f.druid_state(u).map_or(unit.t.wild_shape_uses, |d| d.wild_shape_uses_left);
                pools.push(json!({
                    "label": "Wild Shape",
                    "value": left,
                    "max": unit.t.wild_shape_uses,
                }));
            }
            if let Some(form) = f.wild_shape_form(u) {
                pools.push(json!({
                    "label": "Wild Shape Form",
                    "value": present_text::title_words(form),
                    "max": null,
                }));
            }
            if unit.t.adrenaline_rush_uses > 0 {
                pools.push(json!({
                    "label": "Adrenaline Rush",
                    "value": unit.adrenaline_rush_left,
                    "max": unit.t.adrenaline_rush_uses,
                }));
            }
            if unit.t.relentless_endurance {
                pools.push(json!({
                    "label": "Relentless Endurance",
                    "value": if unit.relentless_endurance_used { "spent" } else { "ready" },
                    "max": null,
                }));
            }
            if unit.t.healers_kit_uses > 0 {
                pools.push(json!({
                    "label": "Healer's Kit",
                    "value": unit.healers_kit_uses,
                    "max": unit.t.healers_kit_uses,
                }));
            }
            if unit.steady_aim_adv {
                pools.push(json!({
                    "label": "Steady Aim",
                    "value": "active",
                    "max": null,
                }));
            }
            if unit.temp_hp > 0 {
                pools.push(json!({
                    "label": "Temp HP",
                    "value": unit.temp_hp,
                    "max": null,
                }));
            }
        }
        let incap_zero = self.replay_version >= 34 && unit.incapacitated();
        let mut resources = json!({
            "action": if incap_zero { 0 } else { unit.action },
            "bonus_action": if incap_zero { 0 } else { unit.bonus },
            "reaction": if incap_zero { 0 } else { unit.reaction },
            "movement": unit.movement,
            "pools": pools,
        });
        if self.replay_version >= 13 && unit.champion_movement > 0 {
            resources["champion_movement"] = json!(unit.champion_movement);
        }
        if self.replay_version >= 25 && unit.extra_attacks_remaining > 0 {
            resources["extra_attacks_remaining"] = json!(unit.extra_attacks_remaining);
        }
        if self.replay_version >= 25 && unit.tactical_shift_movement >= 5 {
            resources["tactical_shift_movement"] = json!(unit.tactical_shift_movement);
        }
        resources
    }

    fn with_interrupt_state(&self, mut state: Value) -> Value {
        if self.replay_version >= 2 {
            state["champion_interrupt"] = json!(self.interrupted_move.is_some());
        }
        state
    }

    fn presentation_snapshot(&self) -> Value {
        let f = self.fight.as_ref().unwrap();
        let actor = if self.in_setup || self.finished { None } else { Some(self.acting_unit(f)) };
        let mut units = Vec::with_capacity(f.order.len());
        for &u in &f.order {
            if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                continue;
            }
            let unit = &f.units[u];
            let mut conds: Vec<&str> = unit.statuses.iter().map(|s| s.name()).collect();
            if self.replay_version >= 9 && unit.poisoned() && !conds.contains(&"poisoned") { conds.push("poisoned"); }
            conds.sort_unstable();
            let mut uobj = json!({
                "id": unit.id,
                "x": unit.pos.0,
                "y": unit.pos.1,
                "hp": unit.hp,
                "max_hp": f.max_hp_of(u),
                "alive": unit.conscious(),
                "active": Some(u) == actor,
                "conditions": conds,
                "marks": self.unit_marks(u),
                "str_loss": unit.str_drain.unwrap_or(0),
                "dead": unit.dead(),
            });
            if self.replay_version >= 19 {
                uobj["invisible_to_heroes"] = json!(self.invisible_unseen_by_heroes(u));
            }
            if self.replay_version >= 31 {
                if let Some(form) = f.wild_shape_form(u) {
                    uobj["wild_shape_form"] = json!(form);
                }
            }
            if self.replay_version >= 34 {
                uobj["melee_ft"] = json!(unit.t.melee_ft);
                uobj["cells"] = json!(f.unit_cells(u).into_iter().map(|(cx, cy)| [cx, cy]).collect::<Vec<_>>());
            }
            units.push(uobj);
        }
        let visible_actor = actor.filter(|&u| self.replay_version < 19 || !self.concealed_from_heroes(u));
        let base_res = match visible_actor {
            Some(u) => {
                let incap_zero = self.replay_version >= 34 && f.units[u].incapacitated();
                json!({
                    "action": if incap_zero { 0 } else { f.units[u].action },
                    "bonus_action": if incap_zero { 0 } else { f.units[u].bonus },
                    "reaction": if incap_zero { 0 } else { f.units[u].reaction },
                    "movement": f.units[u].movement,
                })
            }
            None => json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0}),
        };
        let visible_turn_id = visible_actor.map(|u| f.units[u].id.clone());
        let mut snap = json!({
            "units": units,
            "objects": [],
            "resources": base_res,
            "turn_id": visible_turn_id,
            "round": f.round,
            "winner": self.winner,
            "phase": self.phase(),
            "can_act": self.can_act(),
            "log_id": self.log_counter,
            "forces": self.forces_view(),
        });
        if self.replay_version >= 29 {
            if let Some(m) = snap.as_object_mut() {
                m.insert("zones".into(), json!(self.zones_view()));
            }
        }
        self.with_interrupt_state(snap)
    }

    fn roster_unit_view(&self, ri: usize, position: Option<Pos>) -> Value {
        let ru = &self.roster[ri];
        let hp = ru.t.max_hp;
        let ac = ru.t.ac;
        let controlled_by = if ru.team == "heroes" || self.monster_control == "manual" { "human" } else { "ai" };
        let mut m = Map::new();
        m.insert("id".into(), json!(ru.id));
        m.insert("kind".into(), json!(ru.content));
        m.insert("team".into(), json!(ru.team));
        m.insert("name".into(), json!(ru.name));
        m.insert("hp".into(), json!(hp));
        m.insert("max_hp".into(), json!(hp));
        m.insert("ac".into(), json!(ac));
        m.insert("alive".into(), json!(true));
        m.insert("active".into(), json!(false));
        if let Some(ref cm) = ru.custom {
            m.insert("description".into(), json!(cm.description));
            m.insert("conditions".into(), json!([]));
            m.insert("controlled_by".into(), json!(controlled_by));
            m.insert("initiative_roll".into(), json!(self.initiative_rolls.get(&ru.id)));
            m.insert("initiative".into(), json!(null));
            if self.replay_version >= 2 {
                m.insert("base_id".into(), json!(cm.model_key));
            }
            let lvl = ru.t.level;
            let mut classes = Map::new();
            classes.insert(cm.class_id.clone(), json!(lvl));
            m.insert("level".into(), json!(lvl));
            m.insert("classes".into(), Value::Object(classes));
            m.insert("class".into(), json!(cm.class_id));
            m.insert("subclass".into(), json!(cm.subclass_id));
            m.insert("custom".into(), json!(true));
        } else {
            m.insert("description".into(), json!(present_text::creature_description(&ru.t.base_id)));
            m.insert("conditions".into(), json!([]));
            m.insert("controlled_by".into(), json!(controlled_by));
            m.insert("initiative_roll".into(), json!(self.initiative_rolls.get(&ru.id)));
            m.insert("initiative".into(), json!(null));
            if let Some((_, cls, sub)) = present_text::hero_class_meta(&ru.t.base_id) {
                let lvl = ru.t.level;
                let sub = if lvl < 3 { None } else { match &*ru.t.base_id { "mara" => Some("champion"), "ilyra" => Some("evoker"), _ => sub } };
                if self.replay_version >= 2 {
                    m.insert("base_id".into(), json!(&*ru.t.base_id));
                }
                let mut classes = Map::new();
                classes.insert(cls.to_string(), json!(lvl));
                m.insert("level".into(), json!(lvl));
                m.insert("classes".into(), Value::Object(classes));
                m.insert("class".into(), json!(cls));
                m.insert("subclass".into(), json!(sub));
            }
        }
        if let Some((x, y)) = position {
            m.insert("x".into(), json!(x));
            m.insert("y".into(), json!(y));
            if self.replay_version >= 22 {
                let sz = i32::from(ru.t.token_size);
                let mut cells = Vec::with_capacity((sz * sz) as usize);
                for ox in 0..sz {
                    for oy in 0..sz {
                        cells.push([x + ox, y + oy]);
                    }
                }
                m.insert("cells".into(), json!(cells));
            }
        }
        if self.replay_version >= 22 {
            m.insert("token_size".into(), json!(ru.t.token_size));
            if ru.t.climb_speed > 0 {
                m.insert("climb_speed".into(), json!(ru.t.climb_speed));
            }
        }
        m.insert("content".into(), json!(ru.content));
        m.insert("dead".into(), json!(false));
        let model_id: &str = ru.custom.as_ref().map(|c| c.model_key.as_str()).unwrap_or(&ru.t.base_id);
        m.insert("model".into(), present_text::model_recipe(model_id));
        m.insert("marks".into(), if ru.content == "ghast" { json!(["stench"]) } else { json!([]) });
        m.insert("str_loss".into(), json!(0));
        let sheet = if let Some(ref cm) = ru.custom {
            Some(present_text::custom_hero_sheet_for_replay(cm, &ru.t, hp, ac, self.replay_version))
        } else {
            present_text::unit_sheet_for_replay(&ru.content, ru.t.pc, hp, ac, self.replay_version)
        };
        if let Some(sheet) = sheet {
            m.insert("sheet".into(), sheet);
        }
        Value::Object(m)
    }

    fn fight_unit_view(&self, u: usize, actor: Option<usize>, include_pos: bool) -> Value {
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[u];
        let spawned;
        let ru = if let Some(&ri) = self.fight_to_roster.get(u) {
            &self.roster[ri]
        } else {
            spawned = RosterUnit {
                id: unit.id.clone(), content: unit.t.id.to_string(),
                team: if unit.team == 0 { "heroes" } else { "monsters" },
                name: unit.display_name.clone(), t: unit.t.clone(), custom: None,
            };
            &spawned
        };
        let hp = unit.hp;
        let max_hp = f.max_hp_of(u);
        let ac = f.armor_class(u);
        let controlled_by = if self.human_controlled_fight(u) { "human" } else { "ai" };
        let mut conds: Vec<&str> = unit.statuses.iter().map(|s| s.name()).collect();
        if self.replay_version >= 9 && unit.poisoned() && !conds.contains(&"poisoned") { conds.push("poisoned"); }
        if self.replay_version >= 18 && f.is_restrained(u) && !conds.contains(&"restrained") { conds.push("restrained"); }
        conds.sort_unstable();

        let mut m = Map::new();
        m.insert("id".into(), json!(ru.id));
        m.insert("kind".into(), json!(ru.content));
        m.insert("team".into(), json!(ru.team));
        m.insert("name".into(), json!(ru.name));
        m.insert("hp".into(), json!(hp));
        m.insert("max_hp".into(), json!(max_hp));
        m.insert("ac".into(), json!(ac));
        m.insert("alive".into(), json!(unit.conscious()));
        m.insert("active".into(), json!(Some(u) == actor));
        if let Some(ref cm) = ru.custom {
            m.insert("description".into(), json!(cm.description));
        } else {
            m.insert("description".into(), json!(present_text::creature_description(&ru.t.base_id)));
        }
        m.insert("conditions".into(), json!(conds));
        if self.concealed_from_heroes(u) {
            m.insert("hidden_from_heroes".into(), json!(true));
        }
        if self.invisible_unseen_by_heroes(u) {
            m.insert("invisible_to_heroes".into(), json!(true));
        }
        m.insert("controlled_by".into(), json!(controlled_by));
        m.insert("initiative_roll".into(), json!(self.initiative_rolls.get(&ru.id)));
        m.insert("initiative".into(), if self.in_setup { json!(null) } else { json!(unit.initiative) });
        if let Some(ref cm) = ru.custom {
            let lvl = ru.t.level;
            if self.replay_version >= 2 {
                m.insert("base_id".into(), json!(cm.model_key));
            }
            let mut classes = Map::new();
            classes.insert(cm.class_id.clone(), json!(lvl));
            m.insert("level".into(), json!(lvl));
            m.insert("classes".into(), Value::Object(classes));
            m.insert("class".into(), json!(cm.class_id));
            m.insert("subclass".into(), json!(cm.subclass_id));
            m.insert("custom".into(), json!(true));
        } else if let Some((_, cls, sub)) = present_text::hero_class_meta(&ru.t.base_id) {
            let lvl = ru.t.level;
            let sub = if lvl < 3 { None } else { match &*ru.t.base_id { "mara" => Some("champion"), "ilyra" => Some("evoker"), _ => sub } };
            if self.replay_version >= 2 {
                m.insert("base_id".into(), json!(&*ru.t.base_id));
            }
            let mut classes = Map::new();
            classes.insert(cls.to_string(), json!(lvl));
            m.insert("level".into(), json!(lvl));
            m.insert("classes".into(), Value::Object(classes));
            m.insert("class".into(), json!(cls));
            m.insert("subclass".into(), json!(sub));
        }
        if include_pos {
            m.insert("x".into(), json!(unit.pos.0));
            m.insert("y".into(), json!(unit.pos.1));
            if self.replay_version >= 22 {
                let sz = i32::from(if self.replay_version >= 23 {
                    f.effective_token_size(u)
                } else {
                    ru.t.token_size
                });
                let mut cells = Vec::with_capacity((sz * sz) as usize);
                for ox in 0..sz {
                    for oy in 0..sz {
                        cells.push([unit.pos.0 + ox, unit.pos.1 + oy]);
                    }
                }
                m.insert("cells".into(), json!(cells));
            }
        }
        if self.replay_version >= 22 {
            m.insert("token_size".into(), json!(ru.t.token_size));
            if ru.t.climb_speed > 0 {
                m.insert("climb_speed".into(), json!(ru.t.climb_speed));
            }
        }
        m.insert("content".into(), json!(ru.content));
        m.insert("dead".into(), json!(unit.dead()));
        let model_id: &str = ru.custom.as_ref().map(|c| c.model_key.as_str()).unwrap_or(&ru.t.base_id);
        m.insert("model".into(), present_text::model_recipe(model_id));
        m.insert("marks".into(), json!(self.unit_marks(u)));
        m.insert("str_loss".into(), json!(unit.str_drain.unwrap_or(0)));
        if self.replay_version >= 31 {
            if let Some(form) = f.wild_shape_form(u) {
                m.insert("wild_shape_form".into(), json!(form));
            }
            if unit.temp_hp > 0 {
                m.insert("temp_hp".into(), json!(unit.temp_hp));
            }
        }
        if self.replay_version >= 34 {
            m.insert("melee_ft".into(), json!(unit.t.melee_ft));
        }
        let sheet_opt = if self.replay_version >= 35 && f.wild_shape_form(u).is_some() {
            let form = f.wild_shape_form(u).unwrap();
            Some(present_text::wild_shape_sheet_for_replay(form, &unit.t, hp, ac, unit.temp_hp, self.replay_version))
        } else if let Some(ref cm) = ru.custom {
            Some(present_text::custom_hero_sheet_for_replay(cm, &ru.t, hp, ac, self.replay_version))
        } else {
            present_text::unit_sheet_for_replay(&ru.content, ru.t.pc, hp, ac, self.replay_version)
        };
        if let Some(mut sheet) = sheet_opt {
            if self.replay_version >= 8 && unit.str_drain.unwrap_or(0) > 0 {
                if self.replay_version >= 9 {
                    if let Some(features) = sheet["features"].as_array_mut() {
                        for (atk, def) in unit.t.attacks.iter().enumerate().filter(|(_, d)| !d.thrown) {
                            let name = present_text::title_words(def.name);
                            let Some(feature) = features.iter_mut().find(|line| line["name"] == name) else { continue };
                            let Some((hit, damage_line)) = feature["text"].as_str().and_then(|s| s.split_once(", ")) else { continue };
                            let Some((_, detail)) = damage_line.split_once(' ') else { continue };
                            let (bonus, damage, graze) = f.attack_numbers_ex(u, atk, false);
                            let hit_suffix = if hit.ends_with(" to hit") { " to hit" } else { "" };
                            let mut detail = detail.to_owned();
                            if let (Some(old), Some(new)) = (def.graze, graze) {
                                detail = detail.replace(&format!("Graze deals {old} damage"), &format!("Graze deals {} damage", new.max(0)));
                            }
                            feature["text"] = json!(format!("{bonus:+}{hit_suffix}, {} {detail}", damage.text()));
                        }
                    }
                }
                if let Some(stats) = sheet["stats"].as_str() {
                    let old = format!("STR {}", unit.t.abil[0]);
                    sheet["stats"] = json!(if stats.contains(&old) {
                        stats.replacen(&old, &format!("STR {}", unit.strength()), 1)
                    } else { format!("{stats} · STR {}", unit.strength()) });
                }
            }
            m.insert("sheet".into(), sheet);
        }
        Value::Object(m)
    }

    fn map_view(&self) -> Value {
        let tiles: Vec<String> = self.level.rows.iter().map(|r| r.replace('H', "#")).collect();
        let mut scene = self.level.scene.clone();
        if let Some(fields) = scene.as_object_mut() {
            fields.remove("sacred_sites");
        }
        json!({
            "width": self.grid.w,
            "height": self.grid.h,
            "tiles": tiles,
            "name": self.level.map_name,
            "theme": self.level.theme,
            "scene": scene,
        })
    }

    pub fn state(&mut self) -> Value {
        self.build_candidates();
        let actor = if self.in_setup || self.finished {
            None
        } else {
            self.fight.as_ref().map(|f| self.acting_unit(f))
        };
        let visible_actor = actor.filter(|&u| self.replay_version < 19 || !self.concealed_from_heroes(u));
        let actor_concealed = actor.is_some() && visible_actor.is_none();
        let resources = self.resources_view(visible_actor);
        let units: Vec<Value> = if self.in_setup {
            self.placements
                .iter()
                .map(|p| {
                    let ri = self.roster_by_id[&p.id];
                    self.roster_unit_view(ri, Some((p.x, p.y)))
                })
                .collect()
        } else {
            let f = self.fight.as_ref().unwrap();
            let order = f.order.clone();
            order
                .into_iter()
                .filter(|&u| !f.steed_dismissed(u) && (self.replay_version < 19 || !self.concealed_from_heroes(u)))
                .map(|u| self.fight_unit_view(u, actor, true))
                .collect()
        };

        let setup_roster: Vec<Value> = (0..self.roster.len())
            .filter_map(|ri| match self.roster_to_fight.get(ri).copied().flatten() {
                Some(u) if !self.in_setup => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                        None
                    } else {
                        Some(self.fight_unit_view(u, None, false))
                    }
                }
                _ => Some(self.roster_unit_view(ri, None)),
            })
            .collect();

        let hidden_ids = self.hidden_unit_ids();
        let setup_placements: Vec<Placement> = if hidden_ids.is_empty() {
            self.placements.clone()
        } else {
            self.placements.iter().filter(|p| !hidden_ids.contains(&p.id)).cloned().collect()
        };
        let setup_suggested: Vec<Placement> = if hidden_ids.is_empty() {
            self.level.suggested_placements.clone()
        } else {
            self.level.suggested_placements.iter().filter(|p| !hidden_ids.contains(&p.id)).cloned().collect()
        };

        let turn_id = visible_actor.map(|u| self.fight.as_ref().unwrap().units[u].id.clone());
        let actions_for_state: Vec<Value> = if actor_concealed { Vec::new() } else { self.action_views.clone() };
        let log_vec: Vec<Value> = self.log.iter().cloned().collect();
        let tl_vec: Vec<Value> = self.timeline.iter().cloned().collect();
        let eff_vec: Vec<Value> = self.effects.iter().cloned().collect();

        let mut payload = self.with_interrupt_state(json!({
            "revision": self.revision,
            "csrf_token": self.csrf_token,
            "encounter_id": self.encounter_id,
            "effects": eff_vec,
            "timeline": tl_vec,
            "round": self.current_round(),
            "turn_id": turn_id,
            "phase": self.phase(),
            "can_act": self.can_act(),
            "setup": {
                "roster": setup_roster,
                "placements": setup_placements,
                "monster_control": self.monster_control,
                "suggested_placements": setup_suggested,
                "can_start": self.in_setup && self.can_start(),
                "encounter": self.level.encounter_id,
                "preset": self.level.preset_id,
            },
            "objects": [],
            "winner": self.winner,
            "map": self.map_view(),
            "units": units,
            "resources": resources,
            "actions": actions_for_state,
            "log": log_vec,
            "engine": "ember-rs · 5e-2024 (SRD 5.2.1)",
            "encounter": self.level.encounter_id,
            "level": self.level.level_view,
            "theme": self.level.theme,
            "areas": self.areas,
            "forces": self.forces_view(),
            "initiative_draws": self.initiative_draws,
            "last_action_id": self.action_counter,
        }));
        if let Some(f) = self.fight.as_ref() {
            if let Some(viewer) = actor.filter(|&u| f.units[u].team == 0 && f.divine_sense_active(u)) {
                let targets: Vec<_> = (0..f.units.len()).filter_map(|u| {
                    let creature_type = f.divine_sense_type(viewer, u)?;
                    let (x, y) = f.units[u].pos;
                    Some(json!({ "type": creature_type, "x": x, "y": y }))
                }).collect();
                let mut sites = std::collections::BTreeSet::new();
                if let Some(markers) = self.level.scene["sacred_sites"].as_array() {
                    for marker in markers {
                        let (Some(x), Some(y), Some(kind)) =
                            (marker["x"].as_i64(), marker["y"].as_i64(), marker["type"].as_str()) else { continue; };
                        let Ok(x) = i32::try_from(x) else { continue; };
                        let Ok(y) = i32::try_from(y) else { continue; };
                        if matches!(kind, "consecrated" | "desecrated")
                            && f.grid.in_bounds(x, y) && f.dist_to_square(viewer, (x, y)) <= 12
                        {
                            sites.insert(kind);
                        }
                    }
                }
                payload["divine_sense"] = json!({ "creatures": targets, "sites": sites });
            }
        }
        if self.replay_version >= 29 {
            if let Some(obj) = payload.as_object_mut() {
                obj.insert("zones".into(), json!(self.zones_view()));
            }
        }
        if self.replay_version >= 32 {
            payload["replay_version"] = json!(self.replay_version);
        }
        if self.replay_version >= 36 {
            if let Some(f) = &self.fight {
                let prefs: serde_json::Map<String, Value> = f.units.iter()
                    .filter(|u| u.team == 0 || f.web_manual_monsters)
                    .map(|u| (u.id.clone(), json!(u.reaction_pref.as_str())))
                    .collect();
                payload["reaction_prefs"] = Value::Object(prefs);
                let cmd_must_act = !self.in_setup
                    && !self.finished
                    && !f.order.is_empty()
                    && f.command_blocks_end_turn(self.acting_unit(f)).is_some();
                payload["command_must_act"] = json!(cmd_must_act);
                if let Some(pd) = &f.pending_decision {
                    payload["pending_decision"] = json!({
                        "window_id": pd.window_id,
                        "window_key": pd.window_key,
                        "decision_class": pd.class,
                        "class": pd.class,
                        "actor_id": f.units[pd.actor].id,
                        "actor_name": self.unit_display_name(pd.actor),
                        "active_turn_id": f.order.get(pd.active_turn_idx).map(|&u| f.units[u].id.clone()),
                        "title": pd.title,
                        "prompt": pd.prompt,
                        "trigger_unit_id": pd.trigger_unit.map(|u| f.units[u].id.clone()),
                        "options": pd.options,
                        "decline_label": pd.decline_label,
                        "can_decline": pd.can_decline,
                    });
                } else {
                    payload["pending_decision"] = Value::Null;
                }
            }
        }
        if !hidden_ids.is_empty() {
            if let Some(obj) = payload.as_object_mut() {
                scrub_hidden_from_wire(obj, &hidden_ids);
            }
        }
        payload
    }

    pub fn wire(&self, mut state: Value) -> Value {
        let Some(obj) = state.as_object_mut() else { return state };
        let Some(actions) = obj.get("actions").and_then(Value::as_array).cloned() else { return state };

        let static_keys = ["kind", "category", "label", "cost", "spell", "spell_level", "at_level", "free_cast", "metamagic", "mode", "option", "ray_number", "ray_count", "square_attack", "disadvantage", "uses_left", "uses_max", "command_word"];
        let row_keys = ["target_ids", "x", "y", "area", "hits", "allies", "path", "cover", "aid_no_hp_targets", "sphere_units", "damage_target_ids", "heal_target_id", "ray_target_idx", "immune_targets", "immune_note"];

        let mut defs: Vec<Value> = Vec::new();
        let mut def_index: HashMap<String, usize> = HashMap::new();
        let mut rows: Vec<Value> = Vec::with_capacity(actions.len());

        for view in &actions {
            let Some(vobj) = view.as_object() else { continue };
            let is_move = vobj.get("kind").and_then(Value::as_str) == Some("move");
            let mut def = Map::new();
            for &k in &static_keys {
                if is_move && k == "cost" {
                    continue;
                }
                if let Some(val) = vobj.get(k) {
                    def.insert(k.to_string(), val.clone());
                }
            }
            let key_json = serde_json::to_string(&def).unwrap();
            let d_idx = match def_index.get(&key_json) {
                Some(&i) => i,
                None => {
                    let i = defs.len();
                    def_index.insert(key_json, i);
                    defs.push(Value::Object(def));
                    i
                }
            };
            let mut row = Map::new();
            if let Some(id_val) = vobj.get("id") {
                row.insert("id".into(), id_val.clone());
            }
            row.insert("d".into(), json!(d_idx));
            for &k in &row_keys {
                if let Some(val) = vobj.get(k) {
                    row.insert(k.to_string(), val.clone());
                }
            }
            if is_move {
                if let Some(cval) = vobj.get("cost") {
                    row.insert("cost".into(), cval.clone());
                }
            }
            rows.push(Value::Object(row));
        }

        let rev = obj.get("revision").and_then(Value::as_i64).unwrap_or(0);
        if let Some(tl) = obj.get_mut("timeline").and_then(Value::as_array_mut) {
            tl.retain(|r| r.get("revision").and_then(Value::as_i64).unwrap_or(0) >= rev);
        }
        let hidden_ids = self.hidden_unit_ids();
        let actor_concealed = !self.in_setup
            && !self.finished
            && self.replay_version >= 19
            && self.fight.as_ref().is_some_and(|f| self.concealed_from_heroes(self.acting_unit(f)));
        if actor_concealed {
            rows.clear();
            defs.clear();
            obj.insert("turn_id".into(), Value::Null);
            obj.insert("resources".into(), self.resources_view(None));
        }
        if !hidden_ids.is_empty() {
            scrub_hidden_from_wire(obj, &hidden_ids);
        }
        obj.remove("effects");
        obj.insert("actions".into(), Value::Array(rows));
        obj.insert("action_defs".into(), Value::Array(defs));
        state
    }

    fn hidden_unit_ids(&self) -> HashSet<String> {
        if self.replay_version < 19 || self.in_setup || self.finished || self.monster_control == "manual" {
            return HashSet::new();
        }
        let Some(f) = &self.fight else { return HashSet::new() };
        (0..f.units.len())
            .filter(|&u| self.concealed_from_heroes(u))
            .map(|u| f.units[u].id.clone())
            .collect()
    }
}

fn is_unit_token_char(b: u8) -> bool {
    b.is_ascii_alphanumeric() || b == b'_' || b == b'-'
}

fn has_token_boundaries(text: &str, start: usize, end: usize) -> bool {
    let bytes = text.as_bytes();
    let left_ok = start == 0 || !is_unit_token_char(bytes[start - 1]);
    let right_ok = end == bytes.len() || !is_unit_token_char(bytes[end]);
    left_ok && right_ok
}

/// True when `needle` appears as a standalone token in `text` and that match is
/// not strictly contained within a longer visible unit's display name or id
/// (e.g. hidden `"Goblin"` will not match visible `"Goblin Warrior 1"`).
fn text_mentions_unit_token(text: &str, needle: &str, visible_needles: &[&str]) -> bool {
    if needle.is_empty() {
        return false;
    }
    let mut from = 0;
    while let Some(rel) = text[from..].find(needle) {
        let start = from + rel;
        let end = start + needle.len();
        if has_token_boundaries(text, start, end) {
            let shadowed_by_visible = visible_needles.iter().any(|&vis| {
                if vis.len() <= needle.len() || !vis.contains(needle) {
                    return false;
                }
                let mut vfrom = 0;
                while let Some(vrel) = text[vfrom..].find(vis) {
                    let vstart = vfrom + vrel;
                    let vend = vstart + vis.len();
                    if vstart <= start && end <= vend && has_token_boundaries(text, vstart, vend) {
                        return true;
                    }
                    vfrom = vstart + 1;
                }
                false
            });
            if !shadowed_by_visible {
                return true;
            }
        }
        from = start + 1;
    }
    false
}

/// Replaces every standalone mention of `needle` that is not part of a longer
/// visible name or id (the matches `text_mentions_unit_token` reports) with "something unseen", capitalised at the start
/// of a sentence.
fn replace_unit_token(text: &str, needle: &str, visible_needles: &[&str]) -> String {
    if needle.is_empty() {
        return text.to_string();
    }
    let mut out = String::with_capacity(text.len());
    let mut copied = 0;
    let mut from = 0;
    while let Some(rel) = text[from..].find(needle) {
        let start = from + rel;
        let end = start + needle.len();
        if has_token_boundaries(text, start, end)
            && !visible_needles.iter().any(|&vis| {
                vis.len() > needle.len() && vis.contains(needle) && text.match_indices(vis).any(|(vstart, _)| {
                    let vend = vstart + vis.len();
                    vstart <= start && end <= vend && has_token_boundaries(text, vstart, vend)
                })
            })
        {
            out.push_str(&text[copied..start]);
            let head = text[..start].trim_end();
            let sentence_start = head.is_empty() || head.ends_with(['.', '!', '?']);
            out.push_str(if sentence_start { "Something unseen" } else { "something unseen" });
            copied = end;
            from = end;
        } else {
            from = start + 1;
        }
    }
    out.push_str(&text[copied..]);
    out
}

fn scrub_hidden_from_wire(obj: &mut Map<String, Value>, hidden_ids: &HashSet<String>) {
    let is_hidden = |v: Option<&Value>| v.and_then(Value::as_str).is_some_and(|s| hidden_ids.contains(s));
    let scrub_draws = |draws: &mut Vec<Value>| {
        draws.retain(|d| !is_hidden(d.get("who")));
    };
    let scrub_effects = |effs: &mut Vec<Value>| {
        effs.retain(|e| !is_hidden(e.get("source_id")) && !is_hidden(e.get("target_id")));
    };
    let scrub_snapshot = |snap: &mut Value| {
        let Some(sobj) = snap.as_object_mut() else { return };
        if let Some(units) = sobj.get_mut("units").and_then(Value::as_array_mut) {
            units.retain(|u| !is_hidden(u.get("id")));
        }
        if is_hidden(sobj.get("turn_id")) {
            sobj.insert("turn_id".into(), Value::Null);
            sobj.insert("resources".into(), json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0}));
        }
    };

    if let Some(units) = obj.get_mut("units").and_then(Value::as_array_mut) {
        units.retain(|u| !is_hidden(u.get("id")));
    }
    if is_hidden(obj.get("turn_id")) {
        obj.insert("turn_id".into(), Value::Null);
        obj.insert("actions".into(), json!([]));
        obj.insert("action_defs".into(), json!([]));
        obj.insert("resources".into(), json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0}));
    }
    if let Some(setup) = obj.get_mut("setup").and_then(Value::as_object_mut) {
        for key in ["roster", "placements", "suggested_placements"] {
            if let Some(arr) = setup.get_mut(key).and_then(Value::as_array_mut) {
                arr.retain(|u| !is_hidden(u.get("id")));
            }
        }
    }
    if let Some(init_draws) = obj.get_mut("initiative_draws").and_then(Value::as_array_mut) {
        scrub_draws(init_draws);
    }
    if let Some(effs) = obj.get_mut("effects").and_then(Value::as_array_mut) {
        scrub_effects(effs);
    }
    if let Some(tl) = obj.get_mut("timeline").and_then(Value::as_array_mut) {
        tl.retain_mut(|rec| {
            let Some(robj) = rec.as_object_mut() else { return true };
            if let Some(before) = robj.get_mut("before") {
                scrub_snapshot(before);
            }
            if let Some(after) = robj.get_mut("after") {
                scrub_snapshot(after);
            }
            let hidden_src = is_hidden(robj.get("source_id"));
            if let Some(draws) = robj.get_mut("draws").and_then(Value::as_array_mut) {
                if hidden_src {
                    draws.clear();
                } else {
                    scrub_draws(draws);
                }
            }
            if let Some(moves) = robj.get_mut("moves").and_then(Value::as_array_mut) {
                moves.retain(|m| !is_hidden(m.get("source_id")));
            }
            if let Some(effs) = robj.get_mut("effects").and_then(Value::as_array_mut) {
                scrub_effects(effs);
            }
            if hidden_src {
                let no_moves = robj.get("moves").and_then(Value::as_array).map_or(true, Vec::is_empty);
                let no_effs = robj.get("effects").and_then(Value::as_array).map_or(true, Vec::is_empty);
                let no_draws = robj.get("draws").and_then(Value::as_array).map_or(true, Vec::is_empty);
                if no_moves && no_effs && no_draws {
                    return false;
                }
                robj.insert("source_id".into(), Value::Null);
                robj.insert("descriptor".into(), json!(""));
            } else if let Some(desc) = robj.get("descriptor").and_then(Value::as_str) {
                if hidden_ids.iter().any(|hid| desc.contains(hid.as_str())) {
                    robj.insert("descriptor".into(), json!(""));
                }
            }
            true
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn manual_shortbow_menu_replays_the_recorded_cover_rule() {
        let level = LevelInput {
            encounter_id: "range".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "range".into(), rows: ["...............", "..H............", "..............."]
                .into_iter().map(String::from).collect(), scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()], monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
            suggested_placements: vec![Placement { id: "guy".into(), x: 0, y: 0 },
                                       Placement { id: "skeleton-1".into(), x: 1, y: 1 }],
            custom_heroes: Vec::new(),
        };
        for version in [15, CURRENT_WEB_REPLAY_VERSION] {
            let mut game = WebArena::with_trace(level.clone(), Trace::web_free(1), 0, "csrf".into(), "enc".into(), version).unwrap();
            game.monster_control = "manual".into();
            game.start().unwrap();
            let f = game.fight.as_mut().unwrap();
            let skeleton = f.units.iter().position(|u| u.id == "skeleton-1").unwrap();
            let hero = f.units.iter().position(|u| u.id == "guy").unwrap();
            f.turn_idx = f.order.iter().position(|&u| u == skeleton).unwrap();
            f.units[hero].hidden_stealth = Some(40);
            f.units[hero].statuses.push(St::Hidden);
            f.units[skeleton].action = 1;
            f.units[skeleton].unseen.push((hero, (13, 2), f.round));
            game.cache_revision = None;
            game.build_candidates();
            let f = game.fight.as_ref().unwrap();
            let offered = game.candidates.values().any(|c| f.describe(skeleton, &c.act) == "attack:shortbow:@13,2");
            assert_eq!(offered, version >= 16);
        }
    }

    #[test]
    fn concealed_adjacent_token_has_the_same_routes_as_empty_floor() {
        let level = LevelInput {
            encounter_id: "preview".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(), rows: ["........", "........", "........", "........", "....D...", "........", "........", ".......D"]
                .into_iter().map(String::from).collect(), scene: json!({}), level_view: json!({}),
            heroes: vec!["ilyra_l1".into()],
            monsters: vec![("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin".into())],
            suggested_placements: vec![Placement { id: "ilyra_l1".into(), x: 3, y: 3 },
                                       Placement { id: "goblin_warrior-1".into(), x: 4, y: 4 }],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 1, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let actor = f.units.iter().position(|u| u.id == "ilyra_l1").unwrap();
        let goblin = 1 - actor;
        f.units[goblin].statuses.push(St::Hidden);
        f.units[goblin].hidden_stealth = Some(30);
        f.units[actor].movement = 30;
        let offered = game.movement_candidates(actor);
        assert!(offered.contains(&Act::Move(vec![(3, 3), (4, 4)])));
        game.fight.as_mut().unwrap().move_to(goblin, (7, 7));
        assert_eq!(offered, game.movement_candidates(actor));
        game.fight.as_mut().unwrap().move_to(goblin, (4, 4));
        // A physically occupied destination still stops the mover.
        game.execute_move_with_oas(actor, &[(3, 3), (4, 4)]);
        assert_eq!(game.fight.as_ref().unwrap().units[actor].pos, (3, 3));
        game.execute_move_with_oas(actor, &[(3, 3), (4, 4), (5, 5)]);
        let f = game.fight.as_ref().unwrap();
        assert_eq!(f.units[actor].pos, (5, 5));
        assert_eq!(f.token_at((4, 4)), Some(goblin));
        assert_eq!(f.units[actor].movement, 15);
    }

    #[test]
    fn web_arena_enforces_max_rounds_cap() {
        let level = LevelInput {
            encounter_id: "cap".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(), rows: ["......", "......", "......"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
            suggested_placements: vec![Placement { id: "guy".into(), x: 1, y: 1 },
                                       Placement { id: "skeleton-1".into(), x: 4, y: 1 }],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 1, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        assert!(!game.finished);
        game.fight.as_mut().unwrap().round = crate::engine::MAX_ROUNDS;
        assert!(game.finish_if_needed());
        assert!(game.finished);
        assert_eq!(game.winner, None);
        assert!(game.log.iter().any(|e| e.get("text").and_then(Value::as_str)
            .is_some_and(|t| t.contains("50 rounds with no winner"))));
    }

    #[test]
    fn human_action_bar_and_events_for_first_aid_escape_grapple_and_break_free() {
        let level = LevelInput {
            encounter_id: "remedies".into(), preset_id: "test".into(), theme: "woodland".into(),
            map_name: "glade".into(), rows: ["........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into(), "ilyra".into()],
            monsters: vec![
                ("bugbear_warrior-1".into(), "bugbear_warrior".into(), "Bugbear Warrior".into()),
                ("dryad-1".into(), "dryad".into(), "Dryad".into()),
            ],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 2 },
                Placement { id: "ilyra".into(), x: 2, y: 1 },
                Placement { id: "bugbear_warrior-1".into(), x: 3, y: 2 },
                Placement { id: "dryad-1".into(), x: 5, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 7, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let ilyra = f.units.iter().position(|u| u.id == "ilyra").unwrap();
        let bugbear = f.units.iter().position(|u| u.id == "bugbear_warrior-1").unwrap();
        let dryad = f.units.iter().position(|u| u.id == "dryad-1").unwrap();
        f.turn_idx = f.order.iter().position(|&u| u == guy).unwrap();
        f.units[guy].action = 3;
        // 1) Adjacent dying ally -> First Aid
        f.units[ilyra].hp = 0;
        f.units[ilyra].statuses.push(St::Unconscious);
        // 2) Grappled by Bugbear -> Escape Grapple
        f.apply_grapple(bugbear, guy, Some(12));
        // 3) Restrained by Dryad Entangle -> Break Free
        let zone_obj = f.new_obj(
            SpellId::Entangle,
            ObjKind::Entangle { squares: vec![(2, 2)], dc: 12, restraints: Vec::new(), expires_at: 99 },
            dryad,
            Vec::new(),
            true,
        );
        let r_obj = f.new_obj(
            SpellId::Entangle,
            ObjKind::EntangleRestraint { target: guy, dc: 12, zone: zone_obj },
            dryad,
            vec![guy],
            true,
        );
        f.register_effect(guy, EffKey::RestrainedOverride, r_obj, Some(10));
        f.register_effect(guy, EffKey::EscapableRestraint, r_obj, Some(10));

        game.cache_revision = None;
        let state = game.state();
        let acts = state.get("actions").and_then(Value::as_array).unwrap();
        let fa_id = acts.iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("first_aid")
                && a.get("target_id").and_then(Value::as_str) == Some("ilyra"))
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .expect("First Aid offered for adjacent dying ally")
            .to_string();
        let eg_id = acts.iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("escape_grapple")
                && a.get("target_id").and_then(Value::as_str) == Some("bugbear_warrior-1"))
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .expect("Escape Grapple offered for grappler")
            .to_string();
        let bf_id = acts.iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("break_free")
                && a.get("target_id").is_none())
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .expect("Break Free offered as self action")
            .to_string();

        // Execute First Aid and confirm chronicle log + 3D cue emitted
        let after_fa = game.perform(&fa_id).unwrap();
        let logs = after_fa.get("log").and_then(Value::as_array).unwrap();
        assert!(logs.iter().any(|e| e.get("text").and_then(Value::as_str).is_some_and(|t| t.contains("First Aid (Medicine"))));
        let effects = after_fa.get("effects").and_then(Value::as_array).unwrap();
        assert!(effects.iter().any(|e| e.get("variant").and_then(Value::as_str) == Some("first_aid")));

        // Execute Escape Grapple
        let st2 = game.state();
        let eg_id2 = st2.get("actions").and_then(Value::as_array).unwrap().iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("escape_grapple"))
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .unwrap().to_string();
        let _ = eg_id;
        let after_eg = game.perform(&eg_id2).unwrap();
        assert!(after_eg.get("log").and_then(Value::as_array).unwrap().iter()
            .any(|e| e.get("text").and_then(Value::as_str).is_some_and(|t| t.contains("grapple ("))));
        assert!(after_eg.get("effects").and_then(Value::as_array).unwrap().iter()
            .any(|e| e.get("variant").and_then(Value::as_str) == Some("escape_grapple")));

        // Execute Break Free
        let st3 = game.state();
        let bf_id2 = st3.get("actions").and_then(Value::as_array).unwrap().iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("break_free"))
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .unwrap().to_string();
        let _ = bf_id;
        let after_bf = game.perform(&bf_id2).unwrap();
        assert!(after_bf.get("log").and_then(Value::as_array).unwrap().iter()
            .any(|e| e.get("text").and_then(Value::as_str).is_some_and(|t| t.contains("break free from restraint") || t.contains("breaks free from restraint"))));
        assert!(after_bf.get("effects").and_then(Value::as_array).unwrap().iter()
            .any(|e| e.get("variant").and_then(Value::as_str) == Some("break_free")));
    }

    #[test]
    fn ai_v17_first_aid_scoring_and_corpse_investigate_pruning() {
        let level = LevelInput {
            encounter_id: "ai17".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(), rows: ["........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["elion".into(), "guy".into()],
            monsters: vec![("ghast-1".into(), "ghast".into(), "Ghast".into())],
            suggested_placements: vec![
                Placement { id: "elion".into(), x: 2, y: 2 },
                Placement { id: "guy".into(), x: 2, y: 1 },
                Placement { id: "ghast-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 3, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let elion = f.units.iter().position(|u| u.id == "elion").unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let ghast = f.units.iter().position(|u| u.id == "ghast-1").unwrap();
        // 1) Adjacent dying ally with heal spell available -> FirstAid scored -0.5
        f.units[guy].hp = 0;
        f.units[guy].statuses.push(St::Unconscious);
        f.units[elion].action = 1;
        f.units[elion].bonus = 1;
        let cands = f.available_moves(elion);
        let (scores, _) = f.sort_with_scores(elion, &cands, None);
        let fa_idx = cands.iter().position(|a| matches!(a, Act::FirstAid { target } if *target == guy)).unwrap();
        assert_eq!(scores[fa_idx], -0.5);

        // 2) Ghast sees Guy, then Guy dies -> Ghast must prune Guy's corpse from known & investigate
        f.units[guy].hp = 10;
        f.units[guy].statuses.retain(|s| *s != St::Unconscious);
        let _ = f.observe_enemies(ghast);
        assert!(f.units[ghast].mem.known.iter().any(|(k, _)| *k == guy));
        f.units[guy].hp = 0;
        f.units[guy].statuses.push(St::Dead);
        let _ = f.observe_enemies(ghast);
        assert!(!f.units[ghast].mem.known.iter().any(|(k, _)| *k == guy));
        assert!(!f.units[ghast].mem.investigate.iter().any(|(p, _)| *p == (2, 1)));
    }

    #[test]
    fn web_v19_invisibility_shimmer_flag_and_attack_any_square_without_leaking_hidden() {
        let level = LevelInput {
            encounter_id: "unseen_v19".into(), preset_id: "test".into(), theme: "woodland".into(),
            map_name: "glade".into(),
            rows: [
                "........",
                "........",
                "........",
                "........",
                "........",
            ].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["ilyra".into()],
            monsters: vec![
                ("sprite-1".into(), "sprite".into(), "Sprite".into()),
                ("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior".into()),
            ],
            suggested_placements: vec![
                Placement { id: "ilyra".into(), x: 2, y: 2 },
                Placement { id: "sprite-1".into(), x: 3, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 4, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 11, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let ilyra = f.units.iter().position(|u| u.id == "ilyra").unwrap();
        let sprite = f.units.iter().position(|u| u.id == "sprite-1").unwrap();
        let goblin = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
        f.turn_idx = f.order.iter().position(|&u| u == ilyra).unwrap();
        f.units[ilyra].action = 1;
        // 1) Sprite is invisible, NOT hidden -> location known, invisible_to_heroes = true, not hidden_from_heroes
        f.units[sprite].add_status(St::Invisible);
        // 2) Goblin is hidden (and invisible, so it stays concealed in open floor when moved) -> hidden_from_heroes = true
        f.units[goblin].add_status(St::Invisible);
        f.units[goblin].add_status(St::Hidden);
        f.units[goblin].hidden_stealth = Some(30);

        // Verify Fight::available_moves (batch trainer / AI path) does NOT offer empty squares!
        let ai_moves = f.available_moves(ilyra);
        assert!(
            !ai_moves.iter().any(|a| matches!(a, Act::BlindAttack { square: (1, 1), .. })),
            "batch trainer/AI action list must remain unchanged (no empty-square blind attacks)"
        );

        game.cache_revision = None;
        let st = game.state();
        let units = st.get("units").and_then(Value::as_array).unwrap();
        let sprite_v = units.iter().find(|u| u["id"] == "sprite-1").unwrap();
        assert_eq!(sprite_v.get("invisible_to_heroes"), Some(&json!(true)));
        assert!(sprite_v.get("hidden_from_heroes").is_none());
        assert!(
            units.iter().all(|u| u["id"] != "goblin_warrior-1"),
            "v19+ omits units hidden from heroes on the server instead of relying on browser filtering"
        );

        // Compare web actions with Goblin at (4, 2) vs Goblin moved to (7, 4):
        // Attack-a-square menu MUST be 100% identical (zero leak of hidden Goblin!).
        let acts_here: Vec<(String, i64, i64, bool)> = st["actions"].as_array().unwrap().iter()
            .filter(|a| a.get("square_attack") == Some(&json!(true)))
            .map(|a| (
                a["label"].as_str().unwrap().to_string(),
                a["x"].as_i64().unwrap(),
                a["y"].as_i64().unwrap(),
                a["disadvantage"].as_bool().unwrap_or(false),
            ))
            .collect();
        // Adjacent melee dagger & thrown dagger offered on empty square (1, 1), invisible Sprite (3, 2), and hidden Goblin (4, 2)
        assert!(acts_here.iter().any(|(l, x, y, dis)| l == "Dagger" && (*x, *y) == (1, 1) && *dis));
        assert!(acts_here.iter().any(|(l, x, y, dis)| l == "Dagger" && (*x, *y) == (3, 2) && *dis));
        assert!(acts_here.iter().any(|(l, x, y, dis)| l == "Dagger (thrown)" && (*x, *y) == (4, 2) && *dis));
        assert!(acts_here.iter().any(|(l, x, y, dis)| l == "Dagger (thrown)" && (*x, *y) == (5, 2) && *dis));

        game.fight.as_mut().unwrap().move_to(goblin, (7, 4));
        game.cache_revision = None;
        let st_moved = game.state();
        let acts_moved: Vec<(String, i64, i64, bool)> = st_moved["actions"].as_array().unwrap().iter()
            .filter(|a| a.get("square_attack") == Some(&json!(true)))
            .map(|a| (
                a["label"].as_str().unwrap().to_string(),
                a["x"].as_i64().unwrap(),
                a["y"].as_i64().unwrap(),
                a["disadvantage"].as_bool().unwrap_or(false),
            ))
            .collect();
        assert_eq!(acts_here, acts_moved, "hidden creature position must not alter square-attack menu");

        // Throw a Dagger at empty square (5, 2): spends action + spare dagger, logs miss at F3 with display name
        let spares_before = game.fight.as_ref().unwrap().units[ilyra].spares.clone();
        let throw_empty_id = st_moved["actions"].as_array().unwrap().iter()
            .find(|a| a["label"] == "Dagger (thrown)" && a.get("square_attack") == Some(&json!(true))
                && a["x"] == 5 && a["y"] == 2)
            .unwrap()["id"].as_str().unwrap().to_string();
        let after = game.perform(&throw_empty_id).unwrap();
        assert_eq!(after["resources"]["action"], json!(0));
        let spares_after = game.fight.as_ref().unwrap().units[ilyra].spares.clone();
        assert_ne!(spares_before, spares_after, "thrown weapon ammo/spare must be spent on empty-square miss");
        assert!(after["log"].as_array().unwrap().iter().any(|e| {
            let t = e["text"].as_str().unwrap_or("");
            t == "Ilyra: Dagger misses at F3."
        }), "empty-square attack must log plain miss without roll or modifiers");
        let last_tl = after["timeline"].as_array().unwrap().last().unwrap();
        assert_eq!(last_tl["draws"], json!([]), "square-attack miss must emit no dice on the wire");
        assert!(after["effects"].as_array().unwrap().iter().any(|e| {
            e["outcome"] == "miss" && e["target"]["x"] == 5 && e["target"]["y"] == 2
        }));
    }

    #[test]
    fn web_v19_square_attack_miss_full_wire_identical_across_all_modifier_cases() {
        let make_arena = |hero: &str, seed: u64, goblin_pos: (i32, i32)| -> WebArena {
            let level = LevelInput {
                encounter_id: "blind_parity".into(), preset_id: "test".into(), theme: "woodland".into(),
                map_name: "glade".into(),
                rows: ["............", "............", "............", "............", "............"]
                    .into_iter().map(String::from).collect(),
                scene: json!({}), level_view: json!({}),
                heroes: vec![hero.into()],
                monsters: vec![("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior".into())],
                suggested_placements: vec![
                    Placement { id: hero.into(), x: 2, y: 2 },
                    Placement { id: "goblin_warrior-1".into(), x: goblin_pos.0, y: goblin_pos.1 },
                ],
                custom_heroes: Vec::new(),
            };
            let mut game = WebArena::new(level, seed, 0, "csrf".into(), "enc".into()).unwrap();
            game.start().unwrap();
            let f = game.fight.as_mut().unwrap();
            let h = f.units.iter().position(|u| u.id == hero).unwrap();
            let g = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
            f.turn_idx = f.order.iter().position(|&u| u == h).unwrap();
            f.units[h].action = 1;
            f.units[h].bonus = 1;
            f.units[g].add_status(St::Invisible);
            f.units[g].add_status(St::Hidden);
            f.units[g].hidden_stealth = Some(30);
            game
        };

        let find_square_attack = |st: &Value, label: &str, sq: (i32, i32)| -> String {
            st["actions"].as_array().unwrap().iter()
                .find(|a| a.get("square_attack") == Some(&json!(true))
                    && a["label"].as_str() == Some(label)
                    && a["x"] == sq.0 && a["y"] == sq.1)
                .unwrap_or_else(|| panic!("missing square_attack {label} at {sq:?}"))["id"]
                .as_str().unwrap().to_string()
        };

        // Helper: run occupied vs empty across seeds until a miss occurs, then assert
        // ENTIRE wire JSON is identical, miss log has no roll text, and draws is empty.
        let check_full_wire_parity = |case_name: &str, hero: &str, label: &str, sq: (i32, i32), setup: &dyn Fn(&mut Fight, usize, usize)| {
            let mut checked = false;
            for seed in 1u64..120 {
                let mut occ = make_arena(hero, seed, sq);
                let (h, g, hp_before) = {
                    let f = occ.fight.as_mut().unwrap();
                    let h = f.units.iter().position(|u| u.id == hero).unwrap();
                    let g = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
                    setup(f, h, g);
                    (h, g, f.units[g].hp)
                };
                let _ = h;
                occ.cache_revision = None;
                let st_occ = occ.state();
                let act_id = find_square_attack(&st_occ, label, sq);
                let after_occ = occ.perform(&act_id).unwrap();
                if occ.fight.as_ref().unwrap().units[g].hp != hp_before {
                    continue; // hit — look for a miss seed
                }
                let wire_occ = occ.wire(after_occ);

                let mut emp = make_arena(hero, seed, (11, 0));
                {
                    let f = emp.fight.as_mut().unwrap();
                    let h2 = f.units.iter().position(|u| u.id == hero).unwrap();
                    let g2 = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
                    setup(f, h2, g2);
                }
                emp.cache_revision = None;
                let st_emp = emp.state();
                let act_id2 = find_square_attack(&st_emp, label, sq);
                let after_emp = emp.perform(&act_id2).unwrap();
                let wire_emp = emp.wire(after_emp);

                assert_eq!(wire_occ, wire_emp, "{case_name} (seed {seed}): occupied wire must equal empty wire completely");
                let tl = wire_occ["timeline"].as_array().unwrap();
                assert_eq!(tl.len(), 1);
                assert_eq!(tl[0]["draws"], json!([]), "{case_name}: wire timeline draws must be empty on blind miss");
                let miss_line = wire_occ["log"].as_array().unwrap().last().unwrap()["text"].as_str().unwrap();
                let expected_cell = cell_label(sq);
                assert!(
                    miss_line.ends_with(&format!("misses at {expected_cell}.")) && !miss_line.contains("(attack "),
                    "{case_name}: expected plain miss line without roll, got: {miss_line}"
                );
                assert!(!serde_json::to_string(&wire_occ).unwrap().contains("goblin_warrior-1"));
                checked = true;
                break;
            }
            assert!(checked, "{case_name}: failed to find a miss seed");
        };

        // Target-side modifiers (Leak A): prone target, restrained target, Guiding Bolt on target, Reckless target.
        check_full_wire_parity("prone target", "guy", "Unarmed Attack", (3, 2), &|_f, _h, g| {
            _f.units[g].add_status(St::Prone);
        });
        check_full_wire_parity("restrained target", "guy", "Unarmed Attack", (3, 2), &|f, _h, g| {
            f.units[g].add_status(St::Restrained);
        });
        check_full_wire_parity("Guiding Bolt on target", "guy", "Unarmed Attack", (3, 2), &|f, h, g| {
            let obj = f.new_obj(SpellId::GuidingBolt, ObjKind::Spell, h, vec![g], false);
            f.register_effect(g, EffKey::TargetedAdvantageOverride, obj, Some(10));
        });
        check_full_wire_parity("Reckless target", "guy", "Unarmed Attack", (3, 2), &|f, _h, g| {
            f.units[g].reckless = true;
        });

        // Invisible hero (via both Invisibility spell hook and raw status).
        check_full_wire_parity("invisible hero (spell hook)", "guy", "Unarmed Attack", (3, 2), &|f, h, _g| {
            let obj = f.new_obj(SpellId::Invisibility, ObjKind::Vanish, h, vec![h], true);
            f.register_effect(h, EffKey::Invisible, obj, Some(3600));
            f.register_hook(h, crate::effects::HookEv::AttackResolved, crate::effects::HookKind::InvisibilityBreak, obj, Some(3600));
            f.units[h].add_status(St::Invisible);
        });
        check_full_wire_parity("invisible hero (status)", "guy", "Unarmed Attack", (3, 2), &|f, h, _g| {
            f.units[h].add_status(St::Invisible);
        });

        // Attacker-side modifiers + damage die pre-roll cases (Leak B): Bless, Sap, Poisoned, Reckless, thrown dagger normal & long range.
        check_full_wire_parity("Blessed hero unarmed", "guy", "Unarmed Attack", (3, 2), &|f, h, _g| {
            let obj = f.new_obj(SpellId::Bless, ObjKind::Spell, h, vec![h], false);
            f.register_effect(h, EffKey::Bless, obj, Some(10));
        });
        check_full_wire_parity("Sapped Mara Longsword", "mara", "Longsword", (3, 2), &|f, h, g| {
            f.units[h].sap = Some(g);
        });
        check_full_wire_parity("Poisoned Elion Warhammer", "elion", "Warhammer", (3, 2), &|f, h, _g| {
            f.units[h].add_status(St::Poisoned);
        });
        check_full_wire_parity("Reckless Chruna Halberd 5ft", "chruna", "Halberd", (3, 2), &|f, h, _g| {
            f.units[h].reckless = true;
        });
        check_full_wire_parity("Reckless Chruna Halberd 10ft", "chruna", "Halberd", (4, 2), &|f, h, _g| {
            f.units[h].reckless = true;
        });
        check_full_wire_parity("Ilyra thrown Dagger normal range", "ilyra", "Dagger (thrown)", (5, 2), &|_f, _h, _g| {});
        check_full_wire_parity("Ilyra thrown Dagger long range", "ilyra", "Dagger (thrown)", (8, 2), &|_f, _h, _g| {});

        // Graze on miss against unseen occupant: deals damage, names "something unseen", target_id: null, and still emits no dice!
        let mut tested_graze = false;
        for seed in 1u64..80 {
            let mut occ = make_arena("guy", seed, (3, 2));
            let g = occ.fight.as_ref().unwrap().units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
            let hp_before = occ.fight.as_ref().unwrap().units[g].hp;
            occ.cache_revision = None;
            let st_occ = occ.state();
            let act_id = find_square_attack(&st_occ, "Greatsword", (3, 2));
            let after_occ = occ.perform(&act_id).unwrap();
            let has_miss = after_occ["log"].as_array().unwrap().iter()
                .any(|e| e["text"].as_str() == Some("Guy: Greatsword misses at D3."));
            if !has_miss { continue; }
            assert!(occ.fight.as_ref().unwrap().units[g].hp < hp_before, "Graze must still deal damage on miss");
            let wire = occ.wire(after_occ);
            let tl = wire["timeline"].as_array().unwrap();
            assert_eq!(tl[0]["draws"], json!([]), "Graze miss must carry no dice on wire");
            let graze_line = wire["log"].as_array().unwrap().iter()
                .filter_map(|e| e["text"].as_str())
                .find(|t| t.contains("with Graze on the miss."))
                .expect("Graze log line expected");
            assert!(graze_line.contains("something unseen") && !graze_line.contains("Goblin"));
            let graze_eff = tl[0]["effects"].as_array().unwrap().iter()
                .find(|e| e.get("variant") == Some(&json!("graze")))
                .expect("Graze effect expected");
            assert_eq!(graze_eff.get("target_id"), Some(&Value::Null));
            assert!(!serde_json::to_string(&wire).unwrap().contains("goblin_warrior-1"));
            tested_graze = true;
            break;
        }
        assert!(tested_graze, "expected a Greatsword miss seed");
    }

    #[test]
    fn web_v19_hidden_monster_turn_redacted_and_replays_cleanly() {
        let level = LevelInput {
            encounter_id: "hidden_turn_replay".into(), preset_id: "test".into(), theme: "woodland".into(),
            map_name: "glade".into(),
            rows: [
                "........",
                "....H...",
                "....H...",
                "....H...",
                "........",
            ].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("goblin_minion-1".into(), "goblin_minion".into(), "Goblin Minion 1".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 1, y: 2 },
                Placement { id: "goblin_minion-1".into(), x: 6, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut live = WebArena::new(level.clone(), 19, 0, "csrf".into(), "enc".into()).unwrap();
        let initial_st = live.state();
        let initial_wire = live.wire(initial_st);
        let start_st = live.start().unwrap();
        let start_wire = live.wire(start_st);

        // Advance until Goblin Minion 1 is hidden (it's behind the full wall column x=4), or force a clean
        // sequence: visible HideBonus -> hidden turn (turn begins + Dodge) -> hero blind miss -> replay!
        let mut steps: Vec<(&str, String, Value)> = vec![("start", String::new(), start_wire)];
        // Run up to 6 turns so Goblin Minion 1 hides and takes hidden turns, while Guy attacks an empty square.
        for _ in 0..8 {
            if live.finished { break; }
            let st = live.state();
            if st["can_act"] == json!(true) {
                let sq_opt = st["actions"].as_array().unwrap().iter()
                    .find(|a| a.get("square_attack") == Some(&json!(true)))
                    .and_then(|a| a["id"].as_str())
                    .map(str::to_string);
                if let Some(aid) = sq_opt {
                    let st_p = live.perform(&aid).unwrap();
                    let w = live.wire(st_p);
                    // On a blind miss, draws must be empty.
                    if w["log"].as_array().unwrap().last().and_then(|e| e["text"].as_str()).is_some_and(|t| t.contains("misses at ")) {
                        assert_eq!(w["timeline"].as_array().unwrap()[0]["draws"], json!([]));
                    }
                    steps.push(("perform", aid, w));
                }
                let st_end = live.end_turn().unwrap();
                let w_end = live.wire(st_end);
                steps.push(("end_turn", String::new(), w_end));
            } else {
                // Before advancing the monster turn, check if Goblin is ALREADY hidden!
                let goblin_idx = live.fight.as_ref().unwrap().units.iter().position(|u| u.id == "goblin_minion-1").unwrap();
                let was_hidden_at_turn_start = live.concealed_from_heroes(goblin_idx);
                let log_len_before = live.log.len();
                let st_adv = live.advance(false).unwrap();
                let w_adv = live.wire(st_adv);
                let still_hidden = !live.finished && live.concealed_from_heroes(goblin_idx);
                if still_hidden {
                    let serialized = serde_json::to_string(&w_adv).unwrap();
                    assert!(!serialized.contains("goblin_minion-1"), "hidden monster id leaked: {serialized}");
                    // Hidden monster must have no draws on the wire (dice tray stays clean).
                    for rec in w_adv["timeline"].as_array().unwrap() {
                        assert!(rec["draws"].as_array().unwrap().is_empty(), "hidden turn leaked draws: {rec}");
                    }
                    // If it was ALREADY hidden when its turn began, ZERO new log lines may name it (Leak C)!
                    if was_hidden_at_turn_start {
                        for entry in live.log.iter().skip(log_len_before) {
                            let txt = entry["text"].as_str().unwrap_or("");
                            assert!(
                                !txt.contains("Goblin Minion 1"),
                                "hidden monster named on its own turn: {txt}"
                            );
                        }
                    } else {
                        // When hiding from visible, Stealth roll total must not leak.
                        for entry in live.log.iter().skip(log_len_before) {
                            let txt = entry["text"].as_str().unwrap_or("");
                            assert!(!txt.contains("vs DC 15"), "successful Hide leaked Stealth roll: {txt}");
                        }
                    }
                }
                steps.push(("advance", String::new(), w_adv));
            }
        }

        // Leak D: replay the ENTIRE v19 session with hidden monsters + blind misses from server-side recorded_draws!
        let raw_draws = live.recorded_draws();
        let parsed_draws: Vec<crate::tape::Ev> = raw_draws.iter().map(parse_draw_json).collect::<Result<_, _>>().unwrap();
        let mut replay = WebArena::with_versioned_replay_draws(
            level, parsed_draws, 0, "csrf".into(), "enc".into(), CURRENT_WEB_REPLAY_VERSION,
        ).unwrap();
        let r_init = replay.state();
        assert_eq!(replay.wire(r_init), initial_wire);
        for (op, arg, expected_wire) in steps {
            let raw = match op {
                "start" => replay.start().unwrap(),
                "perform" => replay.perform(&arg).unwrap(),
                "end_turn" => replay.end_turn().unwrap(),
                "advance" => replay.advance(false).unwrap(),
                _ => unreachable!(),
            };
            let got = replay.wire(raw);
            assert_eq!(got, expected_wire, "v19 replay wire diverged on {op}({arg})");
        }
        assert_eq!(replay.remaining_replay_draws(), 0, "all recorded v19 draws must be consumed on replay");
    }

    #[test]
    fn web_v19_wire_omits_hidden_unit_id_square_hp_and_dice_who() {
        let level = LevelInput {
            encounter_id: "hidden_wire".into(), preset_id: "test".into(), theme: "woodland".into(),
            map_name: "glade".into(),
            rows: [
                "........",
                "....H...",
                "........",
                "........",
                "........",
            ].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 1, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 6, y: 3 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 19, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let goblin = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
        // Force Goblin to be hidden at (6, 3) with distinctive HP 5, and record a Goblin timeline
        // entry with a Stealth draw at the current revision before handing the turn to Guy.
        f.units[goblin].hp = 5;
        f.units[goblin].add_status(St::Invisible);
        f.units[goblin].add_status(St::Hidden);
        f.units[goblin].hidden_stealth = Some(25);
        f.turn_idx = f.order.iter().position(|&u| u == goblin).unwrap();
        let before = game.presentation_snapshot();
        let first_eff = game.effect_counter;
        game.fight.as_mut().unwrap().trace.draw("goblin_warrior-1", "stealth", 20, crate::trace::RollMode::Normal);
        game.record_action(goblin, &Act::HideBonus, None, None, before, first_eff, Vec::new(), false);
        game.revision += 1;
        game.fight.as_mut().unwrap().turn_idx = game.fight.as_ref().unwrap().order.iter().position(|&u| u == guy).unwrap();
        game.cache_revision = None;

        let st = game.state();
        let wire = game.wire(st.clone());
        for (label, payload) in [("state", &st), ("wire", &wire)] {
            let serialized = serde_json::to_string(payload).unwrap();
            assert!(
                !serialized.contains("goblin_warrior-1"),
                "hidden unit id must appear nowhere in hero-turn {label} JSON: {serialized}"
            );
            let units = payload["units"].as_array().unwrap();
            assert_eq!(units.len(), 1);
            assert_eq!(units[0]["id"], json!("guy"));
            for key in ["roster", "placements", "suggested_placements"] {
                let arr = payload["setup"][key].as_array().unwrap();
                assert!(arr.iter().all(|e| e["id"] != "goblin_warrior-1"), "hidden unit leaked in {label}.setup.{key}");
            }
            for d in payload["initiative_draws"].as_array().unwrap() {
                assert_ne!(d["who"], json!("goblin_warrior-1"), "hidden unit leaked in {label}.initiative_draws.who");
                assert_ne!(d["who"], json!(""), "blanked who stub must not appear in {label}.initiative_draws");
            }
            // The hidden-only HideBonus record is omitted completely from timeline (no ": Hide Bonus" or Stealth draw!).
            assert!(
                payload["timeline"].as_array().unwrap().is_empty(),
                "hidden-only HideBonus record must be omitted from {label}.timeline: {}",
                payload["timeline"]
            );
        }

        // Server-side recorded_draws retains the full unredacted draws (initiative + stealth) for replay!
        let rec_draws = game.recorded_draws();
        assert!(rec_draws.iter().any(|d| d["who"] == json!("goblin_warrior-1") && d["tag"] == json!("stealth")));

        // Manual monster control and finished games keep full information, as today.
        game.monster_control = "manual".into();
        game.cache_revision = None;
        let st_manual = game.state();
        let wire_manual = game.wire(st_manual);
        assert!(wire_manual["units"].as_array().unwrap().iter().any(|u| u["id"] == "goblin_warrior-1" && u["x"] == 6 && u["y"] == 3 && u["hp"] == 5));

        game.monster_control = "ai".into();
        game.finished = true;
        game.cache_revision = None;
        let st_done = game.state();
        let wire_done = game.wire(st_done);
        assert!(wire_done["units"].as_array().unwrap().iter().any(|u| u["id"] == "goblin_warrior-1" && u["x"] == 6 && u["y"] == 3 && u["hp"] == 5));
    }

    #[test]
    fn web_v19_hidden_monster_turn_menu_blank_and_single_gate_blocks_stench_and_cues() {
        // 1) Boundary safety for `text_mentions_unit_token`: hidden "Goblin" must NOT suppress
        //    visible "Goblin Warrior 1", yet MUST catch standalone "Goblin" and "goblin-1".
        assert!(!text_mentions_unit_token("Goblin Warrior 1 hits Guy.", "Goblin", &["Goblin Warrior 1"]));
        assert!(text_mentions_unit_token("Goblin succeeds on the save.", "Goblin", &["Goblin Warrior 1"]));
        assert!(text_mentions_unit_token("Goblin's Rage ends.", "Goblin", &["Goblin Warrior 1"]));
        assert!(!text_mentions_unit_token("Goblin 10 hits Guy.", "Goblin 1", &[]));
        assert!(text_mentions_unit_token("target goblin_minion-1 failed", "goblin_minion-1", &[]));

        // 2) Leak E + Leak F combined reproduction:
        //    Hidden Goblin Minion 1 stands adjacent to a Ghast behind a wall; Guy ends his turn,
        //    handing the turn to the hidden Goblin Minion 1 (triggering start-of-turn StenchSave).
        let level = LevelInput {
            encounter_id: "leak_ef".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "stench_room".into(),
            rows: [
                "...H....",
                "...H....",
                "...H....",
                "...H....",
                "...H....",
            ].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![
                ("goblin_minion-1".into(), "goblin_minion".into(), "Goblin Minion 1".into()),
                ("ghast-1".into(), "ghast".into(), "Ghast 1".into()),
            ],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 1, y: 2 },
                Placement { id: "goblin_minion-1".into(), x: 5, y: 2 },
                Placement { id: "ghast-1".into(), x: 6, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level.clone(), 19, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let (guy, goblin) = {
            let f = game.fight.as_mut().unwrap();
            let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
            let goblin = f.units.iter().position(|u| u.id == "goblin_minion-1").unwrap();
            let ghast = f.units.iter().position(|u| u.id == "ghast-1").unwrap();
            // Put Guy first, then hidden Goblin Minion 1 next, then Ghast.
            f.order = vec![guy, goblin, ghast];
            f.turn_idx = 0;
            f.units[goblin].add_status(St::Hidden);
            f.units[goblin].hidden_stealth = Some(30);
            (guy, goblin)
        };
        let _ = (guy, goblin);
        game.cache_revision = None;
        let log_before = game.log.len();

        // End Guy's turn -> advances to hidden Goblin Minion 1's turn & triggers Ghast StenchSave!
        let st_end = game.end_turn().unwrap();
        let w_end = game.wire(st_end);

        // Leak E: hidden monster's own turn has null turn_id, empty actions/action_defs, blank resources, empty areas.
        assert_eq!(w_end["turn_id"], Value::Null, "hidden actor turn_id must be null");
        assert_eq!(w_end["actions"], json!([]), "hidden actor actions must be empty on wire");
        assert_eq!(w_end["action_defs"], json!([]), "hidden actor action_defs must be empty on wire");
        assert_eq!(
            w_end["resources"],
            json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0}),
            "hidden actor resources must be blank on wire"
        );
        assert_eq!(w_end["areas"], json!({}), "hidden actor must not populate AoE areas");

        // Leak F: StenchSave log and effect for hidden Goblin Minion 1 must be suppressed,
        // and NEITHER id NOR display name may appear anywhere on the wire!
        let wire_str = serde_json::to_string(&w_end).unwrap();
        assert!(!wire_str.contains("goblin_minion-1"), "hidden monster id leaked on wire: {wire_str}");
        assert!(!wire_str.contains("Goblin Minion 1"), "hidden monster name leaked on wire: {wire_str}");
        for entry in game.log.iter().skip(log_before) {
            let txt = entry["text"].as_str().unwrap_or("");
            assert!(!txt.contains("Stench"), "hidden monster Stench save leaked to log: {txt}");
            assert!(!txt.contains("Goblin Minion 1"), "hidden monster named in log: {txt}");
        }

        // Single-gate future-proofing check: arbitrary future log line or effect mentioning the
        // concealed unit by name OR id is blocked by `push_log` / `push_effect` directly.
        let n_log = game.log.len();
        let n_eff = game.effects.len();
        game.push_log("Goblin Minion 1 takes 4 ongoing acid damage from a future aura.", "damage", 1);
        game.push_log("Future cue targeting goblin_minion-1.", "status", 1);
        assert_eq!(game.log.len(), n_log, "single log gate must drop any line naming a concealed unit");
        let mut fake_eff = Map::new();
        fake_eff.insert("type".into(), json!("attack"));
        fake_eff.insert("source_id".into(), json!("ghast-1"));
        fake_eff.insert("target_id".into(), json!("goblin_minion-1"));
        assert!(game.push_effect(fake_eff).is_none(), "single effect gate must drop any effect targeting a concealed unit");
        assert_eq!(game.effects.len(), n_eff);
    }

    #[test]
    fn web_v19_hidden_hit_kill_stench_and_aoe_use_something_unseen_and_reveal_dead() {
        // 1) Leak G: Hero's BlindAttack hits a hidden Goblin Warrior that survives ->
        //    "hits something unseen" with full roll & damage, target_id null, NO name or id anywhere!
        let level_g = LevelInput {
            encounter_id: "leak_g".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(),
            rows: ["........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![
                ("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior 1".into()),
                ("skeleton-1".into(), "skeleton".into(), "Skeleton 1".into()),
            ],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 3, y: 2 },
                Placement { id: "skeleton-1".into(), x: 7, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut saw_living_hit = false;
        let mut saw_kill = false;
        for seed in 1..60u64 {
            if saw_living_hit && saw_kill { break; }
            for lethal in [false, true] {
                if (!lethal && saw_living_hit) || (lethal && saw_kill) { continue; }
                let mut g = WebArena::new(level_g.clone(), seed, 0, "csrf".into(), "enc".into()).unwrap();
                g.start().unwrap();
                let (guy, gob) = {
                    let f = g.fight.as_mut().unwrap();
                    let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
                    let gob = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
                    let skel = f.units.iter().position(|u| u.id == "skeleton-1").unwrap();
                    f.order = vec![guy, gob, skel];
                    f.turn_idx = 0;
                    f.units[guy].action = 1;
                    f.units[gob].add_status(St::Invisible);
                    f.units[gob].add_status(St::Hidden);
                    f.units[gob].hidden_stealth = Some(30);
                    f.units[gob].hp = if lethal { 1 } else { 40 };
                    (guy, gob)
                };
                let _ = guy;
                g.cache_revision = None;
                let st0 = g.state();
                let aid = st0["actions"].as_array().unwrap().iter()
                    .find(|a| a.get("square_attack") == Some(&json!(true))
                        && a["label"].as_str().is_some_and(|l| l.contains("Greatsword"))
                        && a["x"] == json!(3) && a["y"] == json!(2))
                    .unwrap()["id"].as_str().unwrap().to_string();
                let log_before = g.log.len();
                let st_after = g.perform(&aid).unwrap();
                let w_after = g.wire(st_after);
                let new_logs: Vec<String> = g.log.iter().skip(log_before)
                    .filter_map(|e| e["text"].as_str().map(str::to_string)).collect();
                let hit_line = new_logs.iter().find(|l| l.contains("hits ") && l.contains("damage."));
                let Some(line) = hit_line else { continue };
                if !lethal {
                    // Surviving hidden creature: "hits something unseen", full roll, NO id or name anywhere!
                    assert!(!g.finished);
                    assert!(line.contains("hits something unseen"), "living hidden hit must say 'hits something unseen': {line}");
                    assert!(line.contains("(attack "), "living hidden hit must keep the full attack roll: {line}");
                    let wire_str = serde_json::to_string(&w_after).unwrap();
                    assert!(!wire_str.contains("goblin_warrior-1"), "living hidden hit leaked id: {wire_str}");
                    assert!(!wire_str.contains("Goblin Warrior 1"), "living hidden hit leaked name: {wire_str}");
                    let rec = &w_after["timeline"].as_array().unwrap()[0];
                    assert!(!rec["descriptor"].as_str().unwrap().contains("goblin_warrior-1"));
                    assert_eq!(rec["effects"].as_array().unwrap()[0]["target_id"], Value::Null);
                    assert!(g.concealed_from_heroes(gob));
                    saw_living_hit = true;
                } else {
                    // Leak H: Killing the hidden creature reveals it immediately mid-combat (body + death line)!
                    assert!(!g.finished, "combat must still be live (Skeleton 1 alive) to prove H works mid-combat");
                    assert!(!g.concealed_from_heroes(gob), "dead creature must no longer be concealed");
                    assert!(new_logs.iter().any(|l| l.contains("Goblin Warrior 1 falls dead.")), "death line missing: {new_logs:?}");
                    assert!(w_after["units"].as_array().unwrap().iter()
                        .any(|u| u["id"] == "goblin_warrior-1" && u["dead"] == json!(true)),
                        "dead body must appear in units");
                    saw_kill = true;
                }
            }
        }
        assert!(saw_living_hit, "must exercise living BlindAttack hit (Leak G)");
        assert!(saw_kill, "must exercise lethal BlindAttack kill (Leak H)");

        // 2) Hero's own Stench save against a hidden Ghast says "something unseen's Stench"
        //    and NEVER leaks the Ghast's name, id, or square!
        let level_s = LevelInput {
            encounter_id: "hidden_stench".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(),
            rows: ["........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("ghast-1".into(), "ghast".into(), "Ghast 1".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 2 },
                Placement { id: "ghast-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut gs = WebArena::new(level_s, 1, 0, "csrf".into(), "enc".into()).unwrap();
        gs.start().unwrap();
        let (guy, ghast) = {
            let f = gs.fight.as_mut().unwrap();
            let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
            let ghast = f.units.iter().position(|u| u.id == "ghast-1").unwrap();
            f.units[ghast].add_status(St::Invisible);
            f.units[ghast].add_status(St::Hidden);
            f.units[ghast].hidden_stealth = Some(30);
            (guy, ghast)
        };
        let log_before = gs.log.len();
        gs.process_non_action_events(vec![WebEv::StenchSave {
            source: ghast, victim: guy, victim_pos: (2, 2), total: 8, dc: 10, passed: false,
        }]);
        let stench_log = gs.log.iter().skip(log_before)
            .filter_map(|e| e["text"].as_str()).collect::<Vec<_>>().join("\n");
        assert!(stench_log.contains("something unseen's Stench"), "hero Stench save must say something unseen: {stench_log}");
        assert!(!stench_log.contains("Ghast 1") && !stench_log.contains("ghast-1"));
        let eff = gs.pending_effects.last().expect("hero Stench effect should still play on hero");
        assert_eq!(eff["source_id"], Value::Null);
        assert_eq!(eff["source"], json!({"x": 2, "y": 2}), "hidden Ghast square (3,2) must not leak in effect.source");

        // 3) Hidden creature caught in a hero's Shatter says "Something unseen" with NO name, id, or square!
        let level_a = LevelInput {
            encounter_id: "hidden_aoe".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(),
            rows: ["........", "........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["curogana".into()],
            monsters: vec![("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior 1".into())],
            suggested_placements: vec![
                Placement { id: "curogana".into(), x: 1, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 5, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut ga = WebArena::new(level_a, 1, 0, "csrf".into(), "enc".into()).unwrap();
        ga.start().unwrap();
        {
            let f = ga.fight.as_mut().unwrap();
            let cur = f.units.iter().position(|u| u.id == "curogana").unwrap();
            let gob = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
            f.order = vec![cur, gob];
            f.turn_idx = 0;
            f.units[cur].action = 1;
            f.units[gob].add_status(St::Invisible);
            f.units[gob].add_status(St::Hidden);
            f.units[gob].hidden_stealth = Some(30);
            f.units[gob].hp = 40; // survive Shatter so it remains hidden
        }
        ga.cache_revision = None;
        let st_a = ga.state();
        let shatter_id = st_a["actions"].as_array().unwrap().iter()
            .find(|a| a.get("spell") == Some(&json!("shatter")) && a["x"] == json!(4) && a["y"] == json!(2))
            .unwrap()["id"].as_str().unwrap().to_string();
        let log_before = ga.log.len();
        let st_shatter = ga.perform(&shatter_id).unwrap();
        let w_shatter = ga.wire(st_shatter);
        let aoe_logs = ga.log.iter().skip(log_before)
            .filter_map(|e| e["text"].as_str()).collect::<Vec<_>>().join("\n");
        assert!(aoe_logs.contains("Something unseen") && aoe_logs.contains("Shatter"),
            "hidden creature in Shatter must produce 'Something unseen' save/damage line: {aoe_logs}");
        let wire_aoe = serde_json::to_string(&w_shatter).unwrap();
        assert!(!wire_aoe.contains("goblin_warrior-1") && !wire_aoe.contains("Goblin Warrior 1"),
            "hidden creature in Shatter leaked name/id: {wire_aoe}");
        // Targeted effect on goblin's secret square (5, 2) must be suppressed (only aim (4,2) was chosen).
        let rec_effs = w_shatter["timeline"].as_array().unwrap()[0]["effects"].as_array().unwrap();
        assert!(rec_effs.iter().all(|e| e["target"] != json!({"x": 5, "y": 2})),
            "hidden creature's square (5,2) leaked in Shatter effects: {rec_effs:?}");
    }

    #[test]
    fn replace_unit_token_respects_boundaries_and_visible_names() {
        let vis = ["Goblin Warrior 1", "goblin_warrior-1", "Elion"];
        assert_eq!(replace_unit_token("Goblin Warrior 6: shortbow hits Elion.", "Goblin Warrior 6", &vis),
            "Something unseen: shortbow hits Elion.");
        assert_eq!(replace_unit_token("Elion takes 4 damage. Goblin Warrior 6 uses Hide.", "Goblin Warrior 6", &vis),
            "Elion takes 4 damage. Something unseen uses Hide.");
        assert_eq!(replace_unit_token("Guy: longsword hits Goblin Warrior 6 (Goblin Warrior 60 watches).", "Goblin Warrior 6", &vis),
            "Guy: longsword hits something unseen (Goblin Warrior 60 watches).");
        assert_eq!(replace_unit_token("Goblin Warrior 1 cheers.", "Goblin Warrior", &vis), "Goblin Warrior 1 cheers.");
    }

    /// tall_farm / tc1_the_broken_fence: a goblin that starts its turn hidden, shows itself
    /// (an attack ends Hidden, a move brings it into view) and hides again before the turn
    /// ends must not be named in that turn's log from web v27 (seeds 10, 45, 54, 107 named
    /// it before); v26 keeps the old wording so recorded games replay byte-for-byte.
    #[test]
    fn web_v27_rehidden_turn_is_anonymous_and_v26_unchanged() {
        let level: LevelInput = serde_json::from_str(include_str!(
            "../fixtures/r25/web_tall_farm_tc1_the_broken_fence_level.json")).unwrap();
        // (turns that began and ended hidden after showing itself, turns that named it)
        let play = |version: u8, seed: u64| -> (usize, usize) {
            let mut g = WebArena::with_trace(level.clone(), Trace::web_free(seed), 0, "csrf".into(), "enc".into(), version).unwrap();
            g.start().unwrap();
            let (mut rehidden, mut named) = (0, 0);
            for _ in 0..80 {
                if g.finished { break; }
                let actor = g.fight.as_ref().unwrap().current();
                let hidden_before = g.fight.as_ref().unwrap().units[actor].team != 0 && g.concealed_from_heroes(actor);
                let last_id = g.log_counter;
                g.advance(true).unwrap();
                if hidden_before && !g.finished && g.concealed_from_heroes(actor) {
                    let name = g.unit_display_name(actor).to_string();
                    let id = g.fight.as_ref().unwrap().units[actor].id.clone();
                    let lines: Vec<&str> = g.log.iter()
                        .filter(|e| e["id"].as_i64().unwrap() > last_id)
                        .map(|e| e["text"].as_str().unwrap()).collect();
                    if lines.iter().any(|l| l.contains("slips out of sight")) {
                        rehidden += 1;
                    }
                    if lines.iter().any(|l| text_mentions_unit_token(l, &name, &[]) || l.contains(id.as_str())) {
                        named += 1;
                    }
                }
            }
            (rehidden, named)
        };
        for seed in [45, 54, 107] {
            let (_, named) = play(26, seed);
            assert!(named > 0, "v26 seed {seed}: old wording must stay (recorded games replay byte-for-byte)");
        }
        for seed in [10, 45, 54, 107] {
            let (rehidden, named) = play(27, seed);
            assert!(seed != 10 || rehidden > 0, "v27 seed 10 must exercise a goblin that hides again on its turn");
            assert_eq!(named, 0, "v27 seed {seed}: a goblin that ended its turn hidden was named in the log");
        }
    }

    #[test]
    fn v29_turn_undead_hint_does_not_leak_hidden_shadow_range() {
        let make_label = |shadow_x: i32| {
            let level = LevelInput {
                encounter_id: "tu_leak".into(),
                preset_id: "test".into(),
                theme: "crypt".into(),
                map_name: "room".into(),
                rows: vec![
                    "HHHHHHHHHHHH".into(),
                    "H..........H".into(),
                    "H..........H".into(),
                    "HHHHHHHHHHHH".into(),
                ],
                scene: json!({}),
                level_view: json!({}),
                heroes: vec!["elion".into()],
                monsters: vec![("shadow-1".into(), "shadow".into(), "Shadow".into())],
                suggested_placements: vec![
                    Placement { id: "elion".into(), x: 1, y: 1 },
                    Placement { id: "shadow-1".into(), x: shadow_x, y: 1 },
                ],
                custom_heroes: Vec::new(),
            };
            let mut a = WebArena::new(level, 11, 0, "c".into(), "e".into()).unwrap();
            a.start().unwrap();
            {
                let f = a.fight.as_mut().unwrap();
                let elion = f.units.iter().position(|u| u.id == "elion").unwrap();
                let sh = f.units.iter().position(|u| u.id == "shadow-1").unwrap();
                f.order = vec![elion, sh];
                f.turn_idx = 0;
                f.units[elion].action = 1; f.units[elion].cd = 2;
                f.units[sh].add_status(St::Hidden);
                f.units[sh].hidden_stealth = Some(30);
            }
            a.cache_revision = None;
            let st = a.state();
            assert!(!st["units"].as_array().unwrap().iter().any(|u| u["id"] == "shadow-1"), "shadow-1 must be concealed from units");
            st["actions"]
                .as_array()
                .unwrap()
                .iter()
                .find(|act| act["label"].as_str().is_some_and(|l| l.starts_with("Turn Undead")))
                .expect("Turn Undead action present")["label"]
                .as_str()
                .unwrap()
                .to_string()
        };
        let near = make_label(4); // 15 ft (within 30 ft, hidden)
        let far = make_label(9);  // 40 ft (outside 30 ft, hidden)
        assert_eq!(near, far, "Hidden Shadow at 15 ft vs 40 ft must produce identical Turn Undead label");
        assert!(near.contains("no visible undead"), "got: {near}");
    }

    #[test]
    fn v29_entangle_zone_emits_terrain_footprint_overlay() {
        let level = LevelInput {
            encounter_id: "entangle_zone".into(),
            preset_id: "test".into(),
            theme: "forest".into(),
            map_name: "glade".into(),
            rows: vec![
                "HHHHHHHH".into(),
                "H......H".into(),
                "H......H".into(),
                "H......H".into(),
                "HHHHHHHH".into(),
            ],
            scene: json!({}),
            level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("dryad-1".into(), "dryad".into(), "Dryad".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 2 },
                Placement { id: "dryad-1".into(), x: 5, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut a = WebArena::new(level, 17, 0, "c".into(), "e".into()).unwrap();
        a.start().unwrap();
        {
            let f = a.fight.as_mut().unwrap();
            let dryad = f.units.iter().position(|u| u.id == "dryad-1").unwrap();
            let exp = f.gt() + 60;
            f.new_obj(
                SpellId::Entangle,
                ObjKind::Entangle {
                    squares: vec![(1, 1), (2, 1), (1, 2), (2, 2)],
                    dc: 14,
                    restraints: Vec::new(),
                    expires_at: exp,
                },
                dryad,
                Vec::new(),
                true,
            );
        }
        let st = a.state();
        let zones = st["zones"].as_array().expect("zones present in v29 state");
        assert_eq!(zones.len(), 1);
        assert_eq!(zones[0]["kind"], "entangle");
        assert_eq!(zones[0]["cells"].as_array().unwrap().len(), 4);
    }
}

#[cfg(test)]
mod rule30_heightened_concealment_tests {
    use super::*;
    use crate::tape::{DrawVal, Ev, Placement};

    #[test]
    fn concealed_hidden_monster_is_omitted_from_heightened_spell_pills() {
        let level = LevelInput {
            encounter_id: "r30_heightened_conceal".into(),
            preset_id: "test".into(),
            theme: "mire".into(),
            map_name: "Conceal Room".into(),
            rows: vec![
                "HHHHHHHHHH".into(),
                "H........H".into(),
                "H........H".into(),
                "H........H".into(),
                "HHHHHHHHHH".into(),
            ],
            scene: json!({"props": []}),
            level_view: json!({"id": "r30_heightened_conceal", "preset": "test"}),
            heroes: vec!["curogana".into(), "guy".into()],
            monsters: vec![
                ("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin 1".into()),
                ("goblin_warrior-2".into(), "goblin_warrior".into(), "Goblin 2".into()),
            ],
            suggested_placements: vec![
                Placement { id: "curogana".into(), x: 1, y: 2 },
                Placement { id: "guy".into(), x: 5, y: 1 },
                Placement { id: "goblin_warrior-1".into(), x: 5, y: 2 },
                Placement { id: "goblin_warrior-2".into(), x: 6, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let draws = vec![
            Ev::Draw { who: "curogana".into(), tag: "initiative".into(), sides: 20, mode: "n".into(), v: DrawVal::One(20), expr: None },
            Ev::Draw { who: "guy".into(), tag: "initiative".into(), sides: 20, mode: "a".into(), v: DrawVal::Two([10, 10]), expr: None },
            Ev::Draw { who: "goblin_warrior-1".into(), tag: "initiative".into(), sides: 20, mode: "n".into(), v: DrawVal::One(5), expr: None },
            Ev::Draw { who: "goblin_warrior-2".into(), tag: "initiative".into(), sides: 20, mode: "n".into(), v: DrawVal::One(1), expr: None },
        ];
        let mut arena = WebArena::with_versioned_replay_draws(
            level, draws, 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION,
        ).unwrap();
        let st = arena.start().unwrap();
        assert_eq!(st["turn_id"], "curogana");
        // Mark goblin_warrior-2 as Hidden + Invisible (unseen by heroes) in AI mode!
        {
            let f = arena.fight.as_mut().unwrap();
            let g2 = f.units.iter().position(|u| u.id == "goblin_warrior-2").unwrap();
            f.units[g2].add_status(St::Hidden);
            f.units[g2].add_status(St::Invisible);
            f.units[g2].hidden_stealth = Some(30);
        }
        arena.cache_revision = None;
        let st2 = arena.state();
        let heightened_options: Vec<String> = st2["actions"].as_array().unwrap().iter().filter_map(|a| {
            if a.get("spell").and_then(Value::as_str) != Some("acid_splash") {
                return None;
            }
            if a.get("x").and_then(Value::as_i64) != Some(5) || a.get("y").and_then(Value::as_i64) != Some(2) {
                return None;
            }
            let opt = a.get("option").and_then(Value::as_str)?;
            if opt.starts_with("heightened spell") { Some(opt.to_string()) } else { None }
        }).collect();
        assert!(heightened_options.iter().any(|o| o.contains("Goblin 1")), "visible Goblin 1 offered: {heightened_options:?}");
        assert!(heightened_options.iter().any(|o| o.contains("Guy")), "visible ally Guy offered: {heightened_options:?}");
        assert!(!heightened_options.iter().any(|o| o.contains("Goblin 2")), "concealed Goblin 2 must NOT leak: {heightened_options:?}");
    }
}

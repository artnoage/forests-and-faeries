use std::collections::{HashMap, HashSet, VecDeque};
use std::sync::Arc;

use serde_json::{json, Map, Value};

use crate::content::{ContentPool, PoolRef};
use crate::effects::EffKey;
use crate::engine::{Act, Fight};
use crate::map::{Grid, Pos};
use crate::present_text;
use crate::web_events::WebEv;
use crate::tape::{Ev, Placement};
use crate::trace::Trace;

use super::wire::{replace_unit_token, text_mentions_unit_token};
use super::*;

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
        check_retained_web_replay_version(version)?;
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
        check_retained_web_replay_version(replay_version)?;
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
            monster_ai: "native".to_string(),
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

    pub(super) fn current_round(&self) -> i32 {
        self.fight.as_ref().map_or(0, |f| f.round)
    }

    /// True when `text` mentions any unit currently concealed from heroes (by
    /// display name or id) in v19+ AI games. Every `push_log` call routes
    /// through this single gate so no present or future log line (auras, area
    /// saves, conditions ending, deaths from ongoing damage, reactions) can
    /// leak a concealed unit's name or id onto the wire.
    pub(super) fn mentions_concealed_unit(&self, text: &str) -> bool {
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

    pub(super) fn push_log_raw(&mut self, text: &str, tone: &str, round: i32) {
        self.log_counter += 1;
        let cap = if self.replay_version >= 40 { MAX_LOG_V29 } else { MAX_LOG };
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
    pub(super) fn anonymize_rehidden_turn(&mut self, actor: usize) {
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

    pub(super) fn push_log(&mut self, text: &str, tone: &str, round: i32) {
        if self.mentions_concealed_unit(text) {
            return;
        }
        self.push_log_raw(text, tone, round);
    }

    pub(super) fn push_effect_raw(&mut self, mut eff: Map<String, Value>) -> Value {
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
    pub(super) fn push_effect(&mut self, eff: Map<String, Value>) -> Option<Value> {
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

    pub(super) fn push_wild_shape_effect(&mut self, u: usize, pos: Pos, form: Option<(&str, i32)>) {
        let uid = &self.fight.as_ref().unwrap().units[u].id;
        let kind = if form.is_some() { "wild_shape" } else { "wild_shape_revert" };
        let mut effect = json!({"kind": kind, "source_id": uid, "unit": uid, "x": pos.0, "y": pos.1});
        if let Some((form, temp_hp)) = form {
            effect["form"] = json!(form);
            effect["temp_hp"] = json!(temp_hp);
        }
        if self.replay_version >= 40 {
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

    pub(super) fn validate_placements_json(&self, placements: &Value, monster_control: &Value) -> Result<(Vec<Placement>, String), String> {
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
                    if self.grid.is_blocked(cx, cy) || !seen_cells.insert((cx, cy)) {
                        return Err("Figures must occupy distinct native walkable cells.".to_string());
                    }
                }
            }
            parsed.push(Placement { id: uid.to_string(), x, y });
        }
        Ok((parsed, mc))
    }

    pub(super) fn validate_placements_struct(&self, placements: &[Placement], monster_control: &str) -> Result<(), String> {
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
                    if self.grid.is_blocked(cx, cy) || !seen_cells.insert((cx, cy)) {
                        return Err("Figures must occupy distinct native walkable cells.".to_string());
                    }
                }
            }
        }
        Ok(())
    }

    pub(super) fn can_start(&self) -> bool {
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

    pub(super) fn human_controlled_fight(&self, u: usize) -> bool {
        let f = self.fight.as_ref().unwrap();
        if let Some(steed) = f.units[u].steed {
            if f.units[steed.owner].incapacitated() {
                return false;
            }
        }
        f.units[u].team == 0 || self.monster_control == "manual"
    }

    pub(super) fn concealed_from_heroes(&self, u: usize) -> bool {
        if self.replay_version < 19 || self.finished || self.monster_control == "manual" { return false; }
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
    pub(super) fn invisible_unseen_by_heroes(&self, u: usize) -> bool {
        if self.replay_version < 19 || self.finished || self.monster_control == "manual" {
            return false;
        }
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[u];
        if !(unit.team != 0 && unit.conscious() && unit.invisible() && !self.concealed_from_heroes(u)) {
            return false;
        }
        if self.replay_version >= 40 {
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

    pub(super) fn acting_unit(&self, fight: &Fight) -> usize {
        self.interrupted_move.as_ref().map_or_else(|| fight.current(), |m| m.champion)
    }

    pub(super) fn resume_interrupted_move(&mut self) {
        if let Some(m) = self.interrupted_move.take() {
            self.fight.as_mut().unwrap().units[m.champion].champion_movement = 0;
            self.continue_move(m.mover, &m.requested, m.moves, m.opportunities);
            self.finish_if_needed();
        }
    }

    pub(super) fn can_act(&self) -> bool {
        if self.in_setup || self.finished {
            return false;
        }
        let Some(f) = &self.fight else { return false };
        if f.order.is_empty() {
            return false;
        }
        self.human_controlled_fight(self.acting_unit(f))
    }

    pub(super) fn phase(&self) -> &'static str {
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

    pub fn set_monster_ai(&mut self, ai: &str) -> Result<(), String> {
        if ai != "native" && ai != "tactical" && ai != "tactical_preview" {
            return Err("monster_ai must be native, tactical, or tactical_preview.".to_string());
        }
        self.monster_ai = ai.to_string();
        Ok(())
    }

    pub fn monster_ai(&self) -> &str {
        &self.monster_ai
    }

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
        if self.replay_version >= 40 {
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
    pub(super) fn parse_lands_aid_custom_action(&self, action_id: &str) -> Option<HumanCandidate> {
        let rest = action_id.strip_prefix("la:")?;
        let f = self.fight.as_ref()?;
        if f.rule_version() < 37 {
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

    /// The choices a casting leaves to the player, without creatures the heroes cannot know about.
    pub(super) fn web_allocation(&self, actor: usize, cast: &crate::spells::Cast) -> Option<crate::allocation::Allocation> {
        if self.replay_version < 40 {
            return None;
        }
        let mut limits = self.fight.as_ref()?.cast_allocation(actor, cast)?;
        limits.pool.retain(|&t| !self.concealed_from_heroes(t));
        if !limits.repeat {
            limits.max = limits.max.min(limits.pool.len());
        }
        (!limits.pool.is_empty()).then_some(limits)
    }

    /// `al:<base action id>:<pick>,<pick>,...`: an allocated casting (`allocation.rs`) with the
    /// player's own targets. A pick is an index into the action's `allocation.targets`.
    pub(super) fn parse_allocated_action(&self, action_id: &str) -> Option<HumanCandidate> {
        let (base_id, picks) = action_id.strip_prefix("al:")?.split_once(':')?;
        let base = self.candidates.get(base_id)?;
        let Act::Spell(cast) = &base.act else { return None };
        let f = self.fight.as_ref()?;
        let limits = self.web_allocation(self.acting_unit(f), cast)?;
        let picks: Vec<usize> = picks.split(',').map(|p| p.parse().ok()).collect::<Option<_>>()?;
        let cast = f.allocate(cast, &limits, &picks)?;
        Some(HumanCandidate { act: Act::Spell(Box::new(cast)), ..base.clone() })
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
        } else if let Some(c) = self.parse_allocated_action(action_id) {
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
        if self.replay_version >= 40 {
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
            if self.replay_version >= 40 {
                let actor = self.acting_unit(f);
                if let Some(msg) = f.command_blocks_end_turn(actor) {
                    return Err(msg.to_string());
                }
                if f.units[actor].incapacitated() && f.lure_step(actor).is_some() {
                    return Err("Lured by Luring Song: you must move toward the harpy before ending your turn.".to_string());
                }
            }
        }
        if self.replay_version >= 40 {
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
        if self.replay_version >= 40 {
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
        if self.replay_version >= 40 {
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
        let mut out = json!({
            "replay_version": self.replay_version,
            "seed": self.initial_seed,
            "placements": placements,
            "monster_control": self.monster_control,
            "inputs": self.recorded_inputs,
            "reactions": self.recorded_reactions,
        });
        if self.monster_ai != "native" {
            out["monster_ai"] = json!(self.monster_ai);
        }
        out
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
        let mai = replay.get("monster_ai").and_then(Value::as_str).unwrap_or("native");
        let mut arena = Self::with_trace(level, Trace::web_free(seed), 0, csrf_token, encounter_token, rv)?;
        arena.initial_seed = Some(seed);
        arena.set_monster_ai(mai)?;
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

    pub(super) fn autoplay_choice_for_pending(&self, pd: &crate::reactions::PendingDecision) -> String {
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
                let pick = if dex_b > str_b { "dexterity" } else { "strength" };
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

    fn choose_ai_move(&mut self, actor: usize, actions_taken: usize) -> Option<Act> {
        let profile = match self.monster_ai.as_str() {
            "tactical" => Some(crate::tactical_ai::TacticalProfile::Standard),
            "tactical_preview" => Some(crate::tactical_ai::TacticalProfile::TacticalPreview),
            _ => None,
        };
        let f = self.fight.as_mut().unwrap();
        let Some(profile) = profile else {
            return f.move_for(actor);
        };
        if f.units[actor].team != 1 {
            return f.move_for(actor);
        }
        let d = f.external_decision(actor, false, actions_taken as u32);
        if d.forced.is_some() {
            let act = d.legal[d.native_choice.unwrap()].clone();
            return match act {
                Act::EndTurn => None,
                other => Some(other),
            };
        }
        let dests = crate::batch::destinations(f, actor, d.team, &d.legal);
        let mut rows = Vec::with_capacity(dests.len() + d.legal.len());
        for path in dests {
            rows.push(Act::Move(path));
        }
        for act in &d.legal {
            if !matches!(act, Act::Move(_)) {
                rows.push(act.clone());
            }
        }
        if rows.is_empty() {
            return None;
        }
        const POLICY_SEED: u64 = 0x5441_4354_4943_414Cu64;
        let seed = POLICY_SEED
            ^ ((f.round as u64) << 32)
            ^ ((actor as u64) << 16)
            ^ (actions_taken as u64);
        let chosen = crate::tactical_ai::choose(f, actor, &rows, profile, seed);
        match rows.swap_remove(chosen) {
            Act::EndTurn => None,
            Act::Move(path) => {
                // The same memory as in `BatchEnv`: without it the AI forgot where it had been.
                let cells: Vec<usize> = path.iter().map(|p| f.grid.index(p.0, p.1)).collect();
                let mem = &mut f.units[actor].mem;
                for c in cells {
                    mem.visited.set(c);
                }
                mem.recent.extend(path.last());
                if mem.recent.len() > 4 {
                    mem.recent.remove(0);
                }
                Some(Act::Move(path))
            }
            other => Some(other),
        }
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
        if self.replay_version >= 40 {
            let round = self.current_round();
            if self.hidden_turn_log.map_or(true, |(a, r, _)| a != actor || r != round) {
                self.hidden_turn_log = self.concealed_from_heroes(actor).then_some((actor, round, self.log_counter));
            }
        }
        if self.replay_version >= 40 {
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
            let chosen = self.choose_ai_move(actor, actions_taken);
            let Some(act) = chosen else {
                if self.replay_version >= 40 && actions_taken == 1 {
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

    pub(super) fn unit_display_name(&self, u: usize) -> &str {
        self.fight_to_roster.get(u).map_or_else(
            || self.fight.as_ref().unwrap().units[u].display_name.as_str(),
            |&r| self.roster[r].name.as_str(),
        )
    }

    pub(super) fn unit_content<'a>(&'a self, u: usize) -> &'a str {
        self.fight_to_roster.get(u).map_or_else(
            || self.fight.as_ref().unwrap().units[u].t.id.as_ref(),
            |&r| self.roster[r].content.as_str(),
        )
    }

    pub(super) fn format_ready_prepared(&self, actor: usize, prepared_key: &str) -> String {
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

    pub(super) fn spell_display_name(&self, key: &str) -> String {
        if self.replay_version < 40 && key == "ray_of_sickness" {
            return present_text::title_words(key);
        }
        present_text::spell_display_name(key)
    }

    pub(super) fn take_raw_draws(&mut self) -> Vec<Value> {
        let Some(f) = &mut self.fight else { return Vec::new() };
        let draws: Vec<Value> = f.trace.take_captured().iter().filter_map(ev_to_draw_json).collect();
        self.recorded_draws.extend(draws.iter().cloned());
        draws
    }

    pub(super) fn drain_record_draws(&mut self) -> Vec<Value> {
        let fresh = self.take_raw_draws();
        let mut out = std::mem::take(&mut self.pending_draws);
        out.extend(fresh);
        out
    }

    pub(super) fn finish_if_needed(&mut self) -> bool {
        let was_finished = self.finished;
        let mut done = self.fight.as_mut().unwrap().finish_if_needed();
        let mut round_cap = false;
        if !done && self.replay_version >= 19 {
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

    pub(super) fn open_turn_loop(&mut self) {
        while !self.finish_if_needed() {
            let (actor, mut acted_ready) = self.fight.as_mut().unwrap().open_turn_step();
            // Rule 37: a player's Stunned creature walks; rule 38: every one does
            // (`open_turn_step` already reports it ready).
            let moves_only = if self.fight.as_ref().unwrap().rule_version >= 38 {
                acted_ready && self.fight.as_ref().unwrap().can_move_incapacitated(actor)
            } else {
                !acted_ready && self.human_controlled_fight(actor)
                    && self.fight.as_ref().unwrap().can_move_incapacitated(actor)
            };
            acted_ready |= moves_only;
            self.drop_stale_decision();
            let evs = self.fight.as_mut().unwrap().take_web_events();
            let round = self.current_round();
            let who = self.unit_display_name(actor).to_string();
            let hide_turn = self.replay_version >= 19 && self.concealed_from_heroes(actor);
            if acted_ready && self.replay_version >= 19 && !hide_turn {
                let note = if moves_only { " Incapacitated: movement only." } else { "" };
                self.push_log(&format!("{who} — turn begins.{note}"), "turn", round);
            }
            self.process_non_action_events(evs);
            if acted_ready {
                if self.replay_version < 19 && !hide_turn {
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

    /// A window opened between actions (Hellish Rebuke on start-of-turn damage) is void once its
    /// owner can't answer it any more, for example because more damage knocked them out.
    fn drop_stale_decision(&mut self) {
        let f = self.fight.as_mut().unwrap();
        if f.rule_version >= 37
            && f.pending_decision.as_ref().is_some_and(|d| !f.decision_budget_valid(d.actor, d.class))
        {
            f.pending_decision = None;
        }
    }

    pub(super) fn battle_end_and_next_turn(&mut self) {
        self.fight.as_mut().unwrap().end_and_next_turn();
        self.drop_stale_decision();
        let evs = self.fight.as_mut().unwrap().take_web_events();
        self.process_non_action_events(evs);
    }

    pub(super) fn end_turn_flow(&mut self) {
        self.battle_end_and_next_turn();
        self.open_turn_loop();
    }

    pub(super) fn execute_candidate_with_checkpoint(
        &mut self,
        src: usize,
        cand: &HumanCandidate,
        from_human_perform: bool,
        was_interrupt: bool,
    ) {
        if self.replay_version >= 40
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

    pub(super) fn execute_candidate_inner(&mut self, src: usize, cand: &HumanCandidate) {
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
                let on_targets = if self.replay_version >= 40 {
                    let mode = c.dt.map(|d| format!(" ({})", d.name())).unwrap_or_default();
                    if let Some(p) = c.point {
                        format!("{mode} at [{}, {}]", p.0, p.1)
                    } else if c.targets.len() == 1 && c.targets[0] == src {
                        format!("{mode} on itself")
                    } else if !c.targets.is_empty() {
                        let names: Vec<&str> = c.targets.iter().map(|&t| {
                            if self.concealed_from_heroes(t) { "something unseen" } else { self.unit_display_name(t) }
                        }).collect();
                        format!("{mode} on {}", names.join(", "))
                    } else { mode }
                } else {
                    String::new()
                };
                let line = format!("{who} casts {name}{suffix}{on_targets}.");
                if was_hidden { deferred_spell_log = Some(line); } else { self.push_log(&line, "spell", round); }
            }
            Act::TurnUndead if !was_hidden => self.push_log(&format!("{who} uses Turn Undead."), "spell", round),
            Act::DivineSpark { .. } if !was_hidden => self.push_log(&format!("{who} uses Divine Spark."), "spell", round),
            Act::PreserveLife(_) if !was_hidden => self.push_log(&format!("{who} uses Preserve Life."), "spell", round),
            Act::SacredWeaponAttack { choice, .. } | Act::SacredBlindAttack { choice, .. } if !was_hidden && choice.activate => {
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
                let form = if self.replay_version >= 40 { present_text::title_words(&form) } else { form };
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
                if self.replay_version >= 40 && self.fight.as_ref().is_some_and(|f| f.web_human_reactions) {
                    self.fight.as_mut().unwrap().execute_action_inner(src, &cand.act);
                } else {
                    self.fight.as_mut().unwrap().execute_action(src, &cand.act);
                }
            }
            if self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
                if self.replay_version >= 40 {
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
            let ready_split = if self.replay_version >= 40 {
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

        if self.replay_version >= 40 && self.fight.as_ref().is_some_and(|f| f.pending_decision.is_some()) {
            return;
        }
        self.finish_if_needed();
    }

    pub(super) fn execute_move_with_oas(&mut self, mover: usize, path: &[Pos]) {
        self.fight.as_mut().unwrap().decisions += 1;
        let f = self.fight.as_ref().unwrap();
        let hidden_contact = |path: &[Pos]| path.iter().skip(1).position(|&p|
            f.token_at(p).is_some_and(|i| self.concealed_from_heroes(i)));
        let mut contact = if self.replay_version >= 19 && f.units[mover].team == 0 {
            hidden_contact(path)
        } else { None };
        // The menu offers destinations using what the party can see. Honor a reachable
        // destination via an open route even if the preview's tie-break hit a hidden enemy.
        let alternative = if self.replay_version >= 19 && contact.is_some() {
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

    pub(super) fn continue_move(&mut self, mover: usize, path: &[Pos], moves: Vec<Pos>, oas: Vec<(usize, usize)>) {
        if self.replay_version >= 40 {
            self.continue_move_v36(mover, path, moves, oas);
            return;
        }
        self.continue_move_legacy(mover, path, moves, oas);
    }

    /// Web Replay v36: interleave Opportunity Attacks (before leaving `moves[step - 1]`)
    /// and Readied movement/visibility triggers (immediately upon stepping into `moves[step]`),
    /// pausing cleanly via checkpoint-replay and resuming the legal remainder of the path.
    pub(super) fn continue_move_v36(&mut self, mover: usize, path: &[Pos], mut moves: Vec<Pos>, oas: Vec<(usize, usize)>) {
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
                    let oa_is_radiant = rep.starts_with("oa_atk_radiant:");
                    let oa_act_opt: Option<Act> = if let Some(rest) = rep.strip_prefix("oa_atk_radiant:").or_else(|| rep.strip_prefix("oa_atk:")) {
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
                                Act::Attack { atk, target, .. } => f.execute_oa_attack_ex(reactor, atk, target, oa_is_radiant),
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
                let mut stop = {
                    let f = self.fight.as_ref().unwrap();
                    !f.units[mover].conscious()
                        || (f.units[mover].prone() && (!was_prone || !f.creature_space_rules))
                        || (was_turned && !f.is_turned(mover))
                        || f.units[mover].is_grappled()
                };
                if !stop {
                    let f = self.fight.as_ref().unwrap();
                    if f.reclamp_move_tail(mover, &mut moves, cursor) {
                        stop = true;
                    }
                }
                if stop {
                    self.fight.as_mut().unwrap().settle_stopped_mover(mover, &moves[..index.min(moves.len())]);
                }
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
                let mut ready_stopped = {
                    let f = self.fight.as_ref().unwrap();
                    !f.units[mover].conscious()
                        || f.units[mover].pos != pos_at_step
                        || f.units[mover].movement <= 0
                        || (f.units[mover].prone() && (!was_prone || !f.creature_space_rules))
                        || (was_turned && !f.is_turned(mover))
                        || f.units[mover].is_grappled()
                };
                if !ready_stopped {
                    let f = self.fight.as_ref().unwrap();
                    if f.reclamp_move_tail(mover, &mut moves, cursor) {
                        ready_stopped = true;
                    }
                }
                if ready_stopped {
                    {
                        let f = self.fight.as_mut().unwrap();
                        f.settle_stopped_mover(mover, &moves[..=step_idx]);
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

    pub(super) fn continue_move_legacy(&mut self, mover: usize, path: &[Pos], mut moves: Vec<Pos>, oas: Vec<(usize, usize)>) {
        let mut cursor = 0;
        let mut oas = oas.into_iter();
        while let Some((reactor, index)) = oas.next() {
            if self.replay_version >= 19 && index - 1 > cursor {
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
                (f.units[mover].prone(), f.rule_version >= 37 && f.is_turned(mover))
            };
            if self.replay_version >= 40 {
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
                    let oa_is_radiant = rep.starts_with("oa_atk_radiant:");
                    let oa_act_opt: Option<Act> = if let Some(rest) = rep.strip_prefix("oa_atk_radiant:").or_else(|| rep.strip_prefix("oa_atk:")) {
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
                                Act::Attack { atk, target, .. } => f.execute_oa_attack_ex(reactor, atk, target, oa_is_radiant),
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
                    if self.replay_version >= 19 && !self.concealed_from_heroes(mover) && !self.concealed_from_heroes(reactor) {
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
                    || (self.replay_version >= 40 && f.units[mover].is_grappled())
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
                self.fight.as_mut().unwrap().settle_stopped_mover(mover, &moves[..index]);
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
        if self.replay_version >= 40 && self.fight.as_ref().is_some_and(|f| f.pending_decision.is_none()) && moves.len() >= 2 {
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

}

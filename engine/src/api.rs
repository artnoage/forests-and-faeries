//! Single-threaded library controller boundary (`FightSession`, Phase 5 Option 1).
//!
//! Gives headless harnesses, `WebArena` wrappers, and future single-threaded
//! embedders (e.g. `gdext`) one zero-`rayon`, zero-`pyo3` entry point with:
//! - revision-bound action IDs (`r{rev}-{i}`), rejecting stale/foreign IDs
//!   with zero state or RNG mutation;
//! - explicit `decision_actor`, `initiative_owner`, and `decision_kind` queries
//!   including pending reaction interrupts (`window_id`, choices);
//! - strictly visibility-redacted [`ObserverView`] output (hidden units omitted);
//! - deterministic [`FightSession::save_bytes`] / [`FightSession::load_bytes`]
//!   round-tripping via `WebArena::export_session_replay`.

use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::present::{LevelInput, WebArena};

/// High-level state of a [`FightSession`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub enum DecisionKind {
    Setup,
    TurnAction,
    AiTurn,
    ReactionPrompt,
    Finished,
}

/// Summary of one legal human action at the current decision revision.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct LegalAction {
    pub id: String,
    pub kind: String,
    pub label: String,
    pub target_id: Option<String>,
}

/// One selectable choice inside a pending reaction prompt.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReactionChoiceView {
    pub id: String,
    pub label: String,
}

/// Redacted view of an open reaction interrupt window.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReactionPromptView {
    pub window_id: u64,
    pub window_kind: String,
    pub reactor_id: String,
    pub choices: Vec<ReactionChoiceView>,
}

/// Visibility-redacted snapshot returned to callers after every state query or mutation.
#[derive(Clone, Debug)]
pub struct ObserverView {
    pub revision: u64,
    pub round: i32,
    pub phase: String,
    pub can_act: bool,
    pub decision_kind: DecisionKind,
    pub decision_actor: Option<String>,
    pub initiative_owner: Option<String>,
    pub winner: Option<String>,
    pub finished: bool,
    pub wire: Value,
}

/// Single-threaded, revision-safe combat session wrapper over [`WebArena`].
pub struct FightSession {
    arena: WebArena,
}

impl FightSession {
    /// Create a fresh combat session at `CURRENT_WEB_REPLAY_VERSION` / `CURRENT_RULE_VERSION`.
    pub fn new(level: LevelInput, seed: u64) -> Result<Self, String> {
        let arena = WebArena::new(level, seed, 0, String::new(), "session".to_string())?;
        Ok(Self { arena })
    }

    /// Configure placements and monster control (`"ai"` or `"manual"`) during setup.
    pub fn configure(&mut self, placements: &Value, monster_control: &Value) -> Result<ObserverView, String> {
        let state = self.arena.configure(placements, monster_control)?;
        Ok(self.build_view(state))
    }

    /// Start combat (rolls initiative and advances to the first human/reaction decision or finish).
    pub fn start(&mut self) -> Result<ObserverView, String> {
        let state = self.arena.start()?;
        Ok(self.build_view(state))
    }

    /// Monotonic decision revision counter.
    pub fn revision(&mut self) -> u64 {
        let st = self.arena.state();
        st.get("revision").and_then(Value::as_u64).unwrap_or(0)
    }

    /// The unit currently asked to decide (active turn unit or reacting unit on a prompt).
    pub fn decision_actor(&mut self) -> Option<String> {
        let v = self.view();
        v.decision_actor
    }

    /// The unit whose initiative turn is currently executing (even while a reaction prompt is open).
    pub fn initiative_owner(&mut self) -> Option<String> {
        let v = self.view();
        v.initiative_owner
    }

    /// Current high-level decision phase.
    pub fn decision_kind(&mut self) -> DecisionKind {
        self.view().decision_kind
    }

    /// Revision-bound legal actions for the deciding actor (empty while a reaction prompt is open).
    pub fn legal_actions(&mut self) -> Vec<LegalAction> {
        let st = self.arena.state();
        let wire = self.arena.wire(st);
        let mut out = Vec::new();
        let defs = wire.get("action_defs").and_then(Value::as_object);
        if let Some(arr) = wire.get("actions").and_then(Value::as_array) {
            for item in arr {
                let Some(id) = item.get("id").and_then(Value::as_str) else { continue };
                let def_id = item.get("def").and_then(Value::as_str);
                let def = def_id.and_then(|d| defs.and_then(|m| m.get(d)));
                let kind = item.get("kind").and_then(Value::as_str)
                    .or_else(|| def.and_then(|d| d.get("kind").and_then(Value::as_str)))
                    .unwrap_or("")
                    .to_string();
                let label = item.get("label").and_then(Value::as_str)
                    .or_else(|| def.and_then(|d| d.get("label").and_then(Value::as_str)))
                    .unwrap_or(id)
                    .to_string();
                let target_id = item.get("target_id").and_then(Value::as_str).map(str::to_string);
                out.push(LegalAction { id: id.to_string(), kind, label, target_id });
            }
        }
        out
    }

    /// Active reaction prompt, if `decision_kind() == DecisionKind::ReactionPrompt`.
    pub fn pending_reaction(&mut self) -> Option<ReactionPromptView> {
        let st = self.arena.state();
        let wire = self.arena.wire(st);
        let pd = wire.get("pending_reaction")?;
        if pd.is_null() {
            return None;
        }
        let window_id = pd.get("window_id")?.as_u64()?;
        let window_kind = pd.get("window_kind").and_then(Value::as_str).unwrap_or("").to_string();
        let reactor_id = pd.get("actor_id").and_then(Value::as_str).unwrap_or("").to_string();
        let choices = pd.get("options").and_then(Value::as_array).map(|arr| {
            arr.iter().filter_map(|o| {
                Some(ReactionChoiceView {
                    id: o.get("id")?.as_str()?.to_string(),
                    label: o.get("label").and_then(Value::as_str).unwrap_or("").to_string(),
                })
            }).collect()
        }).unwrap_or_default();
        Some(ReactionPromptView { window_id, window_kind, reactor_id, choices })
    }

    /// Apply a revision-bound action ID. Rejects stale/foreign IDs without mutating state or RNG.
    pub fn apply(&mut self, action_id: &str) -> Result<ObserverView, String> {
        let state = self.arena.perform(action_id)?;
        Ok(self.build_view(state))
    }

    /// Answer an open reaction prompt by `(window_id, choice_id)`.
    pub fn respond_reaction(&mut self, window_id: u64, choice_id: &str) -> Result<ObserverView, String> {
        let state = self.arena.react(window_id, choice_id)?;
        Ok(self.build_view(state))
    }

    /// Configure a hero's reaction policy (`"ask"`, `"always"`, `"never"`).
    pub fn set_reaction_pref(&mut self, unit_id: &str, pref: &str) -> Result<ObserverView, String> {
        let state = self.arena.set_reaction_pref(unit_id, pref)?;
        Ok(self.build_view(state))
    }

    /// End the current human-controlled turn.
    pub fn end_turn(&mut self) -> Result<ObserverView, String> {
        let state = self.arena.end_turn()?;
        Ok(self.build_view(state))
    }

    /// Advance one AI step (or autoplay step when `autoplay == true`).
    pub fn advance(&mut self, autoplay: bool) -> Result<ObserverView, String> {
        let state = self.arena.advance(autoplay)?;
        Ok(self.build_view(state))
    }

    /// Return the current strictly visibility-redacted [`ObserverView`].
    pub fn view(&mut self) -> ObserverView {
        let state = self.arena.state();
        self.build_view(state)
    }

    /// Recorded dice draws consumed so far (for determinism & rejection assertions).
    pub fn recorded_draws(&mut self) -> Vec<Value> {
        self.arena.recorded_draws()
    }

    /// Serialize the session deterministically to UTF-8 JSON bytes.
    pub fn save_bytes(&self) -> Result<Vec<u8>, String> {
        serde_json::to_vec(&self.arena.export_session_replay())
            .map_err(|e| format!("Failed to serialize session replay: {e}"))
    }

    /// Restore a session from bytes produced by [`FightSession::save_bytes`].
    pub fn load_bytes(level: LevelInput, bytes: &[u8]) -> Result<Self, String> {
        let replay: Value = serde_json::from_slice(bytes)
            .map_err(|e| format!("Invalid session snapshot JSON: {e}"))?;
        let arena = WebArena::from_session_replay(level, &replay, String::new(), "session".to_string())?;
        Ok(Self { arena })
    }

    fn build_view(&self, state: Value) -> ObserverView {
        let wire = self.arena.wire(state);
        let revision = wire.get("revision").and_then(Value::as_u64).unwrap_or(0);
        let round = wire.get("round").and_then(Value::as_i64).unwrap_or(0) as i32;
        let phase = wire.get("phase").and_then(Value::as_str).unwrap_or("setup").to_string();
        let can_act = wire.get("can_act").and_then(Value::as_bool).unwrap_or(false);
        let finished = wire.get("finished").and_then(Value::as_bool).unwrap_or(false) || phase == "finished";
        let winner = wire.get("winner").and_then(Value::as_str).map(str::to_string);
        let pending_actor = wire.get("pending_reaction")
            .filter(|v| !v.is_null())
            .and_then(|v| v.get("actor_id"))
            .and_then(Value::as_str)
            .map(str::to_string);
        let initiative_owner = wire.get("active_unit_id")
            .and_then(Value::as_str)
            .filter(|s| !s.is_empty())
            .map(str::to_string);
        let decision_kind = if finished {
            DecisionKind::Finished
        } else if pending_actor.is_some() {
            DecisionKind::ReactionPrompt
        } else if phase == "setup" {
            DecisionKind::Setup
        } else if can_act {
            DecisionKind::TurnAction
        } else {
            DecisionKind::AiTurn
        };
        let decision_actor = pending_actor.or_else(|| initiative_owner.clone());
        ObserverView {
            revision,
            round,
            phase,
            can_act,
            decision_kind,
            decision_actor,
            initiative_owner,
            winner,
            finished,
            wire,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::tape::Placement;
    use serde_json::json;

    fn ranger_level() -> LevelInput {
        LevelInput {
            encounter_id: "api_smoke".into(),
            preset_id: "api_smoke".into(),
            theme: "crypt".into(),
            map_name: "api_smoke".into(),
            rows: vec![
                "HHHHHHHHHH".into(),
                "H........H".into(),
                "H........H".into(),
                "H........H".into(),
                "H........H".into(),
                "H........H".into(),
                "HHHHHHHHHH".into(),
            ],
            scene: json!({}),
            level_view: json!({}),
            heroes: vec!["rowan".into()],
            monsters: vec![
                ("skeleton-1".into(), "skeleton".into(), "Skeleton 1".into()),
                ("skeleton-2".into(), "skeleton".into(), "Skeleton 2".into()),
            ],
            suggested_placements: vec![
                Placement { id: "rowan".into(), x: 1, y: 3 },
                Placement { id: "skeleton-1".into(), x: 6, y: 2 },
                Placement { id: "skeleton-2".into(), x: 6, y: 4 },
            ],
            custom_heroes: vec![],
        }
    }

    #[test]
    fn api_fight_session_lifecycle_stale_reject_and_save_reload() {
        let lvl = ranger_level();
        let mut s = FightSession::new(lvl.clone(), 42).expect("new session");
        assert_eq!(s.decision_kind(), DecisionKind::Setup);

        let v0 = s.start().expect("start combat");
        assert_ne!(v0.decision_kind, DecisionKind::Setup);

        // Advance until either a hero turn or finish, exercising autoplay + human action
        let mut steps = 0;
        let mut tested_stale = false;
        let mut saved_bytes: Option<Vec<u8>> = None;
        while !s.view().finished && steps < 40 {
            steps += 1;
            match s.decision_kind() {
                DecisionKind::ReactionPrompt => {
                    let pr = s.pending_reaction().expect("open prompt");
                    let choice = pr.choices.first().expect("at least one choice").id.clone();
                    // Wrong window_id must fail without mutating revision or draws
                    let rev_before = s.revision();
                    let draws_before = s.recorded_draws();
                    assert!(s.respond_reaction(pr.window_id + 999, &choice).is_err());
                    assert_eq!(s.revision(), rev_before);
                    assert_eq!(s.recorded_draws(), draws_before);
                    s.respond_reaction(pr.window_id, &choice).expect("valid react");
                }
                DecisionKind::TurnAction => {
                    let actions = s.legal_actions();
                    if !actions.is_empty() {
                        if !tested_stale {
                            let rev_before = s.revision();
                            let draws_before = s.recorded_draws();
                            assert!(s.apply("r999999-0").is_err(), "stale/foreign id must fail");
                            assert_eq!(s.revision(), rev_before);
                            assert_eq!(s.recorded_draws(), draws_before);
                            tested_stale = true;
                        }
                        if saved_bytes.is_none() {
                            saved_bytes = Some(s.save_bytes().expect("save_bytes"));
                        }
                        let first_id = actions[0].id.clone();
                        s.apply(&first_id).expect("apply legal action");
                    } else {
                        s.end_turn().expect("end_turn");
                    }
                }
                DecisionKind::AiTurn => {
                    s.advance(false).expect("advance AI turn");
                }
                DecisionKind::Finished => break,
                DecisionKind::Setup => unreachable!(),
            }
        }
        assert!(tested_stale, "expected at least one human decision to verify stale-ID rejection");

        // Verify save_bytes -> load_bytes round-trip produces identical wire state and next actions
        let bytes = saved_bytes.expect("captured mid-fight snapshot");
        let mut restored = FightSession::load_bytes(lvl.clone(), &bytes).expect("load_bytes");
        let mut replay_check = FightSession::load_bytes(lvl, &bytes).expect("second load_bytes");
        assert_eq!(restored.view().wire, replay_check.view().wire);
        assert_eq!(restored.legal_actions(), replay_check.legal_actions());

        // Drive both restored copies to completion with autoplay and assert identical terminal state
        let mut guard = 0;
        while !restored.view().finished && guard < 200 {
            guard += 1;
            restored.advance(true).expect("restored advance");
            replay_check.advance(true).expect("replay_check advance");
        }
        let rv1 = restored.view();
        let rv2 = replay_check.view();
        assert!(rv1.finished);
        assert_eq!(rv1.winner, rv2.winner);
        assert_eq!(rv1.round, rv2.round);
        assert_eq!(rv1.wire, rv2.wire);
    }
}

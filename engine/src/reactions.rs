//! Rule 33: Player Reactions, Zero-Cost Defender Choices, Ready Action, and
//! Rule 34 Paladin Post-Hit Continuation Contract (SRD 5.2.1; `docs/REACTIONS.md`).

use serde::{Deserialize, Serialize};
use crate::map::Pos;
use crate::content::SpellId;

/// Per-hero reaction preference (Web v36 default for human heroes: `Ask`).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ReactionPref {
    Always,
    Ask,
    Never,
}

impl ReactionPref {
    pub fn as_str(self) -> &'static str {
        match self {
            ReactionPref::Always => "always",
            ReactionPref::Ask => "ask",
            ReactionPref::Never => "never",
        }
    }

    pub fn parse(s: &str) -> Option<Self> {
        match s {
            "always" => Some(ReactionPref::Always),
            "ask" => Some(ReactionPref::Ask),
            "never" => Some(ReactionPref::Never),
            _ => None,
        }
    }
}

/// Three distinct handoff budget classes sharing one `PendingDecision` transport.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub enum DecisionClass {
    /// Gated on `reaction > 0`, conscious/not Incapacitated, and `ReactionPref`.
    #[serde(rename = "genuine_reaction")]
    GenuineReaction,
    /// Zero-cost defender choice (Grapple/Shove STR/DEX/voluntary fail):
    /// NO resource cost, does NOT require `reaction > 0`, NEVER suppressed by `Never`.
    #[serde(rename = "zero_cost_defender_choice")]
    ZeroCostDefender,
    /// Post-hit Bonus Action (Rule 34 Paladin Smites): gated on `bonus > 0` + slot/free use.
    #[serde(rename = "post_hit_bonus_action")]
    PostHitBonusAction,
    /// Post-hit class feature (Rule 35 Monk Stunning Strike / Open Hand Technique):
    /// no BA/Reaction cost, never suppressed by `ReactionPref::Never`, gated on Focus/Flurry/turn.
    #[serde(rename = "post_hit_feature")]
    PostHitFeature,
}

/// SRD 5.2.1 p. 190 Unarmed Strike options usable on Attack action or Opportunity Attack.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum UnarmedOption {
    Grapple,
    ShoveProne,
    ShovePush,
}

impl UnarmedOption {
    pub fn key(self) -> &'static str {
        match self {
            UnarmedOption::Grapple => "grapple",
            UnarmedOption::ShoveProne => "shove_prone",
            UnarmedOption::ShovePush => "shove_push",
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            UnarmedOption::Grapple => "Grapple",
            UnarmedOption::ShoveProne => "Shove (Knock Prone)",
            UnarmedOption::ShovePush => "Shove (Push 5 ft)",
        }
    }
}

/// SRD 5.2.1 p. 117 — 5-word Command directives (matching Joseph master `8296f66a`).
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CommandWord {
    Approach,
    Drop,
    Flee,
    Grovel,
    Halt,
}

impl CommandWord {
    pub const ALL: [CommandWord; 5] = [
        CommandWord::Approach,
        CommandWord::Drop,
        CommandWord::Flee,
        CommandWord::Grovel,
        CommandWord::Halt,
    ];

    pub fn key(self) -> &'static str {
        match self {
            CommandWord::Approach => "approach",
            CommandWord::Drop => "drop",
            CommandWord::Flee => "flee",
            CommandWord::Grovel => "grovel",
            CommandWord::Halt => "halt",
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            CommandWord::Approach => "Approach",
            CommandWord::Drop => "Drop",
            CommandWord::Flee => "Flee",
            CommandWord::Grovel => "Grovel",
            CommandWord::Halt => "Halt",
        }
    }

    pub fn parse(s: &str) -> Option<Self> {
        match s {
            "approach" => Some(CommandWord::Approach),
            "drop" => Some(CommandWord::Drop),
            "flee" => Some(CommandWord::Flee),
            "grovel" => Some(CommandWord::Grovel),
            "halt" => Some(CommandWord::Halt),
            _ => None,
        }
    }
}

/// Structured Ready trigger conditions matching Natural20 `ready_action.py`.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(tag = "event", rename_all = "snake_case")]
pub enum ReadyTriggerKind {
    /// Hostile creature moves from outside `range_ft` to within `range_ft`.
    MovementWithinRange { range_ft: i32 },
    /// Hidden/unseen enemy becomes visible to the readier.
    BecomesVisible,
    /// An ally makes an attack.
    AllyAttacks,
    /// A creature (ally or enemy) drops to 0 HP.
    GoesDown { allies_only: bool },
}

impl ReadyTriggerKind {
    pub fn key(self) -> String {
        match self {
            ReadyTriggerKind::MovementWithinRange { range_ft } => format!("move_within_{range_ft}"),
            ReadyTriggerKind::BecomesVisible => "becomes_visible".to_string(),
            ReadyTriggerKind::AllyAttacks => "ally_attacks".to_string(),
            ReadyTriggerKind::GoesDown { allies_only: true } => "ally_goes_down".to_string(),
            ReadyTriggerKind::GoesDown { allies_only: false } => "enemy_goes_down".to_string(),
        }
    }

    pub fn label(self) -> String {
        match self {
            ReadyTriggerKind::MovementWithinRange { range_ft } => format!("Enemy enters {range_ft} ft (in sight)"),
            ReadyTriggerKind::BecomesVisible => "Enemy becomes visible".to_string(),
            ReadyTriggerKind::AllyAttacks => "Ally attacks".to_string(),
            ReadyTriggerKind::GoesDown { allies_only: true } => "Ally drops to 0 HP".to_string(),
            ReadyTriggerKind::GoesDown { allies_only: false } => "Enemy drops to 0 HP".to_string(),
        }
    }
}

/// Structured Readied prepared actions (SRD 5.2.1 pp. 186-187).
#[derive(Clone, Debug, PartialEq, Eq, Hash)]
pub enum ReadyPrepared {
    Attack { atk: usize, target: Option<usize> },
    Spell { spell: SpellId, level: i32, target: Option<usize> },
    Move { destination: Pos },
}

impl ReadyPrepared {
    pub fn key(&self) -> String {
        match self {
            ReadyPrepared::Attack { atk, target } => match target {
                Some(t) => format!("atk:{atk}:{t}"),
                None => format!("atk:{atk}"),
            },
            ReadyPrepared::Spell { spell, level, target } => match target {
                Some(t) => format!("spell:{}:{level}:{t}", spell.key()),
                None => format!("spell:{}:{level}", spell.key()),
            },
            ReadyPrepared::Move { destination } => format!("move:{},{}", destination.0, destination.1),
        }
    }
}

/// Active readied state stored on a unit until fired, broken, or start of next turn.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ReadyState {
    pub trigger: ReadyTriggerKind,
    pub prepared: ReadyPrepared,
    pub held_spell_conc: bool,
    pub declared_round: i32,
}

/// Codex Rule 34 Paladin continuation contract (`PLAN-step6-paladin.md`).
/// Carried across post-hit reaction settlement (Shield / Cutting Words / Redirect Attack)
/// into optional `PostHitSmiteOffer` before unified typed-damage commit & Uncanny Dodge.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct AttackContinuation {
    pub original_turn_idx: usize,
    pub attacker: usize,
    pub final_target: usize,
    pub weapon_idx: usize,
    pub attack_roll: i32,
    pub is_crit: bool,
    pub rolled_weapon_damage: i32,
    pub defender_reactions_done: bool,
}

/// One legal choice inside an open `PendingDecision` prompt.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct ReactionOption {
    pub id: String,
    pub label: String,
    pub detail: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub blocks_attack: Option<bool>,
    pub kind: String,
}

impl ReactionOption {
    pub fn decline(label: &str) -> Self {
        ReactionOption {
            id: "decline".into(),
            label: if label.is_empty() { "Decline".into() } else { label.to_string() },
            detail: "Take no reaction (0 cost)".into(),
            blocks_attack: None,
            kind: "decline".into(),
        }
    }
}

/// Internal typed payload identifying what resumes when a `PendingDecision` is answered.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum PendingWindowKind {
    OpportunityAttack {
        mover: usize,
        path: Vec<Pos>,
        step_index: usize,
        remaining_reactors: Vec<(usize, usize)>,
        cursor: usize,
    },
    Shield {
        attacker: usize,
        defender: usize,
        attack_total: i32,
        effective_ac: i32,
        is_crit: bool,
        is_magic_missile: bool,
        blocks_attack: bool,
        slot_levels: Vec<usize>,
    },
    UncannyDodge {
        attacker: usize,
        defender: usize,
        raw_damage: i32,
    },
    CuttingWords {
        roller: usize,
        target: Option<usize>,
        roll_kind: String,
        total: i32,
        threshold: Option<i32>,
        die_sides: i32,
    },
    DefenderSaveChoice {
        attacker: usize,
        defender: usize,
        save_dc: i32,
        action_kind: UnarmedOption,
        as_reaction: bool,
    },
    ReadyTrigger {
        readier: usize,
        trigger_unit: usize,
        resolved_target: Option<usize>,
        trigger_event: String,
    },
    PostHitSmiteOffer {
        continuation: AttackContinuation,
    },
    /// A class feature's choice (Monk); the checkpoint replays the action with the answer.
    ClassFeature {
        trigger: usize,
    },
    /// Rule 37: Hellish Rebuke after taking damage from `attacker` (SRD 5.2.1 p. 140).
    HellishRebuke {
        attacker: usize,
    },
    /// Rule 37: a free choice inside the player's own spell (Repelling Blast, a redirected beam).
    /// Always answered by replaying the action from its checkpoint.
    SpellFeature,
    /// Step 4B Counterspell reaction slot (consolidated in `engine/interrupts.rs`).
    SpellCastReaction(crate::engine::SpellCastReaction),
}

/// Unified serial decision/reaction handoff state.
/// Never serialized into save files mid-prompt (`docs/REACTIONS.md`):
/// saves persist committed actions + resolved reaction choices and replay cleanly.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct PendingDecision {
    pub window_id: u64,
    pub window_key: String,
    pub class: DecisionClass,
    pub actor: usize,
    pub active_turn_idx: usize,
    pub title: String,
    pub prompt: String,
    pub trigger_unit: Option<usize>,
    pub options: Vec<ReactionOption>,
    pub decline_label: String,
    pub can_decline: bool,
    pub kind: PendingWindowKind,
}

/// Recorded answer for deterministic replay across save/reload and BatchEnv.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReactionReply {
    pub actor_id: String,
    pub window_kind: String,
    pub choice_id: String,
}

/// Deterministic checkpoint-replay step: either a reaction answer or a
/// reaction-preference edit submitted while a reaction prompt was open.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum ReplayStep {
    Reply(ReactionReply),
    SetPref { unit: usize, pref: ReactionPref },
}

/// Pre-action Fight checkpoint for deterministic checkpoint-replay resumption
/// across mid-action reaction windows and arbitrarily nested continuations.
#[derive(Clone)]
pub struct FightCheckpoint {
    pub fight_before: Box<crate::engine::Fight>,
    pub actor: usize,
    pub act: crate::engine::Act,
    pub resolved_replies: Vec<ReplayStep>,
}

/// Recorded deterministic user input for Web Replay v36 save/reload & replay.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "op", rename_all = "snake_case")]
pub enum WebInputRecord {
    Perform { action_id: String },
    EndTurn,
    Advance { autoplay: bool },
    SetReactionPref { unit_id: String, pref: String },
    React { actor_id: String, window_kind: String, choice_id: String },
}

/// Result of checking a Shield reaction window.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ShieldOutcome {
    None,
    Cast { blocks: bool, at_level: i32 },
    Pending,
}

/// Result of checking an Uncanny Dodge reaction window.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum UncannyOutcome {
    No,
    Yes,
    Pending,
}

/// Result of checking a Cutting Words reaction window.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum CuttingWordsOutcome<T> {
    None,
    Applied(T),
    Pending,
}

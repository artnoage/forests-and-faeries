//! The fight: natural20's `Battle` turn loop, actions and rules for the undead
//! scenario, driven the way `scenarios/undead_2024/arena.py` (`UndeadArena`)
//! drives natural20.
//!
//! Each function names the natural20 code it mirrors. Order of random draws
//! is part of the contract: every draw goes through `Trace::draw` with the
//! tag natural20's recorder assigns to the same call.

use std::sync::Arc;

use crate::web_events::{DeathSave, SaveOutcome};
use crate::content::{ability_mod, Ability, AdvCond, AtkAbility, AttackDef, Condition, ContentPool, Dice, Dmg, OnHit, PoolRef, SpellId, TargetCond, Template, TemplateRef};
use crate::effects::{EffEntry, EffKey, EffObj, Hook, HookEv};
use crate::spells::Cast;
use crate::dice::plus_string_modifier;
use crate::map::{distance, within_melee, Bits, Grid, Pos};
use crate::tape::{Ev, Placement, StateDigest, UnitDigest};
use crate::trace::{RollMode, Trace};

pub const MAX_ROUNDS: i32 = 50;
pub const CURRENT_RULE_VERSION: i32 = 37;

/// Zero-allocation iterator over a creature's `s x s` grid cells in Natural20
/// `Map.entity_squares_at_pos` order (`ox` outer `0..s`, `oy` inner `0..s`).
#[derive(Clone, Copy, Debug)]
pub struct UnitCells {
    x0: i32,
    y0: i32,
    s: i32,
    ox: i32,
    oy: i32,
}

impl UnitCells {
    #[inline]
    pub fn new(anchor: Pos, size: u8) -> Self {
        Self { x0: anchor.0, y0: anchor.1, s: i32::from(size.max(1)), ox: 0, oy: 0 }
    }
}

impl Iterator for UnitCells {
    type Item = Pos;

    #[inline]
    fn next(&mut self) -> Option<Pos> {
        if self.ox >= self.s {
            return None;
        }
        let p = (self.x0 + self.ox, self.y0 + self.oy);
        self.oy += 1;
        if self.oy >= self.s {
            self.oy = 0;
            self.ox += 1;
        }
        Some(p)
    }
}

/// natural20 `entity.statuses` entries used in the scenario.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum St {
    Prone,
    Unconscious,
    Dead,
    Stable,
    Paralyzed,
    Incapacitated,
    Frightened,
    /// Hidden (`do_hide`; `Unit::hidden_stealth` holds the Stealth total).
    Hidden,
    Poisoned,
    Charmed,
    Grappled,
    Restrained,
    Invisible,
    Deafened,
    Squeezed,
    Blinded,
    /// Rule 35 Monk Stunning Strike (SRD 5.2.1 p. 189): Incapacitated, auto-fail STR/DEX saves, attacks against have Advantage.
    Stunned,
}

impl St {
    pub fn name(self) -> &'static str {
        match self {
            St::Prone => "prone",
            St::Unconscious => "unconscious",
            St::Dead => "dead",
            St::Stable => "stable",
            St::Paralyzed => "paralyzed",
            St::Incapacitated => "incapacitated",
            St::Frightened => "frightened",
            St::Hidden => "hidden",
            St::Poisoned => "poisoned",
            St::Charmed => "charmed",
            St::Grappled => "grappled",
            St::Restrained => "restrained",
            St::Invisible => "invisible",
            St::Deafened => "deafened",
            St::Squeezed => "squeezed",
            St::Blinded => "blinded",
            St::Stunned => "stunned",
        }
    }
}

/// Source-linked Charmed entry (`monster_traits.apply_charm`).
#[derive(Clone, Debug)]
pub struct CharmEntry {
    pub source: usize,
    pub until: Option<i32>,
    pub save_type: Option<Ability>,
    pub dc: Option<i32>,
    pub repeat_save_when_harmed: bool,
    pub ends_on_harm_no_save: bool,
    pub expires_on_source_turn_start: bool,
    pub source_spell: Option<&'static str>,
}

/// `GenericController.battle_data[battle][entity]`: the native AI's memory.
#[derive(Clone, Debug, Default)]
pub struct Memory {
    pub initialized: bool,
    /// `known_enemy_positions` (insertion-ordered).
    pub known: Vec<(usize, Pos)>,
    /// `investigate_location`: square -> age (priority is always 1.0 here).
    pub investigate: Vec<(Pos, i32)>,
    /// `heard_enemy_positions` (Natural20 PR #13, rule_version >= 31).
    pub heard: Vec<(usize, Pos)>,
    /// `visited_location` (one bit per cell).
    pub visited: Bits,
    /// `recent_destinations` (at most 4).
    pub recent: Vec<Pos>,
}

#[derive(Clone, Debug)]
pub struct Unit {
    pub id: String,
    /// Numbered display name populated by WebArena (e.g. "Harpy 2", "Giant Wasp 1");
    /// defaults to template name for headless Fight/BatchEnv.
    pub display_name: String,
    /// Index of the creature's template in the content pool.
    pub tid: u16,
    /// That template (zero-overhead static pointer for built-in creatures,
    /// `Arc`-owned for session-local Practice custom heroes).
    pub t: TemplateRef,
    /// 0 = heroes (group `a`), 1 = monsters (group `b`).
    pub team: u8,
    pub pos: Pos,
    pub hp: i32,
    pub max_hp_reduction: i32,
    pub temp_hp: i32,
    pub statuses: Vec<St>,
    pub death_saves: i32,
    pub death_fails: i32,
    // battle.entities[e] state
    pub action: i32,
    pub bonus: i32,
    pub reaction: i32,
    pub movement: i32,
    pub dodge: bool,
    pub disengage: bool,
    pub action_surge_flag: bool,
    pub savage_turn: Option<(i32, usize)>,
    pub first_turn_taken: bool,
    pub initiative: f64,
    // fighter resources
    pub second_wind_count: i32,
    pub action_surge_count: i32,
    pub lay_on_hands_remaining: u8,
    pub divine_sense_until: Option<i32>,
    pub(crate) weapon_state: Option<Box<crate::rule34::WeaponState>>,
    pub(crate) steed: Option<crate::steed::SteedState>,
    pub(crate) riding: Option<usize>,
    // Rule 35 Monk state & Stunning Strike trackers
    pub(crate) monk_state: Option<Box<crate::rule35::MonkState>>,
    // Rule 36 Warlock state (lazy; None for non-Warlocks)
    pub(crate) warlock_state: Option<Box<crate::rule36::WarlockState>>,
    // Rule 37 Ranger state (lazy; None for non-Rangers)
    pub(crate) ranger_state: Option<Box<crate::rule37::RangerState>>,
    pub(crate) stunned_by: Vec<usize>,
    pub(crate) stun_pass_half_speed_by: Vec<usize>,
    pub(crate) stun_pass_next_adv_by: Vec<usize>,
    // bard resources (SRD 5.2.1)
    pub bardic_inspiration_count: i32,
    pub mem: Memory,
    /// `StrengthDrainEffect` running reduction (one effect per creature).
    pub str_drain: Option<i32>,
    /// Active `StenchPoison` effects (poisoned until the start of our next turn), by source.
    pub stench_poison: Vec<usize>,
    /// Ghasts whose Stench this creature is immune to (24 h, i.e. the whole fight).
    pub stench_immune: Vec<usize>,
    /// `TimedConditionEffect(paralyzed)` entries: their `skip_current_turn` flags.
    pub paralysis: Vec<bool>,
    /// Multiattack state (`battle.entities[e]['multiattack']`, `..._combos`, `..._started`).
    pub ma_groups: Vec<(i32, Vec<&'static str>)>,
    pub ma_combos: Vec<Vec<&'static str>>,
    pub ma_started: bool,
    // spellcasting heroes
    pub slots: [i32; 4],
    pub cd: i32,
    pub free_casts: Vec<SpellId>,
    pub holy_water: i32,
    pub diamond: i32,
    pub dead_at: i32,
    pub sorcery_points: i32,
    pub innate_sorcery: i32,
    /// Battle turn on which this creature last expended a slot to cast a spell.
    pub last_slot_turn: Option<(i32, usize)>,
    pub concentration: Option<u32>,
    /// `entity.effects` (key order as inserted, as in the Python dict).
    pub effects: Vec<(EffKey, Vec<EffEntry>)>,
    pub hooks: Vec<Hook>,
    /// `casted_effects`: (target, effect, expiration).
    pub casted: Vec<(usize, u32, Option<i32>)>,
    /// `attributes['turned_by']`: (cleric, until, added_incapacitated).
    pub turned_by: Vec<(usize, i32, bool)>,
    /// `attributes['frightened_by']`: (source, until, ends_on_damage).
    pub frightened_by: Vec<(usize, i32, bool)>,
    /// `attributes['frightened_by']` entries that last until the end of the
    /// source's next turn (`fear.SourceTurnExpiry`, a mummy's Dreadful
    /// Glare): (source, skip_current_turn, expiry_actor). They end at that
    /// actor's turn end or when the source dies.
    pub source_fear: Vec<(usize, bool, usize)>,
    /// `attributes['charmed_by']` (Sprite Enchanting Bow, Dryad Charm Monster, Harpy Luring Song).
    pub charmed_by: Vec<CharmEntry>,
    /// `entity.grapples` + `attributes['grapple_escape_dcs']`: (grappler, escape_dc).
    pub grappled_by: Vec<(usize, Option<i32>)>,
    /// `entity.grappling_targets()`: creatures this unit is currently grappling.
    pub grappling: Vec<usize>,
    /// `attributes['lured_by']`: (harpy, dc, added_incapacitated).
    pub lured_by: Option<(usize, i32, bool)>,
    /// `attributes['luring_song_immunities']`: (harpy, until).
    pub luring_song_immune: Vec<(usize, i32)>,
    /// `attributes['vile_appearance_immunities']`: (sea_hag, until).
    pub vile_immune: Vec<(usize, i32)>,
    /// `attributes['recharge_spent']`: names of spent rechargeable NPC actions/abilities.
    pub recharge_spent: Vec<&'static str>,
    /// Cursed (`NoHealingEffect` with `duration: indefinite`, a mummy's
    /// Rotting Fist): can't regain Hit Points (`heal_override:1` in the digest).
    pub cursed: bool,
    /// `attributes['save_immunities']`: (source, action) this creature saved
    /// against (`save_attack` with `immune_on_success`): never its target again.
    pub save_immune_to: Vec<(usize, &'static str)>,
    /// `attributes['until_next_turn']` (Command effects).
    pub until_next_turn: Vec<u32>,
    /// Feat resource pools registered (`ensure_feat_pools`, lazily on the
    /// first `prepared_spells()` call).
    pub pools_init: bool,
    /// `attributes['innate_sorcery_until']` (game time).
    pub innate_until: Option<i32>,
    /// `battle.entities[e]['unseen_memory']`: (creature, square, round), in
    /// dict order.
    pub unseen: Vec<(usize, Pos, i32)>,
    /// Weapon Mastery Sap (`_sap_next_attack` / `_sap_from`): Disadvantage
    /// on this creature's next attack roll; the wielder who hit it.
    pub sap: Option<usize>,
    /// Equipped items (`Template::gear`) no longer equipped, one bit each
    /// (a thrown weapon's last copy).
    pub gear_off: u32,
    /// Spare copies left of each `Template::spares` entry.
    pub spares: Vec<i32>,
    /// `battle.entities[e]['two_weapon']` is set: the last attack was with a
    /// light weapon (then `TwoWeaponAttackAction.can` with a bonus action).
    pub two_weapon: bool,
    /// `hidden_stealth`: the Stealth total of a successful Hide, while the
    /// `hidden` status lasts (`Map.can_see`: an observer with a lower passive
    /// Perception does not see the creature).
    pub hidden_stealth: Option<i32>,
    /// NPC inventory counts (`Template::inventory`): the items its attacks
    /// are made with (a Goblin Minion's daggers). Not in the state digest.
    pub items: Vec<i32>,
    /// The squares it has stood on during its current (or last) turn, in
    /// order: its square at the start of the turn, then every square of each
    /// executed move. Observation only (`ember-gen-v2`'s trail channel); no
    /// rule reads it, and it is not in the state digest.
    pub trail: Vec<Pos>,
    // Barbarian (src/barbarian.rs): Rage uses left, raging, the rage was
    // entered or extended this turn, rounds left, Reckless Attack declared,
    // the turn's first attack roll made, the turn's Frenzy hit made
    pub rage_count: i32,
    pub raging: bool,
    pub rage_extended: bool,
    pub rage_rounds: i32,
    pub reckless: bool,
    pub attack_rolled: bool,
    pub frenzy_hit: bool,
    /// Cleave (`battle.entities[e]['cleave_attack']`): the open window (the
    /// weapon's attack row, the candidates in battle order).
    pub cleave: Option<(usize, Vec<usize>)>,
    /// Unspent feet in the immediate Remarkable Athlete movement window.
    pub champion_movement: i32,
    /// Optional controller choice for a critical hit during another creature's turn.
    pub champion_reaction_path: Vec<Pos>,
    /// Rule 23 Extra Attack: remaining weapon/unarmed attacks in the active Attack action.
    pub extra_attacks_remaining: i32,
    /// Rule 23 Tactical Shift: unspent OA-free feet granted by activating Second Wind.
    pub tactical_shift_movement: i32,
    /// `cleave_used`: the turn's Cleave is spent.
    pub cleave_used: bool,
    /// Insertion order of `entity.effects` keys (`UndeadWebArena._marks`, presentation only).
    pub effect_key_order: Vec<crate::effects::MarkSlot>,
    // Rule 28: Rogue / Orc / Weapon Masteries / Construct state
    pub sneak_attack_turn: Option<(i32, usize)>,
    pub steady_aim_adv: bool,
    pub steady_aim_zero_speed: bool,
    pub movement_used_ft: i32,
    pub cunning_strike_withdraw_ft: i32,
    pub cunning_strike_poison: Vec<i32>,
    pub adrenaline_rush_left: i32,
    pub relentless_endurance_used: bool,
    pub healers_kit_uses: i32,
    pub two_weapon_atk: Option<usize>,
    pub nick_used: bool,
    pub light_extra_attack_used: bool,
    pub vex_target: Option<usize>,
    pub vex_applied_turn: bool,
    pub mastery_slow_from: Option<usize>,
    pub aversion_to_fire_turns: u8,
    pub berserk_active: bool,
    pub homunculus_sleep: bool,
    pub homunculus_poison_from: Option<(usize, u8)>,
    pub turn_start_pos: Pos,
    /// Rule 29 boxed Druid / Wild Shape / Spell state (8 bytes inline; None for all non-Druid units).
    pub druid_state: Option<Box<crate::druid::DruidUnitState>>,
    /// Rule 33: helpers distracting this target (Help Assist Attack).
    pub help_distract: Vec<usize>,
    /// Rule 33: helpers assisting this target's ability check (`(helper, optional skill)`).
    pub help_check: Vec<(usize, Option<&'static str>)>,
    /// Rule 33: active Ready action state.
    pub ready_state: Option<crate::reactions::ReadyState>,
    /// Rule 33: active 5-word Command directive `(word, caster)`.
    pub command_word: Option<(crate::reactions::CommandWord, usize)>,
    /// Rule 33: per-hero reaction preference (Always / Ask / Never).
    pub reaction_pref: crate::reactions::ReactionPref,
}

impl Unit {
    /// Human-facing display name for reaction prompts (uses numbered roster name in WebArena).
    #[inline]
    pub fn prompt_name(&self) -> &str {
        if self.display_name.is_empty() { &self.t.name } else { &self.display_name }
    }

    #[inline]
    pub fn has(&self, s: St) -> bool {
        self.statuses.contains(&s)
    }
    #[inline]
    pub fn dead(&self) -> bool {
        self.has(St::Dead)
    }
    /// `Entity.unconscious`: not dead and unconscious.
    #[inline]
    pub fn unconscious(&self) -> bool {
        !self.dead() && self.has(St::Unconscious)
    }
    #[inline]
    pub fn conscious(&self) -> bool {
        !self.dead() && !self.unconscious()
    }
    #[inline]
    pub fn prone(&self) -> bool {
        self.has(St::Prone)
    }
    /// `Entity.incapacitated`.
    #[inline]
    pub fn incapacitated(&self) -> bool {
        self.has(St::Unconscious) || self.has(St::Dead) || self.has(St::Paralyzed) || self.has(St::Incapacitated) || self.has(St::Stunned)
    }
    pub fn max_hp(&self) -> i32 {
        (self.t.max_hp - self.max_hp_reduction).max(0)
    }
    /// `Entity.speed` (walking; flight for flyers is handled by the path cost).
    pub fn speed(&self) -> i32 {
        self.t.speed
    }
    /// `available_movement`: 0 while grappled or unconscious, else the stored budget.
    pub fn available_movement(&self) -> i32 {
        if self.unconscious() || self.is_grappled() {
            0
        } else {
            self.movement.max(self.champion_movement).max(self.tactical_shift_movement)
        }
    }
    /// Movement eligible for `Stand`: ordinary movement or Champion's pre-existing
    /// Remarkable Athlete crit-move budget, excluding Tactical Shift's Second Wind budget.
    pub fn stand_movement(&self) -> i32 {
        if self.unconscious() || self.is_grappled() {
            0
        } else {
            self.movement.max(self.champion_movement)
        }
    }
    #[inline]
    pub fn is_grappled(&self) -> bool {
        !self.grappled_by.is_empty()
    }
    #[inline]
    pub fn is_grappling(&self) -> bool {
        !self.grappling.is_empty()
    }
    #[inline]
    pub fn invisible(&self) -> bool {
        self.has(St::Invisible)
    }
    #[inline]
    pub fn squeezed(&self) -> bool {
        self.has(St::Squeezed)
    }
    /// `Entity.has_reaction`: no incapacitated creature (unconscious
    /// included, N20-019) can react.
    pub fn has_reaction(&self) -> bool {
        if self.incapacitated() {
            return false;
        }
        self.reaction > 0
    }
    /// `Entity.strength()` (base score minus Strength drain).
    pub fn strength(&self) -> i32 {
        self.t.abil[0] - self.str_drain.unwrap_or(0)
    }
    pub fn str_mod(&self) -> i32 {
        crate::content::ability_mod(self.strength())
    }
    /// `Entity.poisoned()`.
    pub fn poisoned(&self) -> bool {
        (!self.stench_poison.is_empty() || self.has(St::Poisoned)) && !self.t.immune_poisoned
    }
    /// Current Athletics check modifier (tracks Strength drain).
    pub fn athletics_mod(&self) -> i32 {
        self.t.skills[1] + (self.str_mod() - crate::content::ability_mod(self.t.abil[0]))
    }
    /// Current Acrobatics check modifier.
    pub fn acrobatics_mod(&self) -> i32 {
        self.t.skills[2]
    }
    /// Current Medicine check modifier.
    pub fn medicine_mod(&self) -> i32 {
        self.t.skills[0]
    }
    pub fn save_mod(&self, ab: Ability) -> i32 {
        let score = if ab == Ability::Str { self.strength() } else { self.t.abil[ab.idx()] };
        let m = crate::content::ability_mod(score);
        m + if self.t.save_prof[ab.idx()] { self.t.prof_bonus } else { 0 }
    }
    pub fn add_status(&mut self, s: St) {
        if !self.has(s) {
            self.statuses.push(s);
        }
    }
    pub fn remove_status(&mut self, s: St) {
        self.statuses.retain(|x| *x != s);
    }
    /// `do_prone`.
    pub(crate) fn do_prone(&mut self) {
        if !self.t.immune_prone {
            self.add_status(St::Prone);
        }
    }
    /// `Entity.hidden()`.
    #[inline]
    pub fn hidden(&self) -> bool {
        self.hidden_stealth.is_some()
    }
    /// `Entity.break_stealth`: an attack (or a spell) reveals the creature.
    pub(crate) fn break_stealth(&mut self) {
        if self.hidden_stealth.take().is_some() {
            self.remove_status(St::Hidden);
        }
    }
}

/// A native action the arena executes.
#[derive(Clone, Debug, PartialEq)]
pub enum Act {
    Move(Vec<Pos>),
    Attack { atk: usize, target: usize, reaction: bool },
    /// An attack on a square holding a creature the attacker can't see
    /// (`unseen_targets.blind_attack_variants`): heard there now (`heard`,
    /// confidence 1.0) or remembered there (0.35).
    BlindAttack { atk: usize, square: Pos, heard: bool },
    Dash,
    Disengage,
    Dodge,
    SecondWind,
    ActionSurge,
    Spell(Box<Cast>),
    TurnUndead,
    DivineSpark { target: usize, heal: bool, dt: Dmg },
    PreserveLife(Vec<(usize, i32)>),
    SpiritualWeaponAttack { target: usize },
    SpiritualWeaponMove { to: Pos },
    CreateSpellSlot { level: usize },
    ConvertSpellSlot { level: usize },
    /// Innate Sorcery (bonus action).
    InnateSorcery,
    /// Dragon's Breath exhale (unaimed: the best cone at resolve).
    DragonsBreathExhale,
    /// `StandAction`: stand up from prone for half the speed (N20-004).
    Stand,
    /// Nimble Escape: `DisengageBonusAction` (bonus action).
    DisengageBonus,
    /// Nimble Escape: `HideBonusAction` (bonus action; 2024 Hide, DC 15 out
    /// of every enemy's sight).
    HideBonus,
    /// `RedirectAttackAction` (an NPC `swap_retarget` reaction, the Goblin
    /// Boss's Redirect Attack): swap with `ally`, which becomes the target.
    /// A `select_reaction` option only, never a turn candidate.
    RedirectAttack { ally: usize, would_hit: bool },
    /// Barbarian: `RageAction` (bonus action).
    Rage,
    /// Barbarian (2024): `ExtendRageAction` (bonus action).
    ExtendRage,
    /// Barbarian: `RecklessAttackAction` (no cost).
    RecklessAttack,
    /// Weapon Mastery Cleave: `CleaveAttackAction` (free) with attack row
    /// `atk` on a creature of the open window.
    Cleave { atk: usize, target: usize },
    /// `FirstAidAction` (Action: Medicine DC 10 to stabilize an adjacent dying creature).
    FirstAid { target: usize },
    /// `EscapeGrappleAction` (Action: Athletics/Acrobatics vs escape DC).
    EscapeGrapple { target: usize },
    /// `BreakFreeAction` (Action: STR Athletics vs Entangle DC, self-only).
    BreakFree { target: usize },
    /// `DropGrappleAction` (Free: release a dead/unconscious/non-hostile grappled creature).
    DropGrapple { target: usize },
    /// `NpcAreaAction` (`type: area_save`, e.g. Steam Mephit Steam Breath).
    NpcAreaAbility { idx: usize, target: Option<Pos> },
    /// `NpcTeleportAction` (`type: teleport`, e.g. Blink Dog Teleport, Dryad Tree Stride).
    NpcTeleport { idx: usize, dest: Pos },
    /// `LuringSongAction` (Harpy Action, Concentration, 300-ft Emanation).
    LuringSong,
    /// `NpcVanishAction` (Will-o'-Wisp Bonus Action, Concentration, Invisible).
    NpcVanish,
    /// Bard: `BardicInspiration` (Bonus Action, 60 ft ally who can see or hear you).
    BardicInspiration { target: usize },
    /// Rule 27 Bard L5: `FontOfInspiration` (no action, spell slot -> +1 Bardic Inspiration use).
    FontOfInspiration { level: usize },
    /// Rule 27 Hypnotic Pattern: `ShakeAwake` (Action, 5 ft adjacent ally).
    ShakeAwake { target: usize },
    /// Rule 28 Rogue Cunning Action: Bonus Action Dash.
    DashBonus,
    /// Rule 28 Rogue L3 Steady Aim (Bonus Action; 0 movement used; Advantage + Speed 0).
    SteadyAim,
    /// Rule 28 Orc Adrenaline Rush (Bonus Action Dash + PB Temp HP).
    AdrenalineRush,
    /// Rule 28 Light weapon extra attack (Bonus Action or Nick free once/turn).
    TwoWeaponAttack { atk: usize, target: usize, nick: bool },
    /// Rule 28 Rogue L5 Cunning Strike attack (forgoes 1d6 Sneak Attack before rolling).
    CunningStrikeAttack { atk: usize, target: usize, strike: crate::rogue::CunningStrike },
    /// Rule 28 Rogue L5 Cunning Strike Withdraw (OA-free half-Speed move).
    CunningStrikeWithdraw(Vec<Pos>),
    /// Rule 28 Thief L3 Fast Hands Bonus Action Healer's Kit stabilization.
    FirstAidBonus { target: usize },
    /// Rule 29 Druid L2+ 2024 Wild Shape (Bonus Action, form index into wild_shape_forms).
    WildShape { form_idx: usize },
    /// Rule 29 Druid L2+ Revert Wild Shape (Bonus Action).
    RevertWildShape,
    /// Rule 29 Druid (Circle of the Land L3) Land's Aid (Action + 1 WS use, 10-ft sphere, usable in Wild Shape).
    LandsAid {
        center: Pos,
        damage_targets: Vec<usize>,
        heal_target: Option<usize>,
    },
    /// Rule 29 Druid L5 Wild Resurgence (no action: slot <-> WS use).
    WildResurgence { to_spell_slot: bool, slot_level: i32 },
    /// Rule 29 Produce Flame follow-up Magic Action ranged spell attack.
    ProduceFlameThrow { target: usize },
    /// Rule 29 Call Lightning follow-up Magic Action bolt.
    CallLightningBolt { center: Pos },
    /// Rule 33: Grapple (Unarmed Strike option, 5e-2024 STR/DEX save vs 8+STR+PB).
    Grapple { target: usize, reaction: bool },
    /// Rule 33: Shove (Unarmed Strike option: Knock Prone or Push 5 ft).
    Shove { target: usize, push: bool, reaction: bool },
    /// Rule 33: Help (Assist Attack on enemy or Assist Ability Check / Wake on ally).
    Help { target: usize, skill: Option<&'static str> },
    /// Rule 33: Hide Action (5e-2024 unified cover/LOS geometry + DC 15 Stealth).
    Hide,
    /// Rule 33: Ready Action (structured trigger + prepared Attack/Spell/Move).
    Ready { trigger: crate::reactions::ReadyTriggerKind, prepared: crate::reactions::ReadyPrepared },
    /// Rule 34 Paladin: a Bonus Action to spend the healing pool by touch.
    LayOnHands { target: usize, heal: u8, cure_poison: bool },
    DivineSense,
    SacredWeaponAttack {
        atk: usize,
        target: usize,
        choice: crate::rule34::SacredAttack,
    },
    DismissSacredWeapon,
    FindSteed { kind: crate::steed::SteedType, pos: Pos, level: i32, free: bool },
    MountSteed { steed: usize },
    DismountSteed { pos: Pos },
    MoveSteed { path: Vec<Pos> },
    SteedDash,
    SteedDisengage,
    SteedDodge,
    SteedHeal { target: usize },
    SteedGlare { target: usize },
    SteedFeyStep { destination: Pos },
    /// Rule 35 Monk Bonus Actions (SRD 5.2.1 pp. 49–52).
    MartialArtsUnarmed { target: usize },
    FlurryOfBlows { target: usize },
    PatientDefenseDisengage,
    PatientDefenseDodge,
    StepOfTheWindDash,
    StepOfTheWindDisengageDash,
    UncannyMetabolism,
    /// Rule 36 Warlock Bonus Action: transfer active Hex to a new target on a later turn (SRD p. 138).
    HexTransfer { target: usize },
    /// Rule 37: Bonus Action to move Hunter's Mark after quarry drops to 0 HP.
    MoveHuntersMark { target: usize },
    /// Rule 37: Hunter L3 Horde Breaker free follow-up weapon attack.
    HordeBreakerAttack { atk: usize, target: usize },
    /// Rule 37: Post-hit Bonus Action Ensnaring Strike reaction option.
    EnsnaringStrike { slot_level: i32, target: usize },
    /// Rule 35 Monk `select_reaction` choices (never turn candidates).
    DeflectAttacksReaction,
    DeflectAttacksRedirect { target: usize },
    OpenHandChoice { mode: crate::rule35::OpenHandMode },
    StunningStrikeChoice,
    MagicWeapon {
        holder: usize,
        weapon: crate::rule34::WeaponHandle,
        level: i32,
        free: bool,
    },
    /// End the turn: the last row of every external decision (`env.rs`);
    /// never executed as an action.
    EndTurn,
}

/// The `weapon` dict `target_advantage_condition` sees: melee or ranged
/// (with its normal range), for weapons and spell attacks alike.
#[derive(Clone, Copy, Debug)]
pub struct WeaponKind {
    /// YAML `type: ranged_attack` or `ranged_spell_attack` (ranged
    /// disadvantages, prone at range; N20-007).
    pub ranged: bool,
    /// YAML `type: melee_attack` (Advantage against a prone target).
    pub melee: bool,
    pub range: i32,
    /// A spell attack (Innate Sorcery's Advantage applies to the caster's).
    pub spell: bool,
    /// A Strength attack of a creature with Reckless Attack
    /// (`Fight::weapon_kind`).
    pub str_attack: bool,
    /// Advantage when target is grappled by source (Bugbear Warrior Light Hammer).
    pub adv_if_grappled_by_source: bool,
}

impl WeaponKind {
    pub fn melee() -> WeaponKind {
        WeaponKind { ranged: false, melee: true, range: 5, spell: false, str_attack: false, adv_if_grappled_by_source: false }
    }
    pub fn spell_ranged(range: i32) -> WeaponKind {
        WeaponKind { ranged: true, melee: false, range, spell: true, str_attack: false, adv_if_grappled_by_source: false }
    }
    pub fn of(def: &AttackDef) -> WeaponKind {
        WeaponKind {
            ranged: def.ranged,
            melee: !def.ranged,
            range: def.range,
            spell: false,
            str_attack: false,
            adv_if_grappled_by_source: def.advantage_if == Some(AdvCond::TargetGrappledBySource),
        }
    }
}

impl Act {
    pub fn kind(&self) -> &'static str {
        match self {
            Act::Move(_) => "move",
            Act::Attack { .. } | Act::BlindAttack { .. } => "attack",
            Act::Dash => "dash",
            Act::Disengage => "disengage",
            Act::Dodge => "dodge",
            Act::SecondWind => "second_wind",
            Act::ActionSurge => "action_surge",
            Act::Spell(_) => "spell",
            Act::TurnUndead => "channel_divinity_turn_undead",
            Act::DivineSpark { .. } => "divine_spark",
            Act::PreserveLife(_) => "preserve_life",
            Act::SpiritualWeaponAttack { .. } => "spiritual_weapon_attack",
            Act::SpiritualWeaponMove { .. } => "spiritual_weapon_move",
            Act::CreateSpellSlot { .. } => "create_spell_slot",
            Act::ConvertSpellSlot { .. } => "convert_spell_slot",
            Act::InnateSorcery => "innate_sorcery",
            Act::DragonsBreathExhale => "dragons_breath_exhale",
            Act::Stand => "stand",
            Act::DisengageBonus => "disengage_bonus",
            Act::HideBonus => "hide_bonus",
            Act::RedirectAttack { .. } => "redirect_attack",
            Act::Rage => "rage",
            Act::ExtendRage => "extend_rage",
            Act::RecklessAttack => "reckless_attack",
            Act::Cleave { .. } => "cleave",
            Act::FirstAid { .. } => "first_aid",
            Act::EscapeGrapple { .. } => "escape_grapple",
            Act::BreakFree { .. } => "break_free",
            Act::DropGrapple { .. } => "drop_grapple",
            Act::NpcAreaAbility { .. } => "npc_area_ability",
            Act::NpcTeleport { .. } => "npc_teleport",
            Act::LuringSong => "luring_song",
            Act::NpcVanish => "npc_vanish",
            Act::BardicInspiration { .. } => "bardic_inspiration",
            Act::FontOfInspiration { .. } => "font_of_inspiration",
            Act::ShakeAwake { .. } => "shake_awake",
            Act::DashBonus => "dash_bonus",
            Act::SteadyAim => "steady_aim",
            Act::AdrenalineRush => "adrenaline_rush",
            Act::TwoWeaponAttack { .. } => "two_weapon_attack",
            Act::CunningStrikeAttack { .. } => "cunning_strike",
            Act::CunningStrikeWithdraw(_) => "cunning_strike_withdraw",
            Act::FirstAidBonus { .. } => "first_aid",
            Act::WildShape { .. } => "wild_shape",
            Act::RevertWildShape => "revert_wild_shape",
            Act::LandsAid { .. } => "lands_aid",
            Act::WildResurgence { .. } => "wild_resurgence",
            Act::ProduceFlameThrow { .. } => "produce_flame_throw",
            Act::CallLightningBolt { .. } => "call_lightning_bolt",
            Act::Grapple { .. } => "grapple",
            Act::Shove { push: false, .. } => "shove",
            Act::Shove { push: true, .. } => "push",
            Act::Help { .. } => "help",
            Act::Hide => "hide",
            Act::Ready { .. } => "ready",
            Act::LayOnHands { .. } => "lay_on_hands",
            Act::DivineSense => "divine_sense",
            Act::SacredWeaponAttack { .. } => "sacred_weapon_attack",
            Act::DismissSacredWeapon => "dismiss_sacred_weapon",
            Act::MagicWeapon { .. } | Act::FindSteed { .. } => "spell",
            Act::MountSteed { .. } => "mount_steed",
            Act::DismountSteed { .. } => "dismount_steed",
            Act::MoveSteed { .. } => "move_steed",
            Act::SteedDash => "steed_dash",
            Act::SteedDisengage => "steed_disengage",
            Act::SteedDodge => "steed_dodge",
            Act::SteedHeal { .. } => "steed_heal",
            Act::SteedGlare { .. } => "steed_glare",
            Act::SteedFeyStep { .. } => "steed_fey_step",
            Act::MartialArtsUnarmed { .. } => "martial_arts_unarmed",
            Act::FlurryOfBlows { .. } => "flurry_of_blows",
            Act::PatientDefenseDisengage => "patient_defense_disengage",
            Act::PatientDefenseDodge => "patient_defense_dodge",
            Act::StepOfTheWindDash => "step_of_the_wind_dash",
            Act::StepOfTheWindDisengageDash => "step_of_the_wind_disengage_dash",
            Act::UncannyMetabolism => "uncanny_metabolism",
            Act::HexTransfer { .. } => "hex_transfer",
            Act::MoveHuntersMark { .. } => "move_hunters_mark",
            Act::HordeBreakerAttack { .. } => "horde_breaker_attack",
            Act::EnsnaringStrike { .. } => "ensnaring_strike",
            Act::DeflectAttacksReaction => "deflect_attacks",
            Act::DeflectAttacksRedirect { .. } => "deflect_attacks_redirect",
            Act::OpenHandChoice { mode } => match mode {
                crate::rule35::OpenHandMode::Addle => "open_hand_addle",
                crate::rule35::OpenHandMode::Push => "open_hand_push",
                crate::rule35::OpenHandMode::Topple => "open_hand_topple",
            },
            Act::StunningStrikeChoice => "stunning_strike",
            Act::EndTurn => "end_turn",
        }
    }
}

/// An `on_hit` effect item applied at commit.
#[derive(Clone, Copy, Debug)]
enum HitEffect {
    Condition(Condition),
    LifeDrain,
    StrengthDrain,
    Curse,
    Frighten,
    Push { distance: i32 },
    Grapple { escape_dc: Option<i32> },
    Charm { duration: Option<&'static str>, save_dc: Option<(Ability, i32)>, repeat_save_when_harmed: bool },
    ConsumeLife { heal_die: Dice },
    AutoProne,
}

/// Damage context for `take_damage` (the result item natural20 passes).
#[derive(Clone, Copy, Debug, Default)]
pub struct HitState {
    pub overflow: i32,
    pub death_fail_counted: bool,
    /// The attack has `kill_at_zero` (`item['kill_at_zero']` on its damage
    /// and rider items).
    pub kill_at_zero: bool,
    /// Rule >= 26: a weapon attack's `_hit_state` (`AttackAction`): its
    /// Concentration damage is pooled and saved once when the attack's
    /// `Battle.commit` ends (issue #6 item 57). Spell damage has none.
    pub pool_concentration: bool,
    /// The pool's id in `Fight::pending_concentration` (0: none yet).
    pub concentration_pool: u32,
}

/// Counts of rule paths taken during a fight (coverage only; no game state).
#[derive(Clone, Copy, Debug, Default)]
pub struct Notes {
    /// Stand actions executed.
    pub stands: u64,
    /// Corpses inside a Burning Hands / Thunderwave area (no save, no push).
    pub area_corpses: u64,
    /// Attacks on a creature that would have cast Shield before N20-011
    /// (total in [AC, AC + 5), reaction and slot available) but rolled a
    /// natural 20 or 1.
    pub shield_nat: u64,
    /// Sap markers set by a hit (`weapon_mastery_sap` result items).
    pub sap_applied: u64,
    /// Attack rolls that spent a Sap marker (taken with Disadvantage).
    pub sap_spent: u64,
    /// Sap markers cleared at the start of the wielder's turn.
    pub sap_expired: u64,
    /// Thrown attacks that spent a spare copy / the held weapon.
    pub thrown_spare: u64,
    pub thrown_held: u64,
    /// Mage Armor castings applied.
    pub mage_armor: u64,
    /// Blind attacks (on a heard or remembered square) executed.
    pub blind_attacks: u64,
    /// Nimble Escape: bonus-action Disengages; Hide attempts and successes.
    pub disengage_bonus: u64,
    pub hide_attempts: u64,
    pub hide_success: u64,
    /// Attack rolls with Advantage that rolled `condition: advantage` riders.
    pub adv_riders: u64,
    /// Redirect Attack reactions taken (`swap_retarget`).
    pub redirects: u64,
    /// NPC throws (an inventory item spent) and attacks while hidden
    /// (stealth broken by the attack).
    pub npc_throws: u64,
    pub hidden_attacks: u64,
    /// Thrown hero weapons that hit and went into the target's inventory
    /// counted by an NPC attack. Always 0 since N20-041 was fixed (a thrown
    /// weapon lands at the target's square); kept for `ember replay`'s G8b line.
    pub items_gained: u64,
    /// Mummy: Dreadful Glare saves failed / made, creatures cursed, heals on
    /// cursed creatures (nothing restored), deaths at 0 HP by `kill_at_zero`,
    /// glares warded off by Protection from Evil and Good (`ember replay`'s
    /// Mummy line).
    pub glare_fail: u64,
    pub glare_save: u64,
    pub curses: u64,
    pub heals_blocked: u64,
    pub kill_at_zero: u64,
    pub pfeg_ward: u64,
    /// Barbarian: rages entered, Extend Rage bonus actions, rages that lapsed
    /// at the end of a turn (not extended), rages ended by Incapacitated,
    /// Reckless Attacks declared, Frenzy hits, Cleave windows opened and
    /// Cleave attacks made (`ember replay`'s Barbarian line).
    pub rages: u64,
    pub rage_extends: u64,
    pub rage_lapsed: u64,
    pub rage_incapacitated: u64,
    pub reckless: u64,
    pub frenzy_hits: u64,
    pub cleave_windows: u64,
    pub cleaves: u64,
}

impl Notes {
    pub fn add(&mut self, o: &Notes) {
        self.stands += o.stands;
        self.area_corpses += o.area_corpses;
        self.shield_nat += o.shield_nat;
        self.sap_applied += o.sap_applied;
        self.sap_spent += o.sap_spent;
        self.sap_expired += o.sap_expired;
        self.thrown_spare += o.thrown_spare;
        self.thrown_held += o.thrown_held;
        self.mage_armor += o.mage_armor;
        self.blind_attacks += o.blind_attacks;
        self.disengage_bonus += o.disengage_bonus;
        self.hide_attempts += o.hide_attempts;
        self.hide_success += o.hide_success;
        self.adv_riders += o.adv_riders;
        self.redirects += o.redirects;
        self.npc_throws += o.npc_throws;
        self.hidden_attacks += o.hidden_attacks;
        self.items_gained += o.items_gained;
        self.glare_fail += o.glare_fail;
        self.glare_save += o.glare_save;
        self.curses += o.curses;
        self.heals_blocked += o.heals_blocked;
        self.kill_at_zero += o.kill_at_zero;
        self.pfeg_ward += o.pfeg_ward;
        self.rages += o.rages;
        self.rage_extends += o.rage_extends;
        self.rage_lapsed += o.rage_lapsed;
        self.rage_incapacitated += o.rage_incapacitated;
        self.reckless += o.reckless;
        self.frenzy_hits += o.frenzy_hits;
        self.cleave_windows += o.cleave_windows;
        self.cleaves += o.cleaves;
    }
}

#[derive(Clone)]
pub struct Fight {
    /// The content pool the units come from (vocabulary ids for the
    /// observation encoder; no game state).
    pub pool: PoolRef,
    /// Version-one tapes predate Remarkable Athlete movement; their controllers declined it.
    pub champion_moves_enabled: bool,
    /// Version 3 movement costs and occupied-space crossings.
    pub creature_space_rules: bool,
    /// Strict tape version governing controller scores and combat behavior.
    pub(crate) rule_version: i32,
    /// True when at least one creature in the fight occupies more than 1x1 squares.
    /// Fights with `any_large == false` skip all multi-square checks and Template dereferences.
    pub any_large: bool,
    pub(crate) interactive_champion: Option<usize>,
    /// Recursion guard for Rule 36 Hellish Rebuke damage-triggered reaction.
    pub(crate) r36_in_hellish_rebuke: bool,
    /// Rule 37 flag: current `do_attack` call is a free Horde Breaker follow-up.
    pub(crate) r37_in_horde_breaker: bool,
    /// The map, shared by every fight on it.
    pub grid: Arc<Grid>,
    pub units: Vec<Unit>,
    /// `map.tokens`: which unit (alive or a corpse) occupies each cell.
    pub occ: Vec<Option<u8>>,
    /// `battle.combat_order`.
    pub order: Vec<usize>,
    pub turn_idx: usize,
    pub round: i32,
    pub started: bool,
    pub finished: bool,
    pub winner: Option<u8>,
    pub max_rounds: i32,
    pub trace: Trace,
    pub decisions: u64,
    pub turns: u64,
    /// Decision being built (context, candidate descriptors, native scores).
    pub pending: Option<(String, Vec<String>, Vec<f64>)>,
    /// Scripted preferences (see `validation/n20_record.py` PREFER).
    pub prefer: Vec<String>,
    /// Effect objects (spell instances and effect objects), by id.
    pub objs: Vec<EffObj>,
    pub fog_clouds: Vec<crate::druid::FogCloudZone>,
    /// `metamagic._ACTIVE_HEIGHTENED`: (caster, used) while a Heightened spell resolves.
    pub heightened: Option<(usize, Option<usize>, bool)>,
    pub(crate) scorching_rays: Option<crate::spells::ScorchingRays>,
    /// Move-scoring search cache (no game state; see `ai.rs`).
    pub move_cache: crate::ai::MoveCache,
    pub notes: Notes,
    /// Rule >= 26 pooled Concentration damage per weapon hit, flushed at the
    /// end of the attack's commit: (pool id, the concentrating creature, damage).
    pub(crate) pending_concentration: Vec<(u32, usize, i32)>,
    pub(crate) next_concentration_pool: u32,
    /// Optional presentation event sink (`Some` only in `present::WebArena`).
    pub web_events: Option<Vec<crate::web_events::WebEv>>,
    pub(crate) web_replay_version: u8,
    /// Web replay v19+ human square-attack flag (set transiently around a
    /// human-chosen action in `WebArena::perform` only). Keeps batch trainer,
    /// built-in AI, autoplay parity, and old recordings (<= 18) identical to
    /// Natural20.
    pub(crate) web_human_blind_attack: bool,
    /// Rule 27: while Sear Undead deals Radiant damage, preserve Turn Undead from this cleric.
    pub(crate) preserve_turn_source: Option<usize>,
    /// Rule 33: currently open serial reaction / defender-choice prompt.
    pub pending_decision: Option<crate::reactions::PendingDecision>,
    /// Rule 33: deterministic reply queue for replay / save-reload / BatchEnv.
    pub reaction_replay_queue: std::collections::VecDeque<crate::reactions::ReplayStep>,
    /// Last resolved attack target (weapon or spell attack roll, post-Redirect Attack)
    /// for the current action, used by Rule 33 Ready (`ally_attacks`).
    pub(crate) last_attack_target: Option<usize>,
    /// Rule 33: enable interactive human reaction prompts (Web v36 / external RL).
    pub web_human_reactions: bool,
    /// Rule 33: whether monsters are also human-controlled (manual mode).
    pub web_manual_monsters: bool,
    /// Rule 33: monotonic window id counter for `PendingDecision`.
    pub next_window_id: u64,
    /// Rule 33: pre-action Fight checkpoint for deterministic checkpoint-replay resumption.
    pub pending_checkpoint: Option<Box<crate::reactions::FightCheckpoint>>,
}

pub fn team_name(team: u8) -> &'static str {
    if team == 0 {
        "heroes"
    } else {
        "monsters"
    }
}

impl Unit {
    pub(crate) fn from_template(
        id: String, pos: Pos, tid: u16, t: TemplateRef, cells: usize,
    ) -> Self {
        let adrenaline_rush_uses = t.adrenaline_rush_uses as i32;
        let healers_kit_uses = t.healers_kit_uses as i32;
        let team = if t.monster_side { 1 } else { 0 };
        let max_hp = t.max_hp;
        let second_wind_uses = t.second_wind_uses;
        let action_surge_uses = t.action_surge_uses;
        let lay_on_hands_remaining = t.lay_on_hands_max;
        let bardic_inspiration_uses = t.bardic_inspiration_uses;
        let slots = t.caster.as_ref().map_or([0; 4], |c| c.slots);
        let cd = t.caster.as_ref().map_or(0, |c| c.channel_divinity);
        let free_casts = t.caster.as_ref().map_or(Vec::new(), |c| {
            let mut out = Vec::new();
            for (idx, &s) in c.free_casts.iter().enumerate() {
                let uses = c.free_cast_uses.get(idx).copied().unwrap_or(1).max(1);
                for _ in 0..uses {
                    out.push(s);
                }
            }
            out
        });
        let holy_water = t.caster.as_ref().map_or(0, |c| c.holy_water);
        let diamond = t.caster.as_ref().map_or(0, |c| c.diamond);
        let sorcery_points = t.caster.as_ref().map_or(0, |c| c.sorcery_points);
        let innate_sorcery = t.caster.as_ref().map_or(0, |c| c.innate_sorcery);
        let pools_init = !t.pc && t.caster.as_ref().is_some_and(|c| !c.free_casts.is_empty() || !c.inert_pools.is_empty());
        let spares = t.spares.iter().map(|s| s.1).collect();
        let items = t.inventory.iter().map(|i| i.1).collect();
        let rage_uses = t.rage_uses;
        let druid_state = crate::druid::DruidUnitState::for_template(&t);
        let default_disp = t.name.clone();
        Unit {
            id,
            display_name: default_disp.to_string(),
            tid,
            t,
            team,
            pos: pos,
            hp: max_hp,
            max_hp_reduction: 0,
            temp_hp: 0,
            statuses: Vec::new(),
            death_saves: 0,
            death_fails: 0,
            action: 0,
            bonus: 0,
            reaction: 1,
            movement: 0,
            dodge: false,
            disengage: false,
            action_surge_flag: false,
            savage_turn: None,
            first_turn_taken: false,
            initiative: 0.0,
            second_wind_count: second_wind_uses,
            action_surge_count: action_surge_uses,
            lay_on_hands_remaining,
            divine_sense_until: None,
            weapon_state: None,
            steed: None,
            riding: None,
            monk_state: None,
            warlock_state: None,
            ranger_state: None,
            stunned_by: Vec::new(),
            stun_pass_half_speed_by: Vec::new(),
            stun_pass_next_adv_by: Vec::new(),
            bardic_inspiration_count: bardic_inspiration_uses,
            mem: Memory { visited: Bits::new(cells), ..Default::default() },
            str_drain: None,
            stench_poison: Vec::new(),
            stench_immune: Vec::new(),
            paralysis: Vec::new(),
            ma_groups: Vec::new(),
            ma_combos: Vec::new(),
            ma_started: false,
            slots,
            cd,
            free_casts,
            holy_water,
            diamond,
            dead_at: -1000,
            sorcery_points,
            innate_sorcery,
            last_slot_turn: None,
            concentration: None,
            effects: Vec::new(),
            hooks: Vec::new(),
            casted: Vec::new(),
            turned_by: Vec::new(),
            frightened_by: Vec::new(),
            source_fear: Vec::new(),
            charmed_by: Vec::new(),
            grappled_by: Vec::new(),
            grappling: Vec::new(),
            lured_by: None,
            luring_song_immune: Vec::new(),
            vile_immune: Vec::new(),
            recharge_spent: Vec::new(),
            cursed: false,
            save_immune_to: Vec::new(),
            until_next_turn: Vec::new(),
            pools_init,
            innate_until: None,
            unseen: Vec::new(),
            sap: None,
            gear_off: 0,
            spares,
            two_weapon: false,
            hidden_stealth: None,
            items,
            trail: Vec::new(),
            rage_count: rage_uses,
            raging: false,
            rage_extended: false,
            rage_rounds: 0,
            reckless: false,
            attack_rolled: false,
            frenzy_hit: false,
            cleave: None,
            champion_movement: 0,
            champion_reaction_path: Vec::new(),
            extra_attacks_remaining: 0,
            tactical_shift_movement: 0,
            cleave_used: false,
            effect_key_order: Vec::new(),
            sneak_attack_turn: None,
            steady_aim_adv: false,
            steady_aim_zero_speed: false,
            movement_used_ft: 0,
            cunning_strike_withdraw_ft: 0,
            cunning_strike_poison: Vec::new(),
            adrenaline_rush_left: adrenaline_rush_uses,
            relentless_endurance_used: false,
            healers_kit_uses,
            two_weapon_atk: None,
            nick_used: false,
            light_extra_attack_used: false,
            vex_target: None,
            vex_applied_turn: false,
            mastery_slow_from: None,
            aversion_to_fire_turns: 0,
            berserk_active: false,
            homunculus_sleep: false,
            homunculus_poison_from: None,
            turn_start_pos: pos,
            druid_state,
            help_distract: Vec::new(),
            help_check: Vec::new(),
            ready_state: None,
            command_word: None,
            reaction_pref: crate::reactions::ReactionPref::Always,
            }
    }
}

impl Fight {
    /// `UndeadArena(seed, units, placements)` followed by `configure`, on the
    /// Ember Vault with the process-wide content pool. Panics on bad input.
    pub fn new(unit_ids: &[String], placements: &[Placement], max_rounds: i32, trace: Trace) -> Fight {
        Fight::on_map(ContentPool::global(), Grid::ember_vault(), unit_ids, placements, max_rounds, trace)
            .unwrap_or_else(|e| panic!("{e}"))
    }

    /// `GeneralArena(spec, seed)`: units by id (`<content>` for heroes,
    /// `<content>-<n>` for monsters) on any map. Heroes are team 0, monsters
    /// team 1; `unit_ids` is the registration (`Battle.add`) order.
    pub fn on_map(
        pool: &'static ContentPool,
        grid: Arc<Grid>,
        unit_ids: &[String],
        placements: &[Placement],
        max_rounds: i32,
        trace: Trace,
    ) -> Result<Fight, String> {
        Fight::on_map_pool(PoolRef::from_static(pool), grid, unit_ids, placements, max_rounds, trace)
    }

    pub fn on_map_pool(
        pool: PoolRef,
        grid: Arc<Grid>,
        unit_ids: &[String],
        placements: &[Placement],
        max_rounds: i32,
        trace: Trace,
    ) -> Result<Fight, String> {
        let g = &grid;
        if unit_ids.len() > u8::MAX as usize {
            return Err(format!("{} units (at most 255)", unit_ids.len()));
        }
        let mut units = Vec::new();
        for id in unit_ids {
            let tid = pool.unit_tid(id).ok_or_else(|| format!("unit {id}: no such content"))?;
            let t: TemplateRef = pool.template_ref(tid);
            let p = placements.iter().find(|p| &p.id == id).ok_or_else(|| format!("no placement for {id}"))?;
            for (cx, cy) in UnitCells::new((p.x, p.y), t.token_size) {
                if g.is_wall(cx, cy) {
                    return Err(format!("{id} placed on a wall or off the map at ({}, {})", p.x, p.y));
                }
            }
            if units.iter().any(|u: &Unit| u.id == *id) {
                return Err(format!("unit {id} twice"));
            }
            units.push(Unit::from_template(id.clone(), (p.x, p.y), tid, t, g.cells()));
        }
        let mut occ = vec![None; g.cells()];
        for (i, u) in units.iter().enumerate() {
            for (cx, cy) in UnitCells::new(u.pos, u.t.token_size) {
                let c = g.index(cx, cy);
                if let Some(o) = occ[c] {
                    return Err(format!("{} and {} on the same square", units[o as usize].id, u.id));
                }
                occ[c] = Some(i as u8);
            }
        }
        let any_large = units.iter().any(|u| u.t.token_size > 1);
        Ok(Fight {
            pool,
            champion_moves_enabled: true,
            creature_space_rules: true,
            rule_version: CURRENT_RULE_VERSION,
            any_large,
            interactive_champion: None,
            r36_in_hellish_rebuke: false,
            r37_in_horde_breaker: false,
            grid,
            units,
            occ,
            order: Vec::new(),
            turn_idx: 0,
            round: 0,
            started: false,
            finished: false,
            winner: None,
            max_rounds,
            trace,
            decisions: 0,
            turns: 0,
            pending: None,
            prefer: Vec::new(),
            objs: Vec::new(),
            fog_clouds: Vec::new(),
            heightened: None,
            scorching_rays: None,
            move_cache: Default::default(),
            notes: Notes::default(),
            pending_concentration: Vec::new(),
            next_concentration_pool: 0,
            web_events: None,
            web_replay_version: 0,
            web_human_blind_attack: false,
            preserve_turn_source: None,
            pending_decision: None,
            reaction_replay_queue: std::collections::VecDeque::new(),
            last_attack_target: None,
            web_human_reactions: false,
            web_manual_monsters: false,
            next_window_id: 0,
            pending_checkpoint: None,
        })
    }

    #[inline]
    pub(crate) fn emit_web(&mut self, ev: crate::web_events::WebEv) {
        use crate::web_events::WebEv;
        if let Some(buf) = &mut self.web_events {
            // Discovery takes effect on the crossed square. Announce the relocation
            // before the discoveries it caused, within this movement segment.
            if self.rule_version >= 12 && matches!(ev, WebEv::MoveExecuted { .. }
                | WebEv::ThunderwavePush { .. } | WebEv::Redirected { .. }) {
                let found = buf.iter().rev().take_while(|e| matches!(e, WebEv::HiddenFound { .. })).count();
                buf.insert(buf.len() - found, ev);
            } else {
                buf.push(ev);
            }
        }
    }

    pub(crate) fn take_web_events(&mut self) -> Vec<crate::web_events::WebEv> {
        match &mut self.web_events {
            Some(buf) => std::mem::take(buf),
            None => Vec::new(),
        }
    }

    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------

    #[inline]
    pub fn current(&self) -> usize {
        self.order[self.turn_idx]
    }

    #[inline]
    pub fn opposing(&self, a: usize, b: usize) -> bool {
        self.units[a].team != self.units[b].team
    }

    #[inline]
    pub fn effective_token_size(&self, u: usize) -> u8 {
        if !self.any_large {
            return 1;
        }
        let base = self.units[u].t.token_size;
        if self.rule_version >= 21 && base > 1 && self.units[u].squeezed() {
            base - 1
        } else {
            base
        }
    }

    #[inline]
    pub fn unit_cells_at(&self, u: usize, anchor: Pos) -> UnitCells {
        UnitCells::new(anchor, self.effective_token_size(u))
    }

    #[inline]
    pub fn unit_cells(&self, u: usize) -> UnitCells {
        UnitCells::new(self.units[u].pos, self.effective_token_size(u))
    }

    #[inline]
    pub fn unit_occupies(&self, u: usize, p: Pos) -> bool {
        if !self.any_large {
            return self.units[u].pos == p;
        }
        self.unit_occupies_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    fn unit_occupies_multisquare(&self, u: usize, p: Pos) -> bool {
        let unit = &self.units[u];
        let s = i32::from(self.effective_token_size(u));
        if s == 1 {
            unit.pos == p
        } else {
            p.0 >= unit.pos.0 && p.0 < unit.pos.0 + s && p.1 >= unit.pos.1 && p.1 < unit.pos.1 + s
        }
    }

    /// Terrain-only footprint check (`s x s` in bounds and wall-free unless incorporeal).
    #[inline]
    pub(crate) fn footprint_terrain_clear_size(&self, u: usize, anchor: Pos, s: i32) -> bool {
        if anchor.0 < 0 || anchor.1 < 0 || anchor.0 + s > self.grid.w || anchor.1 + s > self.grid.h {
            return false;
        }
        if self.incorporeal(u) {
            return true;
        }
        for ox in 0..s {
            for oy in 0..s {
                if self.grid.is_wall(anchor.0 + ox, anchor.1 + oy) {
                    return false;
                }
            }
        }
        true
    }

    #[inline]
    pub(crate) fn footprint_terrain_clear(&self, u: usize, anchor: Pos) -> bool {
        self.footprint_terrain_clear_size(u, anchor, i32::from(self.units[u].t.token_size))
    }

    #[inline]
    pub(crate) fn unit_can_pass_other(&self, mover: usize, other: usize) -> bool {
        if self.incorporeal(mover) || other == mover || !self.opposing(other, mover) || self.units[other].incapacitated() {
            return true;
        }
        if self.creature_space_rules && self.units[other].t.size == "tiny" {
            return true;
        }
        self.units[other].t.size_rank.abs_diff(self.units[mover].t.size_rank) >= 2
    }

    /// Light level at `pos` (0 = Darkness, 1 = Dim Light, 2 = Bright Light),
    /// including 10-ft Dim Light shed by creatures outlined by `Faerie Fire` or
    /// `Starry Wisp` (SRD 5.2.1, rules v18+).
    pub fn effective_light_level(&self, pos: Pos) -> u8 {
        let mut base = self.grid.light_level(pos);
        if self.rule_version >= 34 && base < 2 {
            base = base.max(self.r34_sacred_weapon_light(pos));
        }
        if self.rule_version >= 34 && base < 2 && (0..self.units.len()).any(|unit| {
            !self.units[unit].dead() && self.has_effect(unit, EffKey::ShiningSmite)
                && self.unit_cells(unit).any(|origin| {
                    self.square_distance(origin, pos) <= 1 && self.clear_effect(origin, pos)
                })
        }) {
            return 2;
        }
        if base >= 1 || self.rule_version < 18 {
            return base;
        }
        let lit = (0..self.units.len()).any(|o| {
            !self.units[o].dead()
                && (self.has_effect(o, EffKey::FaerieFire) || self.has_effect(o, EffKey::StarryWisp))
                && self.dist_to_square(o, pos) * 5 <= 10
        });
        if lit { 1 } else { 0 }
    }

    /// Check the effect path and the observer's senses at the target square (`Map.can_see_square`).
    #[inline]
    pub(crate) fn sees_lit_square(&self, observer: usize, pos: Pos) -> bool {
        if !self.any_large {
            let u = &self.units[observer];
            if self.rule_version >= 9 && self.grid.in_bounds(pos.0, pos.1) && self.effective_light_level(pos) == 0 {
                let senses = u.t.darkvision.max(u.t.blindsight).max(u.t.truesight);
                if self.square_distance(u.pos, pos) * 5 > senses { return false; }
            }
            return self.clear_sight(u.pos, pos);
        }
        self.sees_lit_square_multisquare(observer, pos)
    }

    #[cold]
    #[inline(never)]
    fn sees_lit_square_multisquare(&self, observer: usize, pos: Pos) -> bool {
        let u = &self.units[observer];
        if self.effective_token_size(observer) == 1 {
            if self.rule_version >= 9 && self.grid.in_bounds(pos.0, pos.1) && self.effective_light_level(pos) == 0 {
                let senses = u.t.darkvision.max(u.t.blindsight).max(u.t.truesight);
                if self.square_distance(u.pos, pos) * 5 > senses { return false; }
            }
            return self.clear_sight(u.pos, pos);
        }
        if self.unit_occupies(observer, pos) {
            return true;
        }
        let mut has_los = false;
        let mut sighting_dist = 0;
        for p1 in self.unit_cells(observer) {
            if !self.grid.in_bounds(p1.0, p1.1) {
                continue;
            }
            if self.clear_sight(p1, pos) {
                has_los = true;
                sighting_dist = self.square_distance(p1, pos);
            }
        }
        if !has_los {
            return false;
        }
        if self.rule_version >= 9 && self.grid.in_bounds(pos.0, pos.1) && self.effective_light_level(pos) == 0 {
            let senses = u.t.darkvision.max(u.t.blindsight).max(u.t.truesight);
            if sighting_dist * 5 > senses {
                return false;
            }
        }
        true
    }

    #[inline]
    pub(crate) fn units_clear_sight(&self, a: usize, b: usize) -> bool {
        if !self.any_large {
            return self.clear_sight(self.units[a].pos, self.units[b].pos);
        }
        self.units_clear_sight_multisquare(a, b)
    }

    #[cold]
    #[inline(never)]
    fn units_clear_sight_multisquare(&self, a: usize, b: usize) -> bool {
        if self.effective_token_size(a) == 1 && self.effective_token_size(b) == 1 {
            return self.clear_sight(self.units[a].pos, self.units[b].pos);
        }
        for p1 in self.unit_cells(a) {
            if !self.grid.in_bounds(p1.0, p1.1) { continue; }
            for p2 in self.unit_cells(b) {
                if !self.grid.in_bounds(p2.0, p2.1) { continue; }
                if self.clear_sight(p1, p2) {
                    return true;
                }
            }
        }
        false
    }

    #[inline]
    pub(crate) fn sees_hider_clearly(&self, observer: usize, hider: usize) -> bool {
        if !self.any_large {
            let pos = self.units[hider].pos;
            if self.rule_version < 11 { return self.sees_lit_square(observer, pos); }
            return self.effective_light_level(pos) > 0 && self.sees_lit_square(observer, pos)
                && self.grid.corner_wall_grade(self.units[observer].pos, pos) < 3;
        }
        self.sees_hider_clearly_multisquare(observer, hider)
    }

    #[cold]
    #[inline(never)]
    fn sees_hider_clearly_multisquare(&self, observer: usize, hider: usize) -> bool {
        let oa = self.effective_token_size(observer);
        let ob = self.effective_token_size(hider);
        if oa == 1 && ob == 1 {
            let pos = self.units[hider].pos;
            if self.rule_version < 11 { return self.sees_lit_square(observer, pos); }
            return self.effective_light_level(pos) > 0 && self.sees_lit_square(observer, pos)
                && self.grid.corner_wall_grade(self.units[observer].pos, pos) < 3;
        }
        if self.rule_version < 11 {
            return self.unit_cells(hider).any(|pos| self.sees_lit_square(observer, pos));
        }
        for p1 in self.unit_cells(observer) {
            if !self.grid.in_bounds(p1.0, p1.1) { continue; }
            for p2 in self.unit_cells(hider) {
                if !self.grid.in_bounds(p2.0, p2.1) { continue; }
                if self.effective_light_level(p2) > 0
                    && self.clear_sight(p1, p2)
                    && self.grid.corner_wall_grade(p1, p2) < 3
                {
                    return true;
                }
            }
        }
        false
    }

    pub(crate) fn reveal_exposed_hiders(&mut self) {
        if self.rule_version < 11 { return; }
        for hider in 0..self.units.len() {
            if !self.units[hider].hidden() { continue; }
            let exposed = (0..self.units.len()).any(|observer| self.opposing(observer, hider)
                && self.units[observer].conscious() && self.sees_hider_clearly(observer, hider));
            if exposed {
                self.units[hider].break_stealth();
                self.emit_web(crate::web_events::WebEv::HiddenFound { target: hider });
            }
        }
    }

    /// Active prepared/known spells for `u`, preserving `curogana`'s legacy
    /// `Burning Hands` spell on `rule_version < 18` so recorded parity/golden
    /// suites stay 100% deterministic.
    pub fn effective_spells(&self, u: usize) -> Vec<SpellId> {
        let Some(caster) = self.units[u].t.caster.as_ref() else {
            return Vec::new();
        };
        let legacy_curogana = self.rule_version < 18 && &*self.units[u].t.id == "curogana";
        caster
            .spells
            .iter()
            .map(|&sp| {
                if legacy_curogana && sp == SpellId::SeeInvisibility {
                    SpellId::BurningHands
                } else {
                    sp
                }
            })
            .collect()
    }

    #[inline]
    pub fn can_see(&self, a: usize, b: usize) -> bool {
        if a == b {
            return true;
        }
        if !self.fog_clouds.is_empty() && (self.in_fog_cloud(self.units[a].pos) || self.in_fog_cloud(self.units[b].pos)) {
            let sense = self.units[a].t.blindsight.max(self.units[a].t.truesight);
            if !(sense > 0 && self.square_distance(self.units[a].pos, self.units[b].pos) * 5 <= sense && self.clear_sight(self.units[a].pos, self.units[b].pos)) {
                return false;
            }
        }
        if !self.any_large {
            if self.units[b].invisible() {
                let negated = self.rule_version >= 18
                    && (self.has_effect(b, EffKey::FaerieFire)
                        || self.has_effect(b, EffKey::StarryWisp)
                        || (self.rule_version >= 34 && self.has_effect(b, EffKey::ShiningSmite))
                        || self.has_effect(a, EffKey::SeeInvisibility));
                if !negated {
                    let sense = self.units[a].t.blindsight.max(self.units[a].t.truesight);
                    if !(sense > 0 && self.square_distance(self.units[a].pos, self.units[b].pos) * 5 <= sense && self.clear_sight(self.units[a].pos, self.units[b].pos)) {
                        return false;
                    }
                }
            }
            if let Some(stealth) = self.units[b].hidden_stealth {
                let sense = self.units[a].t.blindsight;
                if self.units[a].t.passive_perception < stealth && !(sense > 0 && self.square_distance(self.units[a].pos, self.units[b].pos) * 5 <= sense) {
                    return false;
                }
            }
            return self.sees_lit_square(a, self.units[b].pos);
        }
        self.can_see_multisquare(a, b)
    }

    /// Multi-square `Map.can_see` mirror (`natural20/map.py:2116-2195`): iterates
    /// `entity_1_squares x entity_2_squares` (`ox` outer, `oy` inner), takes max
    /// illumination across visible pairs, and overwrites `sighting_distance` with
    /// the last visible pair (tracked as item #3 in `NATURAL20_ISSUES_FOR_JOSEPH.md`).
    #[cold]
    #[inline(never)]
    fn can_see_multisquare(&self, a: usize, b: usize) -> bool {
        if self.effective_token_size(a) == 1 && self.effective_token_size(b) == 1 {
            if self.units[b].invisible() {
                let negated = self.rule_version >= 18
                    && (self.has_effect(b, EffKey::FaerieFire)
                        || self.has_effect(b, EffKey::StarryWisp)
                        || (self.rule_version >= 34 && self.has_effect(b, EffKey::ShiningSmite))
                        || self.has_effect(a, EffKey::SeeInvisibility));
                if !negated {
                    let sense = self.units[a].t.blindsight.max(self.units[a].t.truesight);
                    if !(sense > 0 && self.dist(a, b) * 5 <= sense && self.clear_sight(self.units[a].pos, self.units[b].pos)) {
                        return false;
                    }
                }
            }
            if let Some(stealth) = self.units[b].hidden_stealth {
                let sense = self.units[a].t.blindsight;
                if self.units[a].t.passive_perception < stealth && !(sense > 0 && self.dist(a, b) * 5 <= sense) {
                    return false;
                }
            }
            return self.sees_lit_square(a, self.units[b].pos);
        }
        if let Some(stealth) = self.units[b].hidden_stealth {
            let sense = self.units[a].t.blindsight;
            if self.units[a].t.passive_perception < stealth && !(sense > 0 && self.dist(a, b) * 5 <= sense) {
                return false;
            }
        }
        let mut has_los = false;
        let mut max_light = 0u8;
        let mut sighting_dist = 0i32;
        for p1 in self.unit_cells(a) {
            if !self.grid.in_bounds(p1.0, p1.1) { continue; }
            for p2 in self.unit_cells(b) {
                if !self.grid.in_bounds(p2.0, p2.1) { continue; }
                if !self.clear_sight(p1, p2) { continue; }
                has_los = true;
                max_light = max_light.max(self.effective_light_level(p2));
                sighting_dist = self.square_distance(p1, p2);
            }
        }
        if !has_los {
            return false;
        }
        let dist_ft = sighting_dist * 5;
        let ua = &self.units[a];
        if self.units[b].invisible() {
            let negated = self.rule_version >= 18
                && (self.has_effect(b, EffKey::FaerieFire)
                    || self.has_effect(b, EffKey::StarryWisp)
                        || (self.rule_version >= 34 && self.has_effect(b, EffKey::ShiningSmite))
                    || self.has_effect(a, EffKey::SeeInvisibility));
            if !negated {
                let sense = ua.t.blindsight.max(ua.t.truesight);
                if !(sense > 0 && dist_ft <= sense) {
                    return false;
                }
            }
        }
        if self.rule_version >= 9 && max_light == 0 {
            let senses = ua.t.darkvision.max(ua.t.blindsight).max(ua.t.truesight);
            if dist_ft > senses {
                return false;
            }
        }
        true
    }

    /// True if `u` has the Restrained condition (direct status or `restrained_override`, e.g. Entangle).
    pub fn is_restrained(&self, u: usize) -> bool {
        self.units[u].has(St::Restrained) || self.has_effect(u, EffKey::RestrainedOverride)
    }

    /// True if `u` is currently charmed by `charmer` (non-expired, charmer alive).
    pub fn is_charmed_by(&self, u: usize, charmer: usize) -> bool {
        let gt = self.gt();
        self.units[u].charmed_by.iter().any(|c| {
            c.source == charmer
                && c.until.map_or(true, |x| gt < x)
                && !self.units[charmer].dead()
        })
    }

    /// True if `u` is actively lured by a living, non-incapacitated Harpy's Luring Song.
    pub fn is_lured(&self, u: usize) -> bool {
        let Some((harpy, _, _)) = self.units[u].lured_by else { return false };
        let h = &self.units[harpy];
        if h.dead() || h.incapacitated() {
            return false;
        }
        h.concentration
            .is_some_and(|c| matches!(self.objs[c as usize].kind, crate::effects::ObjKind::LuringSong { .. }))
    }

    /// True when `u` is lured and physically able to move toward the Harpy.
    pub fn can_lure_move(&self, u: usize) -> bool {
        if !self.is_lured(u) || self.units[u].dead() {
            return false;
        }
        let unit = &self.units[u];
        !(unit.has(St::Unconscious) || unit.has(St::Dead) || unit.has(St::Paralyzed) || unit.has(St::Stunned))
    }

    /// True when moving while grappling slows `u` (not `abduct`, target non-Tiny and within 1 size).
    pub fn drag_penalty(&self, u: usize) -> bool {
        let unit = &self.units[u];
        if !unit.is_grappling() || unit.t.abduct {
            return false;
        }
        let my_rank = unit.t.size_rank as i32;
        unit.grappling.iter().any(|&t| {
            let tr = self.units[t].t.size_rank as i32;
            tr > 0 && (tr - my_rank) >= -1
        })
    }

    /// True if `p` is inside an active `Entangle` difficult-terrain zone.
    pub fn is_entangle_square(&self, p: Pos) -> bool {
        let gt = self.gt();
        let r22 = self.rule_version >= 22;
        self.objs.iter().any(|o| {
            !o.ended
                && match &o.kind {
                    crate::effects::ObjKind::Entangle { squares, expires_at, .. } => {
                        (if r22 { gt <= *expires_at } else { gt < *expires_at }) && squares.contains(&p)
                    }
                    crate::effects::ObjKind::SpikeGrowth { squares, expires_at } if self.rule_version >= 37 => {
                        gt <= *expires_at && squares.contains(&p)
                    }
                    _ => false,
                }
        })
    }

    #[inline]
    pub(crate) fn footprint_chebyshev(pa: Pos, sa: i32, pb: Pos, sb: i32) -> i32 {
        let dx = (pb.0 - (pa.0 + sa - 1)).max(pa.0 - (pb.0 + sb - 1)).max(0);
        let dy = (pb.1 - (pa.1 + sa - 1)).max(pa.1 - (pb.1 + sb - 1)).max(0);
        dx.max(dy)
    }

    #[inline]
    pub fn dist(&self, a: usize, b: usize) -> i32 {
        if !self.any_large {
            return self.square_distance(self.units[a].pos, self.units[b].pos);
        }
        self.dist_multisquare(a, self.units[a].pos, b)
    }

    #[inline]
    pub fn dist_at(&self, a: usize, anchor_a: Pos, b: usize) -> i32 {
        if !self.any_large {
            return self.square_distance(anchor_a, self.units[b].pos);
        }
        self.dist_multisquare(a, anchor_a, b)
    }

    #[cold]
    #[inline(never)]
    fn dist_multisquare(&self, a: usize, anchor_a: Pos, b: usize) -> i32 {
        let sa = self.effective_token_size(a);
        let ub = &self.units[b];
        let sb = self.effective_token_size(b);
        if sa == 1 && sb == 1 {
            return self.square_distance(anchor_a, ub.pos);
        }
        if self.rule_version >= 6 {
            return Self::footprint_chebyshev(anchor_a, i32::from(sa), ub.pos, i32::from(sb));
        }
        let mut best = i32::MAX;
        for ca in UnitCells::new(anchor_a, sa) {
            for cb in UnitCells::new(ub.pos, sb) {
                best = best.min(distance(ca, cb));
            }
        }
        best
    }

    #[inline]
    pub fn dist_to_square(&self, u: usize, p: Pos) -> i32 {
        if !self.any_large {
            return self.square_distance(self.units[u].pos, p);
        }
        self.dist_to_square_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    fn dist_to_square_multisquare(&self, u: usize, p: Pos) -> i32 {
        let unit = &self.units[u];
        let s = self.effective_token_size(u);
        if s == 1 {
            return self.square_distance(unit.pos, p);
        }
        if self.rule_version >= 6 {
            return Self::footprint_chebyshev(unit.pos, i32::from(s), p, 1);
        }
        UnitCells::new(unit.pos, s).map(|c| distance(c, p)).min().unwrap_or(0)
    }

    /// SRD square-grid ranges count the shortest sequence of adjacent squares.
    #[inline]
    pub fn square_distance(&self, a: Pos, b: Pos) -> i32 {
        if self.rule_version >= 6 { (a.0 - b.0).abs().max((a.1 - b.1).abs()) } else { distance(a, b) }
    }

    #[inline]
    pub(crate) fn within_reach(&self, a: Pos, b: Pos, feet: i32) -> bool {
        if self.rule_version >= 6 { self.square_distance(a, b) * 5 <= feet } else { within_melee(a, b, feet) }
    }

    #[inline]
    pub(crate) fn within_reach_at(&self, a: usize, anchor_a: Pos, b: usize, feet: i32) -> bool {
        if !self.any_large {
            return self.within_reach(anchor_a, self.units[b].pos, feet);
        }
        self.within_reach_at_multisquare(a, anchor_a, b, feet)
    }

    #[cold]
    #[inline(never)]
    fn within_reach_at_multisquare(&self, a: usize, anchor_a: Pos, b: usize, feet: i32) -> bool {
        if self.effective_token_size(a) == 1 && self.effective_token_size(b) == 1 {
            return self.within_reach(anchor_a, self.units[b].pos, feet);
        }
        self.dist_multisquare(a, anchor_a, b) * 5 <= feet
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn within_reach_footprints(&self, a: Pos, sa: u8, b: Pos, sb: u8, feet: i32) -> bool {
        if !self.any_large || (sa == 1 && sb == 1) {
            return self.within_reach(a, b, feet);
        }
        if self.rule_version >= 6 {
            Self::footprint_chebyshev(a, i32::from(sa), b, i32::from(sb)) * 5 <= feet
        } else {
            UnitCells::new(a, sa)
                .any(|ca| UnitCells::new(b, sb).any(|cb| within_melee(ca, cb, feet)))
        }
    }

    /// Minimum engine rule version required by a creature template.
    /// Level 4-5 Barbarian templates and Fast Movement require rule 24+.
    /// Level 4-5 Fighter templates and Extra Attack / Tactical Shift require rule 23+.
    /// Multi-square footprints (token_size > 1) and the SRD 5.2.1 Ogre/Owlbear
    /// pack require rule version 20+.
    #[inline]
    pub fn min_rule_version_for_template(t: &Template) -> i32 {
        if t.ranger_level > 0 || t.hunters_lore || t.hunters_prey.is_some()
            || t.caster.as_ref().is_some_and(|c| {
                c.spells.iter().chain(c.reaction_spells.iter()).any(|&s| {
                    matches!(s, SpellId::HuntersMark | SpellId::EnsnaringStrike | SpellId::SpikeGrowth | SpellId::Silence)
                })
            })
        {
            return 37;
        }
        if t.warlock_level > 0 || t.agonizing_blast || t.repelling_blast || t.dark_ones_blessing
            || t.caster.as_ref().is_some_and(|c| {
                c.spells.iter().chain(c.reaction_spells.iter()).any(|&s| {
                    matches!(s, SpellId::EldritchBlast | SpellId::Hex | SpellId::HellishRebuke | SpellId::FalseLife)
                })
            })
        {
            return 36;
        }
        if t.monk_level > 0 || t.martial_arts || t.flurry_of_blows || t.deflect_attacks || t.stunning_strike {
            return 35;
        }
        if t.lay_on_hands_max > 0 || t.divine_sense || t.archery || t.two_weapon_fighting
            || &*t.base_id == "otherworldly_steed"
            || t.caster.as_ref().is_some_and(|c| c.spells.iter().any(|&s| {
                s.is_post_hit_smite() || matches!(s, SpellId::Heroism | SpellId::DivineFavor | SpellId::MagicWeapon | SpellId::FindSteed)
            }))
        {
            return 34;
        }
        let needs_r29 = t.druid_level > 0
            || t.bloodied_fury
            || t.attacks.iter().any(|a| a.charge.is_some() || a.on_hit.iter().any(|o| matches!(o, crate::content::OnHit::Prone { .. })))
            || t.caster.as_ref().is_some_and(|c| c.spells.iter().any(|s| matches!(
                s,
                SpellId::Shillelagh | SpellId::ProduceFlame | SpellId::IceKnife | SpellId::Longstrider
                    | SpellId::Barkskin | SpellId::HoldPerson | SpellId::ProtectionFromPoison
                    | SpellId::CallLightning | SpellId::MistyStep | SpellId::ShockingGrasp
                    | SpellId::Sleep | SpellId::FogCloud
            )))
            || matches!(&*t.base_id, "wolf" | "panther" | "boar" | "giant_badger" | "black_bear" | "ape" | "druid_l1" | "druid_l2" | "druid_l3" | "druid_l4" | "druid_l5");
        if needs_r29 {
            return 29;
        }
        let needs_r28 = t.sneak_attack_dice > 0
            || t.cunning_action
            || t.steady_aim
            || t.fast_hands
            || t.cunning_strike
            || t.uncanny_dodge
            || t.adrenaline_rush_uses > 0
            || t.relentless_endurance
            || t.aversion_to_fire
            || t.berserk
            || t.lightning_absorption
            || t.attacks.iter().any(|a| a.vex || a.slow || a.nick || a.homunculus_bite_dc.is_some())
            || matches!(&*t.base_id, "homunculus" | "animated_flying_sword" | "flesh_golem" | "orc_fighter_l2" | "orc_barbarian_l3" | "orc_chief_l5" | "orrin_valecourt");
        if needs_r28 {
            return 28;
        }
        let needs_r27 = t.sear_undead
            || t.font_of_inspiration
            || t.caster.as_ref().is_some_and(|c| {
                c.slots[3] > 0
                    || (t.pc && t.level >= 4)
                    || c.spells.iter().any(|s| matches!(
                        s,
                        SpellId::Fireball
                            | SpellId::LightningBolt
                            | SpellId::MassHealingWord
                            | SpellId::Revivify
                            | SpellId::HypnoticPattern
                            | SpellId::BeaconOfHope
                            | SpellId::ProtectionFromEnergy
                    ))
            });
        if needs_r27 {
            27
        } else if t.fast_movement || (t.pc && t.barbarian_level >= 4) {
            24
        } else if t.extra_attacks > 1 || t.tactical_shift || (t.pc && t.fighter_level >= 4) {
            23
        } else if t.token_size > 1 || matches!(&*t.base_id, "ogre" | "owlbear") {
            20
        } else {
            1
        }
    }

    /// Validate that every unit in this fight is supported by `version`.
    pub fn validate_rule_version(&self, version: i32) -> Result<(), String> {
        for u in &self.units {
            let min = Self::min_rule_version_for_template(&u.t);
            if version < min {
                return Err(format!(
                    "{} ({}) requires rule_version >= {min}, got {version}",
                    u.id, u.t.id
                ));
            }
        }
        Ok(())
    }

    #[inline]
    pub fn token_at(&self, p: Pos) -> Option<usize> {
        if !self.grid.in_bounds(p.0, p.1) {
            return None;
        }
        let top = self.occ[self.grid.index(p.0, p.1)]? as usize;
        if self.rule_version >= 8 && self.units[top].dead() {
            return self.token_at_live_fallback(p);
        }
        Some(top)
    }

    #[cold]
    #[inline(never)]
    fn token_at_live_fallback(&self, p: Pos) -> Option<usize> {
        if !self.any_large {
            self.units.iter().position(|unit| unit.pos == p && !unit.dead())
        } else {
            self.units.iter().enumerate().position(|(i, unit)| !unit.dead() && self.unit_occupies(i, p))
        }
    }

    pub fn rule_version(&self) -> i32 {
        self.rule_version
    }

    /// Select the recorded combat rules before initiative or any controller choice.
    pub fn set_rule_version(&mut self, version: i32) {
        if !self.started {
            for unit in &mut self.units {
                unit.reaction = i32::from(version >= 6);
            }
        }
        self.champion_moves_enabled = version >= 2;
        self.creature_space_rules = version >= 3;
        self.rule_version = version;
        self.sync_sight_grid();
    }

    /// The map's sight rays follow the rule version: symmetric from rule 7,
    /// the canonical Bresenham ray from rule 26. `on_map` keeps the grid it
    /// is given (a shared, warm line-of-sight cache) and stamps
    /// `CURRENT_RULE_VERSION`; this swaps the grid only when the two
    /// disagree, so a fight built without `set_rule_version` still plays its
    /// rule's sight (`Env::from_units`, `ember bench`). A no-op whenever
    /// `set_rule_version` already ran.
    pub(crate) fn sync_sight_grid(&mut self) {
        let version = self.rule_version;
        if self.grid.symmetric_sight != (version >= 7) || self.grid.canonical_sight != (version >= 26) {
            self.grid = Grid::shared_for_sight(&self.grid.rows, version >= 7, version >= 26).expect("validated map");
        }
    }

    /// SRD cover is directional. Cover sources never add their bonuses together.
    pub fn cover_bonus_from(&self, origin: Pos, target: usize) -> i32 {
        self.known_cover(origin, target, 0)
    }

    pub fn cover_bonus_between(&self, src: usize, target: usize) -> i32 {
        self.known_cover_from_unit(src, target, 0)
    }

    #[inline]
    fn single_pair_cover(&self, origin: Pos, pos: Pos, hidden: u32, ignore_src: Option<usize>, ignore_tgt: Option<usize>) -> i32 {
        let exclude_self = self.rule_version >= 30;
        let grade = self.grid.corner_cover_grade(origin, pos, |p| {
            self.token_at(p).is_some_and(|u| {
                hidden & (1 << u) == 0
                    && (!exclude_self || (Some(u) != ignore_src && Some(u) != ignore_tgt))
            })
        });
        // Rule 26: `directional_cover` tests `partial_wall_sight` only; the
        // canonical sight ray is no longer implied by it.
        let excluded = if self.rule_version >= 26 { !self.partial_wall_sight(origin, pos) } else { !self.clear_sight(origin, pos) };
        match grade {
            4 if excluded => 0, // Total cover excludes direct targeting.
            3..=4 => 5,
            2 => 2,
            _ => 0,
        }
    }

    /// Mirrors `natural20/utils/ac_utils.py:39-71`:
    /// - rule < 21: returns on the first pair with LOS;
    /// - rule >= 21 (upstream 1a7eeb03): scans every `source_squares x target_squares`
    ///   pair and keeps the greatest cover across all pairs with LOS.
    #[cold]
    #[inline(never)]
    fn known_cover_squares(&self, src_cells: UnitCells, src_unit: Option<usize>, target: usize, hidden: u32) -> i32 {
        let mut max_ac = 0;
        for s_pos in src_cells {
            if !self.grid.in_bounds(s_pos.0, s_pos.1) { continue; }
            for t_pos in self.unit_cells(target) {
                if !self.grid.in_bounds(t_pos.0, t_pos.1) { continue; }
                max_ac = max_ac.max(self.single_pair_cover(s_pos, t_pos, hidden, src_unit, Some(target)));
                if self.rule_version < 21 && self.clear_sight(s_pos, t_pos) {
                    return max_ac;
                }
            }
        }
        max_ac
    }

    #[inline]
    pub(crate) fn known_cover(&self, origin: Pos, target: usize, hidden: u32) -> i32 {
        if self.rule_version < 11 { return self.known_point_cover(origin, target, hidden); }
        if !self.any_large {
            return self.single_pair_cover(origin, self.units[target].pos, hidden, None, Some(target));
        }
        self.known_cover_multisquare(origin, target, hidden)
    }

    #[cold]
    #[inline(never)]
    fn known_cover_multisquare(&self, origin: Pos, target: usize, hidden: u32) -> i32 {
        if self.effective_token_size(target) == 1 {
            return self.single_pair_cover(origin, self.units[target].pos, hidden, None, Some(target));
        }
        self.known_cover_squares(UnitCells::new(origin, 1), None, target, hidden)
    }

    #[inline]
    pub(crate) fn known_cover_from_unit(&self, src: usize, target: usize, hidden: u32) -> i32 {
        if self.rule_version < 11 { return self.known_point_cover(self.units[src].pos, target, hidden); }
        if !self.any_large {
            return self.single_pair_cover(self.units[src].pos, self.units[target].pos, hidden, Some(src), Some(target));
        }
        self.known_cover_from_unit_multisquare(src, target, hidden)
    }

    #[cold]
    #[inline(never)]
    fn known_cover_from_unit_multisquare(&self, src: usize, target: usize, hidden: u32) -> i32 {
        if self.effective_token_size(src) == 1 && self.effective_token_size(target) == 1 {
            return self.single_pair_cover(self.units[src].pos, self.units[target].pos, hidden, Some(src), Some(target));
        }
        self.known_cover_squares(self.unit_cells(src), Some(src), target, hidden)
    }

    pub(crate) fn known_point_cover(&self, origin: Pos, target: usize, hidden: u32) -> i32 {
        if self.rule_version < 9 { return 0; }
        let pos = self.units[target].pos;
        let exclude_self = self.rule_version >= 30;
        let (walls, creatures) = self.grid.cover_rays(origin, pos, |p| {
            self.token_at(p).is_some_and(|u| hidden & (1 << u) == 0 && (!exclude_self || u != target))
        });
        if self.rule_version >= 31 && !self.clear_effect(origin, pos) {
            return 0;
        }
        if walls == 15 {
            let visible = if self.rule_version >= 11 { self.clear_effect(origin, pos) } else { self.clear_sight(origin, pos) };
            if !visible { return 0; }
        }
        if walls.count_ones() >= 3 { 5 }
        else if (walls | creatures).count_ones() >= 2 { 2 }
        else { 0 }
    }

    pub(crate) fn attack_ac(&self, origin: Pos, target: usize) -> i32 {
        self.armor_class(target) + self.cover_bonus_from(origin, target)
    }

    pub(crate) fn attack_ac_from_unit(&self, src: usize, target: usize) -> i32 {
        self.armor_class(target) + self.known_cover_from_unit(src, target, 0)
    }

    /// Annotate the roll at resolution, while the target, cover and reaction AC are known.
    pub(crate) fn describe_attack_cover(&self, roll: &mut Option<String>, target: usize, ac: i32, shield: bool) {
        if self.rule_version >= 10 {
            if let Some(text) = roll {
                let cover = ac - self.armor_class(target);
                let effective = ac + if shield { 5 } else { 0 };
                if cover > 0 {
                    text.push_str(&format!(" vs AC {effective} including cover +{cover}"));
                } else if self.rule_version >= 27 {
                    text.push_str(&format!(" vs AC {effective}"));
                }
            }
        }
    }

    pub(crate) fn save_cover(&self, origin: Pos, target: usize, ability: Ability) -> i32 {
        if ability == Ability::Dex { self.cover_bonus_from(origin, target) } else { 0 }
    }

    pub(crate) fn save_cover_from_unit(&self, src: usize, target: usize, ability: Ability) -> i32 {
        if ability == Ability::Dex { self.known_cover_from_unit(src, target, 0) } else { 0 }
    }

    pub(crate) fn point_save_cover(&self, origin: Pos, target: usize, ability: Ability) -> i32 {
        if ability == Ability::Dex { self.known_point_cover(origin, target, 0) } else { 0 }
    }

    pub(crate) fn clear_effect(&self, a: Pos, b: Pos) -> bool {
        if self.rule_version >= 31 {
            if a == b {
                return true;
            }
            if self.grid.is_wall(a.0, a.1)
                || self.grid.is_wall(b.0, b.1)
                || self.grid.corner_wall_grade(a, b) >= 4
            {
                return false;
            }
            return self.grid.los(a, b) || self.grid.wall_cover_mask(a, b) != 15;
        }
        if self.grid.los(a, b) { return true; }
        self.rule_version >= 9 && !self.grid.is_wall(a.0, a.1) && !self.grid.is_wall(b.0, b.1)
            && self.grid.wall_cover_mask(a, b) != 15
    }

    /// `Map.partial_wall_sight(a, b)` (reciprocal): a gap seen from either
    /// end. At Rule 31+, grade 4 (all 16 corner-to-corner rays wall-blocked)
    /// vetoes sight/effect before any quadrant-ray fallback.
    pub(crate) fn partial_wall_sight(&self, a: Pos, b: Pos) -> bool {
        if self.grid.is_wall(a.0, a.1) || self.grid.is_wall(b.0, b.1) {
            return false;
        }
        if self.rule_version >= 31 {
            return self.grid.corner_wall_grade(a, b) < 4;
        }
        self.grid.wall_cover_mask(a, b) != 15
            || self.grid.wall_cover_mask(b, a) != 15
            || self.grid.corner_wall_grade(a, b) < 4
    }

    /// Either creature can look through the same gap. An area has a fixed point of origin.
    pub(crate) fn clear_sight(&self, a: Pos, b: Pos) -> bool {
        if self.rule_version >= 31 {
            return a == b || self.partial_wall_sight(a, b);
        }
        self.clear_effect(a, b) || (self.rule_version >= 10 && self.clear_effect(b, a))
            || (self.rule_version >= 11 && !self.grid.is_wall(a.0, a.1) && !self.grid.is_wall(b.0, b.1)
                && self.grid.corner_wall_grade(a, b) < 4)
    }

    pub(crate) fn incorporeal(&self, u: usize) -> bool {
        self.rule_version >= 9 && self.units[u].t.incorporeal
    }

    #[inline]
    pub(crate) fn step_clears_corner(&self, u: usize, from: Pos, to: Pos) -> bool {
        if !self.any_large {
            return self.incorporeal(u) || self.grid.clears_corner(from, to);
        }
        self.step_clears_corner_multisquare(u, from, to)
    }

    #[cold]
    #[inline(never)]
    fn step_clears_corner_multisquare(&self, u: usize, from: Pos, to: Pos) -> bool {
        if self.incorporeal(u) {
            return true;
        }
        if self.units[u].t.token_size == 1 {
            return self.grid.clears_corner(from, to);
        }
        if from.0 == to.0 || from.1 == to.1 {
            return true;
        }
        // `clears_terrain_corner` calls `bidirectionally_passable(..., origin, None, allow_squeeze=False)`,
        // which checks `origin` as well as both orthogonal neighbors at full footprint size.
        (self.rule_version < 21 || self.footprint_terrain_clear(u, from))
            && self.footprint_terrain_clear(u, (to.0, from.1))
            && self.footprint_terrain_clear(u, (from.0, to.1))
    }

    pub(crate) fn shadow_can_hide(&self, u: usize) -> bool {
        let unit = &self.units[u];
        self.rule_version >= 9 && unit.t.shadow_stealth.is_some() && self.grid.light_level(unit.pos) < 2
    }

    /// `Map.passable(entity, x, y, battle, allow_squeeze)` at an explicit footprint side length `sz`.
    #[cold]
    #[inline(never)]
    pub(crate) fn passable_with_size(&self, u: usize, p: Pos, masked: u32, sz: u8) -> bool {
        if !self.footprint_terrain_clear_size(u, p, i32::from(sz)) {
            return false;
        }
        if self.incorporeal(u) {
            return true;
        }
        for c in UnitCells::new(p, sz) {
            if let Some(o) = self.token_at(c) {
                if (masked & (1 << o)) == 0 && !self.unit_can_pass_other(u, o) {
                    return false;
                }
            }
        }
        true
    }

    /// `movement.requires_squeeze(entity, x, y, map, battle)` (`rule_version >= 21`).
    #[cold]
    #[inline(never)]
    pub(crate) fn requires_squeeze(&self, u: usize, p: Pos) -> bool {
        let base = self.units[u].t.token_size;
        if self.rule_version < 21 || base <= 1 {
            return false;
        }
        !self.passable_with_size(u, p, 0, base) && self.passable_with_size(u, p, 0, base - 1)
    }

    /// `Map.passable(entity, x, y, battle, allow_squeeze = rule_version >= 21)`.
    #[inline]
    pub fn passable(&self, u: usize, p: Pos) -> bool {
        if !self.any_large {
            if self.incorporeal(u) { return self.grid.in_bounds(p.0, p.1); }
            if self.grid.is_wall(p.0, p.1) {
                return false;
            }
            if let Some(o) = self.token_at(p) {
                if o != u
                    && self.opposing(o, u)
                    && !self.units[o].incapacitated()
                    && !(self.creature_space_rules && self.units[o].t.size == "tiny")
                    && self.units[o].t.size_rank.abs_diff(self.units[u].t.size_rank) < 2
                {
                    return false;
                }
            }
            return true;
        }
        self.passable_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    fn passable_multisquare(&self, u: usize, p: Pos) -> bool {
        if self.units[u].t.token_size == 1 {
            if self.incorporeal(u) { return self.grid.in_bounds(p.0, p.1); }
            if self.grid.is_wall(p.0, p.1) {
                return false;
            }
            if let Some(o) = self.token_at(p) {
                if !self.unit_can_pass_other(u, o) {
                    return false;
                }
            }
            return true;
        }
        self.passable_ignoring_masked(u, p, 0)
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn passable_ignoring_masked(&self, u: usize, p: Pos, masked: u32) -> bool {
        let base = self.units[u].t.token_size;
        let sz = if self.rule_version >= 21 && base > 1 { base - 1 } else { base };
        self.passable_with_size(u, p, masked, sz)
    }

    /// `Map.placeable(entity, x, y, battle, squeeze = rule_version >= 21)`.
    #[inline]
    pub fn placeable(&self, u: usize, p: Pos) -> bool {
        if !self.any_large {
            if !self.passable(u, p) {
                return false;
            }
            return match self.token_at(p) {
                Some(o) => o == u,
                None => true,
            };
        }
        self.placeable_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    fn placeable_multisquare(&self, u: usize, p: Pos) -> bool {
        if self.units[u].t.token_size == 1 {
            if !self.passable_multisquare(u, p) {
                return false;
            }
            return match self.token_at(p) {
                Some(o) => o == u,
                None => true,
            };
        }
        self.placeable_ignoring_masked(u, p, 0)
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn placeable_with_size(&self, u: usize, p: Pos, masked: u32, sz: u8) -> bool {
        if !self.passable_with_size(u, p, masked, sz) {
            return false;
        }
        for c in UnitCells::new(p, sz) {
            if let Some(o) = self.token_at(c) {
                if o != u && (masked & (1 << o)) == 0 {
                    return false;
                }
            }
        }
        true
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn placeable_ignoring_masked(&self, u: usize, p: Pos, masked: u32) -> bool {
        let base = self.units[u].t.token_size;
        if self.rule_version < 21 || base <= 1 {
            return self.placeable_with_size(u, p, masked, base);
        }
        let squeeze = !self.passable_with_size(u, p, masked, base)
            && self.passable_with_size(u, p, masked, base - 1);
        let sz = if squeeze { base - 1 } else { base };
        self.placeable_with_size(u, p, masked, sz)
    }

    #[inline]
    fn difficult_occupant(&self, u: usize, o: usize) -> bool {
        o != u && !self.units[o].dead()
            && (!self.creature_space_rules || (!self.allies(u, o) && self.units[o].t.size != "tiny"))
    }

    /// Occupied or zone difficult terrain under the tape's ruleset (`Map.difficult_terrain`).
    #[inline]
    pub fn difficult(&self, u: usize, p: Pos) -> bool {
        if !self.any_large {
            if self.is_entangle_square(p) {
                return true;
            }
            return match self.token_at(p) {
                Some(o) => self.difficult_occupant(u, o),
                None => false,
            };
        }
        self.difficult_multisquare(u, p)
    }

    #[cold]
    #[inline(never)]
    fn difficult_multisquare(&self, u: usize, p: Pos) -> bool {
        if self.units[u].t.token_size == 1 {
            if self.is_entangle_square(p) {
                return true;
            }
            return match self.token_at(p) {
                Some(o) => self.difficult_occupant(u, o),
                None => false,
            };
        }
        self.difficult_ignoring_masked(u, p, 0)
    }

    #[cold]
    #[inline(never)]
    pub(crate) fn difficult_ignoring_masked(&self, u: usize, p: Pos, masked: u32) -> bool {
        for c in self.unit_cells_at(u, p) {
            if !self.grid.in_bounds(c.0, c.1) || self.unit_occupies(u, c) {
                continue;
            }
            if self.is_entangle_square(c) {
                return true;
            }
            if let Some(o) = self.token_at(c) {
                if (masked & (1 << o)) == 0 && self.difficult_occupant(u, o) {
                    return true;
                }
            }
        }
        false
    }

    /// `Battle.enemy_in_melee_range(source)`.
    pub fn enemy_in_melee_range(&self, s: usize) -> bool {
        for o in 0..self.units.len() {
            if o == s || !self.can_see(s, o) {
                continue;
            }
            let u = &self.units[o];
            if !u.conscious() {
                continue;
            }
            let Some(reach) = u.t.melee_ft else { continue };
            if reach <= 0 {
                continue;
            }
            // distance <= reach / feet_per_grid (float division)
            if self.opposing(s, o) && (self.dist(s, o) as f64) <= reach as f64 / 5.0 {
                return true;
            }
        }
        false
    }

    /// `UndeadArena.enemy_within(entity, squares)` / `GeneralArena.enemy_within` (anchor Chebyshev).
    pub fn enemy_within(&self, s: usize, squares: i32) -> bool {
        let (x, y) = self.units[s].pos;
        self.units.iter().enumerate().any(|(o, u)| {
            o != s
                && u.team != self.units[s].team
                && u.conscious()
                && (u.pos.0 - x).abs().max((u.pos.1 - y).abs()) <= squares
        })
    }

    /// Same component under the A* neighbour rule (a path exists).
    pub fn reachable(&self, a: Pos, b: Pos) -> bool {
        self.grid.reachable(a, b)
    }

    /// Cells counted as difficult terrain for `u`'s pathfinding.
    pub fn occupied_mask(&self, u: usize) -> Bits {
        let mut mask = Bits::new(self.grid.cells());
        for (i, o) in self.occ.iter().enumerate() {
            if let Some(o) = o {
                let o = *o as usize;
                if self.difficult_occupant(u, o) || (self.incorporeal(u) && o != u && !self.units[o].dead()) {
                    mask.set(i);
                }
            }
        }
        if !self.units[u].t.fly {
            let gt = self.gt();
            let r22 = self.rule_version >= 22;
            for obj in &self.objs {
                if !obj.ended {
                    match &obj.kind {
                        crate::effects::ObjKind::Entangle { squares, expires_at, .. }
                            if if r22 { gt <= *expires_at } else { gt < *expires_at } =>
                        {
                            for &(x, y) in squares {
                                if self.grid.in_bounds(x, y) {
                                    mask.set(self.grid.index(x, y));
                                }
                            }
                        }
                        crate::effects::ObjKind::SpikeGrowth { squares, expires_at }
                            if self.rule_version >= 37 && gt <= *expires_at =>
                        {
                            for &(x, y) in squares {
                                if self.grid.in_bounds(x, y) {
                                    mask.set(self.grid.index(x, y));
                                }
                            }
                        }
                        _ => {}
                    }
                }
            }
        }
        mask
    }

    // ------------------------------------------------------------------
    // Dice
    // ------------------------------------------------------------------

    /// `count` normal draws of d`sides`.
    pub fn roll_dice(&mut self, who: usize, tag: &str, count: i32, sides: i32) -> Vec<i32> {
        let mut out = Vec::with_capacity(count.max(0) as usize);
        for _ in 0..count {
            let v = self.trace.draw(&self.units[who].id, tag, sides, RollMode::Normal).one();
            out.push(v);
        }
        out
    }

    /// One d20 (or a 2-sample for advantage/disadvantage), returning `(selected_face, raw_draw)`.
    pub(crate) fn roll_d20_raw(&mut self, who: usize, tag: &str, mode: RollMode) -> (i32, crate::tape::DrawVal) {
        let v = self.trace.draw(&self.units[who].id, tag, 20, mode);
        let face = match mode {
            RollMode::Normal => v.one(),
            RollMode::Advantage => {
                let [a, b] = v.pair();
                a.max(b)
            }
            RollMode::Disadvantage => {
                let [a, b] = v.pair();
                a.min(b)
            }
        };
        (face, v)
    }

    /// One d20 (or a 2-sample for advantage/disadvantage). Returns the
    /// selected face (`_sum_rolls`: max for advantage, min for disadvantage).
    pub fn roll_d20(&mut self, who: usize, tag: &str, mode: RollMode) -> i32 {
        self.roll_d20_raw(who, tag, mode).0
    }

    /// `Entity.save_throw(save, battle, opts={'dc': dc})` returning `(total, formatted_roll)`.
    pub(crate) fn save_throw_fmt(&mut self, u: usize, ab: Ability) -> (i32, String) {
        self.save_throw_disadvantage(u, ab, false)
    }

    pub(crate) fn save_throw_disadvantage(&mut self, u: usize, ab: Ability, disadvantage: bool) -> (i32, String) {
        self.save_throw_with_cover(u, ab, disadvantage, 0)
    }

    /// `Entity._roll_save_throw` auto-fail: Paralyzed creatures fail Strength
    /// and Dexterity saves; rule 26 adds Unconscious (SRD 5.2.1 p. 191; the
    /// engine models no Petrified or Stunned creature).
    #[inline]
    pub(crate) fn auto_fails_save(&self, u: usize, ab: Ability) -> bool {
        matches!(ab, Ability::Str | Ability::Dex)
            && (self.units[u].has(St::Paralyzed)
                || (self.rule_version >= 26 && self.units[u].has(St::Unconscious))
                || (self.rule_version >= 35 && self.units[u].has(St::Stunned)))
    }

    pub(crate) fn save_throw_with_cover(&mut self, u: usize, ab: Ability, disadvantage: bool, cover: i32) -> (i32, String) {
        self.save_throw_ex(u, ab, disadvantage, cover, false, false, false)
    }

    pub(crate) fn save_throw_ex(
        &mut self,
        u: usize,
        ab: Ability,
        disadvantage: bool,
        cover: i32,
        is_magical: bool,
        is_charmed: bool,
        extra_adv: bool,
    ) -> (i32, String) {
        if self.auto_fails_save(u, ab) {
            // `DieRoll.roll("1")` -> `DieRoll([1], 0, 0)` -> `describe() == "0"`, `result() == 1`
            return (1, "0 = 1".to_string());
        }
        let m = self.units[u].save_mod(ab) + cover;
        // Rage: Advantage on Strength saves; Danger Sense: on Dexterity saves
        // unless Incapacitated (2024); Magic Resistance: on saves vs spells &
        // magical effects; Fey Ancestry: on saves vs Charmed.
        let adv_rage = ab == Ability::Str && self.is_raging(u);
        let adv_danger = ab == Ability::Dex && self.units[u].t.danger_sense && !self.units[u].incapacitated();
        let adv_dodge = ab == Ability::Dex && self.rule_version >= 6 && self.benefits_from_dodge(u);
        let adv_mr = is_magical && self.units[u].t.magic_resistance;
        let adv_fey = is_charmed && self.units[u].t.fey_ancestry;
        let adv_beacon = ab == Ability::Wis && self.has_effect(u, EffKey::BeaconOfHope);
        let adv = adv_rage || adv_danger || adv_dodge || adv_mr || adv_fey || adv_beacon || extra_adv;
        // Heightened Spell: the first opponent of the caster to save rolls
        // with Disadvantage (`metamagic.heightened_disadvantage`).
        // Restrained: Disadvantage on Dexterity saving throws.
        let dis_restrained = ab == Ability::Dex && self.is_restrained(u);
        let mut dis_heightened = false;
        let mut dis = disadvantage || dis_restrained;
        if let Some((caster, explicit, used)) = self.heightened {
            let matches = match explicit {
                Some(ht) => u == ht,
                None => !used && caster != u && self.opposing(caster, u),
            };
            if matches {
                self.heightened = Some((caster, explicit, true));
                dis = true;
                dis_heightened = true;
            }
        }
        let mode = Fight::mode_of(adv, dis);
        let (face, dv) = self.roll_d20_raw(u, ab.save_tag(), mode);
        let mut total = face + m;
        let bless = if self.has_effect(u, EffKey::Bless) {
            let b = self.roll_dice(u, "bless", 1, 4)[0];
            total += b;
            Some(b)
        } else {
            None
        };
        let fmt = if self.web_events.is_some() {
            let mut s = crate::web_events::fmt_d20_roll(dv, mode, m, bless);
            if self.rule_version >= 27 && (adv || dis) {
                let mut adv_reasons: Vec<&'static str> = Vec::new();
                if adv_mr { adv_reasons.push("Magic Resistance"); }
                if adv_fey { adv_reasons.push("Fey Ancestry"); }
                if adv_rage { adv_reasons.push("Rage"); }
                if adv_danger { adv_reasons.push("Danger Sense"); }
                if adv_dodge { adv_reasons.push("Dodge"); }
                if adv_beacon { adv_reasons.push("Beacon of Hope"); }
                if extra_adv { adv_reasons.push("in combat"); }
                let mut dis_reasons: Vec<&'static str> = Vec::new();
                if dis_heightened { dis_reasons.push("Heightened Spell"); }
                if dis_restrained { dis_reasons.push("Restrained"); }
                if disadvantage { dis_reasons.push("trait"); }
                let mut parts: Vec<String> = Vec::new();
                if !adv_reasons.is_empty() {
                    parts.push(format!("Advantage from {}", adv_reasons.join(", ")));
                }
                if !dis_reasons.is_empty() {
                    parts.push(format!("Disadvantage from {}", dis_reasons.join(", ")));
                }
                if !parts.is_empty() {
                    if adv && dis {
                        parts.push("the two cancel".to_string());
                    }
                    s.push_str(&format!(" [{}]", parts.join("; ")));
                }
            }
            s
        } else {
            String::new()
        };
        (total, fmt)
    }

    /// Saving throw against a known `dc`, triggering automatic post-failure
    /// Bardic Inspiration (SRD 5.2.1, rules v18+) when rolling the die's max
    /// can turn the failure into a success.
    #[allow(clippy::too_many_arguments)]
    pub fn save_with_dc(
        &mut self,
        u: usize,
        ab: Ability,
        dc: i32,
        disadvantage: bool,
        cover: i32,
        is_magical: bool,
        is_charmed: bool,
        extra_adv: bool,
    ) -> (i32, String) {
        let auto_fail = self.auto_fails_save(u, ab);
        let (mut total, mut fmt) = self.save_throw_ex(u, ab, disadvantage, cover, is_magical, is_charmed, extra_adv);
        if self.rule_version >= 18 && !auto_fail && total < dc {
            if let Some((bi_roll, new_total)) = self.try_bardic_inspiration(u, total, dc, "saving throw") {
                total = new_total;
                if self.web_events.is_some() {
                    fmt.push_str(&format!(" + Bardic Inspiration({bi_roll}) = {new_total}"));
                }
            }
        }
        (total, fmt)
    }

    /// `Entity.save_throw(save, battle, opts={'dc': dc})` for the scenario's
    /// creatures; returns the total.
    pub fn save_throw(&mut self, u: usize, ab: Ability) -> i32 {
        self.save_throw_fmt(u, ab).0
    }

    // ------------------------------------------------------------------
    // Setup and turn loop
    // ------------------------------------------------------------------

    /// `Battle.start()` initiative roll + combat order setup (shared with `WebArena::start`).
    pub(crate) fn roll_initiative(&mut self) {
        self.sync_sight_grid();
        self.started = true;
        self.turn_idx = 0;
        for u in 0..self.units.len() {
            if self.units[u].dead() {
                continue;
            }
            let (init_adv, init_bonus, dex) = {
                let t = &self.units[u].t;
                (t.init_adv, t.init_bonus, t.abil[1])
            };
            let mode = if init_adv { RollMode::Advantage } else { RollMode::Normal };
            let face = self.roll_d20(u, "initiative", mode);
            let total = face + plus_string_modifier_init(init_bonus);
            self.units[u].initiative = total as f64 + dex as f64 / 100.0;
            self.emit_web(crate::web_events::WebEv::Initiative { u, roll_total: total });
            self.r35_offer_uncanny_metabolism(u);
        }
        let mut order: Vec<usize> = (0..self.units.len()).filter(|&u| !self.units[u].dead()).collect();
        // sorted(..., key=initiative, reverse=True): stable for ties.
        order.sort_by(|&a, &b| self.units[b].initiative.partial_cmp(&self.units[a].initiative).unwrap());
        self.order = order;
    }

    /// `Arena.start`: `Battle.add` in roster order, `Battle.start` (initiative),
    /// then `_open_turn`.
    pub fn start(&mut self) {
        if self.trace.on() {
            self.trace.emit(Ev::Start {});
        }
        self.roll_initiative();
        self.open_turn();
        // `Arena.start` returns `_state()`, which builds the first actor's
        // candidates (its spell list creates lazily registered pools).
        let cur = self.current();
        if self.units[cur].t.caster.is_some() && !self.units[cur].incapacitated() && !self.finished {
            self.units[cur].pools_init = true;
        }
        if self.trace.on() {
            let st = self.digest();
            self.trace.emit(Ev::State(st));
        }
    }

    /// `GeneralArena._can_take_turn`: a turned or lured creature still gets its turn.
    pub fn can_take_turn(&mut self, u: usize) -> bool {
        if !self.units[u].conscious() {
            return false;
        }
        !self.units[u].incapacitated() || self.can_flee(u) || self.can_lure_move(u)
    }

    /// Single iteration of `_open_turn` (shared between `Fight::open_turn` and `WebArena::open_turn_loop`).
    pub(crate) fn open_turn_step(&mut self) -> (usize, bool) {
        self.skip_dead_turns();
        let actor = self.current();
        self.start_turn();
        if self.can_take_turn(actor) {
            self.reset_turn(actor);
            if self.can_take_turn(actor) {
                return (actor, true);
            }
        }
        (actor, false)
    }

    /// `UndeadArena._open_turn`.
    fn open_turn(&mut self) {
        while !self.finish_if_needed() {
            let (actor, ready) = self.open_turn_step();
            if ready {
                self.emit_web(crate::web_events::WebEv::TurnBegins { u: actor, round: self.round });
                return;
            }
            self.emit_web(crate::web_events::WebEv::TurnSkipped { u: actor, round: self.round });
            self.end_and_next_turn();
        }
    }

    /// `Arena._finish_if_needed`.
    pub fn finish_if_needed(&mut self) -> bool {
        let mut teams = [false; 2];
        for u in &self.units {
            if u.conscious() {
                teams[u.team as usize] = true;
            }
        }
        if teams[0] && teams[1] {
            return false;
        }
        if !self.finished {
            self.finished = true;
            self.winner = if teams[0] {
                Some(0)
            } else if teams[1] {
                Some(1)
            } else {
                None
            };
            if self.started {
                self.battle_end_turn();
                self.next_turn();
            }
        }
        true
    }

    /// `Battle.skip_dead_turns`.
    fn skip_dead_turns(&mut self) {
        for _ in 0..self.order.len() {
            let current = self.current();
            if self.rule_version >= 34 && self.is_controlled_steed(current) {
                self.advance_turn_index();
                continue;
            }
            if !self.units[current].dead() {
                return;
            }
            if self.rule_version >= 26 {
                // The dead creature's turn never starts: its Sap markers,
                // Dodge and Disengage end here (`Battle.skip_dead_turns`).
                self.expire_mastery(current);
                self.units[current].dodge = false;
                self.units[current].disengage = false;
            }
            self.advance_turn_index();
        }
    }

    /// `Battle._advance_turn_index`.
    fn advance_turn_index(&mut self) {
        self.turn_idx += 1;
        if self.turn_idx >= self.order.len() {
            self.turn_idx = 0;
            self.round += 1;
        }
    }

    /// `Battle.battle_ends`.
    fn battle_ends(&self) -> bool {
        let mut teams = [false; 2];
        for &u in &self.order {
            if self.units[u].conscious() {
                teams[self.units[u].team as usize] = true;
            }
        }
        !(teams[0] && teams[1])
    }

    /// `Battle.next_turn`.
    fn next_turn(&mut self) {
        if self.started && self.battle_ends() {
            self.started = false;
            return;
        }
        self.advance_turn_index();
    }

    /// `Battle.start_turn`: lapsed conditions end before and after the
    /// start-of-turn processing (`timed_conditions`, N20-046).
    fn start_turn(&mut self) {
        self.expire_timed_conditions();
        self.start_turn_inner();
        self.expire_timed_conditions();
    }

    /// `Battle._start_turn`.
    fn start_turn_inner(&mut self) {
        let u = self.current();
        // the observation's trail of this turn (no rule reads it)
        let here = self.units[u].pos;
        self.units[u].turn_start_pos = here;
        if self.rule_version >= 29 { self.r29_start_of_turn(u); }
        if self.rule_version >= 35 { self.r35_on_unit_turn_start(u); }
        self.units[u].trail.clear();
        self.units[u].trail.push(here);
        if self.trace.on() {
            self.trace.emit(Ev::Turn { who: self.units[u].id.clone(), round: self.round });
        }
        self.turns += 1;
        if (8..26).contains(&self.rule_version) { self.units[u].dodge = false; }
        if self.units[u].unconscious()
            && !self.units[u].has(St::Stable)
            && (self.rule_version < 32 || self.units[u].hp <= 0)
        {
            self.death_saving_throw(u);
        }
        if self.units[u].dead() {
            return;
        }
        // expire_until_next_turn: Stench poisoning ends, Command becomes due.
        self.units[u].stench_poison.clear();
        let due: Vec<u32> = std::mem::take(&mut self.units[u].until_next_turn);
        for obj in due {
            if !self.objs[obj as usize].ended {
                if let crate::effects::ObjKind::Command { due, .. } = &mut self.objs[obj as usize].kind {
                    *due = true;
                }
            }
        }
        if self.rule_version >= 26 {
            // Rule 26 (`Battle._start_turn`): the Sap markers it applied end
            // for every creature, and Dodge/Disengage end at the start of
            // its turn even when it cannot act (after the death save, so a
            // creature that dies on it keeps them until its turn is skipped).
            self.expire_mastery(u);
            self.units[u].dodge = false;
            self.units[u].disengage = false;
        }
        // an unconscious creature gets no reset_turn, so its start-of-turn
        // hooks fire here (Shield, Ray of Frost, Guiding Bolt end on time)
        if self.units[u].unconscious() {
            self.barbarian_start_of_turn(u);
            self.resolve_trigger(u, HookEv::StartOfTurn);
            // and the weapon-mastery markers it applied end (N20-032)
            if self.rule_version < 26 {
                self.expire_mastery(u);
            }
        }
        self.stench_start_of_turn(u);
        self.vile_appearance_start_of_turn(u);
        self.expire_charms_on_turn_start(u);
        self.roll_recharges(u);
        self.prune_invalid_grapples(u);
        let grapplers: Vec<usize> = self.units[u].grappled_by.iter().map(|&(g, _)| g).collect();
        for g in grapplers {
            self.prune_invalid_grapples(g);
        }
    }

    /// `StenchEffect.start_of_turn`: a CON save against each living ghast
    /// within 5 ft (map order); failure poisons until the start of our next
    /// turn, success makes us immune to that ghast.
    fn stench_start_of_turn(&mut self, u: usize) {
        if self.units[u].dead() {
            return;
        }
        let pos = self.units[u].pos;
        let sources: Vec<usize> = (0..self.units.len())
            .filter(|&o| {
                o != u
                    && self.units[o].t.stench_dc.is_some()
                    && !self.units[o].dead()
                    && self.square_distance(self.units[o].pos, pos) * 5 <= 5
                    // Rule 26: an Emanation stops at Total Cover (SRD 5.2.1 p. 177).
                    && (self.rule_version < 26 || self.emanation_reaches(o, u))
            })
            .collect();
        if sources.is_empty() || self.units[u].t.immune_poisoned {
            return;
        }
        for src in sources {
            if self.units[u].stench_immune.contains(&src) {
                continue;
            }
            let dc = self.units[src].t.stench_dc.unwrap_or(10);
            let total = self.save_with_dc(u, Ability::Con, dc, false, 0, false, false, false).0;
            let passed = total >= dc;
            if passed {
                self.units[u].stench_immune.push(src);
            } else {
                self.units[u].stench_poison.push(src);
            }
            self.emit_web(crate::web_events::WebEv::StenchSave { source: src, victim: u, victim_pos: pos, total, dc, passed });
        }
    }

    /// `Entity.reset_turn` (+ PlayerCharacter first-turn bonus, which is 0 here).
    pub(crate) fn reset_turn(&mut self, u: usize) {
        let speed = self.speed_of(u);
        let unit = &mut self.units[u];
        unit.action = 1;
        unit.bonus = 1;
        unit.reaction = 1;
        unit.movement = speed;
        unit.action_surge_flag = false;
        unit.last_slot_turn = None;
        unit.dodge = false;
        unit.disengage = false;
        unit.ma_started = false;
        unit.two_weapon = false;
        unit.cleave = None;
        unit.cleave_used = false;
        unit.extra_attacks_remaining = 0;
        unit.tactical_shift_movement = 0;
        unit.movement_used_ft = 0;
        unit.steady_aim_adv = false;
        unit.steady_aim_zero_speed = false;
        unit.cunning_strike_withdraw_ft = 0;
        unit.two_weapon_atk = None;
        unit.nick_used = false;
        unit.light_extra_attack_used = false;
        self.expire_mastery(u);
        if self.rule_version >= 33 {
            self.expire_help_by(u);
            self.clear_ready_action(u);
        }
        self.check_flesh_golem_berserk(u);
        // the barbarian's hook is its first start-of-turn hook
        self.barbarian_start_of_turn(u);
        self.resolve_trigger(u, HookEv::StartOfTurn);
        self.cleanup_effects(u);
        if self.rule_version >= 34 {
            self.r34_reset_controlled_steed(u);
        }
        let unit = &mut self.units[u];
        if unit.t.pc && !unit.first_turn_taken {
            unit.first_turn_taken = true;
        }
        if !unit.t.multiattack.is_empty() {
            let mut groups: Vec<(i32, Vec<&'static str>)> = Vec::new();
            for a in &unit.t.attacks {
                if let Some(g) = a.multiattack_group {
                    match groups.iter_mut().find(|(k, _)| *k == g) {
                        Some(e) => e.1.push(a.name),
                        None => groups.push((g, vec![a.name])),
                    }
                }
            }
            // Innate spells named in multiattack (e.g. Dryad Charm Monster) join group 1.
            if let Some(caster) = unit.t.caster.as_ref() {
                for &sp in &caster.spells {
                    let key = sp.key();
                    if unit.t.multiattack.iter().any(|c| c.contains(&key)) {
                        match groups.iter_mut().find(|(k, _)| *k == 1) {
                            Some(e) => {
                                if !e.1.contains(&key) {
                                    e.1.push(key);
                                }
                            }
                            None => groups.push((1, vec![key])),
                        }
                    }
                }
            }
            unit.ma_combos = unit.t.multiattack.clone();
            unit.ma_groups = groups;
            self.narrow_multiattack(u, None);
        }
    }

    /// Populate multiattack state for unit `u` from its current template
    /// (used both at start of turn and mid-turn after Wild Shape into a
    /// beast with Multiattack such as Black Bear or Ape).
    pub(crate) fn populate_multiattack_state(&mut self, u: usize) {
        let unit = &mut self.units[u];
        unit.ma_groups.clear();
        unit.ma_combos.clear();
        unit.ma_started = false;
        if !unit.t.multiattack.is_empty() {
            let mut groups: Vec<(i32, Vec<&'static str>)> = Vec::new();
            for a in &unit.t.attacks {
                if let Some(g) = a.multiattack_group {
                    match groups.iter_mut().find(|(k, _)| *k == g) {
                        Some(e) => e.1.push(a.name),
                        None => groups.push((g, vec![a.name])),
                    }
                }
            }
            unit.ma_combos = unit.t.multiattack.clone();
            unit.ma_groups = groups;
            self.narrow_multiattack(u, None);
        }
    }

    /// `weapon_mastery.expire_mastery_start_of_turn`: the Sap markers this
    /// creature applied end ("before the start of your next turn"), whatever
    /// the creature hit (every creature in the battle, dead or alive).
    fn expire_mastery(&mut self, u: usize) {
        for o in 0..self.units.len() {
            if self.units[o].sap == Some(u) {
                self.units[o].sap = None;
                self.notes.sap_expired += 1;
            }
            if self.rule_version >= 28 && self.units[o].mastery_slow_from == Some(u) {
                self.units[o].mastery_slow_from = None;
            }
        }
    }

    /// `Battle.end_turn`.
    fn battle_end_turn(&mut self) {
        self.scorching_rays = None;
        let current = self.current();
        if self.rule_version >= 29 { self.r29_end_of_turn(current); }
        self.units[current].champion_movement = 0;
        // `extra_attacks_remaining` resets in `reset_turn` (Natural20 `battle.py:846`), not `end_turn`.
        self.units[current].tactical_shift_movement = 0;
        if self.rule_version >= 8 && !self.units[current].dead() && self.units[current].t.size != "tiny" {
            let size_rank = |size: &str| ["tiny", "small", "medium", "large", "huge", "gargantuan"].iter().position(|&s| s == size);
            let actor = &self.units[current];
            if self.units.iter().enumerate().any(|(i, other)| i != current && actor.riding != Some(i)
                && !other.dead() && other.pos == actor.pos
                && size_rank(other.t.size) >= size_rank(actor.t.size)) {
                self.knock_prone(current);
            }
        }
        // before the end-of-turn effects: a cleric Incapacitated only for its
        // own turn (Command) still ends its turns
        self.expire_timed_conditions();
        self.end_turn_rule28(current);
        if let Some(steed) = self.riding_controlled(current) {
            self.resolve_trigger(steed, HookEv::EndOfTurn);
            self.source_fear_end_of_turn(steed);
        }
        // `current.resolve_trigger('end_of_turn')`: timed conditions end at the
        // end of the bearer's next turn (one skipped if applied on its own turn).
        let u = self.current();
        let unit = &mut self.units[u];
        if !unit.paralysis.is_empty() {
            let before = unit.paralysis.len();
            let mut kept = Vec::new();
            for &skip in &unit.paralysis {
                if skip {
                    kept.push(false);
                }
            }
            let ended = kept.len() < before;
            unit.paralysis = kept;
            if ended && unit.paralysis.is_empty() {
                unit.remove_status(St::Paralyzed);
            }
        }
        // the barbarian's end-of-turn hook comes first (registered at load)
        let pos = self.units[u].pos;
        if self.incorporeal(u) && self.grid.is_wall(pos.0, pos.1) {
            let damage = self.roll_dice(u, "incorporeal_movement", 1, 10)[0];
            let before = self.web_events.as_ref().map(Vec::len);
            let applied = self.take_damage(u, damage, Dmg::Force, false, None, None);
            if self.rule_version >= 10 {
                if let (Some(index), Some(events)) = (before, &mut self.web_events) {
                    events.insert(index, crate::web_events::WebEv::IncorporealDamage {
                        target: u, roll: damage, applied: applied.unwrap_or(0), round: self.round,
                    });
                }
            }
        }
        self.barbarian_end_of_turn(u);
        self.resolve_trigger(u, HookEv::EndOfTurn);
        // `SourceTurnExpiry.end_of_turn` hooks on this creature: the fear it
        // caused ends at the end of its next turn
        self.source_fear_end_of_turn(u);
        if self.is_lured(u) {
            self.repeat_lure_save(u);
        }
    }

    /// `Battle.end_turn` + `Battle.next_turn` (shared with `WebArena`).
    pub(crate) fn end_and_next_turn(&mut self) {
        self.battle_end_turn();
        self.next_turn();
    }

    /// `Arena._end_turn`.
    pub(crate) fn arena_end_turn(&mut self) {
        if self.trace.on() {
            let who = self.units[self.current()].id.clone();
            self.trace.emit(Ev::EndTurn { who });
        }
        self.end_and_next_turn();
        self.open_turn();
        if self.trace.on() {
            let st = self.digest();
            self.trace.emit(Ev::State(st));
        }
    }

    /// `UndeadArena.advance(autoplay=True)`.
    pub fn advance(&mut self) {
        let actor = self.current();
        let mut n = 0;
        while n < 24 || self.pending_rays(actor).is_some() {
            n += 1;
            if self.finished || !self.can_take_turn(actor) {
                break;
            }
            let Some(action) = self.move_for(actor) else { break };
            self.execute(action);
        }
        if !self.finished {
            self.arena_end_turn();
        }
    }

    /// `run_fight`: advance until the fight ends or the round cap.
    pub fn run(&mut self) {
        self.start();
        while !self.finished && self.round < self.max_rounds {
            self.advance();
        }
        if self.trace.on() {
            self.trace.emit(Ev::End {
                winner: if self.finished { self.winner.map(|t| team_name(t).to_string()) } else { None },
                finished: self.finished,
                round: self.round,
                turns: 0,
                decisions: 0,
                wall_s: 0.0,
                tally: serde_json::Value::Null,
                ext: None,
            });
        }
    }

    /// `UndeadArena._execute` -> `Battle.execute_action` + `_finish_if_needed`.
    pub fn execute(&mut self, act: Act) {
        debug_assert!(act != Act::EndTurn, "End Turn is not an action");
        let src = self.current();
        if self.trace.on() {
            let desc = self.describe(src, &act);
            self.trace.emit(Ev::Act { who: self.units[src].id.clone(), a: desc });
        }
        self.decisions += 1;
        self.execute_action(src, &act);
        self.finish_if_needed();
        if self.trace.on() {
            let st = self.digest();
            self.trace.emit(Ev::State(st));
        }
    }

    /// `Battle.execute_action` (resolve + commit) with Rule 33 checkpoint-replay support.
    pub fn execute_action(&mut self, src: usize, act: &Act) {
        if self.rule_version >= 33 && self.web_human_reactions && self.pending_checkpoint.is_none() {
            let mut snap = self.clone();
            snap.pending_checkpoint = None;
            self.execute_action_inner(src, act);
            if self.pending_decision.is_some() {
                self.pending_checkpoint = Some(Box::new(crate::reactions::FightCheckpoint {
                    fight_before: Box::new(snap),
                    actor: src,
                    act: act.clone(),
                    resolved_replies: Vec::new(),
                }));
            }
            return;
        }
        self.execute_action_inner(src, act);
    }

    pub(crate) fn execute_action_inner(&mut self, src: usize, act: &Act) {
        let was_unseen_before_act: Vec<bool> = if self.rule_version >= 33 {
            self.units.iter().map(|u| u.hidden() || u.invisible()).collect()
        } else {
            Vec::new()
        };
        self.last_attack_target = None;
        if !matches!(act, Act::Move(_)) {
            self.units[src].champion_movement = 0;
            if !matches!(act, Act::SecondWind) {
                self.units[src].tactical_shift_movement = 0;
            }
        }
        // `Battle.commit` -> `lapse_cleave_window`: any action of the wielder
        // other than the Cleave closes its window
        if !matches!(act, Act::Cleave { .. }) {
            self.lapse_cleave(src);
        }
        if !matches!(act, Act::CunningStrikeWithdraw(_)) && self.rule_version >= 28 {
            self.units[src].cunning_strike_withdraw_ft = 0;
        }
        match act {
            Act::Move(path) => self.do_move(src, path),
            Act::Attack { atk, target, reaction } => {
                self.do_attack(src, *atk, *target, *reaction);
                self.note_noise(src);
            }
            Act::BlindAttack { atk, square, .. } => {
                self.do_blind_attack(src, *atk, *square);
                self.note_noise(src);
            }
            Act::Dash => {
                let s = self.speed_of(src);
                let u = &mut self.units[src];
                u.movement += s;
                u.action -= 1;
            }
            Act::Disengage => {
                let u = &mut self.units[src];
                u.disengage = true;
                u.action -= 1;
            }
            Act::Dodge => {
                let eligible = self.rule_version < 16
                    || (!self.units[src].incapacitated()
                        && !self.units[src].is_grappled()
                        && self.speed_of(src) > 0);
                let u = &mut self.units[src];
                u.dodge = eligible;
                u.action = (u.action - 1).max(0);
            }
            Act::Stand => {
                // `StandAction.apply`: stand(), then consume half the speed
                self.notes.stands += 1;
                self.units[src].remove_status(St::Prone);
                let cost = self.speed_of(src) / 2;
                let u = &mut self.units[src];
                u.movement = (u.movement - cost).max(0);
            }
            Act::SecondWind => {
                let die = self.units[src].t.second_wind_die;
                let rolls = self.roll_dice(src, "second_wind", die.count, die.sides);
                let amount: i32 = rolls.iter().sum::<i32>() + die.modifier;
                let pos = self.units[src].pos;
                let hp_before = self.units[src].hp;
                self.units[src].second_wind_count -= 1;
                self.heal(src, amount);
                let healed = (self.units[src].hp - hp_before).max(0);
                let u = &mut self.units[src];
                u.bonus = (u.bonus - 1).max(0);
                if self.rule_version >= 23
                    && self.units[src].t.tactical_shift
                    && !self.units[src].incapacitated()
                    && !self.units[src].is_grappled()
                {
                    let sp = self.speed_of(src);
                    if sp >= 10 {
                        self.units[src].tactical_shift_movement = sp / 2;
                    }
                }
                if self.web_events.is_some() {
                    let roll_fmt = crate::web_events::fmt_dice_roll(die.sides, &rolls, die.modifier, false, amount);
                    self.emit_web(crate::web_events::WebEv::SecondWind { u: src, pos, roll_fmt, healed });
                }
            }
            Act::ActionSurge => {
                let u = &mut self.units[src];
                u.action_surge_count -= 1;
                u.action += 1;
                u.action_surge_flag = true;
            }
            Act::DisengageBonus => {
                // `DisengageAction.apply`: `do_disengage`, a bonus action
                self.notes.disengage_bonus += 1;
                let u = &mut self.units[src];
                u.disengage = true;
                u.bonus = (u.bonus - 1).max(0);
            }
            Act::HideBonus => self.do_hide(src),
            Act::Rage => self.do_rage(src),
            Act::ExtendRage => self.do_extend_rage(src),
            Act::RecklessAttack => {
                // `RecklessAttackAction.apply`: no cost
                self.notes.reckless += 1;
                self.units[src].reckless = true;
            }
            Act::Cleave { atk, target } => {
                self.notes.cleaves += 1;
                self.do_attack_ex(src, *atk, *target, false, true);
                self.note_noise(src);
            }
            Act::Spell(c) => {
                self.do_spell(src, c);
                self.note_noise(src);
            }
            Act::FirstAid { target } => self.do_first_aid(src, *target),
            Act::EscapeGrapple { target } => self.do_escape_grapple(src, *target),
            Act::BreakFree { target } => self.do_break_free(src, *target),
            Act::DropGrapple { target } => self.release_grapple(src, *target),
            Act::NpcAreaAbility { idx, target } => {
                self.do_npc_area_ability(src, *idx, *target);
                self.note_noise(src);
            }
            Act::NpcTeleport { idx, dest } => self.do_npc_teleport(src, *idx, *dest),
            Act::LuringSong => {
                self.do_luring_song(src);
                self.note_noise(src);
            }
            Act::NpcVanish => self.do_npc_vanish(src),
            Act::BardicInspiration { target } => self.do_bardic_inspiration(src, *target),
            Act::FontOfInspiration { level } => self.do_font_of_inspiration(src, *level),
            Act::ShakeAwake { target } => { if self.rule_version >= 29 { self.r29_wake_sleep(*target); } self.do_shake_awake(src, *target); }
            Act::DashBonus => self.do_dash_bonus(src),
            Act::SteadyAim => self.do_steady_aim(src),
            Act::AdrenalineRush => self.do_adrenaline_rush(src),
            Act::TwoWeaponAttack { atk, target, nick } => {
                self.do_attack_r28(src, *atk, *target, false, false, Some(*nick), None);
                self.note_noise(src);
            }
            Act::CunningStrikeAttack { atk, target, strike } => {
                self.do_attack_r28(src, *atk, *target, false, false, None, Some(*strike));
                self.note_noise(src);
            }
            Act::CunningStrikeWithdraw(path) => self.do_cunning_strike_withdraw(src, path),
            Act::FirstAidBonus { target } => self.do_first_aid_bonus(src, *target),
            Act::WildShape { form_idx } => self.do_wild_shape(src, *form_idx),
            Act::RevertWildShape => self.do_revert_wild_shape(src, true),
            Act::LandsAid { center, damage_targets, heal_target } => self.do_lands_aid(src, *center, damage_targets, *heal_target),
            Act::LayOnHands { target, heal, cure_poison } => self.do_lay_on_hands(src, *target, *heal, *cure_poison),
            Act::DivineSense => self.do_divine_sense(src),
            Act::SacredWeaponAttack { atk, target, choice } => {
                if self.r34_activate_or_validate_sacred_weapon(src, *atk, *target, *choice) {
                    self.do_attack_inner(src, *atk, *target, false, false, None, None, None, Some(*choice), None);
                }
            }
            Act::DismissSacredWeapon => self.r34_end_sacred_weapon(src),
            Act::FindSteed { kind, pos, level, free } => self.do_find_steed(src, *kind, *pos, *level, *free),
            Act::MountSteed { steed } => self.r34_mount_steed(src, *steed),
            Act::DismountSteed { pos } => self.r34_dismount_steed(src, *pos),
            Act::MoveSteed { .. } | Act::SteedDash | Act::SteedDisengage | Act::SteedDodge => self.r34_command_steed(src, act),
            Act::SteedHeal { .. } | Act::SteedGlare { .. } | Act::SteedFeyStep { .. } => self.r34_steed_bonus(src, act),
            Act::MartialArtsUnarmed { target } => self.r35_do_martial_arts_unarmed(src, *target),
            Act::FlurryOfBlows { target } => self.r35_do_flurry_of_blows(src, *target),
            Act::PatientDefenseDisengage => self.r35_do_patient_defense(src, false),
            Act::PatientDefenseDodge => self.r35_do_patient_defense(src, true),
            Act::StepOfTheWindDash => self.r35_do_step_of_the_wind(src, false),
            Act::StepOfTheWindDisengageDash => self.r35_do_step_of_the_wind(src, true),
            Act::UncannyMetabolism => self.r35_apply_uncanny_metabolism(src),
            Act::HexTransfer { target } => self.r36_exec_hex_transfer(src, *target),
            Act::MoveHuntersMark { target } => self.r37_exec_move_hm(src, *target),
            Act::HordeBreakerAttack { atk, target } => {
                self.r37_in_horde_breaker = true;
                self.do_attack(src, *atk, *target, false);
                self.r37_in_horde_breaker = false;
                self.note_noise(src);
            }
            Act::EnsnaringStrike { .. }
            | Act::DeflectAttacksReaction
            | Act::DeflectAttacksRedirect { .. }
            | Act::OpenHandChoice { .. }
            | Act::StunningStrikeChoice => {}
            Act::MagicWeapon { holder, weapon, level, free } => {
                self.r34_cast_magic_weapon(src, *holder, *weapon, *level, *free);
            }
            Act::WildResurgence { to_spell_slot, slot_level } => self.do_wild_resurgence(src, *to_spell_slot, *slot_level),
            Act::ProduceFlameThrow { target } => self.do_produce_flame_throw(src, *target),
            Act::CallLightningBolt { center } => self.do_call_lightning_bolt(src, *center),
            Act::Grapple { target, reaction } => self.do_grapple(src, *target, *reaction),
            Act::Shove { target, push, reaction } => self.do_shove(src, *target, *push, *reaction),
            Act::Help { target, skill } => self.do_help(src, *target, *skill),
            Act::Hide => self.do_hide_action(src),
            Act::Ready { trigger, prepared } => self.do_ready(src, *trigger, prepared.clone()),
            other => self.do_feature(src, other),
        }
        // the end of `Battle.commit`: pooled Concentration saves (rule 26),
        // then conditions whose source dropped or lapsed end
        self.flush_pending_concentration();
        if self.rule_version >= 33 && self.pending_decision.is_none() {
            let is_reaction = matches!(
                act,
                Act::Attack { reaction: true, .. }
                    | Act::Grapple { reaction: true, .. }
                    | Act::Shove { reaction: true, .. }
            );
            let atk_tgt_opt = self.last_attack_target.take();
            // Any creature that transitioned from Hidden or Invisible -> visible
            // (including Will-o'-Wisp breaking Vanish on attack or losing Concentration!)
            // triggers `becomes_visible` Ready actions exactly once per action.
            for (u_idx, &was_unseen) in was_unseen_before_act.iter().enumerate() {
                if self.pending_decision.is_some() {
                    break;
                }
                if was_unseen && (!is_reaction || u_idx != src) {
                    let u = &self.units[u_idx];
                    if !u.dead() && !u.hidden() && !u.invisible() {
                        self.dispatch_ready_triggers("becomes_visible", u_idx, None);
                    }
                }
            }
            if !is_reaction {
                if let Some(atk_tgt) = atk_tgt_opt {
                    if self.pending_decision.is_none() {
                        self.dispatch_ready_triggers_ex("ally_attacks", src, None, Some(atk_tgt));
                    }
                }
            }
        }
        if self.rule_version >= 29 { self.check_wild_shape_incapacitated_reverts(); }
        self.expire_timed_conditions();
    }

    // ------------------------------------------------------------------
    // Movement
    // ------------------------------------------------------------------

    #[inline]
    pub(crate) fn step_cost(&self, u: usize, to: Pos) -> i32 {
        let difficult = if self.incorporeal(u) {
            self.grid.is_wall(to.0, to.1) || self.token_at(to).is_some_and(|o| o != u)
        } else {
            self.difficult(u, to) && !self.units[u].t.fly
        };
        let base = 1 + self.units[u].prone() as i32 + i32::from(difficult) + i32::from(self.drag_penalty(u));
        if !self.any_large {
            base
        } else {
            base + self.step_cost_squeeze_multisquare(u, to)
        }
    }

    #[cold]
    #[inline(never)]
    fn step_cost_squeeze_multisquare(&self, u: usize, to: Pos) -> i32 {
        if self.rule_version >= 21 && self.units[u].t.token_size > 1 {
            i32::from(self.requires_squeeze(u, to))
        } else {
            0
        }
    }

    /// `compute_actual_moves(entity, path, map, battle, budget)` for paths of
    /// 1x1 creatures without jumps; returns (moves, remaining budget).
    pub fn compute_actual_moves(&self, u: usize, path: &[Pos], budget: i32) -> (Vec<Pos>, i32) {
        self.move_prefix(u, path, budget, false)
    }

    fn move_prefix(&self, u: usize, path: &[Pos], budget: i32, in_transit: bool) -> (Vec<Pos>, i32) {
        let mut moves: Vec<Pos> = Vec::with_capacity(path.len());
        let mut budget = budget;
        let frightened = !self.units[u].frightened_by.is_empty() || !self.units[u].source_fear.is_empty();
        for (i, &m) in path.iter().enumerate() {
            if i == 0 {
                moves.push(m);
                continue;
            }
            // Frightened: no willing step closer to a source (`fear.step_toward_fear`, N20-042)
            if frightened && self.step_toward_fear(u, path[i - 1], m) {
                break;
            }
            if !self.passable(u, m) || (self.rule_version >= 5 && !self.step_clears_corner(u, path[i - 1], m)) {
                break;
            }
            let cost = self.step_cost(u, m);
            if self.rule_version >= 7 && budget < cost { break; }
            budget -= cost;
            if budget < 0 { break; }
            moves.push(m);
        }
        while let Some(&last) = moves.last() {
            if in_transit || self.placeable(u, last) {
                break;
            }
            moves.pop();
            if self.rule_version >= 7 { budget += self.step_cost(u, last); }
        }
        (moves, budget)
    }

    pub(crate) fn champion_move_fits(&self, src: usize, path: &[Pos]) -> bool {
        let budget = self.units[src].champion_movement / 5;
        budget > 0 && path.first() == Some(&self.units[src].pos)
            && path.windows(2).all(|step| distance(step[0], step[1]) == 1)
            && self.compute_actual_moves(src, path, budget).0.len() == path.len()
    }

    pub(crate) fn tactical_shift_move_fits(&self, src: usize, path: &[Pos]) -> bool {
        if self.rule_version < 23 || self.units[src].incapacitated() || self.units[src].is_grappled() {
            return false;
        }
        let budget = self.units[src].tactical_shift_movement / 5;
        budget > 0 && path.first() == Some(&self.units[src].pos)
            && path.windows(2).all(|step| distance(step[0], step[1]) == 1)
            && self.compute_actual_moves(src, path, budget).0.len() == path.len()
    }

    pub(crate) fn offer_champion_movement(&mut self, src: usize) {
        if !self.champion_moves_enabled || !self.units[src].t.remarkable_athlete || self.units[src].incapacitated() {
            return;
        }
        let budget = self.speed_of(src) / 2;
        self.units[src].champion_movement = budget;
        if src != self.current() && self.interactive_champion != Some(src) {
            let path = std::mem::take(&mut self.units[src].champion_reaction_path);
            if path.first() == Some(&self.units[src].pos) && self.champion_move_fits(src, &path) {
                let moves = self.prepare_move(src, &path);
                self.commit_move_segment(src, moves);
            }
            self.units[src].champion_movement = 0;
        }
    }

    pub(crate) fn prepare_move(&self, src: usize, path: &[Pos]) -> Vec<Pos> {
        let budget = self.units[src].available_movement().div_euclid(5);
        let (mut moves, _) = self.compute_actual_moves(src, path, budget);
        while let Some(&last) = moves.last() {
            if self.placeable(src, last) {
                break;
            }
            moves.pop();
        }
        moves
    }

    /// `MoveAction.drag_square_free(map, target, grappler, pos, grappler_stay_squares)` (upstream 8f46774a + 1a7eeb03).
    #[cold]
    #[inline(never)]
    fn drag_square_free(&self, target: usize, grappler: usize, pos: Pos, grappler_stay: UnitCells) -> bool {
        for c in self.unit_cells_at(target, pos) {
            if !self.grid.in_bounds(c.0, c.1) { continue; }
            if grappler_stay.into_iter().any(|s| s == c) {
                return false;
            }
            if let Some(o) = self.token_at(c) {
                if o != target && o != grappler {
                    return false;
                }
            }
        }
        true
    }

    /// Rule >= 21 (upstream 8f46774a + 1a7eeb03): compute clamped drag destinations
    /// against pre-move board occupancy & pre-move grappler footprint at `dest`, matching
    /// `MoveAction.resolve` before `MoveAction.apply` executes `move_to`.
    #[cold]
    #[inline(never)]
    fn commit_move_r21_grappling(
        &mut self,
        src: usize,
        seg: Vec<Pos>,
        cost: i32,
        dest: Pos,
        champion_move: bool,
        ts_move: bool,
    ) {
        let grappler_stay = self.unit_cells_at(src, dest);
        let mut drag_r21: Vec<(usize, Pos)> = Vec::with_capacity(self.units[src].grappling.len());
        for (i, &t) in self.units[src].grappling.iter().enumerate() {
            let start_pos = self.units[t].pos;
            let lag = i + 1;
            let mut trail_t: Vec<Pos> = Vec::with_capacity(seg.len() + 1);
            trail_t.push(start_pos);
            if seg.len() > lag {
                trail_t.extend_from_slice(&seg[..seg.len() - lag]);
            }
            while trail_t.len() > 1
                && !self.drag_square_free(t, src, *trail_t.last().unwrap(), grappler_stay)
            {
                trail_t.pop();
            }
            drag_r21.push((t, *trail_t.last().unwrap()));
        }
        if self.units.iter().any(Unit::hidden) {
            for &step in seg.iter().skip(1) { self.move_to(src, step); }
        } else {
            self.move_to(src, dest);
        }
        if champion_move {
            self.units[src].champion_movement -= cost * 5;
        } else if ts_move {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = (self.units[src].tactical_shift_movement - cost * 5).max(0);
        } else {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = 0;
            self.units[src].movement -= cost * 5;
        }
        let trail = &mut self.units[src].trail;
        for &p in &seg {
            if trail.last() != Some(&p) {
                trail.push(p);
            }
        }
        for (t, target_dest) in drag_r21 {
            self.move_to(t, target_dest);
        }
        self.emit_web(crate::web_events::WebEv::MoveExecuted { u: src, path: seg });
    }

    pub(crate) fn commit_move_segment(&mut self, src: usize, moves: Vec<Pos>) {
        self.commit_move_prefix(src, moves, false);
    }

    pub(crate) fn commit_move_prefix(&mut self, src: usize, moves: Vec<Pos>, in_transit: bool) {
        if self.units[src].unconscious() || (self.rule_version >= 16 && self.units[src].dead()) {
            self.units[src].movement = 0;
            return;
        }
        if moves.is_empty() {
            return;
        }
        let budget = self.units[src].available_movement().div_euclid(5);
        let (mut seg, rest) = self.move_prefix(src, &moves, budget, in_transit);
        let mut cost = budget - rest;
        while let Some(&last) = seg.last() {
            if in_transit || self.placeable(src, last) {
                break;
            }
            seg.pop();
            cost = (cost - 1).max(0);
        }
        let Some(&dest) = seg.last() else { return };
        let champion_move = self.champion_move_fits(src, &seg);
        let ts_move = !champion_move && self.tactical_shift_move_fits(src, &seg);
        if self.rule_version >= 21 && self.units[src].is_grappling() {
            self.commit_move_r21_grappling(src, seg, cost, dest, champion_move, ts_move);
            return;
        }
        if self.rule_version >= 37 {
            let mut prev = self.units[src].pos;
            for &step in seg.iter().skip(1) {
                self.move_to(src, step);
                self.r37_on_movement_step(src, prev, step);
                prev = step;
                if self.units[src].dead() {
                    break;
                }
            }
        } else if self.rule_version >= 11 && self.units.iter().any(Unit::hidden) {
            for &step in seg.iter().skip(1) { self.move_to(src, step); }
        } else {
            self.move_to(src, dest);
        }
        if champion_move {
            self.units[src].champion_movement -= cost * 5;
        } else if ts_move {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = (self.units[src].tactical_shift_movement - cost * 5).max(0);
        } else {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = 0;
            self.units[src].movement -= cost * 5;
        }
        // the path starts on the mover's square
        let trail = &mut self.units[src].trail;
        for &p in &seg {
            if trail.last() != Some(&p) {
                trail.push(p);
            }
        }
        if self.units[src].is_grappling() && (!self.any_large || self.units[src].t.token_size == 1) {
            // Rules 17-20: lagged drag without drag_square_free; rule 20 skips Large grappler/target.
            let dragged = self.units[src].grappling.clone();
            let mut drag_idx = 0usize;
            for t in dragged {
                if self.any_large && self.units[t].t.token_size > 1 {
                    continue;
                }
                let lag = drag_idx + 1;
                drag_idx += 1;
                if seg.len() > lag {
                    let prev_t = self.units[t].pos;
                    let target_dest = seg[seg.len() - 1 - lag];
                    self.move_to(t, target_dest);
                    if self.rule_version >= 37 && prev_t != target_dest {
                        self.r37_on_movement_step(t, prev_t, target_dest);
                    }
                }
            }
        }
        self.emit_web(crate::web_events::WebEv::MoveExecuted { u: src, path: seg });
    }

    /// `MoveAction.resolve` + `apply`.
    fn do_move(&mut self, src: usize, path: &[Pos]) {
        if self.units[src].riding.is_some() {
            return;
        }
        let mut moves = self.prepare_move(src, path);
        let champion_fits = self.champion_move_fits(src, path);
        let ts_fits = !champion_fits && self.tactical_shift_move_fits(src, path);
        if !champion_fits && !ts_fits {
            self.units[src].champion_movement = 0;
            self.units[src].tactical_shift_movement = 0;
            moves = self.check_opportunity_attacks(src, moves);
        }
        if self.rule_version >= 33 && self.pending_decision.is_some() {
            return;
        }
        let start_pos = self.units[src].pos;
        self.commit_move_segment(src, moves);
        if self.rule_version >= 28 && self.units[src].pos != start_pos {
            self.units[src].movement_used_ft += 5;
        }
        if self.rule_version >= 33 && self.units[src].pos != start_pos {
            self.dispatch_ready_triggers("movement", src, Some(path));
            if self.pending_decision.is_none() {
                self.dispatch_ready_triggers("becomes_visible", src, Some(path));
            }
        }
    }

    /// `Map.move_to`.
    #[inline]
    pub(crate) fn move_to(&mut self, u: usize, dest: Pos) {
        let from = self.units[u].pos;
        if !self.any_large {
            let fi = self.grid.index(from.0, from.1);
            let di = self.grid.index(dest.0, dest.1);
            if self.rule_version >= 7 && self.occ[fi] == Some(u as u8) {
                // An interrupted legal crossing can temporarily share a creature's square.
                self.occ[fi] = self.units.iter().enumerate().find(|(i, unit)| *i != u && unit.pos == from && (self.rule_version < 8 || !unit.dead())).map(|(i, _)| i as u8);
            } else if self.rule_version < 7 { self.occ[fi] = None; }
            if self.rule_version < 8 || !self.units[u].dead() { self.occ[di] = Some(u as u8); }
            self.units[u].pos = dest;
            if dest != from { self.reveal_exposed_hiders(); }
            return;
        }
        self.move_to_multisquare(u, dest);
        if let Some(steed) = self.units[u].steed {
            if self.units[steed.owner].riding == Some(u) {
                self.units[steed.owner].pos = dest;
            }
        }
    }

    #[cold]
    #[inline(never)]
    fn move_to_multisquare(&mut self, u: usize, dest: Pos) {
        let from = self.units[u].pos;
        let base_sz = self.units[u].t.token_size;
        if base_sz == 1 {
            let fi = self.grid.index(from.0, from.1);
            let di = self.grid.index(dest.0, dest.1);
            if self.rule_version >= 7 && self.occ[fi] == Some(u as u8) {
                self.occ[fi] = self.units.iter().enumerate().find(|(i, unit)| *i != u && self.unit_occupies(*i, from) && (self.rule_version < 8 || !unit.dead())).map(|(i, _)| i as u8);
            } else if self.rule_version < 7 { self.occ[fi] = None; }
            if self.rule_version < 8 || !self.units[u].dead() { self.occ[di] = Some(u as u8); }
            self.units[u].pos = dest;
            if dest != from { self.reveal_exposed_hiders(); }
            return;
        }
        let dst_sz = if self.rule_version >= 21 {
            if self.requires_squeeze(u, dest) {
                self.units[u].add_status(St::Squeezed);
                base_sz - 1
            } else {
                self.units[u].remove_status(St::Squeezed);
                base_sz
            }
        } else {
            base_sz
        };
        for c in UnitCells::new(from, base_sz) {
            if !self.grid.in_bounds(c.0, c.1) { continue; }
            let ci = self.grid.index(c.0, c.1);
            if self.rule_version >= 7 && self.occ[ci] == Some(u as u8) {
                self.occ[ci] = self.units.iter().enumerate()
                    .find(|(i, unit)| *i != u && unit.riding.is_none() && self.unit_occupies(*i, c)
                        && (self.rule_version < 8 || !unit.dead()))
                    .map(|(i, _)| i as u8);
            } else if self.rule_version < 7 {
                self.occ[ci] = None;
            }
        }
        self.units[u].pos = dest;
        if self.rule_version < 8 || !self.units[u].dead() {
            for c in UnitCells::new(dest, dst_sz) {
                if self.grid.in_bounds(c.0, c.1) {
                    let ci = self.grid.index(c.0, c.1);
                    self.occ[ci] = Some(u as u8);
                }
            }
        }
        if dest != from { self.reveal_exposed_hiders(); }
    }

    /// Forced movement traverses each square but does not provoke opportunity attacks.
    pub(crate) fn push_to(&mut self, u: usize, dest: Pos) {
        if self.rule_version >= 34 && dest != self.units[u].pos {
            self.r34_check_steed_fall(u);
        }
        if self.rule_version >= 11 && self.units.iter().any(Unit::hidden) {
            let mut pos = self.units[u].pos;
            while pos != dest {
                pos.0 += (dest.0 - pos.0).signum();
                pos.1 += (dest.1 - pos.1).signum();
                self.move_to(u, pos);
            }
        } else {
            self.move_to(u, dest);
        }
    }

    /// `opportunity_attack_list` + `retrieve_opportunity_attacks`:
    /// (reactor, index in path where the mover left its reach).
    pub fn opportunity_attacks(&self, mover: usize, path: &[Pos]) -> Vec<(usize, usize)> {
        if self.units[mover].t.flyby && self.units[mover].t.fly {
            return Vec::new();
        }
        let mut entered = vec![false; self.units.len()];
        let mut left = Vec::new();
        for (index, &p) in path.iter().enumerate() {
            for e in 0..self.units.len() {
                if self.units[e].dead() || !self.opposing(e, mover) || (self.rule_version >= 29 && self.cant_opportunity_attack(e)) {
                    continue;
                }
                if self.rule_version >= 16 && self.units[mover].grappling.contains(&e) {
                    continue;
                }
                if self.rule_version >= 33 && self.is_charmed_by(e, mover) {
                    continue;
                }
                if !self.units[e].has_reaction() {
                    continue;
                }
                let Some(reach) = self.units[e].t.melee_ft else { continue };
                if self.within_reach_at(mover, p, e, reach) {
                    entered[e] = true;
                } else if entered[e] {
                    let prov_vis = if self.rule_version >= 33 && index > 0 {
                        let prev = path[index - 1];
                        self.grid.los(self.units[e].pos, prev)
                            && !self.units[mover].hidden()
                            && (!self.units[mover].invisible() || self.can_see(e, mover))
                    } else {
                        true
                    };
                    if prov_vis {
                        left.push((e, index));
                    }
                    // one opportunity per departure (N20-023)
                    entered[e] = false;
                }
            }
        }
        let disengaged = self.units[mover].disengage;
        left.into_iter().filter(|&(e, _)| self.units[e].has_reaction() && !disengaged).collect()
    }

    /// Execute a single opportunity attack (shared between `Fight::check_opportunity_attacks` and `WebArena::execute_move_with_oas`).
    pub(crate) fn execute_oa_attack(&mut self, reactor: usize, atk: usize, target: usize) {
        // the opportunity attack's commit closes the reactor's Cleave window
        self.lapse_cleave(reactor);
        self.do_attack(reactor, atk, target, true);
        self.note_noise(reactor);
        // the opportunity attack's own `Battle.commit`
        self.flush_pending_concentration();
        if self.rule_version >= 29 { self.check_wild_shape_incapacitated_reverts(); }
        self.expire_timed_conditions();
    }

    /// `MoveAction.check_opportunity_attacks`.
    fn check_opportunity_attacks(&mut self, mover: usize, moves: Vec<Pos>) -> Vec<Pos> {
        let oas = self.opportunity_attacks(mover, &moves);
        if self.rule_version >= 33 && self.web_human_reactions && !oas.is_empty() {
            let needs_prompt = oas.iter().any(|&(r, _)| {
                self.is_interactive_reactor(r)
                    && self.effective_reaction_pref(r) == crate::reactions::ReactionPref::Ask
            });
            if needs_prompt {
                self.resume_oa_chain(mover, moves, 0, oas, 0);
                return Vec::new();
            }
        }
        let mut cursor = 0;
        for (reactor, index) in oas {
            if self.rule_version >= 7 && index - 1 > cursor {
                self.commit_move_prefix(mover, moves[cursor..index].to_vec(), true);
                cursor = index - 1;
            }
            let was_prone = self.units[mover].prone();
            let was_turned = self.rule_version >= 31 && self.is_turned(mover);
            let original: Vec<Pos> = moves[cursor..index].to_vec();
            if let Some(act) = self.opportunity_attack_listener(reactor, mover) {
                if let Act::Attack { atk, target, .. } = act {
                    self.execute_oa_attack(reactor, atk, target);
                }
            }
            if !self.units[mover].conscious() {
                return original;
            }
            if self.units[mover].prone() && (!was_prone || !self.creature_space_rules) {
                return original;
            }
            if was_turned && !self.is_turned(mover) {
                return original;
            }
        }
        moves[cursor..].to_vec()
    }

    /// Rule 33: resume an Opportunity Attack chain after an interactive reactor answers.
    pub(crate) fn resume_oa_chain(
        &mut self,
        mover: usize,
        moves: Vec<Pos>,
        _step_index: usize,
        remaining: Vec<(usize, usize)>,
        mut cursor: usize,
    ) {
        for (i, &(reactor, index)) in remaining.iter().enumerate() {
            if self.units[reactor].reaction <= 0 || !self.units[reactor].conscious() {
                continue;
            }
            if index > 0 && index - 1 > cursor {
                self.commit_move_prefix(mover, moves[cursor..index].to_vec(), true);
                cursor = index - 1;
            }
            let pref = self.effective_reaction_pref(reactor);
            if pref == crate::reactions::ReactionPref::Never {
                continue;
            }
            if let Some(rep) = self.take_replayed_reply(reactor, "oa") {
                if rep != "decline" {
                    if let Some(rest) = rep.strip_prefix("oa_atk:") {
                        if let Ok(atk) = rest.parse::<usize>() {
                            self.execute_oa_attack(reactor, atk, mover);
                        }
                    } else if rep == "oa_grapple" {
                        self.do_grapple(reactor, mover, true);
                    } else if rep == "oa_shove_prone" {
                        self.do_shove(reactor, mover, false, true);
                    } else if rep == "oa_shove_push" {
                        self.do_shove(reactor, mover, true, true);
                    }
                    if self.pending_decision.is_some() {
                        return;
                    }
                }
            } else if self.is_interactive_reactor(reactor) && pref == crate::reactions::ReactionPref::Ask {
                let opts = self.oa_options_for_reactor(reactor, mover);
                if !opts.is_empty() {
                    let mname = self.units[mover].t.name.clone();
                    let dec = crate::reactions::PendingDecision {
                        window_id: 0,
                        window_key: "oa".into(),
                        class: crate::reactions::DecisionClass::GenuineReaction,
                        actor: reactor,
                        active_turn_idx: self.turn_idx,
                        title: "Opportunity Attack".into(),
                        prompt: format!("{mname} leaves your reach. Take an Opportunity Attack?"),
                        trigger_unit: Some(mover),
                        options: opts,
                        decline_label: "Decline".into(),
                        can_decline: true,
                        kind: crate::reactions::PendingWindowKind::OpportunityAttack {
                            mover,
                            path: moves,
                            step_index: index,
                            remaining_reactors: remaining[i + 1..].to_vec(),
                            cursor,
                        },
                    };
                    self.open_pending_decision(dec);
                    return;
                }
            } else if let Some(act) = self.opportunity_attack_listener(reactor, mover) {
                if let Act::Attack { atk, target, .. } = act {
                    self.execute_oa_attack(reactor, atk, target);
                }
                if self.pending_decision.is_some() {
                    return;
                }
            }
            if !self.units[mover].conscious() || self.units[mover].prone() || self.units[mover].is_grappled() {
                return;
            }
        }
        if cursor + 1 < moves.len() {
            self.commit_move_prefix(mover, moves[cursor..].to_vec(), false);
        }
    }

    /// Rule 33: execute a Readied Move as a Reaction (provokes OAs normally).
    pub(crate) fn do_reaction_move(&mut self, mover: usize, path: &[Pos]) {
        if path.len() < 2 {
            return;
        }
        let oas = self.opportunity_attacks(mover, path);
        if !oas.is_empty() && self.web_human_reactions {
            self.resume_oa_chain(mover, path.to_vec(), 0, oas, 0);
            return;
        }
        let rem = self.check_opportunity_attacks(mover, path.to_vec());
        if rem.len() >= 2 && self.units[mover].conscious() {
            self.move_to(mover, *rem.last().unwrap());
        }
    }

    // ------------------------------------------------------------------
    // Attacks
    // ------------------------------------------------------------------

    /// `target_advantage_condition` -> (advantage, disadvantage) flags.
    pub fn advantage(&self, src: usize, tgt: usize, def: &AttackDef) -> (bool, bool) {
        self.advantage_flags(src, tgt, self.weapon_kind(src, def))
    }

    /// The attack's [`WeaponKind`], with whether it is a Strength attack of
    /// the attacker (`barbarian.strength_attack`, for Reckless Attack).
    pub fn weapon_kind(&self, src: usize, def: &AttackDef) -> WeaponKind {
        let mut wk = WeaponKind::of(def);
        wk.str_attack = self.units[src].t.reckless_attack && self.strength_attack(src, def);
        wk
    }

    /// `compute_advantages_and_disadvantages` for the scenario's attacks.
    pub fn advantage_flags(&self, src: usize, tgt: usize, wk: WeaponKind) -> (bool, bool) {
        self.attack_modifiers(src, tgt, wk, |_| {}, |_| {})
    }

    /// Compute the dice and their annotations from the same pre-roll state.
    pub(crate) fn attack_roll_modifiers(&self, src: usize, tgt: usize, wk: WeaponKind) -> ((bool, bool), String) {
        if self.web_events.is_none() || self.rule_version < 6 {
            return (self.advantage_flags(src, tgt, wk), String::new());
        }
        let (mut advantages, mut disadvantages) = (Vec::new(), Vec::new());
        let flags = self.attack_modifiers(src, tgt, wk, |r| advantages.push(r), |r| disadvantages.push(r));
        let mut reasons = Vec::new();
        if !advantages.is_empty() { reasons.push(format!("Advantage from {}", advantages.join(", "))); }
        if !disadvantages.is_empty() { reasons.push(format!("Disadvantage from {}", disadvantages.join(", "))); }
        if flags == (true, true) { reasons.push("the two cancel".to_string()); }
        let note = if reasons.is_empty() { String::new() } else { format!(" [{}]", reasons.join("; ")) };
        (flags, note)
    }

    /// Emit `WebEv::BlindMiss` from one shared function for both empty-square
    /// misses and missed attacks against an unseen occupant, guaranteeing the
    /// same weapon display name without leaking occupancy or roll details.
    fn emit_blind_miss(&mut self, src: usize, atk: usize, square: Pos, atk_roll_fmt: Option<String>) {
        if self.web_events.is_none() {
            return;
        }
        let (attack_name, ranged_weapon) = {
            let t = &self.units[src].t;
            let def = &t.attacks[atk];
            (crate::web_events::pc_or_npc_attack_name(t.pc, def.name), def.ranged)
        };
        let sp = self.units[src].pos;
        self.emit_web(crate::web_events::WebEv::BlindMiss {
            src,
            src_pos: sp,
            square,
            attack_name,
            ranged_weapon,
            atk_roll_fmt,
        });
    }

    fn attack_modifiers(&self, src: usize, tgt: usize, wk: WeaponKind, mut on_adv: impl FnMut(&'static str),
                        mut on_dis: impl FnMut(&'static str)) -> (bool, bool) {
        let (mut advantageous, mut disadvantageous) = (false, false);
        let mut adv = |reason| { advantageous = true; on_adv(reason); };
        let mut dis = |reason| { disadvantageous = true; on_dis(reason); };
        let s = &self.units[src];
        let t = &self.units[tgt];
        let current = self.rule_version >= 6;
        if self.rule_version >= 29 && s.t.bloodied_fury && s.hp <= (s.max_hp() / 2) {
            adv("Bloodied Fury");
        }
        if self.has_help_distract(src, tgt) {
            adv("Help");
        }
        if s.t.pack_tactics && self.units.iter().enumerate().any(|(i, ally)|
            i != src && self.allies(src, i) && !ally.incapacitated() && self.dist(i, tgt) <= 1) {
            adv("Pack Tactics");
        }
        if self.has_effect(tgt, EffKey::TargetedAdvantageOverride) { adv("Guiding Bolt"); }
        if self.rule_version >= 18 && self.has_effect(tgt, EffKey::FaerieFire) && self.can_see(src, tgt) { adv("Faerie Fire"); }
        if self.rule_version >= 34 && self.has_effect(tgt, EffKey::ShiningSmite) { adv("Shining Smite"); }
        if self.rule_version >= 18 && self.has_effect(src, EffKey::ViciousMockery) { dis("Vicious Mockery"); }
        if self.rule_version >= 28 && s.steady_aim_adv { adv("Steady Aim"); }
        if self.rule_version >= 28 && s.vex_target == Some(tgt) { adv("Vex"); }
        if self.rule_version >= 28 && s.aversion_to_fire_turns > 0 { dis("Aversion to Fire"); }
        if wk.spell && self.innate_active(src) { adv("Innate Sorcery"); }
        for obj in self.active_effects(tgt, EffKey::AttackedAdvantageModifier) {
            let o = &self.objs[obj as usize];
            if o.spell == SpellId::ProtectionFromEvilAndGood && s.t.pfeg_protected { dis("Protection from Evil and Good"); }
            if matches!(o.kind, crate::effects::ObjKind::Blur) && !self.ignores_blur(src, tgt) { dis("Blur"); }
        }
        if t.t.blurred_form && !t.incapacitated() {
            dis("Blurred Form");
        }
        if wk.adv_if_grappled_by_source && t.grappled_by.iter().any(|&(g, _)| g == src) {
            adv("target grappled");
        }
        let gt = self.gt();
        if s.frightened_by.iter().any(|&(f, until, _)| gt < until && !self.units[f].dead() && self.can_see(src, f))
            || s.source_fear.iter().any(|&(f, _, _)| !self.units[f].dead() && self.can_see(src, f)) { dis("Frightened"); }
        if s.prone() { dis("attacker prone"); }
        if s.poisoned() { dis("attacker poisoned"); }
        if self.is_restrained(src) { dis("attacker restrained"); }
        if self.is_restrained(tgt) { adv("target restrained"); }
        if s.is_grappled() && !s.grappled_by.iter().any(|&(g, _)| g == tgt) { dis("grappled"); }
        if t.has(St::Paralyzed) { adv("target paralyzed"); }
        if self.rule_version >= 35 && t.has(St::Stunned) { adv("target stunned"); }
        if self.r35_has_stun_next_adv(tgt) { adv("stunning strike"); }
        if current && t.unconscious() { adv("target unconscious"); }
        if t.prone() {
            let adjacent = self.feet(src, tgt) <= 5;
            if (current && adjacent) || (!current && wk.melee) { adv("target prone"); }
            if (current && !adjacent) || (!current && wk.ranged) { dis("target prone at range"); }
        }
        let visible_to_target = self.can_see(tgt, src);
        if t.dodge && (!current || self.benefits_from_dodge(tgt) && visible_to_target) { dis("target dodging"); }
        if !visible_to_target { adv("unseen attacker"); }
        if !self.can_see(src, tgt) { dis("unseen target"); }
        if s.sap.is_some() { dis("Sap"); }
        if wk.ranged {
            if self.ranged_attack_threatened(src) { dis("enemy in close combat"); }
            if self.feet(src, tgt) > wk.range { dis("long range"); }
        }
        if wk.str_attack && s.reckless { adv("Reckless Attack"); }
        if t.reckless { adv("target used Reckless Attack"); }
        (advantageous, disadvantageous)
    }

    /// Side-effect-free preview of whether weapon attack `atk` from `src` against
    /// `tgt` currently qualifies for Sneak Attack (used by human UI to offer
    /// Cunning Strike variants without rolling dice).
    pub(crate) fn preview_sneak_attack_eligible(&self, src: usize, tgt: usize, atk: usize) -> bool {
        let Some(def) = self.units[src].t.attacks.get(atk) else { return false };
        if def.save_attack.is_some() || def.no_damage {
            return false;
        }
        let str_attack = self.strength_attack(src, def);
        let wk = WeaponKind { melee: def.melee_type, ranged: def.ranged, range: def.range, str_attack, spell: false, adv_if_grappled_by_source: def.advantage_if == Some(AdvCond::TargetGrappledBySource) };
        let (adv, dis) = self.attack_modifiers(src, tgt, wk, |_| {}, |_| {});
        let had_adv = adv && !dis;
        let had_dis = dis && !adv;
        self.can_sneak_attack(src, tgt, def, had_adv, had_dis)
    }

    pub(crate) fn benefits_from_dodge(&self, u: usize) -> bool {
        self.units[u].dodge
            && !self.units[u].incapacitated()
            && !(self.rule_version >= 19 && self.units[u].is_grappled())
            && self.speed_of(u) > 0
    }

    pub(crate) fn lose_dodge_if_ineligible(&mut self, u: usize) {
        if self.rule_version >= 13 && self.units[u].dodge && !self.benefits_from_dodge(u) {
            self.units[u].dodge = false;
        }
    }

    fn ranged_attack_threatened(&self, src: usize) -> bool {
        if self.rule_version < 6 { return self.enemy_in_melee_range(src); }
        self.units.iter().enumerate().any(|(i, unit)| self.opposing(i, src) && !unit.incapacitated()
            && self.feet(i, src) <= 5 && self.can_see(i, src))
    }

    #[inline]
    pub fn mode_of(adv: bool, dis: bool) -> RollMode {
        let ctr = adv as i32 - dis as i32;
        if ctr > 0 {
            RollMode::Advantage
        } else if ctr < 0 {
            RollMode::Disadvantage
        } else {
            RollMode::Normal
        }
    }

    /// Attack bonus, damage dice and Graze damage of an attack. Hero weapon
    /// numbers follow the current Strength (`attack_roll_mod` = ability mod +
    /// PB, `damage_modifier` = ability mod; a finesse weapon takes the better
    /// of STR and DEX), so Strength drain lowers them; a versatile weapon uses
    /// its two-handed die while at most one hand slot is in use.
    pub fn attack_numbers(&self, u: usize, atk: usize) -> (i32, Dice, Option<i32>) {
        self.attack_numbers_ex(u, atk, false)
    }

    /// [`Fight::attack_numbers`]; `no_ability_mod` (Cleave's extra attack):
    /// the damage adds the ability modifier only if negative. A raging
    /// barbarian's Strength attacks add Rage Damage (`damage_modifier`).
    pub fn attack_numbers_ex(&self, u: usize, atk: usize, no_ability_mod: bool) -> (i32, Dice, Option<i32>) {
        let unit = &self.units[u];
        let def = &unit.t.attacks[atk];
        if !unit.t.pc || (self.rule_version >= 29 && self.is_wild_shaped(u)) {
            return (def.to_hit, def.damage, def.graze);
        }
        let is_shillelagh = self.rule_version >= 29
            && self.has_shillelagh(u)
            && def.melee_type
            && matches!(def.name, "club" | "quarterstaff" | "Club" | "Quarterstaff");
        let m = if is_shillelagh {
            self.spell_mod(u)
        } else {
            match def.ability {
                AtkAbility::Finesse => unit.str_mod().max(ability_mod(unit.t.abil[1])),
                AtkAbility::Dex => ability_mod(unit.t.abil[1]),
                _ => unit.str_mod(),
            }
        };
        let die = if is_shillelagh {
            let sides = if unit.t.level >= 5 { 10 } else { 8 };
            Dice::new(1, sides, 0)
        } else {
            match def.versatile {
                Some(v) if self.used_hand_slots(u) <= 1.0 => v,
                _ => def.damage,
            }
        };
        let mut dm = if no_ability_mod { m.min(0) } else { m };
        if unit.t.barbarian && self.is_raging(u) && def.melee_type && m == unit.str_mod() {
            dm += unit.t.rage_damage;
        }
        let archery = if self.rule_version >= 34 && unit.t.archery && def.ranged && !def.thrown { 2 } else { 0 };
        let handle = self.r34_default_weapon_handle(u, atk);
        let sacred = handle.map_or(0, |weapon| self.r34_sacred_weapon_attack_bonus(u, weapon));
        let enhancement = handle.map_or(0, |weapon| self.r34_magic_weapon_bonus(u, weapon));
        dm += enhancement;
        (m + unit.t.prof_bonus + archery + sacred + enhancement, Dice::new(die.count, die.sides, dm), def.graze.map(|_| m))
    }

    /// `Entity.used_hand_slots()`: equipped weapons and shields.
    pub fn used_hand_slots(&self, u: usize) -> f64 {
        let unit = &self.units[u];
        let mut total = 0.0;
        for (i, g) in unit.t.gear.iter().enumerate() {
            if unit.gear_off & (1 << i) == 0 {
                total += g.1;
            }
        }
        total
    }

    /// The attack's weapon is still equipped (`_player_character_attack_actions`
    /// lists the equipped items; a thrown weapon's last copy leaves), and an
    /// NPC attack made with an inventory item has one left
    /// (`Npc.attack_options`: `item_count(item) > 0`, opportunity attacks too).
    #[inline]
    pub fn attack_available(&self, u: usize, atk: usize) -> bool {
        let unit = &self.units[u];
        let def = &unit.t.attacks[atk];
        if def.recharge.is_some() && unit.recharge_spent.contains(&def.name) {
            return false;
        }
        if let Some(k) = def.npc_item {
            return unit.items[k as usize] > 0;
        }
        match def.item {
            Some(i) => unit.gear_off & (1 << i) == 0,
            None => true,
        }
    }

    /// `Entity.multiattack(battle, npc_action)`.
    fn npc_multiattack(&self, u: usize, def: &AttackDef) -> bool {
        let unit = &self.units[u];
        if unit.t.multiattack.is_empty() || unit.ma_groups.is_empty() || def.multiattack_group.is_none() {
            return false;
        }
        unit.ma_groups.iter().any(|(_, names)| names.contains(&def.name))
    }

    /// `AttackAction.can(entity, battle, {'npc_action': ...})` on the creature's turn.
    pub fn can_attack(&self, u: usize, atk: usize) -> bool {
        let unit = &self.units[u];
        let def = &unit.t.attacks[atk];
        if def.bonus_action {
            return unit.bonus > 0;
        }
        if unit.action > 0
            || (self.rule_version >= 23 && unit.t.pc && unit.extra_attacks_remaining > 0)
        {
            return true;
        }
        if self.npc_multiattack(u, def) {
            return unit.ma_started;
        }
        false
    }

    /// `narrow_multiattack_groups(entity_state, used_name)`.
    pub(crate) fn narrow_multiattack(&mut self, u: usize, used: Option<&'static str>) {
        let unit = &mut self.units[u];
        if unit.ma_combos.is_empty() {
            return;
        }
        if let Some(name) = used {
            let mut remaining = Vec::new();
            for combo in &unit.ma_combos {
                if let Some(i) = combo.iter().position(|n| *n == name) {
                    let mut c = combo.clone();
                    c.remove(i);
                    remaining.push(c);
                }
            }
            unit.ma_combos = remaining;
        }
        let mut allowed: Vec<(&'static str, usize)> = Vec::new();
        for combo in &unit.ma_combos {
            let mut counts: Vec<(&'static str, usize)> = Vec::new();
            for n in combo {
                match counts.iter_mut().find(|(k, _)| k == n) {
                    Some(e) => e.1 += 1,
                    None => counts.push((n, 1)),
                }
            }
            for (n, c) in counts {
                match allowed.iter_mut().find(|(k, _)| *k == n) {
                    Some(e) => e.1 = e.1.max(c),
                    None => allowed.push((n, c)),
                }
            }
        }
        for (_, attacks) in unit.ma_groups.iter_mut() {
            let mut names: Vec<&'static str> = Vec::new();
            for n in attacks.iter() {
                if !names.contains(n) {
                    names.push(n);
                }
            }
            let mut out = Vec::new();
            for n in names {
                let k = allowed.iter().find(|(a, _)| *a == n).map(|e| e.1).unwrap_or(0);
                for _ in 0..k {
                    out.push(n);
                }
            }
            *attacks = out;
        }
    }

    /// `Multiattack.clear_multiattack`.
    pub(crate) fn clear_multiattack(&mut self, u: usize) {
        let unit = &mut self.units[u];
        unit.ma_groups.clear();
        unit.ma_combos.clear();
        unit.ma_started = false;
    }

    /// `AttackAction.resolve` + `_resolve_hit` (all draws), then the commit of
    /// its result items in order.
    pub(crate) fn do_attack(&mut self, src: usize, atk: usize, tgt: usize, reaction: bool) {
        let was_unseen = self.units[src].hidden() || self.units[src].invisible();
        self.do_attack_ex(src, atk, tgt, reaction, false);
        if self.rule_version >= 33 && reaction && self.pending_decision.is_none() {
            if was_unseen && !self.units[src].hidden() && !self.units[src].invisible() {
                self.dispatch_ready_triggers("becomes_visible", src, None);
            }
        }
    }

    /// The attack's resource use: [`Fight::consume_attack`], or for a Cleave
    /// (`_free_attack`, `_cleave`) the window used up and stealth broken.
    fn spend_attack(&mut self, src: usize, atk: usize, reaction: bool, cleave: bool,
                    weapon: Option<crate::rule34::WeaponHandle>) {
        if cleave {
            let u = &mut self.units[src];
            u.cleave = None;
            u.cleave_used = true;
            u.break_stealth();
        } else {
            self.consume_attack(src, atk, reaction, weapon);
        }
    }

    /// Spend any active `Vicious Mockery` Disadvantage on `src`'s attack roll.
    pub(crate) fn consume_vicious_mockery(&mut self, src: usize) {
        if self.rule_version < 18 {
            return;
        }
        for obj in self.active_effects(src, EffKey::ViciousMockery) {
            self.dismiss_effect(src, obj);
        }
    }

    /// `AttackAction` resolve + commit; `cleave`: the Cleave mastery's extra
    /// attack (`CleaveAttackAction`: free, no positive ability modifier to
    /// damage, opens no window).
    pub(crate) fn do_attack_ex(&mut self, src: usize, atk: usize, tgt: usize, reaction: bool, cleave: bool) {
        self.do_attack_inner(src, atk, tgt, reaction, cleave, None, None, None, None, None);
    }

    pub(crate) fn do_attack_r28(
        &mut self,
        src: usize,
        atk: usize,
        tgt: usize,
        reaction: bool,
        cleave: bool,
        two_weapon_nick: Option<bool>,
        cunning_strike: Option<crate::rogue::CunningStrike>,
    ) {
        self.do_attack_inner(src, atk, tgt, reaction, cleave, None, two_weapon_nick, cunning_strike, None, None);
    }

    pub(crate) fn do_attack_r35(
        &mut self,
        src: usize,
        tgt: usize,
        atk: usize,
        reaction: bool,
        free_bonus: bool,
        is_flurry: bool,
    ) {
        let monk_flag = if free_bonus { Some(is_flurry) } else { None };
        self.do_attack_inner(src, atk, tgt, reaction, false, None, None, None, None, monk_flag);
    }

    fn do_attack_inner(
        &mut self,
        src: usize,
        atk: usize,
        tgt: usize,
        reaction: bool,
        cleave: bool,
        blind_occupant: Option<usize>,
        two_weapon_nick: Option<bool>,
        cunning_strike: Option<crate::rogue::CunningStrike>,
        sacred: Option<crate::rule34::SacredAttack>,
        monk_attack: Option<bool>,
    ) {
        let orig_tgt = tgt;
        let mut tgt = tgt;
        let t = self.units[src].t.clone();
        let def = &t.attacks[atk];
        let atk_name = crate::web_events::pc_or_npc_attack_name(t.pc, def.name);
        let off_hand_no_modifier = two_weapon_nick.is_some()
            && (self.rule_version < 34 || !t.two_weapon_fighting);
        let (mut to_hit, mut dmg, graze) = self.attack_numbers_ex(src, atk, cleave || off_hand_no_modifier);
        if let Some(selected) = sacred.filter(|_| def.thrown) {
            let default = self.r34_default_weapon_handle(src, atk);
            let default_sacred = default.map_or(0, |weapon| self.r34_sacred_weapon_attack_bonus(src, weapon));
            let default_magic = default.map_or(0, |weapon| self.r34_magic_weapon_bonus(src, weapon));
            let magic_delta = self.r34_magic_weapon_bonus(src, selected.weapon) - default_magic;
            to_hit += self.r34_sacred_weapon_attack_bonus(src, selected.weapon) - default_sacred + magic_delta;
            dmg.modifier += magic_delta;
        }
        let hit;
        let crit;
        let mut base: Vec<i32>;
        let count;
        let mut dismiss: Vec<(usize, u32)> = Vec::new();
        let mut force_miss = false;
        let mut shield_cast = None;
        let mut cutting_words_used = false;
        let mut atk_roll_fmt: Option<String> = None;
        // the roll had Advantage and no Disadvantage (`advantage_mod > 0`):
        // `condition: advantage` riders apply
        let mut had_adv = false;
        #[allow(unused_assignments)]
        let mut had_dis = false;
        let mut settled_attack_total = 0;
        let mut sneak_damage: i32 = 0;
        let mut sneak_rolls: Option<Vec<i32>> = None;
        let mut applied_cunning_strike: Option<crate::rogue::CunningStrike> = None;
        if self.units[src].hidden() {
            self.notes.hidden_attacks += 1;
        }
        if def.save_attack.is_none() && tgt != src && self.has_effect(tgt, EffKey::TargetingWard) {
            // `attack_ward_items`: Sanctuary
            if let Some(obj) = self.last_effect(tgt, EffKey::TargetingWard) {
                if let crate::effects::ObjKind::Sanctuary { dc, .. } = self.objs[obj as usize].kind {
                    let total = self.save_throw(src, Ability::Wis);
                    self.emit_web(crate::web_events::WebEv::SanctuarySave { attacker: src, warded: tgt, total, dc });
                    if total < dc {
                        self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
                        return;
                    }
                }
            }
        }
        let mut save_attack_info: Option<String> = None;
        let mut blind_roll_fmt: Option<String> = None;
        if let Some((ab, dc)) = def.save_attack {
            // `_resolve_save_attack`: the target saves; a failure is a hit
            // (no attack roll, so no critical hit).
            if def.breaks_invisibility {
                self.resolve_trigger(src, HookEv::AttackResolved);
            }
            let cover = self.save_cover_from_unit(src, tgt, ab);
            let (total, rfmt) = self.save_with_dc(tgt, ab, dc, false, cover, false, false, false);
            save_attack_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(ab, Some(&rfmt), dc));
            if total >= dc {
                if def.save_immune {
                    // `grant_save_immunity` (the miss item's `save_immunity`)
                    if !self.units[tgt].save_immune_to.contains(&(src, def.name)) {
                        self.units[tgt].save_immune_to.push((src, def.name));
                    }
                }
                if def.on_hit.iter().any(|o| matches!(o, OnHit::Frighten)) {
                    self.notes.glare_save += 1;
                }
                if blind_occupant != Some(tgt) {
                    let sp = self.units[src].pos;
                    let tp = self.units[tgt].pos;
                    self.emit_web(crate::web_events::WebEv::AttackOutcome {
                        src,
                        tgt: Some(tgt),
                        src_pos: sp,
                        tgt_pos: tp,
                        attack_name: atk_name,
                        spell_style: None,
                        ranged_weapon: def.ranged,
                        hit: false,
                        crit: false,
                        reaction,
                        save: Some(SaveOutcome::Made),
                        save_info: save_attack_info,
                        dt: None,
                        raw_damage: 0,
                        applied_damage: 0,
                        resisted: false,
                        immune: false,
                        vulnerable: false,
                        rage_bonus: 0,
                        atk_roll_fmt: None,
                        dmg_roll_fmt: None,
                    });
                }
                self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
                return;
            }
            if def.drop_to_zero_hp_lte.is_some_and(|lte| !self.units[tgt].dead() && self.units[tgt].hp <= lte) {
                let sp = self.units[src].pos;
                let tp = self.units[tgt].pos;
                self.emit_web(crate::web_events::WebEv::AttackOutcome {
                    src,
                    tgt: Some(tgt),
                    src_pos: sp,
                    tgt_pos: tp,
                    attack_name: atk_name,
                    spell_style: None,
                    ranged_weapon: def.ranged,
                    hit: true,
                    crit: false,
                    reaction,
                    save: Some(SaveOutcome::Failed),
                    save_info: save_attack_info,
                    dt: None,
                    raw_damage: 0,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    rage_bonus: 0,
                    atk_roll_fmt: None,
                    dmg_roll_fmt: None,
                });
                self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                    src,
                    tgt,
                    message: "drops to 0 HP".to_string(),
                });
                self.units[tgt].hp = 0;
                if !self.units[tgt].t.pc {
                    self.make_dead_with_reason(tgt, Some("Death Glare"));
                } else {
                    self.make_unconscious(tgt);
                }
                self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
                return;
            }
            hit = true;
            crit = false;
            count = dmg.count;
            base = if dmg.sides > 0 { self.roll_dice(src, "damage", count, dmg.sides) } else { vec![dmg.count] };
        } else {
            let wk = self.weapon_kind(src, def);
            let ((adv, dis), reasons) = self.attack_roll_modifiers(src, tgt, wk);
            had_adv = adv && !dis;
            had_dis = dis && !adv;
            // the real attack roll spends a Sap marker (`consume_sap_disadvantage`)
            if self.units[src].sap.is_some() {
                self.units[src].sap = None;
                self.notes.sap_spent += 1;
            }
            if self.rule_version >= 28 {
                if self.units[src].steady_aim_adv {
                    self.units[src].steady_aim_adv = false;
                }
                if self.units[src].vex_target == Some(tgt) {
                    self.units[src].vex_target = None;
                }
            }
            self.consume_vicious_mockery(src);
            self.r35_consume_stun_next_adv(tgt);
            let mode = Fight::mode_of(adv, dis);
            let mod_val = plus_string_modifier(to_hit);
            let (face, dv) = self.roll_d20_raw(src, "attack", mode);
            let mut total = face + mod_val;
            let bless = if self.has_effect(src, EffKey::Bless) {
                let b = self.roll_dice(src, "bless", 1, 4)[0];
                total += b;
                Some(b)
            } else {
                None
            };
            if self.web_events.is_some() {
                atk_roll_fmt = Some(crate::web_events::fmt_d20_roll(dv, mode, mod_val, bless) + &reasons);
            }
            self.resolve_trigger(src, HookEv::AttackResolved);
            // the target's attack-roll reactions (`npc_reactions`: Redirect
            // Attack): the roll stands, the target may change
            if let Some(ally) = self.redirect_window(src, tgt, face, total, true, self.units[src].pos) {
                tgt = ally;
            }
            self.last_attack_target = Some(tgt);
            let ac = self.attack_ac_from_unit(src, tgt);
            dismiss = self.resolve_trigger(tgt, HookEv::AfterAttackRollTarget);
            if self.units[tgt].t.pc {
                self.units[tgt].pools_init = true;
            }
            // `nat_20()` / `nat_1()` read the selected face (the two dice of
            // advantage/disadvantage are independent and can be equal)
            let nat20 = face == 20;
            let nat1 = face == 1;
            let critical_roll = nat20 || (t.improved_critical && face >= 19);
            if self.rule_version >= 18
                && !critical_roll
                && !nat1
                && total < ac
                && blind_occupant != Some(tgt)
            {
                if let Some((bi_roll, new_total)) = self.try_bardic_inspiration(src, total, ac, "attack") {
                    total = new_total;
                    if let Some(ref mut text) = atk_roll_fmt {
                        text.push_str(&format!(" + Bardic Inspiration({bi_roll}) = {new_total}"));
                    }
                }
            }
            // the target's reaction spells (`ShieldSpell.after_attack_roll`)
            let mut effective_ac = ac;
            match self.check_shield_reaction(src, tgt, total, ac, nat20, nat1, false, true) {
                crate::reactions::ShieldOutcome::Pending => return,
                crate::reactions::ShieldOutcome::Cast { blocks, at_level } => {
                    force_miss = blocks;
                    shield_cast = Some((at_level, total, ac));
                    if self.rule_version >= 33 {
                        effective_ac = ac + 5;
                        self.emit_web(crate::web_events::WebEv::ShieldCast {
                            u: tgt, pos: self.units[tgt].pos, slot_level: at_level,
                            attacker: src, attack_name: atk_name, total, ac,
                        });
                    }
                }
                crate::reactions::ShieldOutcome::None => {}
            }
            if self.rule_version >= 18
                && !critical_roll
                && !nat1
                && total >= effective_ac
                && !force_miss
                && blind_occupant != Some(tgt)
            {
                match self.try_cutting_words_attack_ex(src, tgt, total, effective_ac, critical_roll) {
                    crate::reactions::CuttingWordsOutcome::Pending => return,
                    crate::reactions::CuttingWordsOutcome::Applied((_bard, cw_roll, new_total, turned_miss)) => {
                        cutting_words_used = true;
                        total = new_total;
                        if turned_miss || (self.rule_version >= 33 && new_total < effective_ac) {
                            force_miss = true;
                        }
                        if let Some(ref mut text) = atk_roll_fmt {
                            text.push_str(&format!(" − Cutting Words({cw_roll}) = {new_total}"));
                        }
                    }
                    crate::reactions::CuttingWordsOutcome::None => {}
                }
            }
            if blind_occupant == Some(tgt) {
                blind_roll_fmt = atk_roll_fmt.clone();
            }
            self.describe_attack_cover(&mut atk_roll_fmt, tgt, ac, shield_cast.is_some());
            let mut c = critical_roll;
            // `weapon.get('type') == 'melee_attack'`: a thrown dagger too;
            // rule 26: any attack within 5 ft (SRD 5.2.1 pp. 186, 191)
            if !c
                && (self.units[tgt].has(St::Paralyzed) || self.units[tgt].unconscious())
                && (def.melee_type || self.rule_version >= 26)
                && self.dist(src, tgt) * 5 <= 5
            {
                c = true;
            }
            crit = c;
            if self.rule_version >= 28 && self.can_sneak_attack(src, tgt, def, had_adv, had_dis) {
                let mut dice = self.units[src].t.sneak_attack_dice as i32;
                if let Some(cs) = cunning_strike {
                    if self.can_cunning_strike(src, tgt, cs) && (dice > 1 || (self.rule_version >= 32 && dice >= 1)) {
                        dice -= 1;
                        applied_cunning_strike = Some(cs);
                    }
                }
                if dice > 0 {
                    let n = if crit { dice * 2 } else { dice };
                    let rolls = self.roll_dice(src, "sneak_attack", n, 6);
                    sneak_damage = rolls.iter().sum::<i32>();
                    sneak_rolls = Some(rolls);
                }
            }
            count = if dmg.sides > 0 && crit { dmg.count * 2 } else { dmg.count };
            base = if dmg.sides > 0 { self.roll_dice(src, "damage", count, dmg.sides) } else { vec![dmg.count] };
            if def.gwf && t.great_weapon_fighting && dmg.sides > 0 {
                apply_gwf(&mut base);
            }
            hit = if critical_roll {
                true
            } else if nat1 {
                false
            } else {
                total >= effective_ac && !force_miss
            };
            settled_attack_total = total;
            self.reaction_scan(src, tgt, !nat1 && (nat20 || total >= effective_ac));
        }
        for (holder, obj) in std::mem::take(&mut dismiss) {
            self.dismiss_effect(holder, obj);
        }
        if let Some((slot_level, total, ac)) = shield_cast {
            self.apply_shield(tgt);
            if self.rule_version < 33 {
                self.emit_web(crate::web_events::WebEv::ShieldCast {
                    u: tgt, pos: self.units[tgt].pos, slot_level, attacker: src, attack_name: atk_name, total, ac,
                });
            }
        }
        if !hit {
            // `consume_resource` of the miss item (an attack roll was made)
            if def.save_attack.is_none() {
                self.note_attack_roll(src, Some(tgt), def, false);
                let _ = self.consume_help_distract(src, orig_tgt);
            }
            if blind_occupant != Some(tgt) {
                let sp = self.units[src].pos;
                let tp = self.units[tgt].pos;
                self.emit_web(crate::web_events::WebEv::AttackOutcome {
                    src,
                    tgt: Some(tgt),
                    src_pos: sp,
                    tgt_pos: tp,
                    attack_name: atk_name,
                    spell_style: None,
                    ranged_weapon: def.ranged,
                    hit: false,
                    crit: false,
                    reaction,
                    save: None,
                    save_info: None,
                    dt: None,
                    raw_damage: 0,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    rage_bonus: 0,
                    atk_roll_fmt,
                    dmg_roll_fmt: None,
                });
            } else {
                let tp = self.units[tgt].pos;
                self.emit_blind_miss(src, atk, tp, blind_roll_fmt);
            }
            if let Some(is_nick) = two_weapon_nick {
                if def.thrown {
                    if let Some(i) = def.item {
                        let unit = &mut self.units[src];
                        match t.spares.iter().position(|s| s.0 == i) {
                            Some(k) if unit.spares[k] > 0 => {
                                unit.spares[k] -= 1;
                                self.notes.thrown_spare += 1;
                            }
                            _ => {
                                unit.gear_off |= 1 << i;
                                self.notes.thrown_held += 1;
                            }
                        }
                    }
                }
                let u = &mut self.units[src];
                if is_nick {
                    u.nick_used = true;
                } else {
                    u.bonus = (u.bonus - 1).max(0);
                }
                u.two_weapon = false;
                u.two_weapon_atk = None;
                u.light_extra_attack_used = true;
                u.break_stealth();
            } else if monk_attack.is_some() || self.r37_in_horde_breaker {
                self.units[src].break_stealth();
            } else {
                self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
                if self.rule_version >= 28 && !reaction && !cleave {
                    self.units[src].two_weapon_atk = if self.rule_version >= 37 {
                        (self.units[src].two_weapon && def.light && !self.units[src].light_extra_attack_used).then_some(atk)
                    } else if def.light {
                        Some(atk)
                    } else {
                        self.units[src].two_weapon_atk
                    };
                }
            }
            if let Some(m) = graze {
                if m > 0 {
                    // `attack_action.py:404-421`: `take_damage` (Undead Fortitude / dissolve) runs BEFORE `weapon_mastery` (`GRAZE`)!
                    let sp2 = self.units[src].pos;
                    let tp2 = self.units[tgt].pos;
                    let index = self.web_events.as_ref().map(Vec::len);
                    let applied = self.take_damage(tgt, m, def.damage_type, false, None, None).unwrap_or(0).max(0);
                    if let (Some(i), Some(events)) = (index, &mut self.web_events) {
                        let current = self.rule_version >= 6;
                        let effect = crate::web_events::WebEv::Graze {
                            src,
                            tgt,
                            src_pos: sp2,
                            tgt_pos: tp2,
                            dmg: if current { applied } else { m },
                            dt: def.damage_type,
                            unseen: blind_occupant == Some(tgt),
                        };
                        if current { events.insert(i, effect); } else { events.push(effect); }
                    }
                }
            }
            if self.rule_version >= 37 {
                self.r37_record_horde_breaker_attack(src, tgt, atk, reaction, self.r37_in_horde_breaker);
            }
            return;
        }
        if let Some(occ) = blind_occupant {
            self.emit_web(crate::web_events::WebEv::BlindHitTarget { target: occ });
        }
        // Savage Attacker: the first weapon hit of each turn rolls the weapon
        // dice again (Great Weapon Fighting applied) and keeps the higher sum.
        let key = (self.round, self.turn_idx);
        if t.savage_attacker && def.savage && dmg.sides > 0 && self.units[src].savage_turn != Some(key) {
            self.units[src].savage_turn = Some(key);
            let mut second = self.roll_dice(src, "savage_attacker", count, dmg.sides);
            if def.gwf && t.great_weapon_fighting {
                apply_gwf(&mut second);
            }
            if second.iter().sum::<i32>() > base.iter().sum::<i32>() {
                std::mem::swap(&mut base, &mut second);
            }
            if self.rule_version >= 14 && self.web_events.is_some() {
                self.emit_web(crate::web_events::WebEv::SavageRoll { source: src, sides: dmg.sides, kept: base.clone(), discarded: second });
            }
        }
        // Berserker Frenzy: Rage Damage d6s on the turn's first Strength hit
        // while raging and reckless (doubled on a critical hit)
        let mut frenzy = 0;
        let mut frenzy_rolls: Option<Vec<i32>> = None;
        if def.save_attack.is_none() {
            if let Some(n) = self.frenzy_dice(src, def) {
                self.notes.frenzy_hits += 1;
                let rolls = self.roll_dice(src, "frenzy", if crit { n * 2 } else { n }, 6);
                frenzy = rolls.iter().sum::<i32>();
                frenzy_rolls = Some(rolls);
            }
        }
        // Rule 28: Sneak Attack hit consumes once-per-turn usage
        if self.rule_version >= 28 && (sneak_damage > 0 || applied_cunning_strike.is_some()) {
            self.units[src].sneak_attack_turn = Some((self.round, self.turn_idx));
        }
        // Cleave: the window this hit opens (`cleave_window_item`, at resolve)
        let window = if cleave || def.save_attack.is_some() { None } else { self.cleave_window(src, atk, tgt) };
        // Non-Paladin attacks offer Deflect Attacks right before rolling additional damage
        // (matching Natural20 `attack_action.py:1803`).
        let deflect_offered = if self.rule_version >= 35
            && !def.no_damage
            && def.save_attack.is_none()
            && self.units[src].t.lay_on_hands_max == 0
        {
            let pre_dt = if sacred.is_some_and(|choice| choice.radiant) {
                Dmg::Radiant
            } else if self.rule_version >= 29
                && self.has_shillelagh(src)
                && def.melee_type
                && matches!(def.name, "club" | "quarterstaff" | "Club" | "Quarterstaff")
            {
                Dmg::Force
            } else {
                def.damage_type
            };
            self.r35_offer_deflect_attacks(src, tgt, pre_dt)
        } else {
            false
        };
        // `_on_hit_riders`: additional damage dice (`condition: advantage`
        // ones only if the roll had Advantage; never on a save attack)
        let mut riders: Vec<(i32, Dmg, Option<String>)> = Vec::new();
        for (d, dt) in &def.additional {
            let n = if crit { d.count * 2 } else { d.count };
            let rolls = self.roll_dice(src, "additional_damage", n, d.sides);
            let value = rolls.iter().sum::<i32>() + d.modifier;
            let detail = (self.rule_version >= 10 && self.web_events.is_some()).then(||
                crate::web_events::fmt_dice_roll(d.sides, &rolls, d.modifier, false, value));
            riders.push((value, *dt, detail));
        }
        if had_adv && !def.additional_adv.is_empty() {
            self.notes.adv_riders += 1;
            for (d, dt) in &def.additional_adv {
                let n = if crit { d.count * 2 } else { d.count };
                let rolls = self.roll_dice(src, "additional_damage", n, d.sides);
                let value = rolls.iter().sum::<i32>() + d.modifier;
                let detail = (self.rule_version >= 7 && self.web_events.is_some()).then(||
                    crate::web_events::fmt_dice_roll(d.sides, &rolls, d.modifier, false, value));
                riders.push((value, *dt, detail));
            }
        }
        // `resolve_mastery_on_hit`: Sap marks the creature hit (one marker;
        // set at resolve, no draw)
        if def.sap {
            self.units[tgt].sap = Some(src);
            self.notes.sap_applied += 1;
        }
        // `on_hit` effects: saves are rolled now, effects applied at commit
        let mut effects: Vec<HitEffect> = Vec::new();
        // Rule 29 Boar Charge: if moved >= charge.distance_ft straight toward target
        // (Chebyshev closing from turn_start_pos >= distance_ft), deal extra charge
        // damage (1d6 piercing) and knock Medium-or-smaller target Prone (no save).
        if self.rule_version >= 29 && !reaction {
            if let Some(ch) = def.charge {
                let sp0 = self.units[src].turn_start_pos;
                let sp1 = self.units[src].pos;
                let tp = self.units[tgt].pos;
                let dist_moved_ft = (sp0.0.abs_diff(sp1.0).max(sp0.1.abs_diff(sp1.1)) as i32) * 5;
                let d0 = (sp0.0.abs_diff(tp.0).max(sp0.1.abs_diff(tp.1)) as i32) * 5;
                let d1 = (sp1.0.abs_diff(tp.0).max(sp1.1.abs_diff(tp.1)) as i32) * 5;
                if dist_moved_ft >= ch.distance_ft && (d0 - d1) >= ch.distance_ft {
                    let n = if crit { ch.damage_die.count * 2 } else { ch.damage_die.count };
                    let rolls = self.roll_dice(src, "charge_damage", n, ch.damage_die.sides);
                    let value = rolls.iter().sum::<i32>() + ch.damage_die.modifier;
                    let detail = (self.rule_version >= 10 && self.web_events.is_some()).then(||
                        crate::web_events::fmt_dice_roll(ch.damage_die.sides, &rolls, ch.damage_die.modifier, false, value));
                    riders.push((value, ch.damage_type, detail));
                    if ch.prone && self.units[tgt].t.size_rank <= ch.max_size_rank {
                        effects.push(HitEffect::AutoProne);
                    }
                }
            }
        }
        let mut on_hit_saves: Vec<(Ability, i32, bool, String, &'static str)> = Vec::new();
        for oh in &def.on_hit {
            match *oh {
                OnHit::SaveCondition { ability, dc, condition, not_undead, not_elf } => {
                    let tt = &self.units[tgt].t;
                    if (not_undead && tt.undead) || (not_elf && tt.elf) {
                        continue;
                    }
                    let cover = self.save_cover_from_unit(src, tgt, ability);
                    let (total, rfmt) = self.save_with_dc(tgt, ability, dc, false, cover, false, false, false);
                    let cond_label = match condition {
                        Condition::Paralyzed => "Paralyzed",
                    };
                    if self.web_events.is_some() {
                        on_hit_saves.push((ability, dc, total >= dc, rfmt, cond_label));
                    }
                    if total < dc {
                        effects.push(HitEffect::Condition(condition));
                    }
                }
                OnHit::LifeDrain => effects.push(HitEffect::LifeDrain),
                OnHit::StrengthDrain => effects.push(HitEffect::StrengthDrain),
                OnHit::Curse => effects.push(HitEffect::Curse),
                OnHit::Frighten => effects.push(HitEffect::Frighten),
                OnHit::Push { feet, max_size_rank } => {
                    if max_size_rank.map_or(true, |m| self.units[tgt].t.size_rank <= m) {
                        effects.push(HitEffect::Push { distance: feet });
                    }
                }
                OnHit::Grapple { escape_dc, max_size_rank } => {
                    if max_size_rank.map_or(true, |m| self.units[tgt].t.size_rank <= m) {
                        effects.push(HitEffect::Grapple { escape_dc: Some(escape_dc) });
                    }
                }
                OnHit::Charm { start_of_source_next_turn, repeat_save_when_harmed, .. } => {
                    let duration = if start_of_source_next_turn { Some("start_of_source_next_turn") } else { None };
                    effects.push(HitEffect::Charm { duration, save_dc: None, repeat_save_when_harmed });
                }
                OnHit::ConsumeLife { heal_die } => {
                    effects.push(HitEffect::ConsumeLife { heal_die });
                }
                OnHit::Prone { max_size_rank } => {
                    if self.units[tgt].t.size_rank <= max_size_rank {
                        effects.push(HitEffect::AutoProne);
                    }
                }
            }
        }
        // commit: the damage item, then riders and effects in order
        let mut weapon_amount: i32 = base.iter().sum::<i32>() + frenzy + dmg.modifier;
        if self.rule_version >= 18 && !def.no_damage && dmg.sides > 0 && !cutting_words_used && weapon_amount > 0 {
            match self.try_cutting_words_damage_roll_ex(src, weapon_amount, &[(tgt, false)]) {
                crate::reactions::CuttingWordsOutcome::Pending => return,
                crate::reactions::CuttingWordsOutcome::Applied((_bard, _cw_roll, new_amount)) => {
                    weapon_amount = new_amount;
                }
                crate::reactions::CuttingWordsOutcome::None => {}
            }
        }
        let smite = if self.rule_version >= 34 && !def.no_damage && def.save_attack.is_none()
            && def.melee_type && (def.item.is_some() || def.name == "unarmed_attack")
            && !reaction
        {
            let continuation = self.build_attack_continuation(
                src, tgt, atk, settled_attack_total, crit, weapon_amount, true,
            );
            match self.r34_post_hit_smite(continuation) {
                crate::rule34::SmiteResult::Pending => return,
                crate::rule34::SmiteResult::Chosen(smite) => {
                    let detail = smite.damage_detail(self.web_events.is_some());
                    riders.push((smite.damage, smite.damage_type, detail));
                    Some(smite)
                }
                crate::rule34::SmiteResult::Declined => None,
            }
        } else {
            None
        };
        if self.rule_version >= 34 && !def.no_damage && def.item.is_some()
            && self.has_effect(src, EffKey::DivineFavor)
        {
            let dice = self.roll_dice(src, "spells.divine_favor", if crit { 2 } else { 1 }, 4);
            let value = dice.iter().sum();
            let detail = self.web_events.is_some().then(||
                crate::web_events::fmt_dice_roll(4, &dice, 0, false, value));
            let index = riders.len() - usize::from(smite.is_some());
            riders.insert(index, (value, Dmg::Radiant, detail));
        }
        let ensnaring = if self.rule_version >= 37 && !def.no_damage && def.save_attack.is_none() {
            self.r37_offer_ensnaring_strike(src, tgt, def.name != "unarmed_attack")
        } else {
            None
        };
        let mut uncanny_before: Option<i32> = None;
        if self.rule_version >= 28 && !def.no_damage && (weapon_amount + sneak_damage) > 0 && def.save_attack.is_none() {
            let rider_total: i32 = if self.rule_version >= 34 {
                riders.iter().map(|rider| rider.0).sum()
            } else {
                0
            };
            let raw_total = weapon_amount + sneak_damage + rider_total;
            match self.try_uncanny_dodge_ex(src, tgt, raw_total) {
                crate::reactions::UncannyOutcome::Pending => return,
                crate::reactions::UncannyOutcome::Yes => {
                    let raw_before = raw_total;
                weapon_amount /= 2;
                sneak_damage /= 2;
                for r in riders.iter_mut() {
                    r.0 /= 2;
                }
                    if self.web_replay_version >= 35 {
                        let raw_after = weapon_amount + sneak_damage + if self.rule_version >= 34 {
                            riders.iter().map(|rider| rider.0).sum()
                        } else {
                            0
                        };
                        uncanny_before = Some(raw_before);
                        self.emit_web(crate::web_events::WebEv::UncannyDodge {
                            tgt,
                            src,
                            before: raw_before,
                            after: raw_after,
                        });
                    }
                }
                crate::reactions::UncannyOutcome::No => {}
            }
        }
        let mut hs = HitState { kill_at_zero: def.kill_at_zero, pool_concentration: self.rule_version >= 26, ..HitState::default() };
        // a `no_damage` action has no damage event (`damage_event` skipped)
        let effective_damage_type = if sacred.is_some_and(|choice| choice.radiant) {
            Dmg::Radiant
        } else if self.rule_version >= 29
            && self.has_shillelagh(src)
            && def.melee_type
            && matches!(def.name, "club" | "quarterstaff" | "Club" | "Quarterstaff")
        {
            Dmg::Force
        } else {
            def.damage_type
        };
        let deflect_res = if self.rule_version >= 35 && !def.no_damage && def.save_attack.is_none() {
            self.r35_apply_deflect_attacks(
                src,
                tgt,
                &mut weapon_amount,
                &mut sneak_damage,
                effective_damage_type,
                &mut riders,
                def.ranged || def.thrown,
                deflect_offered,
            )
        } else {
            None
        };
        let amount: i32 = weapon_amount + sneak_damage;
        let combined = self.rule_version >= 7 && !def.no_damage && !riders.is_empty();
        let mut rider_applied = Vec::new();
        let mut rider_offset = self.web_events.as_ref().map(|events| events.len() + usize::from(!def.no_damage));
        let mut mastery_damage_dealt = 0i32;
        let rider_mods: Vec<(bool, bool, bool)> = if self.web_events.is_some() {
            riders.iter().map(|&(_, dt, _)| (self.damage_resisted(tgt, dt), self.damage_immune(tgt, dt), self.damage_vulnerable(tgt, dt))).collect()
        } else {
            Vec::new()
        };
        let applied = if def.no_damage {
            if def.save_attack.is_some() {
                let sp = self.units[src].pos;
                let tp = self.units[tgt].pos;
                self.emit_web(crate::web_events::WebEv::AttackOutcome {
                    src,
                    tgt: Some(tgt),
                    src_pos: sp,
                    tgt_pos: tp,
                    attack_name: atk_name,
                    spell_style: None,
                    ranged_weapon: def.ranged,
                    hit: true,
                    crit: false,
                    reaction,
                    save: Some(SaveOutcome::Failed),
                    save_info: save_attack_info,
                    dt: None,
                    raw_damage: 0,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    rage_bonus: 0,
                    atk_roll_fmt: None,
                    dmg_roll_fmt: None,
                });
            }
            None
        } else {
            let sp = self.units[src].pos;
            let tp = self.units[tgt].pos;
            let log_damage_type = if self.rule_version >= 34 { effective_damage_type } else { def.damage_type };
            let base_resisted = self.damage_resisted(tgt, log_damage_type);
            let base_immune = self.damage_immune(tgt, log_damage_type);
            let base_vulnerable = self.damage_vulnerable(tgt, effective_damage_type);
            let rage_bonus = {
                let unit = &self.units[src];
                if unit.t.pc && unit.t.barbarian && self.is_raging(src) && def.melee_type {
                    let m = match def.ability {
                        AtkAbility::Finesse => unit.str_mod().max(ability_mod(unit.t.abil[1])),
                        _ => unit.str_mod(),
                    };
                    if m == unit.str_mod() { unit.t.rage_damage } else { 0 }
                } else {
                    0
                }
            };
            let dmg_roll_fmt = if self.web_events.is_some() {
                Some(crate::web_events::fmt_weapon_damage_roll_ex(
                    dmg.sides,
                    &base,
                    dmg.modifier,
                    frenzy_rolls.as_deref(),
                    if self.web_replay_version >= 35 { sneak_rolls.as_deref() } else { None },
                    if self.web_replay_version >= 35 { uncanny_before } else { None },
                    amount,
                    self.rule_version >= 5,
                    self.web_replay_version >= 34,
                ))
            } else {
                None
            };
            let ev_idx = self.web_events.as_ref().map(|b| b.len());
            self.emit_web(crate::web_events::WebEv::AttackOutcome {
                src,
                tgt: Some(tgt),
                src_pos: sp,
                tgt_pos: tp,
                attack_name: atk_name,
                spell_style: None,
                ranged_weapon: def.ranged,
                hit: true,
                crit,
                reaction,
                save: def.save_attack.map(|_| SaveOutcome::Failed),
                save_info: save_attack_info,
                dt: Some(effective_damage_type),
                raw_damage: amount,
                applied_damage: 0,
                resisted: base_resisted,
                immune: base_immune,
                vulnerable: base_vulnerable,
                rage_bonus,
                atk_roll_fmt,
                dmg_roll_fmt,
            });
            let app = if let Some(dres) = deflect_res.filter(|d| d.remaining_total == 0) {
                // Deflect Attacks reduced total damage to 0: skip take_damage & Concentration save,
                // and offer 1-Focus Redirect!
                self.r35_resolve_deflect_redirect(tgt, src, dres.ranged, dres.damage_type);
                Some(0)
            } else if combined {
                // Apply resistance to each damage type once, before the hit changes the target.
                let base = self.adjusted_damage(tgt, amount, effective_damage_type).unwrap_or(0);
                let mut raw = vec![(effective_damage_type, amount.max(0))];
                let mut total = base;
                let mut temp = (self.units[tgt].temp_hp - base).max(0);
                let mut fortitude_type = effective_damage_type;
                for &(value, dt, _) in &riders {
                    let before = raw.iter().find(|(d, _)| *d == dt).map_or(0, |(_, n)| *n);
                    let after = before + value.max(0);
                    let delta = self.adjusted_damage(tgt, after, dt).unwrap_or(0)
                        - self.adjusted_damage(tgt, before, dt).unwrap_or(0);
                    if let Some((_, n)) = raw.iter_mut().find(|(d, _)| *d == dt) { *n = after; }
                    else { raw.push((dt, after)); }
                    rider_applied.push((delta - temp).max(0));
                    temp = (temp - delta).max(0);
                    total += delta;
                    if delta > 0 && self.units[tgt].t.undead_fortitude.is_some_and(|(_, bypass)| bypass & dt.bit() != 0) {
                        fortitude_type = dt;
                    }
                }
                mastery_damage_dealt = total;
                let base_applied = (base - self.units[tgt].temp_hp).max(0);
                if amount != 0 && src != tgt { self.resolve_trigger(src, HookEv::DealtDamage); }
                if total > 0 { self.apply_adjusted_damage(tgt, total, fortitude_type, crit, Some(&mut hs), Some(src)); }
                Some(base_applied)
            } else {
                let is_weapon = def.name != "unarmed_attack";
                mastery_damage_dealt = self.adjusted_damage(tgt, amount, effective_damage_type).unwrap_or(0);
                if (self.rule_version >= 36 && self.r36_hex_active_on(src, tgt))
                    || (self.rule_version >= 37
                        && (self.r37_hm_active_on(src, tgt)
                            || self.r37_colossus_slayer_ready(src, tgt, is_weapon)))
                {
                    if amount != 0 && src != tgt { self.resolve_trigger(src, HookEv::DealtDamage); }
                    let app = self.r37_take_attack_damage_with_riders(
                        src, tgt, amount, effective_damage_type, crit, is_weapon, Some(&mut hs),
                    );
                    if let Some(a) = app {
                        mastery_damage_dealt = mastery_damage_dealt.max(a);
                    }
                    app
                } else {
                    self.damage_event(src, tgt, amount, effective_damage_type, crit, &mut hs)
                }
            };
            if let (Some(idx), Some(buf)) = (ev_idx, &mut self.web_events) {
                if let crate::web_events::WebEv::AttackOutcome { applied_damage, .. } = &mut buf[idx] {
                    *applied_damage = app.unwrap_or(0).max(0);
                }
            }
            app
        };
        if let Some(smite) = smite {
            self.r34_commit_smite_effect(src, tgt, &smite);
        }
        if let Some(ref es) = ensnaring {
            self.r37_commit_ensnaring_strike(src, tgt, es);
        }
        if self.rule_version >= 35 {
            self.r35_post_hit_monk_features(src, tgt, self.r35_is_monk_attack(src, atk), monk_attack == Some(true));
        }
        if def.sap && !self.units[tgt].dead() {
            self.emit_web(crate::web_events::WebEv::SapApplied { source: src, target: tgt });
        }
        if crit {
            self.offer_champion_movement(src);
        }
        // `consume_resource`: a hero's thrown weapon lands at the target's
        // square, hit or miss (N20-041 fixed; natural20 puts it on the
        // square's Ground object, which nothing in a fight reads). It no
        // longer enters the target's inventory, so a Goblin Minion hit by a
        // thrown dagger does not gain one.
        if def.save_attack.is_none() {
            self.note_attack_roll(src, Some(tgt), def, true);
            let _ = self.consume_help_distract(src, orig_tgt);
        }
        if let Some(is_nick) = two_weapon_nick {
            if def.thrown {
                if let Some(i) = def.item {
                    let unit = &mut self.units[src];
                    match t.spares.iter().position(|s| s.0 == i) {
                        Some(k) if unit.spares[k] > 0 => {
                            unit.spares[k] -= 1;
                            self.notes.thrown_spare += 1;
                        }
                        _ => {
                            unit.gear_off |= 1 << i;
                            self.notes.thrown_held += 1;
                        }
                    }
                }
            }
            let u = &mut self.units[src];
            if is_nick {
                u.nick_used = true;
            } else {
                u.bonus = (u.bonus - 1).max(0);
            }
            u.two_weapon = false;
            u.two_weapon_atk = None;
            u.light_extra_attack_used = true;
            u.break_stealth();
        } else if monk_attack.is_some() || self.r37_in_horde_breaker {
            self.units[src].break_stealth();
        } else {
            self.spend_attack(src, atk, reaction, cleave, sacred.map(|choice| choice.weapon));
            if self.rule_version >= 28 && !reaction && !cleave {
                self.units[src].two_weapon_atk = if self.rule_version >= 37 {
                    (self.units[src].two_weapon && def.light && !self.units[src].light_extra_attack_used).then_some(atk)
                } else if def.light {
                    Some(atk)
                } else {
                    self.units[src].two_weapon_atk
                };
            }
        }
        if self.rule_version >= 37 {
            self.r37_record_horde_breaker_attack(src, tgt, atk, reaction, self.r37_in_horde_breaker);
        }
        if self.rule_version >= 28 && !self.units[tgt].dead() {
            let dealt = mastery_damage_dealt > 0;
            if dealt && def.vex {
                self.units[src].vex_target = Some(tgt);
                self.units[src].vex_applied_turn = true;
            }
            if dealt && def.slow {
                self.units[tgt].mastery_slow_from = Some(src);
            }
            if let Some(cs) = applied_cunning_strike {
                self.apply_cunning_strike(src, tgt, cs);
            }
            if let Some(dc) = def.homunculus_bite_dc {
                self.apply_homunculus_bite(src, tgt, dc);
            }
        }
        if let Some(cands) = window {
            // `open_cleave_window` (the item's commit)
            self.notes.cleave_windows += 1;
            self.units[src].cleave = Some((atk, cands));
        }
        for (index, (amount, dt, roll)) in riders.into_iter().enumerate() {
            if !combined && self.units[tgt].dead() {
                continue;
            }
            let before = self.web_events.as_ref().map(Vec::len);
            let applied = if combined { Some(rider_applied.get(index).copied().unwrap_or(0)) } else { self.take_damage(tgt, amount, dt, crit, Some(&mut hs), Some(src)) };
            if let (Some(before), Some(amount), Some(events)) = (before, applied, &mut self.web_events) {
                let (plain_roll, advantage_roll) = if index < def.additional.len() { (roll, None) } else { (None, roll) };
                let (resisted, immune, vulnerable) = rider_mods.get(index).copied().unwrap_or((false, false, false));
                let event = crate::web_events::WebEv::RiderDamage {
                    tgt, applied_damage: amount.max(0), dt, plain_roll, advantage_roll, resisted, immune, vulnerable,
                };
                if self.rule_version >= 6 {
                    let next = rider_offset.as_mut().unwrap();
                    events.insert(*next, event);
                    *next += 1;
                } else if self.rule_version >= 5 {
                    events.insert(before, event);
                } else {
                    events.push(event);
                }
            }
        }
        for (ability, dc, passed, roll_fmt, condition) in on_hit_saves {
            self.emit_web(crate::web_events::WebEv::OnHitSave {
                src,
                tgt,
                attack_name: atk_name,
                ability,
                dc,
                passed,
                roll_fmt,
                condition,
            });
        }
        for e in effects {
            match e {
                HitEffect::Condition(Condition::Paralyzed) => {
                    if !self.units[tgt].dead() && !self.units[tgt].t.immune_paralyzed {
                        let own_turn = self.started && !self.order.is_empty() && self.current() == tgt;
                        let unit = &mut self.units[tgt];
                        unit.add_status(St::Paralyzed);
                        unit.paralysis.push(own_turn);
                        // `TimedConditionEffect.apply_to`: Incapacitated ends a rage
                        self.lose_dodge_if_ineligible(tgt);
                        self.end_rage_if_incapacitated(tgt);
                    }
                }
                HitEffect::LifeDrain => {
                    let drained = applied.unwrap_or(0);
                    self.reduce_max_hp(tgt, drained);
                }
                HitEffect::Curse => {
                    // `NoHealingEffect.apply_to(indefinite=True)`: one curse per creature
                    if !self.units[tgt].dead() && !self.units[tgt].cursed {
                        let unit = &mut self.units[tgt];
                        unit.cursed = true;
                        if !unit.effect_key_order.contains(&crate::effects::MarkSlot::HealOverride) {
                            unit.effect_key_order.push(crate::effects::MarkSlot::HealOverride);
                        }
                        self.notes.curses += 1;
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: "is cursed and cannot regain HP".to_string(),
                        });
                    }
                }
                HitEffect::Frighten => {
                    self.notes.glare_fail += 1;
                    let was_immune = self.units[tgt].dead() || self.immune_to_fright(tgt) || self.pfeg_wards(tgt, src);
                    self.apply_source_fear(tgt, src);
                    if !was_immune {
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: "is Frightened".to_string(),
                        });
                    }
                }
                HitEffect::Push { distance } => {
                    if !self.units[tgt].dead() {
                        let old_pos = self.units[tgt].pos;
                        let dest = self.push_square_dist(tgt, self.units[src].pos, &[], distance);
                        if dest != old_pos && self.placeable(tgt, dest) {
                            self.move_to(tgt, dest);
                            self.prune_grapples_around(tgt);
                            self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                                src,
                                tgt,
                                message: format!("is pushed from [{}, {}] to [{}, {}]", old_pos.0, old_pos.1, dest.0, dest.1),
                            });
                        }
                    }
                }
                HitEffect::Grapple { escape_dc } => {
                    if !self.units[tgt].dead() && !self.units[tgt].t.immune_grappled {
                        self.apply_grapple(src, tgt, escape_dc);
                        let msg = match escape_dc {
                            Some(dc) => format!("is Grappled by {{src}} (escape DC {dc})"),
                            None => "is Grappled by {src}".to_string(),
                        };
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: msg,
                        });
                    }
                }
                HitEffect::Charm { duration, save_dc, repeat_save_when_harmed } => {
                    if self.apply_charm(tgt, src, save_dc, duration, repeat_save_when_harmed, false, None) {
                        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
                            src,
                            tgt,
                            message: "is Charmed by {src}".to_string(),
                        });
                    }
                }
                HitEffect::AutoProne => {
                    if !self.units[tgt].dead() && !self.units[tgt].t.immune_prone && !self.units[tgt].has(St::Prone) {
                        self.knock_prone(tgt);
                    }
                }
                HitEffect::ConsumeLife { heal_die } => {
                    if !self.units[tgt].dead() {
                        self.make_dead_with_reason(tgt, Some("Consume Life"));
                    }
                    if !self.units[src].dead() {
                        let rolls = self.roll_dice(src, "heal", heal_die.count, heal_die.sides);
                        let healed_amt: i32 = rolls.iter().sum::<i32>() + heal_die.modifier;
                        let hp_before = self.units[src].hp;
                        self.heal(src, healed_amt);
                        if self.web_events.is_some() {
                            let actual = (self.units[src].hp - hp_before).max(0);
                            let roll_fmt = crate::web_events::fmt_dice_roll(heal_die.sides, &rolls, heal_die.modifier, false, healed_amt);
                            self.emit_web(crate::web_events::WebEv::ConsumeLifeHeal {
                                src,
                                roll_fmt,
                                healed: actual,
                            });
                        }
                    }
                }
                HitEffect::StrengthDrain => {
                    let v = self.trace.draw("", "fn:apply", 4, RollMode::Normal).one();
                    let sp = self.units[src].pos;
                    let tp = self.units[tgt].pos;
                    let strength_before = self.units[tgt].strength();
                    let event_index = self.web_events.as_ref().map(Vec::len);
                    if strength_before - v < 1 {
                        self.make_dead_with_reason(tgt, Some("Strength drained to 0"));
                    } else {
                        let unit = &mut self.units[tgt];
                        unit.str_drain = Some(unit.str_drain.unwrap_or(0) + v);
                        if !unit.effect_key_order.contains(&crate::effects::MarkSlot::StrengthOverride) {
                            unit.effect_key_order.push(crate::effects::MarkSlot::StrengthOverride);
                        }
                    }
                    // `attack_action.py:498`: `'died': target.dead()`
                    let is_dead = self.units[tgt].dead();
                    if let (Some(index), Some(events)) = (event_index, &mut self.web_events) {
                        let event = crate::web_events::WebEv::StrengthDrain {
                            attacker: src, target: tgt, src_pos: sp, tgt_pos: tp,
                            drain: v, strength_before, died: is_dead,
                        };
                        if self.rule_version >= 12 {
                            events.insert(index, event); // Roll before a death caused by the drain.
                        } else {
                            events.push(event);
                        }
                    }
                }
            }
        }
    }

    /// `monster_traits.reduce_max_hp`.
    fn reduce_max_hp(&mut self, u: usize, amount: i32) {
        if amount <= 0 || self.units[u].dead() {
            return;
        }
        let before = self.max_hp_of(u);
        self.units[u].max_hp_reduction += amount;
        let mhp = self.max_hp_of(u);
        if self.rule_version >= 14 && mhp != before {
            self.emit_web(crate::web_events::WebEv::LifeDrainMaximum { target: u, before, after: mhp });
        }
        if mhp <= 0 {
            self.units[u].hp = 0;
            self.make_dead_with_reason(u, Some("HP maximum reduced to 0"));
            return;
        }
        if self.units[u].hp > mhp {
            self.units[u].hp = mhp;
        }
    }

    /// `AttackAction._resolve_blind_attack` + commit: a creature at the
    /// square that the attacker can't see is attacked normally (the unseen
    /// target gives Disadvantage); otherwise the attack automatically misses
    /// after its roll and is committed as a `blind_miss` (`consume_resource`).
    ///
    /// On web v19+ human square attacks (`web_human_blind_attack`, enabled only
    /// transiently inside `WebArena::perform`), an empty-square attack also
    /// spends Sap and fires `HookEv::AttackResolved` (Invisibility / Sanctuary
    /// break) without changing the Natural20 `1d20` Disadvantage draw, so
    /// invisible, Sanctuary-warded, and sapped heroes get identical post-state
    /// on occupied and empty squares.
    fn do_blind_attack(&mut self, src: usize, atk: usize, square: Pos) {
        self.notes.blind_attacks += 1;
        let occupant = (0..self.units.len())
            .find(|&o| o != src && self.unit_occupies(o, square) && !self.units[o].dead() && !self.can_see(src, o));
        if let Some(o) = occupant {
            self.do_attack_inner(src, atk, o, false, false, Some(o), None, None, None, None);
            return;
        }
        let t = self.units[src].t.clone();
        let def = &t.attacks[atk];
        if self.web_human_blind_attack {
            if self.units[src].sap.is_some() {
                self.units[src].sap = None;
                self.notes.sap_spent += 1;
            }
            self.consume_vicious_mockery(src);
        }
        let (_face, dv) = self.roll_d20_raw(src, "attack", RollMode::Disadvantage);
        let blind_fmt = if self.web_events.is_some() {
            let (to_hit, _, _) = self.attack_numbers_ex(src, atk, false);
            Some(crate::web_events::fmt_d20_roll(dv, RollMode::Disadvantage, to_hit, None))
        } else {
            None
        };
        if self.web_human_blind_attack {
            self.resolve_trigger(src, HookEv::AttackResolved);
        }
        // the `blind_miss` item has the attack roll and no target
        self.emit_blind_miss(src, atk, square, blind_fmt);
        self.note_attack_roll(src, None, def, false);
        self.consume_attack(src, atk, false, None);
    }

    /// `HideBonusAction` resolve + apply under the 2024 rule
    /// (`Ruleset.hide_model()` `dc15_out_of_sight`, N20-039): the Stealth
    /// check (one d20, Disadvantage while poisoned or frightened by a source
    /// in sight), then the Hide fails if any conscious opponent can see the
    /// hider (its own hidden status set aside: line of sight) or the total is
    /// below 15; a success hides it with that total. The bonus action is
    /// spent either way; a failure leaves an earlier hidden status as it was.
    fn do_hide(&mut self, u: usize) {
        self.notes.hide_attempts += 1;
        let modifier = self.units[u].t.nimble_escape.or(self.units[u].t.shadow_stealth).unwrap_or(0);
        let gt = self.gt();
        let unit = &self.units[u];
        let feared = unit.frightened_by.iter().any(|&(f, until, _)| gt < until && !self.units[f].dead() && self.can_see(u, f))
            || unit.source_fear.iter().any(|&(f, _, _)| !self.units[f].dead() && self.can_see(u, f));
        let dis = unit.poisoned() || feared;
        let helped = self.rule_version >= 33 && self.consume_help_check(u, "stealth");
        let mode = RollMode::from_flags(helped, dis);
        let face = self.roll_d20(u, "dice roll for stealth", mode);
        let mut total = face + plus_string_modifier(modifier);
        let seen = (0..self.units.len()).any(|o| {
            let x = &self.units[o];
            o != u && !x.dead() && self.opposing(o, u) && x.conscious() && self.sees_hider_clearly(o, u)
        });
        if !seen {
            if let Some((_, boosted)) = self.try_bardic_inspiration(u, total, 15, "Stealth check") {
                total = boosted;
            }
            match self.try_cutting_words_ability_check_ex(u, total, 15, "Stealth check") {
                crate::reactions::CuttingWordsOutcome::Pending => return,
                crate::reactions::CuttingWordsOutcome::Applied((_, _, lowered, _)) => {
                    total = lowered;
                }
                crate::reactions::CuttingWordsOutcome::None => {}
            }
        }
        self.emit_web(crate::web_events::WebEv::HideResult { actor: u, total, seen });
        if !seen && total >= 15 {
            self.notes.hide_success += 1;
            let unit = &mut self.units[u];
            unit.add_status(St::Hidden);
            unit.hidden_stealth = Some(total);
        }
        let unit = &mut self.units[u];
        unit.bonus = (unit.bonus - 1).max(0);
    }

    /// `npc_reactions.attack_roll_window` (`swap_retarget`, the Goblin Boss's
    /// Redirect Attack), after the attack roll is final and before the AC
    /// comparison. Any roll opens the window if the target is conscious, has
    /// its reaction and (`requires_sight`) sees the attacker. Each conscious ally
    /// of an allowed size within range (Map.distance in squares x 5 ft) is an
    /// option, sorted by unit id. The native controller prefers the healthiest
    /// ally on a hit and keeps its reaction on a miss. The two swap squares (no movement, no opportunity
    /// attacks), the target's reaction is spent, and the ally becomes the
    /// target. No draws. Returns the ally.
    pub(crate) fn redirect_window(&mut self, attacker: usize, tgt: usize, face: i32, total: i32, weapon: bool, origin: Pos) -> Option<usize> {
        let spec = self.units[tgt].t.swap_retarget.as_ref()?;
        if tgt == attacker {
            return None;
        }
        let t = &self.units[tgt];
        if !t.conscious() || t.incapacitated() || !t.has_reaction() || t.t.token_size != 1 {
            return None;
        }
        let would_hit = if face == 1 {
            false
        } else if face == 20 || (weapon && self.units[attacker].t.improved_critical && face >= 19) {
            true
        } else {
            total >= self.attack_ac(origin, tgt)
        };
        if (self.rule_version < 12 && !would_hit) || (spec.requires_sight && !self.can_see(tgt, attacker)) {
            return None;
        }
        let mut allies: Vec<usize> = (0..self.units.len())
            .filter(|&o| {
                let x = &self.units[o];
                o != tgt
                    && o != attacker
                    && self.allies(tgt, o)
                    && !x.dead()
                    && x.conscious()
                    && x.t.token_size == 1
                    && (spec.ally_sizes.is_empty() || spec.ally_sizes.contains(&x.t.size))
                    && self.dist(tgt, o) * 5 <= spec.range
            })
            .collect();
        if allies.is_empty() {
            return None;
        }
        allies.sort_by(|&a, &b| self.units[a].id.cmp(&self.units[b].id));
        let opts: Vec<Act> = allies.into_iter().map(|ally| Act::RedirectAttack { ally, would_hit }).collect();
        let Some(Act::RedirectAttack { ally, .. }) = self.select_reaction(tgt, opts) else { return None };
        self.swap_places(tgt, ally);
        let unit = &mut self.units[tgt];
        unit.reaction = (unit.reaction - 1).max(0);
        self.notes.redirects += 1;
        self.emit_web(crate::web_events::WebEv::Redirected { boss: tgt, ally });
        Some(ally)
    }

    /// `Map.swap_places`: two one-square creatures exchange squares (not
    /// movement: no speed, no opportunity attacks, no triggers).
    pub(crate) fn swap_places(&mut self, a: usize, b: usize) {
        let (pa, pb) = (self.units[a].pos, self.units[b].pos);
        let (ia, ib) = (self.grid.index(pa.0, pa.1), self.grid.index(pb.0, pb.1));
        self.occ[ia] = Some(b as u8);
        self.occ[ib] = Some(a as u8);
        self.units[a].pos = pb;
        self.units[b].pos = pa;
        self.reveal_exposed_hiders();
    }

    /// `AttackAction.consume_resource` (thrown weapons, action economy and
    /// multiattack).
    fn consume_attack(&mut self, src: usize, atk: usize, reaction: bool,
                      weapon: Option<crate::rule34::WeaponHandle>) {
        let t = self.units[src].t.clone();
        let def = &t.attacks[atk];
        if def.recharge.is_some() && !self.units[src].recharge_spent.contains(&def.name) {
            self.units[src].recharge_spent.push(def.name);
        }
        if let (true, Some(k)) = (def.thrown, def.npc_item) {
            // an NPC throw spends one of the items its attack is made with
            // (hit, miss or blind miss); the thrown item is not tracked
            let n = &mut self.units[src].items[k as usize];
            *n = (*n - 1).max(0);
            self.notes.npc_throws += 1;
        } else if def.thrown {
            // a spare copy in the inventory goes first, then the held one
            // is unequipped (it lands at the target's square, N20-041)
            let tracked = self.units[src].weapon_state.is_some();
            if let Some(handle) = weapon.or_else(|| {
                if tracked { self.r34_default_weapon_handle(src, atk) } else { None }
            }) {
                self.r34_throw_weapon(src, handle);
            } else if let Some(i) = def.item {
                let unit = &mut self.units[src];
                match t.spares.iter().position(|s| s.0 == i) {
                    Some(k) if unit.spares[k] > 0 => {
                        unit.spares[k] -= 1;
                        self.notes.thrown_spare += 1;
                    }
                    _ => {
                        unit.gear_off |= 1 << i;
                        self.notes.thrown_held += 1;
                    }
                }
            }
        }
        {
            let u = &mut self.units[src];
            if def.multiattack_group.is_some() && !reaction && !def.bonus_action {
                u.ma_started = true;
            }
            if reaction {
                u.reaction = (u.reaction - 1).max(0);
            } else if def.bonus_action {
                u.bonus = (u.bonus - 1).max(0);
            } else if self.rule_version >= 23 && t.pc && u.extra_attacks_remaining > 0 {
                u.extra_attacks_remaining -= 1;
            } else {
                u.action = (u.action - 1).max(0);
                if self.rule_version >= 23 && t.pc && t.extra_attacks > 1 {
                    u.extra_attacks_remaining = i32::from(t.extra_attacks) - 1;
                }
            }
            // `two_weapon`: an attack with a light weapon (hand slots 0.5)
            // sets it unless already set; any other attack clears it (NPC
            // actions have no weapon item)
            let light = t.pc && def.item.is_some_and(|i| t.gear[i as usize].1 == 0.5);
            u.two_weapon = light && !u.two_weapon;
            // the attack reveals a hidden attacker
            u.break_stealth();
        }
        if (t.pc && !(self.rule_version >= 29 && self.is_wild_shaped(src))) || def.bonus_action {
            return;
        }
        let name = def.name;
        let mut narrowed = false;
        if !self.units[src].ma_combos.is_empty() && def.multiattack_group.is_some() && !reaction {
            self.narrow_multiattack(src, Some(name));
            narrowed = true;
            if self.units[src].ma_groups.iter().all(|(_, v)| v.is_empty()) {
                self.clear_multiattack(src);
            }
        }
        if !narrowed {
            let mut clear = false;
            for (_, attacks) in self.units[src].ma_groups.iter_mut() {
                if let Some(i) = attacks.iter().position(|n| *n == name) {
                    attacks.remove(i);
                    if attacks.is_empty() {
                        clear = true;
                    }
                }
            }
            if clear {
                self.clear_multiattack(src);
            }
        }
    }

    // ------------------------------------------------------------------
    // Damage, death, healing
    // ------------------------------------------------------------------

    /// `Entity.take_damage`.
    /// `_third_party_reaction_scan`: on a hit, every other conscious creature
    /// with its reaction lists its prepared spells, which creates a PC's
    /// lazily registered free-cast pools.
    pub fn reaction_scan(&mut self, src: usize, tgt: usize, hit: bool) {
        if !hit {
            return;
        }
        for j in 0..self.units.len() {
            if j == src || j == tgt {
                continue;
            }
            let u = &self.units[j];
            if u.t.pc && u.t.caster.is_some() && u.conscious() && u.has_reaction() {
                self.units[j].pools_init = true;
            }
        }
    }

    pub fn take_damage(
        &mut self,
        u: usize,
        dmg: i32,
        dt: Dmg,
        critical: bool,
        hit_state: Option<&mut HitState>,
        attacker: Option<usize>,
    ) -> Option<i32> {
        if self.rule_version >= 28 && self.try_lightning_absorption(u, dmg, dt) {
            return Some(0);
        }
        let was_up = self.units[u].hp > 0;
        let total = self.adjusted_damage(u, dmg, dt)?;
        let res = self.apply_adjusted_damage(u, total, dt, critical, hit_state, attacker);
        if self.rule_version >= 33 && was_up && self.units[u].hp <= 0 && self.pending_decision.is_none() {
            self.dispatch_ready_triggers_ex("goes_down", u, None, attacker);
        }
        res
    }

    pub(crate) fn damage_resisted(&self, u: usize, dt: Dmg) -> bool {
        let t = &self.units[u].t;
        (t.immune & dt.bit() == 0) && self.resists(u, dt) && (t.vulnerable & dt.bit() == 0)
    }

    pub(crate) fn damage_immune(&self, u: usize, dt: Dmg) -> bool {
        (self.units[u].t.immune & dt.bit() != 0)
            || (self.rule_version >= 37 && dt == Dmg::Thunder && self.r37_in_silence(u))
    }

    pub(crate) fn damage_vulnerable(&self, u: usize, dt: Dmg) -> bool {
        let t = &self.units[u].t;
        !self.damage_immune(u, dt) && (t.vulnerable & dt.bit() != 0) && !self.resists(u, dt)
    }

    pub(crate) fn adjusted_damage(&self, u: usize, dmg: i32, dt: Dmg) -> Option<i32> {
        let t = &self.units[u].t;
        if self.damage_immune(u, dt) { return None; }
        let amount = match (self.resists(u, dt), t.vulnerable & dt.bit() != 0) {
            (true, false) => dmg.div_euclid(2),
            (false, true) => dmg * 2,
            _ => dmg,
        };
        Some(amount.max(0))
    }

    pub(crate) fn apply_adjusted_damage(&mut self, u: usize, mut total: i32, dt: Dmg, critical: bool,
                             hit_state: Option<&mut HitState>, attacker: Option<usize>) -> Option<i32> {
        let t = self.units[u].t.clone();
        // Rule 26: damage absorbed by temporary hit points is still damage
        // taken for Concentration (SRD 5.2.1 p. 179, Temporary Hit Points).
        let taken = total;
        // temporary hit points
        let temp_before = self.units[u].temp_hp;
        if total > 0 && temp_before > 0 {
            let absorbed = total.min(temp_before);
            total -= absorbed;
            self.units[u].temp_hp -= absorbed;
            if self.web_replay_version >= 36 && absorbed > 0 {
                self.emit_web(crate::web_events::WebEv::TempHpAbsorbed { target: u, absorbed });
            }
        }
        // `after_take_damage_hook` lists the target's prepared spells
        if total > 0
            && self.units[u].t.pc
            && self.units[u].conscious()
            && attacker.is_some_and(|a| a != u)
            && self.units[u].has_reaction()
        {
            self.units[u].pools_init = true;
            if self.rule_version >= 36 {
                if let Some(att) = attacker {
                    self.r36_try_hellish_rebuke(u, att);
                }
            }
        }
        let hp_before = self.units[u].hp;
        let already_down = if self.rule_version >= 32 {
            self.units[u].dead() || (self.units[u].unconscious() && hp_before <= 0)
        } else {
            self.units[u].unconscious() || self.units[u].dead()
        };
        let already_dying = if self.rule_version >= 32 {
            !self.units[u].dead() && self.units[u].unconscious() && hp_before <= 0
        } else {
            self.units[u].unconscious()
        };
        // `kill_at_zero` (a mummy's Rotting Fist): only a drop from above 0
        let kill_at_zero = !already_down && hit_state.as_deref().is_some_and(|h| h.kill_at_zero);
        self.units[u].hp -= total;
        let mut overflow = (-self.units[u].hp).max(0);
        let mut hs = hit_state;
        if let Some(h) = hs.as_deref_mut() {
            if overflow > 0 {
                overflow += h.overflow;
                h.overflow = overflow;
            }
        }
        if self.rule_version >= 29 && taken > 0 {
            self.r29_wake_sleep(u);
        }
        if self.rule_version >= 28 && total > 0 {
            if self.units[u].homunculus_sleep {
                self.units[u].homunculus_sleep = false;
                if self.units[u].hp > 0 {
                    self.units[u].remove_status(St::Unconscious);
                }
            }
            if dt == Dmg::Fire && t.aversion_to_fire {
                let own_turn = self.started && !self.order.is_empty() && self.current() == u;
                self.units[u].aversion_to_fire_turns = if own_turn { 2 } else { 1 };
            }
        }
        if self.units[u].hp <= 0 && total > 0 && !already_down {
            if self.try_undead_fortitude(u, total, dt, critical) {
                overflow = 0;
                if let Some(h) = hs.as_deref_mut() {
                    h.overflow = 0;
                }
            } else if self.rule_version >= 28
                && !kill_at_zero
                && overflow < self.max_hp_of(u)
                && t.relentless_endurance
                && !self.units[u].relentless_endurance_used
            {
                self.units[u].hp = 1;
                self.units[u].relentless_endurance_used = true;
                overflow = 0;
                if let Some(h) = hs.as_deref_mut() {
                    h.overflow = 0;
                }
                if self.web_replay_version >= 35 {
                    let pos = self.units[u].pos;
                    self.emit_web(crate::web_events::WebEv::RelentlessEndurance { u, pos });
                }
            }
        }
        let counted = hs.as_deref().map(|h| h.death_fail_counted).unwrap_or(false);
        if let Some(h) = hs.as_deref_mut() {
            if total > 0 {
                h.death_fail_counted = true;
            }
        }
        if already_dying && !counted {
            self.units[u].remove_status(St::Stable);
            let failures = if critical { 2 } else { 1 };
            self.units[u].death_fails += failures;
            self.emit_web(crate::web_events::WebEv::DeathSave { u, outcome: DeathSave::Damage { failures }, round: self.round });
            if self.units[u].death_fails >= 3 {
                self.make_dead_with_reason(u, Some("3 failed death saves"));
                self.units[u].death_saves = 0;
                self.units[u].death_fails = 0;
            }
        }
        let hp = self.units[u].hp;
        if self.rule_version >= 7 && hp <= 0 {
            if let Some(c) = self.units[u].concentration {
                let obj = &self.objs[c as usize];
                let spell = obj.spell;
                let label = obj.conc_label();
                self.emit_web(crate::web_events::WebEv::ConcentrationEnded { target: u, spell, label });
            }
        }
        // massive damage compares with the current maximum (N20-014)
        let max_now = self.max_hp_of(u);
        if self.units[u].dead() {
        } else if hp <= 0 && kill_at_zero {
            self.notes.kill_at_zero += 1;
            self.make_dead_with_reason(u, Some("Rotting Fist"));
        } else if hp < 0 && overflow >= max_now {
            if self.rule_version < 13 || t.pc {
                self.emit_web(crate::web_events::WebEv::MassiveDamage { target: u, excess: overflow, maximum: max_now });
            }
            self.make_dead_with_reason(u, if t.pc { Some("massive damage") } else { None });
        } else if hp <= 0 {
            if already_down {
            } else if !t.pc {
                self.make_dead(u);
            } else {
                self.make_unconscious(u);
            }
            if let Some(c) = self.units[u].concentration {
                self.dismiss_effect(u, c);
            }
        } else if self.rule_version >= 26 {
            if self.units[u].concentration.is_some() && taken > 0 {
                match hs.as_deref_mut().filter(|h| h.pool_concentration) {
                    Some(h) => {
                        if h.concentration_pool == 0 {
                            self.next_concentration_pool += 1;
                            h.concentration_pool = self.next_concentration_pool;
                        }
                        let id = h.concentration_pool;
                        match self.pending_concentration.iter_mut().find(|e| e.0 == id) {
                            Some(e) => e.2 += taken,
                            None => self.pending_concentration.push((id, u, taken)),
                        }
                    }
                    None => self.concentration_check(u, taken),
                }
            }
        } else if let Some(c) = self.units[u].concentration.filter(|_| total > 0 || self.rule_version < 7) {
            // concentration check: DC max(10, half the damage taken)
            let dc = 10.max(total.div_euclid(2));
            let (save, roll) = self.save_with_dc(u, Ability::Con, dc, false, 0, false, false, false);
            let obj = &self.objs[c as usize];
            let spell = obj.spell;
            let label = obj.conc_label();
            self.emit_web(crate::web_events::WebEv::ConcentrationSave { target: u, spell, label, roll, dc, passed: save >= dc });
            if save < dc {
                self.dismiss_effect(u, c);
            }
        }
        if self.units[u].hp <= 0 {
            self.units[u].hp = 0;
        }
        if self.rule_version >= 36 && hp_before > 0 && self.units[u].hp <= 0 && !already_down {
            self.r36_on_unit_dropped(u, attacker);
        }
        if self.rule_version >= 37 && hp_before > 0 && self.units[u].hp <= 0 && !already_down {
            self.r37_on_unit_dropped(u);
        }
        if total > 0 {
            if let Some(att) = attacker {
                if !self.units[u].charmed_by.is_empty() {
                    self.on_harmed_while_charmed(u, att);
                }
            }
            self.on_damaged_turn_fear(u);
            if self.has_effect(u, EffKey::HypnoticPattern) {
                self.release_hypnotic_pattern(u);
            }
            if self.units[u].lured_by.is_some() {
                self.on_damaged_lured(u, attacker);
            }
        }
        // item['_applied_damage']
        Some(total)
    }

    /// `Entity._concentration_damage_check(damage)` (rule 26): one
    /// Constitution save, DC max(10, half the damage taken).
    fn concentration_check(&mut self, u: usize, damage: i32) {
        let Some(c) = self.units[u].concentration else { return };
        if damage <= 0 {
            return;
        }
        let dc = 10.max(damage.div_euclid(2));
        let eldritch_mind = self.rule_version >= 36 && self.units[u].t.eldritch_mind;
        let (save, roll) = self.save_with_dc(u, Ability::Con, dc, false, 0, false, false, eldritch_mind);
        let obj = &self.objs[c as usize];
        let spell = obj.spell;
        let label = obj.conc_label();
        self.emit_web(crate::web_events::WebEv::ConcentrationSave { target: u, spell, label, roll, dc, passed: save >= dc });
        if save < dc {
            self.dismiss_effect(u, c);
        }
    }

    /// The end of `Battle.commit` (rule 26): each weapon hit's pooled
    /// Concentration damage gets one save, for a creature still above 0 HP
    /// and still concentrating.
    pub(crate) fn flush_pending_concentration(&mut self) {
        if self.pending_concentration.is_empty() {
            return;
        }
        for (_, u, damage) in std::mem::take(&mut self.pending_concentration) {
            if damage > 0 && self.units[u].hp > 0 && !self.units[u].dead() && self.units[u].concentration.is_some() {
                self.concentration_check(u, damage);
            }
        }
    }

    /// `monster_traits.try_undead_fortitude`.
    fn try_undead_fortitude(&mut self, u: usize, damage: i32, dt: Dmg, critical: bool) -> bool {
        let Some((dc_base, bypass)) = self.units[u].t.undead_fortitude else { return false };
        if damage <= 0 || critical || bypass & dt.bit() != 0 {
            return false;
        }
        let dc = dc_base + damage;
        let (total, roll) = self.save_throw_fmt(u, Ability::Con);
        let success = total >= dc;
        if success {
            self.units[u].hp = 1;
        }
        let pos = self.units[u].pos;
        self.emit_web(crate::web_events::WebEv::UndeadFortitude { u, pos, success, roll, dc });
        success
    }

    /// `Entity.make_dead`.
    #[cold]
    #[inline(never)]
    fn clear_dead_occ_multisquare(&mut self, u: usize, pos: Pos) {
        let sz = self.units[u].t.token_size;
        if sz == 1 {
            let cell = self.grid.index(pos.0, pos.1);
            if self.occ[cell] == Some(u as u8) {
                self.occ[cell] = self.units.iter().enumerate().position(|(i, other)| {
                    !other.dead() && other.riding.is_none() && self.unit_occupies(i, pos)
                }).map(|i| i as u8);
            }
        } else {
            for c in UnitCells::new(pos, sz) {
                if !self.grid.in_bounds(c.0, c.1) { continue; }
                let cell = self.grid.index(c.0, c.1);
                if self.occ[cell] == Some(u as u8) {
                    self.occ[cell] = self.units.iter().enumerate()
                        .position(|(i, other)| !other.dead() && other.riding.is_none() && self.unit_occupies(i, c))
                        .map(|i| i as u8);
                }
            }
        }
    }

    fn make_dead(&mut self, u: usize) {
        self.make_dead_with_reason(u, None);
    }

    fn make_dead_with_reason(&mut self, u: usize, reason: Option<&'static str>) {
        if self.units[u].dead() {
            return;
        }
        let pos = self.units[u].pos;
        let monster = self.units[u].team == 1;
        // Release grapples held by or holding `u` (`entity.py:1486-1489`).
        self.drop_all_grapples(u);
        let grapplers: Vec<usize> = self.units[u].grappled_by.iter().map(|&(g, _)| g).collect();
        for g in grapplers {
            self.release_grapple(g, u);
        }
        let gt = self.gt();
        let unit = &mut self.units[u];
        unit.add_status(St::Dead);
        unit.dead_at = gt;
        if self.rule_version >= 8 {
            if !self.any_large {
                let cell = self.grid.index(pos.0, pos.1);
                if self.occ[cell] == Some(u as u8) {
                    self.occ[cell] = self.units.iter().position(|other| !other.dead() && other.pos == pos).map(|i| i as u8);
                }
            } else {
                self.clear_dead_occ_multisquare(u, pos);
            }
        }
        self.end_rage_if_incapacitated(u);
        if self.units[u].t.death_burst.is_some() {
            self.trigger_death_burst(u);
        }
        let unit = &mut self.units[u];
        unit.do_prone();
        unit.remove_status(St::Stable);
        unit.remove_status(St::Unconscious);
        if self.rule_version >= 26 {
            // Rule 26 (`Entity.make_dead`): dying only breaks Concentration
            // (SRD 5.2.1 p. 179); the creature's other effects persist.
            if let Some(obj) = self.units[u].concentration {
                self.dismiss_effect(u, obj);
            }
        } else {
            // "dismiss all effects": every effect the creature cast (a snapshot;
            // `remove_effect` rebinds the list, so none is skipped)
            let casted: Vec<u32> = self.units[u].casted.iter().map(|c| c.1).collect();
            for obj in casted {
                self.dismiss_effect(u, obj);
            }
        }
        // `SourceTurnExpiry.died`: the fear this creature caused ends now
        self.end_source_fear_of(u);
        if self.rule_version >= 17 {
            for tgt in 0..self.units.len() {
                if self.units[tgt].charmed_by.iter().any(|c| c.source == u) {
                    self.end_charm(tgt, u);
                }
            }
        }
        self.emit_web(crate::web_events::WebEv::Died { u, pos, monster, reason });
    }

    /// `Entity.make_unconscious`.
    fn make_unconscious(&mut self, u: usize) {
        if self.units[u].unconscious() || self.units[u].dead() {
            return;
        }
        self.drop_all_grapples(u);
        let unit = &mut self.units[u];
        unit.do_prone();
        unit.statuses.push(St::Unconscious);
        self.lose_dodge_if_ineligible(u);
        self.end_rage_if_incapacitated(u);
        let unit = &mut self.units[u];
        unit.remove_status(St::Stable);
        // only concentration ends (N20-005); the caster's other spells run
        // their duration, and its start-of-turn hooks still fire
        // (`Battle.start_turn`)
        if let Some(c) = self.units[u].concentration {
            self.dismiss_effect(u, c);
        }
        self.emit_web(crate::web_events::WebEv::Unconscious { u });
    }

    /// `Entity.heal`.
    pub fn heal(&mut self, u: usize, amount: i32) {
        if self.units[u].dead() {
            return;
        }
        if self.units[u].cursed && amount != 0 {
            self.notes.heals_blocked += 1;
            if self.rule_version >= 8 && amount > 0 {
                self.emit_web(crate::web_events::WebEv::HealingBlocked { target: u });
            }
        }
        let mhp = self.max_hp_of(u);
        let unit = &mut self.units[u];
        // `heal_override` (the curse): nothing is restored
        let amount = if unit.cursed { 0 } else { amount };
        unit.hp = mhp.min(unit.hp + amount);
        if self.rule_version >= 28 && unit.berserk_active && unit.hp >= mhp {
            unit.berserk_active = false;
        }
        if unit.hp > 0 && amount > 0 {
            unit.death_saves = 0;
            unit.death_fails = 0;
            if unit.unconscious() {
                unit.remove_status(St::Unconscious);
                unit.remove_status(St::Stable);
            }
        }
    }

    /// `Entity.death_saving_throw`.
    fn death_saving_throw(&mut self, u: usize) {
        let mode = if self.has_effect(u, EffKey::BeaconOfHope) { RollMode::Advantage } else { RollMode::Normal };
        let (face, draw) = self.roll_d20_raw(u, "death_saving_throw", mode);
        let bless = (self.rule_version >= 13 && self.has_effect(u, EffKey::Bless))
            .then(|| self.roll_dice(u, "bless", 1, 4)[0]);
        let passed = face != 1 && face + bless.unwrap_or(0) >= 10;
        let regained_hp = face == 20 && !self.units[u].cursed;
        let stabilized = !regained_hp && passed && (self.units[u].death_saves + 1) >= 3;
        if self.web_events.is_some() {
            let mut description = crate::web_events::fmt_d20_roll(draw, mode, 0, bless);
            if self.rule_version >= 13 && face == 1 {
                description.push_str(" (2 failures)");
            }
            let outcome = DeathSave::Roll { passed, description, stabilized, regained_hp };
            self.emit_web(crate::web_events::WebEv::DeathSave { u, outcome, round: self.round });
        }
        // a cursed creature can't regain the Hit Point: a plain success (N20-044)
        if regained_hp {
            let unit = &mut self.units[u];
            unit.remove_status(St::Unconscious);
            unit.remove_status(St::Stable);
            self.heal(u, 1);
        } else if passed {
            let unit = &mut self.units[u];
            unit.death_saves += 1;
            if unit.death_saves >= 3 {
                unit.death_saves = 0;
                unit.death_fails = 0;
                unit.add_status(St::Stable);
            }
        } else {
            let unit = &mut self.units[u];
            unit.death_fails += if face == 1 { 2 } else { 1 };
            if unit.death_fails >= 3 {
                self.make_dead_with_reason(u, Some("3 failed death saves"));
                self.units[u].death_saves = 0;
                self.units[u].death_fails = 0;
            }
        }
    }

    // ------------------------------------------------------------------
    // Digest and descriptors
    // ------------------------------------------------------------------

    /// The recorder's `digest(arena)`.
    pub fn digest(&self) -> StateDigest {
        let units = self
            .units
            .iter()
            .enumerate()
            .filter(|(i, _)| self.rule_version < 34 || !self.steed_dismissed(*i))
            .map(|(i, u)| {
                let mut st: Vec<String> = u.statuses.iter().map(|s| s.name().to_string()).collect();
                if self.rule_version >= 33 && self.has_effect(i, EffKey::Commanded) {
                    st.push("commanded".to_string());
                }
                st.sort();
                let mut bst = Vec::new();
                if u.dodge {
                    bst.push("dodge".to_string());
                }
                if u.disengage {
                    bst.push("disengage".to_string());
                }
                bst.sort();
                let fighter = u.t.fighter;
                let caster = u.t.caster.as_ref();
                let sorcerer = u.t.sorcerer;
                UnitDigest {
                    id: u.id.clone(),
                    pos: Some([u.pos.0, u.pos.1]),
                    hp: u.hp,
                    mhp: self.max_hp_of(i),
                    thp: u.temp_hp,
                    st,
                    fx: {
                        let mut fx = Vec::new();
                        if !u.stench_poison.is_empty() {
                            fx.push(format!("poisoned:{}", u.stench_poison.len()));
                        }
                        if u.str_drain.is_some() {
                            fx.push("strength_override:1".to_string());
                        }
                        if !u.paralysis.is_empty() {
                            fx.push(format!("timed_condition:{}", u.paralysis.len()));
                        }
                        if u.cursed {
                            fx.push("heal_override:1".to_string());
                        }
                        fx.extend(self.effect_counts(i));
                        fx.sort();
                        if self.rule_version >= 28 && u.aversion_to_fire_turns > 0 {
                            fx.push("ability_check_advantage_modifier:1".to_string());
                            fx.push("attack_advantage_modifier:1".to_string());
                            fx.sort();
                        }
                        if self.rule_version >= 29 {
                            let mut changed = false;
                            if let Some(ds) = u.druid_state.as_deref() {
                                if ds.shillelagh { fx.push("shillelagh:1".to_string()); changed = true; }
                                if ds.produce_flame { fx.push("produce_flame:1".to_string()); changed = true; }
                                if ds.longstrider {
                                    fx.push("longstrider:1".to_string());
                                    fx.push("speed_override:1".to_string());
                                    changed = true;
                                }
                                if ds.barkskin {
                                    fx.push("ac_override:1".to_string());
                                    fx.push("barkskin:1".to_string());
                                    changed = true;
                                }
                                if ds.protection_from_poison {
                                    fx.push("protection_from_poison:1".to_string());
                                    fx.push("resistance_override:1".to_string());
                                    changed = true;
                                }
                                if ds.cant_opportunity_attack {
                                    fx.push("cant_opportunity_attack:1".to_string());
                                    changed = true;
                                }
                                if ds.call_lightning.is_some() {
                                    fx.push("call_lightning:1".to_string());
                                    changed = true;
                                }
                                if ds.sleep_src.is_some() {
                                    fx.push("sleep:1".to_string());
                                    changed = true;
                                }
                            }
                            if self.fog_clouds.iter().any(|z| z.caster == i) {
                                fx.push("fog_cloud:1".to_string());
                                changed = true;
                            }
                            if changed {
                                fx.sort();
                            }
                        }
                        if self.rule_version >= 35 {
                            let mut changed = false;
                            if !u.stun_pass_half_speed_by.is_empty() {
                                let n = u.stun_pass_half_speed_by.len();
                                if let Some(entry) = fx.iter_mut().find(|s| s.starts_with("speed_override:")) {
                                    let cur: usize = entry.split(':').nth(1).and_then(|v| v.parse().ok()).unwrap_or(1);
                                    *entry = format!("speed_override:{}", cur + n);
                                } else {
                                    fx.push(format!("speed_override:{n}"));
                                }
                                fx.push(format!("stunning_strike_pass:{n}"));
                                changed = true;
                            }
                            if !u.stunned_by.is_empty() {
                                fx.push(format!("stunning_strike_marker:{}", u.stunned_by.len()));
                                changed = true;
                            }
                            if changed {
                                fx.sort();
                            }
                        }
                        fx
                    },
                    bst,
                    res: [u.action, u.bonus, u.reaction, u.movement],
                    ds: [u.death_saves, u.death_fails],
                    strength: u.t.abil[0],
                    sl: caster.filter(|_| u.t.pc).map(|_| {
                        if self.rule_version >= 27 {
                            vec![u.slots[1], u.slots[2], u.slots[3]]
                        } else {
                            vec![u.slots[1], u.slots[2]]
                        }
                    }),
                    conc: u.concentration.map(|c| self.objs[c as usize].conc_name().to_string()),
                    cd: caster.filter(|_| u.t.channel_divinity).map(|_| u.cd),
                    ws: if self.rule_version >= 29 && u.t.druid_level >= 2 {
                        let left = u.druid_state.as_deref().map_or(u.t.wild_shape_uses, |s| s.wild_shape_uses_left);
                        let form = u.druid_state.as_deref().and_then(|s| s.wild_shape.as_ref()).map_or(String::new(), |o| o.form.clone());
                        Some((left, form))
                    } else { None },
                    pools: {
                        let mut m = std::collections::BTreeMap::new();
                        if let Some(c) = caster {
                            for (s, name) in c.free_casts.iter().zip(c.free_cast_pools.iter()) {
                                if u.pools_init
                                    || (self.rule_version >= 34 && matches!(*name, "paladins_smite" | "faithful_steed"))
                                    || (self.rule_version >= 37 && *name == "favored_enemy")
                                {
                                    let count = if self.rule_version >= 37 && *name == "favored_enemy" {
                                        u.free_casts.iter().filter(|&&x| x == *s).count() as i32
                                    } else if u.free_casts.contains(s) {
                                        1
                                    } else {
                                        0
                                    };
                                    m.insert(name.to_string(), count);
                                }
                            }
                            if u.pools_init {
                                for &(name, val) in &c.inert_pools {
                                    m.insert(name.to_string(), val);
                                }
                            }
                        }
                        if self.rule_version >= 28 && u.t.adrenaline_rush_uses > 0 {
                            m.insert("adrenaline_rush".to_string(), u.adrenaline_rush_left);
                        }
                        if self.rule_version >= 34 && u.t.lay_on_hands_max > 0 {
                            m.insert("lay_on_hands".to_string(), i32::from(u.lay_on_hands_remaining));
                        }
                        if self.rule_version >= 35 && u.t.focus_max > 0 {
                            m.insert("monks_focus".to_string(), i32::from(self.r35_focus_remaining(i)));
                        }
                        if self.rule_version >= 36 && u.t.warlock_level >= 2 {
                            m.insert("magical_cunning".to_string(), 1);
                        }
                        if self.divine_sense_active(i) {
                            m.insert("divine_sense_until".to_string(), u.divine_sense_until.unwrap());
                        }
                        if m.is_empty() { None } else { Some(m) }
                    },
                    hx: self.r36_hex_digest(i),
                    hm: self.r37_hm_digest(i),
                    sp: sorcerer.then_some(u.sorcery_points),
                    isc: sorcerer.then_some(u.innate_sorcery),
                    isu: if sorcerer { u.innate_until } else { None },
                    sw: fighter.then_some(u.second_wind_count),
                    action_surge: (u.t.action_surge_uses > 0).then_some(u.action_surge_count),
                    asu: (u.t.action_surge_uses > 0).then_some(u.action_surge_flag),
                    rg: u.t.barbarian.then(|| {
                        [
                            u.rage_count,
                            u.raging as i32,
                            u.rage_extended as i32,
                            u.reckless as i32,
                            u.attack_rolled as i32,
                            u.frenzy_hit as i32,
                        ]
                    }),
                    cv: (u.cleave.is_some() || u.cleave_used).then(|| {
                        let mut v = vec![if u.cleave_used { "used".to_string() } else { "-".to_string() }];
                        if let Some((_, cands)) = &u.cleave {
                            v.extend(cands.iter().map(|&c| self.units[c].id.clone()));
                        }
                        v
                    }),
                    ear: (u.extra_attacks_remaining > 0).then_some(u.extra_attacks_remaining),
                    tsm: (u.tactical_shift_movement > 0).then_some(u.tactical_shift_movement),
                }
            })
            .collect();
        StateDigest {
            round: self.round,
            cur: if self.started && !self.order.is_empty() { Some(self.units[self.current()].id.clone()) } else { None },
            units,
        }
    }

    /// The recorder's `describe(action)`.
    pub fn describe(&self, src: usize, act: &Act) -> String {
        match act {
            Act::Move(path) => {
                let cells: Vec<String> = path.iter().map(|p| format!("{},{}", p.0, p.1)).collect();
                format!("move:{}", cells.join(";"))
            }
            Act::BlindAttack { atk, square, .. } => {
                let def = &self.units[src].t.attacks[*atk];
                let thrown = if def.thrown { ":thrown" } else { "" };
                format!("attack:{}{thrown}:@{},{}", def.name, square.0, square.1)
            }
            Act::Attack { atk, target, reaction } => {
                let def = &self.units[src].t.attacks[*atk];
                let mut s = if def.thrown {
                    format!("attack:{}:thrown:>{}", def.name, self.units[*target].id)
                } else {
                    format!("attack:{}:>{}", def.name, self.units[*target].id)
                };
                if *reaction {
                    s.push_str(":reaction");
                }
                s
            }
            Act::Spell(c) => {
                let mut s = format!("spell:{}:L{}", c.spell.key(), c.at_level);
                if self.rule_version >= 9 && c.free { s.push_str(":free"); }
                if let Some(word) = c.cmd {
                    s.push_str(&format!(":cmd={}", word.key()));
                }
                if self.rule_version >= 36 && c.spell == SpellId::Hex {
                    let ab = c.hex_ability.unwrap_or(Ability::Str);
                    s.push_str(&format!(":ab={}", crate::rule36::hex_ability_key(ab)));
                }
                if let Some(mm) = c.mm {
                    if let Some(ht) = c.heightened_target.filter(|_| c.point.is_some() || c.multi) {
                        s.push_str(&format!(":mm={}:{}", mm.key(), self.units[ht].id));
                    } else {
                        s.push_str(&format!(":mm={}", mm.key()));
                    }
                }
                if !c.targets.is_empty() {
                    let ids: Vec<&str> = c.targets.iter().map(|&t| self.units[t].id.as_str()).collect();
                    s.push_str(&format!(":>{}", ids.join(",")));
                } else if let Some(p) = c.point {
                    s.push_str(&format!(":@{},{}", p.0, p.1));
                }
                s
            }
            Act::DivineSpark { target, heal, .. } => {
                format!("divine_spark:mode={}:>{}", if *heal { "heal" } else { "harm" }, self.units[*target].id)
            }
            Act::CreateSpellSlot { level } | Act::ConvertSpellSlot { level } | Act::FontOfInspiration { level } => format!("{}:L{level}", act.kind()),
            Act::SpiritualWeaponMove { to } => format!("spiritual_weapon_move:@{},{}", to.0, to.1),
            Act::SpiritualWeaponAttack { target } => format!("spiritual_weapon_attack:>{}", self.units[*target].id),
            Act::RedirectAttack { ally, .. } => format!("redirect_attack:>{}:reaction", self.units[*ally].id),
            Act::Cleave { target, .. } => format!("cleave:>{}", self.units[*target].id),
            Act::FirstAid { target } => format!("first_aid:>{}", self.units[*target].id),
            Act::EscapeGrapple { target } => format!("escape_grapple:>{}", self.units[*target].id),
            Act::BreakFree { target } => format!("break_free:>{}", self.units[*target].id),
            Act::DropGrapple { target } => format!("drop_grapple:>{}", self.units[*target].id),
            Act::NpcAreaAbility { idx, target } => {
                let name = self.units[src].t.area_abilities[*idx].name;
                match target {
                    Some(p) => format!("npc_area_ability:{name}:@{},{}", p.0, p.1),
                    None => format!("npc_area_ability:{name}"),
                }
            }
            Act::NpcTeleport { idx, dest } => {
                let name = self.units[src].t.teleports[*idx].name;
                format!("npc_teleport:{name}:@{},{}", dest.0, dest.1)
            }
            Act::LuringSong => "luring_song".to_string(),
            Act::NpcVanish => "npc_vanish".to_string(),
            Act::BardicInspiration { target } => format!("bardic_inspiration:>{}", self.units[*target].id),
            Act::ShakeAwake { target } => format!("shake_awake:>{}", self.units[*target].id),
            Act::DashBonus => "dash_bonus".into(),
            Act::SteadyAim => "steady_aim".into(),
            Act::AdrenalineRush => "adrenaline_rush".into(),
            Act::TwoWeaponAttack { target, .. } => {
                format!("two_weapon_attack:>{}", self.units[*target].id)
            }
            Act::CunningStrikeAttack { atk, target, strike } => {
                format!("cunning_strike:{}:{}>{}", strike.key(), self.units[src].t.attacks[*atk].name, self.units[*target].id)
            }
            Act::CunningStrikeWithdraw(path) => {
                let dest = path.last().copied().unwrap_or(self.units[src].pos);
                format!("cunning_strike_withdraw:{},{}", dest.0, dest.1)
            }
            Act::FirstAidBonus { target } => format!("first_aid:>{}", self.units[*target].id),
            Act::WildShape { form_idx } => {
                let form = self.units[src].t.wild_shape_forms.get(*form_idx).map(|s| s.as_str()).unwrap_or("wolf");
                format!("wild_shape:{form}")
            }
            Act::RevertWildShape => "revert_wild_shape".to_string(),
            Act::MountSteed { steed } => format!("mount_steed:>{}", self.units[*steed].id),
            Act::DismountSteed { pos } => format!("dismount_steed:@{},{}", pos.0, pos.1),
            Act::SteedHeal { target } | Act::SteedGlare { target } => format!("{}:>{}", act.kind(), self.units[*target].id),
            Act::SteedFeyStep { destination } => format!("steed_fey_step:@{},{}", destination.0, destination.1),
            Act::MartialArtsUnarmed { target } => format!("martial_arts_unarmed:>{}", self.units[*target].id),
            Act::FlurryOfBlows { target } => format!("flurry_of_blows:>{}", self.units[*target].id),
            Act::PatientDefenseDisengage => "patient_defense:disengage".to_string(),
            Act::PatientDefenseDodge => "patient_defense:disengage_dodge".to_string(),
            Act::StepOfTheWindDash => "step_of_the_wind:dash".to_string(),
            Act::StepOfTheWindDisengageDash => "step_of_the_wind:disengage_dash".to_string(),
            Act::UncannyMetabolism => "uncanny_metabolism".to_string(),
            Act::HexTransfer { target } => format!("hex_transfer:>{}", self.units[*target].id),
            Act::MoveHuntersMark { target } => format!("move_hunters_mark:>{}", self.units[*target].id),
            Act::HordeBreakerAttack { atk, target } => {
                let w = self.units[src].t.attacks[*atk].name;
                format!("horde_breaker:{w}:>{}", self.units[*target].id)
            }
            Act::EnsnaringStrike { slot_level, .. } => format!("ensnaring_strike:l{slot_level}"),
            Act::DeflectAttacksReaction => "deflect_attacks:reaction".to_string(),
            Act::DeflectAttacksRedirect { target } => format!("deflect_attacks_redirect:>{}", self.units[*target].id),
            Act::OpenHandChoice { mode } => match mode {
                crate::rule35::OpenHandMode::Addle => "open_hand_addle".to_string(),
                crate::rule35::OpenHandMode::Push => "open_hand_push".to_string(),
                crate::rule35::OpenHandMode::Topple => "open_hand_topple".to_string(),
            },
            Act::StunningStrikeChoice => "stunning_strike".to_string(),
            Act::MoveSteed { path } => format!("move_steed:{}",
                path.iter().map(|(x, y)| format!("{x},{y}")).collect::<Vec<_>>().join(";")),
            Act::FindSteed { kind, pos, level, free } => {
                format!("spell:find_steed:L{level}:{}:{}:@{},{}",
                    if *free { "free" } else { "slot" }, kind.key(), pos.0, pos.1)
            }
            Act::MagicWeapon { holder, weapon, level, free } => {
                format!("spell:magic_weapon:L{level}:{}:{}:>{}",
                    if *free { "free" } else { "slot" }, self.r34_weapon_label(*holder, *weapon), self.units[*holder].id)
            }
            Act::SacredWeaponAttack { atk, target, choice } => {
                let name = self.units[src].t.attacks[*atk].name;
                format!("sacred_weapon_attack:{name}:{}:{}:>{}", choice.weapon.copy, choice.key(), self.units[*target].id)
            }
            Act::LayOnHands { target, heal, cure_poison } => {
                format!("lay_on_hands:>{}:{}:{}", self.units[*target].id, heal, cure_poison)
            }
            Act::LandsAid { center, damage_targets, heal_target } => {
                let mut dmg_ids: Vec<&str> = damage_targets.iter().map(|&u| self.units[u].id.as_str()).collect();
                dmg_ids.sort();
                let heal_id = heal_target.map_or("", |u| self.units[u].id.as_str());
                format!("lands_aid:@{},{}:dmg={}:heal={}", center.0, center.1, dmg_ids.join(","), heal_id)
            }
            Act::WildResurgence { to_spell_slot, slot_level } => {
                if *to_spell_slot { "wild_resurgence:mode=to_spell_slot".to_string() }
                else { format!("wild_resurgence:L{slot_level}:mode=to_wild_shape") }
            }
            Act::ProduceFlameThrow { target } => format!("produce_flame_throw:>{}", self.units[*target].id),
            Act::CallLightningBolt { center } => format!("call_lightning_bolt:@{},{}", center.0, center.1),
            Act::Grapple { target, reaction } => if *reaction {
                format!("grapple:>{}:reaction", self.units[*target].id)
            } else {
                format!("grapple:>{}", self.units[*target].id)
            },
            Act::Shove { target, push, reaction } => {
                let k = if *push { "push" } else { "shove" };
                if *reaction { format!("{k}:>{}:reaction", self.units[*target].id) } else { format!("{k}:>{}", self.units[*target].id) }
            }
            Act::Help { target, skill } => match skill {
                Some(sk) => format!("help:>{}:{sk}", self.units[*target].id),
                None => format!("help:>{}", self.units[*target].id),
            },
            Act::Hide => "hide".to_string(),
            Act::Ready { trigger, prepared } => format!("ready:{}:{}", trigger.key(), prepared.key()),
            other => other.kind().to_string(),
        }
    }

    // ------------------------------------------------------------------
    // Fey campaign mechanics: Vile Appearance, Recharges, Grapple, Charm,
    // Luring Song, Death Burst, First Aid, Escape Grapple, Break Free,
    // NPC Area Ability, NPC Teleport, NPC Vanish.
    // ------------------------------------------------------------------

    /// Rule 27: Revivify restores a creature dead <= 60s to 1 HP without forcing Prone.
    pub(crate) fn revive_unit(&mut self, t: usize) {
        if !self.units[t].dead() {
            return;
        }
        let pos = self.units[t].pos;
        let unit = &mut self.units[t];
        unit.remove_status(St::Dead);
        unit.remove_status(St::Unconscious);
        unit.remove_status(St::Stable);
        unit.hp = 1;
        unit.death_saves = 0;
        unit.death_fails = 0;
        if !self.any_large {
            let cell = self.grid.index(pos.0, pos.1);
            if self.occ[cell].is_none() {
                self.occ[cell] = Some(t as u8);
            }
        }
    }

    /// Rule 27: Clear Incapacitated and Charmed added by Hypnotic Pattern `obj` on `t`.
    pub(crate) fn clear_hypnotic_status_on(&mut self, t: usize, obj: u32) {
        let src = self.objs[obj as usize].source;
        self.end_charm(t, src);
        if !self.has_effect(t, EffKey::HypnoticPattern) && self.units[t].turned_by.is_empty() {
            self.units[t].remove_status(St::Incapacitated);
        }
    }

    /// Rule 27: Release every active Hypnotic Pattern effect on `t` (damage or Shake Awake).
    /// SRD 5.2.1 p. 148: ending the spell for a creature does NOT end the caster's Concentration.
    pub(crate) fn release_hypnotic_pattern(&mut self, t: usize) {
        let objs = self.active_effects(t, EffKey::HypnoticPattern);
        for obj in objs {
            self.remove_effect(t, obj);
            self.clear_hypnotic_status_on(t, obj);
            self.objs[obj as usize].targets.retain(|&x| x != t);
        }
    }

    /// Rule 27: Execute `Act::ShakeAwake { target }` (Action, 5 ft adjacent ally).
    pub(crate) fn do_shake_awake(&mut self, src: usize, target: usize) {
        if self.has_effect(target, EffKey::HypnoticPattern) {
            self.release_hypnotic_pattern(target);
        }
        self.units[src].action = (self.units[src].action - 1).max(0);
    }

    /// Rule 27: Candidate builder for `Act::ShakeAwake` (Action, 5 ft adjacent ally).
    pub fn shake_awake_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 27 {
            return;
        }
        let unit = &self.units[u];
        if unit.action <= 0 || !unit.conscious() || unit.incapacitated() {
            return;
        }
        for t in 0..self.units.len() {
            if t == u || self.units[t].dead() {
                continue;
            }
            if self.has_effect(t, EffKey::HypnoticPattern) && self.feet(u, t) <= 5 {
                out.push(Act::ShakeAwake { target: t });
            }
        }
    }

    /// `VileAppearanceEffect.start_of_turn`: WIS save DC 11 vs living Sea Hag
    /// within 30 ft in sight for Beasts/Humanoids (24h immunity on pass, 6s Fear on fail).
    pub fn vile_appearance_start_of_turn(&mut self, u: usize) {
        if self.units[u].dead() || self.immune_to_fright(u) {
            return;
        }
        if self.rule_version >= 30 && (!self.units[u].conscious() || self.units[u].has(St::Blinded)) {
            return;
        }
        let t = &self.units[u].t;
        if !(t.pc || t.beast || t.humanoid) {
            return;
        }
        let gt = self.gt();
        let sources: Vec<usize> = (0..self.units.len())
            .filter(|&o| o != u && !self.units[o].dead() && self.units[o].t.vile_appearance.is_some())
            .collect();
        for src in sources {
            let va = self.units[src].t.vile_appearance.unwrap();
            if self.dist(src, u) * 5 > va.range {
                continue;
            }
            if !self.can_see(u, src) {
                continue;
            }
            if self.units[u].vile_immune.iter().any(|&(s, until)| s == src && gt < until) {
                continue;
            }
            if self.pfeg_wards(u, src) {
                self.emit_web(crate::web_events::WebEv::PfegWarded { tgt: u, src, condition: "Frightened" });
                continue;
            }
            let (total, roll_fmt) = self.save_with_dc(u, Ability::Wis, va.dc, false, 0, false, false, false);
            let passed = total >= va.dc;
            if passed {
                let until = gt + 24 * 3600;
                match self.units[u].vile_immune.iter_mut().find(|e| e.0 == src) {
                    Some(e) => e.1 = until,
                    None => self.units[u].vile_immune.push((src, until)),
                }
            } else {
                // Frightened until start of target's next turn (6s), does NOT end on damage.
                self.apply_timed_fear(u, src, 6, false);
            }
            self.emit_web(crate::web_events::WebEv::VileAppearanceSave {
                source: src,
                victim: u,
                dc: va.dc,
                passed,
                roll_fmt,
            });
        }
    }

    /// `npc_area_action.roll_recharges`: roll 1d6 for each spent rechargeable ability.
    fn roll_recharges(&mut self, u: usize) {
        if self.units[u].recharge_spent.is_empty() {
            return;
        }
        let spent = self.units[u].recharge_spent.clone();
        for name in spent {
            let found = self.units[u]
                .t
                .attacks
                .iter()
                .find(|a| a.name == name)
                .and_then(|a| a.recharge.map(|r| (r, crate::present_text::title_words(a.name))))
                .or_else(|| self.units[u].t.area_abilities.iter().find(|a| a.name == name).and_then(|a| a.recharge.map(|r| (r, a.label.to_string()))))
                .or_else(|| self.units[u].t.teleports.iter().find(|a| a.name == name).and_then(|a| a.recharge.map(|r| (r, a.label.to_string()))));
            let Some((min_roll, ability)) = found else { continue };
            let roll = self.roll_dice(u, "recharge", 1, 6)[0];
            let recharged = roll >= min_roll;
            if recharged {
                self.units[u].recharge_spent.retain(|&n| n != name);
            }
            self.emit_web(crate::web_events::WebEv::RechargeRoll {
                src: u,
                ability,
                roll,
                min_roll,
                recharged,
            });
        }
    }

    /// Apply a grapple (`target.do_grappled_by(source)` + `grapple_escape_dcs`).
    pub fn apply_grapple(&mut self, src: usize, tgt: usize, escape_dc: Option<i32>) {
        if self.units[tgt].dead() || self.units[tgt].t.immune_grappled {
            return;
        }
        if !self.units[tgt].grappled_by.iter().any(|&(g, _)| g == src) {
            self.units[tgt].grappled_by.push((src, escape_dc));
        } else if let Some(dc) = escape_dc {
            if let Some(e) = self.units[tgt].grappled_by.iter_mut().find(|e| e.0 == src) {
                e.1 = Some(dc);
            }
        }
        if !self.units[src].grappling.contains(&tgt) {
            self.units[src].grappling.push(tgt);
        }
        self.units[tgt].add_status(St::Grappled);
        self.lose_dodge_if_ineligible(tgt);
    }

    /// Free release of `tgt` by `src` (`grappling.release`).
    pub fn release_grapple(&mut self, src: usize, tgt: usize) {
        self.units[src].grappling.retain(|&t| t != tgt);
        self.units[tgt].grappled_by.retain(|&(g, _)| g != src);
        if self.units[tgt].grappled_by.is_empty() {
            self.units[tgt].remove_status(St::Grappled);
        }
    }

    /// Drop every grapple held by `src` (`entity.drop_grapple`).
    pub fn drop_all_grapples(&mut self, src: usize) {
        let targets = std::mem::take(&mut self.units[src].grappling);
        for tgt in targets {
            self.units[tgt].grappled_by.retain(|&(g, _)| g != src);
            if self.units[tgt].grappled_by.is_empty() {
                self.units[tgt].remove_status(St::Grappled);
            }
        }
    }

    /// `grappling.prune_invalid_grapples(entity, battle)`.
    pub fn prune_invalid_grapples(&mut self, src: usize) {
        if !self.units[src].is_grappling() {
            return;
        }
        let incap = self.units[src].incapacitated();
        let reach_ft = self.units[src].t.melee_ft.unwrap_or(5).max(5);
        let targets = self.units[src].grappling.clone();
        for tgt in targets {
            let out_of_reach = self.dist(src, tgt) * 5 > reach_ft;
            if incap || self.units[tgt].dead() || out_of_reach {
                self.release_grapple(src, tgt);
            }
        }
    }

    /// Prune grapples held by `u` and anyone grappling `u` (after teleport/push).
    pub fn prune_grapples_around(&mut self, u: usize) {
        self.prune_invalid_grapples(u);
        let grapplers: Vec<usize> = self.units[u].grappled_by.iter().map(|&(g, _)| g).collect();
        for g in grapplers {
            self.prune_invalid_grapples(g);
        }
    }

    /// `grappling.ai_release_candidates`: first held creature that is dead, unconscious, or non-hostile.
    pub fn grapple_release_target(&self, u: usize) -> Option<usize> {
        if !self.units[u].is_grappling() {
            return None;
        }
        for &t in &self.units[u].grappling {
            if self.units[t].dead() || self.units[t].unconscious() || !self.opposing(u, t) {
                return Some(t);
            }
        }
        None
    }

    /// `monster_traits.apply_charm`.
    pub fn apply_charm(
        &mut self,
        tgt: usize,
        charmer: usize,
        save_dc: Option<(Ability, i32)>,
        duration: Option<&'static str>,
        repeat_save_when_harmed: bool,
        ends_on_harm_no_save: bool,
        source_spell: Option<&'static str>,
    ) -> bool {
        if self.units[tgt].dead() || self.units[tgt].t.immune_charmed {
            return false;
        }
        // Rule 26: Protection from Evil and Good's `condition_immunity`
        // (`immune_to_condition('charmed', source=charmer)`): no Charmed
        // from a protected creature type (SRD 5.2.1 p. 157).
        if self.rule_version >= 26 && self.pfeg_wards(tgt, charmer) {
            self.emit_web(crate::web_events::WebEv::PfegWarded { tgt, src: charmer, condition: "Charmed" });
            return false;
        }
        let gt = self.gt();
        let expires_on_source_turn_start = duration == Some("start_of_source_next_turn");
        let until = if expires_on_source_turn_start {
            None
        } else {
            let secs = duration.and_then(|s| s.parse::<i32>().ok()).unwrap_or(86400);
            if secs > 0 { Some(gt + secs) } else { None }
        };
        let entry = CharmEntry {
            source: charmer,
            until,
            save_type: save_dc.map(|(a, _)| a),
            dc: save_dc.map(|(_, d)| d),
            repeat_save_when_harmed,
            ends_on_harm_no_save,
            expires_on_source_turn_start,
            source_spell,
        };
        match self.units[tgt].charmed_by.iter_mut().find(|c| c.source == charmer) {
            Some(e) => *e = entry,
            None => self.units[tgt].charmed_by.push(entry),
        }
        self.units[tgt].add_status(St::Charmed);
        true
    }

    /// `monster_traits.end_charm`.
    pub fn end_charm(&mut self, tgt: usize, charmer: usize) {
        let before = self.units[tgt].charmed_by.len();
        self.units[tgt].charmed_by.retain(|c| c.source != charmer);
        if self.units[tgt].charmed_by.len() != before {
            if self.units[tgt].charmed_by.is_empty() {
                self.units[tgt].remove_status(St::Charmed);
            }
            self.emit_web(crate::web_events::WebEv::CharmEnded { target: tgt, source: charmer });
        }
    }

    /// Prune expired or dead-charmer entries from `charmed_by`.
    pub fn expire_charms(&mut self, tgt: usize) {
        if self.units[tgt].charmed_by.is_empty() {
            return;
        }
        let gt = self.gt();
        let dead: Vec<bool> = self.units.iter().map(|u| u.dead()).collect();
        let mut ended_sources: Vec<usize> = Vec::new();
        self.units[tgt].charmed_by.retain(|c| {
            let keep = c.until.map_or(true, |x| gt < x) && !dead[c.source];
            if !keep {
                ended_sources.push(c.source);
            }
            keep
        });
        if !ended_sources.is_empty() {
            if self.units[tgt].charmed_by.is_empty() {
                self.units[tgt].remove_status(St::Charmed);
            }
            for src in ended_sources {
                self.emit_web(crate::web_events::WebEv::CharmEnded { target: tgt, source: src });
            }
        }
    }

    /// `monster_traits.expire_charms_on_turn_start`.
    fn expire_charms_on_turn_start(&mut self, src: usize) {
        for tgt in 0..self.units.len() {
            if self.units[tgt].charmed_by.iter().any(|c| c.source == src && c.expires_on_source_turn_start) {
                self.end_charm(tgt, src);
            }
        }
    }

    /// `monster_traits.on_harmed_while_charmed`.
    fn on_harmed_while_charmed(&mut self, tgt: usize, attacker: usize) {
        if attacker == tgt {
            return;
        }
        self.expire_charms(tgt);
        let entries = self.units[tgt].charmed_by.clone();
        for c in entries {
            if !c.repeat_save_when_harmed {
                continue;
            }
            let same_side = attacker == c.source || !self.opposing(attacker, c.source);
            if !same_side {
                continue;
            }
            if c.ends_on_harm_no_save {
                self.end_charm(tgt, c.source);
                continue;
            }
            match (c.save_type, c.dc) {
                (Some(ab), Some(dc)) => {
                    let total = self.save_with_dc(tgt, ab, dc, false, 0, false, true, false).0;
                    if total >= dc {
                        self.end_charm(tgt, c.source);
                    }
                }
                _ => self.end_charm(tgt, c.source),
            }
        }
    }

    /// `luring_song.apply_lure`.
    pub fn apply_lure(&mut self, tgt: usize, harpy: usize, dc: i32) {
        if self.units[tgt].dead() || self.units[tgt].t.immune_charmed || self.is_lured(tgt) {
            return;
        }
        if !self.apply_charm(tgt, harpy, Some((Ability::Wis, dc)), None, false, false, None) {
            return;
        }
        let mut added_incap = false;
        if !self.units[tgt].has(St::Incapacitated) {
            self.units[tgt].add_status(St::Incapacitated);
            added_incap = true;
        }
        self.units[tgt].lured_by = Some((harpy, dc, added_incap));
        self.lose_dodge_if_ineligible(tgt);
        self.end_rage_if_incapacitated(tgt);
    }

    /// `luring_song.end_lure`.
    pub fn end_lure(&mut self, tgt: usize) {
        let Some((harpy, _, added_incap)) = self.units[tgt].lured_by.take() else { return };
        self.end_charm(tgt, harpy);
        if added_incap && self.units[tgt].turned_by.is_empty() {
            self.units[tgt].remove_status(St::Incapacitated);
        }
    }

    /// Release all creatures currently lured by `harpy` (concentration ended / harpy incapacitated).
    pub(crate) fn end_all_lures_by(&mut self, harpy: usize) {
        let targets: Vec<usize> = (0..self.units.len())
            .filter(|&o| self.units[o].lured_by.is_some_and(|(h, _, _)| h == harpy))
            .collect();
        for t in targets {
            self.end_lure(t);
        }
    }

    /// `luring_song.expire_lured`.
    pub fn expire_lured(&mut self, tgt: usize) {
        if self.units[tgt].lured_by.is_some() && !self.is_lured(tgt) {
            self.end_lure(tgt);
        }
    }

    /// `luring_song.repeat_lure_save`.
    pub fn repeat_lure_save(&mut self, tgt: usize) {
        let Some((harpy, dc, _)) = self.units[tgt].lured_by else { return };
        if !self.is_lured(tgt) || self.units[tgt].dead() {
            return;
        }
        let (total, roll_fmt) = self.save_with_dc(tgt, Ability::Wis, dc, false, 0, true, true, false);
        let passed = total >= dc;
        if passed {
            self.end_lure(tgt);
            let until = self.gt() + 24 * 3600;
            match self.units[tgt].luring_song_immune.iter_mut().find(|e| e.0 == harpy) {
                Some(e) => e.1 = until,
                None => self.units[tgt].luring_song_immune.push((harpy, until)),
            }
        }
        self.emit_web(crate::web_events::WebEv::LuringSongRepeatSave {
            tgt,
            harpy,
            dc,
            passed,
            roll_fmt,
        });
    }

    /// `luring_song.on_damaged`: repeat WIS save on damage from any source other than the harpy.
    fn on_damaged_lured(&mut self, tgt: usize, attacker: Option<usize>) {
        let Some((harpy, _, _)) = self.units[tgt].lured_by else { return };
        if !self.is_lured(tgt) {
            return;
        }
        if attacker == Some(harpy) {
            return;
        }
        self.repeat_lure_save(tgt);
    }

    /// `luring_song.lure_step`: 1-square step directly toward the harpy (not avoiding OAs).
    pub fn lure_step(&self, u: usize) -> Option<Vec<Pos>> {
        if !self.can_lure_move(u) {
            return None;
        }
        let Some((harpy, _, _)) = self.units[u].lured_by else { return None };
        if self.dist(u, harpy) * 5 <= 5 {
            return None;
        }
        let budget = self.units[u].available_movement().div_euclid(5);
        if budget < 1 {
            return None;
        }
        let (ox, oy) = self.units[u].pos;
        let (hx, hy) = self.units[harpy].pos;
        let cur_dist = self.dist(u, harpy);
        let mut best: Option<Vec<Pos>> = None;
        let mut best_key: Option<(i32, i32, i32, i32)> = None;
        for dx in -1..=1 {
            for dy in -1..=1 {
                if dx == 0 && dy == 0 {
                    continue;
                }
                let (nx, ny) = (ox + dx, oy + dy);
                if !self.grid.in_bounds(nx, ny) {
                    continue;
                }
                let nd = self.dist_at(u, (nx, ny), harpy);
                if nd >= cur_dist {
                    continue;
                }
                if !self.placeable(u, (nx, ny)) {
                    continue;
                }
                let trial = [(ox, oy), (nx, ny)];
                let (moves, _) = self.compute_actual_moves(u, &trial, budget);
                if moves.len() != 2 {
                    continue;
                }
                let euclid2 = (nx - hx) * (nx - hx) + (ny - hy) * (ny - hy);
                let key = (nd, euclid2, nx, ny);
                if best_key.map_or(true, |bk| key < bk) {
                    best_key = Some(key);
                    best = Some(moves);
                }
            }
        }
        best
    }

    /// `monster_traits.trigger_death_burst` (Steam Mephit Death Burst).
    fn trigger_death_burst(&mut self, src: usize) {
        let Some(db) = self.units[src].t.death_burst else { return };
        let origin = self.units[src].pos;
        let squares = self.squares_in_radius(origin, db.radius, false);
        let targets = self.creatures_in_squares(&squares, Some(src));
        if targets.is_empty() {
            return;
        }
        let rolls = self.roll_dice(src, "death_burst", db.damage.count, db.damage.sides);
        let full: i32 = rolls.iter().sum::<i32>() + db.damage.modifier;
        self.emit_web(crate::web_events::WebEv::DeathBurstUse { src });
        for t in targets {
            let (passed, rolled, rfmt) = self.save_check_ex_fmt(None, t, db.save, db.dc, false, true, false);
            let save_outcome = SaveOutcome::from_check(passed, rolled);
            let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(db.save, rfmt.as_deref(), db.dc));
            let tp = self.units[t].pos;
            if passed && !db.half_on_success {
                self.emit_web(crate::web_events::WebEv::DeathBurstTarget {
                    src,
                    tgt: t,
                    src_pos: origin,
                    tgt_pos: tp,
                    save: save_outcome,
                    save_info,
                    dt: None,
                    dmg_roll_fmt: None,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                });
                continue;
            }
            let amount = if passed { full.div_euclid(2) } else { full };
            let resisted = self.damage_resisted(t, db.damage_type);
            let immune = self.damage_immune(t, db.damage_type);
            let vulnerable = self.damage_vulnerable(t, db.damage_type);
            let dmg_roll_fmt = self.web_events.is_some().then(|| {
                crate::web_events::fmt_dice_roll(db.damage.sides, &rolls, db.damage.modifier, passed, amount)
            });
            let ev_idx = self.web_events.as_ref().map(|b| b.len());
            self.emit_web(crate::web_events::WebEv::DeathBurstTarget {
                src,
                tgt: t,
                src_pos: origin,
                tgt_pos: tp,
                save: save_outcome,
                save_info,
                dt: Some(db.damage_type),
                dmg_roll_fmt,
                applied_damage: 0,
                resisted,
                immune,
                vulnerable,
            });
            let app = self.take_damage(t, amount, db.damage_type, false, None, Some(src));
            if let (Some(idx), Some(buf)) = (ev_idx, &mut self.web_events) {
                if let crate::web_events::WebEv::DeathBurstTarget { applied_damage, .. } = &mut buf[idx] {
                    *applied_damage = app.unwrap_or(0).max(0);
                }
            }
        }
    }

    /// Roll a skill check with Natural20's `skill_check_terms` advantage/disadvantage,
    /// returning `(total, formatted_roll)` using the exact same RNG draw as `roll_d20`.
    fn roll_skill_check_fmt(&mut self, u: usize, skill: &str, modifier: i32, tag: &str) -> (i32, String) {
        let gt = self.gt();
        let unit = &self.units[u];
        let mut adv = false;
        let mut dis = false;
        if unit.poisoned() || (self.rule_version >= 28 && unit.aversion_to_fire_turns > 0) {
            dis = true;
        }
        if unit.frightened_by.iter().any(|&(f, until, _)| gt < until && !self.units[f].dead() && self.can_see(u, f))
            || unit.source_fear.iter().any(|&(f, _, _)| !self.units[f].dead() && self.can_see(u, f))
        {
            dis = true;
        }
        if skill == "athletics" && (unit.t.remarkable_athlete || self.is_raging(u)) {
            adv = true;
        }
        if self.rule_version >= 33 && self.consume_help_check(u, skill) {
            adv = true;
        }
        let mode = Fight::mode_of(adv, dis);
        let (face, dv) = self.roll_d20_raw(u, tag, mode);
        let eff_mod = plus_string_modifier(modifier);
        let total = face + eff_mod;
        let fmt = if self.web_events.is_some() {
            crate::web_events::fmt_d20_roll(dv, mode, eff_mod, None)
        } else {
            String::new()
        };
        (total, fmt)
    }

    /// `FirstAidAction`: Medicine DC 10 to stabilize an adjacent unconscious dying creature.
    fn do_first_aid(&mut self, src: usize, tgt: usize) {
        if self.rule_version >= 28 && self.units[src].healers_kit_uses > 0 {
            self.units[src].healers_kit_uses -= 1;
            let success = !self.units[tgt].dead()
                && self.units[tgt].unconscious()
                && !self.units[tgt].has(St::Stable)
                && (self.rule_version < 32 || self.units[tgt].hp <= 0);
            if success {
                let unit = &mut self.units[tgt];
                unit.add_status(St::Stable);
                unit.death_saves = 0;
                unit.death_fails = 0;
            }
            let src_pos = self.units[src].pos;
            let tgt_pos = self.units[tgt].pos;
            if let Some(ev) = &mut self.web_events {
                ev.push(crate::web_events::WebEv::FirstAid {
                    src,
                    tgt,
                    src_pos,
                    tgt_pos,
                    roll_fmt: "Healer's Kit".into(),
                    dc: 0,
                    success,
                });
            }
            let u = &mut self.units[src];
            if u.t.fast_hands && u.bonus > 0 {
                u.bonus = (u.bonus - 1).max(0);
            } else {
                u.action = (u.action - 1).max(0);
            }
            return;
        }
        let med_mod = self.units[src].medicine_mod();
        let (mut total, mut roll_fmt) = self.roll_skill_check_fmt(src, "medicine", med_mod, "dice roll for medicine");
        if let Some((bi, boosted)) = self.try_bardic_inspiration(src, total, 10, "Medicine check") {
            total = boosted;
            roll_fmt = format!("{roll_fmt} + Bardic Inspiration({bi}) = {total}");
        }
        match self.try_cutting_words_ability_check_ex(src, total, 10, "Medicine check") {
            crate::reactions::CuttingWordsOutcome::Pending => return,
            crate::reactions::CuttingWordsOutcome::Applied((_, cw, lowered, _)) => {
                total = lowered;
                roll_fmt = format!("{roll_fmt} − Cutting Words({cw}) = {total}");
            }
            crate::reactions::CuttingWordsOutcome::None => {}
        }
        let success = total >= 10
            && !self.units[tgt].dead()
            && self.units[tgt].unconscious()
            && !self.units[tgt].has(St::Stable)
            && (self.rule_version < 32 || self.units[tgt].hp <= 0);
        if success {
            let unit = &mut self.units[tgt];
            unit.add_status(St::Stable);
            unit.death_saves = 0;
            unit.death_fails = 0;
        }
        let src_pos = self.units[src].pos;
        let tgt_pos = self.units[tgt].pos;
        if let Some(ev) = &mut self.web_events {
            ev.push(crate::web_events::WebEv::FirstAid {
                src,
                tgt,
                src_pos,
                tgt_pos,
                roll_fmt,
                dc: 10,
                success,
            });
        }
        let u = &mut self.units[src];
        u.action = (u.action - 1).max(0);
    }

    /// `EscapeGrappleAction`: Athletics (if > Acrobatics) else Acrobatics vs escape DC.
    fn do_escape_grapple(&mut self, src: usize, grappler: usize) {
        let ath = self.units[src].athletics_mod();
        let acr = self.units[src].acrobatics_mod();
        let (skill, (mut total, mut roll_fmt)) = if ath > acr {
            ("Athletics", self.roll_skill_check_fmt(src, "athletics", ath, "dice roll for athletics"))
        } else {
            ("Acrobatics", self.roll_skill_check_fmt(src, "acrobatics", acr, "dice roll for acrobatics"))
        };
        let escape_dc = self.units[src].grappled_by.iter().find(|&&(g, _)| g == grappler).and_then(|&(_, dc)| dc);
        let (escaped, dc_text) = match escape_dc {
            Some(dc) => {
                if let Some((bi, boosted)) = self.try_bardic_inspiration(src, total, dc, "escape check") {
                    total = boosted;
                    roll_fmt = format!("{roll_fmt} + Bardic Inspiration({bi}) = {total}");
                }
                match self.try_cutting_words_ability_check_ex(src, total, dc, "escape check") {
                    crate::reactions::CuttingWordsOutcome::Pending => return,
                    crate::reactions::CuttingWordsOutcome::Applied((_, cw, lowered, _)) => {
                        total = lowered;
                        roll_fmt = format!("{roll_fmt} − Cutting Words({cw}) = {total}");
                    }
                    crate::reactions::CuttingWordsOutcome::None => {}
                }
                (total >= dc, format!("DC {dc}"))
            }
            None => {
                let g_ath = self.units[grappler].athletics_mod();
                let (mut g_total, mut g_fmt) = self.roll_skill_check_fmt(grappler, "athletics", g_ath, "dice roll for athletics");
                if let Some((bi, boosted)) = self.try_bardic_inspiration(src, total, g_total + 1, "escape check") {
                    total = boosted;
                    roll_fmt = format!("{roll_fmt} + Bardic Inspiration({bi}) = {total}");
                }
                match self.try_cutting_words_ability_check_ex(src, total, g_total + 1, "escape check") {
                    crate::reactions::CuttingWordsOutcome::Pending => return,
                    crate::reactions::CuttingWordsOutcome::Applied((_, cw, lowered, _)) => {
                        total = lowered;
                        roll_fmt = format!("{roll_fmt} − Cutting Words({cw}) = {total}");
                    }
                    crate::reactions::CuttingWordsOutcome::None => {}
                }
                if let Some((bi, boosted)) = self.try_bardic_inspiration(grappler, g_total, total, "grapple check") {
                    g_total = boosted;
                    g_fmt = format!("{g_fmt} + Bardic Inspiration({bi}) = {g_total}");
                }
                match self.try_cutting_words_ability_check_ex(grappler, g_total, total, "grapple check") {
                    crate::reactions::CuttingWordsOutcome::Pending => return,
                    crate::reactions::CuttingWordsOutcome::Applied((_, cw, lowered, _)) => {
                        g_total = lowered;
                        g_fmt = format!("{g_fmt} − Cutting Words({cw}) = {g_total}");
                    }
                    crate::reactions::CuttingWordsOutcome::None => {}
                }
                (total > g_total, format!("Athletics {g_fmt}"))
            }
        };
        if escaped {
            self.release_grapple(grappler, src);
        }
        let src_pos = self.units[src].pos;
        let grappler_pos = self.units[grappler].pos;
        if let Some(ev) = &mut self.web_events {
            ev.push(crate::web_events::WebEv::EscapeGrapple {
                src,
                grappler,
                src_pos,
                grappler_pos,
                skill,
                roll_fmt,
                dc_text,
                success: escaped,
            });
        }
        let u = &mut self.units[src];
        u.action = (u.action - 1).max(0);
    }

    /// `BreakFreeAction`: STR Athletics vs Entangle escape DC (self-only).
    fn do_break_free(&mut self, src: usize, tgt: usize) {
        let restraint = self.active_effects(tgt, EffKey::EscapableRestraint).into_iter().next();
        let Some(obj) = restraint else { return };
        let (dc, is_ensnaring) = match self.objs[obj as usize].kind {
            crate::effects::ObjKind::EntangleRestraint { dc, .. } => (dc, false),
            crate::effects::ObjKind::EnsnaringStrike { dc, .. } if self.rule_version >= 37 => (dc, true),
            _ => return,
        };
        let ath = self.units[src].athletics_mod();
        let (mut total, mut roll_fmt) = self.roll_skill_check_fmt(src, "athletics", ath, "athletics");
        if let Some((bi, boosted)) = self.try_bardic_inspiration(src, total, dc, "Athletics check") {
            total = boosted;
            roll_fmt = format!("{roll_fmt} + Bardic Inspiration({bi}) = {total}");
        }
        match self.try_cutting_words_ability_check_ex(src, total, dc, "Athletics check") {
            crate::reactions::CuttingWordsOutcome::Pending => return,
            crate::reactions::CuttingWordsOutcome::Applied((_, cw, lowered, _)) => {
                total = lowered;
                roll_fmt = format!("{roll_fmt} − Cutting Words({cw}) = {total}");
            }
            crate::reactions::CuttingWordsOutcome::None => {}
        }
        let success = total >= dc;
        self.units[src].action = (self.units[src].action - 1).max(0);
        if success {
            if is_ensnaring {
                let caster = self.objs[obj as usize].source;
                self.dismiss_effect(caster, obj);
            } else {
                self.dismiss_entangle_restraint(obj);
            }
        }
        let src_pos = self.units[src].pos;
        if let Some(ev) = &mut self.web_events {
            ev.push(crate::web_events::WebEv::BreakFree {
                src,
                src_pos,
                roll_fmt,
                dc,
                success,
            });
        }
    }

    /// `NpcAreaAction` (Steam Mephit Steam Breath).
    fn do_npc_area_ability(&mut self, src: usize, idx: usize, target: Option<Pos>) {
        let t_src = self.units[src].t.clone();
        let def = &t_src.area_abilities[idx];
        let origin = self.units[src].pos;
        let squares = match def.shape {
            "radius" | "self" | "emanation" => self.squares_in_radius(origin, def.range, true),
            _ => match target {
                Some(dir) => self.squares_in_cone(origin, dir, (def.range / 5).max(1), true),
                None => Vec::new(),
            },
        };
        let targets = self.creatures_in_squares(&squares, Some(src));
        let rolls = self.roll_dice(src, def.name, def.damage.count, def.damage.sides);
        let full: i32 = rolls.iter().sum::<i32>() + def.damage.modifier;
        let mut outcomes: Vec<(usize, bool, SaveOutcome, Option<String>, Option<i32>)> = Vec::with_capacity(targets.len());
        for t in targets {
            let (passed, rolled, rfmt) = self.save_check_ex_fmt(None, t, def.save, def.dc, false, false, false);
            let save_outcome = SaveOutcome::from_check(passed, rolled);
            let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(def.save, rfmt.as_deref(), def.dc));
            let dmg = if passed && !def.half_on_success {
                None
            } else if passed {
                Some(full.div_euclid(2))
            } else {
                Some(full)
            };
            outcomes.push((t, passed, save_outcome, save_info, dmg));
        }
        // Commit: consume cost & mark recharge spent, then damage + on_fail riders.
        if def.bonus_action {
            self.units[src].bonus = (self.units[src].bonus - 1).max(0);
        } else {
            self.units[src].action = (self.units[src].action - 1).max(0);
        }
        if def.recharge.is_some() && !self.units[src].recharge_spent.contains(&def.name) {
            self.units[src].recharge_spent.push(def.name);
        }
        self.emit_web(crate::web_events::WebEv::NpcAreaAbilityUse { src, label: def.label });
        for (t, passed, save_outcome, save_info, dmg) in outcomes {
            let tp = self.units[t].pos;
            if let Some(amount) = dmg {
                let resisted = self.damage_resisted(t, def.damage_type);
                let immune = self.damage_immune(t, def.damage_type);
                let vulnerable = self.damage_vulnerable(t, def.damage_type);
                let dmg_roll_fmt = self.web_events.is_some().then(|| {
                    crate::web_events::fmt_dice_roll(def.damage.sides, &rolls, def.damage.modifier, passed, amount)
                });
                let ev_idx = self.web_events.as_ref().map(|b| b.len());
                self.emit_web(crate::web_events::WebEv::NpcAreaAbilityTarget {
                    src,
                    tgt: t,
                    src_pos: origin,
                    tgt_pos: tp,
                    label: def.label,
                    save: save_outcome,
                    save_info,
                    dt: Some(def.damage_type),
                    dmg_roll_fmt,
                    applied_damage: 0,
                    resisted,
                    immune,
                    vulnerable,
                    speed_penalty: if !passed { def.speed_penalty } else { None },
                });
                let mut hs = HitState::default();
                let app = self.damage_event(src, t, amount, def.damage_type, false, &mut hs);
                if let (Some(idx), Some(buf)) = (ev_idx, &mut self.web_events) {
                    if let crate::web_events::WebEv::NpcAreaAbilityTarget { applied_damage, .. } = &mut buf[idx] {
                        *applied_damage = app.unwrap_or(0).max(0);
                    }
                }
            } else {
                self.emit_web(crate::web_events::WebEv::NpcAreaAbilityTarget {
                    src,
                    tgt: t,
                    src_pos: origin,
                    tgt_pos: tp,
                    label: def.label,
                    save: save_outcome,
                    save_info,
                    dt: None,
                    dmg_roll_fmt: None,
                    applied_damage: 0,
                    resisted: false,
                    immune: false,
                    vulnerable: false,
                    speed_penalty: None,
                });
            }
            if !passed && !self.units[t].dead() {
                if let Some(pen) = def.speed_penalty {
                    let obj = self.new_obj(
                        SpellId::RayOfFrost,
                        crate::effects::ObjKind::SpeedPenalty { target: t, penalty: pen, armed: false },
                        src,
                        vec![t],
                        true,
                    );
                    self.register_effect(t, EffKey::SpeedOverride, obj, None);
                    self.register_hook(src, HookEv::StartOfTurn, crate::effects::HookKind::SpeedPenaltyStart, obj, None);
                    self.register_hook(src, HookEv::EndOfTurn, crate::effects::HookKind::SpeedPenaltyEnd, obj, None);
                }
            }
        }
    }

    /// Valid destinations for an `NpcTeleportDef` (Blink Dog Teleport / Dryad Tree Stride).
    pub fn npc_teleport_destinations(&self, u: usize, idx: usize) -> Vec<Pos> {
        let def = &self.units[u].t.teleports[idx];
        let origin = self.units[u].pos;
        if def.tree_stride {
            let trees = self.grid.trees();
            if trees.is_empty() {
                return Vec::new();
            }
            let adj_ft = def.tree_adjacency;
            let tree_range_ft = def.tree_range;
            let near_trees: Vec<Pos> = trees
                .iter()
                .copied()
                .filter(|&t| self.square_distance(origin, t) * 5 <= adj_ft)
                .collect();
            if near_trees.is_empty() {
                return Vec::new();
            }
            let mut dest_trees: Vec<Pos> = Vec::new();
            for &t1 in &near_trees {
                for &t2 in trees {
                    if t2 != t1 && self.square_distance(t1, t2) * 5 <= tree_range_ft && !dest_trees.contains(&t2) {
                        dest_trees.push(t2);
                    }
                }
            }
            if dest_trees.is_empty() {
                return Vec::new();
            }
            let adj_sq = (adj_ft / 5).max(1);
            let mut out: Vec<Pos> = Vec::new();
            for (tx, ty) in dest_trees {
                for dx in -adj_sq..=adj_sq {
                    for dy in -adj_sq..=adj_sq {
                        let p = (tx + dx, ty + dy);
                        if p == origin || !self.grid.in_bounds(p.0, p.1) {
                            continue;
                        }
                        if self.placeable(u, p) && !out.contains(&p) {
                            out.push(p);
                        }
                    }
                }
            }
            out.sort();
            return out;
        }
        let reach = (def.range / 5).max(1);
        let mut out = Vec::new();
        let x0 = (origin.0 - reach).max(0);
        let x1 = (origin.0 + reach).min(self.grid.w - 1);
        let y0 = (origin.1 - reach).max(0);
        let y1 = (origin.1 + reach).min(self.grid.h - 1);
        for x in x0..=x1 {
            for y in y0..=y1 {
                let p = (x, y);
                if p == origin || self.square_distance(origin, p) * 5 > def.range {
                    continue;
                }
                if !self.placeable(u, p) {
                    continue;
                }
                if !self.sees_lit_square(u, p) {
                    continue;
                }
                out.push(p);
            }
        }
        out
    }

    /// `NpcTeleportAction` execution.
    fn do_npc_teleport(&mut self, src: usize, idx: usize, dest: Pos) {
        let (bonus_action, has_recharge, name, label) = {
            let def = &self.units[src].t.teleports[idx];
            (def.bonus_action, def.recharge.is_some(), def.name, def.label)
        };
        if bonus_action {
            self.units[src].bonus = (self.units[src].bonus - 1).max(0);
        } else {
            self.units[src].action = (self.units[src].action - 1).max(0);
        }
        if has_recharge && !self.units[src].recharge_spent.contains(&name) {
            self.units[src].recharge_spent.push(name);
        }
        if self.placeable(src, dest) {
            let from = self.units[src].pos;
            self.move_to(src, dest);
            self.prune_grapples_around(src);
            self.emit_web(crate::web_events::WebEv::NpcTeleport { src, label, from, to: dest });
        }
    }

    /// Eligible targets for Harpy `LuringSong`.
    /// `Map.emanation_reaches(source, target)` (rule 26): some square of
    /// `target` passes `clear_area_path` from some square of `source`.
    pub(crate) fn emanation_reaches(&self, src: usize, target: usize) -> bool {
        self.unit_cells(src).any(|o| self.unit_cells(target).any(|s| self.clear_effect(o, s)))
    }

    pub fn luring_song_targets(&self, src: usize) -> Vec<usize> {
        let Some(cfg) = self.units[src].t.luring_song else { return Vec::new() };
        let gt = self.gt();
        (0..self.units.len())
            .filter(|&o| {
                if o == src || self.units[o].dead() {
                    return false;
                }
                if self.dist(src, o) * 5 > cfg.range {
                    return false;
                }
                // Rule 26: a 300-foot Emanation; Total Cover from the harpy
                // keeps a creature out of it (SRD 5.2.1 p. 177).
                if self.rule_version >= 26 && !self.emanation_reaches(src, o) {
                    return false;
                }
                let t = &self.units[o].t;
                if !(t.pc || t.humanoid || t.giant) {
                    return false;
                }
                if self.is_lured(o) {
                    return false;
                }
                if self.units[o].luring_song_immune.iter().any(|&(s, until)| s == src && gt < until) {
                    return false;
                }
                true
            })
            .collect()
    }

    /// `LuringSongAction` execution (Harpy).
    fn do_luring_song(&mut self, src: usize) {
        let Some(cfg) = self.units[src].t.luring_song else { return };
        let targets = self.luring_song_targets(src);
        let mut saves: Vec<(usize, bool, Option<String>, bool)> = Vec::with_capacity(targets.len());
        for t in targets {
            if self.units[t].t.immune_charmed {
                saves.push((t, true, None, true));
                continue;
            }
            let (total, rfmt) = self.save_with_dc(t, Ability::Wis, cfg.dc, false, 0, true, true, false);
            let save_info = self.web_events.is_some().then(|| crate::web_events::fmt_save_info(Ability::Wis, Some(&rfmt), cfg.dc));
            saves.push((t, total >= cfg.dc, save_info, false));
        }
        self.units[src].action = (self.units[src].action - 1).max(0);
        if let Some(prior) = self.units[src].concentration {
            self.dismiss_effect(src, prior);
        }
        let obj = self.new_obj(
            SpellId::CharmMonster,
            crate::effects::ObjKind::LuringSong { dc: cfg.dc },
            src,
            Vec::new(),
            true,
        );
        self.concentration_on(src, obj);
        let until = self.gt() + 24 * 3600;
        let mut web_outcomes = Vec::with_capacity(saves.len());
        for (t, passed, save_info, immune) in saves {
            if passed {
                match self.units[t].luring_song_immune.iter_mut().find(|e| e.0 == src) {
                    Some(e) => e.1 = until,
                    None => self.units[t].luring_song_immune.push((src, until)),
                }
            } else {
                self.apply_lure(t, src, cfg.dc);
            }
            web_outcomes.push((t, if passed { SaveOutcome::Made } else { SaveOutcome::Failed }, save_info, immune));
        }
        self.emit_web(crate::web_events::WebEv::LuringSong { src, dc: cfg.dc, outcomes: web_outcomes });
    }

    /// `NpcVanishAction` execution (Will-o'-Wisp).
    fn do_npc_vanish(&mut self, src: usize) {
        self.units[src].bonus = (self.units[src].bonus - 1).max(0);
        if let Some(prior) = self.units[src].concentration {
            self.dismiss_effect(src, prior);
        }
        let obj = self.new_obj(
            SpellId::Invisibility,
            crate::effects::ObjKind::Vanish,
            src,
            vec![src],
            true,
        );
        self.concentration_on(src, obj);
        self.register_effect(src, EffKey::Invisible, obj, Some(3600));
        self.register_hook(src, HookEv::AttackResolved, crate::effects::HookKind::InvisibilityBreak, obj, Some(3600));
        self.register_hook(src, HookEv::SpellCast, crate::effects::HookKind::InvisibilityBreak, obj, Some(3600));
        self.units[src].add_status(St::Invisible);
    }

    /// Check `target_if` conditions for an NPC attack (`monster_traits._target_condition`).
    pub fn attack_target_allowed(&self, src: usize, tgt: usize, def: &AttackDef) -> bool {
        if self.is_charmed_by(src, tgt) {
            return false;
        }
        if def.save_immune && self.units[tgt].save_immune_to.contains(&(src, def.name)) {
            return false;
        }
        if def.target_if.is_empty() {
            return true;
        }
        let u = &self.units[tgt];
        def.target_if.iter().any(|cond| match cond {
            TargetCond::Frightened => {
                u.has(St::Frightened) || !u.frightened_by.is_empty() || !u.source_fear.is_empty()
            }
            TargetCond::ZeroHpLiving => {
                !u.dead() && u.hp <= 0 && !u.t.undead && !u.t.construct
            }
            TargetCond::GrappledBySource => u.grappled_by.iter().any(|&(g, _)| g == src),
            TargetCond::Grappled => u.is_grappled(),
            TargetCond::CharmedBySource => self.is_charmed_by(tgt, src),
            TargetCond::Incapacitated => u.incapacitated(),
            TargetCond::Restrained => self.is_restrained(tgt),
            TargetCond::Unconscious => u.unconscious(),
            TargetCond::Paralyzed => u.has(St::Paralyzed),
            TargetCond::Prone => u.prone(),
        })
    }
}

/// `1d20+{bonus}` as natural20 builds it for initiative.
fn plus_string_modifier_init(bonus: i32) -> i32 {
    plus_string_modifier(bonus)
}

/// SRD 5.2 Great Weapon Fighting (`treat_1_2_as_3`).
pub fn apply_gwf(rolls: &mut [i32]) {
    for r in rolls.iter_mut() {
        if *r == 1 || *r == 2 {
            *r = 3;
        }
    }
}

#[allow(dead_code)]
fn unused(_: Dice) {}


#[cfg(test)]
mod srd_level_tests {
    use super::*;

    fn fight(rows: &[&str], roster: &[(&str, Pos)]) -> Fight {
        let units = roster.iter().map(|(id, _)| id.to_string()).collect::<Vec<_>>();
        let places = roster.iter().map(|&(id, (x, y))| Placement { id: id.into(), x, y }).collect::<Vec<_>>();
        let mut f = Fight::on_map(ContentPool::global(), Grid::shared(rows).unwrap(), &units, &places, 30, Trace::recording(17)).unwrap();
        f.order = (0..units.len()).collect();
        f
    }

    #[test]
    fn blessed_death_saves_keep_the_natural_faces_and_legacy_draws() {
        use crate::effects::{EffKey, ObjKind};
        use crate::tape::{DrawVal, Ev};
        for (version, face, bonus, cursed, saves, fails, hp) in [
            (13, 8, Some(2), false, 1, 0, 0), (13, 5, Some(4), false, 0, 1, 0),
            (13, 1, Some(4), false, 0, 2, 0), (13, 20, Some(1), false, 0, 0, 1),
            (13, 20, Some(1), true, 1, 0, 0), (12, 8, None, false, 0, 1, 0),
        ] {
            let mut f = fight(&["....."], &[("guy", (0,0)), ("elion", (1,0))]);
            f.set_rule_version(version);
            f.units[0].hp = 0;
            f.make_unconscious(0);
            f.units[0].cursed = cursed;
            let obj = f.new_obj(SpellId::Bless, ObjKind::Spell, 1, vec![0], false);
            f.register_effect(0, EffKey::Bless, obj, None);
            let draw = |tag: &str, sides, value| Ev::Draw {
                who: "guy".into(), tag: tag.into(), sides, mode: "n".into(), v: DrawVal::One(value), expr: None,
            };
            let mut draws = vec![draw("death_saving_throw", 20, face)];
            if let Some(value) = bonus { draws.push(draw("bless", 4, value)); }
            f.trace = Trace::web_replay_draws(draws);
            f.death_saving_throw(0);
            assert_eq!((f.units[0].death_saves, f.units[0].death_fails, f.units[0].hp), (saves, fails, hp));
            assert_eq!(f.trace.remaining(), 0);
        }
    }

    #[test]
    fn dodge_is_lost_on_knockout_even_if_healed_before_the_next_turn() {
        for version in [12, 13] {
            let mut f = fight(&["....."], &[("guy", (0,0)), ("elion", (1,0))]);
            f.set_rule_version(version);
            f.units[0].dodge = true;
            f.units[0].hp = 0;
            f.make_unconscious(0);
            f.heal(0, 5);
            assert_eq!(f.benefits_from_dodge(0), version == 12);
        }
    }

    #[test]
    fn dodge_ends_when_grappled_in_rule_19_but_persists_in_rules_17_and_18() {
        use crate::trace::RollMode;
        for version in [17, 18, 19] {
            let mut f = fight(
                &["......"],
                &[("guy", (2, 0)), ("bugbear_warrior-1", (1, 0)), ("bugbear_warrior-2", (3, 0))],
            );
            f.set_rule_version(version);
            f.units[0].action = 1;
            f.execute_action(0, &Act::Dodge);
            assert!(f.units[0].dodge && f.benefits_from_dodge(0));

            // Before being grappled, Bugbear 1's Grab attack roll still has Disadvantage
            // in all versions (17, 18, 19).
            let grab_idx = f.units[1].t.attacks.iter().position(|a| a.name == "grab").unwrap();
            let (adv0, dis0) = f.advantage(1, 0, &f.units[1].t.attacks[grab_idx]);
            assert_eq!(Fight::mode_of(adv0, dis0), RollMode::Disadvantage);

            // Grab hits: force a hit roll (d20d [17, 12] -> 12+4=16 >= AC 16) + 2d6 damage [3, 3]
            f.trace = Trace::web_replay_draws(vec![
                crate::tape::Ev::Draw {
                    who: "bugbear_warrior-1".into(),
                    tag: "attack".into(),
                    sides: 20,
                    mode: "d".into(),
                    v: crate::tape::DrawVal::Two([17, 12]),
                    expr: None,
                },
                crate::tape::Ev::Draw {
                    who: "bugbear_warrior-1".into(),
                    tag: "damage".into(),
                    sides: 6,
                    mode: "n".into(),
                    v: crate::tape::DrawVal::One(3),
                    expr: None,
                },
                crate::tape::Ev::Draw {
                    who: "bugbear_warrior-1".into(),
                    tag: "damage".into(),
                    sides: 6,
                    mode: "n".into(),
                    v: crate::tape::DrawVal::One(3),
                    expr: None,
                },
            ]);
            f.units[1].action = 1;
            f.execute_action(1, &Act::Attack { atk: grab_idx, target: 0, reaction: false });
            assert_eq!(f.trace.remaining(), 0);
            assert!(f.units[0].is_grappled());

            // In rule 19, Grappled sets Speed to 0 so Dodge is lost immediately;
            // in rules 17 and 18, Dodge persists byte-identically.
            let expect_dodge = version < 19;
            assert_eq!(f.units[0].dodge, expect_dodge, "version {version} dodge status");
            assert_eq!(f.benefits_from_dodge(0), expect_dodge, "version {version} benefits_from_dodge");

            // Bugbear 2's follow-up attack rolls Normal in v19 and Disadvantage in v17/v18.
            let (adv2, dis2) = f.advantage(2, 0, &f.units[2].t.attacks[grab_idx]);
            assert_eq!(
                Fight::mode_of(adv2, dis2),
                if expect_dodge { RollMode::Disadvantage } else { RollMode::Normal },
                "version {version} follow-up attack roll mode"
            );

            // Releasing the grapple does not restore Dodge once lost in rule 19.
            f.release_grapple(1, 0);
            assert!(!f.units[0].is_grappled());
            assert_eq!(f.units[0].dodge, expect_dodge, "version {version} after release");
            assert_eq!(f.benefits_from_dodge(0), expect_dodge, "version {version} benefits after release");
        }
    }

    #[test]
    fn specter_crosses_enemies_and_walls_pays_only_inside_a_wall_at_turn_end() {
        let mut f = fight(&[".....", "..H..", "....."], &[("specter-1", (0,1)), ("elion", (1,1))]);
        let path = [(0,1), (1,1), (2,1), (3,1)];
        assert!(f.passable(0, (1,1)) && !f.placeable(0, (1,1)));
        assert!(!f.passable(0, (-1,1)));
        assert_eq!(f.compute_actual_moves(0, &path, 5), (path.to_vec(), 0));
        assert_eq!(f.compute_actual_moves(0, &path, 4).0, path[..3]);
        let before = f.units[0].hp;
        f.move_to(0, (2,1));
        assert_eq!(f.units[0].hp, before);
        f.web_events = Some(Vec::new());
        f.battle_end_turn();
        let damage = before - f.units[0].hp;
        assert!((1..=10).contains(&damage));
        assert!(f.take_web_events().iter().any(|ev| matches!(ev,
            crate::web_events::WebEv::IncorporealDamage { target: 0, roll, applied, .. }
            if *roll == damage && *applied == damage)));
        let after = f.units[0].hp;
        f.move_to(0, (3,1));
        f.battle_end_turn();
        assert_eq!(f.units[0].hp, after);
    }

    #[test]
    fn shadow_stealth_uses_the_current_square_and_spends_the_bonus_action() {
        let mut f = fight(&[".dD.."], &[("shadow-1", (0,0)), ("guy", (4,0))]);
        f.units[0].bonus = 1;
        let start = 4 * f.grid.cells();
        assert_eq!(&f.grid.static_planes()[start..start + 5], &[2, 1, 0, 2, 2]);
        assert!(!f.available_moves(0).contains(&Act::HideBonus));
        f.move_to(0, (1,0));
        assert!(f.available_moves(0).contains(&Act::HideBonus));
        f.move_to(0, (2,0));
        assert!(f.available_moves(0).contains(&Act::HideBonus));
        assert!(!f.can_see(1, 0));
        f.execute_action(0, &Act::HideBonus);
        assert_eq!(f.units[0].bonus, 0);
        assert!(!f.available_moves(0).contains(&Act::HideBonus));
    }

    #[test]
    fn rule31_codex_hold1_grade4_vetoes_quadrant_across_all_13_maps() {
        use std::path::Path;
        let maps_dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("../game/maps");
        let mut map_count = 0usize;
        let mut violations = 0usize;
        let mut bell_rows: Vec<String> = Vec::new();
        let mut tall_rows: Vec<String> = Vec::new();
        for entry in std::fs::read_dir(&maps_dir).expect("game/maps exists") {
            let path = entry.unwrap().path();
            if path.extension().and_then(|s| s.to_str()) != Some("json") { continue; }
            let doc: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
            let rows: Vec<String> = doc["map"]["rows"].as_array().unwrap().iter().map(|v| v.as_str().unwrap().to_string()).collect();
            if path.file_name().unwrap() == "bell_court.json" { bell_rows = rows.clone(); }
            else if path.file_name().unwrap() == "tall_ledges.json" { tall_rows = rows.clone(); }
            let row_refs: Vec<&str> = rows.iter().map(|s| s.as_str()).collect();
            let floors: Vec<(i32, i32)> = rows.iter().enumerate().flat_map(|(y, r)| {
                r.chars().enumerate().filter(|&(_, ch)| ch != 'H').map(move |(x, _)| (x as i32, y as i32))
            }).collect();
            let f = fight(&row_refs, &[("guy", floors[0]), ("goblin_warrior-1", floors[1])]);
            for &a in &floors {
                for &b in &floors {
                    if a == b { continue; }
                    if f.grid.corner_wall_grade(a, b) == 4 {
                        if f.partial_wall_sight(a, b) || f.clear_sight(a, b) || f.clear_effect(a, b) {
                            violations += 1;
                        }
                    }
                }
            }
            map_count += 1;
        }
        assert!(map_count >= 13, "expected >= 13 public maps, got {map_count}");
        assert_eq!(violations, 0, "found {violations} grade-4 Total Cover leaks across {map_count} maps");

        // Bell Court (1,4)->(7,5) masks 3/3; (1,1)->(4,9) masks 15/13
        let bell_refs: Vec<&str> = bell_rows.iter().map(|s| s.as_str()).collect();
        let f_bell = fight(&bell_refs, &[("vesper_l1", (1, 4)), ("ghoul-1", (7, 5))]);
        assert_eq!(f_bell.grid.corner_wall_grade((1, 4), (7, 5)), 4);
        assert_eq!(f_bell.grid.wall_cover_mask((1, 4), (7, 5)), 3);
        assert_eq!(f_bell.grid.wall_cover_mask((7, 5), (1, 4)), 3);
        assert!(!f_bell.can_see(0, 1) && !f_bell.can_see(1, 0));
        assert!(!f_bell.partial_wall_sight((1, 4), (7, 5)));
        assert!(!f_bell.clear_sight((1, 4), (7, 5)) && !f_bell.clear_effect((1, 4), (7, 5)));
        assert_eq!(f_bell.cover_bonus_between(0, 1), 0);
        assert_eq!(f_bell.known_point_cover((1, 4), 1, 0), 0);
        assert!(!f_bell.sees_hider_clearly(0, 1));
        assert!(!f_bell.clear_sight((1, 1), (4, 9)) && !f_bell.clear_sight((4, 9), (1, 1)));
        assert!(!f_bell.clear_effect((1, 1), (4, 9)) && !f_bell.clear_effect((4, 9), (1, 1)));

        // Tall Ledges (11,1)->(6,8) masks 15/7
        let tall_refs: Vec<&str> = tall_rows.iter().map(|s| s.as_str()).collect();
        let f_tall = fight(&tall_refs, &[("vesper_l1", (11, 1)), ("ghoul-1", (6, 8))]);
        assert_eq!(f_tall.grid.corner_wall_grade((11, 1), (6, 8)), 4);
        assert!(!f_tall.clear_sight((11, 1), (6, 8)) && !f_tall.clear_sight((6, 8), (11, 1)));
        assert!(!f_tall.clear_effect((11, 1), (6, 8)) && !f_tall.clear_effect((6, 8), (11, 1)));
    }

    #[test]
    fn a_partial_wall_opening_has_reciprocal_sight() {
        let a = (2, 5);
        let b = (0, 0);
        let mut f = fight(&["...", "H..", "H..", "..H", "...", "H.."], &[("guy", a), ("mummy-1", b)]);
        assert!(!f.grid.los(a, b));
        assert!(f.can_see(0, 1) && f.can_see(1, 0));
        assert!(f.clear_effect(a, b) && !f.clear_effect(b, a));
        assert_eq!(f.cover_bonus_from(b, 0), 2);
        assert_eq!(f.known_point_cover(a, 1, 0), 5);
        assert_eq!(f.known_point_cover(b, 0, 0), 0);
        f.set_rule_version(10);
        assert_eq!(f.cover_bonus_from(b, 0), 5);
        f.set_rule_version(9);
        assert!(f.can_see(0, 1));
        assert!(!f.can_see(1, 0));
    }

    #[test]
    fn cover_from_creatures_and_wall_edges_uses_the_effect_origin() {
        let mut f = fight(&["....."; 5], &[("guy",(0,2)), ("goblin_warrior-1",(2,2)), ("specter-1",(4,2))]);
        assert_eq!(f.cover_bonus_from((0,2), 2), 2);
        assert_eq!(f.attack_ac((0,2), 2), f.armor_class(2) + 2);
        assert_eq!(f.save_cover((0,2), 2, Ability::Dex), 2);
        assert_eq!(f.save_cover((0,2), 2, Ability::Con), 0);
        assert_eq!(f.cover_bonus_from((3,2), 2), 0);
        assert_eq!(f.known_cover((0,2), 2, 1 << 1), 0);
        f.units[1].hp = 0;
        f.units[1].add_status(St::Dead);
        assert_eq!(f.cover_bonus_from((0,2), 2), 0);
        let mut edge = fight(&[".....","..H..",".....",".....","....."], &[("guy",(0,0)),("shadow-1",(4,1))]);
        assert!(edge.clear_effect((0,0), (4,1)));
        assert_eq!(edge.cover_bonus_from((0,0), 1), 2);
        assert_eq!(edge.point_save_cover((0,0), 1, Ability::Dex), 2);
        edge.move_to(1, (4,0));
        assert!(edge.clear_effect((0,1), (4,0)));
        assert_eq!(edge.cover_bonus_from((0,1), 1), 2);
        assert_eq!(edge.point_save_cover((0,1), 1, Ability::Dex), 5);
        assert!(!edge.clear_effect((0,1), (4,1)));
    }

    #[test]
    fn best_corner_clears_diagonal_figures_and_one_wall_but_not_two_walls() {
        let src = (1, 1);
        let dst = (2, 2);
        let mut f = fight(&["...."; 4], &[("mara", src), ("goblin_boss-1", dst),
            ("guy", (1, 2)), ("animated_armor-1", (2, 1))]);
        assert_eq!(f.known_point_cover(src, 1, 0), 2);
        assert_eq!(f.attack_ac(src, 1), f.armor_class(1));
        f.set_rule_version(10);
        assert_eq!(f.attack_ac(src, 1), f.armor_class(1) + 2);

        for (side, visible) in [("....", true), (".H..", false)] {
            let f = fight(&["....", "..H.", side, "...."], &[("mara", src), ("goblin_boss-1", dst)]);
            assert_eq!(f.clear_sight(src, dst), visible);
            assert_eq!(f.clear_sight(dst, src), visible);
            assert_eq!(f.grid.corner_wall_grade(src, dst), if visible { 0 } else { 4 });
        }
    }

    #[test]
    fn skeleton_shortbow_uses_best_corner_for_remembered_squares() {
        for (origin, target, wall_row, grade) in [
            ((1, 9), (13, 10), "..H............", 2),
            ((1, 10), (14, 9), "...........H.H.", 3),
            ((1, 9), (13, 9), "..H............", 4),
            ((1, 9), (13, 9), ".............H.", 4),
        ] {
            let mut rows = ["..............."; 11];
            rows[9] = wall_row;
            let mut f = fight(&rows, &[("skeleton-1", origin), ("guy", (0, 0))]);
            f.units[0].action = 1;
            f.units[0].unseen.push((1, target, f.round));
            f.units[1].hidden_stealth = Some(40);
            f.units[1].add_status(St::Hidden);
            assert_eq!(f.grid.corner_wall_grade(origin, target), grade);
            for version in [14, 15] {
                f.set_rule_version(version);
                let moves = f.available_moves(0);
                let shortbow = moves.iter().any(|a| matches!(a, Act::BlindAttack { atk, square, heard: false }
                    if f.units[0].t.attacks[*atk].name == "shortbow" && *square == target));
                assert_eq!(shortbow, version >= 15 && grade < 4, "v{version} {origin:?} -> {target:?}");
            }
        }
    }

    #[test]
    fn either_movers_exposed_step_ends_hide_even_if_both_endpoints_are_protected() {
        let rows = [".......", ".......", ".HH.HH.", ".......", "......."];
        let path = [(1,3), (2,3), (3,3), (4,3), (5,3)];
        for (goblin, hero, mover) in [((1,3), (3,0), 0), ((3,0), (1,3), 1)] {
            let mut f = fight(&rows, &[("goblin_boss-1", goblin), ("guy", hero)]);
            assert!(!f.sees_hider_clearly(1, 0));
            f.units[0].hidden_stealth = Some(40);
            f.units[0].add_status(St::Hidden);
            f.units[mover].movement = 30;
            f.web_events = Some(Vec::new());
            f.commit_move_segment(mover, path.to_vec());
            assert_eq!(f.units[mover].pos, (5,3));
            assert!(!f.sees_hider_clearly(1, 0));
            assert!(!f.units[0].hidden());
            use crate::web_events::WebEv;
            let events = f.take_web_events();
            assert!(matches!(events.as_slice(), [WebEv::MoveExecuted { u, .. }, WebEv::HiddenFound { target: 0 }] if *u == mover));
        }
        let mut f = fight(&rows, &[("goblin_boss-1", (2,3)), ("guy", (3,0))]);
        assert!(f.can_see(1, 0));
        assert_eq!(f.cover_bonus_from((3,0), 0), 5);
        assert!(!f.sees_hider_clearly(1, 0));
        f.units[0].hidden_stealth = Some(40);
        f.set_rule_version(10);
        f.move_to(0, (3,3));
        assert!(f.units[0].hidden());
    }

    #[test]
    fn redirect_on_a_miss_can_be_declined_or_chosen() {
        let mut f = fight(&["....."; 3], &[("mara", (1, 1)), ("goblin_boss-1", (2, 1)), ("goblin_minion-1", (3, 1))]);
        let origin = f.units[0].pos;
        f.set_rule_version(11);
        assert_eq!(f.redirect_window(0, 1, 10, 15, true, origin), None);
        assert!(f.trace.recorded().is_empty());

        f.set_rule_version(CURRENT_RULE_VERSION);
        assert_eq!(f.redirect_window(0, 1, 1, 25, false, origin), None);
        assert!(matches!(f.trace.recorded().as_slice(), [Ev::Dec { cands, chosen, .. }]
            if cands == &["redirect_attack:>goblin_minion-1:reaction"] && chosen == "none"));
        assert_eq!(f.units[1].reaction, 1);

        f.prefer.push("goblin_boss:redirect_attack".into());
        assert_eq!(f.redirect_window(0, 1, 10, 15, true, origin), Some(2));
        assert_eq!((f.units[1].pos, f.units[2].pos), ((3, 1), (2, 1)));
        assert_eq!(f.units[1].reaction, 0);
    }

    #[test]
    fn spiritual_weapon_previews_the_square_it_will_strike_from() {
        use crate::effects::ObjKind;
        let mut f = fight(&["HHHHHHH", ".......", "HHHHHHH"], &[("elion", (0, 1)), ("animated_armor-1", (5, 1))]);
        let force = f.new_obj(SpellId::SpiritualWeapon, ObjKind::Force {
            level: 2, pos: (1, 1), modifier: 3, cast_turn: (-1, 0), last_attack_turn: None, expires_at: 1000,
        }, 0, Vec::new(), true);
        f.set_rule_version(11);
        assert_eq!(f.force_attack_origin(0, 1, Some(force)), (1, 1));
        f.set_rule_version(CURRENT_RULE_VERSION);
        assert_eq!(f.force_attack_origin(0, 1, Some(force)), (4, 1));
        assert!(matches!(f.objs[force as usize].kind, ObjKind::Force { pos: (1, 1), .. }));
        f.move_to(1, (2, 1));
        assert_eq!(f.force_attack_origin(0, 1, Some(force)), (1, 1));
    }

    #[test]
    fn turned_specter_crosses_walls_to_retreat_without_ending_on_one() {
        let mut f = fight(&["..H..H", "..H.HH", "..H.HH", "....HH"], &[("specter-1", (1,0)), ("elion", (0,0))]);
        f.units[0].turned_by.push((1, 60, true));
        f.units[0].add_status(St::Incapacitated);
        f.units[0].movement = 50;
        let path = f.flee_step(0).unwrap();
        assert_eq!(path, [(1,0), (2,0), (3,0), (4,0)]);
        f.commit_move_segment(0, path);
        assert!(f.units[0].movement >= 10);
        assert!(f.flee_step(0).is_none());
        let hp = f.units[0].hp;
        f.battle_end_turn();
        assert_eq!(f.units[0].hp, hp);
        assert!(f.is_turned(0));
        f.move_to(0, (5,0));
        f.battle_end_turn();
        assert!((1..=10).contains(&(hp - f.units[0].hp)));
        assert!(!f.is_turned(0));

        let mut f = fight(&["....H", "....."], &[("specter-1", (3,0)), ("elion", (0,0))]);
        f.move_to(0, (4,0));
        f.units[0].turned_by.push((1, 60, true));
        f.units[0].movement = 5;
        assert_eq!(f.flee_step(0).as_deref(), Some([(4,0), (4,1)].as_slice()));
    }

    #[test]
    fn spell_payments_and_dc_keep_their_source() {
        let mut f = fight(&["....."], &[("curogana",(0,0)), ("zombie-1",(3,0))]);
        f.units[0].action = 1;
        f.units[0].innate_until = Some(60);
        assert_eq!(f.spell_dc_for(0, SpellId::AcidSplash), f.spell_dc(0) + 1);
        assert_eq!(f.spell_dc_for(0, SpellId::Command), f.spell_dc(0) + 1);
        assert_eq!(f.spell_dc_for(0, SpellId::SacredFlame), f.spell_dc(0));
        let choices = |f: &mut Fight| {
            let mut acts = Vec::new();
            f.human_spell_candidates(0, &mut acts);
            acts.into_iter().filter_map(|a| match a {
                Act::Spell(c) if c.spell == SpellId::MagicMissile && c.mm.is_none() => Some((c.at_level,c.free,c.targets.len())),
                _ => None,
            }).collect::<std::collections::BTreeSet<_>>()
        };
        assert_eq!(choices(&mut f), [(1,true,3),(1,false,3),(2,false,4)].into_iter().collect());
        f.units[0].last_slot_turn = Some((f.round, f.turn_idx));
        assert_eq!(choices(&mut f), [(1,true,3)].into_iter().collect());
    }

    #[test]
    fn multisquare_ogre_and_owlbear_rules_and_pins() {
        use crate::batch::{natural20_commit_for_rule_version, DEFAULT_BATCH_RULE_VERSION, NATURAL20_COMMIT_RULE_17, NATURAL20_COMMIT_RULE_18_19};
        let pool = ContentPool::global();
        let ogre_t = pool.template(pool.tid("ogre").expect("ogre loaded"));
        let owlbear_t = pool.template(pool.tid("owlbear").expect("owlbear loaded"));
        assert_eq!(ogre_t.token_size, 2);
        assert_eq!(ogre_t.climb_speed, 0);
        assert_eq!(ogre_t.max_hp, 68);
        assert_eq!(ogre_t.ac, 11);
        assert_eq!(ogre_t.speed, 40);
        assert_eq!(owlbear_t.token_size, 2);
        assert_eq!(owlbear_t.climb_speed, 40);
        assert_eq!(owlbear_t.max_hp, 59);
        assert_eq!(owlbear_t.ac, 13);
        assert_eq!(owlbear_t.speed, 40);
        assert_eq!(DEFAULT_BATCH_RULE_VERSION, 17);
        assert_eq!(natural20_commit_for_rule_version(17), NATURAL20_COMMIT_RULE_17);
        assert_eq!(natural20_commit_for_rule_version(18), NATURAL20_COMMIT_RULE_18_19);
        assert_eq!(natural20_commit_for_rule_version(19), NATURAL20_COMMIT_RULE_18_19);
        assert_ne!(natural20_commit_for_rule_version(20), NATURAL20_COMMIT_RULE_18_19);

        // 2x2 occupancy, distance, move_to, opportunity attacks, partial-area deduplication, blind attack, death cleanup
        let open = [
            "........",
            "........",
            "........",
            "........",
            "........",
            "........",
        ];
        let mut f = fight(&open, &[("ogre-1", (3, 2)), ("guy", (5, 2))]);
        f.set_rule_version(20);
        for c in [(3, 2), (3, 3), (4, 2), (4, 3)] {
            assert_eq!(f.token_at(c), Some(0));
            assert!(f.unit_occupies(0, c));
        }
        assert_eq!(f.dist(0, 1), 1);
        // Stepping west from (3,2) to (2,2) leaves Guy's 5-ft reach (2..3 vs 5) -> OA at index 1
        assert_eq!(f.opportunity_attacks(0, &[(3, 2), (2, 2)]), vec![(1, 1)]);
        // Stepping south from (3,2) to (3,3) stays within 5 ft of Guy at (5,2) (4,3 is Chebyshev 1 from 5,2) -> no OA
        assert!(f.opportunity_attacks(0, &[(3, 2), (3, 3)]).is_empty());
        // Partial-area touching 1 corner or all 4 corners hits Ogre exactly once
        assert_eq!(f.creatures_in_squares(&[(4, 3)], None), vec![0]);
        assert_eq!(f.creatures_in_squares(&[(3, 2), (3, 3), (4, 2), (4, 3)], None), vec![0]);
        // Moving updates all 4 cells cleanly
        f.move_to(0, (2, 2));
        assert_eq!(f.token_at((4, 2)), None);
        assert_eq!(f.token_at((4, 3)), None);
        assert_eq!(f.token_at((2, 2)), Some(0));
        assert_eq!(f.token_at((2, 3)), Some(0));
        // Large grappler drag AND dragging a Large target are both blocked (TODO(multi-square-drag-block)),
        // while Medium-on-Medium dragging continues to work cleanly.
        f.move_to(0, (3, 2));
        f.units[0].grappling.push(1);
        f.units[1].grappled_by.push((0, None));
        f.units[0].movement = 40;
        f.commit_move_segment(0, vec![(3, 2), (2, 2)]);
        assert_eq!(f.units[0].pos, (2, 2));
        assert_eq!(f.units[1].pos, (5, 2));
        // Clear ogre->guy grapple; now Guy (Medium) grapples Ogre (Large) at (3,2) and steps (5,2)->(5,3):
        // Ogre stays put at (3,2) and grapple remains intact (still adjacent).
        f.units[0].grappling.clear();
        f.units[1].grappled_by.clear();
        f.move_to(0, (3, 2));
        f.units[1].grappling.push(0);
        f.units[0].grappled_by.push((1, None));
        f.units[1].movement = 30;
        f.commit_move_segment(1, vec![(5, 2), (5, 3)]);
        assert_eq!(f.units[1].pos, (5, 3));
        assert_eq!(f.units[0].pos, (3, 2), "dragging a Large target must be blocked");
        assert!(f.units[1].grappling.contains(&0), "legal grapple on Large target stays intact");
        f.move_to(0, (2, 2));
        // Medium-on-Medium drag control (Guy drags Skeleton)
        let mut f_med = fight(&open, &[("guy", (4, 4)), ("skeleton-1", (5, 4))]);
        f_med.units[0].grappling.push(1);
        f_med.units[1].grappled_by.push((0, None));
        f_med.units[0].movement = 30;
        f_med.commit_move_segment(0, vec![(4, 4), (4, 5)]);
        assert_eq!(f_med.units[0].pos, (4, 5));
        assert_eq!(f_med.units[1].pos, (4, 4), "Medium-on-Medium drag still trails cleanly");
        // Killing Ogre clears all 4 cells from occ
        f.make_dead(0);
        for c in [(2, 2), (2, 3), (3, 2), (3, 3)] {
            assert_eq!(f.token_at(c), None);
        }

        // Squeeze block vs 2-wide doorway (TODO(multi-square-squeeze-block))
        let wall_1 = [
            "HHH.HHH",
            ".......",
            ".......",
            ".......",
        ];
        let mut f1 = fight(&wall_1, &[("ogre-1", (2, 1)), ("guy", (0, 1))]);
        f1.set_rule_version(20);
        assert!(!f1.passable(0, (3, 0)));
        assert!(!f1.placeable(0, (3, 0)));
        let wall_2 = [
            "HH..HHH",
            ".......",
            ".......",
            ".......",
        ];
        let mut f2 = fight(&wall_2, &[("ogre-1", (2, 1)), ("guy", (0, 1))]);
        f2.set_rule_version(20);
        assert!(f2.passable(0, (2, 0)));
        assert!(f2.placeable(0, (2, 0)));

        // Rule-20 minimum enforced on game creation, replay, and web replay
        assert!(f1.validate_rule_version(17).is_err());
        assert!(f1.validate_rule_version(18).is_err());
        assert!(f1.validate_rule_version(19).is_err());
        assert!(f1.validate_rule_version(20).is_ok());

        // Catalog fixed-footprint validation and multi-square zone auto-placement
        {
            use crate::catalog::Entry;
            let room10x8: Vec<String> = std::iter::once("HHHHHHHHHH".to_string())
                .chain((0..6).map(|_| "H........H".to_string()))
                .chain(std::iter::once("HHHHHHHHHH".to_string()))
                .collect();
            let bad_wall = serde_json::json!({
                "id": "bad-ogre-wall",
                "map": {"name": "room", "rows": room10x8},
                "party": ["guy"],
                "roster": ["ogre"],
                "layout": {"rule": "fixed", "placements": [
                    {"id": "guy", "x": 1, "y": 1},
                    {"id": "ogre-1", "x": 8, "y": 3},
                ]}
            });
            assert!(Entry::from_json(&bad_wall, pool).is_err(), "wall-clipping Ogre must be rejected");

            let bad_overlap = serde_json::json!({
                "id": "bad-ogre-overlap",
                "map": {"name": "room", "rows": room10x8},
                "party": ["guy"],
                "roster": ["ogre"],
                "layout": {"rule": "fixed", "placements": [
                    {"id": "guy", "x": 4, "y": 4},
                    {"id": "ogre-1", "x": 3, "y": 3},
                ]}
            });
            assert!(Entry::from_json(&bad_overlap, pool).is_err(), "hero inside Ogre far corner must be rejected");

            for monster in ["ogre", "owlbear"] {
                let row = serde_json::json!({
                    "id": format!("zone-{monster}"),
                    "map": {"name": "room", "rows": room10x8},
                    "party": ["guy", "elion"],
                    "roster": [monster],
                    "layout": {"rule": "zone", "require_sight": true},
                });
                let entry = Entry::from_json(&row, pool).expect("zone entry valid");
                for seed in 0..32u64 {
                    let placed = entry.place(seed).expect("zone placement succeeds");
                    let fg = Fight::on_map(pool, entry.grid.clone(), &entry.units, &placed.placements, 30, Trace::free(seed));
                    assert!(fg.is_ok(), "{monster} seed {seed}: {:?}", fg.err());
                }
            }

            // BatchEnv/Game rejects rule < 20 for Ogre/Owlbear
            use crate::batch::{EnvConfig, EpisodeSpec, Game};
            use crate::env::Controller;
            let good_fixed = serde_json::json!({
                "id": "good-ogre",
                "map": {"name": "room", "rows": room10x8},
                "party": ["guy"],
                "roster": ["ogre"],
                "layout": {"rule": "fixed", "placements": [
                    {"id": "guy", "x": 1, "y": 1},
                    {"id": "ogre-1", "x": 4, "y": 3},
                ]}
            });
            let entry = std::sync::Arc::new(Entry::from_json(&good_fixed, pool).unwrap());
            let spec = EpisodeSpec { encounter: "good-ogre".into(), map_seed: 0, layout_seed: 0, dice_seed: 7, offset_x: 0, offset_y: 0 };
            let cfg = EnvConfig { scores: false, health: true, max_rounds: 30, standing_weight: 0.5, max_steps: 256 };
            for bad_ver in [17, 18, 19] {
                assert!(
                    Game::with_rule_version(&entry, &spec, [Controller::External, Controller::Native], &[], &cfg, pool, bad_ver).is_err(),
                    "rule {bad_ver} must reject Ogre"
                );
            }
            assert!(Game::with_rule_version(&entry, &spec, [Controller::External, Controller::Native], &[], &cfg, pool, 20).is_ok());

            // v5 observation: full 2x2 enemy footprint + threat plane + reach at (6, 3)
            use crate::encode::{Obs, Objective, Version, CELLS, N, R, S};
            use crate::env::{Control, Env};
            let obs_room = [
                "HHHHHHHHHH",
                "H........H",
                "H........H",
                "H........H",
                "H........H",
                "H........H",
                "H........H",
                "HHHHHHHHHH",
            ];
            let mut f_obs = Fight::on_map(
                pool,
                Grid::shared(&obs_room).unwrap(),
                &["guy".into(), "ogre-1".into()],
                &[Placement { id: "guy".into(), x: 6, y: 3 }, Placement { id: "ogre-1".into(), x: 4, y: 3 }],
                30,
                Trace::free(1),
            ).unwrap();
            f_obs.set_rule_version(20);
            let mut env = Env::new(
                f_obs,
                Control { teams: [Controller::External, Controller::External], external_units: vec![] },
                false,
            );
            if env.decision().unwrap().actor == 1 {
                let end_row = env.decision().unwrap().legal.iter().position(|a| matches!(a, Act::EndTurn)).unwrap();
                env.step(end_row).unwrap();
            }
            assert_eq!(env.decision().unwrap().actor, 0);
            let obs = Obs::of_version(&env, Some(0), (0, 0), &Objective::default(), Version::V5).unwrap();
            let enemy_ch = 7usize;
            let threat_ch = 11usize;
            let path_ch = 13usize;
            for (x, y) in [(4usize, 3usize), (5, 3), (4, 4), (5, 4)] {
                assert_eq!(obs.map[enemy_ch * CELLS + y * S + x], 1, "enemy plane missing ({x},{y})");
                assert_eq!(obs.map[path_ch * CELLS + y * S + x], 255, "path plane walkable on ogre ({x},{y})");
            }
            assert!(obs.map[threat_ch * CELLS + 3 * S + 6] >= 1, "threat plane must cover hero at (6,3)");
            // creature_rel[hero=0, ogre=1, IN_REACH=4] and [ogre=1, hero=0, IN_REACH=4]
            assert_eq!(obs.creature_rel[(0 * N + 1) * R + 4], 1);
            assert_eq!(obs.creature_rel[(1 * N + 0) * R + 4], 1);
        }

        // Web replay v21 omits token_size/cells/climb_speed (1x1) and rejects Large creatures; v22 includes them
        use crate::present::{LevelInput, WebArena, CURRENT_WEB_REPLAY_VERSION};
        use crate::tape::Placement;
        assert!(CURRENT_WEB_REPLAY_VERSION >= 36);
        let level_skel = LevelInput {
            encounter_id: "test-skel".into(),
            preset_id: "test-skel".into(),
            theme: "woodland".into(),
            map_name: "open".into(),
            rows: open.iter().map(|s| s.to_string()).collect(),
            scene: serde_json::json!({"props": []}),
            level_view: serde_json::json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 0, y: 0 },
                Placement { id: "skeleton-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut a21 = WebArena::with_trace(level_skel, Trace::web_free(7), 0, "c".into(), "e".into(), 21).unwrap();
        let st21 = a21.start().unwrap();
        let sk21 = st21["units"].as_array().unwrap().iter().find(|u| u["id"] == "skeleton-1").unwrap();
        assert!(sk21.get("token_size").is_none());
        assert!(sk21.get("cells").is_none());
        assert!(sk21.get("climb_speed").is_none());

        let level = LevelInput {
            encounter_id: "test".into(),
            preset_id: "test".into(),
            theme: "woodland".into(),
            map_name: "open".into(),
            rows: open.iter().map(|s| s.to_string()).collect(),
            scene: serde_json::json!({"props": []}),
            level_view: serde_json::json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("owlbear-1".into(), "owlbear".into(), "Owlbear".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 0, y: 0 },
                Placement { id: "owlbear-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        assert!(
            WebArena::with_trace(level.clone(), Trace::web_free(7), 0, "c".into(), "e".into(), 21).is_err(),
            "web replay v21 must reject Owlbear"
        );
        let mut a22 = WebArena::with_trace(level, Trace::web_free(7), 0, "c".into(), "e".into(), 22).unwrap();
        let st22 = a22.start().unwrap();
        let owl22 = st22["units"].as_array().unwrap().iter().find(|u| u["id"] == "owlbear-1").unwrap();
        assert_eq!(owl22["token_size"], 2);
        assert_eq!(owl22["climb_speed"], 40);
        assert_eq!(owl22["cells"], serde_json::json!([[3, 2], [3, 3], [4, 2], [4, 3]]));
    }

    #[test]
    fn rule_21_upstream_rulings_squeeze_cover_drag_and_web_v23() {
        // 1. Squeezing (1a7eeb03): 1-wide gap sets St::Squeezed, shrinks footprint to 1x1,
        //    adds +1 movement cost, preserves 2024 no-attack-modifier rule, and unsqueezes on exit.
        let squeeze_arena = [
            "HHHHHHHHHH",
            "H........H",
            "H.HHH.HH.H",
            "H.HHH.HH.H",
            "H........H",
            "H........H",
            "HHHHHHHHHH",
        ];
        let mut f = fight(&squeeze_arena, &[("ogre-1", (4, 4)), ("guy", (5, 1))]);
        assert_eq!(f.rule_version(), CURRENT_RULE_VERSION);
        assert!(!f.units[0].squeezed());
        assert_eq!(f.unit_cells(0).collect::<Vec<_>>().len(), 4);
        assert!(f.requires_squeeze(0, (5, 3)));
        assert_eq!(f.step_cost(0, (5, 4)), 1);
        assert_eq!(f.step_cost(0, (5, 3)), 2);
        f.units[0].movement = 40;
        f.commit_move_segment(0, vec![(4, 4), (5, 4), (5, 3)]);
        assert_eq!(f.units[0].pos, (5, 3));
        assert!(f.units[0].squeezed());
        assert_eq!(f.units[0].movement, 25, "1 normal + 1 squeeze = 3 squares = 15 ft spent");
        assert_eq!(f.unit_cells(0).collect::<Vec<_>>(), vec![(5, 3)]);
        assert_eq!(f.dist(0, 1), 2, "squeezed ogre at (5,3) is 10 ft from guy at (5,1)");
        // Leaving gap unsqueezes and restores 2x2 footprint.
        f.move_to(0, (4, 4));
        assert!(!f.units[0].squeezed());
        assert_eq!(f.unit_cells(0).collect::<Vec<_>>().len(), 4);

        // 2. Greatest cover over ALL source x target pairs (1a7eeb03) vs rule 20 early return.
        //    Fighter at (1,1), Ogre at (5,1) covering (5,1),(5,2),(6,1),(6,2), wall pillar at (4,2)
        //    creating cover on the later target square (6,2) while (5,1) has clean LOS.
        let cover_map = [
            "HHHHHHHHHH",
            "H........H",
            "H...H....H",
            "H........H",
            "H........H",
            "HHHHHHHHHH",
        ];
        let mut fc = fight(&cover_map, &[("guy", (1, 1)), ("ogre-1", (5, 1))]);
        fc.set_rule_version(20);
        let cov20 = fc.known_cover_from_unit(0, 1, 0);
        fc.set_rule_version(21);
        let cov21 = fc.known_cover_from_unit(0, 1, 0);
        assert_eq!(cov20, 0, "rule 20 stops at first LOS pair (1,1)->(5,1) with 0 cover");
        assert!(cov21 >= 2, "rule 21 scans all pairs and takes greatest cover (got {cov21})");

        // 3. Drag clamp (8f46774a + 1a7eeb03):
        //    (a) Ally pass-through: Bugbear at (2,2) grappling Guy at (1,2) crosses ally at (3,2) -> (4,2).
        //        Rule 20 leaves Guy stacked on ally (3,2); Rule 21 clamps Guy to (2,2) while grapple holds
        //        until Bugbear's next turn start.
        let open = [
            "HHHHHHHHHH",
            "H........H",
            "H........H",
            "H........H",
            "H........H",
            "H........H",
            "HHHHHHHHHH",
        ];
        for (rv, expect_guy) in [(20, (3, 2)), (21, (2, 2))] {
            let mut fd = fight(&open, &[("guy", (1, 2)), ("bugbear_warrior-1", (2, 2)), ("skeleton-1", (3, 2))]);
            fd.set_rule_version(rv);
            fd.apply_grapple(1, 0, Some(12));
            fd.units[1].movement = 30;
            fd.commit_move_segment(1, vec![(2, 2), (3, 2), (4, 2)]);
            assert_eq!(fd.units[1].pos, (4, 2));
            assert_eq!(fd.units[2].pos, (3, 2));
            assert_eq!(fd.units[0].pos, expect_guy, "rule {rv} ally pass-through drag");
        }
        //    (b) Medium grappler at (4,3) holding Large Ogre at (5,3):
        //        stepping south to (4,4) clamps Ogre at (5,3); stepping west to (3,3) legally pulls Ogre to (4,3).
        let mut fl = fight(&open, &[("guy", (4, 3)), ("ogre-1", (5, 3))]);
        fl.apply_grapple(0, 1, None);
        fl.units[0].movement = 30;
        fl.commit_move_segment(0, vec![(4, 3), (4, 4)]);
        assert_eq!(fl.units[0].pos, (4, 4));
        assert_eq!(fl.units[1].pos, (5, 3), "south step overlaps grappler_stay (4,4) -> clamped");
        fl.move_to(0, (4, 3));
        fl.units[0].movement = 30;
        fl.commit_move_segment(0, vec![(4, 3), (3, 3)]);
        assert_eq!(fl.units[0].pos, (3, 3));
        assert_eq!(fl.units[1].pos, (4, 3), "west step leaves (4,3)..(5,4) clear -> legally pulls Large target");
        //    (c) Large grappler at (3,3) holding hero at (3,2) stepping west to (2,3) -> stay_squares block (3,3).
        let mut fg = fight(&open, &[("ogre-1", (3, 3)), ("guy", (3, 2))]);
        fg.apply_grapple(0, 1, None);
        fg.units[0].movement = 40;
        fg.commit_move_segment(0, vec![(3, 3), (2, 3)]);
        assert_eq!(fg.units[0].pos, (2, 3));
        assert_eq!(fg.units[1].pos, (3, 2), "Large grappler stay_squares prevent dropping catch inside body");

        // 4. Web replay v23 exposes rule 21 (v22 stays rule 20) and squeezed `cells` + condition.
        use crate::present::{LevelInput, WebArena};
        use crate::tape::Placement;
        let sq_level = LevelInput {
            encounter_id: "sq-v23".into(),
            preset_id: "sq-v23".into(),
            theme: "woodland".into(),
            map_name: "squeeze".into(),
            rows: squeeze_arena.iter().map(|s| s.to_string()).collect(),
            scene: serde_json::json!({"props": []}),
            level_view: serde_json::json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("ogre-1".into(), "ogre".into(), "Ogre".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 1, y: 1 },
                Placement { id: "ogre-1".into(), x: 4, y: 4 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut a22 = WebArena::with_trace(sq_level.clone(), Trace::web_free(9), 0, "c".into(), "e".into(), 22).unwrap();
        a22.start().unwrap();
        let mut a23 = WebArena::with_trace(sq_level, Trace::web_free(9), 0, "c".into(), "e".into(), 23).unwrap();
        let st23 = a23.start().unwrap();
        let og23 = st23["units"].as_array().unwrap().iter().find(|u| u["id"] == "ogre-1").unwrap();
        assert_eq!(og23["cells"], serde_json::json!([[4, 4], [4, 5], [5, 4], [5, 5]]));

        // 5. Edge squeeze (Claude audit #4): borderless floor reaching last row/col must never
        //    panic in PathCompute::footprint_difficult or difficult_ignoring_masked, and must
        //    match Natural20's legal squeeze for both Large (2x2 -> 1x1 at x=w-1/y=h-1) and
        //    Huge (3x3 -> 2x2 at x=w-2/y=h-2, refused at x=w-1/y=h-1).
        let borderless = [
            "......",
            "......",
            "......",
            "......",
            "......",
        ];
        let mut fe = fight(&borderless, &[("ogre-1", (3, 2)), ("guy", (5, 4))]);
        assert!(fe.requires_squeeze(0, (5, 2)));
        assert!(fe.requires_squeeze(0, (3, 4)));
        assert_eq!(fe.step_cost(0, (5, 2)), 2);
        // Observe enemies & compute_path across the last column/row without panicking.
        let mut pc = crate::path::PathCompute::new(&fe.grid, false, false, fe.occupied_mask(0));
        pc.solid_wall_corners = true;
        pc.token_size = 2;
        pc.eff_size = 2;
        pc.allow_squeeze = true;
        let path_edge = pc.compute_path((3, 2), (5, 2)).expect("Large squeezes onto last col x=5");
        assert_eq!(*path_edge.last().unwrap(), (5, 2));
        let path_bottom = pc.compute_path((3, 2), (3, 4)).expect("Large squeezes onto last row y=4");
        assert_eq!(*path_bottom.last().unwrap(), (3, 4));
        fe.units[0].movement = 40;
        fe.commit_move_segment(0, vec![(3, 2), (4, 2), (5, 2)]);
        assert_eq!(fe.units[0].pos, (5, 2));
        assert!(fe.units[0].squeezed());
        assert_eq!(fe.unit_cells(0).collect::<Vec<_>>(), vec![(5, 2)]);

        // Huge (3x3 -> 2x2) edge squeeze: fits at x=w-2 (4) and y=h-2 (3), refused at x=w-1 (5) / y=h-1 (4).
        let mut pc_huge = crate::path::PathCompute::new(&fe.grid, false, false, fe.occupied_mask(0));
        pc_huge.solid_wall_corners = true;
        pc_huge.token_size = 3;
        pc_huge.eff_size = 3;
        pc_huge.allow_squeeze = true;
        assert!(pc_huge.compute_path((1, 1), (4, 1)).is_some(), "Huge squeezes 3x3->2x2 at x=w-2");
        assert!(pc_huge.compute_path((1, 1), (1, 3)).is_some(), "Huge squeezes 3x3->2x2 at y=h-2");
        assert!(pc_huge.compute_path((1, 1), (5, 1)).is_none(), "Huge cannot fit 2x2 at x=w-1");
        assert!(pc_huge.compute_path((1, 1), (1, 4)).is_none(), "Huge cannot fit 2x2 at y=h-1");
    }

    #[test]
    fn rule22_entangle_difficult_terrain_persists_until_caster_turn_in_round_r_plus_10() {
        use crate::effects::ObjKind;

        let mut f = fight(&["......"; 5], &[("mara", (1, 2)), ("dryad-1", (4, 2))]);
        f.round = 1; // gt == 6; Entangle cast in round 1 lasts 10 rounds (expires_at == 66)
        let zone_sq = (2, 2);
        let zone_obj = f.new_obj(
            SpellId::Entangle,
            ObjKind::Entangle {
                squares: vec![zone_sq, (2, 3), (3, 2), (3, 3)],
                dc: 12,
                restraints: Vec::new(),
                expires_at: f.gt() + 60,
            },
            1,
            Vec::new(),
            true,
        );
        f.add_casted(1, 1, zone_obj, Some(60));
        f.concentration_on(1, zone_obj);

        // Round 10 (gt == 60 < 66): difficult terrain under both rule 21 and rule 22.
        f.round = 10;
        for rv in [21, 22] {
            f.set_rule_version(rv);
            assert!(f.is_entangle_square(zone_sq), "round 10 rule {rv}: zone active");
            assert_eq!(f.step_cost(0, zone_sq), 2, "round 10 rule {rv}: 10 ft step cost");
            assert!(f.occupied_mask(0).get(f.grid.index(zone_sq.0, zone_sq.1)), "round 10 rule {rv}: mask set");
        }

        // Round 11 (gt == 66 == expires_at), BEFORE dryad-1's turn:
        // - Rule 21 (legacy): terrain switches off at top of round 11 (5 ft).
        // - Rule 22 (SRD 5.2.1 / Natural20): terrain stays difficult until dryad-1's cleanup (10 ft).
        f.round = 11;
        f.set_rule_version(21);
        assert!(!f.is_entangle_square(zone_sq), "rule 21 preserves legacy top-of-round-11 expiry");
        assert_eq!(f.step_cost(0, zone_sq), 1);
        assert!(!f.occupied_mask(0).get(f.grid.index(zone_sq.0, zone_sq.1)));

        f.set_rule_version(22);
        assert!(f.is_entangle_square(zone_sq), "rule 22 keeps Entangle terrain active before caster's turn in round r+10");
        assert_eq!(f.step_cost(0, zone_sq), 2);
        assert!(f.occupied_mask(0).get(f.grid.index(zone_sq.0, zone_sq.1)));

        // Start of dryad-1's turn in round 11: cleanup_effects dismisses the zone and concentration.
        f.cleanup_effects(1);
        assert!(f.objs[zone_obj as usize].ended);
        assert_eq!(f.units[1].concentration, None);
        assert!(!f.is_entangle_square(zone_sq), "zone ends at caster's round r+10 cleanup");
        assert_eq!(f.step_cost(0, zone_sq), 1);
        assert!(!f.occupied_mask(0).get(f.grid.index(zone_sq.0, zone_sq.1)));

        // Web replay v23 preserves rule 21 while v24 maps to rule 22.
        assert_eq!(crate::present::web_replay_rule_version(23), 21);
        assert_eq!(crate::present::web_replay_rule_version(24), 22);
    }
}

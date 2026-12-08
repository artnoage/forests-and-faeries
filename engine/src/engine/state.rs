use std::sync::Arc;

use crate::content::{Ability, Condition, ContentPool, Dice, PoolRef, SpellId, TemplateRef};
use crate::effects::{EffEntry, EffKey, EffObj, Hook};
use crate::map::{Bits, Grid, Pos};
use crate::tape::Placement;
use crate::trace::Trace;

use super::CURRENT_RULE_VERSION;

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
    /// Cached bit position in `StatusList` / `UnitFlags` (O(1) status queries).
    #[inline]
    pub const fn bit(self) -> u64 {
        1u64 << (self as u32)
    }

    /// Bitmask covering every status that renders a creature Incapacitated.
    pub const INCAPACITATED_MASK: u64 = (1u64 << (St::Unconscious as u32))
        | (1u64 << (St::Dead as u32))
        | (1u64 << (St::Paralyzed as u32))
        | (1u64 << (St::Incapacitated as u32))
        | (1u64 << (St::Stunned as u32));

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

/// Insertion-ordered status list paired with an always-synchronized `u64` bitmask
/// so `Unit::has` / `Unit::incapacitated` execute in O(1) while preserving exact
/// replay/digest ordering.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct StatusList {
    list: Vec<St>,
    mask: u64,
}

impl StatusList {
    #[inline]
    pub fn new() -> Self {
        Self { list: Vec::new(), mask: 0 }
    }

    #[inline]
    pub fn mask(&self) -> u64 {
        self.mask
    }

    #[inline]
    pub fn contains(&self, s: &St) -> bool {
        (self.mask & s.bit()) != 0
    }

    #[inline]
    pub fn push(&mut self, s: St) {
        self.list.push(s);
        self.mask |= s.bit();
    }

    #[inline]
    pub fn retain<F: FnMut(&St) -> bool>(&mut self, f: F) {
        self.list.retain(f);
        let mut m = 0u64;
        for &s in &self.list {
            m |= s.bit();
        }
        self.mask = m;
    }

    #[inline]
    pub fn clear(&mut self) {
        self.list.clear();
        self.mask = 0;
    }

    #[inline]
    pub fn extend<I: IntoIterator<Item = St>>(&mut self, iter: I) {
        for s in iter {
            self.push(s);
        }
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.list.is_empty()
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.list.len()
    }

    #[inline]
    pub fn iter(&self) -> std::slice::Iter<'_, St> {
        self.list.iter()
    }

    #[inline]
    pub fn as_slice(&self) -> &[St] {
        &self.list
    }
}

impl std::ops::Deref for StatusList {
    type Target = [St];
    #[inline]
    fn deref(&self) -> &[St] {
        &self.list
    }
}

impl<'a> IntoIterator for &'a StatusList {
    type Item = &'a St;
    type IntoIter = std::slice::Iter<'a, St>;
    #[inline]
    fn into_iter(self) -> Self::IntoIter {
        self.list.iter()
    }
}

impl From<Vec<St>> for StatusList {
    fn from(list: Vec<St>) -> Self {
        let mut mask = 0u64;
        for &s in &list {
            mask |= s.bit();
        }
        Self { list, mask }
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
    pub statuses: StatusList,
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
    /// Cached `EffKey::bit()` presence bitmask over `self.effects` (O(1) fast-path).
    pub effect_mask: u64,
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
        (self.statuses.mask() & s.bit()) != 0
    }
    #[inline]
    pub fn flags(&self) -> crate::effects::UnitFlags {
        crate::effects::UnitFlags {
            statuses: self.statuses.mask(),
            effects: self.effect_mask,
        }
    }
    /// Recompute `effect_mask` from `self.effects` (called after rare removals).
    #[inline]
    pub fn refresh_effect_mask(&mut self) {
        let mut m = 0u64;
        for (k, list) in &self.effects {
            if !list.is_empty() {
                m |= k.bit();
            }
        }
        self.effect_mask = m;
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
    /// Still active in combat: not dead, and either conscious or has HP > 0 (e.g. magically asleep).
    #[inline]
    pub fn in_fight(&self) -> bool {
        !self.dead() && (self.conscious() || self.hp > 0)
    }
    #[inline]
    pub fn prone(&self) -> bool {
        self.has(St::Prone)
    }
    /// `Entity.incapacitated`.
    #[inline]
    pub fn incapacitated(&self) -> bool {
        (self.statuses.mask() & St::INCAPACITATED_MASK) != 0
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


/// An `on_hit` effect item applied at commit.
#[derive(Clone, Copy, Debug)]
pub(super) enum HitEffect {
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
    /// Rule 37 flag: current `do_attack` call is a free Horde Breaker follow-up.
    pub(crate) r37_in_horde_breaker: bool,
    /// A Monk's Grapple or Shove as (part of) a Bonus Action is resolving.
    pub(crate) r35_bonus_strike: bool,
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
    /// Simultaneous multi-dart spells (Magic Missile, SRD 5.2.1 p. 149) defer Death Burst
    /// until all darts resolve so an early dart's explosion never interrupts later darts.
    pub(crate) defer_death_bursts: bool,
    pub(crate) deferred_death_bursts: Vec<usize>,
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
    /// (attacker, target) of a spell attack hit answered with Uncanny Dodge whose damage is still to come.
    pub(crate) spell_uncanny: Option<(usize, usize)>,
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
            statuses: StatusList::new(),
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
            effect_mask: 0,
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
                if g.is_blocked(cx, cy) {
                    return Err(format!("{id} placed on a wall, chasm, or off the map at ({}, {})", p.x, p.y));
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
            r37_in_horde_breaker: false,
            r35_bonus_strike: false,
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
            defer_death_bursts: false,
            deferred_death_bursts: Vec::new(),
            next_concentration_pool: 0,
            web_events: None,
            web_replay_version: 0,
            web_human_blind_attack: false,
            preserve_turn_source: None,
            pending_decision: None,
            reaction_replay_queue: std::collections::VecDeque::new(),
            last_attack_target: None,
            spell_uncanny: None,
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
            if self.rule_version >= 17 && matches!(ev, WebEv::MoveExecuted { .. }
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

}

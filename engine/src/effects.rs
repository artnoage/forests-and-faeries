//! natural20's effect machinery (`Entity.effects`, `entity_event_hooks`,
//! `casted_effects`, concentration), mirrored for the scenario's spells.
//!
//! natural20 keeps effects in `entity.effects[<key>]` lists of descriptors
//! `{handler, effect, source, expiration}`. The *effect* is an object: a
//! `Spell` instance (Bless, Shield of Faith, Guiding Bolt, Protection from Evil
//! and Good) whose `id` is the spell's YAML id, shared by every casting, or a
//! dedicated effect object (Aid, Command, Sanctuary, Spiritual Weapon's force)
//! with a unique id. `remove_effect` matches by that id, `dismiss_effect` and
//! hooks by identity. Expired descriptors stay in the lists until
//! `_cleanup_effects` (at `reset_turn`) dismisses them; the state digest
//! counts them.

use crate::content::SpellId;
use crate::engine::{Fight, St};
use crate::map::Pos;

/// Insertion-order slot of `entity.effects` keys for `UndeadWebArena._marks` (`F5.3`).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum MarkSlot {
    Eff(EffKey),
    StrengthOverride,
    HealOverride,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum EffKey {
    Bless,
    AcBonus,
    TargetedAdvantageOverride,
    LightOverride,
    HitPointMaxOverride,
    Commanded,
    AttackedAdvantageModifier,
    TargetingWard,
    SpeedOverride,
    DragonsBreath,
    /// Mage Armor's base AC (`PlayerCharacter.armor_class` evaluates it).
    AcOverride,
    /// Invisibility / Will-o'-Wisp Vanish (`invisibility_spell.py`).
    Invisible,
    /// Entangle restraint (`entangle_spell.py`).
    RestrainedOverride,
    /// Break Free opt-in (`break_free_action.py`).
    EscapableRestraint,
    /// Ray of Sickness 5e-2024 auto-Poisoned until end of caster's next turn.
    RayOfSickness,
    /// Faerie Fire outline (SRD 5.2.1): 10-ft Dim Light, cancels Invisible, Advantage to visible attackers.
    FaerieFire,
    /// See Invisibility (SRD 5.2.1): 1 hour, no concentration; caster sees Invisible creatures normally.
    SeeInvisibility,
    /// Vicious Mockery (SRD 5.2.1): Disadvantage on next attack roll before end of target's next turn.
    ViciousMockery,
    /// Starry Wisp (SRD 5.2.1): 10-ft Dim Light & cancels Invisible until end of caster's next turn.
    StarryWisp,
    /// Bardic Inspiration die (SRD 5.2.1): 1 hour, spent after failing a D20 Test.
    BardicInspiration,
    /// Rule >= 26: Protection from Evil and Good's source-aware condition
    /// immunity (Charmed/Frightened from the protected types), registered
    /// beside its attack ward (SRD 5.2.1 p. 157).
    ConditionImmunity,
    /// Rule >= 27: Beacon of Hope (Adv on WIS/Death saves, max healing).
    BeaconOfHope,
    /// Rule >= 27: Protection from Energy (Resistance to chosen energy type).
    ProtectionFromEnergy,
    /// Rule >= 27: Hypnotic Pattern (Charmed, Incapacitated, Speed 0; ends on damage/Shake Awake).
    HypnoticPattern,
    DivineFavor,
    Heroism,
    SearingSmite,
    ShiningSmite,
    Hex,
    AbilityCheckAdvantageModifier,
    HuntersMark,
    EnsnaringStrike,
    SpikeGrowth,
    SilenceZone,
    ImmunityOverride,
    /// Rule 37: Pass without Trace (+10 Stealth within 30 ft of the caster).
    PassWithoutTrace,
}

impl EffKey {
    /// Cached bit position in `Unit::effect_mask` / `UnitFlags` (35 variants < 64 bits).
    #[inline]
    pub const fn bit(self) -> u64 {
        1u64 << (self as u32)
    }

    pub fn name(self) -> &'static str {
        match self {
            EffKey::Bless => "bless",
            EffKey::AcBonus => "ac_bonus",
            EffKey::TargetedAdvantageOverride => "targeted_advantage_override",
            EffKey::LightOverride => "light_override",
            EffKey::HitPointMaxOverride => "hit_point_max_override",
            EffKey::Commanded => "commanded",
            EffKey::AttackedAdvantageModifier => "attacked_advantage_modifier",
            EffKey::TargetingWard => "targeting_ward",
            EffKey::SpeedOverride => "speed_override",
            EffKey::DragonsBreath => "dragons_breath",
            EffKey::AcOverride => "ac_override",
            EffKey::Invisible => "invisible",
            EffKey::RestrainedOverride => "restrained_override",
            EffKey::EscapableRestraint => "escapable_restraint",
            EffKey::RayOfSickness => "ray_of_sickness",
            EffKey::FaerieFire => "faerie_fire",
            EffKey::SeeInvisibility => "see_invisibility",
            EffKey::ViciousMockery => "vicious_mockery",
            EffKey::StarryWisp => "starry_wisp",
            EffKey::BardicInspiration => "bardic_inspiration",
            EffKey::ConditionImmunity => "condition_immunity",
            EffKey::BeaconOfHope => "beacon_of_hope",
            EffKey::ProtectionFromEnergy => "protection_from_energy",
            EffKey::HypnoticPattern => "hypnotic_pattern",
            EffKey::DivineFavor => "divine_favor",
            EffKey::Heroism => "heroism",
            EffKey::SearingSmite => "searing_smite",
            EffKey::ShiningSmite => "shining_smite",
            EffKey::Hex => "hex",
            EffKey::AbilityCheckAdvantageModifier => "ability_check_advantage_modifier",
            EffKey::HuntersMark => "hunters_mark",
            EffKey::EnsnaringStrike => "ensnaring_strike",
            EffKey::SpikeGrowth => "spike_growth",
            EffKey::SilenceZone => "silence_zone",
            EffKey::ImmunityOverride => "immunity_override",
            EffKey::PassWithoutTrace => "pass_without_trace",
        }
    }
}

#[derive(Clone, Copy, Debug)]
pub struct EffEntry {
    pub obj: u32,
    pub exp: Option<i32>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum HookEv {
    StartOfTurn,
    EndOfTurn,
    AfterAttackRollTarget,
    AttackResolved,
    SpellCast,
    DealtDamage,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum HookKind {
    /// `GuidingBoltSpell.start_of_turn` (on the caster).
    GuidingBoltStart,
    /// `GuidingBoltSpell.end_of_turn` (on the caster).
    GuidingBoltEnd,
    /// `GuidingBoltSpell.after_attack_roll_target` (on the target).
    GuidingBoltAfterRoll,
    CommandStart,
    CommandEnd,
    /// `SanctuaryEffect.attack_resolved / spell_cast / dealt_damage`.
    SanctuaryEnd,
    /// `RayOfFrostSpell.start_of_turn` (on the caster): `RayOfFrostSpell.end`.
    RayOfFrostStart,
    /// `ShieldSpell.start_of_turn` (on the caster).
    ShieldStart,
    /// `InvisibilitySpell.attack_resolved` / `spell_cast` (breaks invisibility).
    InvisibilityBreak,
    /// `RaySicknessPoison.start_of_turn` / `end_of_turn` (on the caster).
    RaySicknessStart,
    RaySicknessEnd,
    /// `SpeedPenaltyEffect.start_of_turn` / `end_of_turn` (on the source).
    SpeedPenaltyStart,
    SpeedPenaltyEnd,
    /// `ViciousMockery` expires at the end of the target's next turn.
    ViciousMockeryEnd,
    /// `StarryWisp` lasts until the end of the caster's next turn.
    StarryWispStart,
    StarryWispEnd,
    HeroismStart,
    SearingSmiteStart,
    EnsnaringStrikeStart,
}

#[derive(Clone, Copy, Debug)]
pub struct Hook {
    pub ev: HookEv,
    pub kind: HookKind,
    pub obj: u32,
    pub exp: Option<i32>,
}

/// The id `remove_effect` matches on.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Ident {
    Spell(SpellId),
    Unique(u32),
}

#[derive(Clone, Debug)]
pub enum ObjKind {
    /// A `Spell` object used as its own effect; `targets` is `action.target`.
    Spell,
    Aid { target: usize, bonus: i32 },
    Command { target: usize, grovel: bool, word: crate::reactions::CommandWord, due: bool, obeyed: bool, added_incap: bool },
    Sanctuary { target: usize, dc: i32 },
    /// Spiritual Weapon's `SpiritualForce`.
    Force { level: i32, pos: Pos, modifier: i32, cast_turn: (i32, usize), last_attack_turn: Option<(i32, usize)>, expires_at: i32 },
    /// `DragonsBreathEffect` (on the breather; the caster's concentration).
    Breath { target: usize, dt: crate::content::Dmg, dice: i32 },
    /// `BlurEffect` (on the caster; its concentration).
    Blur,
    /// `InvisibilitySpell` (Concentration on caster; breaks on attack/spell).
    Invisibility,
    /// `VanishEffect` (Will-o'-Wisp Concentration; breaks on attack or Consume Life).
    Vanish,
    /// `LuringSongConcentration` (Harpy Concentration; dismissing ends lure on victims).
    LuringSong { dc: i32 },
    /// `EntangleSpell` + `EntangleZone` (20-ft square of Difficult Terrain + restraints).
    Entangle { squares: Vec<Pos>, dc: i32, restraints: Vec<u32>, expires_at: i32 },
    /// `EntangleRestraint` (on one restrained creature; self-only Break Free).
    EntangleRestraint { target: usize, dc: i32, zone: u32 },
    /// `RaySicknessPoison` (Poisoned until end of caster's next turn).
    RaySickness { target: usize, armed: bool, added_status: bool },
    /// `SpeedPenaltyEffect` (Steam Breath -10 ft speed until end of source's next turn).
    SpeedPenalty { target: usize, penalty: i32, armed: bool },
    /// `FaerieFire` (Concentration on caster; outlines all failed targets in 20-ft Cube).
    FaerieFire,
    /// `SeeInvisibility` (Self, 1 hour, no concentration).
    SeeInvisibility,
    /// `ViciousMockery` (Disadvantage on next attack roll before end of target's next turn).
    ViciousMockery { target: usize },
    /// `StarryWisp` (10-ft Dim Light + cancels Invisible until end of caster's next turn).
    StarryWisp { target: usize, armed: bool },
    /// `BardicInspiration` die held by recipient (1 hour; SRD 5.2.1).
    BardicInspiration { target: usize, die: crate::content::Dice },
    /// Rule 36: Hex (Concentration on caster; +1d6 Necrotic on attack hits & ability check Disadvantage).
    Hex { target: usize, ability: crate::content::Ability },
    /// Rule 27: Beacon of Hope (Concentration on caster; buffs all targets).
    BeaconOfHope,
    /// Rule 27: Protection from Energy (Concentration on caster; Resistance to `dt`).
    ProtectionFromEnergy { target: usize, dt: crate::content::Dmg },
    /// Rule 27: Hypnotic Pattern (Concentration on caster; Charmed + Incapacitated + Speed 0).
    HypnoticPattern,
    /// Rule 33: Ready Spell Concentration marker (SRD 5.2.1 p. 187).
    HeldSpell { spell: SpellId },
    Heroism { temp_hp: i32 },
    SearingSmite { dice: i32, dc: i32 },
    /// Rule 37: Hunter's Mark (Concentration on caster; +1d6 Force on any attack-roll hit).
    HuntersMark { target: usize },
    /// Rule 37: Ensnaring Strike (Concentration on caster; target Restrained + start-of-turn Piercing + Break Free).
    EnsnaringStrike { target: usize, dc: i32, dice: i32 },
    /// Rule 37: Spike Growth (20-ft radius Difficult Terrain + 2d4 Piercing per 5-ft step).
    SpikeGrowth { squares: Vec<Pos>, expires_at: i32 },
    /// Rule 37: Silence (20-ft radius sphere blocking Verbal spells + Thunder Immunity).
    SilenceZone { squares: Vec<Pos>, expires_at: i32 },
}

#[derive(Clone, Debug)]
pub struct EffObj {
    pub ident: Ident,
    pub spell: SpellId,
    /// Cast spell level (used by SRD 5.2.1 `Dispel Magic` auto-dispel vs ability check).
    pub spell_level: u8,
    pub kind: ObjKind,
    pub source: usize,
    /// `effect.action.target` of a `Spell` object (in target order).
    pub targets: Vec<usize>,
    pub ended: bool,
}

/// Compact O(1) snapshot of a unit's cached status + active-effect bitmasks.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct UnitFlags {
    pub statuses: u64,
    pub effects: u64,
}

impl UnitFlags {
    #[inline]
    pub const fn has_status(self, s: St) -> bool {
        (self.statuses & s.bit()) != 0
    }

    #[inline]
    pub const fn has_effect(self, k: EffKey) -> bool {
        (self.effects & k.bit()) != 0
    }

    #[inline]
    pub const fn is_incapacitated(self) -> bool {
        (self.statuses & St::INCAPACITATED_MASK) != 0
    }
}

/// Key identifying one entry in the unified `ActiveEffect` view.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ActiveEffectKey {
    Status(St),
    Effect(EffKey),
    Named(&'static str),
}

/// Classification of an active effect (separates magical spells from non-magical
/// conditions, class features, and monster traits for `Dispel Magic` & UI).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum EffectCategory {
    Condition,
    MagicalSpell {
        spell: SpellId,
        spell_level: u8,
        concentration: bool,
    },
    ClassFeature,
    MonsterTrait,
}

/// Unified descriptor across conditions, `EffObj` entries, and non-concentration buffs.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ActiveEffect {
    pub obj: Option<u32>,
    pub key: ActiveEffectKey,
    pub source: Option<usize>,
    pub target: usize,
    pub category: EffectCategory,
    pub expires_at: Option<i32>,
    pub dispellable: bool,
}

/// Phase 3b: Typed handle identifying one caster's active Concentration effect.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct CastOwner {
    pub caster: usize,
    pub obj: u32,
    pub spell: SpellId,
    pub spell_level: u8,
}

/// Phase 3b: Active persistent area-of-effect spell zone family.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum ZoneKind {
    Entangle,
    FogCloud,
    SpikeGrowth,
    Silence,
}

/// Phase 3b: Typed handle identifying one active spell zone across the battlefield.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ZoneOwner {
    pub caster: usize,
    pub obj: Option<u32>,
    pub kind: ZoneKind,
    pub squares: Vec<Pos>,
    pub expires_at: Option<i32>,
}

/// Phase 3b: Typed handle identifying an active Spiritual Weapon force.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct ForceOwner {
    pub caster: usize,
    pub obj: u32,
    pub pos: Pos,
    pub level: i32,
    pub expires_at: i32,
}

impl EffObj {
    /// True if this object represents a magical spell (eligible for `Dispel Magic`),
    /// as opposed to a non-magical class feature (Bardic Inspiration) or monster trait
    /// (Luring Song, Vanish, Steam Breath SpeedPenalty).
    pub fn is_magical_spell(&self) -> bool {
        !matches!(
            self.kind,
            ObjKind::BardicInspiration { .. }
                | ObjKind::LuringSong { .. }
                | ObjKind::Vanish
                | ObjKind::SpeedPenalty { .. }
                | ObjKind::HeldSpell { .. }
        )
    }

    /// True if this object is a Concentration effect.
    pub fn is_concentration_kind(&self) -> bool {
        match self.kind {
            ObjKind::Spell => matches!(
                self.spell,
                SpellId::Bless
                    | SpellId::ShieldOfFaith
                    | SpellId::ProtectionFromEvilAndGood
                    | SpellId::HoldPerson
                    | SpellId::Sleep
                    | SpellId::CallLightning
                    | SpellId::FogCloud
                    | SpellId::ShiningSmite
                    | SpellId::MagicWeapon
                    | SpellId::PassWithoutTrace
            ),
            ObjKind::Breath { .. }
            | ObjKind::Blur
            | ObjKind::Invisibility
            | ObjKind::Vanish
            | ObjKind::LuringSong { .. }
            | ObjKind::Entangle { .. }
            | ObjKind::FaerieFire
            | ObjKind::Hex { .. }
            | ObjKind::BeaconOfHope
            | ObjKind::ProtectionFromEnergy { .. }
            | ObjKind::HypnoticPattern
            | ObjKind::HeldSpell { .. }
            | ObjKind::Heroism { .. }
            | ObjKind::HuntersMark { .. }
            | ObjKind::EnsnaringStrike { .. }
            | ObjKind::SpikeGrowth { .. }
            | ObjKind::SilenceZone { .. } => true,
            _ => false,
        }
    }

    /// Human-readable label override for non-spell concentration effects (e.g. Luring Song, Vanish).
    pub fn conc_label(&self) -> Option<&'static str> {
        match self.kind {
            ObjKind::LuringSong { .. } => Some("Luring Song"),
            ObjKind::Vanish => Some("Vanish"),
            ObjKind::HeldSpell { .. } => Some("Held Spell"),
            _ => None,
        }
    }

    pub fn conc_name(&self) -> &'static str {
        match &self.kind {
            ObjKind::Vanish => "vanish",
            ObjKind::LuringSong { .. } => "luring_song",
            ObjKind::Invisibility => "invisibility",
            ObjKind::Entangle { .. } => "entangle",
            ObjKind::HeldSpell { .. } => "held_spell",
            _ => self.spell.key(),
        }
    }
}

impl Fight {
    /// `session.game_time`: six seconds per round.
    #[inline]
    pub fn gt(&self) -> i32 {
        self.round * 6
    }

    #[inline]
    fn entry_active(&self, exp: Option<i32>) -> bool {
        exp.map_or(true, |x| x > self.gt())
    }

    pub fn new_obj(&mut self, spell: SpellId, kind: ObjKind, source: usize, targets: Vec<usize>, unique: bool) -> u32 {
        let id = self.objs.len() as u32;
        let ident = if unique { Ident::Unique(id) } else { Ident::Spell(spell) };
        let spell_level = spell.level().max(0) as u8;
        self.objs.push(EffObj { ident, spell, spell_level, kind, source, targets, ended: false });
        id
    }

    /// Override cast spell level on an `EffObj` (e.g. upcast `Aid`, `Bless`, `Hold Person`).
    #[inline]
    pub fn set_obj_spell_level(&mut self, obj: u32, level: i32) {
        if let Some(o) = self.objs.get_mut(obj as usize) {
            o.spell_level = level.max(0) as u8;
        }
    }

    /// `Entity.has_effect(key)` with O(1) `effect_mask` fast-path.
    #[inline]
    pub fn has_effect(&self, u: usize, key: EffKey) -> bool {
        let unit = &self.units[u];
        if (unit.effect_mask & key.bit()) == 0 {
            return false;
        }
        unit.effects
            .iter()
            .find(|(k, _)| *k == key)
            .map_or(false, |(_, list)| list.iter().any(|e| self.entry_active(e.exp)))
    }

    /// Active descriptors of `key` (in order).
    pub fn active_effects(&self, u: usize, key: EffKey) -> Vec<u32> {
        let unit = &self.units[u];
        if (unit.effect_mask & key.bit()) == 0 {
            return Vec::new();
        }
        match unit.effects.iter().find(|(k, _)| *k == key) {
            Some((_, list)) => list.iter().filter(|e| self.entry_active(e.exp)).map(|e| e.obj).collect(),
            None => Vec::new(),
        }
    }

    /// `eval_effect` (not stacked): the last active descriptor.
    pub fn last_effect(&self, u: usize, key: EffKey) -> Option<u32> {
        let unit = &self.units[u];
        if (unit.effect_mask & key.bit()) == 0 {
            return None;
        }
        unit.effects
            .iter()
            .find(|(k, _)| *k == key)
            .and_then(|(_, list)| list.iter().rev().find(|e| self.entry_active(e.exp)).map(|e| e.obj))
    }

    /// `Entity.register_effect`.
    pub fn register_effect(&mut self, u: usize, key: EffKey, obj: u32, duration: Option<i32>) {
        let exp = duration.map(|d| self.gt() + d);
        let unit = &mut self.units[u];
        if !unit.effect_key_order.contains(&MarkSlot::Eff(key)) {
            unit.effect_key_order.push(MarkSlot::Eff(key));
        }
        match unit.effects.iter_mut().find(|(k, _)| *k == key) {
            Some((_, list)) => list.push(EffEntry { obj, exp }),
            None => unit.effects.push((key, vec![EffEntry { obj, exp }])),
        }
        unit.effect_mask |= key.bit();
    }

    /// `Entity.register_event_hook`.
    pub fn register_hook(&mut self, u: usize, ev: HookEv, kind: HookKind, obj: u32, duration: Option<i32>) {
        let exp = duration.map(|d| self.gt() + d);
        self.units[u].hooks.push(Hook { ev, kind, obj, exp });
    }

    /// `Entity.add_casted_effect` (on the caster).
    pub fn add_casted(&mut self, caster: usize, target: usize, obj: u32, duration: Option<i32>) {
        let exp = duration.map(|d| self.gt() + d);
        if !self.units[caster].casted.iter().any(|c| c.1 == obj && c.0 == target && c.2 == exp) {
            self.units[caster].casted.push((target, obj, exp));
        }
    }

    /// `Entity.remove_effect(effect)`.
    pub fn remove_effect(&mut self, u: usize, obj: u32) {
        let ident = self.objs[obj as usize].ident;
        let src = self.objs[obj as usize].source;
        let mut removed: Option<u32> = None;
        {
            let objs = &self.objs;
            let casted = &mut self.units[src].casted;
            for c in casted.iter() {
                if objs[c.1 as usize].ident == ident {
                    removed = Some(c.1);
                }
            }
            casted.retain(|c| objs[c.1 as usize].ident != ident);
        }
        {
            let objs = &self.objs;
            let unit = &mut self.units[u];
            for (_, list) in unit.effects.iter_mut() {
                for e in list.iter() {
                    if objs[e.obj as usize].ident == ident {
                        removed = Some(e.obj);
                    }
                }
                list.retain(|e| objs[e.obj as usize].ident != ident);
            }
            unit.refresh_effect_mask();
            unit.hooks.retain(|h| h.obj != obj);
        }
        if let Some(r) = removed {
            self.obj_dismiss(r, u);
        }
    }

    /// `Entity.dismiss_effect(effect)`.
    pub fn dismiss_effect(&mut self, u: usize, obj: u32) {
        if self.units[u].concentration == Some(obj) {
            self.units[u].concentration = None;
            if self.rule_version >= 37 {
                self.r29_clear_concentration(u);
            }
            if self.rule_version >= 37 && matches!(self.objs[obj as usize].kind, ObjKind::Hex { .. }) {
                self.r36_clear_hex(u);
            }
            if self.rule_version >= 37 && matches!(self.objs[obj as usize].kind, ObjKind::HuntersMark { .. }) {
                self.r37_clear_hm(u);
            }
        }
        if matches!(
            self.objs[obj as usize].kind,
            ObjKind::Spell
                | ObjKind::Invisibility
                | ObjKind::FaerieFire
                | ObjKind::BeaconOfHope
                | ObjKind::ProtectionFromEnergy { .. }
                | ObjKind::HypnoticPattern | ObjKind::Heroism { .. } | ObjKind::Hex { .. }
                | ObjKind::HuntersMark { .. } | ObjKind::EnsnaringStrike { .. }
        ) {
            let targets = self.objs[obj as usize].targets.clone();
            let is_hp = matches!(self.objs[obj as usize].kind, ObjKind::HypnoticPattern);
            if is_hp {
                self.objs[obj as usize].ended = true;
            }
            for t in targets {
                self.remove_effect(t, obj);
                if is_hp {
                    self.clear_hypnotic_status_on(t, obj);
                }
            }
        }
        self.remove_effect(u, obj);
        // `LuringSongConcentration` and `EntangleZone` have no entry in `u.effects` or
        // `u.casted` (for LuringSong), so `remove_effect` won't call `obj_dismiss` unless
        // invoked directly when dismissing concentration.
        if !self.objs[obj as usize].ended
            && matches!(
                self.objs[obj as usize].kind,
                ObjKind::LuringSong { .. }
                    | ObjKind::Entangle { .. }
                    | ObjKind::Vanish
                    | ObjKind::Invisibility
                    | ObjKind::SpikeGrowth { .. }
                    | ObjKind::SilenceZone { .. }
                    | ObjKind::EnsnaringStrike { .. }
            )
        {
            self.obj_dismiss(obj, u);
        }
    }

    /// The effect object's own `dismiss(entity, ...)` hook.
    fn obj_dismiss(&mut self, obj: u32, entity: usize) {
        let kind = self.objs[obj as usize].kind.clone();
        match kind {
            ObjKind::HeldSpell { .. } => {}
            ObjKind::Spell | ObjKind::BeaconOfHope | ObjKind::ProtectionFromEnergy { .. } | ObjKind::HypnoticPattern | ObjKind::Heroism { .. } | ObjKind::SearingSmite { .. } => {}
            ObjKind::Aid { target, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let mhp = self.max_hp_of(target);
                if self.units[target].hp > mhp {
                    self.units[target].hp = mhp;
                }
            }
            ObjKind::Command { target, .. } => self.command_finish(obj, target),
            ObjKind::Sanctuary { target, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                if target != entity {
                    self.remove_effect(target, obj);
                }
                self.emit_web(crate::web_events::WebEv::SanctuaryEnded { target });
            }
            ObjKind::Force { .. } => {
                self.objs[obj as usize].ended = true;
            }
            ObjKind::Breath { target, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.remove_effect(target, obj);
                self.remove_effect(source, obj);
                if self.units[source].concentration == Some(obj) {
                    self.units[source].concentration = None;
                }
            }
            ObjKind::Blur => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.remove_effect(source, obj);
                if self.units[source].concentration == Some(obj) {
                    self.units[source].concentration = None;
                }
            }
            ObjKind::Invisibility => {
                // `InvisibilitySpell.dismiss(entity)`: remove 'invisible' from entity.statuses
                self.units[entity].statuses.retain(|s| *s != St::Invisible);
                let targets = self.objs[obj as usize].targets.clone();
                for t in targets {
                    self.units[t].statuses.retain(|s| *s != St::Invisible);
                }
            }
            ObjKind::Vanish => {
                // `VanishEffect.dismiss(entity)`: `InvisibilitySpell._end_for_target`
                self.invisibility_end_for_target(entity, obj);
            }
            ObjKind::LuringSong { .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.end_all_lures_by(source);
            }
            ObjKind::Entangle { restraints, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                for r in restraints {
                    self.dismiss_entangle_restraint(r);
                }
                if let ObjKind::Entangle { restraints, .. } = &mut self.objs[obj as usize].kind {
                    restraints.clear();
                }
            }
            ObjKind::EntangleRestraint { target, zone, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                self.remove_effect(target, obj);
                if let ObjKind::Entangle { restraints, .. } = &mut self.objs[zone as usize].kind {
                    restraints.retain(|&r| r != obj);
                }
            }
            ObjKind::RaySickness { target, added_status, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                if added_status {
                    self.units[target].statuses.retain(|s| *s != St::Poisoned);
                }
                if target != entity {
                    self.remove_effect(target, obj);
                }
                let source = self.objs[obj as usize].source;
                if source != entity {
                    self.remove_effect(source, obj);
                }
                self.units[source].hooks.retain(|h| h.obj != obj);
            }
            ObjKind::SpeedPenalty { target, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.remove_effect(target, obj);
                self.remove_effect(source, obj);
                self.units[source].hooks.retain(|h| h.obj != obj);
            }
            ObjKind::FaerieFire => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                let targets = self.objs[obj as usize].targets.clone();
                for t in targets {
                    self.remove_effect(t, obj);
                }
                if self.units[source].concentration == Some(obj) {
                    self.units[source].concentration = None;
                }
            }
            ObjKind::SeeInvisibility => {
                self.objs[obj as usize].ended = true;
            }
            ObjKind::ViciousMockery { target } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                self.remove_effect(target, obj);
                self.units[target].hooks.retain(|h| h.obj != obj);
            }
            ObjKind::StarryWisp { target, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.remove_effect(target, obj);
                self.remove_effect(source, obj);
                self.units[source].hooks.retain(|h| h.obj != obj);
            }
            ObjKind::BardicInspiration { target, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                self.remove_effect(target, obj);
            }
            ObjKind::Hex { .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.r36_clear_hex(source);
            }
            ObjKind::HuntersMark { .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.r37_clear_hm(source);
            }
            ObjKind::EnsnaringStrike { target, .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.remove_effect(target, obj);
                self.units[target].hooks.retain(|h| h.obj != obj);
                if self.units[source].concentration == Some(obj) {
                    self.units[source].concentration = None;
                }
            }
            ObjKind::SpikeGrowth { .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.remove_effect(source, obj);
                if self.units[source].concentration == Some(obj) {
                    self.units[source].concentration = None;
                }
            }
            ObjKind::SilenceZone { .. } => {
                if self.objs[obj as usize].ended {
                    return;
                }
                self.objs[obj as usize].ended = true;
                let source = self.objs[obj as usize].source;
                self.remove_effect(source, obj);
                if self.units[source].concentration == Some(obj) {
                    self.units[source].concentration = None;
                }
                self.r37_cleanup_silence_wards();
            }
        }
    }

    /// `InvisibilitySpell._end_for_target(entity, effect)`: drops `St::Invisible`,
    /// `effects` entries, and `hooks` for `obj`; at rule >= 30, also ends the
    /// caster's Concentration once no remaining target is still invisible under `obj`.
    pub fn invisibility_end_for_target(&mut self, u: usize, obj: u32) {
        let unit = &mut self.units[u];
        unit.statuses.retain(|s| *s != St::Invisible);
        for (_, list) in unit.effects.iter_mut() {
            list.retain(|e| e.obj != obj);
        }
        unit.refresh_effect_mask();
        unit.hooks.retain(|h| h.obj != obj);
        if self.rule_version >= 37 {
            let source = self.objs[obj as usize].source;
            if self.units[source].concentration == Some(obj) {
                let still_active = self.objs[obj as usize].targets.iter().any(|&t| {
                    t != u && self.units[t].effects.iter().any(|(k, list)| {
                        *k == EffKey::Invisible && list.iter().any(|e| e.obj == obj)
                    })
                });
                if !still_active {
                    self.objs[obj as usize].ended = true;
                    self.units[source].casted.retain(|&(_, o, _)| o != obj);
                    self.units[source].concentration = None;
                }
            }
        }
    }

    /// Dismiss one `EntangleRestraint` object cleanly.
    pub fn dismiss_entangle_restraint(&mut self, obj: u32) {
        let ObjKind::EntangleRestraint { target, zone, .. } = self.objs[obj as usize].kind else { return };
        if self.objs[obj as usize].ended {
            return;
        }
        self.objs[obj as usize].ended = true;
        self.remove_effect(target, obj);
        if let ObjKind::Entangle { restraints, .. } = &mut self.objs[zone as usize].kind {
            restraints.retain(|&r| r != obj);
        }
    }

    /// `Entity.concentration_on` (via `Battle.start_concentration`).
    pub fn concentration_on(&mut self, u: usize, obj: u32) {
        if let Some(old) = self.units[u].concentration {
            self.dismiss_effect(u, old);
        }
        self.units[u].concentration = Some(obj);
    }

    /// `Entity._cleanup_effects` (end of `reset_turn`).
    pub fn cleanup_effects(&mut self, u: usize) {
        let gt = self.gt();
        let mut expired: Vec<u32> = Vec::new();
        for (_, list) in &self.units[u].effects {
            for e in list {
                if e.exp.map_or(false, |x| x <= gt) && !expired.contains(&e.obj) {
                    expired.push(e.obj);
                }
            }
        }
        for obj in expired {
            self.dismiss_effect(u, obj);
        }
        self.units[u].hooks.retain(|h| h.exp.map_or(true, |x| x > gt));
        let dead: Vec<u32> =
            self.units[u].casted.iter().filter(|c| c.2.map_or(false, |x| x <= gt)).map(|c| c.1).collect();
        for obj in dead {
            self.dismiss_effect(u, obj);
        }
    }

    /// `Entity.resolve_trigger(event)`. Returns the effects that
    /// `after_attack_roll_target` hooks ask to dismiss (as result items).
    pub fn resolve_trigger(&mut self, u: usize, ev: HookEv) -> Vec<(usize, u32)> {
        let gt = self.gt();
        let hooks: Vec<Hook> =
            self.units[u].hooks.iter().filter(|h| h.ev == ev && h.exp.map_or(true, |x| x > gt)).copied().collect();
        let mut out = Vec::new();
        for h in hooks {
            match h.kind {
                HookKind::GuidingBoltStart => {
                    self.register_hook(u, HookEv::EndOfTurn, HookKind::GuidingBoltEnd, h.obj, None);
                }
                HookKind::GuidingBoltEnd => {
                    if let Some(&t) = self.objs[h.obj as usize].targets.first() {
                        self.dismiss_effect(t, h.obj);
                    }
                }
                HookKind::GuidingBoltAfterRoll => out.push((u, h.obj)),
                HookKind::CommandStart => self.command_turn_start(u, h.obj),
                HookKind::CommandEnd => {
                    if let ObjKind::Command { due, .. } = self.objs[h.obj as usize].kind {
                        if due {
                            self.command_finish(h.obj, u);
                        }
                    }
                }
                HookKind::SanctuaryEnd => {
                    if !self.objs[h.obj as usize].ended {
                        self.dismiss_effect(u, h.obj);
                    }
                }
                HookKind::RayOfFrostStart => self.ray_of_frost_end(u, h.obj),
                HookKind::ShieldStart => self.dismiss_effect(u, h.obj),
                HookKind::InvisibilityBreak => self.invisibility_end_for_target(u, h.obj),
                HookKind::RaySicknessStart => {
                    if let ObjKind::RaySickness { armed, .. } = &mut self.objs[h.obj as usize].kind {
                        *armed = true;
                    }
                }
                HookKind::RaySicknessEnd => {
                    if let ObjKind::RaySickness { armed: true, .. } = self.objs[h.obj as usize].kind {
                        self.dismiss_effect(u, h.obj);
                    }
                }
                HookKind::SpeedPenaltyStart => {
                    if let ObjKind::SpeedPenalty { armed, .. } = &mut self.objs[h.obj as usize].kind {
                        *armed = true;
                    }
                }
                HookKind::SpeedPenaltyEnd => {
                    if let ObjKind::SpeedPenalty { armed: true, .. } = self.objs[h.obj as usize].kind {
                        self.obj_dismiss(h.obj, u);
                    }
                }
                HookKind::ViciousMockeryEnd => {
                    self.dismiss_effect(u, h.obj);
                }
                HookKind::StarryWispStart => {
                    if let ObjKind::StarryWisp { armed, .. } = &mut self.objs[h.obj as usize].kind {
                        *armed = true;
                    }
                }
                HookKind::HeroismStart => self.r34_heroism_start(u, h.obj),
                HookKind::SearingSmiteStart => self.r34_searing_smite_start(u, h.obj),
                HookKind::EnsnaringStrikeStart => self.r37_ensnaring_strike_start_of_turn(u, h.obj),
                HookKind::StarryWispEnd => {
                    if let ObjKind::StarryWisp { armed: true, .. } = self.objs[h.obj as usize].kind {
                        self.dismiss_effect(u, h.obj);
                    }
                }
            }
        }
        out
    }

    /// `RayOfFrostSpell.end(caster, effect)` (N20-015): exactly this cast's
    /// speed reduction, its casted entry and the caster's start-of-turn hook.
    fn ray_of_frost_end(&mut self, caster: usize, obj: u32) {
        if let Some(&t) = self.objs[obj as usize].targets.first() {
            for (_, list) in self.units[t].effects.iter_mut() {
                list.retain(|e| e.obj != obj);
            }
            self.units[t].refresh_effect_mask();
        }
        self.units[caster].casted.retain(|c| c.1 != obj);
        self.units[caster].hooks.retain(|h| !(h.ev == HookEv::StartOfTurn && h.obj == obj));
    }

    /// `CommandEffect.on_turn_start`.
    fn command_turn_start(&mut self, u: usize, obj: u32) {
        let ObjKind::Command { grovel, word, due, obeyed, .. } = self.objs[obj as usize].kind else { return };
        if !due || obeyed || self.objs[obj as usize].ended {
            return;
        }
        let caster = self.objs[obj as usize].source;
        let mut added = false;
        if self.rule_version >= 37 {
            use crate::reactions::CommandWord;
            match word {
                CommandWord::Grovel => {
                    if grovel {
                        let unit = &mut self.units[u];
                        if !unit.t.immune_prone && !unit.has(St::Prone) {
                            unit.statuses.push(St::Prone);
                        }
                    }
                    self.units[u].command_word = Some((CommandWord::Grovel, caster));
                }
                CommandWord::Halt => {
                    self.units[u].command_word = Some((CommandWord::Halt, caster));
                }
                CommandWord::Drop => {
                    let unit = &mut self.units[u];
                    for (idx, (_, hand)) in unit.t.gear.iter().enumerate() {
                        if *hand > 0.0 && idx < 32 {
                            unit.gear_off |= 1u32 << idx;
                        }
                    }
                    self.units[u].command_word = Some((CommandWord::Drop, caster));
                }
                CommandWord::Approach => {
                    self.units[u].command_word = Some((CommandWord::Approach, caster));
                }
                CommandWord::Flee => {
                    self.units[u].command_word = Some((CommandWord::Flee, caster));
                }
            }
        } else {
            if grovel {
                let unit = &mut self.units[u];
                if !unit.t.immune_prone && !unit.has(St::Prone) {
                    unit.statuses.push(St::Prone);
                }
            }
            let unit = &mut self.units[u];
            unit.action = 0;
            unit.bonus = 0;
            unit.movement = 0;
            if !unit.has(St::Incapacitated) {
                unit.statuses.push(St::Incapacitated);
                added = true;
            }
        }
        if let ObjKind::Command { obeyed, added_incap, .. } = &mut self.objs[obj as usize].kind {
            *obeyed = true;
            if added {
                *added_incap = true;
            }
        }
    }

    /// `CommandEffect.finish`.
    pub fn command_finish(&mut self, obj: u32, entity: usize) {
        if self.objs[obj as usize].ended {
            return;
        }
        self.objs[obj as usize].ended = true;
        if let ObjKind::Command { added_incap, .. } = &mut self.objs[obj as usize].kind {
            if *added_incap {
                *added_incap = false;
                self.units[entity].statuses.retain(|s| *s != St::Incapacitated);
            }
        }
        let unit = &mut self.units[entity];
        unit.command_word = None;
        if let Some((_, list)) = unit.effects.iter_mut().find(|(k, _)| *k == EffKey::Commanded) {
            list.retain(|e| e.obj != obj);
        }
        unit.refresh_effect_mask();
        unit.hooks.retain(|h| h.obj != obj);
    }

    /// `PlayerCharacter.max_hp` / `Npc.max_hp`: base minus Life Drain, plus Aid.
    pub fn max_hp_of(&self, u: usize) -> i32 {
        let unit = &self.units[u];
        let base = (unit.t.max_hp - unit.max_hp_reduction).max(0);
        if unit.t.pc {
            if let Some(obj) = self.last_effect(u, EffKey::HitPointMaxOverride) {
                if let ObjKind::Aid { bonus, .. } = self.objs[obj as usize].kind {
                    if !self.objs[obj as usize].ended {
                        return base + bonus;
                    }
                }
            }
        }
        base
    }

    /// `armor_class()` with `ac_bonus_total()` (N20-006): bonuses of
    /// different effects add (Shield +5 and Shield of Faith +2 give +7); the
    /// same effect active twice counts once. A hero's base is its
    /// `equipped_ac()` (the template AC), or under Mage Armor
    /// `max(equipped_ac, 13 + DEX)` (N20-033; `Npc.armor_class` ignores
    /// `ac_override`, N20-035).
    pub fn armor_class(&self, u: usize) -> i32 {
        let t = &self.units[u].t;
        let mut ac = t.ac;
        if t.pc && !self.units[u].effects.is_empty() && self.has_effect(u, EffKey::AcOverride) {
            ac = crate::spells::mage_armor_ac(t);
        }
        if self.rule_version >= 37 && self.has_barkskin(u) {
            ac = ac.max(17);
        }
        let active = self.active_effects(u, EffKey::AcBonus);
        if active.iter().any(|&o| self.objs[o as usize].spell == SpellId::Shield) {
            ac += 5;
        }
        if active.iter().any(|&o| self.objs[o as usize].spell != SpellId::Shield) {
            ac += 2;
        }
        ac
    }

    /// Effect counts for the state digest (`fx`).
    pub fn effect_counts(&self, u: usize) -> Vec<String> {
        let mut out = Vec::new();
        for (k, list) in &self.units[u].effects {
            if !list.is_empty() {
                let name = if self.rule_version >= 37 && *k == EffKey::HitPointMaxOverride {
                    "max_hp_bonus"
                } else {
                    k.name()
                };
                out.push(format!("{}:{}", name, list.len()));
            }
        }
        out
    }

    /// Unified Phase 3a snapshot of every active condition, `EffObj` entry, and
    /// non-`EffObj` buff/debuff on unit `u` in deterministic order.
    pub fn active_effects_on(&self, u: usize) -> Vec<ActiveEffect> {
        let unit = &self.units[u];
        let mut out = Vec::new();

        // 1. Conditions (`Unit::statuses`, in exact insertion order).
        for &st in &unit.statuses {
            out.push(ActiveEffect {
                obj: None,
                key: ActiveEffectKey::Status(st),
                source: None,
                target: u,
                category: EffectCategory::Condition,
                expires_at: None,
                dispellable: false,
            });
        }

        // 2. Registered `EffObj` effects (in exact `unit.effects` key & entry order).
        for (key, list) in &unit.effects {
            for e in list {
                if !self.entry_active(e.exp) {
                    continue;
                }
                let Some(o) = self.objs.get(e.obj as usize) else { continue };
                if o.ended {
                    continue;
                }
                let is_spell = o.is_magical_spell();
                let category = if is_spell {
                    EffectCategory::MagicalSpell {
                        spell: o.spell,
                        spell_level: o.spell_level,
                        concentration: o.is_concentration_kind(),
                    }
                } else if matches!(o.kind, ObjKind::BardicInspiration { .. }) {
                    EffectCategory::ClassFeature
                } else {
                    EffectCategory::MonsterTrait
                };
                out.push(ActiveEffect {
                    obj: Some(e.obj),
                    key: ActiveEffectKey::Effect(*key),
                    source: Some(o.source),
                    target: u,
                    category,
                    expires_at: e.exp,
                    dispellable: is_spell,
                });
            }
        }

        // 3. Non-`EffObj` buffs & spell overlays (Druid, Barbarian, Sorcerer, Paladin).
        if let Some(ds) = unit.druid_state.as_deref() {
            if ds.barkskin {
                out.push(ActiveEffect {
                    obj: None,
                    key: ActiveEffectKey::Named("barkskin"),
                    source: Some(u),
                    target: u,
                    category: EffectCategory::MagicalSpell {
                        spell: SpellId::Barkskin,
                        spell_level: SpellId::Barkskin.level().max(0) as u8,
                        concentration: false,
                    },
                    expires_at: None,
                    dispellable: true,
                });
            }
            if ds.longstrider {
                out.push(ActiveEffect {
                    obj: None,
                    key: ActiveEffectKey::Named("longstrider"),
                    source: Some(u),
                    target: u,
                    category: EffectCategory::MagicalSpell {
                        spell: SpellId::Longstrider,
                        spell_level: SpellId::Longstrider.level().max(0) as u8,
                        concentration: false,
                    },
                    expires_at: None,
                    dispellable: true,
                });
            }
            if ds.protection_from_poison {
                out.push(ActiveEffect {
                    obj: None,
                    key: ActiveEffectKey::Named("protection_from_poison"),
                    source: Some(u),
                    target: u,
                    category: EffectCategory::MagicalSpell {
                        spell: SpellId::ProtectionFromPoison,
                        spell_level: SpellId::ProtectionFromPoison.level().max(0) as u8,
                        concentration: false,
                    },
                    expires_at: None,
                    dispellable: true,
                });
            }
            if ds.shillelagh {
                out.push(ActiveEffect {
                    obj: None,
                    key: ActiveEffectKey::Named("shillelagh"),
                    source: Some(u),
                    target: u,
                    category: EffectCategory::MagicalSpell {
                        spell: SpellId::Shillelagh,
                        spell_level: 0,
                        concentration: false,
                    },
                    expires_at: None,
                    dispellable: true,
                });
            }
            if let Some(src) = ds.hold_person_src {
                out.push(ActiveEffect {
                    obj: None,
                    key: ActiveEffectKey::Named("hold_person"),
                    source: Some(src),
                    target: u,
                    category: EffectCategory::MagicalSpell {
                        spell: SpellId::HoldPerson,
                        spell_level: SpellId::HoldPerson.level().max(0) as u8,
                        concentration: true,
                    },
                    expires_at: None,
                    dispellable: true,
                });
            }
            if ds.sleep_stage > 0 {
                out.push(ActiveEffect {
                    obj: None,
                    key: ActiveEffectKey::Named("sleep"),
                    source: ds.sleep_src,
                    target: u,
                    category: EffectCategory::MagicalSpell {
                        spell: SpellId::Sleep,
                        spell_level: SpellId::Sleep.level().max(0) as u8,
                        concentration: true,
                    },
                    expires_at: None,
                    dispellable: true,
                });
            }
        }
        if unit.raging {
            out.push(ActiveEffect {
                obj: None,
                key: ActiveEffectKey::Named("rage"),
                source: Some(u),
                target: u,
                category: EffectCategory::ClassFeature,
                expires_at: None,
                dispellable: false,
            });
        }
        if unit.innate_until.is_some_and(|exp| exp > self.gt()) {
            out.push(ActiveEffect {
                obj: None,
                key: ActiveEffectKey::Named("innate_sorcery"),
                source: Some(u),
                target: u,
                category: EffectCategory::ClassFeature,
                expires_at: unit.innate_until,
                dispellable: false,
            });
        }
        out
    }

    /// All currently dispellable magical spell effects on unit `u` (deduplicated per `EffObj`).
    pub fn dispellable_effects_on(&self, u: usize) -> Vec<ActiveEffect> {
        let mut seen_objs: Vec<u32> = Vec::new();
        let mut out = Vec::new();
        for eff in self.active_effects_on(u) {
            if !eff.dispellable {
                continue;
            }
            if let Some(oid) = eff.obj {
                if seen_objs.contains(&oid) {
                    continue;
                }
                seen_objs.push(oid);
            }
            out.push(eff);
        }
        out
    }

    /// End one dispellable magical spell effect on unit `u`.
    pub fn dispel_effect_on(&mut self, u: usize, eff: &ActiveEffect) -> bool {
        if !eff.dispellable {
            return false;
        }
        if let Some(oid) = eff.obj {
            let source = self.objs[oid as usize].source;
            if matches!(self.objs[oid as usize].kind, ObjKind::Invisibility) {
                self.invisibility_end_for_target(u, oid);
            } else if matches!(self.objs[oid as usize].kind, ObjKind::HypnoticPattern) {
                self.remove_effect(u, oid);
                self.clear_hypnotic_status_on(u, oid);
            } else if self.objs[oid as usize].targets.len() > 1 {
                self.remove_effect(u, oid);
            } else {
                self.dismiss_effect(source, oid);
                self.remove_effect(u, oid);
            }
            return true;
        }
        if let ActiveEffectKey::Named(name) = eff.key {
            if let Some(ds) = self.units[u].druid_state.as_deref_mut() {
                match name {
                    "barkskin" => {
                        ds.barkskin = false;
                        return true;
                    }
                    "longstrider" => {
                        ds.longstrider = false;
                        return true;
                    }
                    "protection_from_poison" => {
                        ds.protection_from_poison = false;
                        return true;
                    }
                    "shillelagh" => {
                        ds.shillelagh = false;
                        return true;
                    }
                    "hold_person" => {
                        ds.hold_person_src = None;
                        ds.hold_person_dc = 0;
                        ds.hold_person_heightened = false;
                        self.units[u].remove_status(St::Paralyzed);
                        self.units[u].remove_status(St::Incapacitated);
                        return true;
                    }
                    "sleep" => {
                        ds.sleep_stage = 0;
                        ds.sleep_src = None;
                        ds.sleep_dc = 0;
                        ds.sleep_heightened = false;
                        self.units[u].remove_status(St::Unconscious);
                        self.units[u].remove_status(St::Incapacitated);
                        return true;
                    }
                    _ => {}
                }
            }
        }
        false
    }

    /// SRD 5.2.1 p. 125 `Dispel Magic` primitive: ends every magical spell on `u`
    /// of level `<= cast_level` automatically, and invokes `ability_check(10 + spell_level)`
    /// for each higher-level spell. Returns all dispelled effects.
    pub fn dispel_magic_on(
        &mut self,
        u: usize,
        cast_level: u8,
        mut ability_check: impl FnMut(u8) -> bool,
    ) -> Vec<ActiveEffect> {
        let targets = self.dispellable_effects_on(u);
        let mut dispelled = Vec::new();
        for eff in targets {
            let level = match eff.category {
                EffectCategory::MagicalSpell { spell_level, .. } => spell_level,
                _ => continue,
            };
            let ok = if level <= cast_level {
                true
            } else {
                ability_check(10 + level)
            };
            if ok && self.dispel_effect_on(u, &eff) {
                dispelled.push(eff);
            }
        }
        dispelled
    }

    /// Phase 3b: Return the caster's currently active `CastOwner` handle, if any.
    pub fn concentration_owner(&self, caster: usize) -> Option<CastOwner> {
        let oid = self.units.get(caster)?.concentration?;
        let obj = self.objs.get(oid as usize)?;
        if obj.ended {
            return None;
        }
        Some(CastOwner {
            caster,
            obj: oid,
            spell: obj.spell,
            spell_level: obj.spell_level,
        })
    }

    /// Phase 3b: Canonical concentration teardown returning the dropped `CastOwner`.
    pub fn drop_concentration(&mut self, caster: usize) -> Option<CastOwner> {
        let owner = self.concentration_owner(caster);
        if let Some(oid) = self.units.get(caster).and_then(|u| u.concentration) {
            self.dismiss_effect(caster, oid);
        } else if self.rule_version >= 37 {
            self.r29_clear_concentration(caster);
        }
        owner
    }

    /// Phase 3b: Unified query over all currently active spell zones (`Entangle`,
    /// `FogCloud`, `SpikeGrowth`, `Silence`) regardless of backing representation.
    pub fn active_zones(&self) -> Vec<ZoneOwner> {
        let gt = self.gt();
        let mut out = Vec::new();
        for (idx, obj) in self.objs.iter().enumerate() {
            if obj.ended {
                continue;
            }
            match &obj.kind {
                ObjKind::Entangle { squares, expires_at, .. } if *expires_at > gt => {
                    out.push(ZoneOwner {
                        caster: obj.source,
                        obj: Some(idx as u32),
                        kind: ZoneKind::Entangle,
                        squares: squares.clone(),
                        expires_at: Some(*expires_at),
                    });
                }
                ObjKind::SpikeGrowth { squares, expires_at } if *expires_at > gt => {
                    out.push(ZoneOwner {
                        caster: obj.source,
                        obj: Some(idx as u32),
                        kind: ZoneKind::SpikeGrowth,
                        squares: squares.clone(),
                        expires_at: Some(*expires_at),
                    });
                }
                ObjKind::SilenceZone { squares, expires_at } if *expires_at > gt => {
                    out.push(ZoneOwner {
                        caster: obj.source,
                        obj: Some(idx as u32),
                        kind: ZoneKind::Silence,
                        squares: squares.clone(),
                        expires_at: Some(*expires_at),
                    });
                }
                _ => {}
            }
        }
        for fc in &self.fog_clouds {
            let mut squares = Vec::new();
            let r = fc.radius_sq;
            for dx in -r..=r {
                for dy in -r..=r {
                    let p = (fc.center.0 + dx, fc.center.1 + dy);
                    if self.grid.in_bounds(p.0, p.1) && (dx.abs().max(dy.abs()) <= r) {
                        squares.push(p);
                    }
                }
            }
            let oid = self.units.get(fc.caster).and_then(|u| u.concentration).filter(|&c| {
                self.objs.get(c as usize).is_some_and(|o| !o.ended && o.spell == SpellId::FogCloud)
            });
            out.push(ZoneOwner {
                caster: fc.caster,
                obj: oid,
                kind: ZoneKind::FogCloud,
                squares,
                expires_at: None,
            });
        }
        out
    }

    /// Phase 3b: All active zones owned by `caster`.
    pub fn active_zones_by(&self, caster: usize) -> Vec<ZoneOwner> {
        self.active_zones().into_iter().filter(|z| z.caster == caster).collect()
    }

    /// Phase 3b: Dispel / tear down a specific `ZoneOwner` cleanly.
    pub fn dispel_zone(&mut self, zone: &ZoneOwner) -> bool {
        if let Some(oid) = zone.obj {
            if self.objs.get(oid as usize).is_some_and(|o| !o.ended) {
                self.dismiss_effect(zone.caster, oid);
                return true;
            }
        }
        if zone.kind == ZoneKind::FogCloud {
            let before = self.fog_clouds.len();
            self.fog_clouds.retain(|z| z.caster != zone.caster);
            return self.fog_clouds.len() != before;
        }
        false
    }

    /// Phase 3b: Unified query over all live Spiritual Weapon forces.
    pub fn active_forces(&self) -> Vec<ForceOwner> {
        let gt = self.gt();
        let mut out = Vec::new();
        for (idx, obj) in self.objs.iter().enumerate() {
            if obj.ended {
                continue;
            }
            if let ObjKind::Force { level, pos, expires_at, .. } = obj.kind {
                if expires_at > gt {
                    out.push(ForceOwner {
                        caster: obj.source,
                        obj: idx as u32,
                        pos,
                        level,
                        expires_at,
                    });
                }
            }
        }
        out
    }

    /// Verify that cached `StatusList::mask` and `Unit::effect_mask` match the
    /// backing vectors on every unit (invariant check for tests).
    pub fn assert_effect_masks_synced(&self) {
        for (idx, u) in self.units.iter().enumerate() {
            let mut sm = 0u64;
            for &s in &u.statuses {
                sm |= s.bit();
            }
            assert_eq!(u.statuses.mask(), sm, "status_mask out of sync on unit {idx}");
            let mut em = 0u64;
            for (k, list) in &u.effects {
                if !list.is_empty() {
                    em |= k.bit();
                }
            }
            assert_eq!(u.effect_mask, em, "effect_mask out of sync on unit {idx}");
        }
    }
}

#[cfg(test)]
mod phase3a_tests {
    use super::*;
    use crate::content::{Dice, SpellId};
    use crate::engine::{Fight, St, CURRENT_RULE_VERSION};
    use crate::tape::Placement;
    use crate::trace::Trace;

    fn test_fight() -> Fight {
        let grid = std::sync::Arc::new(crate::map::Grid::from_rows(&["........"; 8]).unwrap());
        let ids: Vec<String> = vec!["ilyra".into(), "rowan_l5".into(), "goblin_warrior-1".into()];
        let placements = vec![
            Placement { id: "ilyra".into(), x: 2, y: 2 },
            Placement { id: "rowan_l5".into(), x: 3, y: 2 },
            Placement { id: "goblin_warrior-1".into(), x: 6, y: 2 },
        ];
        let mut f = Fight::on_map(crate::content::ContentPool::global(), grid, &ids, &placements, 50, Trace::free(42)).unwrap();
        f.set_rule_version(CURRENT_RULE_VERSION);
        f
    }

    #[test]
    fn status_list_and_unit_flags_o1_sync_and_order() {
        let mut f = test_fight();
        f.units[0].add_status(St::Prone);
        f.units[0].statuses.push(St::Frightened);
        assert_eq!(f.units[0].statuses.as_slice(), &[St::Prone, St::Frightened]);
        assert!(f.units[0].has(St::Prone));
        assert!(f.units[0].has(St::Frightened));
        assert!(!f.units[0].incapacitated());
        assert_eq!(f.units[0].flags().has_status(St::Prone), true);
        assert_eq!(f.units[0].flags().is_incapacitated(), false);

        f.units[0].add_status(St::Stunned);
        assert!(f.units[0].incapacitated());
        assert!(f.units[0].flags().is_incapacitated());
        f.units[0].remove_status(St::Stunned);
        assert!(!f.units[0].incapacitated());

        f.units[0].statuses.extend([St::Blinded, St::Poisoned]);
        assert!(f.units[0].has(St::Blinded) && f.units[0].has(St::Poisoned));
        f.units[0].statuses.clear();
        assert!(f.units[0].statuses.is_empty());
        assert_eq!(f.units[0].statuses.mask(), 0);
        f.assert_effect_masks_synced();
    }

    #[test]
    fn active_effect_table_and_dispel_magic_lifecycle() {
        let mut f = test_fight();
        // Apply non-magical status, non-magical class features (Rage + Bardic Inspiration),
        // and magical spells (Mage Armor L1, Aid upcast L4, Barkskin L2).
        f.units[0].add_status(St::Prone);
        f.units[0].raging = true;

        let bi_obj = f.new_obj(
            SpellId::Bless,
            ObjKind::BardicInspiration { target: 0, die: Dice::new(1, 8, 0) },
            1,
            vec![0],
            true,
        );
        f.register_effect(0, EffKey::BardicInspiration, bi_obj, Some(3600));

        let ma_obj = f.new_obj(SpellId::MageArmor, ObjKind::Spell, 0, vec![0], false);
        f.register_effect(0, EffKey::AcOverride, ma_obj, Some(28800));

        let aid_obj = f.new_obj(SpellId::Aid, ObjKind::Aid { target: 0, bonus: 15 }, 0, vec![0], true);
        f.set_obj_spell_level(aid_obj, 4);
        f.register_effect(0, EffKey::HitPointMaxOverride, aid_obj, Some(28800));

        f.units[0].druid_state = Some(Box::new(crate::druid::DruidUnitState {
            barkskin: true,
            longstrider: true,
            ..Default::default()
        }));

        f.assert_effect_masks_synced();
        assert!(f.units[0].flags().has_effect(EffKey::AcOverride));
        assert!(f.units[0].flags().has_effect(EffKey::HitPointMaxOverride));

        let dispellable = f.dispellable_effects_on(0);
        // Mage Armor (L1), Aid (L4), Barkskin (L2), Longstrider (L1) = 4 dispellable spells;
        // Prone, Rage, Bardic Inspiration are NOT dispellable.
        assert_eq!(dispellable.len(), 4);

        // Level-3 Dispel Magic failing DC 14 check: dispels L1/L2 (Mage Armor, Barkskin, Longstrider)
        // while keeping Aid (L4), Rage, Bardic Inspiration, and Prone.
        let mut checked_dcs = Vec::new();
        let removed = f.dispel_magic_on(0, 3, |dc| {
            checked_dcs.push(dc);
            false
        });
        assert_eq!(removed.len(), 3);
        assert_eq!(checked_dcs, vec![14]);
        assert!(!f.has_effect(0, EffKey::AcOverride));
        assert!(f.has_effect(0, EffKey::HitPointMaxOverride));
        assert!(f.has_effect(0, EffKey::BardicInspiration));
        assert!(f.units[0].raging);
        assert!(f.units[0].has(St::Prone));
        assert!(!f.units[0].druid_state.as_deref().unwrap().barkskin);
        assert!(!f.units[0].druid_state.as_deref().unwrap().longstrider);
        f.assert_effect_masks_synced();

        // Passing DC 14 check dispels Aid (L4) too.
        let removed2 = f.dispel_magic_on(0, 3, |dc| dc == 14);
        assert_eq!(removed2.len(), 1);
        assert!(!f.has_effect(0, EffKey::HitPointMaxOverride));
        assert!(f.dispellable_effects_on(0).is_empty());
        f.assert_effect_masks_synced();
    }
}

#[cfg(test)]
mod phase3b_tests {
    use super::*;
    use crate::content::SpellId;
    use crate::engine::{Fight, St, CURRENT_RULE_VERSION};
    use crate::tape::Placement;
    use crate::trace::Trace;

    fn fight_two_casters() -> Fight {
        let grid = std::sync::Arc::new(crate::map::Grid::from_rows(&["........"; 8]).unwrap());
        let ids: Vec<String> = vec![
            "ilyra".into(),
            "rowan_l5".into(),
            "goblin_warrior-1".into(),
            "goblin_warrior-2".into(),
        ];
        let placements = vec![
            Placement { id: "ilyra".into(), x: 1, y: 1 },
            Placement { id: "rowan_l5".into(), x: 2, y: 1 },
            Placement { id: "goblin_warrior-1".into(), x: 5, y: 5 },
            Placement { id: "goblin_warrior-2".into(), x: 6, y: 5 },
        ];
        let mut f = Fight::on_map(crate::content::ContentPool::global(), grid, &ids, &placements, 50, Trace::free(77)).unwrap();
        f.set_rule_version(CURRENT_RULE_VERSION);
        f.round = 1;
        f
    }

    #[test]
    fn same_source_replacement_and_overlapping_casters_zones() {
        let mut f = fight_two_casters();
        let sqs = vec![(5, 5), (6, 5)];

        // Caster 0 casts Entangle; Caster 1 casts Spike Growth on the same squares.
        let ent = f.new_obj(
            SpellId::Entangle,
            ObjKind::Entangle { squares: sqs.clone(), dc: 14, restraints: Vec::new(), expires_at: f.gt() + 60 },
            0,
            Vec::new(),
            true,
        );
        f.concentration_on(0, ent);

        let sg = f.new_obj(
            SpellId::SpikeGrowth,
            ObjKind::SpikeGrowth { squares: sqs.clone(), expires_at: f.gt() + 600 },
            1,
            Vec::new(),
            true,
        );
        f.concentration_on(1, sg);
        assert_eq!(f.active_zones().len(), 2);
        assert_eq!(f.concentration_owner(0).unwrap().spell, SpellId::Entangle);
        assert_eq!(f.concentration_owner(1).unwrap().spell, SpellId::SpikeGrowth);

        // Same-source replacement: Caster 0 switches concentration to Silence.
        let sil = f.new_obj(
            SpellId::Silence,
            ObjKind::SilenceZone { squares: sqs.clone(), expires_at: f.gt() + 600 },
            0,
            Vec::new(),
            true,
        );
        f.concentration_on(0, sil);
        assert_eq!(f.concentration_owner(0).unwrap().spell, SpellId::Silence);
        assert!(f.objs[ent as usize].ended, "old Entangle must end on same-source replacement");
        // Overlapping caster 1's Spike Growth survives untouched.
        assert_eq!(f.active_zones_by(0).len(), 1);
        assert_eq!(f.active_zones_by(0)[0].kind, ZoneKind::Silence);
        assert_eq!(f.active_zones_by(1).len(), 1);
        assert_eq!(f.active_zones_by(1)[0].kind, ZoneKind::SpikeGrowth);

        // Dropping Caster 0's concentration ends Silence while leaving Caster 1's Spike Growth.
        let dropped = f.drop_concentration(0).unwrap();
        assert_eq!(dropped.spell, SpellId::Silence);
        assert!(f.concentration_owner(0).is_none());
        assert!(f.active_zones_by(0).is_empty());
        assert_eq!(f.active_zones_by(1).len(), 1);
        f.assert_effect_masks_synced();
    }

    #[test]
    fn zone_survival_after_last_restraint_and_skipped_turn_expiry() {
        let mut f = fight_two_casters();
        let exp = f.gt() + 60;
        let ent = f.new_obj(
            SpellId::Entangle,
            ObjKind::Entangle { squares: vec![(5, 5)], dc: 14, restraints: Vec::new(), expires_at: exp },
            0,
            Vec::new(),
            true,
        );
        f.concentration_on(0, ent);
        let rest = f.new_obj(
            SpellId::Entangle,
            ObjKind::EntangleRestraint { target: 2, dc: 14, zone: ent },
            0,
            vec![2],
            true,
        );
        if let ObjKind::Entangle { restraints, .. } = &mut f.objs[ent as usize].kind {
            restraints.push(rest);
        }
        f.register_effect(2, EffKey::RestrainedOverride, rest, Some(60));
        f.register_effect(2, EffKey::EscapableRestraint, rest, Some(60));

        // Dismiss last restraint: difficult-terrain zone and caster concentration MUST survive.
        f.dismiss_entangle_restraint(rest);
        assert!(!f.has_effect(2, EffKey::RestrainedOverride));
        assert_eq!(f.concentration_owner(0).unwrap().obj, ent);
        assert_eq!(f.active_zones_by(0).len(), 1);

        // Spiritual Weapon force active at round 1, expires across skipped turns at round 12.
        let sw = f.new_obj(
            SpellId::SpiritualWeapon,
            ObjKind::Force { level: 2, pos: (4, 4), modifier: 4, cast_turn: (1, 0), last_attack_turn: None, expires_at: exp },
            1,
            Vec::new(),
            true,
        );
        assert_eq!(f.active_forces().len(), 1);
        assert_eq!(f.active_forces()[0].obj, sw);

        // Skip directly to round 12 (gt = 72 > exp = 66): zone and force report expired cleanly.
        f.round = 12;
        assert!(f.active_zones_by(0).is_empty());
        assert!(f.active_forces().is_empty());
        f.assert_effect_masks_synced();
    }

    #[test]
    fn concentration_drops_on_last_invisibility_target() {
        let mut f = fight_two_casters();
        let inv = f.new_obj(SpellId::Invisibility, ObjKind::Invisibility, 0, vec![0, 1], true);
        f.concentration_on(0, inv);
        for &t in &[0usize, 1usize] {
            f.units[t].add_status(St::Invisible);
            f.register_effect(t, EffKey::Invisible, inv, Some(3600));
            f.add_casted(0, t, inv, Some(3600));
        }

        // Target 1 breaks invisibility: concentration stays alive for Target 0.
        f.invisibility_end_for_target(1, inv);
        assert!(!f.units[1].has(St::Invisible));
        assert!(f.units[0].has(St::Invisible));
        assert_eq!(f.concentration_owner(0).unwrap().obj, inv);

        // Last target (0) breaks invisibility: caster concentration drops cleanly.
        f.invisibility_end_for_target(0, inv);
        assert!(!f.units[0].has(St::Invisible));
        assert!(f.concentration_owner(0).is_none());
        f.assert_effect_masks_synced();
    }

    #[test]
    fn heightened_target_repeat_save_identity_isolated_per_target() {
        let mut f = fight_two_casters();
        // Caster 0 holds target 2 (heightened) and target 3 (not heightened) via Hold Person.
        let hp_obj = f.new_obj(SpellId::HoldPerson, ObjKind::Spell, 0, vec![2, 3], true);
        f.concentration_on(0, hp_obj);
        f.units[2].add_status(St::Paralyzed);
        f.units[2].add_status(St::Incapacitated);
        f.units[2].druid_state = Some(Box::new(crate::druid::DruidUnitState {
            hold_person_dc: 20,
            hold_person_src: Some(0),
            hold_person_heightened: true,
            ..Default::default()
        }));
        f.units[3].add_status(St::Paralyzed);
        f.units[3].add_status(St::Incapacitated);
        f.units[3].druid_state = Some(Box::new(crate::druid::DruidUnitState {
            hold_person_dc: 20,
            hold_person_src: Some(0),
            hold_person_heightened: false,
            ..Default::default()
        }));

        // Dropping unrelated Caster 1's concentration leaves Caster 0's Hold Person & heightened flag intact.
        f.drop_concentration(1);
        assert!(f.units[2].druid_state.as_deref().unwrap().hold_person_heightened);
        assert!(!f.units[3].druid_state.as_deref().unwrap().hold_person_heightened);
        assert!(f.units[2].has(St::Paralyzed) && f.units[3].has(St::Paralyzed));

        // Dropping Caster 0's concentration frees both targets cleanly.
        let dropped = f.drop_concentration(0).unwrap();
        assert_eq!(dropped.spell, SpellId::HoldPerson);
        assert!(!f.units[2].has(St::Paralyzed) && !f.units[3].has(St::Paralyzed));
        assert!(f.units[2].druid_state.as_deref().unwrap().hold_person_src.is_none());
        f.assert_effect_masks_synced();
    }
}

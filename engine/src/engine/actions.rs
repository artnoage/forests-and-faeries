use crate::content::{Ability, AdvCond, AttackDef, Dmg, SpellId, TargetCond};
use crate::dice::plus_string_modifier;
use crate::effects::{EffKey, HookEv};
use crate::map::Pos;
use crate::spells::Cast;
use crate::tape::{StateDigest, UnitDigest};
use crate::web_events::SaveOutcome;

use super::state::{CharmEntry, Fight, HitState, St};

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
    /// Rule 28 Light weapon extra attack (Bonus Action or Nick free once/turn), with optional Cunning Strike.
    TwoWeaponAttack { atk: usize, target: usize, nick: bool, strike: Option<crate::rogue::CunningStrike> },
    /// Blind Light-weapon extra attack (Bonus Action or Nick) targeting an unseen square.
    BlindTwoWeaponAttack { atk: usize, square: Pos, nick: bool },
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
    SacredBlindAttack {
        atk: usize,
        square: Pos,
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
    BlindMartialArtsUnarmed { square: Pos },
    FlurryOfBlows { target: usize },
    BlindFlurryOfBlows { square: Pos },
    /// Grapple or Shove with the Bonus Unarmed Strike, or with the first strike
    /// of a Flurry of Blows (players only).
    MonkUnarmedOption { target: usize, option: crate::reactions::UnarmedOption, flurry: bool },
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
            Act::TwoWeaponAttack { .. } | Act::BlindTwoWeaponAttack { .. } => "two_weapon_attack",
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
            Act::SacredWeaponAttack { .. } | Act::SacredBlindAttack { .. } => "sacred_weapon_attack",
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
            Act::MartialArtsUnarmed { .. } | Act::BlindMartialArtsUnarmed { .. } => "martial_arts_unarmed",
            Act::FlurryOfBlows { .. } | Act::BlindFlurryOfBlows { .. } => "flurry_of_blows",
            Act::MonkUnarmedOption { .. } => "monk_unarmed_option",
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


impl Fight {
    // ------------------------------------------------------------------
    // Digest and descriptors
    // ------------------------------------------------------------------

    /// The recorder's `digest(arena)`.
    pub fn digest(&self) -> StateDigest {
        let units = self
            .units
            .iter()
            .enumerate()
            .filter(|(i, _)| self.rule_version < 37 || !self.steed_dismissed(*i))
            .map(|(i, u)| {
                let mut st: Vec<String> = u.statuses.iter().map(|s| s.name().to_string()).collect();
                if self.rule_version >= 37 && self.has_effect(i, EffKey::Commanded) {
                    st.push("commanded".to_string());
                }
                if self.rule_version >= 37
                    && u.druid_state.as_deref().is_some_and(|ds| ds.sleep_stage > 0)
                {
                    st.push("sleep".to_string());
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
                        if self.rule_version >= 37 && u.aversion_to_fire_turns > 0 {
                            fx.push("ability_check_advantage_modifier:1".to_string());
                            fx.push("attack_advantage_modifier:1".to_string());
                            fx.sort();
                        }
                        if self.rule_version >= 37 {
                            let mut changed = false;
                            if let Some(ds) = u.druid_state.as_deref() {
                                if ds.shillelagh { fx.push("shillelagh:1".to_string()); changed = true; }
                                if ds.produce_flame {
                                    fx.push("produce_flame:1".to_string());
                                    fx.push("light_override:1".to_string());
                                    changed = true;
                                }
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
                                if ds.hold_person_src.is_some() {
                                    fx.push("hold_person:1".to_string());
                                    changed = true;
                                }
                            }
                            if self.r34_can_dismiss_sacred_weapon(i) {
                                fx.push("attack_roll_bonus:1".to_string());
                                fx.push("light_override:1".to_string());
                                changed = true;
                            }
                            if self.fog_clouds.iter().any(|z| z.caster == i) {
                                fx.push("fog_cloud:1".to_string());
                                changed = true;
                            }
                            if changed {
                                fx.sort();
                            }
                        }
                        if self.rule_version >= 37 {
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
                        if self.rule_version >= 37 {
                            vec![u.slots[1], u.slots[2], u.slots[3]]
                        } else {
                            vec![u.slots[1], u.slots[2]]
                        }
                    }),
                    conc: u.concentration.map(|c| self.objs[c as usize].conc_name().to_string()),
                    cd: caster.filter(|_| u.t.channel_divinity).map(|_| u.cd),
                    ws: if self.rule_version >= 37 && u.t.druid_level >= 2 {
                        let left = u.druid_state.as_deref().map_or(u.t.wild_shape_uses, |s| s.wild_shape_uses_left);
                        let form = u.druid_state.as_deref().and_then(|s| s.wild_shape.as_ref()).map_or(String::new(), |o| o.form.clone());
                        Some((left, form))
                    } else { None },
                    pools: {
                        let mut m = std::collections::BTreeMap::new();
                        if let Some(c) = caster {
                            for (s, name) in c.free_casts.iter().zip(c.free_cast_pools.iter()) {
                                if self.rule_version >= 37 || u.pools_init
                                    || (self.rule_version >= 37 && matches!(*name, "paladins_smite" | "faithful_steed"))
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
                            if self.rule_version >= 37 || u.pools_init {
                                for &(name, val) in &c.inert_pools {
                                    m.insert(name.to_string(), val);
                                }
                            }
                        }
                        if self.rule_version >= 37 && u.t.adrenaline_rush_uses > 0 {
                            m.insert("adrenaline_rush".to_string(), u.adrenaline_rush_left);
                        }
                        if self.rule_version >= 37 && u.t.lay_on_hands_max > 0 {
                            m.insert("lay_on_hands".to_string(), i32::from(u.lay_on_hands_remaining));
                        }
                        if self.rule_version >= 37 && u.t.focus_max > 0 {
                            m.insert("monks_focus".to_string(), i32::from(self.r35_focus_remaining(i)));
                        }
                        if self.rule_version >= 37 && u.t.warlock_level >= 2 {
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
                if self.rule_version >= 17 && c.free { s.push_str(":free"); }
                if let Some(word) = c.cmd {
                    s.push_str(&format!(":cmd={}", word.key()));
                }
                if self.rule_version >= 37 && c.spell == SpellId::Hex {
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
            Act::TwoWeaponAttack { atk, target, strike, .. } => match strike {
                Some(s) => format!(
                    "two_weapon_cunning_strike:{}:{}>{}",
                    s.key(),
                    self.units[src].t.attacks[*atk].name,
                    self.units[*target].id
                ),
                None => format!("two_weapon_attack:>{}", self.units[*target].id),
            },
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
            Act::BlindMartialArtsUnarmed { square: (x, y) } => format!("martial_arts_unarmed:@{x},{y}"),
            Act::FlurryOfBlows { target } => format!("flurry_of_blows:>{}", self.units[*target].id),
            Act::BlindFlurryOfBlows { square: (x, y) } => format!("flurry_of_blows:@{x},{y}"),
            Act::MonkUnarmedOption { target, option, flurry } => format!("{}:{}:>{}",
                if *flurry { "flurry_of_blows" } else { "martial_arts_unarmed" }, option.key(), self.units[*target].id),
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
            // a thrown row of the imbued weapon (a held javelin) is told apart from its melee row
            Act::SacredWeaponAttack { atk, target, choice } => {
                let def = &self.units[src].t.attacks[*atk];
                let thrown = if def.thrown { ":thrown" } else { "" };
                format!("sacred_weapon_attack:{}{thrown}:{}:{}:>{}", def.name, choice.weapon.copy, choice.key(), self.units[*target].id)
            }
            Act::SacredBlindAttack { atk, square: (x, y), choice } => {
                let def = &self.units[src].t.attacks[*atk];
                let thrown = if def.thrown { ":thrown" } else { "" };
                format!("sacred_weapon_attack:{}{thrown}:{}:{}:@{x},{y}", def.name, choice.weapon.copy, choice.key())
            }
            Act::BlindTwoWeaponAttack { atk, square: (x, y), nick } => {
                let name = self.units[src].t.attacks[*atk].name;
                let suffix = if *nick { ":nick" } else { "" };
                format!("two_weapon_attack:{name}{suffix}:@{x},{y}")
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
    /// Rule 39: also a creature the 2024 Sleep holds, on either side: "someone within
    /// 5 feet of it" may shake it awake (SRD 5.2.1 p. 163; natural20
    /// `ShakeAwakeAction._eligible_targets`, one action per target).
    pub fn shake_awake_candidates(&self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 {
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
            let asleep = self.rule_version >= 39 && self.druid_state(t).map_or(false, |s| s.sleep_stage > 0);
            if (self.has_effect(t, EffKey::HypnoticPattern) || asleep) && self.feet(u, t) <= 5 {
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
        if self.rule_version >= 37 && (!self.units[u].conscious() || self.units[u].has(St::Blinded)) {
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
    pub(super) fn roll_recharges(&mut self, u: usize) {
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
        if self.rule_version >= 37 && self.pfeg_wards(tgt, charmer) {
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
    pub(super) fn expire_charms_on_turn_start(&mut self, src: usize) {
        for tgt in 0..self.units.len() {
            if self.units[tgt].charmed_by.iter().any(|c| c.source == src && c.expires_on_source_turn_start) {
                self.end_charm(tgt, src);
            }
        }
    }

    /// `monster_traits.on_harmed_while_charmed`.
    pub(super) fn on_harmed_while_charmed(&mut self, tgt: usize, attacker: usize) {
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
        self.emit_web(crate::web_events::WebEv::LuringSongRepeatSave {
            tgt,
            harpy,
            dc,
            passed,
            roll_fmt,
        });
        if passed {
            self.end_lure(tgt);
            let until = self.gt() + 24 * 3600;
            match self.units[tgt].luring_song_immune.iter_mut().find(|e| e.0 == harpy) {
                Some(e) => e.1 = until,
                None => self.units[tgt].luring_song_immune.push((harpy, until)),
            }
        }
    }

    /// `luring_song.on_damaged`: repeat WIS save on damage from any source other than the harpy.
    pub(super) fn on_damaged_lured(&mut self, tgt: usize, attacker: Option<usize>) {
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
    pub(crate) fn trigger_death_burst(&mut self, src: usize) {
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
    pub(super) fn roll_skill_check_fmt(&mut self, u: usize, skill: &str, modifier: i32, tag: &str) -> (i32, String) {
        let gt = self.gt();
        let unit = &self.units[u];
        let mut adv = false;
        let mut dis = false;
        if unit.poisoned() || (self.rule_version >= 37 && unit.aversion_to_fire_turns > 0) {
            dis = true;
        }
        let ability = match skill {
            "athletics" => Ability::Str,
            "acrobatics" => Ability::Dex,
            _ => Ability::Wis,
        };
        if self.r36_hex_disadvantage_on_check(u, ability) {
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
        if self.rule_version >= 37 && self.consume_help_check(u, skill) {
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
    pub(super) fn do_first_aid(&mut self, src: usize, tgt: usize) {
        if self.rule_version >= 37 && self.units[src].healers_kit_uses > 0 {
            self.units[src].healers_kit_uses -= 1;
            let success = !self.units[tgt].dead()
                && self.units[tgt].unconscious()
                && !self.units[tgt].has(St::Stable)
                && (self.rule_version < 37 || self.units[tgt].hp <= 0);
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
            && (self.rule_version < 37 || self.units[tgt].hp <= 0);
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
    pub(super) fn do_escape_grapple(&mut self, src: usize, grappler: usize) {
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

    /// `BreakFreeAction`: STR Athletics vs the escape DC, for itself or (Ensnaring Strike) an ally in reach.
    pub(super) fn do_break_free(&mut self, src: usize, tgt: usize) {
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
                tgt,
                src_pos,
                roll_fmt,
                dc,
                success,
            });
        }
    }

    /// `NpcAreaAction` (Steam Mephit Steam Breath).
    pub(super) fn do_npc_area_ability(&mut self, src: usize, idx: usize, target: Option<Pos>) {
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
                    let old_speed = self.speed_of(t);
                    let obj = self.new_obj(
                        SpellId::RayOfFrost,
                        crate::effects::ObjKind::SpeedPenalty { target: t, penalty: pen, armed: false },
                        src,
                        vec![t],
                        true,
                    );
                    self.register_effect(t, EffKey::SpeedOverride, obj, None);
                    self.adjust_movement_for_speed_change(t, old_speed);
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
    pub(super) fn do_npc_teleport(&mut self, src: usize, idx: usize, dest: Pos) {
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
                if self.rule_version >= 37 && !self.emanation_reaches(src, o) {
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
    pub(super) fn do_luring_song(&mut self, src: usize) {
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
    pub(super) fn do_npc_vanish(&mut self, src: usize) {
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

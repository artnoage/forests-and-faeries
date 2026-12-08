//! Lightweight combat-event enum captured only when `Fight::web_events` is `Some`
//! (used by `present::WebArena`; `None` in headless RL `BatchEnv`), plus exact
//! `DieRoll.describe()` / `Arena._roll()` formatting helpers.

use crate::content::{Ability, Dmg, SpellId};
use crate::map::Pos;
use crate::tape::DrawVal;
use crate::trace::RollMode;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SaveOutcome {
    Made,
    Failed,
    AutomaticFailure,
}

impl SaveOutcome {
    pub fn from_check(passed: bool, rolled: bool) -> Self {
        if passed { Self::Made } else if rolled { Self::Failed } else { Self::AutomaticFailure }
    }
}

#[derive(Clone, Debug)]
pub enum DeathSave {
    Roll { passed: bool, description: String, stabilized: bool, regained_hp: bool },
    Damage { failures: i32 },
}

#[derive(Clone, Debug)]
pub enum WebEv {
    Redirected { boss: usize, ally: usize },
    Initiative {
        u: usize,
        roll_total: i32,
    },
    TurnBegins {
        u: usize,
        round: i32,
    },
    TurnSkipped {
        u: usize,
        round: i32,
    },
    StenchSave {
        source: usize,
        victim: usize,
        victim_pos: Pos,
        total: i32,
        dc: i32,
        passed: bool,
    },
    EmpoweredReroll { caster: usize, sides: i32, old: i32, new: i32 },
    SavageRoll { source: usize, sides: i32, kept: Vec<i32>, discarded: Vec<i32> },
    LifeDrainMaximum { target: usize, before: i32, after: i32 },
    HiddenFound { target: usize },
    HideResult { actor: usize, total: i32, seen: bool },
    SapApplied { source: usize, target: usize },
    DeathSave {
        u: usize,
        outcome: DeathSave,
        round: i32,
    },
    /// Weapon, NPC, spell, or feature attack / save outcome (`attacked` or `miss`).
    AttackOutcome {
        src: usize,
        tgt: Option<usize>,
        src_pos: Pos,
        tgt_pos: Pos,
        attack_name: &'static str,
        spell_style: Option<&'static str>,
        ranged_weapon: bool,
        hit: bool,
        crit: bool,
        reaction: bool,
        save: Option<SaveOutcome>,
        save_info: Option<String>,
        dt: Option<Dmg>,
        raw_damage: i32,
        applied_damage: i32,
        resisted: bool,
        immune: bool,
        vulnerable: bool,
        rage_bonus: i32,
        atk_roll_fmt: Option<String>,
        dmg_roll_fmt: Option<String>,
    },
    /// Emitted when a blind attack (`Act::BlindAttack`) hits an unseen occupant,
    /// matching `AttackAction._resolve_blind_attack` setting `self.target = occupant`.
    BlindHitTarget {
        target: usize,
    },
    /// Emitted when a blind attack (`Act::BlindAttack`) misses — either an empty
    /// square or an unseen occupant whose AC was not beaten. Identical in both
    /// cases so the attacker never learns whether a hidden creature was there.
    BlindMiss {
        src: usize,
        src_pos: Pos,
        square: Pos,
        attack_name: &'static str,
        ranged_weapon: bool,
        atk_roll_fmt: Option<String>,
    },
    RiderDamage {
        advantage_roll: Option<String>,
        plain_roll: Option<String>,
        tgt: usize,
        applied_damage: i32,
        dt: Dmg,
        resisted: bool,
        immune: bool,
        vulnerable: bool,
    },
    IncorporealDamage { target: usize, roll: i32, applied: i32, round: i32 },
    ShieldCast {
        u: usize,
        pos: Pos,
        slot_level: i32,
        attacker: usize,
        attack_name: &'static str,
        total: i32,
        ac: i32,
    },
    SanctuarySave {
        attacker: usize,
        warded: usize,
        total: i32,
        dc: i32,
    },
    DragonsBreathBuff {
        caster: usize,
        target: usize,
        src_pos: Pos,
        tgt_pos: Pos,
    },
    RageEnded { target: usize },
    MassiveDamage { target: usize, excess: i32, maximum: i32 },
    ConcentrationEnded { target: usize, spell: SpellId, label: Option<&'static str> },
    ConcentrationReplaced { caster: usize, prior: SpellId, label: Option<&'static str> },
    ConcentrationLost { caster: usize, spell: SpellId, reason: &'static str },
    HealingBlocked { target: usize },
    ThunderwavePush { target: usize, from: Pos, to: Pos },
    ConcentrationSave { target: usize, spell: SpellId, label: Option<&'static str>, roll: String, dc: i32, passed: bool },
    OrbLeap { from: usize, to: usize },
    RayAtCorpse { src: usize, target: usize },
    /// Rule 32 / v35: Scorching Ray retargeted from a dead target to nearest living visible enemy (Joseph 8296f66a wizard_spells.py:389-472).
    SpellRayRetarget {
        src: usize,
        from: usize,
        to: usize,
    },
    Graze {
        src: usize,
        tgt: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        dmg: i32,
        dt: Dmg,
        unseen: bool,
    },
    SecondWind {
        u: usize,
        pos: Pos,
        roll_fmt: String,
        healed: i32,
    },
    WildShape {
        u: usize,
        pos: Pos,
        form: String,
        temp_hp: i32,
    },
    WildShapeRevert {
        u: usize,
        pos: Pos,
        involuntary: bool,
    },
    RelentlessEndurance {
        u: usize,
        pos: Pos,
    },
    UncannyDodge {
        tgt: usize,
        src: usize,
        before: i32,
        after: i32,
    },
    HomunculusBiteSave {
        src: usize,
        tgt: usize,
        dc: i32,
        total: i32,
        passed: bool,
        fail_by_5: bool,
        unconscious_applied: bool,
    },
    CunningStrikeResult {
        src: usize,
        tgt: usize,
        strike: &'static str,
        dc: i32,
        save_total: Option<i32>,
        passed: bool,
        immune: bool,
        withdraw_ft: i32,
    },
    /// Rule 33: Grapple / Shove (Prone / Push 5 ft) result.
    UnarmedOptionResult {
        src: usize,
        tgt: usize,
        opt_key: &'static str,
        dc: i32,
        save_ability: Option<&'static str>,
        save_total: Option<i32>,
        success: bool,
        immune: bool,
        pushed_to: Option<Pos>,
        reaction: bool,
    },
    /// Rule 33: Help action (Attack distract, Ability Check, or Wake).
    HelpAction {
        src: usize,
        target: usize,
        mode: &'static str,
        skill: Option<&'static str>,
        woke: bool,
    },
    /// Rule 33: Ready action declared.
    ReadyDeclared {
        actor: usize,
        trigger_label: String,
        prepared_key: String,
    },
    /// Rule 33: Readied action triggered and released.
    ReadyFired {
        actor: usize,
        trigger_unit: usize,
        prepared_key: String,
    },
    /// Rule 33 / Web v36: Temp HP absorption annotation emitted right after a damage hit.
    TempHpAbsorbed {
        target: usize,
        absorbed: i32,
    },
    SleepImmune {
        src: usize,
        tgt: usize,
        reason: &'static str,
    },
    RepeatConditionSave {
        tgt: usize,
        spell: &'static str,
        ability: Ability,
        dc: i32,
        total: i32,
        passed: bool,
        ended: bool,
        next_effect: Option<&'static str>,
    },
    FirstAid {
        src: usize,
        tgt: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        roll_fmt: String,
        dc: i32,
        success: bool,
    },
    EscapeGrapple {
        src: usize,
        grappler: usize,
        src_pos: Pos,
        grappler_pos: Pos,
        skill: &'static str,
        roll_fmt: String,
        dc_text: String,
        success: bool,
    },
    BreakFree {
        src: usize,
        tgt: usize,
        src_pos: Pos,
        roll_fmt: String,
        dc: i32,
        success: bool,
    },
    SpellHeal {
        caster: usize,
        target: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        style_key: &'static str,
        healed: i32,
        roll: Option<String>,
    },
    TurnUndeadNoTargets {
        cleric: usize,
    },
    TurnUndeadSave {
        cleric: usize,
        target: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        passed: bool,
        destroyed: bool,
        immune_frightened: bool,
        roll_fmt: String,
        dc: i32,
    },
    Turned {
        target: usize,
        immune_frightened: bool,
    },
    TurnEnded {
        u: usize,
        reason: &'static str,
    },
    UndeadFortitude {
        u: usize,
        pos: Pos,
        success: bool,
        roll: String,
        dc: i32,
    },
    StrengthDrain {
        attacker: usize,
        target: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        drain: i32,
        strength_before: i32,
        died: bool,
    },
    Died {
        u: usize,
        pos: Pos,
        monster: bool,
        reason: Option<&'static str>,
    },
    Unconscious {
        u: usize,
    },
    MoveExecuted {
        u: usize,
        path: Vec<Pos>,
    },
    BardicInspirationGranted {
        src: usize,
        tgt: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        die: &'static str,
    },
    BardicInspirationSpent {
        target: usize,
        pos: Pos,
        roll: i32,
        die_sides: i32,
        old_total: i32,
        new_total: i32,
        threshold: i32,
        succeeded: bool,
        roll_kind: &'static str,
    },
    CuttingWordsAttack {
        bard: usize,
        attacker: usize,
        target: usize,
        bard_pos: Pos,
        attacker_pos: Pos,
        roll: i32,
        old_total: i32,
        new_total: i32,
        ac: i32,
        turned_miss: bool,
    },
    CuttingWordsDamage {
        bard: usize,
        attacker: usize,
        target: usize,
        bard_pos: Pos,
        target_pos: Pos,
        roll: i32,
        old_damage: i32,
        new_damage: i32,
        shared_roll: bool,
    },
    CuttingWordsCheck {
        bard: usize,
        roller: usize,
        bard_pos: Pos,
        roller_pos: Pos,
        roll: i32,
        old_total: i32,
        new_total: i32,
        threshold: i32,
        turned_fail: bool,
        check_kind: &'static str,
    },
    FaerieFireTarget {
        caster: usize,
        target: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        dc: i32,
        roll_fmt: String,
        outlined: bool,
    },
    SeeInvisibilityCast {
        caster: usize,
        pos: Pos,
    },
    NpcAreaAbilityUse {
        src: usize,
        label: &'static str,
    },
    NpcAreaAbilityTarget {
        src: usize,
        tgt: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        label: &'static str,
        save: SaveOutcome,
        save_info: Option<String>,
        dt: Option<Dmg>,
        dmg_roll_fmt: Option<String>,
        applied_damage: i32,
        resisted: bool,
        immune: bool,
        vulnerable: bool,
        speed_penalty: Option<i32>,
    },
    DeathBurstUse {
        src: usize,
    },
    DeathBurstTarget {
        src: usize,
        tgt: usize,
        src_pos: Pos,
        tgt_pos: Pos,
        save: SaveOutcome,
        save_info: Option<String>,
        dt: Option<Dmg>,
        dmg_roll_fmt: Option<String>,
        applied_damage: i32,
        resisted: bool,
        immune: bool,
        vulnerable: bool,
    },
    NpcTeleport {
        src: usize,
        label: &'static str,
        from: Pos,
        to: Pos,
    },
    LuringSong {
        src: usize,
        dc: i32,
        outcomes: Vec<(usize, SaveOutcome, Option<String>, bool)>,
    },
    LuringSongRepeatSave {
        tgt: usize,
        harpy: usize,
        dc: i32,
        passed: bool,
        roll_fmt: String,
    },
    VileAppearanceSave {
        source: usize,
        victim: usize,
        dc: i32,
        passed: bool,
        roll_fmt: String,
    },
    ConsumeLifeHeal {
        src: usize,
        roll_fmt: String,
        healed: i32,
    },
    OnHitSave {
        src: usize,
        tgt: usize,
        attack_name: &'static str,
        ability: Ability,
        dc: i32,
        passed: bool,
        roll_fmt: String,
        condition: &'static str,
    },
    StatusEffectApplied {
        src: usize,
        tgt: usize,
        message: String,
    },
    SpellConditionSave {
        src: usize,
        tgt: usize,
        spell: &'static str,
        save: SaveOutcome,
        save_info: Option<String>,
        immune: bool,
        afflicted: bool,
        effect: &'static str,
    },
    CharmEnded {
        target: usize,
        source: usize,
    },
    SanctuaryEnded {
        target: usize,
    },
    Stabilized {
        src: usize,
        tgt: usize,
    },
    ActionLimitReached,
    SpellRiderNote {
        src: usize,
        tgt: usize,
        message: String,
    },
    PfegWarded {
        tgt: usize,
        src: usize,
        condition: &'static str,
    },
    AidApplied {
        tgt: usize,
        bonus: i32,
        hp_after: i32,
        max_hp: i32,
        revived: bool,
    },
    RechargeRoll {
        src: usize,
        ability: String,
        roll: i32,
        min_roll: i32,
        recharged: bool,
    },
    BerserkCheck {
        u: usize,
        roll: i32,
        triggered: bool,
    },
    SearingSmiteTick {
        src: usize,
        tgt: usize,
        applied: i32,
        raw: i32,
        roll_fmt: String,
        resisted: bool,
        immune: bool,
        vulnerable: bool,
    },
    SearUndeadDamage {
        cleric: usize,
        target: usize,
        applied: i32,
        raw: i32,
        roll_fmt: String,
        resisted: bool,
        immune: bool,
        vulnerable: bool,
    },
}

/// Format save roll and DC for combat log lines (`"WIS save d20(8) + 1 = 9 vs DC 13"`).
/// Automatic failures (`"0 = 1"`) never print a fake roll.
pub fn fmt_save_info(ab: Ability, roll_fmt: Option<&str>, dc: i32) -> String {
    match roll_fmt.filter(|s| !s.is_empty()) {
        Some("0 = 1") => format!("{} save: auto-fail vs DC {dc}", ab.label()),
        Some(r) => format!("{} save {r} vs DC {dc}", ab.label()),
        None => format!("{} save vs DC {dc}", ab.label()),
    }
}

/// Exact `attack_name` emitted by natural20 for PC/NPC weapons.
pub fn pc_or_npc_attack_name(pc: bool, raw_name: &'static str) -> &'static str {
    if !pc {
        return raw_name;
    }
    match raw_name {
        "greatsword" => "Greatsword",
        "halberd" => "Halberd",
        "longsword" => "Longsword",
        "warhammer" => "Warhammer",
        "quarterstaff" => "Quarterstaff",
        "dagger" => "Dagger",
        "unarmed_attack" => "Unarmed Attack",
        _ => raw_name,
    }
}

/// Exact `attack_name` emitted by natural20 for spell damage / miss items.
pub fn spell_attack_name(spell: SpellId) -> &'static str {
    use SpellId::*;
    match spell {
        ChromaticOrb => "spell.chromatic_orb",
        GuidingBolt => "spell.guiding_bolt",
        MagicMissile => "spell.magic_missile",
        SpiritualWeapon => "spell.spiritual_weapon",
        Firebolt => "firebolt",
        RayOfFrost => "ray_of_frost",
        SorcerousBurst => "sorcerous_burst",
        ScorchingRay => "scorching_ray",
        AcidSplash => "acid_splash",
        BurningHands => "burning_hands",
        Thunderwave => "thunderwave",
        Shatter => "shatter",
        SacredFlame => "sacred_flame",
        Command => "command",
        Aid => "aid",
        _ => spell.key(),
    }
}

/// Format a d20 check (`DieRoll.describe()` + optional `Bless` `DieRolls` + `Arena._roll`).
pub fn fmt_d20_roll(dv: DrawVal, mode: RollMode, modifier: i32, bless: Option<i32>) -> String {
    let (face_val, roll_part) = match (mode, dv) {
        (RollMode::Normal, DrawVal::One(v)) => (v, format!("{v}")),
        (RollMode::Advantage, DrawVal::Two([a, b])) => {
            let m = a.max(b);
            let sa = if a == m { format!("{a}*") } else { format!("{a}") };
            let sb = if b == m { format!("{b}*") } else { format!("{b}") };
            (m, format!("{sa} | {sb}"))
        }
        (RollMode::Disadvantage, DrawVal::Two([a, b])) => {
            let m = a.min(b);
            let sa = if a == m { format!("{a}*") } else { format!("{a}") };
            let sb = if b == m { format!("{b}*") } else { format!("{b}") };
            (m, format!("{sa} | {sb}"))
        }
        (_, DrawVal::One(v)) => (v, format!("{v}")),
        (_, DrawVal::Two([a, _])) => (a, format!("{a}")),
    };
    let mut expr = if modifier == 0 {
        format!("d20({roll_part})")
    } else if modifier > 0 {
        format!("d20({roll_part}) + {modifier}")
    } else {
        format!("d20({roll_part}) - {}", modifier.abs())
    };
    let mut total = face_val + modifier;
    if let Some(b) = bless {
        expr.push_str(&format!(" + d4({b})"));
        total += b;
    }
    format!("{expr} = {total}")
}

/// Format `DieRoll.describe()` for a damage/healing die roll (`sides == 0` -> `"{modifier}"`).
pub fn fmt_dice_expr(sides: i32, rolls: &[i32], modifier: i32, halved: bool) -> String {
    let mut s = if sides <= 0 {
        format!("{modifier}")
    } else {
        let rolls_str = rolls.iter().map(|r| r.to_string()).collect::<Vec<_>>().join(" + ");
        if modifier == 0 {
            format!("d{sides}({rolls_str})")
        } else if modifier > 0 {
            format!("d{sides}({rolls_str}) + {modifier}")
        } else {
            format!("d{sides}({rolls_str}) - {}", modifier.abs())
        }
    };
    if halved {
        s.push_str(" / 2");
    }
    s
}

/// Format `Arena._roll(roll)` (`"{describe} = {total}"`) for a single `DieRoll`.
pub fn fmt_dice_roll(sides: i32, rolls: &[i32], modifier: i32, halved: bool, total: i32) -> String {
    format!("{} = {total}", fmt_dice_expr(sides, rolls, modifier, halved))
}

/// Format `Arena._roll(item['damage'])` for weapon/NPC attacks (with optional Berserker Frenzy `+ d6(...)`).
pub fn fmt_weapon_damage_roll(
    sides: i32,
    rolls: &[i32],
    modifier: i32,
    frenzy_rolls: Option<&[i32]>,
    total: i32,
    show_fixed: bool,
    label_frenzy: bool,
) -> String {
    fmt_weapon_damage_roll_ex(sides, rolls, modifier, frenzy_rolls, None, None, total, show_fixed, label_frenzy)
}

#[allow(clippy::too_many_arguments)]
pub fn fmt_weapon_damage_roll_ex(
    sides: i32,
    rolls: &[i32],
    modifier: i32,
    frenzy_rolls: Option<&[i32]>,
    sneak_rolls: Option<&[i32]>,
    uncanny_before: Option<i32>,
    total: i32,
    show_fixed: bool,
    label_frenzy: bool,
) -> String {
    let fixed: i32 = rolls.iter().sum();
    let mut expr = if show_fixed && sides <= 0 && fixed != 0 {
        if modifier < 0 { format!("{fixed} - {}", modifier.abs()) } else { format!("{fixed} + {modifier}") }
    } else {
        fmt_dice_expr(sides, rolls, modifier, false)
    };
    if let Some(fr) = frenzy_rolls {
        let fr_str = fr.iter().map(|r| r.to_string()).collect::<Vec<_>>().join(" + ");
        if label_frenzy {
            expr.push_str(&format!(" + d6({fr_str}) [Frenzy]"));
        } else {
            expr.push_str(&format!(" + d6({fr_str})"));
        }
    }
    if let Some(sr) = sneak_rolls {
        if !sr.is_empty() {
            let sr_str = sr.iter().map(|r| r.to_string()).collect::<Vec<_>>().join(" + ");
            expr.push_str(&format!(" + {}d6({sr_str}) [Sneak Attack]", sr.len()));
        }
    }
    if let Some(before) = uncanny_before {
        format!("{expr} = {before} (halved to {total} by Uncanny Dodge)")
    } else {
        format!("{expr} = {total}")
    }
}

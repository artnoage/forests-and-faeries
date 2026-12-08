use crate::content::{ContentPool, SpellId};
use crate::engine::Act;

/// The observation schema (the default [`Version`]). Checkpoints are
/// rejected on mismatch.
pub const FEATURE_VERSION: &str = "ember-gen-v2";
/// The previous schema, still available ([`Version::V1`]).
pub const FEATURE_VERSION_V1: &str = "ember-gen-v1";
/// Fey-campaign schema with new conditions/traits/tree channel and V4 encoder fixes.
pub const FEATURE_VERSION_V4: &str = "ember-gen-v4";
/// Bard + Faerie Fire / See Invisibility schema (strictly extending V4 prefixes).
pub const FEATURE_VERSION_V5: &str = "ember-gen-v5";
/// Rule 33 reactions + 5 standard SRD 5.2.1 actions schema (strictly extending V5 prefixes).
pub const FEATURE_VERSION_V6: &str = "ember-gen-v6";
/// Creature cap (token slots).
pub const N: usize = 24;
/// Target slots per candidate.
pub const T: usize = 8;
/// Floats per creature token, per global vector, per candidate row
/// (`ember-gen-v2` / `ember-gen-v3`).
pub const F_C: usize = 183;
pub const F_G: usize = 34;
pub const F_A: usize = 122;
/// `ember-gen-v4` widths (strictly extending V2/V3 prefixes).
pub const F_C_V4: usize = 200;
pub const F_G_V4: usize = 34;
pub const F_A_V4: usize = 128;
/// `ember-gen-v5` widths (strictly extending V4 prefixes).
pub const F_C_V5: usize = 208;
pub const F_G_V5: usize = 34;
pub const F_A_V5: usize = 134;
/// `ember-gen-v6` widths (strictly extending V5 prefixes).
pub const F_C_V6: usize = 208;
pub const F_G_V6: usize = 34;
pub const F_A_V6: usize = 134;
/// The `ember-gen-v1` widths: the prefixes of the v2 rows.
pub const F_C_V1: usize = 160;
pub const F_G_V1: usize = 32;
pub const F_A_V1: usize = 112;
/// Pairwise relation channels (`creature_rel[i, j, r]`, `ember-gen-v2`+).
pub const R: usize = 5;
/// Map channels (`ember-gen-v2`/`v3`; v1: first 16; v4/v5: 18 with tree channel) and canvas side.
pub const MAP_C: usize = 17;
pub const MAP_C_V1: usize = 16;
pub const MAP_C_V4: usize = 18;
pub const MAP_C_V5: usize = 18;
pub const MAP_C_V6: usize = 18;
pub const S: usize = 32;
pub const CELLS: usize = S * S;

/// `dims` as the trainer reads them (`general_env.DEFAULT_DIMS`), `ember-gen-v2`.
pub const DIMS: [(&str, usize); 8] = [
    ("N", N),
    ("T", T),
    ("creature", F_C),
    ("global", F_G),
    ("cand", F_A),
    ("map_channels", MAP_C),
    ("canvas", S),
    ("relations", R),
];
/// `dims` of `ember-gen-v4`.
pub const DIMS_V4: [(&str, usize); 8] = [
    ("N", N),
    ("T", T),
    ("creature", F_C_V4),
    ("global", F_G_V4),
    ("cand", F_A_V4),
    ("map_channels", MAP_C_V4),
    ("canvas", S),
    ("relations", R),
];
/// `dims` of `ember-gen-v5`.
pub const DIMS_V5: [(&str, usize); 8] = [
    ("N", N),
    ("T", T),
    ("creature", F_C_V5),
    ("global", F_G_V5),
    ("cand", F_A_V5),
    ("map_channels", MAP_C_V5),
    ("canvas", S),
    ("relations", R),
];
/// `dims` of `ember-gen-v6`.
pub const DIMS_V6: [(&str, usize); 8] = [
    ("N", N),
    ("T", T),
    ("creature", F_C_V6),
    ("global", F_G_V6),
    ("cand", F_A_V6),
    ("map_channels", MAP_C_V6),
    ("canvas", S),
    ("relations", R),
];
/// `dims` of `ember-gen-v1`.
pub const DIMS_V1: [(&str, usize); 7] =
    [("N", N), ("T", T), ("creature", F_C_V1), ("global", F_G_V1), ("cand", F_A_V1), ("map_channels", MAP_C_V1), ("canvas", S)];

/// An observation schema. `V1` writes the v2 arrays' prefixes and no
/// `creature_rel` (exactly what the v1 encoder wrote).
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum Version {
    V1,
    #[default]
    V2,
    V3,
    V4,
    V5,
    V6,
}

impl Version {
    pub const ALL: [Version; 6] = [Version::V1, Version::V2, Version::V3, Version::V4, Version::V5, Version::V6];

    #[inline]
    pub(super) fn is_v4_plus(self) -> bool {
        matches!(self, Version::V4 | Version::V5 | Version::V6)
    }

    pub fn name(self) -> &'static str {
        match self {
            Version::V1 => FEATURE_VERSION_V1,
            Version::V2 => FEATURE_VERSION,
            Version::V3 => "ember-gen-v3",
            Version::V4 => FEATURE_VERSION_V4,
            Version::V5 => FEATURE_VERSION_V5,
            Version::V6 => FEATURE_VERSION_V6,
        }
    }

    /// `ember-gen-v1` / `v1` / `1`, ..., `ember-gen-v5` / `v5` / `5`.
    pub fn parse(s: &str) -> Result<Version, String> {
        match s {
            "ember-gen-v1" | "v1" | "1" => Ok(Version::V1),
            "ember-gen-v2" | "v2" | "2" => Ok(Version::V2),
            "ember-gen-v3" | "v3" | "3" => Ok(Version::V3),
            "ember-gen-v4" | "v4" | "4" => Ok(Version::V4),
            "ember-gen-v5" | "v5" | "5" => Ok(Version::V5),
            "ember-gen-v6" | "v6" | "6" => Ok(Version::V6),
            other => Err(format!("unknown feature version {other:?}")),
        }
    }

    /// Floats per creature token.
    pub fn creature(self) -> usize {
        match self {
            Version::V1 => F_C_V1,
            Version::V2 | Version::V3 => F_C,
            Version::V4 => F_C_V4,
            Version::V5 => F_C_V5,
            Version::V6 => F_C_V6,
        }
    }

    /// Floats per global vector.
    pub fn global(self) -> usize {
        match self {
            Version::V1 => F_G_V1,
            Version::V2 | Version::V3 => F_G,
            Version::V4 => F_G_V4,
            Version::V5 => F_G_V5,
            Version::V6 => F_G_V6,
        }
    }

    /// Floats per candidate row.
    pub fn cand(self) -> usize {
        match self {
            Version::V1 => F_A_V1,
            Version::V2 | Version::V3 => F_A,
            Version::V4 => F_A_V4,
            Version::V5 => F_A_V5,
            Version::V6 => F_A_V6,
        }
    }

    /// Map channels.
    pub fn map_channels(self) -> usize {
        match self {
            Version::V1 => MAP_C_V1,
            Version::V2 | Version::V3 => MAP_C,
            Version::V4 => MAP_C_V4,
            Version::V5 => MAP_C_V5,
            Version::V6 => MAP_C_V6,
        }
    }

    /// Relation channels (0: no `creature_rel` array).
    pub fn relations(self) -> usize {
        match self {
            Version::V1 => 0,
            Version::V2 | Version::V3 | Version::V4 | Version::V5 | Version::V6 => R,
        }
    }

    /// `dims` as the trainer checks them.
    pub fn dims(self) -> &'static [(&'static str, usize)] {
        match self {
            Version::V1 => &DIMS_V1,
            Version::V2 | Version::V3 => &DIMS,
            Version::V4 => &DIMS_V4,
            Version::V5 => &DIMS_V5,
            Version::V6 => &DIMS_V6,
        }
    }

    /// The feature names of this version (v1..v4: prefixes of v5).
    pub fn names(self) -> FeatureNames {
        match self {
            Version::V1 => FeatureNames {
                creature: &CREATURE_FEATURES[..F_C_V1],
                global: &GLOBAL_FEATURES[..F_G_V1],
                cand: &CAND_FEATURES[..F_A_V1],
                map: &MAP_CHANNELS[..MAP_C_V1],
                relations: &[],
            },
            Version::V2 | Version::V3 => feature_names(),
            Version::V4 => FeatureNames {
                creature: &CREATURE_FEATURES[..F_C_V4],
                global: &GLOBAL_FEATURES,
                cand: &CAND_FEATURES[..F_A_V4],
                map: &MAP_CHANNELS,
                relations: &RELATIONS,
            },
            Version::V5 | Version::V6 => FeatureNames {
                creature: &CREATURE_FEATURES,
                global: &GLOBAL_FEATURES,
                cand: &CAND_FEATURES,
                map: &MAP_CHANNELS,
                relations: &RELATIONS,
            },
        }
    }
}

/// The `action_kinds` vocabulary names, in `Act` order of [`act_kind_index`].
pub const ACTION_KINDS: [&str; 55] = [
    "move",
    "attack",
    "dash",
    "dodge",
    "stand",
    "second_wind",
    "action_surge",
    "spell",
    "channel_divinity_turn_undead",
    "divine_spark",
    "preserve_life",
    "spiritual_weapon_attack",
    "innate_sorcery",
    "dragons_breath_exhale",
    "end_turn",
    // G8b (vocabulary ids 15-17)
    "disengage_bonus",
    "hide_bonus",
    "redirect_attack",
    // Chruna (vocabulary ids 18-21)
    "rage",
    "extend_rage",
    "reckless_attack",
    "cleave",
    "disengage",
    "spiritual_weapon_move",
    "create_spell_slot",
    "convert_spell_slot",
    // Fey campaign (vocabulary ids 26-32)
    "first_aid",
    "escape_grapple",
    "break_free",
    "npc_area_ability",
    "npc_teleport",
    "luring_song",
    "npc_vanish",
    // Bard (vocabulary id 33)
    "bardic_inspiration",
    // Rule 27 (vocabulary ids 34-35)
    "font_of_inspiration",
    "shake_awake",
    // Rule 28 Rogue / Orc / Mastery (vocabulary ids 36-42)
    "dash_bonus",
    "steady_aim",
    "adrenaline_rush",
    "two_weapon_attack",
    "cunning_strike_attack",
    "cunning_strike_withdraw",
    "first_aid_bonus",
    "wild_shape",
    "revert_wild_shape",
    "lands_aid",
    "wild_resurgence",
    "produce_flame_throw",
    "call_lightning_bolt",
    // Rule 33: 5 Standard SRD 5.2.1 Actions (vocabulary ids 49-54)
    "grapple",
    "shove",
    "push",
    "help",
    "hide",
    "ready",
];

// ----------------------------------------------------------------------------
// Feature names (the layout). Each array is the single source of truth: the
// encoder resolves positions by name at compile time (`ci!`, `gi!`, `ai!`).
// ----------------------------------------------------------------------------

/// Creature token (GENERAL_ENV.md §5.2), 160 (v1) / 183 (v2/v3) / 200 (v4) / 208 (v5) floats.
pub const CREATURE_FEATURES: [&str; F_C_V5] = [
    // relation (5)
    "is_actor", "ally", "enemy", "side_heroes", "is_pc",
    // position (10)
    "x_div32", "y_div32", "dx_div32", "dy_div32", "dist_div32", "cheb_div32", "path_cost_div32",
    "in_actor_reach", "actor_sees", "sees_actor",
    // vitals (11)
    "hp_div100", "max_hp_div100", "hp_frac", "temp_hp_div100", "conscious", "dying", "stable", "dead",
    "death_saves_div3", "death_fails_div3", "max_hp_reduction_div100",
    // defense and movement (6)
    "ac_div20", "speed_div60", "fly", "size_small", "size_medium", "size_large",
    // abilities (12)
    "str_mod_div5", "dex_mod_div5", "con_mod_div5", "int_mod_div5", "wis_mod_div5", "cha_mod_div5",
    "save_str_div10", "save_dex_div10", "save_con_div10", "save_int_div10", "save_wis_div10", "save_cha_div10",
    // damage response (39): Dmg::ALL order
    "resist_acid", "resist_bludgeoning", "resist_cold", "resist_fire", "resist_force", "resist_lightning",
    "resist_necrotic", "resist_piercing", "resist_poison", "resist_psychic", "resist_radiant", "resist_slashing",
    "resist_thunder",
    "vuln_acid", "vuln_bludgeoning", "vuln_cold", "vuln_fire", "vuln_force", "vuln_lightning",
    "vuln_necrotic", "vuln_piercing", "vuln_poison", "vuln_psychic", "vuln_radiant", "vuln_slashing",
    "vuln_thunder",
    "immune_acid", "immune_bludgeoning", "immune_cold", "immune_fire", "immune_force", "immune_lightning",
    "immune_necrotic", "immune_piercing", "immune_poison", "immune_psychic", "immune_radiant", "immune_slashing",
    "immune_thunder",
    // condition immunities (6)
    "cimm_prone", "cimm_paralyzed", "cimm_poisoned", "cimm_frightened", "cimm_charmed", "cimm_exhaustion",
    // conditions (12)
    "prone", "paralyzed", "incapacitated", "frightened", "poisoned", "turned", "dodging", "disengaged",
    "commanded", "hidden", "stench_immune_div4", "str_drain_div10",
    // effects and gear (20)
    "fx_bless", "fx_shield", "fx_shield_of_faith", "fx_blur", "fx_sanctuary", "fx_aid_div10",
    "fx_guiding_bolt_mark", "fx_protection_evil_good", "fx_ray_of_frost_slow", "fx_dragons_breath",
    "fx_innate_sorcery", "fx_spiritual_weapon", "fx_mage_armor", "fx_sapped", "concentrating",
    "thrown_left_div2", "hand_slots_div2", "wearing_armor", "can_shield", "undead_fortitude",
    // turn resources (7)
    "action", "bonus_action", "reaction", "movement_div60", "multiattack_left_div3", "action_surge_active",
    "slot_spell_cast",
    // class resources (12)
    "slots_l1_div4", "slots_l2_div4", "slots_l3_div4", "slots_l4_div4", "slots_l5_div4", "sorcery_points_div5",
    "channel_divinity_div2", "second_wind_div3", "action_surge_uses", "free_casts_div2",
    "innate_sorcery_uses_div2", "holy_water",
    // offense summary (13)
    "melee_to_hit_div10", "ranged_to_hit_div10", "reach_div10", "weapon_range_div120", "attacks_per_action_div3",
    "dpr_vs_ac14_div20", "spell_attack_div10", "spell_dc_div20", "caster", "has_area_spell", "has_heal",
    "has_ranged_attack", "level_div5",
    // initiative (4)
    "turns_until_acts_div24", "acted_this_round", "initiative_div30", "is_current",
    // traits (3)
    "undead", "elf", "stench_dc_div20",
    // ---- ember-gen-v2 (160-182) ----
    // fear and curse (8): its own state, and relations to the actor (0 without one)
    "cursed", "fear_sources_div4", "fear_disadvantage", "frightens_div4", "fears_actor", "feared_by_actor",
    "save_immune_to_actor", "actor_save_immune",
    // attack riders it can inflict (9): multi-hot over its available attacks
    "atk_paralysis", "atk_life_drain", "atk_strength_drain", "atk_curse", "atk_frighten", "atk_kill_at_zero",
    "atk_save", "atk_sap", "atk_adv_damage",
    // traits and senses (6)
    "passive_perception_div20", "stealth_total_div20", "pfeg_protected", "nimble_escape", "redirect_reaction",
    "turn_undead",
    // ---- ember-gen-v4 (183-199): fey campaign conditions, traits, recharges & skills ----
    "size_tiny", "charmed", "grappled", "grappling", "restrained", "invisible", "lured",
    "magic_resistance", "flyby", "blurred_form", "abduct", "death_burst", "fey_ancestry",
    "recharge_ready_frac", "med_mod_div10", "ath_mod_div10", "acr_mod_div10",
    // ---- ember-gen-v5 (200-207): bard & anti-invisibility effects ----
    "bard", "bardic_inspiration_div5", "fx_bardic_inspiration", "cutting_words",
    "fx_faerie_fire", "fx_see_invisibility", "fx_vicious_mockery", "fx_starry_wisp",
];

/// Global vector (§5.4), 32 floats.
pub const GLOBAL_FEATURES: [&str; F_G] = [
    "round_div30", "rounds_left_div30", "standing_weight", "objective_health",
    "ally_hp_frac", "enemy_hp_frac", "ally_standing_frac", "enemy_standing_frac",
    "ally_count_div16", "enemy_count_div16", "turn_actions_div24", "map_w_div32", "map_h_div32",
    "party_level_div5", "monster_xp_div2000", "view_heroes", "has_actor", "finished", "horizon",
    "round_progress", "ally_hp_div100", "enemy_hp_div100", "ally_dpr_div50", "enemy_dpr_div50", "floor_frac",
    // Mummy (filled reserved slots: 0 in every state without fear or a curse)
    "actor_fear_disadvantage", "actor_cursed", "ally_cursed_div4", "enemy_cursed_div4",
    "reserved_29", "reserved_30", "reserved_31",
    // ---- ember-gen-v2 (32-33): hero levels (mixed parties) ----
    "party_level_min_div5", "party_level_max_div5",
];

/// Candidate row (§5.5), 112 (v1) / 122 (v2/v3) / 128 (v4) / 134 (v5) floats.
pub const CAND_FEATURES: [&str; F_A_V5] = [
    // kind and cost (12)
    "uses_action", "uses_bonus_action", "uses_reaction", "move_squares_div12", "no_cost", "is_end_turn",
    "is_opportunity_attack", "forced", "slot_level_div9", "free_cast", "sorcery_points_div5", "channel_divinity",
    // damage (16): dice of the attack, spell or feature
    "dmg_mean_div20", "dmg_max_div40",
    "dmg_acid", "dmg_bludgeoning", "dmg_cold", "dmg_fire", "dmg_force", "dmg_lightning", "dmg_necrotic",
    "dmg_piercing", "dmg_poison", "dmg_psychic", "dmg_radiant", "dmg_slashing", "dmg_thunder",
    "half_on_save",
    // attack descriptor (19)
    "weapon_attack", "melee", "ranged", "thrown", "blind", "reach_div10", "range_div120", "long_range_div600",
    "uses_long_range", "to_hit_div10", "save_based", "save_dc_div20", "rider_paralysis", "rider_life_drain",
    "rider_strength_drain", "rider_sap", "graze_div5", "rider_adv_damage", "multiattack_member",
    // spell descriptor (23)
    "spell", "spell_level_div9", "cast_level_div9", "cantrip", "spell_attack_roll",
    "save_vs_str", "save_vs_dex", "save_vs_con", "save_vs_int", "save_vs_wis", "save_vs_cha",
    "area_cone", "area_cube", "area_sphere", "area_line", "concentration", "heals", "buff", "projectiles_div5",
    "mm_empowered", "mm_heightened", "duration_div10", "ends_concentration",
    // rules estimates (12)
    "p_success", "exp_dmg_enemies_div40", "exp_heal_div20", "exp_dmg_allies_div40", "enemies_affected_div4",
    "allies_affected_div4", "advantage", "disadvantage", "target_downed", "provokes_concentration", "p_crit",
    "lethal_frac",
    // move (18)
    "dir_nw", "dir_n", "dir_ne", "dir_w", "dir_e", "dir_sw", "dir_s", "dir_se",
    "enemy_steps_before_div32", "enemy_steps_after_div32", "opportunity_attacks_div4", "dest_threat_div4",
    "dest_exposure_div4", "leaves_enemy_reach", "enters_enemy_reach", "dest_difficult", "prone_move", "dest_cover",
    // features (12)
    "spark_heal", "spark_harm", "turn_undead_targets_div4", "preserve_life_div20", "innate_sorcery",
    "breath_exhale", "spiritual_weapon_attack", "targets_self", "action_surge", "dash_squares_div12", "dodge",
    "stand",
    // ---- ember-gen-v2 (112-119) ----
    // riders (5): what a hit or a failed save does besides damage (content data)
    "rider_curse", "rider_frighten", "kill_at_zero", "no_damage", "immune_on_save",
    // rider estimates (2) and the frightened actor's destination (1)
    "p_curse", "p_frighten", "dest_sees_fear_source",
    // the move re-enters a square the actor already stood on this turn (map
    // channel 16); one-square steps the row walks (1 for a one-square move)
    "dest_visited", "path_steps_div12",
    // ---- ember-gen-v4 (122-127): fey riders, square AoE, teleport ----
    "rider_push", "rider_grapple", "rider_charm", "rider_consume_life", "area_square", "is_teleport",
    // ---- ember-gen-v5 (128-133): bard & anti-invisibility actions ----
    "bardic_inspiration", "spell_faerie_fire", "spell_see_invisibility", "spell_vicious_mockery",
    "spell_starry_wisp", "spell_poison_spray",
];

/// Map channels (§5.3), uint8.
pub const MAP_CHANNELS: [&str; MAP_C_V4] = [
    "inside", "wall", "difficult", "cover", "light", "actor", "ally", "enemy", "downed_ally", "downed_enemy",
    "corpse", "enemy_threat", "enemy_exposure", "path_cost", "reachable", "actor_los",
    // ember-gen-v2: the squares the actor stood on this turn (start square, every step, its square)
    "actor_trail",
    // ember-gen-v4: Large+ tree squares (`'T'`, Dryad Tree Stride)
    "tree",
];

/// Relation channels of `creature_rel[i, j, r]` (`ember-gen-v2`, uint8 0/1;
/// 0 on the diagonal, on padding and when `i` or `j` is dead).
pub const RELATIONS: [&str; R] = [
    // `j` is an active source of `i`'s Frightened (Turn Undead, Dreadful Glare)
    "frightened_of",
    // `i` is immune to a save effect of `j` (saved against an
    // `immune_on_success` attack of `j`, or against `j`'s Stench)
    "save_immune",
    // `i` is under an effect `j` caused (a spell or feature effect, Sap,
    // Stench poison, Turn Undead's turning)
    "effect_from",
    // `i` can see `j` (`Fight::can_see`); 0 if either is masked from the view
    "sees",
    // `i` stands within `j`'s melee reach; 0 if either is masked from the view
    "in_reach",
];

/// The names of every float of the three float arrays, the map channels and
/// the relation channels.
pub struct FeatureNames {
    pub creature: &'static [&'static str],
    pub global: &'static [&'static str],
    pub cand: &'static [&'static str],
    pub map: &'static [&'static str],
    pub relations: &'static [&'static str],
}

/// The names of the default version (`ember-gen-v2`); [`Version::names`] for
/// another.
pub fn feature_names() -> FeatureNames {
    FeatureNames {
        creature: &CREATURE_FEATURES[..F_C],
        global: &GLOBAL_FEATURES[..F_G],
        cand: &CAND_FEATURES[..F_A],
        map: &MAP_CHANNELS[..MAP_C],
        relations: &RELATIONS,
    }
}

/// Position of `key` in `names` (compile time; an unknown name does not compile).
pub const fn find(names: &[&str], key: &str) -> usize {
    let k = key.as_bytes();
    let mut i = 0;
    while i < names.len() {
        let n = names[i].as_bytes();
        if n.len() == k.len() {
            let mut j = 0;
            let mut eq = true;
            while j < n.len() {
                if n[j] != k[j] {
                    eq = false;
                    break;
                }
                j += 1;
            }
            if eq {
                return i;
            }
        }
        i += 1;
    }
    panic!("unknown feature name")
}

macro_rules! ci {
    ($n:literal) => {{
        const I: usize = find(&CREATURE_FEATURES, $n);
        I
    }};
}
macro_rules! gi {
    ($n:literal) => {{
        const I: usize = find(&GLOBAL_FEATURES, $n);
        I
    }};
}
macro_rules! ai {
    ($n:literal) => {{
        const I: usize = find(&CAND_FEATURES, $n);
        I
    }};
}

/// Map channel numbers.
pub(super) mod ch {
    pub const INSIDE: usize = 0;
    pub const DIFFICULT: usize = 2;
    pub const ACTOR: usize = 5;
    pub const ALLY: usize = 6;
    pub const ENEMY: usize = 7;
    pub const DOWNED_ALLY: usize = 8;
    pub const DOWNED_ENEMY: usize = 9;
    pub const CORPSE: usize = 10;
    pub const THREAT: usize = 11;
    pub const EXPOSURE: usize = 12;
    pub const PATH: usize = 13;
    pub const REACH: usize = 14;
    pub const LOS: usize = 15;
    /// `ember-gen-v2`.
    pub const TRAIL: usize = 16;
    /// `ember-gen-v4`.
    pub const TREE: usize = 17;
}

/// The feature list as Markdown (`docs/FEATURES.md`).
pub fn features_markdown() -> String {
    let mut s = String::new();
    s.push_str("# Observation features (`");
    s.push_str(FEATURE_VERSION);
    s.push_str("`)\n\n");
    s.push_str(
        "Generated by `ember features` from `src/encode.rs` (`feature_names()`); do not edit by hand.\n\
         The layout and its meaning were designed in the maintainers' internal notes (`GENERAL_ENV.md` §5, \"G5 status\" and \"ember-gen-v2\"), which are not part of this repository.\n\n",
    );
    s.push_str("Select `ember-gen-v3` to compute individual and party levels from all declared classes. \
                V2 and v3 have the same tensor shapes and use the base hero for both identity embeddings. \
                A fresh v3 learner can import v2 weights with `--transfer-v2-weights` and `--init-heroes` or `--init-monsters`.\n\n");
    s.push_str("Dimensions: ");
    let dims: Vec<String> = DIMS.iter().map(|(k, v)| format!("{k} = {v}")).collect();
    s.push_str(&dims.join(", "));
    s.push_str(".\n\n");
    s.push_str(&format!(
        "`{FEATURE_VERSION_V1}` (still available, `Version::V1`) is the prefix of each array: creature \
         0-{}, global 0-{}, candidate 0-{}, map channels 0-{}; no `creature_rel`.\n",
        F_C_V1 - 1,
        F_G_V1 - 1,
        F_A_V1 - 1,
        MAP_C_V1 - 1
    ));
    let table = |s: &mut String, title: &str, names: &[&str]| {
        s.push_str(&format!("\n## {title} ({} values)\n\n| # | Name |\n|---|---|\n", names.len()));
        for (i, n) in names.iter().enumerate() {
            s.push_str(&format!("| {i} | `{n}` |\n"));
        }
    };
    let names = feature_names();
    table(&mut s, "Creature token `creatures`", names.creature);
    table(&mut s, "Global `global`", names.global);
    table(&mut s, "Candidate row `cands`", names.cand);
    table(&mut s, "Map channels `map` (uint8)", names.map);
    table(&mut s, "Relation channels `creature_rel[i, j, r]` (uint8)", names.relations);
    s
}

// ----------------------------------------------------------------------------
// Vocabulary ids
// ----------------------------------------------------------------------------

/// Vocabulary ids per template, attack, spell and action kind (built once per
/// content pool, `ContentPool::enc_ids`).
#[derive(Debug)]
pub struct EncIds {
    pub(super) kind: Vec<i16>,
    pub(super) character: Vec<i16>,
    pub(super) attack: Vec<Vec<i16>>,
    pub(super) spell: Vec<i16>,
    pub(super) action: [i16; ACTION_KINDS.len()],
}

impl EncIds {
    fn build(pool: &ContentPool) -> EncIds {
        let v = &pool.vocab;
        let id = |section: &str, name: &str| v.id(section, name).map_or(-1, |x| x as i16);
        EncIds {
            kind: pool.iter_templates().map(|t| id("creatures", &t.base_id)).collect(),
            character: pool.iter_templates().map(|t| if t.pc { id("characters", &t.base_id) } else { -1 }).collect(),
            attack: pool.iter_templates().map(|t| t.attacks.iter().map(|a| id("attacks", a.name)).collect()).collect(),
            spell: SpellId::ALL.iter().map(|s| id("spells", s.key())).collect(),
            action: ACTION_KINDS.map(|k| id("action_kinds", k)),
        }
    }

    /// The pool's table (built on first use).
    pub fn of(pool: &ContentPool) -> &EncIds {
        pool.enc_ids.get_or_init(|| EncIds::build(pool))
    }

    pub fn spell(&self, s: SpellId) -> i16 {
        self.spell[s as usize]
    }

    pub fn action(&self, a: &Act) -> i16 {
        self.action[act_kind_index(a)]
    }

    /// Every id the pool's creatures, attacks, spells and action kinds need is
    /// in the vocabulary (the loader checks the content side).
    pub fn missing(&self, pool: &ContentPool) -> Vec<String> {
        let mut out = Vec::new();
        for (i, t) in pool.iter_templates().enumerate() {
            if self.kind[i] < 0 {
                out.push(format!("creatures.{}", t.id));
            }
            if t.pc && self.character[i] < 0 {
                out.push(format!("characters.{}", t.id));
            }
            for (k, a) in t.attacks.iter().enumerate() {
                if self.attack[i][k] < 0 {
                    out.push(format!("attacks.{}", a.name));
                }
            }
        }
        for (k, a) in ACTION_KINDS.iter().enumerate() {
            if self.action[k] < 0 {
                out.push(format!("action_kinds.{a}"));
            }
        }
        out
    }
}

/// Position of an action's kind in [`ACTION_KINDS`] (`Act::kind()`).
pub fn act_kind_index(a: &Act) -> usize {
    match a {
        Act::Move(_) | Act::MountSteed { .. } | Act::DismountSteed { .. } | Act::MoveSteed { .. } => 0,
        Act::Attack { .. }
        | Act::BlindAttack { .. }
        | Act::MartialArtsUnarmed { .. }
        | Act::BlindMartialArtsUnarmed { .. }
        | Act::FlurryOfBlows { .. }
        | Act::BlindFlurryOfBlows { .. }
        | Act::MonkUnarmedOption { .. }
        | Act::DeflectAttacksRedirect { .. }
        | Act::OpenHandChoice { .. }
        | Act::StunningStrikeChoice
        | Act::HordeBreakerAttack { .. } => 1,
        Act::Dash | Act::SteedDash => 2,
        Act::Dodge | Act::SteedDodge | Act::PatientDefenseDodge | Act::DeflectAttacksReaction => 3,
        Act::Stand => 4,
        Act::SecondWind | Act::UncannyMetabolism => 5,
        Act::ActionSurge => 6,
        Act::Spell(_)
        | Act::MagicWeapon { .. }
        | Act::FindSteed { .. }
        | Act::HexTransfer { .. }
        | Act::MoveHuntersMark { .. }
        | Act::EnsnaringStrike { .. } => 7,
        Act::TurnUndead | Act::DivineSense | Act::SacredWeaponAttack { .. } | Act::SacredBlindAttack { .. } | Act::DismissSacredWeapon => 8,
        Act::DivineSpark { .. } | Act::SteedHeal { .. } | Act::SteedGlare { .. } => 9,
        Act::SteedFeyStep { .. } => 0,
        // Old observation schemas encode both targeted healing pools in the
        // existing feature bucket. Rule 17 never generates a Paladin action.
        Act::PreserveLife(_) | Act::LayOnHands { .. } => 10,
        Act::SpiritualWeaponAttack { .. } => 11,
        Act::InnateSorcery => 12,
        Act::DragonsBreathExhale => 13,
        Act::EndTurn => 14,
        Act::DisengageBonus | Act::PatientDefenseDisengage => 15,
        Act::HideBonus => 16,
        Act::RedirectAttack { .. } => 17,
        Act::Rage => 18,
        Act::ExtendRage => 19,
        Act::RecklessAttack => 20,
        Act::Cleave { .. } => 21,
        Act::Disengage | Act::SteedDisengage => 22,
        Act::SpiritualWeaponMove { .. } => 23,
        Act::CreateSpellSlot { .. } => 24,
        Act::ConvertSpellSlot { .. } => 25,
        Act::FirstAid { .. } => 26,
        Act::EscapeGrapple { .. } | Act::DropGrapple { .. } => 27,
        Act::BreakFree { .. } => 28,
        Act::NpcAreaAbility { .. } => 29,
        Act::NpcTeleport { .. } => 30,
        Act::LuringSong => 31,
        Act::NpcVanish => 32,
        Act::BardicInspiration { .. } => 33,
        Act::FontOfInspiration { .. } => 34,
        Act::ShakeAwake { .. } => 35,
        Act::DashBonus | Act::StepOfTheWindDash | Act::StepOfTheWindDisengageDash => 36,
        Act::SteadyAim => 37,
        Act::AdrenalineRush => 38,
        Act::TwoWeaponAttack { .. } | Act::BlindTwoWeaponAttack { .. } => 39,
        Act::CunningStrikeAttack { .. } => 40,
        Act::CunningStrikeWithdraw(_) => 41,
        Act::FirstAidBonus { .. } => 42,
        Act::WildShape { .. } => 43,
        Act::RevertWildShape => 44,
        Act::LandsAid { .. } => 45,
        Act::WildResurgence { .. } => 46,
        Act::ProduceFlameThrow { .. } => 47,
        Act::CallLightningBolt { .. } => 48,
        Act::Grapple { .. } => 49,
        Act::Shove { push: false, .. } => 50,
        Act::Shove { push: true, .. } => 51,
        Act::Help { .. } => 52,
        Act::Hide => 53,
        Act::Ready { .. } => 54,
    }
}


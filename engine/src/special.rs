//! Phase 4: Validated SRD 5.2.1 creature-trait inspection & isolated bespoke hooks.
//!
//! Every SRD monster mechanic in `engine/content/srd/*.json` is loaded fail-closed
//! by `content.rs` without hardcoded creature-ID lists:
//! - `undead_fortitude` (Zombie, SRD 5.2.1 pp. 343-344)
//! - `pack_tactics` (Kobold Warrior p. 302, Wolf p. 364)
//! - `sunlight_sensitivity` / `sunlight_weakness` metadata (Kobold p. 302, Shadow p. 322)
//! - `magic_resistance` (Satyr pp. 321-322, Dryad p. 282 — NOT Green Hag p. 295)
//! - `stench` aura (Ghast p. 287)
//! - `vile_appearance` aura (Sea Hag p. 322)
//! - `luring_song` (Harpy p. 297)
//! - `vanish` / `consume_life` (Will-o'-Wisp pp. 341-342)
//! - `strength_drain` (Shadow p. 323)
//! - `rotting_fist` / `dreadful_glare` (Mummy pp. 309-310)
//! - `redirect_attack` (`swap_retarget`, Goblin Boss p. 290)
//! - `tree_stride` / `teleport` (Dryad p. 282, Blink Dog p. 266)
//! - `aversion_to_fire` / `berserk` / `lightning_absorption` (Flesh Golem p. 285)
//! - `homunculus_bite_dc` (Homunculus p. 299)
//! - unified `SpellGrant` (`Slot`, `AtWill`, `PerLongRest`, `PerShortRest`)
//!
//! Any truly bespoke compatibility hook that cannot be expressed as a generic
//! declarative stat field is isolated explicitly in this module.

use crate::content::Template;
#[cfg(test)]
use crate::content::{OnHit, SpellGrant};

/// What a test reads to check that the trait data loads.
/// Structured summary of all declarative SRD 5.2.1 monster/creature traits
/// loaded from a validated `Template`.
#[cfg(test)]
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct CreatureTraitSummary {
    pub srd_page: Option<String>,
    pub min_rule_version: i32,
    pub undead_fortitude: bool,
    pub pack_tactics: bool,
    pub sunlight_sensitivity: bool,
    pub sunlight_weakness: bool,
    pub magic_resistance: bool,
    pub stench_dc: Option<i32>,
    pub vile_appearance_dc: Option<i32>,
    pub luring_song_dc: Option<i32>,
    pub vanish: bool,
    pub consume_life: bool,
    pub strength_drain: bool,
    pub rotting_fist_curse: bool,
    pub dreadful_glare: bool,
    pub redirect_attack: bool,
    pub tree_stride: bool,
    pub teleport: bool,
    pub aversion_to_fire: bool,
    pub berserk: bool,
    pub homunculus_bite_dc: Option<i32>,
    pub trance: bool,
    pub spell_grants: Vec<SpellGrant>,
}

/// Inspect all data-driven SRD creature traits on `t`.
#[cfg(test)]
pub fn special_traits_for(t: &Template) -> CreatureTraitSummary {
    let consume_life = t.attacks.iter().any(|a| {
        a.on_hit.iter().any(|h| matches!(h, OnHit::ConsumeLife { .. }))
    });
    let strength_drain = t.attacks.iter().any(|a| {
        a.on_hit.iter().any(|h| matches!(h, OnHit::StrengthDrain))
    });
    let rotting_fist_curse = t.attacks.iter().any(|a| {
        a.on_hit.iter().any(|h| matches!(h, OnHit::Curse))
    });
    let dreadful_glare = t.attacks.iter().any(|a| {
        a.no_damage && a.on_hit.iter().any(|h| matches!(h, OnHit::Frighten))
    });
    let homunculus_bite_dc = t.attacks.iter().find_map(|a| a.homunculus_bite_dc);
    let tree_stride = t.teleports.iter().any(|tp| tp.tree_stride);
    let teleport = !t.teleports.is_empty();

    CreatureTraitSummary {
        srd_page: t.srd_page.as_deref().map(String::from),
        min_rule_version: t.min_rule_version,
        undead_fortitude: t.undead_fortitude.is_some(),
        pack_tactics: t.pack_tactics,
        sunlight_sensitivity: t.sunlight_sensitivity,
        sunlight_weakness: t.sunlight_weakness,
        magic_resistance: t.magic_resistance,
        stench_dc: t.stench_dc,
        vile_appearance_dc: t.vile_appearance.map(|v| v.dc),
        luring_song_dc: t.luring_song.map(|l| l.dc),
        vanish: t.vanish.is_some(),
        consume_life,
        strength_drain,
        rotting_fist_curse,
        dreadful_glare,
        redirect_attack: t.swap_retarget.is_some(),
        tree_stride,
        teleport,
        aversion_to_fire: t.aversion_to_fire,
        berserk: t.berserk,
        homunculus_bite_dc,
        trance: t.trance,
        spell_grants: t.caster.as_ref().map_or_else(Vec::new, |c| c.grants.clone()),
    }
}

/// Preserved SRD 5.2.1 `Sleep` (p. 163) & `Trance` (p. 85) immunity predicate.
/// - Current Rule 37: Fey Ancestry / Elf / Trance / Exhaustion immunity (exact SRD 5.2.1 p. 163).
/// - Legacy Rule 1/17: retains Undead / Construct / Incapacitated-immunity gate for parity.
#[inline]
pub fn is_sleep_2024_immune(t: &Template, rule_version: i32) -> bool {
    if rule_version >= crate::engine::CURRENT_RULE_VERSION {
        t.fey_ancestry || t.elf || t.trance || t.immune_exhaustion
    } else {
        t.fey_ancestry
            || t.elf
            || t.trance
            || t.undead
            || t.construct
            || t.immune_exhaustion
            || t.immune_incapacitated
    }
}

/// Isolated legacy compatibility hook (Rule 1 & Rule 17 ONLY):
/// Preserves Curogana's historical `Burning Hands` slot on pre-See-Invisibility
/// Rule 1 / Rule 17 recordings (`rule_version < 37`). Never fires on Rule 37.
#[inline]
pub fn is_legacy_curogana_burning_hands(t: &Template, rule_version: i32) -> bool {
    rule_version < crate::engine::CURRENT_RULE_VERSION && &*t.id == "curogana"
}

#[cfg(test)]
mod phase4_tests {
    use super::*;
    use crate::content::{ContentPool, SpellGrantKind, SpellId};

    #[test]
    fn srd_monster_traits_and_page_citations_loaded_from_json() {
        let pool = ContentPool::global();
        let get = |id: &str| {
            let tid = pool.tid(id).unwrap_or_else(|| panic!("missing template {id}"));
            special_traits_for(&pool.templates[tid as usize])
        };

        let zombie = get("zombie");
        assert!(zombie.undead_fortitude);
        assert_eq!(zombie.srd_page.as_deref(), Some("pp. 343-344"));

        let kobold = get("kobold_warrior");
        assert!(kobold.pack_tactics);
        assert!(kobold.sunlight_sensitivity);
        assert_eq!(kobold.srd_page.as_deref(), Some("p. 302"));

        let wolf = get("wolf");
        assert!(wolf.pack_tactics);
        assert_eq!(wolf.min_rule_version, 37);
        assert_eq!(wolf.srd_page.as_deref(), Some("p. 364"));

        let shadow = get("shadow");
        assert!(shadow.sunlight_weakness);
        assert!(shadow.strength_drain);
        assert_eq!(shadow.srd_page.as_deref(), Some("pp. 322-323"));

        let satyr = get("satyr");
        assert!(satyr.magic_resistance);
        assert_eq!(satyr.srd_page.as_deref(), Some("pp. 321-322"));

        let dryad = get("dryad");
        assert!(dryad.magic_resistance);
        assert!(dryad.tree_stride && dryad.teleport);
        assert_eq!(dryad.srd_page.as_deref(), Some("p. 282"));
        assert!(dryad.spell_grants.iter().any(|g| g.spell == SpellId::CharmMonster && g.kind == SpellGrantKind::AtWill));
        assert!(dryad.spell_grants.iter().any(|g| g.spell == SpellId::Entangle && g.kind == SpellGrantKind::PerLongRest(1)));

        let green_hag = get("green_hag");
        assert!(!green_hag.magic_resistance, "SRD 5.2.1 p. 295 Green Hag does NOT have Magic Resistance");
        assert_eq!(green_hag.srd_page.as_deref(), Some("p. 295"));
        assert!(green_hag.spell_grants.iter().any(|g| {
            g.spell == SpellId::Invisibility && g.kind == SpellGrantKind::AtWill && g.self_only
        }));
        assert!(green_hag.spell_grants.iter().any(|g| {
            g.spell == SpellId::RayOfSickness && g.kind == SpellGrantKind::AtWill && g.fixed_level == Some(3)
        }));

        let ghast = get("ghast");
        assert_eq!(ghast.stench_dc, Some(10));
        assert_eq!(ghast.srd_page.as_deref(), Some("p. 287"));

        let sea_hag = get("sea_hag");
        assert_eq!(sea_hag.vile_appearance_dc, Some(11));
        assert_eq!(sea_hag.srd_page.as_deref(), Some("p. 322"));

        let harpy = get("harpy");
        assert_eq!(harpy.luring_song_dc, Some(11));
        assert_eq!(harpy.srd_page.as_deref(), Some("p. 297"));

        let wisp = get("will_o_wisp");
        assert!(wisp.vanish && wisp.consume_life);
        assert_eq!(wisp.srd_page.as_deref(), Some("pp. 341-342"));

        let mummy = get("mummy");
        assert!(mummy.rotting_fist_curse && mummy.dreadful_glare);
        assert_eq!(mummy.srd_page.as_deref(), Some("pp. 309-310"));

        let boss = get("goblin_boss");
        assert!(boss.redirect_attack);
        assert_eq!(boss.srd_page.as_deref(), Some("p. 290"));

        let blink = get("blink_dog");
        assert!(blink.teleport && !blink.tree_stride);
        assert_eq!(blink.srd_page.as_deref(), Some("p. 266"));

        let golem = get("flesh_golem");
        assert!(golem.aversion_to_fire && golem.berserk && golem.magic_resistance);
        assert_eq!(golem.min_rule_version, 37);
        assert_eq!(golem.srd_page.as_deref(), Some("p. 285"));

        // Unified SpellGrant on Warlock Pact Magic (PerShortRest)
        let cassian = get("cassian_l5");
        assert!(cassian.spell_grants.iter().any(|g| matches!(g.kind, SpellGrantKind::PerShortRest(n) if n > 0)));
    }

    #[test]
    fn sleep_2024_predicate_respects_trance_and_exhaustion_immunity() {
        let pool = ContentPool::global();
        let skeleton = &pool.templates[pool.tid("skeleton").unwrap() as usize];
        let goblin = &pool.templates[pool.tid("goblin_warrior").unwrap() as usize];
        assert!(is_sleep_2024_immune(skeleton, 37), "Skeleton has Exhaustion immunity");
        assert!(!is_sleep_2024_immune(goblin, 37), "Goblin Warrior is susceptible to Sleep");
    }
}

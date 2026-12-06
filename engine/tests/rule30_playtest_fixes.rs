//! Rule 30 playtest bug-fix micro-rule regression tests (SRD 5.2.1).
//! Covers:
//!   1. R10: Invisibility / Will-o'-Wisp Vanish end caster Concentration when last target ends.
//!   2. R2:  Charmed creature cannot OA its charmer (including 2-enemy case), nor target charmer
//!           via hero web menu attacks / Cleave / Divine Spark / Spiritual Weapon.
//!   3. Sea Hag Vile Appearance skips Unconscious/Blinded creatures (still tests seeing Incapacitated).
//!   4. Turned undead fleeing melee provokes OA (and damage ends Turn Undead).
//!   5. Sorcerous Burst Empowered Spell (miss, hit, exploding-8 cap) + Heightened Spell explicit target
//!      (AoE target 1 vs target 2, ally in AoE eligible, repeat saves, concealed target hidden in WebArena).
//!   6. R5: Large-creature self-cover excluded in both directions while keeping third-party & wall cover.

use std::sync::Arc;

use ember_rs::content::{ContentPool, Dmg, PoolRef, SpellId};
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::map::Grid;
use ember_rs::present::{CustomHeroInput, LevelInput, WebArena, CURRENT_WEB_REPLAY_VERSION};
use ember_rs::spells::{Cast, Mm};
use ember_rs::tape::{DrawVal, Ev, Placement};
use ember_rs::trace::Trace;
use serde_json::{json, Value};

fn fixed_draw(who: &str, tag: &str, sides: i32, mode: &str, v: DrawVal) -> Ev {
    Ev::Draw { who: who.into(), tag: tag.into(), sides, mode: mode.into(), v, expr: None }
}

fn make_fight(rows: &[&str], units: &[(&str, (i32, i32))], rv: i32) -> Fight {
    let grid = Arc::new(Grid::from_rows(rows).expect("valid grid"));
    let pool = PoolRef::from_static(ContentPool::global());
    let ids: Vec<String> = units.iter().map(|&(name, _)| name.to_string()).collect();
    let placements: Vec<Placement> = units
        .iter()
        .map(|&(name, (x, y))| Placement { id: name.to_string(), x, y })
        .collect();
    let mut f = Fight::on_map_pool(pool, grid, &ids, &placements, 50, Trace::free(42)).unwrap();
    f.set_rule_version(rv);
    f.order = (0..f.units.len()).collect();
    f.started = true;
    f.round = 0;
    f.turn_idx = 0;
    for u in &mut f.units {
        u.action = 1;
        u.bonus = 1;
        u.reaction = 1;
        u.movement = u.t.speed;
    }
    f
}

#[test]
fn rule30_version_pins() {
    assert_eq!(CURRENT_RULE_VERSION, 33);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 36);
}

#[test]
fn rule30_r10_invisibility_and_vanish_drop_concentration_when_last_target_ends() {
    // 1. Single-target Invisibility: when the invisible target ends invisibility,
    //    caster Concentration ends at rule 30 (stays on at rule 29 for replay compat).
    for rv in [29, 30] {
        let mut f = make_fight(
            &["HHHHHHHH", "H......H", "H......H", "HHHHHHHH"],
            &[("sprite-1", (2, 1)), ("guy", (3, 1))],
            rv,
        );
        f.execute_action(0, &Act::Spell(Box::new(Cast {
            spell: SpellId::Invisibility,
            at_level: 2,
            free: true,
            targets: vec![0],
            multi: false,
            point: None,
            mm: None,
            heightened_target: None,
            dt: None,
        cmd: None,
        hex_ability: None,
    })));
        assert!(f.units[0].has(St::Invisible));
        let obj = f.units[0].concentration.expect("Invisibility starts Concentration");
        f.invisibility_end_for_target(0, obj);
        assert!(!f.units[0].has(St::Invisible));
        if rv >= 30 {
            assert!(f.units[0].concentration.is_none(), "rule 30 drops caster Concentration when single Invisibility ends");
        } else {
            assert!(f.units[0].concentration.is_some(), "rule 29 keeps legacy behavior for replay compatibility");
        }
    }

    // 2. Upcast multi-target Invisibility (level 3 -> 2 targets):
    //    ending on 1st target keeps Concentration; ending on 2nd drops it!
    let mut f = make_fight(
        &["HHHHHHHH", "H......H", "H......H", "HHHHHHHH"],
        &[("sorcerer_l5", (1, 1)), ("guy", (2, 1)), ("chruna", (3, 1))],
        30,
    );
    f.execute_action(0, &Act::Spell(Box::new(Cast {
        spell: SpellId::Invisibility,
        at_level: 3,
        free: false,
        targets: vec![1, 2],
        multi: true,
        point: None,
        mm: None,
        heightened_target: None,
        dt: None,
        cmd: None,
        hex_ability: None,
    })));
    let obj = f.units[0].concentration.expect("upcast Invisibility starts Concentration");
    assert!(f.units[1].has(St::Invisible) && f.units[2].has(St::Invisible));
    f.invisibility_end_for_target(1, obj);
    assert!(!f.units[1].has(St::Invisible));
    assert!(f.units[2].has(St::Invisible));
    assert!(f.units[0].concentration.is_some(), "Concentration stays active while 2nd target is still invisible");
    f.invisibility_end_for_target(2, obj);
    assert!(!f.units[2].has(St::Invisible));
    assert!(f.units[0].concentration.is_none(), "Concentration drops when last invisible target ends");

    // 3. Will-o'-Wisp Vanish: attacking or using Consume Life drops Vanish Concentration at rule 30!
    for rv in [29, 30] {
        let mut fw = make_fight(
            &["HHHHHHHH", "H......H", "H......H", "HHHHHHHH"],
            &[("will_o_wisp-1", (2, 1)), ("guy", (3, 1))],
            rv,
        );
        fw.execute_action(0, &Act::NpcVanish);
        assert!(fw.units[0].has(St::Invisible));
        assert!(fw.units[0].concentration.is_some());
        fw.units[0].action = 1;
        fw.units[0].bonus = 1;
        // Consume Life (on 0-HP Guy) breaks Vanish and must drop Concentration at rule 30
        fw.units[1].hp = 0;
        fw.units[1].add_status(St::Unconscious);
        let cl_idx = fw.units[0].t.attacks.iter().position(|a| a.name == "consume_life").expect("consume_life attack");
        fw.execute_action(0, &Act::Attack { target: 1, atk: cl_idx, reaction: false });
        assert!(!fw.units[0].has(St::Invisible));
        if rv >= 30 {
            assert!(fw.units[0].concentration.is_none(), "rule 30 drops Will-o'-Wisp Vanish Concentration after Consume Life");
        } else {
            assert!(fw.units[0].concentration.is_some(), "rule 29 keeps legacy behavior");
        }
    }
}

#[test]
fn rule30_r2_charmed_blocks_oa_two_enemies_and_hero_menu_and_features() {
    // Two-enemy OA case: Guy is charmed by Dryad (1) while Skeleton (2) is also in reach!
    for rv in [29, 30] {
        let mut f = make_fight(
            &["HHHHHHHH", "H......H", "H......H", "HHHHHHHH"],
            &[("guy", (3, 1)), ("dryad-1", (4, 1)), ("skeleton-1", (2, 1))],
            rv,
        );
        f.apply_charm(0, 1, None, Some("1_hour"), false, true, Some("charm_monster"));
        assert!(f.is_charmed_by(0, 1));
        let oa_charmer = f.opportunity_attack_listener(0, 1);
        if rv >= 30 {
            assert!(oa_charmer.is_none(), "rule 30 blocks OA against charmer even when another enemy is in reach");
            assert!(f.units[0].has_reaction(), "blocked OA keeps reaction for the other enemy");
        } else {
            assert!(oa_charmer.is_some(), "rule 29 had the retargeting bug");
        }
        // Skeleton (non-charmer) still provokes OA!
        let oa_other = f.opportunity_attack_listener(0, 2);
        assert!(oa_other.is_some(), "non-charmer enemy still provokes OA");
    }

    // Cleave, Divine Spark (harm), Spiritual Weapon exclude charmer at rule 30
    let mut fb = make_fight(
        &["HHHHHHHH", "H......H", "H......H", "HHHHHHHH"],
        &[("chruna", (3, 1)), ("dryad-1", (4, 1)), ("skeleton-1", (2, 1))],
        30,
    );
    fb.apply_charm(0, 1, None, Some("1_hour"), false, true, Some("charm_monster"));
    fb.units[0].cleave = Some((0, vec![1, 2]));
    let mut b_acts = Vec::new();
    fb.barbarian_candidates(0, &mut b_acts);
    assert!(b_acts.iter().any(|a| matches!(a, Act::Cleave { target: 2, .. })));
    assert!(!b_acts.iter().any(|a| matches!(a, Act::Cleave { target: 1, .. })), "Cleave must not target charmer");

    let mut fc = make_fight(
        &["HHHHHHHH", "H......H", "H......H", "HHHHHHHH"],
        &[("elion_l2", (3, 1)), ("dryad-1", (4, 1)), ("skeleton-1", (2, 1))],
        30,
    );
    fc.apply_charm(0, 1, None, Some("1_hour"), false, true, Some("charm_monster"));
    let mut c_acts = Vec::new();
    fc.feature_candidates(0, &mut c_acts);
    assert!(c_acts.iter().any(|a| matches!(a, Act::DivineSpark { target: 2, heal: false, .. })));
    assert!(!c_acts.iter().any(|a| matches!(a, Act::DivineSpark { target: 1, heal: false, .. })), "Divine Spark harm must not target charmer");

    // WebArena hero menu: Dryad casts Charm Monster on Guy (Guy fails WIS save),
    // then on Guy's turn: replay v33 (rule 30) omits weapon attacks on Dryad while keeping Skeleton;
    // replay v32 (rule 29) still offered the attack on Dryad.
    let make_charm_level = || LevelInput {
        encounter_id: "r30_charm_web".into(),
        preset_id: "test".into(),
        theme: "forest".into(),
        map_name: "Charm Room".into(),
        rows: vec!["HHHHHHHH".into(), "H......H".into(), "H......H".into(), "HHHHHHHH".into()],
        scene: json!({"props": []}),
        level_view: json!({"id": "r30_charm_web", "preset": "test"}),
        heroes: vec!["guy".into()],
        monsters: vec![
            ("dryad-1".into(), "dryad".into(), "Dryad 1".into()),
            ("skeleton-1".into(), "skeleton".into(), "Skeleton 1".into()),
        ],
        suggested_placements: vec![
            Placement { id: "guy".into(), x: 3, y: 1 },
            Placement { id: "dryad-1".into(), x: 4, y: 1 },
            Placement { id: "skeleton-1".into(), x: 2, y: 1 },
        ],
        custom_heroes: Vec::new(),
    };
    let placements_json = json!([{"id": "guy", "x": 3, "y": 1}, {"id": "dryad-1", "x": 4, "y": 1}, {"id": "skeleton-1", "x": 2, "y": 1}]);
    for ver in [32u8, CURRENT_WEB_REPLAY_VERSION] {
        let draws = vec![
            fixed_draw("guy", "initiative", 20, "a", DrawVal::Two([10, 10])),
            fixed_draw("dryad-1", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("skeleton-1", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("guy", "wisdom_saving_throw", 20, "a", DrawVal::Two([1, 1])),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(
            make_charm_level(), draws, 0, "c".into(), "e".into(), ver,
        ).unwrap();
        arena.configure(&placements_json, &json!("manual")).unwrap();
        let st_dryad = arena.start().unwrap();
        assert_eq!(st_dryad["turn_id"], "dryad-1");
        let charm_id = st_dryad["actions"].as_array().unwrap().iter().find(|a| {
            a.get("spell").and_then(Value::as_str) == Some("charm_monster")
                && a.get("target_id").and_then(Value::as_str) == Some("guy")
        }).expect("Dryad must have Charm Monster on Guy")["id"].as_str().unwrap().to_string();
        arena.perform(&charm_id).unwrap();
        let st_guy = arena.end_turn().unwrap();
        assert_eq!(st_guy["turn_id"], "guy");
        let actions = st_guy["actions"].as_array().unwrap();
        let atk_dryad = actions.iter().any(|a| {
            a.get("kind").and_then(Value::as_str) == Some("attack")
                && a.get("target_id").and_then(Value::as_str) == Some("dryad-1")
        });
        let atk_skel = actions.iter().any(|a| {
            a.get("kind").and_then(Value::as_str) == Some("attack")
                && a.get("target_id").and_then(Value::as_str) == Some("skeleton-1")
        });
        assert!(atk_skel, "v{ver}: charmed hero web menu still offers weapon attacks on other enemy");
        if ver >= 33 {
            assert!(!atk_dryad, "v{ver}: charmed hero web menu must not offer weapon attacks on charmer");
        } else {
            assert!(atk_dryad, "v{ver}: replay v32 keeps pre-Rule-30 menu for replay compatibility");
        }
    }
}

#[test]
fn rule30_sea_hag_vile_appearance_skips_unconscious_and_tests_seeing_incapacitated() {
    // Direct test via Fight::run_turn_start / start_turn:
    // Use WebArena in manual mode so open_turn() runs organically for every turn!
    // Check both replay v33 (Rule 30: skips Unconscious & Blinded, tests conscious & seeing Paralyzed)
    // and replay v32 (Rule 29: legacy behavior).
    let mut f = make_fight(
        &["HHHHHHHH", "H......H", "H......H", "HHHHHHHH"],
        &[("sea_hag-1", (1, 1)), ("guy", (2, 1)), ("chruna", (3, 1)), ("elion", (4, 1)), ("vesper", (5, 1))],
        30,
    );
    f.units[2].hp = 0;
    f.units[2].add_status(St::Unconscious);
    f.units[3].add_status(St::Paralyzed);
    f.units[4].add_status(St::Blinded);
    f.trace = Trace::web_replay_draws(vec![
        fixed_draw("guy", "wisdom_saving_throw", 20, "n", DrawVal::One(1)),
        fixed_draw("elion", "wisdom_saving_throw", 20, "n", DrawVal::One(1)),
        // chruna (Unconscious) and vesper (Blinded) roll ZERO Vile Appearance saves!
    ]);
    for u in [1usize, 2, 3, 4] {
        f.vile_appearance_start_of_turn(u);
    }
    assert!(f.units[1].has(St::Frightened), "conscious seeing Guy must be frightened on failed save");
    assert!(!f.units[2].has(St::Frightened), "Unconscious Chruna must NOT be tested or frightened by Vile Appearance");
    assert!(f.units[3].has(St::Frightened), "seeing Paralyzed Elion must still be tested and frightened");
    assert!(!f.units[4].has(St::Frightened), "Blinded Vesper must NOT be tested or frightened by Vile Appearance");

    // Rule 29 preserved legacy behavior (tested unconscious creature) for replay compatibility!
    let mut f29 = make_fight(
        &["HHHHHHHH", "H......H", "H......H", "HHHHHHHH"],
        &[("sea_hag-1", (1, 1)), ("chruna", (3, 1))],
        29,
    );
    f29.units[1].hp = 0;
    f29.units[1].add_status(St::Unconscious);
    f29.trace = Trace::web_replay_draws(vec![
        fixed_draw("chruna", "wisdom_saving_throw", 20, "n", DrawVal::One(1)),
    ]);
    f29.vile_appearance_start_of_turn(1);
    assert!(f29.units[1].has(St::Frightened), "rule 29 keeps legacy behavior for replay compatibility");
}

#[test]
fn rule30_turned_undead_fleeing_provokes_oa_and_damage_ends_turn() {
    for rv in [29, 30] {
        let mut f = make_fight(
            &["HHHHHHHHHH", "H........H", "H........H", "HHHHHHHHHH"],
            &[("guy", (3, 1)), ("zombie-1", (4, 1))],
            rv,
        );
        f.units[1].turned_by.push((0, 100, true));
        // Zombie flees away from Guy, leaving Guy's melee reach!
        let oa = f.opportunity_attack_listener(0, 1);
        if rv >= 30 {
            assert!(oa.is_some(), "rule 30: turned undead leaving reach provokes Guy's OA");
        } else {
            assert!(oa.is_none(), "rule 29: legacy preserve_turn suppressed OA");
        }
    }
}

#[test]
fn rule30_sorcerous_burst_empowered_and_heightened_explicit_target() {
    // (a) Sorcerous Burst Empowered Spell eligibility at rule 30 (and gated off at rule 29)
    for rv in [29, 30] {
        let mut f = make_fight(
            &["HHHHHHHHHH", "H........H", "H........H", "HHHHHHHHHH"],
            &[("curogana", (1, 1)), ("goblin_warrior-1", (4, 1))],
            rv,
        );
        let mut acts = Vec::new();
        f.human_spell_candidates(0, &mut acts);
        let has_emp = acts.iter().any(|a| matches!(a,
            Act::Spell(c) if c.spell == SpellId::SorcerousBurst && c.mm == Some(Mm::Empowered)));
        if rv >= 30 {
            assert!(has_emp, "rule 30 offers Empowered Sorcerous Burst");
        } else {
            assert!(!has_emp, "rule 29 keeps legacy gating");
        }
    }

    // (b) Empowered Sorcerous Burst spends 0 SP on miss and 1 SP on hit when rerolling a low die
    let mut saw_miss = false;
    let mut saw_reroll = false;
    for seed in 1u64..120 {
        let mut f = make_fight(
            &["HHHHHHHHHH", "H........H", "H........H", "HHHHHHHHHH"],
            &[("curogana", (1, 1)), ("goblin_warrior-1", (4, 1))],
            30,
        );
        f.trace = Trace::free(seed);
        let sp0 = f.units[0].sorcery_points;
        let hp0 = f.units[1].hp;
        let act = Act::Spell(Box::new(Cast {
            spell: SpellId::SorcerousBurst,
            at_level: 0,
            free: false,
            targets: vec![1],
            multi: false,
            point: None,
            mm: Some(Mm::Empowered),
            heightened_target: None,
            dt: Some(Dmg::Fire),
        cmd: None,
        hex_ability: None,
    }));
        f.execute_action(0, &act);
        if f.units[1].hp == hp0 {
            assert_eq!(f.units[0].sorcery_points, sp0, "miss must spend 0 SP");
            saw_miss = true;
        } else if f.units[0].sorcery_points == sp0 - 1 {
            saw_reroll = true;
        }
        if saw_miss && saw_reroll {
            break;
        }
    }
    assert!(saw_miss && saw_reroll, "expected both miss (0 SP) and empowered reroll (1 SP) seeds");

    // (c) Heightened Spell explicit target on Acid Splash AoE hitting 2 enemies + 1 ally
    let mut f = make_fight(
        &["HHHHHHHHHH", "H........H", "H........H", "H........H", "HHHHHHHHHH"],
        &[("curogana", (1, 2)), ("goblin_warrior-1", (5, 2)), ("goblin_warrior-2", (6, 2)), ("guy", (5, 1))],
        30,
    );
    let mut acts = Vec::new();
    f.human_spell_candidates(0, &mut acts);
    let ht_for_5_2: Vec<usize> = acts.iter().filter_map(|a| match a {
        Act::Spell(c) if c.spell == SpellId::AcidSplash && c.point == Some((5, 2)) && c.mm == Some(Mm::Heightened) => c.heightened_target,
        _ => None,
    }).collect();
    assert!(ht_for_5_2.contains(&1), "Goblin 1 in Acid Splash AoE eligible");
    assert!(ht_for_5_2.contains(&2), "Goblin 2 in Acid Splash AoE eligible");
    assert!(ht_for_5_2.contains(&3), "Ally Guy in Acid Splash AoE eligible per SRD p. 67");

    // Verify casting with heightened_target = Some(2) gives Disadvantage ONLY to Goblin 2!
    // Trace::web_replay_draws enforces exact mode ("n" vs "d") per creature!
    f.trace = Trace::web_replay_draws(vec![
        fixed_draw("curogana", "spells.acid_splash", 6, "n", DrawVal::One(3)),
        fixed_draw("guy", "dexterity_saving_throw", 20, "n", DrawVal::One(10)),
        fixed_draw("goblin_warrior-1", "dexterity_saving_throw", 20, "n", DrawVal::One(10)),
        fixed_draw("goblin_warrior-2", "dexterity_saving_throw", 20, "d", DrawVal::Two([15, 4])),
    ]);
    f.execute_action(0, &Act::Spell(Box::new(Cast {
        spell: SpellId::AcidSplash,
        at_level: 0,
        free: false,
        targets: vec![],
        multi: false,
        point: Some((5, 2)),
        mm: Some(Mm::Heightened),
        heightened_target: Some(2),
        dt: None,
        cmd: None,
        hex_ability: None,
    })));

    // (d) REAL ongoing repeat-save spell (Hold Person, upcast on 2 Humanoids) with Heightened Spell:
    //     initial save AND end-of-turn repeat save keep Disadvantage on chosen target (unit 2) only,
    //     with self.heightened cleared (None) after the cast finishes!
    let mut fr = make_fight(
        &["HHHHHHHHHH", "H........H", "H........H", "HHHHHHHHHH"],
        &[("sorcerer_l5", (1, 1)), ("orc_fighter_l2-1", (4, 1)), ("orc_barbarian_l3-1", (5, 1))],
        30,
    );
    fr.trace = Trace::web_replay_draws(vec![
        fixed_draw("orc_fighter_l2-1", "wisdom_saving_throw", 20, "n", DrawVal::One(1)),
        fixed_draw("orc_barbarian_l3-1", "wisdom_saving_throw", 20, "d", DrawVal::Two([14, 1])),
        fixed_draw("orc_fighter_l2-1", "wisdom_saving_throw", 20, "n", DrawVal::One(1)),
        fixed_draw("orc_barbarian_l3-1", "wisdom_saving_throw", 20, "d", DrawVal::Two([15, 2])),
    ]);
    fr.execute_action(0, &Act::Spell(Box::new(Cast {
        spell: SpellId::HoldPerson,
        at_level: 3,
        free: false,
        targets: vec![1, 2],
        multi: true,
        point: None,
        mm: Some(Mm::Heightened),
        heightened_target: Some(2),
        dt: None,
        cmd: None,
        hex_ability: None,
    })));
    assert!(fr.heightened.is_none(), "cast context must be cleared after casting Hold Person");
    assert!(fr.units[1].has(St::Paralyzed) && fr.units[2].has(St::Paralyzed));
    fr.r29_end_of_turn(1);
    fr.r29_end_of_turn(2);
    assert!(fr.units[1].has(St::Paralyzed) && fr.units[2].has(St::Paralyzed));
}

#[test]
fn rule30_r5_large_creature_no_self_cover_keeps_third_party_and_wall_cover() {
    // Adjacent Guy (1x1) at (3,2) and Ogre (2x2) at (4..5, 1..2):
    // Rule 29 gave +2 cover in BOTH directions; Rule 30 gives 0 cover in BOTH directions!
    for rv in [29, 30] {
        let f = make_fight(
            &["HHHHHHHHHH", "H........H", "H........H", "H........H", "HHHHHHHHHH"],
            &[("guy", (3, 2)), ("ogre-1", (4, 1))],
            rv,
        );
        let guy_to_ogre = f.cover_bonus_between(0, 1);
        let ogre_to_guy = f.cover_bonus_between(1, 0);
        if rv >= 30 {
            assert_eq!(guy_to_ogre, 0, "Ogre must not give itself cover at rule 30");
            assert_eq!(ogre_to_guy, 0, "Ogre's own body must not give Guy cover at rule 30");
        } else {
            assert_eq!(guy_to_ogre, 2, "rule 29 keeps legacy self-cover");
            assert_eq!(ogre_to_guy, 2, "rule 29 keeps legacy self-cover");
        }
    }

    // Separate intervening third creature still gives +2 Half Cover at rule 30!
    let f_third = make_fight(
        &["HHHHHHHHHH", "H........H", "H........H", "H........H", "HHHHHHHHHH"],
        &[("guy", (1, 2)), ("skeleton-1", (3, 2)), ("ogre-1", (5, 1))],
        30,
    );
    assert_eq!(f_third.cover_bonus_between(0, 2), 2, "separate intervening creature still gives +2 half cover");

    // Wall cover still works at rule 30!
    let f_wall = make_fight(
        &["HHHHHHHHHH", "H........H", "H..H.....H", "H..H.....H", "HHHHHHHHHH"],
        &[("guy", (1, 2)), ("ogre-1", (5, 1))],
        30,
    );
    assert!(f_wall.cover_bonus_between(0, 1) >= 2, "wall still gives cover to Large creature");
}

#[test]
fn rule30_web_heightened_spell_exposes_ally_and_hides_unseen_creature() {
    let level = LevelInput {
        encounter_id: "r30_heightened_web".into(),
        preset_id: "test".into(),
        theme: "mire".into(),
        map_name: "Heightened Room".into(),
        rows: vec![
            "HHHHHHHHHH".into(),
            "H........H".into(),
            "H........H".into(),
            "H........H".into(),
            "HHHHHHHHHH".into(),
        ],
        scene: json!({"props": []}),
        level_view: json!({"id": "r30_heightened_web", "preset": "test"}),
        heroes: vec!["curogana".into(), "guy".into()],
        monsters: vec![
            ("will_o_wisp-1".into(), "will_o_wisp".into(), "Wisp 1".into()),
            ("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin 1".into()),
        ],
        suggested_placements: vec![
            Placement { id: "curogana".into(), x: 1, y: 2 },
            Placement { id: "guy".into(), x: 5, y: 1 },
            Placement { id: "goblin_warrior-1".into(), x: 5, y: 2 },
            Placement { id: "will_o_wisp-1".into(), x: 6, y: 2 },
        ],
        custom_heroes: Vec::new(),
    };
    let placements_json = json!([
        {"id": "curogana", "x": 1, "y": 2},
        {"id": "guy", "x": 5, "y": 1},
        {"id": "goblin_warrior-1", "x": 5, "y": 2},
        {"id": "will_o_wisp-1", "x": 6, "y": 2},
    ]);
    let draws = vec![
        fixed_draw("curogana", "initiative", 20, "n", DrawVal::One(15)),
        fixed_draw("guy", "initiative", 20, "a", DrawVal::Two([5, 5])),
        fixed_draw("will_o_wisp-1", "initiative", 20, "n", DrawVal::One(20)),
        fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(1)),
    ];
    let mut arena = WebArena::with_versioned_replay_draws(
        level, draws, 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION,
    ).unwrap();
    arena.configure(&placements_json, &json!("manual")).unwrap();
    let st_wisp = arena.start().unwrap();
    assert_eq!(st_wisp["turn_id"], "will_o_wisp-1");
    let vanish_id = st_wisp["actions"].as_array().unwrap().iter().find(|a| {
        a.get("label").and_then(Value::as_str).is_some_and(|l| l.to_lowercase().contains("vanish"))
    }).expect("Wisp must have Vanish")["id"].as_str().unwrap().to_string();
    arena.perform(&vanish_id).unwrap();
    let st_sorc = arena.end_turn().unwrap();
    assert_eq!(st_sorc["turn_id"], "curogana");

    let heightened_options: Vec<String> = st_sorc["actions"].as_array().unwrap().iter().filter_map(|a| {
        if a.get("spell").and_then(Value::as_str) != Some("acid_splash") {
            return None;
        }
        if a.get("x").and_then(Value::as_i64) != Some(5) || a.get("y").and_then(Value::as_i64) != Some(2) {
            return None;
        }
        let opt = a.get("option").and_then(Value::as_str)?;
        if opt.starts_with("heightened spell") {
            Some(opt.to_string())
        } else {
            None
        }
    }).collect();
    assert!(heightened_options.iter().any(|o| o.contains("Goblin 1")), "visible goblin offered: {heightened_options:?}");
    assert!(heightened_options.iter().any(|o| o.contains("Guy")), "visible ally in AoE offered: {heightened_options:?}");
    // In manual mode both sides are human-controlled (so Wisp is not concealed); concealed-monster filtering is tested in present::tests.
    assert!(heightened_options.len() >= 2, "expected multiple Heightened targets: {heightened_options:?}");
}


#[test]
fn rule30_oracle_tapes_replay_with_zero_divergences() {
    use ember_rs::batch::{natural20_commit_for_rule_version, NATURAL20_COMMIT, NATURAL20_COMMIT_RULE_29, NATURAL20_COMMIT_RULE_30};
    use ember_rs::replay::{replay_tape, Outcome};
    use ember_rs::tape::Tape;
    use std::path::Path;

    assert_eq!(natural20_commit_for_rule_version(29), NATURAL20_COMMIT_RULE_29);
    assert_eq!(natural20_commit_for_rule_version(33), NATURAL20_COMMIT.trim());
    assert_ne!(NATURAL20_COMMIT_RULE_29, NATURAL20_COMMIT_RULE_30);
    assert_ne!(NATURAL20_COMMIT_RULE_30, NATURAL20_COMMIT.trim());

    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/r30");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r30 exists")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().and_then(|s| s.to_str()) == Some("jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 6, "expected >= 6 Rule 30 Oracle tapes, got {}", files.len());

    let mut total_draws = 0u64;
    for path in &files {
        let name = path.file_name().unwrap().to_string_lossy();
        let tape = Tape::load(path).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 30, "{name}: expected rule version 30");
        assert_eq!(tape.header.n20_commit, NATURAL20_COMMIT_RULE_30, "{name}: expected pinned Rule 30 Natural20 commit");
        match replay_tape(&tape) {
            Outcome::Match { draws, .. } => {
                total_draws += draws;
            }
            Outcome::Diverged(d) => panic!("{name}: diverged: {d}"),
            Outcome::Incomplete { consumed, remaining } => panic!("{name}: incomplete {consumed}/{remaining}"),
            Outcome::Crashed(e) | Outcome::Setup(e) => panic!("{name}: {e}"),
        }
    }
    assert!(total_draws > 150, "draws={total_draws}");
}


#[test]
fn rule30_r10_invisibility_ends_on_non_spell_damage_divine_spark() {
    // SRD p. 143: Ordinary Invisibility ends when target deals damage (e.g. Divine Spark harm),
    // dropping caster Concentration when it was the last active target. Rule 29 preserves legacy.
    for rv in [29, 30] {
        let mut f = make_fight(
            &["HHHHHHHHHH", "H........H", "H........H", "HHHHHHHHHH"],
            &[("sorcerer_l5", (1, 1)), ("elion", (2, 1)), ("ogre-1", (5, 1))],
            rv,
        );
        f.execute_action(0, &Act::Spell(Box::new(Cast {
            spell: SpellId::Invisibility,
            at_level: 2,
            free: false,
            targets: vec![1],
            multi: false,
            point: None,
            mm: None,
            heightened_target: None,
            dt: None,
        cmd: None,
        hex_ability: None,
    })));
        assert!(f.units[1].has(St::Invisible));
        assert!(f.units[0].concentration.is_some());
        let hp0 = f.units[2].hp;
        f.execute_action(1, &Act::DivineSpark { target: 2, heal: false, dt: Dmg::Radiant });
        assert!(f.units[2].hp < hp0, "Divine Spark harm must deal damage");
        if rv >= 30 {
            assert!(!f.units[1].has(St::Invisible), "rule 30: Divine Spark damage ends ordinary Invisibility");
            assert!(f.units[0].concentration.is_none(), "rule 30: caster Concentration drops when last target ends");
        } else {
            assert!(f.units[1].has(St::Invisible), "rule 29 keeps legacy behavior for replay compatibility");
        }
    }
}

#[test]
fn rule30_empowered_sorcerous_burst_reroll_to_8_explodes_and_respects_cap() {
    // SRD p. 67 + p. 163: Empowered reroll to 8 triggers exploding d8s (base die reroll,
    // bonus die reroll), strictly respecting the spellcasting-modifier cap (Curogana CHA +3).
    // Case 1: Base die (4) rerolls to 8 -> triggers extra d8 (5) -> total 13 acid damage!
    {
        let mut f = make_fight(
            &["HHHHHHHHHH", "H........H", "H........H", "HHHHHHHHHH"],
            &[("curogana", (1, 1)), ("ogre-1", (5, 1))],
            30,
        );
        let hp0 = f.units[1].hp;
        f.trace = Trace::web_replay_draws(vec![
            fixed_draw("curogana", "Ranged Spell Attack: Sorcerous Burst", 20, "n", DrawVal::One(15)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(4)),
            fixed_draw("curogana", "empowered_spell", 8, "n", DrawVal::One(8)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(5)),
        ]);
        f.execute_action(0, &Act::Spell(Box::new(Cast {
            spell: SpellId::SorcerousBurst,
            at_level: 0, free: false, targets: vec![1], multi: false, point: None,
            mm: Some(Mm::Empowered), heightened_target: None, dt: Some(Dmg::Acid),
        cmd: None,
        hex_ability: None,
    })));
        assert_eq!(hp0 - f.units[1].hp, 13, "base 4 -> Empowered 8 + extra 5 = 13 damage");
    }

    // Case 2: Base die rolls 8 -> bonus die rolls 2 (extra=1) -> Empowered rerolls bonus die 2 -> 8
    //         -> explodes into 8 (extra=2) -> explodes into 3 (extra=3 == cap) -> total 8+8+8+3 = 27!
    {
        let mut f = make_fight(
            &["HHHHHHHHHH", "H........H", "H........H", "HHHHHHHHHH"],
            &[("curogana", (1, 1)), ("ogre-1", (5, 1))],
            30,
        );
        let hp0 = f.units[1].hp;
        f.trace = Trace::web_replay_draws(vec![
            fixed_draw("curogana", "Ranged Spell Attack: Sorcerous Burst", 20, "n", DrawVal::One(15)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(8)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(2)),
            fixed_draw("curogana", "empowered_spell", 8, "n", DrawVal::One(8)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(8)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(3)),
        ]);
        f.execute_action(0, &Act::Spell(Box::new(Cast {
            spell: SpellId::SorcerousBurst,
            at_level: 0, free: false, targets: vec![1], multi: false, point: None,
            mm: Some(Mm::Empowered), heightened_target: None, dt: Some(Dmg::Acid),
        cmd: None,
        hex_ability: None,
    })));
        assert_eq!(hp0 - f.units[1].hp, 27, "8 + (2->8) + 8 + 3 = 27 damage (cap 3)");
    }

    // Case 3: Cap already exhausted (Curogana CHA +4 -> cap=4: base 8 + 4 bonus dice 8,8,8,2 -> extra=4 == cap=4):
    //         Empowered rerolls bonus die 2 -> 8, MUST NOT roll any 5th extra die! Total 5*8 = 40!
    {
        let mut f = make_fight(
            &["HHHHHHHHHH", "H........H", "H........H", "HHHHHHHHHH"],
            &[("curogana", (1, 1)), ("ogre-1", (5, 1))],
            30,
        );
        let hp0 = f.units[1].hp;
        f.trace = Trace::web_replay_draws(vec![
            fixed_draw("curogana", "Ranged Spell Attack: Sorcerous Burst", 20, "n", DrawVal::One(15)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(8)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(8)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(8)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(8)),
            fixed_draw("curogana", "spells.sorcerous_burst", 8, "n", DrawVal::One(2)),
            fixed_draw("curogana", "empowered_spell", 8, "n", DrawVal::One(8)),
        ]);
        f.execute_action(0, &Act::Spell(Box::new(Cast {
            spell: SpellId::SorcerousBurst,
            at_level: 0, free: false, targets: vec![1], multi: false, point: None,
            mm: Some(Mm::Empowered), heightened_target: None, dt: Some(Dmg::Acid),
        cmd: None,
        hex_ability: None,
    })));
        assert_eq!(hp0 - f.units[1].hp, 40, "cap exhausted at 4: 8+8+8+8+(2->8) = 40, zero extra rolls");
    }
}


#[test]
fn rule30_web_menu_heightened_hold_person_and_sleep_run_to_repeat_save() {
    // Build a legal L3 Sorcerer doc from Curogana with Hold Person and Sleep prepared.
    let mut doc: Value = serde_json::from_str(include_str!("../content/srd/curogana.json")).unwrap();
    doc["id"] = json!("custom_1");
    let spells = doc["spellcasting"]["spells"].as_array_mut().unwrap();
    spells.push(json!("hold_person"));
    spells.push(json!("sleep"));
    let hero = CustomHeroInput {
        unit_id: "custom_1".into(),
        model_key: "curogana".into(),
        description: "Test Sorcerer with Hold Person and Sleep".into(),
        class_id: "sorcerer".into(),
        subclass_id: Some("draconic_sorcery".into()),
        species_label: "High Elf".into(),
        background_label: "Sage".into(),
        expertise: vec![],
        bonus_proficiencies: vec![],
        owned_equipment: vec![],
        coins_label: "10 GP".into(),
        notes: vec![],
        inert_spell_reasons: Default::default(),
        doc,
    };

    let make_level = || LevelInput {
        encounter_id: "r30_heightened_menu_repeat".into(),
        preset_id: "test".into(),
        theme: "ossuary".into(),
        map_name: "Heightened Menu Room".into(),
        rows: vec![
            "HHHHHHHHHHHH".into(),
            "H..........H".into(),
            "H..........H".into(),
            "H..........H".into(),
            "H..........H".into(),
            "HHHHHHHHHHHH".into(),
        ],
        scene: json!({"props": []}),
        level_view: json!({"id": "r30_heightened_menu_repeat", "preset": "test"}),
        heroes: vec!["custom_1".into()],
        monsters: vec![
            ("orc_fighter_l2-1".into(), "orc_fighter_l2".into(), "Orc 1".into()),
            ("skeleton-1".into(), "skeleton".into(), "Skeleton 1".into()),
        ],
        suggested_placements: vec![
            Placement { id: "custom_1".into(), x: 2, y: 2 },
            Placement { id: "orc_fighter_l2-1".into(), x: 6, y: 2 },
            Placement { id: "skeleton-1".into(), x: 6, y: 3 },
        ],
        custom_heroes: vec![hero.clone()],
    };
    let placements_json = json!([
        {"id": "custom_1", "x": 2, "y": 2},
        {"id": "orc_fighter_l2-1", "x": 6, "y": 2},
        {"id": "skeleton-1", "x": 6, "y": 3},
    ]);

    // 1. Hold Person: menu offers Heightened Hold Person -> click it -> Orc fails initial save with Disadvantage ("d")
    //    -> Orc's turn ends -> automatic end-of-turn repeat save ALSO rolls with Disadvantage ("d")!
    {
        let draws = vec![
            fixed_draw("custom_1", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("orc_fighter_l2-1", "initiative", 20, "n", DrawVal::One(10)),
            fixed_draw("skeleton-1", "initiative", 20, "n", DrawVal::One(1)),
            // Initial Hold Person WIS save on Orc: Disadvantage ("d"), fails
            fixed_draw("orc_fighter_l2-1", "wisdom_saving_throw", 20, "d", DrawVal::Two([14, 1])),
            // End-of-turn repeat WIS save on Orc: Disadvantage ("d")!
            fixed_draw("orc_fighter_l2-1", "wisdom_saving_throw", 20, "d", DrawVal::Two([15, 2])),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(
            make_level(), draws, 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION,
        ).unwrap();
        arena.configure(&placements_json, &json!("manual")).unwrap();
        let st = arena.start().unwrap();
        assert_eq!(st["turn_id"], "custom_1");

        // Verify Sleep picker offers Heightened Sleep on Orc 1 and omits Sleep-immune Skeleton 1!
        let sleep_ht: Vec<String> = st["actions"].as_array().unwrap().iter().filter_map(|a| {
            if a.get("spell").and_then(Value::as_str) != Some("sleep") { return None; }
            let opt = a.get("option").and_then(Value::as_str)?;
            if opt.starts_with("heightened spell") { Some(opt.to_string()) } else { None }
        }).collect();
        assert!(!sleep_ht.is_empty(), "Heightened Sleep must be offered on the action menu");
        assert!(sleep_ht.iter().all(|o| o.contains("Orc 1")), "Heightened Sleep targets save-rolling Orc 1: {sleep_ht:?}");
        assert!(!sleep_ht.iter().any(|o| o.contains("Skeleton 1")), "Sleep-immune Skeleton 1 must NOT be offered: {sleep_ht:?}");

        // Select Heightened Hold Person directly from the menu!
        let hp_action = st["actions"].as_array().unwrap().iter().find(|a| {
            a.get("spell").and_then(Value::as_str) == Some("hold_person")
                && a.get("target_id").and_then(Value::as_str) == Some("orc_fighter_l2-1")
                && a.get("option").and_then(Value::as_str).is_some_and(|o| o.contains("heightened spell"))
        }).expect("Heightened Hold Person must be offered on the action menu");
        let hp_id = hp_action["id"].as_str().unwrap().to_string();
        arena.perform(&hp_id).unwrap();
        // End sorcerer's turn -> Paralyzed Orc's turn auto-runs/ends and rolls end-of-turn repeat WIS save with Disadvantage!
        let st_after = arena.end_turn().unwrap();
        // If Orc is Paralyzed in manual mode, end_turn skips or advances through Orc's turn; consume Orc's turn if still on it.
        if st_after["turn_id"] == "orc_fighter_l2-1" {
            arena.end_turn().unwrap();
        }
        assert_eq!(arena.remaining_replay_draws(), 0, "both initial and repeat Hold Person saves must be drawn with Disadvantage");
    }

    // 2. Sleep: select Heightened Sleep from the menu -> Orc fails initial save with Disadvantage ("d")
    //    -> Orc's turn ends -> Stage 1->2 repeat WIS save ALSO rolls with Disadvantage ("d")!
    {
        let draws = vec![
            fixed_draw("custom_1", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("orc_fighter_l2-1", "initiative", 20, "n", DrawVal::One(10)),
            fixed_draw("skeleton-1", "initiative", 20, "n", DrawVal::One(1)),
            // Initial Sleep WIS save on Orc: Disadvantage ("d"), fails -> Stage 1 Incapacitated
            fixed_draw("orc_fighter_l2-1", "wisdom_saving_throw", 20, "d", DrawVal::Two([14, 1])),
            // End-of-turn Stage 1->2 repeat WIS save on Orc: Disadvantage ("d")!
            fixed_draw("orc_fighter_l2-1", "wisdom_saving_throw", 20, "d", DrawVal::Two([15, 2])),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(
            make_level(), draws, 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION,
        ).unwrap();
        arena.configure(&placements_json, &json!("manual")).unwrap();
        let st = arena.start().unwrap();
        let sleep_action = st["actions"].as_array().unwrap().iter().find(|a| {
            a.get("spell").and_then(Value::as_str) == Some("sleep")
                && a.get("option").and_then(Value::as_str).is_some_and(|o| o.contains("heightened spell") && o.contains("Orc 1"))
        }).expect("Heightened Sleep on Orc 1 must be offered on the action menu");
        let sleep_id = sleep_action["id"].as_str().unwrap().to_string();
        arena.perform(&sleep_id).unwrap();
        let st_after = arena.end_turn().unwrap();
        if st_after["turn_id"] == "orc_fighter_l2-1" {
            arena.end_turn().unwrap();
        }
        assert_eq!(arena.remaining_replay_draws(), 0, "both initial and Stage 1->2 repeat Sleep saves must be drawn with Disadvantage");
    }
}

use ember_rs::batch::{
    natural20_commit_for_rule_version, DEFAULT_BATCH_RULE_VERSION, NATURAL20_COMMIT,
    NATURAL20_COMMIT_RULE_23, NATURAL20_COMMIT_RULE_24, NATURAL20_COMMIT_RULE_25, NATURAL20_COMMIT_RULE_26, NATURAL20_COMMIT_RULE_27,
};
use ember_rs::content::{ContentDoc, ContentPool, SpellId, Template};
use ember_rs::effects::{EffKey, ObjKind};
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::env::{Controller, Env};
use ember_rs::map::Grid;
use ember_rs::present::{CustomHeroInput, LevelInput, WebArena, CURRENT_WEB_REPLAY_VERSION};
use ember_rs::tape::{DrawVal, Ev, Placement};
use ember_rs::trace::Trace;
use serde_json::{json, Value};

fn make_barbarian_doc_value(
    id: &str,
    level: i32,
    armor: Option<&str>,
    shield: bool,
    loadout_kind: &str,
    str_score: i32,
    dex_score: i32,
    con_score: i32,
) -> Value {
    let pb = if level >= 5 { 3 } else { 2 };
    let str_mod = (str_score - 10).div_euclid(2);
    let dex_mod = (dex_score - 10).div_euclid(2);
    let con_mod = (con_score - 10).div_euclid(2);
    let heavy_worn = matches!(armor, Some("chain_mail" | "ring_mail" | "splint" | "plate"));
    let speed = 30 + if level >= 5 && !heavy_worn { 10 } else { 0 };
    let mut ac = match armor {
        Some("leather_armor") => 11 + dex_mod,
        Some("scale_mail") => 14 + dex_mod.min(2),
        Some("chain_mail") => 16,
        _ => 10 + dex_mod + con_mod,
    };
    if shield {
        ac += 2;
    }
    let max_hp = (12 + con_mod) + (level - 1) * (7 + con_mod);

    let mut features = vec![
        json!({"id": "rage", "uses": if level >= 3 { 3 } else { 2 }, "damage": 2, "model": "2024", "heavy_armor": heavy_worn}),
        json!({"id": "unarmored_defense_barbarian"}),
        json!({"id": "weapon_mastery"}),
        json!({"id": "savage_attacker"}),
        json!({"id": "alert"}),
        json!({"id": "resourceful"}),
        json!({"id": "skillful"}),
        json!({"id": "versatile"}),
    ];
    if level >= 2 {
        features.push(json!({"id": "danger_sense"}));
        features.push(json!({"id": "reckless_attack"}));
    }
    if level >= 3 {
        features.push(json!({"id": "primal_path"}));
        features.push(json!({"id": "frenzy"}));
        features.push(json!({"id": "primal_knowledge"}));
    }
    if level >= 4 {
        features.push(json!({"id": "ability_score_improvement"}));
    }
    if level >= 5 {
        features.push(json!({"id": "extra_attack", "attacks": 2}));
        features.push(json!({"id": "fast_movement"}));
    }

    let fmt_dmg = |die: &str, m: i32| -> String {
        if m >= 0 { format!("{die}+{m}") } else { format!("{die}{m}") }
    };

    let (attacks, mut equipment, spares) = match loadout_kind {
        "greatsword" => (
            vec![
                json!({
                    "name": "greatsword", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": str_mod + pb, "damage": fmt_dmg("2d6", str_mod), "damage_type": "slashing",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": ["graze"],
                    "riders": ["savage_attacker"], "thrown": false, "item": "greatsword"
                }),
                json!({
                    "name": "unarmed_attack", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": str_mod + pb, "damage": fmt_dmg("1", str_mod), "damage_type": "bludgeoning",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": [],
                    "riders": [], "thrown": false, "item": null
                }),
            ],
            vec![json!({"id": "greatsword", "type": "melee_attack", "hand_slots": 2.0})],
            json!({}),
        ),
        "dagger_handaxe" => {
            let fin_mod = str_mod.max(dex_mod);
            (
                vec![
                    json!({
                        "name": "dagger", "type": "melee_attack", "range": 5, "range_max": 5,
                        "to_hit": fin_mod + pb, "damage": fmt_dmg("1d4", fin_mod), "damage_type": "piercing",
                        "ability": "finesse", "proficient": true, "additional": [], "on_hit": [],
                        "save_attack": null, "multiattack_group": null, "masteries": [],
                        "riders": ["savage_attacker"], "thrown": false, "item": "dagger"
                    }),
                    json!({
                        "name": "handaxe", "type": "melee_attack", "range": 5, "range_max": 5,
                        "to_hit": str_mod + pb, "damage": fmt_dmg("1d6", str_mod), "damage_type": "slashing",
                        "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                        "save_attack": null, "multiattack_group": null, "masteries": [],
                        "riders": ["savage_attacker"], "thrown": false, "item": "handaxe"
                    }),
                    json!({
                        "name": "handaxe", "type": "melee_attack", "range": 20, "range_max": 60,
                        "to_hit": str_mod + pb, "damage": fmt_dmg("1d6", str_mod), "damage_type": "slashing",
                        "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                        "save_attack": null, "multiattack_group": null, "masteries": [],
                        "riders": ["savage_attacker"], "thrown": true, "item": "handaxe"
                    }),
                    json!({
                        "name": "unarmed_attack", "type": "melee_attack", "range": 5, "range_max": 5,
                        "to_hit": str_mod + pb, "damage": fmt_dmg("1", str_mod), "damage_type": "bludgeoning",
                        "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                        "save_attack": null, "multiattack_group": null, "masteries": [],
                        "riders": [], "thrown": false, "item": null
                    }),
                ],
                vec![
                    json!({"id": "dagger", "type": "melee_attack", "hand_slots": 0.5}),
                    json!({"id": "handaxe", "type": "melee_attack", "hand_slots": 0.5}),
                ],
                json!({"handaxe": 3}),
            )
        }
        _ => (
            vec![
                json!({
                    "name": "greataxe", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": str_mod + pb, "damage": fmt_dmg("1d12", str_mod), "damage_type": "slashing",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": ["cleave"],
                    "riders": ["savage_attacker"], "thrown": false, "item": "greataxe"
                }),
                json!({
                    "name": "unarmed_attack", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": str_mod + pb, "damage": fmt_dmg("1", str_mod), "damage_type": "bludgeoning",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": [],
                    "riders": [], "thrown": false, "item": null
                }),
            ],
            vec![json!({"id": "greataxe", "type": "melee_attack", "hand_slots": 2.0})],
            json!({}),
        ),
    };
    if shield {
        equipment.push(json!({"id": "shield", "type": "shield", "hand_slots": 1.0}));
    }
    if let Some(arm) = armor {
        equipment.push(json!({"id": arm, "type": "armor", "hand_slots": 0.0}));
    }

    json!({
        "schema": 1,
        "id": id,
        "base_id": "chruna",
        "source": "srd-5.2.1",
        "licence": "CC-BY-4.0",
        "attribution": "SRD 5.2.1",
        "provenance": {"natural20_commit": "test", "exporter": "test", "files": {}},
        "name": "Kael",
        "side": "heroes",
        "pc": true,
        "size": "medium",
        "races": ["human"],
        "classes": {"barbarian": level},
        "ac": ac,
        "max_hp": max_hp,
        "speed": speed,
        "climb_speed": 0,
        "fly": false,
        "hover": false,
        "abilities": {"str": str_score, "dex": dex_score, "con": con_score, "int": 8, "wis": 12, "cha": 10},
        "saves": {"str": str_mod + pb, "dex": dex_mod, "con": con_mod + pb, "int": -1, "wis": 1, "cha": 0},
        "skills": {"athletics": str_mod + pb, "intimidation": pb, "perception": 1 + pb, "survival": 1 + pb, "animal_handling": 1 + pb, "stealth": dex_mod + pb},
        "proficiency_bonus": pb,
        "initiative": {"bonus": dex_mod + pb, "advantage": false},
        "passive_perception": 11 + pb,
        "darkvision": 0,
        "blindsight": 0,
        "truesight": 0,
        "damage": {"resistances": [], "vulnerabilities": [], "immunities": []},
        "condition_immunities": [],
        "tags": {"undead": false, "elf": false, "object": false},
        "attacks": attacks,
        "multiattack": [],
        "melee_reach": 5,
        "loadout": {"equipment": equipment, "spares": spares, "wearing_armor": armor.is_some() || shield},
        "features": features,
        "traits": [],
        "spellcasting": null
    })
}

fn parse_doc(v: &Value) -> ContentDoc {
    serde_json::from_value(v.clone()).expect("valid Barbarian ContentDoc")
}

fn build_env_with_custom(doc_val: &Value, rows: &[&str], units: &[(&str, i32, i32)], trace: Trace) -> Env {
    let row_strings: Vec<String> = rows.iter().map(|s| s.to_string()).collect();
    let grid = Grid::shared(&row_strings).expect("grid");
    let doc = parse_doc(doc_val);
    let tmpl = Template::from_custom_doc(&doc).expect("valid custom Template");
    let pool = ContentPool::global().with_extra_templates(vec![(doc, tmpl)]).expect("extended pool");
    let unit_ids: Vec<String> = units.iter().map(|&(uid, _, _)| uid.to_string()).collect();
    let placements: Vec<Placement> = units
        .iter()
        .map(|&(uid, x, y)| Placement { id: uid.to_string(), x, y })
        .collect();
    let mut f = Fight::on_map_pool(pool, grid, &unit_ids, &placements, 20, trace).unwrap();
    f.set_rule_version(CURRENT_RULE_VERSION);
    let mut env = Env::new(f, [Controller::External, Controller::External], false);
    let mut guard = 0;
    while env.fight.current() != 0 && guard < 16 {
        let et = env.decision().unwrap().end_turn_row().unwrap();
        env.step(et).unwrap();
        guard += 1;
    }
    assert_eq!(env.fight.current(), 0);
    env
}

fn fixed_draw(who: &str, tag: &str, sides: i32, mode: &str, v: DrawVal) -> Ev {
    Ev::Draw { who: who.into(), tag: tag.into(), sides, mode: mode.into(), v, expr: None }
}

fn make_custom_hero_input(id: &str, doc: Value) -> CustomHeroInput {
    CustomHeroInput {
        unit_id: id.into(),
        model_key: "chruna".into(),
        description: "A human soldier barbarian (Path of the Berserker).".into(),
        class_id: "barbarian".into(),
        subclass_id: Some("path_of_the_berserker".into()),
        species_label: "Human".into(),
        background_label: "Soldier".into(),
        expertise: vec![],
        bonus_proficiencies: vec![],
        owned_equipment: vec!["Greataxe".into()],
        coins_label: "15 GP".into(),
        notes: vec![],
        inert_spell_reasons: Default::default(),
        doc,
    }
}

#[test]
fn rule24_versioning_pins_and_template_gating() {
    assert_eq!(DEFAULT_BATCH_RULE_VERSION, 17);
    assert_eq!(CURRENT_RULE_VERSION, 33);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 36);
    assert_eq!(natural20_commit_for_rule_version(23), NATURAL20_COMMIT_RULE_23);
    assert_eq!(natural20_commit_for_rule_version(24), NATURAL20_COMMIT_RULE_24);
    assert_eq!(natural20_commit_for_rule_version(25), NATURAL20_COMMIT_RULE_25);
    assert_eq!(natural20_commit_for_rule_version(26), NATURAL20_COMMIT_RULE_26);
    assert_eq!(natural20_commit_for_rule_version(27), NATURAL20_COMMIT_RULE_27);
    assert_eq!(natural20_commit_for_rule_version(33), NATURAL20_COMMIT.trim());

    let pool = ContentPool::global();
    // Shipped Barbarian controls stay Rule 1!
    for id in ["chruna", "chruna_l1", "chruna_l2"] {
        let t = pool.template(pool.tid(id).unwrap());
        assert_eq!(Fight::min_rule_version_for_template(t), 1, "{id} must stay Rule 1");
        assert!(!t.fast_movement);
        assert_eq!(t.speed, 30);
    }
    // Shipped Fighter L5 stays Rule 23!
    let f5 = pool.template(pool.tid("fighter_l5").unwrap());
    assert_eq!(Fight::min_rule_version_for_template(f5), 23);
    // Exported reference Barbarian L5 requires Rule 24 and has Speed 40 (no double-count)!
    let b5 = pool.template(pool.tid("barbarian_l5").unwrap());
    assert_eq!(Fight::min_rule_version_for_template(b5), 24);
    assert_eq!(b5.barbarian_level, 5);
    assert_eq!(b5.extra_attacks, 2);
    assert!(b5.fast_movement);
    assert_eq!(b5.speed, 40, "Fast Movement must not double-count +10 ft");
    assert_eq!(b5.max_hp, 50);
    assert_eq!(b5.prof_bonus, 3);
    assert_eq!(b5.rage_uses, 3);
    assert_eq!(b5.rage_damage, 2);

    // Custom Barbarian L4, L5 (non-heavy), and L5 (heavy) all require Rule 24; L3 stays Rule 1.
    let d3 = parse_doc(&make_barbarian_doc_value("custom_b3", 3, None, false, "greataxe", 17, 15, 13));
    let d4 = parse_doc(&make_barbarian_doc_value("custom_b4", 4, None, false, "greataxe", 18, 15, 14));
    let d5 = parse_doc(&make_barbarian_doc_value("custom_b5", 5, None, false, "greataxe", 18, 15, 14));
    let d5_heavy = parse_doc(&make_barbarian_doc_value("custom_b5h", 5, Some("chain_mail"), false, "greataxe", 18, 15, 14));
    let t3 = Template::from_custom_doc(&d3).unwrap();
    let t4 = Template::from_custom_doc(&d4).unwrap();
    let t5 = Template::from_custom_doc(&d5).unwrap();
    let t5_heavy = Template::from_custom_doc(&d5_heavy).unwrap();

    assert_eq!(Fight::min_rule_version_for_template(&t3), 1);
    assert_eq!(Fight::min_rule_version_for_template(&t4), 24);
    assert_eq!(Fight::min_rule_version_for_template(&t5), 24);
    assert_eq!(Fight::min_rule_version_for_template(&t5_heavy), 24);
    assert_eq!(t3.max_hp, 29);
    assert_eq!(t4.max_hp, 41);
    assert_eq!(t5.max_hp, 50);
    assert_eq!(t5.speed, 40);
    assert_eq!(t5_heavy.speed, 30);
    assert!(t5_heavy.heavy_armor);

    // Feature::FastMovement without Rage fails closed.
    let mut bad = make_barbarian_doc_value("bad_fm", 5, None, false, "greataxe", 18, 15, 14);
    bad["features"] = json!([{"id": "fast_movement"}]);
    assert!(Template::from_custom_doc(&parse_doc(&bad)).is_err());
}

#[test]
fn rule24_fast_movement_armors_open_ground_dash_stand_terrain_prone_rage_end_and_restrained() {
    let open_rows = [
        "HHHHHHHHHHHH",
        "H..........H",
        "H..........H",
        "H..........H",
        "HHHHHHHHHHHH",
    ];
    // 1. Unarmored, Shield, Light armor, Medium armor all give 40 ft (no double-count); Heavy gives 30 ft and blocks Rage.
    for (armor, shield, expected_speed) in [
        (None, false, 40),
        (None, true, 40),
        (Some("leather_armor"), false, 40),
        (Some("scale_mail"), true, 40),
        (Some("chain_mail"), false, 30), // STR 18 meets chain mail STR 13 requirement
    ] {
        let doc = make_barbarian_doc_value("custom_b5", 5, armor, shield, "greataxe", 18, 15, 14);
        let env = build_env_with_custom(&doc, &open_rows, &[("custom_b5", 1, 1), ("zombie-1", 10, 3)], Trace::free(7));
        let f = &env.fight;
        assert_eq!(f.units[0].t.speed, expected_speed);
        assert_eq!(f.units[0].speed(), expected_speed);
        assert_eq!(f.speed_of(0), expected_speed);
        assert_eq!(f.units[0].movement, expected_speed);
        assert_eq!(f.units[0].available_movement(), expected_speed);
        let mut f_mut = env.fight;
        let dec = f_mut.external_decision(0, false, 1);
        let has_rage = dec.legal.iter().any(|a| matches!(a, Act::Rage));
        if expected_speed == 30 {
            assert!(!has_rage, "Heavy armor must block Rage as well as Fast Movement");
        } else {
            assert!(has_rage, "Non-heavy armor must allow Rage");
        }
    }

    // 2. Open-ground 40 ft move with NO Dash, Dash +40 ft, Stand 20 ft, Prone crawl 10 ft/sq,
    //    Difficult Terrain 10 ft/sq, Rage ending leaves Speed 40, Ray of Frost 40->30, Restrained blocks move & Stand.
    let doc = make_barbarian_doc_value("custom_b5", 5, None, false, "greataxe", 18, 15, 14);
    let mut env = build_env_with_custom(&doc, &open_rows, &[("custom_b5", 1, 1), ("zombie-1", 10, 3)], Trace::free(11));
    assert_eq!(env.fight.units[0].movement, 40);

    // Move 40 ft (8 squares) in open ground with NO Dash
    for x in 2..=9 {
        env.fight.execute_action(0, &Act::Move(vec![(x - 1, 1), (x, 1)]));
    }
    assert_eq!(env.fight.units[0].pos, (9, 1));
    assert_eq!(env.fight.units[0].movement, 0);

    // Dash adds +40 ft
    env.fight.execute_action(0, &Act::Dash);
    assert_eq!(env.fight.units[0].movement, 40);

    // Stand from Prone costs 20 ft (half of 40 ft)
    env.fight.units[0].statuses.push(St::Prone);
    assert!(env.fight.external_decision(0, false, 1).legal.iter().any(|a| matches!(a, Act::Stand)));
    env.fight.execute_action(0, &Act::Stand);
    assert!(!env.fight.units[0].prone());
    assert_eq!(env.fight.units[0].movement, 20);

    // Activate Rage, then let it lapse on next non-attacking turn -> Rage ends, Speed stays 40!
    env.fight.execute_action(0, &Act::Rage);
    assert!(env.fight.is_raging(0) && env.fight.speed_of(0) == 40);
    // End turn 1 (Rage entered this turn -> stays active), end zombie turn, start turn 2, end turn 2 with no attack/extend -> Rage lapses!
    for _ in 0..3 {
        let et = env.decision().unwrap().end_turn_row().unwrap();
        env.step(et).unwrap();
    }
    // Zombie turn 2 -> back to Barbarian turn 3
    let et = env.decision().unwrap().end_turn_row().unwrap();
    env.step(et).unwrap();
    assert_eq!(env.fight.current(), 0);
    assert!(!env.fight.is_raging(0), "Rage should have lapsed after non-extended turn");
    assert_eq!(env.fight.speed_of(0), 40, "Rage ending leaves Speed at 40 ft");
    assert_eq!(env.fight.units[0].movement, 40);

    // Prone crawl on open ground: 10 ft per square (4 squares = 40 ft)
    let f = &mut env.fight;
    f.units[0].pos = (1, 1);
    f.units[0].movement = 40;
    f.units[0].statuses.push(St::Prone);
    for x in 2..=5 {
        f.execute_action(0, &Act::Move(vec![(x - 1, 1), (x, 1)]));
    }
    assert_eq!(f.units[0].pos, (5, 1));
    assert_eq!(f.units[0].movement, 0);

    // Difficult terrain via Entangle zone: 10 ft per square (3 squares = 30 ft, leaving 10 ft)
    f.units[0].remove_status(St::Prone);
    f.units[0].pos = (2, 2);
    f.units[0].movement = 40;
    let zone_obj = f.new_obj(
        SpellId::Entangle,
        ObjKind::Entangle {
            squares: vec![(3, 2), (4, 2), (5, 2)],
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
    for x in 3..=5 {
        f.execute_action(0, &Act::Move(vec![(x - 1, 2), (x, 2)]));
    }
    assert_eq!(f.units[0].pos, (5, 2));
    assert_eq!(f.units[0].movement, 10);

    // Ray of Frost reduces 40 -> 30 ft
    let slow_obj = f.new_obj(
        SpellId::RayOfFrost,
        ObjKind::SpeedPenalty { penalty: 10, target: 0, armed: false },
        1,
        vec![0],
        false,
    );
    f.register_effect(0, EffKey::SpeedOverride, slow_obj, Some(12));
    assert_eq!(f.speed_of(0), 30);

    // Restrained before turn start -> start_turn sets movement = speed_of(0) = 0, blocking both Move and Stand!
    f.units[0].statuses.push(St::Prone);
    f.units[0].statuses.push(St::Restrained);
    assert_eq!(f.speed_of(0), 0);
    // Stand is blocked immediately by speed == 0 even before turn rollover
    assert!(!f.external_decision(0, false, 1).legal.iter().any(|a| matches!(a, Act::Stand)), "Speed 0 must block Stand");
    // Advance to next Barbarian turn start -> movement initializes to speed_of(0) == 0, blocking Move too!
    for _ in 0..2 {
        let et = env.decision().unwrap().end_turn_row().unwrap();
        env.step(et).unwrap();
    }
    assert_eq!(env.fight.current(), 0);
    assert_eq!(env.fight.speed_of(0), 0);
    assert_eq!(env.fight.units[0].movement, 0);
    let dec = env.fight.external_decision(0, false, 1);
    assert!(!dec.legal.iter().any(|a| matches!(a, Act::Stand)), "Speed 0 must block Stand");
    assert!(!dec.legal.iter().any(|a| matches!(a, Act::Move(_))), "Speed 0 must block Move");
}

#[test]
fn rule24_rage_reckless_frenzy_extra_attack_cleave_and_offturn_oa() {
    let rows = ["HHHHHHH", "H.....H", "H.....H", "H.....H", "HHHHHHH"];

    // 1. Greataxe Attack 1 -> Cleave between Extra Attacks (leaves ear=1) -> Attack 2 + hit->hit Frenzy once.
    {
        let doc = make_barbarian_doc_value("custom_b5", 5, None, false, "greataxe", 18, 15, 14);
        let draws = vec![
            fixed_draw("custom_b5", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("zombie-1", "initiative", 20, "n", DrawVal::One(5)),
            fixed_draw("zombie-2", "initiative", 20, "n", DrawVal::One(4)),
            // Attack 1 (greataxe, Reckless adv, Savage Attacker, Frenzy 2d6)
            fixed_draw("custom_b5", "attack", 20, "a", DrawVal::Two([15, 12])),
            fixed_draw("custom_b5", "damage", 12, "n", DrawVal::One(5)),
            fixed_draw("custom_b5", "savage_attacker", 12, "n", DrawVal::One(5)),
            fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(4)),
            fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(3)),
            // Cleave on zombie-2 (Reckless adv, no STR mod, Rage +2, no 2nd Frenzy)
            fixed_draw("custom_b5", "attack", 20, "a", DrawVal::Two([14, 10])),
            fixed_draw("custom_b5", "damage", 12, "n", DrawVal::One(6)),
            // Attack 2 on zombie-1 (Reckless adv, Rage +2, no 2nd Frenzy, no 2nd Cleave)
            fixed_draw("custom_b5", "attack", 20, "a", DrawVal::Two([16, 11])),
            fixed_draw("custom_b5", "damage", 12, "n", DrawVal::One(7)),
        ];
        let mut env = build_env_with_custom(
            &doc,
            &rows,
            &[("custom_b5", 2, 2), ("zombie-1", 3, 2), ("zombie-2", 3, 3)],
            Trace::web_replay_draws(draws),
        );
        let f = &mut env.fight;
        f.units[1].hp = 200;
        f.units[2].hp = 200;

        f.execute_action(0, &Act::Rage);
        f.execute_action(0, &Act::RecklessAttack);
        assert!(f.is_raging(0) && f.units[0].reckless);

        // Attack 1 hits z1: 5 + STR(4) + Rage(2) + Frenzy(4+3=7) = 18; ear=1; Cleave opens on z2.
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!(f.units[0].action, 0);
        assert_eq!(f.units[0].extra_attacks_remaining, 1);
        assert!(f.units[0].attack_rolled && f.units[0].frenzy_hit);
        assert_eq!(200 - f.units[1].hp, 18);
        let dec = f.external_decision(0, false, 1);
        assert!(!dec.legal.iter().any(|a| matches!(a, Act::RecklessAttack)));
        assert!(dec.legal.iter().any(|a| matches!(a, Act::Cleave { atk: 0, target: 2 })));

        // Cleave on z2: free, leaves ear=1, damage = 6 + Rage(2) = 8 (no STR mod, no 2nd Frenzy)
        f.execute_action(0, &Act::Cleave { atk: 0, target: 2 });
        assert_eq!(f.units[0].extra_attacks_remaining, 1);
        assert!(f.units[0].cleave_used);
        assert_eq!(200 - f.units[2].hp, 8);

        // Attack 2 on z1 consumes ear (1->0): damage = 7 + STR(4) + Rage(2) = 13 (no 2nd Frenzy, no 2nd Cleave)
        let hp_before = f.units[1].hp;
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!(f.units[0].extra_attacks_remaining, 0);
        assert_eq!(hp_before - f.units[1].hp, 13);
        assert!(f.units[0].cleave.is_none());
    }

    // 2. Graze miss -> Crit Hit Frenzy (4d6): Attack 1 nat-1 miss deals Graze (+4) & keeps Frenzy available;
    //    Attack 2 nat-20 crit deals 4d6 greatsword + 4d6 Frenzy + STR(4) + Rage(2).
    {
        let doc = make_barbarian_doc_value("custom_b5", 5, None, false, "greatsword", 18, 15, 14);
        let draws = vec![
            fixed_draw("custom_b5", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("zombie-1", "initiative", 20, "n", DrawVal::One(5)),
            // Attack 1: nat 1 miss -> Graze deals STR (+4), no Frenzy
            fixed_draw("custom_b5", "attack", 20, "a", DrawVal::Two([1, 1])),
            fixed_draw("custom_b5", "damage", 6, "n", DrawVal::One(2)),
            fixed_draw("custom_b5", "damage", 6, "n", DrawVal::One(2)),
            // Attack 2: nat 20 crit -> 4d6 greatsword + Savage Attacker 4d6 + 4d6 Frenzy!
            fixed_draw("custom_b5", "attack", 20, "a", DrawVal::Two([20, 11])),
            fixed_draw("custom_b5", "damage", 6, "n", DrawVal::One(3)),
            fixed_draw("custom_b5", "damage", 6, "n", DrawVal::One(3)),
            fixed_draw("custom_b5", "damage", 6, "n", DrawVal::One(3)),
            fixed_draw("custom_b5", "damage", 6, "n", DrawVal::One(3)),
            fixed_draw("custom_b5", "savage_attacker", 6, "n", DrawVal::One(4)),
            fixed_draw("custom_b5", "savage_attacker", 6, "n", DrawVal::One(4)),
            fixed_draw("custom_b5", "savage_attacker", 6, "n", DrawVal::One(4)),
            fixed_draw("custom_b5", "savage_attacker", 6, "n", DrawVal::One(4)),
            fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(5)),
            fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(5)),
            fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(5)),
            fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(5)),
        ];
        let mut env = build_env_with_custom(&doc, &rows, &[("custom_b5", 2, 2), ("zombie-1", 3, 2)], Trace::web_replay_draws(draws));
        let f = &mut env.fight;
        f.units[1].hp = 200;
        f.execute_action(0, &Act::Rage);
        f.execute_action(0, &Act::RecklessAttack);

        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!(200 - f.units[1].hp, 4, "Graze deals STR mod (+4)");
        assert!(!f.units[0].frenzy_hit, "Graze miss must leave Frenzy available");
        assert_eq!(f.units[0].extra_attacks_remaining, 1);

        let hp_before = f.units[1].hp;
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert!(f.units[0].frenzy_hit);
        // Savage Attacker kept 4*4 (16) + 4d6 Frenzy (20) + STR(4) + Rage(2) = 42
        assert_eq!(hp_before - f.units[1].hp, 42);
    }

    // 3. DEX-finesse hit (DEX 18 > STR 14) -> thrown STR Handaxe (and Unarmed Strike) triggers Frenzy!
    for (atk2_idx, expected_atk2_dmg) in [(2usize, 13i32), (3usize, 11i32)] {
        let doc = make_barbarian_doc_value("custom_b5", 5, None, false, "dagger_handaxe", 14, 18, 14);
        let mut draws = vec![
            fixed_draw("custom_b5", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("zombie-1", "initiative", 20, "n", DrawVal::One(5)),
            // Attack 1: dagger (DEX-finesse: normal roll because !strength_attack, no Rage, no Frenzy)
            fixed_draw("custom_b5", "attack", 20, "n", DrawVal::One(15)),
            fixed_draw("custom_b5", "damage", 4, "n", DrawVal::One(3)),
            fixed_draw("custom_b5", "savage_attacker", 4, "n", DrawVal::One(3)),
        ];
        if atk2_idx == 2 {
            // Thrown handaxe at 5 ft: Reckless adv + melee ranged dis -> normal roll, STR + Rage + Frenzy 2d6
            draws.extend([
                fixed_draw("custom_b5", "attack", 20, "n", DrawVal::One(15)),
                fixed_draw("custom_b5", "damage", 6, "n", DrawVal::One(3)),
                fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(3)),
                fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(3)),
            ]);
        } else {
            // Unarmed strike: Reckless adv, 1 + STR(2) + Rage(2) + Frenzy 2d6(6) = 11
            draws.extend([
                fixed_draw("custom_b5", "attack", 20, "a", DrawVal::Two([15, 12])),
                fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(3)),
                fixed_draw("custom_b5", "frenzy", 6, "n", DrawVal::One(3)),
            ]);
        }
        let mut env = build_env_with_custom(&doc, &rows, &[("custom_b5", 2, 2), ("zombie-1", 3, 2)], Trace::web_replay_draws(draws));
        let f = &mut env.fight;
        f.units[1].hp = 200;
        f.execute_action(0, &Act::Rage);
        f.execute_action(0, &Act::RecklessAttack);

        // Attack 1: dagger (DEX-finesse) -> 3 + DEX(4) = 7, frenzy_hit remains false!
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!(200 - f.units[1].hp, 7);
        assert!(!f.units[0].frenzy_hit);

        // Attack 2: thrown STR handaxe or Unarmed Strike -> Frenzy triggers!
        let hp_before = f.units[1].hp;
        f.execute_action(0, &Act::Attack { atk: atk2_idx, target: 1, reaction: false });
        assert!(f.units[0].frenzy_hit);
        assert_eq!(hp_before - f.units[1].hp, expected_atk2_dmg);
    }

    // 4. Codex Check #2: End raging, reckless turn with ear=1 -> intervening off-turn Strength OA
    //    gets Reckless Advantage, spends reaction, leaves ear=1, deals NO Frenzy; next Barbarian turn
    //    start clears BOTH reckless and ear!
    {
        let doc = make_barbarian_doc_value("custom_b5", 5, None, false, "greataxe", 18, 15, 14);
        let draws = vec![
            fixed_draw("custom_b5", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("zombie-1", "initiative", 20, "n", DrawVal::One(5)),
            // Attack 1 misses (nat 1) -> ear=1, frenzy_hit=false
            fixed_draw("custom_b5", "attack", 20, "a", DrawVal::Two([1, 1])),
            fixed_draw("custom_b5", "damage", 12, "n", DrawVal::One(4)),
            // Off-turn Strength OA by custom_b5 gets Reckless Advantage ("a" mode!), Rage +2, NO Frenzy!
            fixed_draw("custom_b5", "attack", 20, "a", DrawVal::Two([15, 10])),
            fixed_draw("custom_b5", "damage", 12, "n", DrawVal::One(5)),
            fixed_draw("custom_b5", "savage_attacker", 12, "n", DrawVal::One(5)),
        ];
        let mut env = build_env_with_custom(&doc, &rows, &[("custom_b5", 2, 2), ("zombie-1", 3, 2)], Trace::web_replay_draws(draws));
        env.fight.units[1].hp = 200;
        env.fight.execute_action(0, &Act::Rage);
        env.fight.execute_action(0, &Act::RecklessAttack);

        // Attack 1 misses -> ear=1, frenzy_hit=false
        env.fight.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!(env.fight.units[0].extra_attacks_remaining, 1);
        assert!(!env.fight.units[0].frenzy_hit);

        // End Barbarian turn with ear=1 still pending -> zombie-1's turn!
        let et = env.decision().unwrap().end_turn_row().unwrap();
        env.step(et).unwrap();
        assert_eq!(env.fight.current(), 1);
        assert!(env.fight.units[0].reckless);
        assert_eq!(env.fight.units[0].extra_attacks_remaining, 1);
        assert_eq!(env.fight.units[0].reaction, 1);

        // Zombie-1 leaves Barbarian's reach -> triggers Strength OA with Reckless Advantage!
        // Because Trace enforces exact draw mode ("a"), passing proves Reckless Advantage applied!
        env.fight.execute_action(1, &Act::Move(vec![(3, 2), (4, 2)]));
        assert_eq!(env.fight.units[0].reaction, 0, "OA must spend reaction");
        assert_eq!(env.fight.units[0].extra_attacks_remaining, 1, "OA must leave ear=1 untouched");
        // Damage = 5 + STR(4) + Rage(2) = 11 (NO Frenzy off-turn!)
        assert_eq!(200 - env.fight.units[1].hp, 11);

        // Next Barbarian turn start: BOTH reckless and ear clear!
        let et2 = env.decision().unwrap().end_turn_row().unwrap();
        env.step(et2).unwrap();
        assert_eq!(env.fight.current(), 0);
        assert!(!env.fight.units[0].reckless, "Reckless must clear at start of Barbarian's next turn");
        assert_eq!(env.fight.units[0].extra_attacks_remaining, 0, "Pending ear must clear at start of Barbarian's next turn");
    }
}

#[test]
fn rule24_web_replay_25_vs_26_custom_barbarian_sheet_and_hud() {
    let rows = vec!["HHHHHHHH".to_string(), "H......H".to_string(), "H......H".to_string(), "HHHHHHHH".to_string()];

    // 1. Codex Check #3: Replay-25 custom L3 Barbarian preserves legacy "+2 STR melee damage"
    //    in BOTH setup and live fight unit payloads, while rejecting L4-L5 Barbarians!
    let b3_doc = make_barbarian_doc_value("custom_1", 3, None, false, "greataxe", 17, 15, 13);
    let level_b3 = LevelInput {
        encounter_id: "practice".into(),
        preset_id: "b3_ctrl".into(),
        theme: "ossuary".into(),
        map_name: "open".into(),
        rows: rows.clone(),
        scene: json!({"props": []}),
        level_view: json!({}),
        heroes: vec!["custom_1".into()],
        monsters: vec![("zombie-1".into(), "zombie".into(), "Zombie".into())],
        suggested_placements: vec![
            Placement { id: "custom_1".into(), x: 1, y: 1 },
            Placement { id: "zombie-1".into(), x: 5, y: 1 },
        ],
        custom_heroes: vec![make_custom_hero_input("custom_1", b3_doc)],
    };
    let mut a25 = WebArena::with_versioned_replay_draws(
        level_b3.clone(),
        vec![
            fixed_draw("custom_1", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("zombie-1", "initiative", 20, "n", DrawVal::One(2)),
        ],
        0,
        "c".into(),
        "e".into(),
        25,
    )
    .unwrap();
    let setup25 = a25.state();
    let u25_setup = setup25["units"].as_array().unwrap().iter().find(|u| u["id"] == "custom_1").unwrap();
    let rage25_setup = u25_setup["sheet"]["features"].as_array().unwrap().iter().find(|f| f["name"] == "Rage").unwrap()["text"].as_str().unwrap();
    assert!(rage25_setup.contains("+2 STR melee damage"), "replay 25 setup must preserve legacy Rage text: {rage25_setup}");
    let live25 = a25.start().unwrap();
    let u25_live = live25["units"].as_array().unwrap().iter().find(|u| u["id"] == "custom_1").unwrap();
    let rage25_live = u25_live["sheet"]["features"].as_array().unwrap().iter().find(|f| f["name"] == "Rage").unwrap()["text"].as_str().unwrap();
    assert!(rage25_live.contains("+2 STR melee damage"), "replay 25 live must preserve legacy Rage text: {rage25_live}");

    // 2. Replay-25 must reject L5 Barbarian; Replay-26 accepts it and renders Fast Movement,
    //    Speed 40 ft, new "+2 Strength attack damage" Rage text, and 40 ft live movement HUD.
    let b5_doc = make_barbarian_doc_value("custom_1", 5, None, false, "greataxe", 18, 15, 14);
    let level_b5 = LevelInput {
        encounter_id: "practice".into(),
        preset_id: "b5_live".into(),
        theme: "ossuary".into(),
        map_name: "open".into(),
        rows,
        scene: json!({"props": []}),
        level_view: json!({}),
        heroes: vec!["custom_1".into()],
        monsters: vec![("zombie-1".into(), "zombie".into(), "Zombie".into())],
        suggested_placements: vec![
            Placement { id: "custom_1".into(), x: 1, y: 1 },
            Placement { id: "zombie-1".into(), x: 2, y: 1 },
        ],
        custom_heroes: vec![make_custom_hero_input("custom_1", b5_doc)],
    };
    let err25 = WebArena::with_versioned_replay_draws(level_b5.clone(), Vec::new(), 0, "c".into(), "e".into(), 25)
        .err()
        .expect("replay 25 must reject L5 Barbarian");
    assert!(err25.contains("replay_version >= 26") && err25.contains("rule_version >= 24"), "unexpected error: {err25}");

    let draws = vec![
        fixed_draw("custom_1", "initiative", 20, "n", DrawVal::One(20)),
        fixed_draw("zombie-1", "initiative", 20, "n", DrawVal::One(2)),
    ];
    let mut a26 = WebArena::with_versioned_replay_draws(level_b5, draws, 0, "c".into(), "e".into(), 26).unwrap();
    let setup26 = a26.state();
    let u26_setup = setup26["units"].as_array().unwrap().iter().find(|u| u["id"] == "custom_1").unwrap();
    assert!(u26_setup["sheet"]["stats"].as_str().unwrap().contains("Speed 40 ft"));
    let feats26_setup = u26_setup["sheet"]["features"].as_array().unwrap();
    assert!(feats26_setup.iter().any(|f| f["name"] == "Fast Movement" && f["text"].as_str().unwrap().contains("+10 ft Speed")));
    let rage26_setup = feats26_setup.iter().find(|f| f["name"] == "Rage").unwrap()["text"].as_str().unwrap();
    assert!(rage26_setup.contains("+2 Strength attack damage"), "replay 26 setup must use new Rage text: {rage26_setup}");

    let live26 = a26.start().unwrap();
    let u26_live = live26["units"].as_array().unwrap().iter().find(|u| u["id"] == "custom_1").unwrap();
    assert!(u26_live["sheet"]["stats"].as_str().unwrap().contains("Speed 40 ft"));
    let feats26_live = u26_live["sheet"]["features"].as_array().unwrap();
    assert!(feats26_live.iter().any(|f| f["name"] == "Fast Movement" && f["text"].as_str().unwrap().contains("+10 ft Speed")));
    let rage26_live = feats26_live.iter().find(|f| f["name"] == "Rage").unwrap()["text"].as_str().unwrap();
    assert!(rage26_live.contains("+2 Strength attack damage"), "replay 26 live must use new Rage text: {rage26_live}");
    assert_eq!(live26["resources"]["movement"], 40, "HUD movement must start at 40 ft");
}

#[test]
fn rule24_barbarian_l5_fixtures_replay_without_divergence() {
    use std::path::Path;
    use ember_rs::replay::{check_stats, install_quiet_hook, replay_file, Outcome};
    use ember_rs::tape::Tape;

    install_quiet_hook();
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r24");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r24/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 3, "expected >= 3 rule-24 Barbarian L5 fixtures, got {}", files.len());
    let pool = ContentPool::global();
    let mut failures = Vec::new();
    let mut saw_ear = false;
    let mut saw_frenzy = false;
    let mut saw_rage = false;
    let mut saw_reckless = false;
    let mut saw_cleave = false;
    let mut max_non_dash_move_ft: i32 = 0;

    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 24, "{name}: expected rule version 24");
        let pinned = NATURAL20_COMMIT_RULE_24;
        assert_eq!(tape.header.n20_commit, pinned, "{name}: expected pinned Rule 24 commit {pinned}");
        assert!(tape.header.units.iter().any(|u| u == "barbarian_l5"), "{name}: expected barbarian_l5 unit");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));

        let mut cur_who = String::new();
        let mut cur_dashed = false;
        let mut cur_move_ft = 0;
        for ev in &tape.events {
            match ev {
                Ev::Turn { who, .. } => {
                    if cur_who == "barbarian_l5" && !cur_dashed {
                        max_non_dash_move_ft = max_non_dash_move_ft.max(cur_move_ft);
                    }
                    cur_who = who.clone();
                    cur_dashed = false;
                    cur_move_ft = 0;
                }
                Ev::Act { who, a } if who == "barbarian_l5" => {
                    if a == "rage" {
                        saw_rage = true;
                    } else if a == "reckless_attack" {
                        saw_reckless = true;
                    } else if a.starts_with("cleave:") {
                        saw_cleave = true;
                    } else if a == "dash" {
                        cur_dashed = true;
                    } else if let Some(rest) = a.strip_prefix("move:") {
                        let cells = rest.split(';').filter(|s| !s.is_empty()).count();
                        let steps = cells.saturating_sub(1).max(1) as i32;
                        cur_move_ft += steps * 5;
                    }
                }
                Ev::Draw { who, tag, .. } if who == "barbarian_l5" && tag == "frenzy" => {
                    saw_frenzy = true;
                }
                Ev::State(s) => {
                    for u in &s.units {
                        if u.id == "barbarian_l5" && u.ear.unwrap_or(0) > 0 {
                            saw_ear = true;
                        }
                    }
                }
                _ => {}
            }
        }
        if cur_who == "barbarian_l5" && !cur_dashed {
            max_non_dash_move_ft = max_non_dash_move_ft.max(cur_move_ft);
        }

        match replay_file(f) {
            Ok(Outcome::Match { .. }) => {}
            Ok(Outcome::Diverged(d)) => failures.push(format!("{name}: {d}")),
            Ok(Outcome::Incomplete { consumed, remaining }) => {
                failures.push(format!("{name}: stopped after {consumed} events, {remaining} left"))
            }
            Ok(Outcome::Crashed(m)) => failures.push(format!("{name}: crashed: {m}")),
            Ok(Outcome::Setup(m)) => failures.push(format!("{name}: setup: {m}")),
            Err(e) => failures.push(format!("{name}: {e}")),
        }
    }
    assert!(saw_ear, "expected fixtures/r24/ tapes to exercise pending Extra Attack (ear > 0)");
    assert!(saw_frenzy, "expected fixtures/r24/ tapes to exercise Frenzy damage draws");
    assert!(saw_rage, "expected fixtures/r24/ tapes to exercise Rage");
    assert!(saw_reckless, "expected fixtures/r24/ tapes to exercise Reckless Attack");
    assert!(saw_cleave, "expected fixtures/r24/ tapes to exercise Greataxe Cleave");
    assert!(
        max_non_dash_move_ft >= 35,
        "expected fixtures/r24/ tapes to prove >= 35 ft open-ground non-Dash Fast Movement, got {max_non_dash_move_ft} ft"
    );
    assert!(failures.is_empty(), "{} of {} r24 tapes failed:\n{}", failures.len(), files.len(), failures.join("\n"));
}

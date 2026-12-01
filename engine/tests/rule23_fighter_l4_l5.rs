use ember_rs::content::{ContentDoc, ContentPool, PoolRef, Template};
use ember_rs::encode::{Objective, Obs, Version};
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::env::{Controller, Env};
use ember_rs::map::Grid;
use ember_rs::present::{CustomHeroInput, LevelInput, WebArena, CURRENT_WEB_REPLAY_VERSION};
use ember_rs::tape::Placement;
use ember_rs::trace::Trace;
use serde_json::{json, Value};

fn make_fighter_doc_value(id: &str, level: i32, champion: bool, loadout_kind: &str) -> Value {
    let pb = if level >= 5 { 3 } else { 2 };
    let sw_uses = if level >= 4 { 3 } else { 2 };
    let mut features = vec![
        json!({"id": "second_wind", "uses": sw_uses, "level": level, "die": format!("1d10+{level}")}),
        json!({"id": "weapon_mastery"}),
        json!({"id": "action_surge", "uses": 1}),
        json!({"id": "defense"}),
        json!({"id": "savage_attacker"}),
        json!({"id": "alert"}),
        json!({"id": "resourceful"}),
        json!({"id": "skillful"}),
        json!({"id": "versatile"}),
    ];
    if champion {
        features.push(json!({"id": "martial_archetype"}));
        features.push(json!({"id": "improved_critical"}));
        features.push(json!({"id": "remarkable_athlete"}));
    }
    if level >= 4 {
        features.push(json!({"id": "ability_score_improvement"}));
    }
    if level >= 5 {
        features.push(json!({"id": "extra_attack", "attacks": 2}));
        features.push(json!({"id": "tactical_shift"}));
    }

    let (attacks, equipment, spares) = match loadout_kind {
        "longsword_javelin" => (
            vec![
                json!({
                    "name": "longsword", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": 4 + pb, "damage": "1d8+4", "damage_type": "slashing",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": ["sap"],
                    "riders": ["savage_attacker"], "thrown": false, "item": "longsword", "versatile": "1d10"
                }),
                json!({
                    "name": "javelin", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": 4 + pb, "damage": "1d6+4", "damage_type": "piercing",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": [],
                    "riders": ["savage_attacker"], "thrown": false, "item": "javelin"
                }),
                json!({
                    "name": "javelin", "type": "melee_attack", "range": 30, "range_max": 120,
                    "to_hit": 4 + pb, "damage": "1d6+4", "damage_type": "piercing",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": [],
                    "riders": ["savage_attacker"], "thrown": true, "item": "javelin"
                }),
                json!({
                    "name": "unarmed_attack", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": 4 + pb, "damage": "1+4", "damage_type": "bludgeoning",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": [],
                    "riders": [], "thrown": false, "item": null
                }),
            ],
            vec![
                json!({"id": "longsword", "type": "melee_attack", "hand_slots": 1.0}),
                json!({"id": "javelin", "type": "melee_attack", "hand_slots": 1.0}),
                json!({"id": "chain_mail", "type": "armor", "hand_slots": 0.0}),
            ],
            json!({"javelin": 7}),
        ),
        _ => (
            vec![
                json!({
                    "name": "greatsword", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": 4 + pb, "damage": "2d6+4", "damage_type": "slashing",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": ["graze"],
                    "riders": ["savage_attacker"], "thrown": false, "item": "greatsword"
                }),
                json!({
                    "name": "unarmed_attack", "type": "melee_attack", "range": 5, "range_max": 5,
                    "to_hit": 4 + pb, "damage": "1+4", "damage_type": "bludgeoning",
                    "ability": "str", "proficient": true, "additional": [], "on_hit": [],
                    "save_attack": null, "multiattack_group": null, "masteries": [],
                    "riders": [], "thrown": false, "item": null
                }),
            ],
            vec![
                json!({"id": "greatsword", "type": "melee_attack", "hand_slots": 2.0}),
                json!({"id": "chain_mail", "type": "armor", "hand_slots": 0.0}),
            ],
            json!({}),
        ),
    };

    json!({
        "schema": 1,
        "id": id,
        "base_id": "guy",
        "source": "srd-5.2.1",
        "licence": "CC-BY-4.0",
        "attribution": "SRD 5.2.1",
        "provenance": {"natural20_commit": "test", "exporter": "test", "files": {}},
        "name": "Rowan",
        "side": "heroes",
        "pc": true,
        "size": "medium",
        "races": ["human"],
        "classes": {"fighter": level},
        "ac": 17,
        "max_hp": if level >= 5 { 44 } else { 36 },
        "speed": 30,
        "climb_speed": 0,
        "fly": false,
        "hover": false,
        "abilities": {"str": 18, "dex": 14, "con": 14, "int": 8, "wis": 10, "cha": 12},
        "saves": {"str": 4 + pb, "dex": 2, "con": 2 + pb, "int": -1, "wis": 0, "cha": 1},
        "skills": {"athletics": 4 + pb, "acrobatics": 2, "medicine": 0, "perception": pb},
        "proficiency_bonus": pb,
        "initiative": {"bonus": 2 + pb, "advantage": champion},
        "passive_perception": 10 + pb,
        "darkvision": 0,
        "blindsight": 0,
        "truesight": 0,
        "damage": {"resistances": [], "vulnerabilities": [], "immunities": []},
        "condition_immunities": [],
        "tags": {"undead": false, "elf": false, "object": false},
        "attacks": attacks,
        "multiattack": [],
        "melee_reach": 5,
        "loadout": {"equipment": equipment, "spares": spares, "wearing_armor": true},
        "features": features,
        "traits": [],
        "spellcasting": null
    })
}

fn parse_doc(v: &Value) -> ContentDoc {
    serde_json::from_value(v.clone()).expect("valid Fighter ContentDoc")
}

fn build_fight_with_custom(doc_val: &Value, units: &[(&str, i32, i32)], seed: u64) -> Fight {
    let rows = vec![
        "HHHHHHHHHH".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "HHHHHHHHHH".to_string(),
    ];
    let grid = Grid::shared(&rows).unwrap();
    let doc = parse_doc(doc_val);
    let tpl = Template::from_custom_doc(&doc).unwrap();
    let pool = ContentPool::global().with_extra_templates(vec![(doc, tpl)]).unwrap();
    let unit_ids: Vec<String> = units.iter().map(|&(uid, _, _)| uid.to_string()).collect();
    let placements: Vec<Placement> = units
        .iter()
        .map(|&(uid, x, y)| Placement { id: uid.to_string(), x, y })
        .collect();
    let mut f = Fight::on_map_pool(pool, grid, &unit_ids, &placements, 20, Trace::free(seed)).unwrap();
    f.set_rule_version(CURRENT_RULE_VERSION);
    let mut env = Env::new(f, [Controller::External, Controller::External], false);
    let mut guard = 0;
    while env.fight.current() != 0 && guard < 16 {
        let et = env.decision().unwrap().end_turn_row().unwrap();
        env.step(et).unwrap();
        guard += 1;
    }
    assert_eq!(env.fight.current(), 0);
    env.fight
}

#[test]
fn rule23_template_gate_and_replay_version_isolation() {
    assert_eq!(CURRENT_RULE_VERSION, 29);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 31);

    let l4_val = make_fighter_doc_value("custom_f4", 4, true, "greatsword");
    let l5_val = make_fighter_doc_value("custom_f5", 5, true, "greatsword");
    let l4_doc = parse_doc(&l4_val);
    let l5_doc = parse_doc(&l5_val);
    let pool = ContentPool::global()
        .with_extra_templates(vec![
            (l4_doc.clone(), Template::from_custom_doc(&l4_doc).unwrap()),
            (l5_doc.clone(), Template::from_custom_doc(&l5_doc).unwrap()),
        ])
        .unwrap();

    // New Fighter L4/L5 require rule 23; existing templates keep their original gates.
    assert_eq!(Fight::min_rule_version_for_template(pool.template(pool.tid("custom_f4").unwrap())), 23);
    assert_eq!(Fight::min_rule_version_for_template(pool.template(pool.tid("custom_f5").unwrap())), 23);
    assert_eq!(Fight::min_rule_version_for_template(pool.template(pool.tid("guy").unwrap())), 1);
    assert_eq!(Fight::min_rule_version_for_template(pool.template(pool.tid("mara").unwrap())), 1);
    assert_eq!(Fight::min_rule_version_for_template(pool.template(pool.tid("ogre").unwrap())), 20);
    assert_eq!(Fight::min_rule_version_for_template(pool.template(pool.tid("owlbear").unwrap())), 20);

    // WebArena v24 (rule 22) must reject L5 Fighter; v25 (rule 23) accepts it.
    let level = LevelInput {
        encounter_id: "r23-test".into(),
        preset_id: "r23-test".into(),
        theme: "woodland".into(),
        map_name: "open".into(),
        rows: vec![
            "HHHHHHHH".into(), "H......H".into(), "H......H".into(),
            "H......H".into(), "HHHHHHHH".into(),
        ],
        scene: json!({"props": []}),
        level_view: json!({}),
        heroes: vec!["custom_f5".into()],
        monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
        suggested_placements: vec![
            Placement { id: "custom_f5".into(), x: 2, y: 2 },
            Placement { id: "skeleton-1".into(), x: 3, y: 2 },
        ],
        custom_heroes: vec![CustomHeroInput {
            unit_id: "custom_f5".into(),
            model_key: "guy".into(),
            description: "Level 5 Fighter".into(),
            class_id: "fighter".into(),
            subclass_id: Some("champion".into()),
            species_label: "Human".into(),
            background_label: "Soldier".into(),
            expertise: Vec::new(),
            bonus_proficiencies: Vec::new(),
            owned_equipment: Vec::new(),
            coins_label: "0 GP".into(),
            notes: Vec::new(),
            inert_spell_reasons: Default::default(),
            doc: l5_val,
        }],
    };
    assert!(
        WebArena::with_versioned_replay_draws(level.clone(), Vec::new(), 0, "c".into(), "e".into(), 24).is_err(),
        "Web replay v24 (rule 22) must reject Level 5 Fighter"
    );
    let mut arena = WebArena::new(level, 7, 0, "c".into(), "e".into()).unwrap();
    let st = arena.start().unwrap();
    assert!(st["units"].as_array().unwrap().iter().any(|u| u["id"] == "custom_f5"));
}

#[test]
fn rule23_extra_attack_all_three_surge_orders_dodge_and_menus() {
    let doc_val = make_fighter_doc_value("custom_f5", 5, true, "greatsword");

    // 1. Order A: Attack -> Attack -> Surge -> Attack -> Attack (4 attacks total)
    {
        let mut f = build_fight_with_custom(&doc_val, &[("custom_f5", 2, 2), ("ogre-1", 3, 2)], 101);
        f.units[1].hp = 500;
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 1));
        // External menu exposes attack even with action == 0!
        let dec = f.external_decision(0, false, 1);
        assert!(dec.legal.iter().any(|a| matches!(a, Act::Attack { atk: 0, target: 1, reaction: false })));
        assert_eq!(f.digest().units[0].ear, Some(1));

        f.execute_action(0, &Act::Attack { atk: 1, target: 1, reaction: false }); // Greatsword -> Unarmed Strike
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 0));
        assert_eq!(f.digest().units[0].ear, None);
        assert!(!f.can_attack(0, 0));

        f.execute_action(0, &Act::ActionSurge);
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (1, 0));
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 1));
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 0));
        assert!(!f.can_attack(0, 0));
    }

    // 2. Order B: Attack -> Surge -> Attack -> Attack -> Attack (4 attacks total)
    {
        let mut f = build_fight_with_custom(&doc_val, &[("custom_f5", 2, 2), ("ogre-1", 3, 2)], 102);
        f.units[1].hp = 500;
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 1));
        f.execute_action(0, &Act::ActionSurge);
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (1, 1));
        for _ in 0..3 {
            assert!(f.can_attack(0, 0));
            f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        }
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 0));
        assert!(!f.can_attack(0, 0));
    }

    // 3. Order C (Codex): Surge BEFORE any attacks -> 4 attacks total
    {
        let mut f = build_fight_with_custom(&doc_val, &[("custom_f5", 2, 2), ("ogre-1", 3, 2)], 103);
        f.units[1].hp = 500;
        f.execute_action(0, &Act::ActionSurge);
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (2, 0));
        for _ in 0..4 {
            assert!(f.can_attack(0, 0));
            f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        }
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 0));
        assert!(!f.can_attack(0, 0));
    }

    // 4. Codex: Attack -> Surge -> Dodge -> remaining Extra Attack (Dodge spends spare action, ear stays 1!)
    {
        let mut f = build_fight_with_custom(&doc_val, &[("custom_f5", 2, 2), ("ogre-1", 3, 2)], 104);
        f.units[1].hp = 500;
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        f.execute_action(0, &Act::ActionSurge);
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (1, 1));
        f.execute_action(0, &Act::Dodge);
        assert!(f.units[0].dodge);
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 1));
        assert!(f.can_attack(0, 0));
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 0));
        assert!(!f.can_attack(0, 0));
    }

    // 5. Builder-legal Longsword + Javelin thrown switch + movement between attacks
    {
        let lj_val = make_fighter_doc_value("custom_lj", 5, true, "longsword_javelin");
        let mut f = build_fight_with_custom(
            &lj_val,
            &[("custom_lj", 2, 2), ("ogre-1", 3, 2), ("skeleton-1", 7, 2)],
            105,
        );
        f.units[1].hp = 500;
        f.units[2].hp = 500;
        // Attack 1: Longsword melee on Ogre
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 1));
        // Move between attacks (5 ft)
        f.execute_action(0, &Act::Move(vec![(2, 2), (2, 1)]));
        assert_eq!(f.units[0].extra_attacks_remaining, 1);
        // Attack 2: Thrown Javelin (atk 2) on distant Skeleton
        assert!(f.can_attack(0, 2));
        f.execute_action(0, &Act::Attack { atk: 2, target: 2, reaction: false });
        assert_eq!((f.units[0].action, f.units[0].extra_attacks_remaining), (0, 0));
    }

    // 6. WebArena menu exercises 2nd attack with action == 0 and exposes extra_attacks_remaining!
    {
        let level = LevelInput {
            encounter_id: "r23-web-ea".into(),
            preset_id: "r23-web-ea".into(),
            theme: "woodland".into(),
            map_name: "open".into(),
            rows: vec![
                "HHHHHHHH".into(), "H......H".into(), "H......H".into(),
                "H......H".into(), "HHHHHHHH".into(),
            ],
            scene: json!({"props": []}),
            level_view: json!({}),
            heroes: vec!["custom_f5".into()],
            monsters: vec![("ogre-1".into(), "ogre".into(), "Ogre".into())],
            suggested_placements: vec![
                Placement { id: "custom_f5".into(), x: 2, y: 2 },
                Placement { id: "ogre-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: vec![CustomHeroInput {
                unit_id: "custom_f5".into(),
                model_key: "guy".into(),
                description: "Level 5 Fighter".into(),
                class_id: "fighter".into(),
                subclass_id: Some("champion".into()),
                species_label: "Human".into(),
                background_label: "Soldier".into(),
                expertise: Vec::new(),
                bonus_proficiencies: Vec::new(),
                owned_equipment: Vec::new(),
                coins_label: "0 GP".into(),
                notes: Vec::new(),
                inert_spell_reasons: Default::default(),
                doc: doc_val.clone(),
            }],
        };
        let mut arena = WebArena::new(level, 99, 0, "c".into(), "e".into()).unwrap();
        let st0 = arena.start().unwrap();
        assert_eq!(st0["turn_id"], "custom_f5");
        let atk1_id = st0["actions"]
            .as_array()
            .unwrap()
            .iter()
            .find(|a| a["kind"] == "attack" && a["target_id"] == "ogre-1" && a["label"] == "Greatsword")
            .unwrap()["id"]
            .as_str()
            .unwrap()
            .to_string();
        let st1 = arena.perform(&atk1_id).unwrap();
        assert_eq!(st1["resources"]["action"], 0);
        assert_eq!(st1["resources"]["extra_attacks_remaining"], 1);
        let atk2 = st1["actions"]
            .as_array()
            .unwrap()
            .iter()
            .find(|a| a["kind"] == "attack" && a["target_id"] == "ogre-1")
            .expect("WebArena must offer 2nd attack when action == 0 and ear == 1");
        let atk2_id = atk2["id"].as_str().unwrap().to_string();
        let st2 = arena.perform(&atk2_id).unwrap();
        assert_eq!(st2["resources"]["action"], 0);
        assert!(st2["resources"].get("extra_attacks_remaining").is_none());
        assert!(
            !st2["actions"].as_array().unwrap().iter().any(|a| a["kind"] == "attack"),
            "No further attacks after both Extra Attacks are spent"
        );
    }
}

#[test]
fn rule23_tactical_shift_full_hp_prone_difficult_terrain_and_oa() {
    // Non-Champion L5 Fighter proves Tactical Shift is completely independent of Champion's
    // remarkable_athlete / champion_movement.
    let doc_val = make_fighter_doc_value("custom_ts", 5, false, "greatsword");

    // 1. Full HP + movement == 0 beside hostile Skeleton -> Second Wind offered & 15 ft OA-free shift!
    {
        let mut f = build_fight_with_custom(&doc_val, &[("custom_ts", 2, 2), ("skeleton-1", 2, 3)], 201);
        f.units[0].movement = 0;
        f.units[1].reaction = 1;
        assert_eq!(f.units[0].hp, f.max_hp_of(0));
        let dec = f.external_decision(0, false, 1);
        assert!(dec.legal.iter().any(|a| matches!(a, Act::SecondWind)));
        f.execute_action(0, &Act::SecondWind);
        assert_eq!(f.units[0].second_wind_count, 2);
        assert_eq!(f.units[0].tactical_shift_movement, 15);
        assert_eq!(f.units[0].champion_movement, 0);
        assert_eq!(f.digest().units[0].tsm, Some(15));
        f.execute_action(0, &Act::Move(vec![(2, 2), (3, 2), (4, 2), (5, 2)]));
        assert_eq!(f.units[0].pos, (5, 2));
        assert_eq!(f.units[0].tactical_shift_movement, 0);
        assert_eq!(f.units[0].movement, 0);
        assert_eq!(f.units[1].reaction, 1);
    }

    // 2. Prone + movement == 0 -> Tactical Shift must NOT grant a free Stand; crawling 1 sq = 10 ft OA-free!
    {
        let mut f = build_fight_with_custom(&doc_val, &[("custom_ts", 2, 2), ("skeleton-1", 2, 3)], 202);
        f.units[0].movement = 0;
        f.units[0].add_status(St::Prone);
        f.units[1].reaction = 1;
        f.execute_action(0, &Act::SecondWind);
        assert_eq!(f.units[0].tactical_shift_movement, 15);
        let dec = f.external_decision(0, false, 1);
        assert!(
            !dec.legal.iter().any(|a| matches!(a, Act::Stand)),
            "Tactical Shift must NOT enable Act::Stand at 0 ordinary movement"
        );
        f.execute_action(0, &Act::Move(vec![(2, 2), (3, 2)]));
        assert_eq!(f.units[0].pos, (3, 2));
        assert_eq!(f.units[0].tactical_shift_movement, 5);
        assert_eq!(f.units[1].reaction, 1);
    }

    // 3. Difficult terrain (Entangle zone at (3,2),(4,2)): 1 sq = 10 ft of 15 ft shift, 0 OAs; 2 sq (20 ft) blocked!
    {
        use ember_rs::content::SpellId;
        use ember_rs::effects::ObjKind;

        let mut f = build_fight_with_custom(
            &doc_val,
            &[("custom_ts", 2, 2), ("skeleton-1", 2, 3), ("dryad-1", 6, 2)],
            203,
        );
        let zone_obj = f.new_obj(
            SpellId::Entangle,
            ObjKind::Entangle {
                squares: vec![(3, 2), (4, 2)],
                dc: 12,
                restraints: Vec::new(),
                expires_at: f.gt() + 60,
            },
            2,
            Vec::new(),
            true,
        );
        f.add_casted(2, 2, zone_obj, Some(60));
        f.concentration_on(2, zone_obj);
        f.units[0].movement = 0;
        f.units[1].reaction = 1;
        f.execute_action(0, &Act::SecondWind);
        assert_eq!(f.units[0].tactical_shift_movement, 15);
        // Moving 2 difficult squares (20 ft > 15 ft) is NOT offered in external_decision!
        let dec = f.external_decision(0, false, 1);
        assert!(!dec.legal.iter().any(|a| matches!(a, Act::Move(p) if p.last() == Some(&(4, 2)))));
        // Moving 1 difficult square (10 ft <= 15 ft) succeeds OA-free: tsm 15 -> 5!
        f.execute_action(0, &Act::Move(vec![(2, 2), (3, 2)]));
        assert_eq!(f.units[0].pos, (3, 2));
        assert_eq!(f.units[0].tactical_shift_movement, 5);
        assert_eq!(f.units[0].movement, 0);
        assert_eq!(f.units[1].reaction, 1);
    }

    // 3b. Reduced Speed (-10 ft -> Speed 20): Second Wind grants 10 ft (2 squares) OA-free shift!
    {
        use ember_rs::content::SpellId;
        use ember_rs::effects::{EffKey, ObjKind};

        let mut f = build_fight_with_custom(&doc_val, &[("custom_ts", 2, 2), ("skeleton-1", 2, 3)], 2031);
        let slow_obj = f.new_obj(
            SpellId::RayOfFrost,
            ObjKind::SpeedPenalty { penalty: 10, target: 0, armed: false },
            1,
            vec![0],
            false,
        );
        f.register_effect(0, EffKey::SpeedOverride, slow_obj, Some(12));
        assert_eq!(f.speed_of(0), 20);
        f.units[0].movement = 0;
        f.units[1].reaction = 1;
        f.execute_action(0, &Act::SecondWind);
        assert_eq!(f.units[0].tactical_shift_movement, 10);
        f.execute_action(0, &Act::Move(vec![(2, 2), (3, 2), (4, 2)]));
        assert_eq!(f.units[0].pos, (4, 2));
        assert_eq!(f.units[0].tactical_shift_movement, 0);
        assert_eq!(f.units[1].reaction, 1);
    }

    // 4. Short protected move (5 ft) then ordinary move (15 ft > 10 ft shift left) -> OA protection ends!
    {
        let mut f = build_fight_with_custom(&doc_val, &[("custom_ts", 2, 2), ("skeleton-1", 2, 3)], 204);
        f.units[0].movement = 30;
        f.units[1].reaction = 1;
        f.execute_action(0, &Act::SecondWind);
        f.execute_action(0, &Act::Move(vec![(2, 2), (1, 2)]));
        assert_eq!(f.units[0].tactical_shift_movement, 10);
        assert_eq!(f.units[0].movement, 30);
        assert_eq!(f.units[1].reaction, 1);
        f.execute_action(0, &Act::Move(vec![(1, 2), (1, 1), (2, 1), (3, 1)]));
        assert_eq!(f.units[0].tactical_shift_movement, 0);
        assert_eq!(f.units[0].movement, 15);
        assert_eq!(f.units[1].reaction, 0, "Ordinary movement after shift must provoke OA");
    }

    // 5. Non-move action (Attack) clears remaining Tactical Shift -> subsequent ordinary move provokes OA!
    {
        let mut f = build_fight_with_custom(&doc_val, &[("custom_ts", 2, 2), ("skeleton-1", 2, 3)], 205);
        f.units[1].hp = 500;
        f.units[0].movement = 30;
        f.units[1].reaction = 1;
        f.execute_action(0, &Act::SecondWind);
        assert_eq!(f.units[0].tactical_shift_movement, 15);
        f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!(f.units[0].tactical_shift_movement, 0);
        f.execute_action(0, &Act::Move(vec![(2, 2), (2, 1)]));
        assert_eq!(f.units[1].reaction, 0, "Move after non-move action must provoke OA");
    }

    // 6. WebArena exposes full-HP Second Wind and tactical_shift_movement in resources!
    {
        let level = LevelInput {
            encounter_id: "r23-web-ts".into(),
            preset_id: "r23-web-ts".into(),
            theme: "woodland".into(),
            map_name: "open".into(),
            rows: vec![
                "HHHHHHHH".into(), "H......H".into(), "H......H".into(),
                "H......H".into(), "HHHHHHHH".into(),
            ],
            scene: json!({"props": []}),
            level_view: json!({}),
            heroes: vec!["custom_ts".into()],
            monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
            suggested_placements: vec![
                Placement { id: "custom_ts".into(), x: 2, y: 2 },
                Placement { id: "skeleton-1".into(), x: 2, y: 3 },
            ],
            custom_heroes: vec![CustomHeroInput {
                unit_id: "custom_ts".into(),
                model_key: "guy".into(),
                description: "Level 5 Fighter".into(),
                class_id: "fighter".into(),
                subclass_id: None,
                species_label: "Human".into(),
                background_label: "Soldier".into(),
                expertise: Vec::new(),
                bonus_proficiencies: Vec::new(),
                owned_equipment: Vec::new(),
                coins_label: "0 GP".into(),
                notes: Vec::new(),
                inert_spell_reasons: Default::default(),
                doc: doc_val,
            }],
        };
        let mut arena = WebArena::new(level, 7, 0, "c".into(), "e".into()).unwrap();
        let st0 = arena.start().unwrap();
        assert_eq!(st0["turn_id"], "custom_ts");
        let sw_id = st0["actions"]
            .as_array()
            .unwrap()
            .iter()
            .find(|a| a["kind"] == "second_wind")
            .expect("WebArena must offer full-HP Second Wind for Tactical Shift")["id"]
            .as_str()
            .unwrap()
            .to_string();
        let st1 = arena.perform(&sw_id).unwrap();
        assert_eq!(st1["resources"]["tactical_shift_movement"], 15);
    }
}

#[test]
fn rule23_vs_rule22_shipped_fights_and_observations_unchanged() {
    let rows = vec![
        "HHHHHHHHHH".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "HHHHHHHHHH".to_string(),
    ];
    let units: &[(&str, i32, i32)] = &[
        ("guy", 1, 1),
        ("mara", 1, 2),
        ("elion", 1, 3),
        ("chruna", 2, 1),
        ("ogre-1", 6, 1),
        ("skeleton-1", 7, 3),
    ];
    let make = |rv: i32, seed: u64| {
        let grid = Grid::shared(&rows).unwrap();
        let pool = PoolRef::from_static(ContentPool::global());
        let unit_ids: Vec<String> = units.iter().map(|&(uid, _, _)| uid.to_string()).collect();
        let placements: Vec<Placement> = units
            .iter()
            .map(|&(uid, x, y)| Placement { id: uid.to_string(), x, y })
            .collect();
        let mut f = Fight::on_map_pool(pool, grid, &unit_ids, &placements, 15, Trace::free(seed)).unwrap();
        f.set_rule_version(rv);
        f
    };

    let obj = Objective { standing_weight: 0.5, health: true };
    for seed in [1u64, 7, 42] {
        // Check initial v1..v5 observation digests match identically between rule 22 and rule 23.
        let e22 = Env::new(make(22, seed), [Controller::External, Controller::Native], true);
        let e23 = Env::new(make(23, seed), [Controller::External, Controller::Native], true);
        for fv in [Version::V1, Version::V2, Version::V3, Version::V4, Version::V5] {
            let d22 = Obs::of_version(&e22, None, (0, 0), &obj, fv).unwrap().digest();
            let d23 = Obs::of_version(&e23, None, (0, 0), &obj, fv).unwrap().digest();
            assert_eq!(d22, d23, "obs mismatch for {fv:?} seed {seed}");
        }
        let mut f22 = make(22, seed);
        let mut f23 = make(23, seed);
        f22.start();
        f23.start();
        f22.run();
        f23.run();
        assert_eq!(f22.digest(), f23.digest(), "rule 23 vs rule 22 mismatch on shipped fight seed {seed}");
        assert_eq!(f22.winner, f23.winner);
    }
}

#[test]
fn rule23_shipped_champion_crit_stand_preserved_and_tactical_shift_excluded() {
    // Side-by-side regression:
    // 1. Shipped L3 Champion Guy (prone, 0 ordinary movement) lands an actual critical hit
    //    granting 15 ft Remarkable Athlete movement -> Rule 23 preserves Rule 22's Stand offer
    //    in both external and Web menus.
    // 2. Prone L5 Fighter (fighter_l5, 0 ordinary movement) activates Second Wind granting
    //    15 ft Tactical Shift -> Stand is NOT offered in either external or Web menus.
    let rows = ["HHHHHHH", "H.....H", "H.....H", "H.....H", "HHHHHHH"].map(str::to_string);
    let make_guy = |rv: i32, seed: u64| {
        let ids = ["guy".to_string(), "zombie-1".to_string()];
        let placements = [
            Placement { id: ids[0].clone(), x: 2, y: 2 },
            Placement { id: ids[1].clone(), x: 3, y: 2 },
        ];
        let mut fight = Fight::on_map_pool(
            PoolRef::from_static(ContentPool::global()),
            Grid::shared(&rows).unwrap(),
            &ids,
            &placements,
            10,
            Trace::free(seed),
        )
        .unwrap();
        fight.set_rule_version(rv);
        let mut env = Env::new(fight, [Controller::External, Controller::External], false);
        while env.fight.current() != 0 {
            let end = env.decision().unwrap().end_turn_row().unwrap();
            env.step(end).unwrap();
        }
        env.fight.units[0].movement = 0;
        env.fight.units[0].add_status(St::Prone);
        env.fight.units[1].hp = 200;
        env.fight
    };

    let mut found_crit = false;
    for seed in 1..2000u64 {
        let mut r22 = make_guy(22, seed);
        assert!(r22.units[0].t.remarkable_athlete);
        r22.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        if r22.units[0].champion_movement < 15 {
            continue;
        }
        let mut r23 = make_guy(23, seed);
        r23.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
        assert_eq!(r22.digest(), r23.digest());
        assert_eq!(r23.units[0].movement, 0);
        assert_eq!(r23.units[0].champion_movement, 15);
        let r22_stand = r22.external_decision(0, false, 1).legal.iter().any(|a| matches!(a, Act::Stand));
        let r23_stand = r23.external_decision(0, false, 1).legal.iter().any(|a| matches!(a, Act::Stand));
        assert!(r22_stand, "Rule 22 shipped Champion after crit must offer Stand");
        assert_eq!(r22_stand, r23_stand, "Rule 23 must preserve shipped Champion crit Stand");
        assert!(r23.units[0].stand_movement() >= r23.speed_of(0) / 2);
        found_crit = true;
        break;
    }
    assert!(found_crit, "no critical hit found for shipped Champion Guy");

    // Companion check: Prone fighter_l5 with 0 ordinary movement + 15 ft Tactical Shift -> NO Stand.
    let ids = ["fighter_l5".to_string(), "zombie-1".to_string()];
    let placements = [
        Placement { id: ids[0].clone(), x: 2, y: 2 },
        Placement { id: ids[1].clone(), x: 3, y: 2 },
    ];
    let mut f5 = Fight::on_map_pool(
        PoolRef::from_static(ContentPool::global()),
        Grid::shared(&rows).unwrap(),
        &ids,
        &placements,
        10,
        Trace::free(7),
    )
    .unwrap();
    f5.set_rule_version(23);
    let mut env5 = Env::new(f5, [Controller::External, Controller::External], false);
    while env5.fight.current() != 0 {
        let end = env5.decision().unwrap().end_turn_row().unwrap();
        env5.step(end).unwrap();
    }
    env5.fight.units[0].movement = 0;
    env5.fight.units[0].champion_movement = 0;
    env5.fight.units[0].add_status(St::Prone);
    env5.fight.execute_action(0, &Act::SecondWind);
    assert_eq!(env5.fight.units[0].tactical_shift_movement, 15);
    assert_eq!(env5.fight.units[0].stand_movement(), 0);
    assert!(
        !env5.fight.external_decision(0, false, 1).legal.iter().any(|a| matches!(a, Act::Stand)),
        "Prone L5 Fighter with Tactical Shift and 0 ordinary movement must NOT be offered Stand"
    );
}

#[test]
fn rule23_fighter_l5_fixtures_replay_without_divergence() {
    use std::path::Path;
    use ember_rs::batch::NATURAL20_COMMIT_RULE_23;
    use ember_rs::replay::{check_stats, install_quiet_hook, replay_file, Outcome};
    use ember_rs::tape::{Ev, Tape};

    install_quiet_hook();
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures").join("r23");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r23/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 2, "expected >= 2 rule-23 Fighter L5 fixtures, got {}", files.len());
    let pool = ContentPool::global();
    let mut failures = Vec::new();
    let mut saw_ear = false;
    let mut saw_tsm = false;

    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 23, "{name}: expected rule version 23");
        let pinned = NATURAL20_COMMIT_RULE_23;
        assert_eq!(tape.header.n20_commit, pinned, "{name}: expected pinned Rule 23 commit {pinned}");
        assert!(tape.header.units.iter().any(|u| u == "fighter_l5"), "{name}: expected fighter_l5 unit");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));
        for ev in &tape.events {
            if let Ev::State(s) = ev {
                for u in &s.units {
                    if u.id == "fighter_l5" {
                        if u.ear.unwrap_or(0) > 0 {
                            saw_ear = true;
                        }
                        if u.tsm.unwrap_or(0) > 0 {
                            saw_tsm = true;
                        }
                    }
                }
            }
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
    assert!(saw_ear, "expected fixtures/r23/ tapes to exercise pending Extra Attack (ear > 0) in state digests");
    assert!(saw_tsm, "expected fixtures/r23/ tapes to exercise pending Tactical Shift (tsm > 0) in state digests");
    assert!(failures.is_empty(), "{} of {} r23 tapes failed:\n{}", failures.len(), files.len(), failures.join("\n"));
}

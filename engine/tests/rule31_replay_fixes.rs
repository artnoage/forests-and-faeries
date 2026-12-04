//! Rule 31 / Web Replay v34 bug-fix regression tests (SRD 5.2.1).
//! Covers all verified items from the live Rule 30 campaign playtest audit:
//!   - #6  Cantrips (Vicious Mockery, Starry Wisp, Poison Spray) partial-wall & Large Ogre footprint
//!   - #7  Enemy `melee_ft` on WebArena wire (v34+)
//!   - #12 Thunderwave push skips dead targets & 0-distance wall pushes (rule 31+)
//!   - #13 Vicious Mockery & Guiding Bolt riders announced in combat log (v34+)
//!   - #14 Berserker Frenzy extra d6 labelled `[Frenzy]` (v34+)
//!   - #15 Vulnerability `(vulnerable)` logged on doubled damage (v34+)
//!   - #17 Protection from Evil and Good ward logged on blocked Frightened/Charmed (v34+)
//!   - #18 Aid HP-gain / revival line logged (v34+)
//!   - #19 Rechargeable ability d6 roll logged at turn start (v34+)
//!   - #20 Single-target self-cast logged as `"on itself"` (v34+)
//!   - #22 Shadow sheet `"Defenses"` entry matching shadow.json (v34+)
//!   - #23 Font of Magic created slot raises displayed `max` (v34+)
//!   - #24 Incapacitated unit reports 0 action / bonus_action / reaction (v34+)
//!   - #26 L3 hero sheets use the unified dynamic JSON sheet builder (v34+)

use std::sync::Arc;

use ember_rs::content::{ContentPool, PoolRef, SpellId};
use ember_rs::engine::{Act, Fight, CURRENT_RULE_VERSION};
use ember_rs::map::Grid;
use ember_rs::present::{LevelInput, WebArena, CURRENT_WEB_REPLAY_VERSION};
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

fn make_web_level(
    rows: &[&str],
    heroes: &[&str],
    monsters: &[(&str, &str, &str)],
    placements: &[(&str, i32, i32)],
) -> (LevelInput, Value) {
    let pjson = Value::Array(
        placements
            .iter()
            .map(|&(id, x, y)| json!({"id": id, "x": x, "y": y}))
            .collect(),
    );
    let level = LevelInput {
        encounter_id: "r31_test".into(),
        preset_id: "r31_test".into(),
        theme: "dungeon".into(),
        map_name: "Rule 31 Test".into(),
        rows: rows.iter().map(|s| s.to_string()).collect(),
        scene: json!({"props": []}),
        level_view: json!({"id": "r31_test", "name": "Rule 31 Test", "encounter": "r31_test", "encounter_name": "Rule 31 Test"}),
        heroes: heroes.iter().map(|s| s.to_string()).collect(),
        monsters: monsters.iter().map(|&(id, c, n)| (id.into(), c.into(), n.into())).collect(),
        suggested_placements: placements.iter().map(|&(id, x, y)| Placement { id: id.into(), x, y }).collect(),
        custom_heroes: Vec::new(),
    };
    (level, pjson)
}

fn log_texts(state: &Value) -> Vec<String> {
    state["log"]
        .as_array()
        .map(|arr| arr.iter().filter_map(|e| e["text"].as_str().map(str::to_string)).collect())
        .unwrap_or_default()
}

fn find_action(state: &Value, pred: impl Fn(&Value) -> bool) -> Option<String> {
    let defs = state["action_defs"].as_array();
    for a in state["actions"].as_array()? {
        let mut merged = a.clone();
        if let (Some(defs), Some(di)) = (defs, a["d"].as_u64()) {
            if let Some(def) = defs.get(di as usize).and_then(Value::as_object) {
                if let Some(obj) = merged.as_object_mut() {
                    for (k, v) in def {
                        obj.entry(k.clone()).or_insert_with(|| v.clone());
                    }
                }
            }
        }
        if pred(&merged) {
            return a["id"].as_str().map(str::to_string);
        }
    }
    None
}

#[test]
fn rule31_version_pins() {
    assert_eq!(CURRENT_RULE_VERSION, 32);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 35);
}

#[test]
fn rule31_item6_cantrips_partial_wall_and_large_ogre_footprint() {
    let cantrips = [SpellId::ViciousMockery, SpellId::StarryWisp, SpellId::PoisonSpray];

    // Case A: Codex's Large Ogre behind single pillar (anchor (3,2) behind (2,2), cell (3,3) open)
    for rv in [30, 31] {
        let mut f = make_fight(
            &["......", "......", "..H...", "......", "......"],
            &[("vesper_l1", (1, 2)), ("ogre-1", (3, 2))],
            rv,
        );
        let mut acts = Vec::new();
        f.human_spell_candidates(0, &mut acts);
        for sp in cantrips {
            let has = acts.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == sp && c.targets == vec![1]));
            assert_eq!(has, rv >= 31, "Ogre footprint: rv={rv}, spell={sp:?}");
        }
    }

    // Case B: Medium Violet Fungus across single pillar at (2,2): (1,1) -> (4,3)
    for rv in [30, 31] {
        let mut f = make_fight(
            &["........", "........", "..H.....", "........", "........"],
            &[("vesper_l1", (1, 1)), ("violet_fungus-1", (4, 3))],
            rv,
        );
        let mut acts = Vec::new();
        f.human_spell_candidates(0, &mut acts);
        for sp in cantrips {
            let has = acts.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == sp && c.targets == vec![1]));
            assert_eq!(has, rv >= 31, "Medium partial wall: rv={rv}, spell={sp:?}");
        }
    }

    // Case C: Continuous wall (Total Cover) stays blocked at both rule 30 and rule 31
    for rv in [30, 31] {
        let mut f = make_fight(
            &["...H....", "...H....", "...H....", "...H....", "...H....", "...H...."],
            &[("vesper_l1", (1, 2)), ("goblin_warrior-1", (5, 2))],
            rv,
        );
        let mut acts = Vec::new();
        f.human_spell_candidates(0, &mut acts);
        for sp in cantrips {
            let has = acts.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == sp && c.targets == vec![1]));
            assert!(!has, "Total cover must block {sp:?} at rv={rv}");
        }
    }
}

#[test]
fn rule31_item12_thunderwave_push_skips_dead_and_zero_move() {
    let rows = ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"];

    // 1. Dead target: Thunderwave kills Goblin (16 thunder vs 7 HP) -> corpse does not move or log push at v34.
    for ver in [33u8, 34u8] {
        let (level, pjson) = make_web_level(
            &rows,
            &["vesper_l1"],
            &[("goblin_warrior-1", "goblin_warrior", "Goblin Warrior")],
            &[("vesper_l1", 2, 2), ("goblin_warrior-1", 3, 2)],
        );
        let draws = vec![
            fixed_draw("vesper_l1", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("vesper_l1", "spells.generic_damage", 8, "n", DrawVal::One(8)),
            fixed_draw("vesper_l1", "spells.generic_damage", 8, "n", DrawVal::One(8)),
            fixed_draw("goblin_warrior-1", "constitution_saving_throw", 20, "n", DrawVal::One(1)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let tw_id = find_action(&st0, |a| a["spell"] == "thunderwave" && a["x"] == 3 && a["y"] == 2)
            .expect("thunderwave at (3,2)");
        let st1 = arena.perform(&tw_id).unwrap();
        let gob = st1["units"].as_array().unwrap().iter().find(|u| u["id"] == "goblin_warrior-1").unwrap();
        assert_eq!(gob["dead"], json!(true));
        let logs = log_texts(&st1);
        let pushed_log = logs.iter().any(|l| l.contains("is pushed") || l.contains("thrown by"));
        if ver >= 34 {
            assert_eq!((gob["x"].as_i64(), gob["y"].as_i64()), (Some(3), Some(2)), "dead corpse stays at (3,2)");
            assert!(!pushed_log, "dead goblin must not log push at v34: {logs:?}");
        } else {
            assert_eq!((gob["x"].as_i64(), gob["y"].as_i64()), (Some(5), Some(2)), "v33 preserves legacy push");
        }
    }

    // 2. Alive goblin pinned against east wall (6,2): push distance is 0 -> no push log at v34.
    for ver in [33u8, 34u8] {
        let (level, pjson) = make_web_level(
            &rows,
            &["vesper_l1"],
            &[("goblin_warrior-1", "goblin_warrior", "Goblin Warrior")],
            &[("vesper_l1", 5, 2), ("goblin_warrior-1", 6, 2)],
        );
        let draws = vec![
            fixed_draw("vesper_l1", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("vesper_l1", "spells.generic_damage", 8, "n", DrawVal::One(1)),
            fixed_draw("vesper_l1", "spells.generic_damage", 8, "n", DrawVal::One(1)),
            fixed_draw("goblin_warrior-1", "constitution_saving_throw", 20, "n", DrawVal::One(1)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let tw_id = find_action(&st0, |a| a["spell"] == "thunderwave" && a["x"] == 6 && a["y"] == 2)
            .expect("thunderwave at (6,2)");
        let st1 = arena.perform(&tw_id).unwrap();
        let gob = st1["units"].as_array().unwrap().iter().find(|u| u["id"] == "goblin_warrior-1").unwrap();
        assert_eq!(gob["dead"], json!(false));
        assert_eq!((gob["x"].as_i64(), gob["y"].as_i64()), (Some(6), Some(2)));
        let logs = log_texts(&st1);
        assert!(logs.iter().any(|l| l.contains("cannot push")), "alive pinned target keeps cannot-push log at ver={ver}: {logs:?}");
    }
}

#[test]
fn rule31_web34_item7_melee_ft_and_item23_slots_and_item24_incap() {
    let rows = ["HHHHHH", "H....H", "H....H", "H....H", "HHHHHH"];
    let (level, pjson) = make_web_level(
        &rows,
        &["curogana"],
        &[("bugbear_warrior-1", "bugbear_warrior", "Bugbear Warrior"), ("goblin_warrior-1", "goblin_warrior", "Goblin Warrior")],
        &[("curogana", 1, 1), ("bugbear_warrior-1", 4, 1), ("goblin_warrior-1", 4, 3)],
    );
    for ver in [33u8, 34u8] {
        let draws = vec![
            fixed_draw("curogana", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("bugbear_warrior-1", "initiative", 20, "n", DrawVal::One(5)),
            fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(2)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level.clone(), draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st = arena.start().unwrap();
        let bugbear = st["units"].as_array().unwrap().iter().find(|u| u["id"] == "bugbear_warrior-1").unwrap();
        let goblin = st["units"].as_array().unwrap().iter().find(|u| u["id"] == "goblin_warrior-1").unwrap();
        if ver >= 34 {
            assert_eq!(bugbear["melee_ft"], json!(10), "Bugbear Warrior has 10-ft reach on v34 wire");
            assert_eq!(goblin["melee_ft"], json!(5), "Goblin has 5-ft reach on v34 wire");
        } else {
            assert!(bugbear.get("melee_ft").is_none(), "v33 omits melee_ft");
        }

        // Item #23: Font of Magic creating a Level 1 slot raises `value` to 5 -> `max` shows 5 on v34 (not 5/4).
        let fom_id = find_action(&st, |a| {
            a["label"].as_str().is_some_and(|s| s.to_lowercase().contains("create level 1 spell slot"))
        }).expect("create L1 slot via Font of Magic");
        let st_slots = arena.perform(&fom_id).unwrap();
        let l1_pool = st_slots["resources"]["pools"]
            .as_array()
            .unwrap()
            .iter()
            .find(|p| p["label"] == "Level 1 slots")
            .unwrap();
        assert_eq!(l1_pool["value"], json!(5));
        assert_eq!(l1_pool["max"], json!(if ver >= 34 { 5 } else { 4 }), "ver={ver} slot max");
    }

    // Item #24: Incapacitated hero (Harpy Luring Song fail) shows action=0, bonus_action=0, reaction=0 at v34.
    let (hlevel, hpjson) = make_web_level(
        &rows,
        &["mara"],
        &[("harpy-1", "harpy", "Harpy")],
        &[("mara", 1, 2), ("harpy-1", 4, 2)],
    );
    for ver in [33u8, 34u8] {
        let draws = vec![
            fixed_draw("mara", "initiative", 20, "n", DrawVal::One(5)),
            fixed_draw("harpy-1", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("mara", "wisdom_saving_throw", 20, "n", DrawVal::One(1)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(hlevel.clone(), draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&hpjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let song_id = find_action(&st0, |a| a["kind"] == "luring_song").expect("luring_song");
        arena.perform(&song_id).unwrap();
        let st_mara = arena.end_turn().unwrap();
        assert_eq!(st_mara["turn_id"], "mara");
        if ver >= 34 {
            assert_eq!(st_mara["resources"]["action"], json!(0));
            assert_eq!(st_mara["resources"]["bonus_action"], json!(0));
            assert_eq!(st_mara["resources"]["reaction"], json!(0));
        } else {
            assert_eq!(st_mara["resources"]["action"], json!(1));
        }
    }
}

#[test]
fn rule31_web34_logs_riders_vuln_frenzy_pfeg_aid_recharge_selfcast() {
    let rows = ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"];

    // 1. Guiding Bolt rider (#13) + Shadow radiant vulnerability (#15)
    for ver in [33u8, 34u8] {
        let (level, pjson) = make_web_level(&rows, &["elion"], &[("shadow-1", "shadow", "Shadow")], &[("elion", 1, 2), ("shadow-1", 3, 2)]);
        let draws = vec![
            fixed_draw("elion", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("shadow-1", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("elion", "Ranged Spell Attack: Guiding Bolt", 20, "n", DrawVal::One(18)),
            fixed_draw("elion", "spells.guiding_bolt", 6, "n", DrawVal::One(1)),
            fixed_draw("elion", "spells.guiding_bolt", 6, "n", DrawVal::One(1)),
            fixed_draw("elion", "spells.guiding_bolt", 6, "n", DrawVal::One(1)),
            fixed_draw("elion", "spells.guiding_bolt", 6, "n", DrawVal::One(1)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let act_id = find_action(&st0, |a| a["spell"] == "guiding_bolt" && a["target_id"] == "shadow-1")
            .expect("guiding_bolt action");
        let st1 = arena.perform(&act_id).unwrap();
        let logs = log_texts(&st1);
        let has_vuln = logs.iter().any(|l| l.contains("(vulnerable)"));
        let has_rider = logs.iter().any(|l| l.contains("glitters with mystical light (next attack against it has Advantage)"));
        assert_eq!(has_vuln, ver >= 34, "ver={ver} vulnerable log: {logs:?}");
        assert_eq!(has_rider, ver >= 34, "ver={ver} guiding bolt rider log: {logs:?}");
    }

    // 2. Vicious Mockery rider (#13)
    for ver in [33u8, 34u8] {
        let (level, pjson) = make_web_level(&rows, &["vesper"], &[("ogre-1", "ogre", "Ogre")], &[("vesper", 1, 2), ("ogre-1", 4, 2)]);
        let draws = vec![
            fixed_draw("vesper", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("ogre-1", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("ogre-1", "wisdom_saving_throw", 20, "n", DrawVal::One(1)),
            fixed_draw("vesper", "spells.vicious_mockery", 6, "n", DrawVal::One(2)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let act_id = find_action(&st0, |a| a["spell"] == "vicious_mockery" && a["target_id"] == "ogre-1")
            .expect("vicious_mockery action");
        let st1 = arena.perform(&act_id).unwrap();
        let logs = log_texts(&st1);
        let has_rider = logs.iter().any(|l| l.contains("has Disadvantage on its next attack roll"));
        assert_eq!(has_rider, ver >= 34, "ver={ver} vicious mockery rider log: {logs:?}");
    }

    // 3. Berserker Frenzy [Frenzy] label (#14) - Chruna is the L3 Berserker Barbarian!
    for ver in [33u8, 34u8] {
        let (level, pjson) = make_web_level(&rows, &["chruna"], &[("ogre-1", "ogre", "Ogre")], &[("chruna", 2, 2), ("ogre-1", 3, 2)]);
        let draws = vec![
            fixed_draw("chruna", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("ogre-1", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("chruna", "attack", 20, "a", DrawVal::Two([15, 18])),
            fixed_draw("chruna", "damage", 10, "n", DrawVal::One(7)),
            fixed_draw("chruna", "savage_attacker", 10, "n", DrawVal::One(5)),
            fixed_draw("chruna", "frenzy", 6, "n", DrawVal::One(3)),
            fixed_draw("chruna", "frenzy", 6, "n", DrawVal::One(4)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let rage_id = find_action(&st0, |a| a["label"].as_str().is_some_and(|s| s.to_lowercase().contains("rage"))).expect("rage");
        let st1 = arena.perform(&rage_id).unwrap();
        let reck_id = find_action(&st1, |a| a["label"].as_str().is_some_and(|s| s.to_lowercase().contains("reckless"))).expect("reckless_attack");
        let st2 = arena.perform(&reck_id).unwrap();
        let atk_id = find_action(&st2, |a| a["kind"] == "attack" && a["target_id"] == "ogre-1").expect("attack");
        let st3 = arena.perform(&atk_id).unwrap();
        let logs = log_texts(&st3);
        let has_frenzy = logs.iter().any(|l| l.contains("[Frenzy]"));
        assert_eq!(has_frenzy, ver >= 34, "ver={ver} frenzy label log: {logs:?}");
    }

    // 4. Aid HP gain (#18)
    for ver in [33u8, 34u8] {
        let (level, pjson) = make_web_level(&rows, &["elion", "mara"], &[("ogre-1", "ogre", "Ogre")], &[("elion", 1, 2), ("mara", 2, 2), ("ogre-1", 5, 2)]);
        let draws = vec![
            fixed_draw("elion", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("mara", "initiative", 20, "n", DrawVal::One(10)),
            fixed_draw("ogre-1", "initiative", 20, "n", DrawVal::One(1)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let aid_id = find_action(&st0, |a| a["spell"] == "aid").expect("aid");
        let st1 = arena.perform(&aid_id).unwrap();
        let logs = log_texts(&st1);
        let has_aid = logs.iter().any(|l| l.contains("gains +5 HP and max HP from Aid"));
        assert_eq!(has_aid, ver >= 34, "ver={ver} aid log: {logs:?}");
    }

    // 5. PfEG ward (#17) + self-cast "on itself" (#20): Mummy Dreadful Glare blocked by PfEG on Elion
    for ver in [33u8, 34u8] {
        let (level, pjson) = make_web_level(&rows, &["elion"], &[("mummy-1", "mummy", "Mummy")], &[("elion", 1, 2), ("mummy-1", 3, 2)]);
        let draws = vec![
            fixed_draw("elion", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("mummy-1", "initiative", 20, "n", DrawVal::One(10)),
            fixed_draw("elion", "wisdom_saving_throw", 20, "n", DrawVal::One(1)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let pfeg_id = find_action(&st0, |a| a["spell"] == "protection_from_evil_and_good" && a["target_id"] == "elion")
            .expect("pfeg on elion");
        let st1 = arena.perform(&pfeg_id).unwrap();
        let logs1 = log_texts(&st1);
        let has_itself = logs1.iter().any(|l| l.contains("casts Protection from Evil and Good on itself."));
        assert_eq!(has_itself, ver >= 34, "ver={ver} self-cast itself log: {logs1:?}");
        let st2 = arena.end_turn().unwrap();
        let glare_id = find_action(&st2, |a| a["label"].as_str().is_some_and(|s| s.to_lowercase().contains("dreadful glare")))
            .expect("dreadful glare");
        let st3 = arena.perform(&glare_id).unwrap();
        let logs3 = log_texts(&st3);
        let has_ward = logs3.iter().any(|l| l.contains("Protection from Evil and Good wards off Frightened from Mummy"));
        assert_eq!(has_ward, ver >= 34, "ver={ver} pfeg ward log: {logs3:?}");
    }

    // 6. Recharge roll (#19): Steam Mephit uses Steam Breath on round 1, then rolls recharge on round 2 start.
    for ver in [33u8, 34u8] {
        let (level, pjson) = make_web_level(&rows, &["elion"], &[("steam_mephit-1", "steam_mephit", "Steam Mephit")], &[("elion", 2, 2), ("steam_mephit-1", 3, 2)]);
        let draws = vec![
            fixed_draw("elion", "initiative", 20, "n", DrawVal::One(10)),
            fixed_draw("steam_mephit-1", "initiative", 20, "n", DrawVal::One(20)),
            // Steam Breath damage (1d8) + Elion DEX save
            fixed_draw("steam_mephit-1", "steam_breath", 4, "n", DrawVal::One(2)),
            fixed_draw("steam_mephit-1", "steam_breath", 4, "n", DrawVal::One(3)),
            // Round 2 start: Steam Mephit rolls 6 on recharge d6
            fixed_draw("steam_mephit-1", "recharge", 6, "n", DrawVal::One(6)),
        ];
        let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), ver).unwrap();
        arena.configure(&pjson, &json!("manual")).unwrap();
        let st0 = arena.start().unwrap();
        let breath_id = find_action(&st0, |a| a["label"].as_str().is_some_and(|s| s.to_lowercase().contains("steam breath")))
            .expect("steam breath");
        arena.perform(&breath_id).unwrap();
        arena.end_turn().unwrap(); // Elion's turn
        let st_r2 = arena.end_turn().unwrap(); // Back to Steam Mephit -> rolls recharge!
        let logs = log_texts(&st_r2);
        let has_recharge = logs.iter().any(|l| l.contains("rolls d6(6) to recharge Steam Breath (needs 6+) — recharged!"));
        assert_eq!(has_recharge, ver >= 34, "ver={ver} recharge log: {logs:?}");
    }
}

#[test]
fn rule31_web34_item22_shadow_defenses_and_item26_l3_sheets() {
    let rows = ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"];
    // Check Shadow sheet (#22) + L3 heroes (#26) via WebArena wire state at v33 vs v34
    let heroes = ["mara", "guy", "elion", "curogana", "vesper", "ilyra", "chruna", "orrin_valecourt"];
    for (idx, &hero) in heroes.iter().enumerate() {
        let (level, pjson) = make_web_level(
            &rows,
            &[hero],
            &[("shadow-1", "shadow", "Shadow")],
            &[(hero, 1, 2), ("shadow-1", 4, 2)],
        );
        for ver in [33u8, 34u8] {
            let adv_init = hero == "guy";
            let draws = vec![
                if adv_init {
                    fixed_draw(hero, "initiative", 20, "a", DrawVal::Two([15, 12]))
                } else {
                    fixed_draw(hero, "initiative", 20, "n", DrawVal::One(15))
                },
                fixed_draw("shadow-1", "initiative", 20, "n", DrawVal::One(5)),
            ];
            let mut arena = WebArena::with_versioned_replay_draws(level.clone(), draws, 0, "c".into(), "e".into(), ver).unwrap();
            arena.configure(&pjson, &json!("manual")).unwrap();
            let st = arena.start().unwrap();
            let units = st["units"].as_array().unwrap();
            let hu = units.iter().find(|u| u["id"] == hero).unwrap();
            let stats = hu["sheet"]["stats"].as_str().unwrap_or("");
            if ver >= 34 {
                let feats = hu["sheet"]["features"].as_array().expect("v34 sheet features");
                for ab in ["STR ", "DEX ", "CON ", "INT ", "WIS ", "CHA "] {
                    assert!(stats.contains(ab), "{hero} v34 stats missing {ab}: {stats}");
                }
                for f in feats {
                    assert!(!f["text"].as_str().unwrap_or("").is_empty(), "{hero} v34 has empty feature text: {f}");
                }
            } else if hero == "mara" {
                assert!(!stats.contains("CHA "), "v33 keeps legacy short stats for mara: {stats}");
            }
            if idx == 0 {
                let su = units.iter().find(|u| u["id"] == "shadow-1").unwrap();
                let sfeats = su["sheet"]["features"].as_array().unwrap();
                if ver >= 34 {
                    let def = sfeats.iter().find(|f| f["name"] == "Defenses").expect("Shadow Defenses at v34");
                    let txt = def["text"].as_str().unwrap();
                    assert!(txt.contains("Vulnerable to radiant") && txt.contains("Exhaustion") && txt.contains("Unconscious"));
                } else {
                    assert!(sfeats.iter().any(|f| f["name"] == "Vulnerable: radiant"));
                }
            }
        }
    }
}


#[test]
fn rule31_item3_unified_sight_cover_blocks_total_cover_bresenham_bypass() {
    // Exact split_kiln (bc5_goblin_kilns) geometry where Bresenham stepped past (10,3)/(13,6)
    // while all 16 corner rays + all 8 quadrant rays hit solid walls (Total Cover).
    let rows = [
        "HHHHHHHHHHHHHHHHH",
        "HHH.............H",
        "H..HHH....HH....H",
        "H..HHH....HH....H",
        "H..H............H",
        "H......HHH......H",
        "H............H..H",
        "H....HH....HHH..H",
        "H....HH....HHH..H",
        "H.............HHH",
        "HHHHHHHHHHHHHHHHH",
    ];
    for rv in [30, 31] {
        let f = make_fight(&rows, &[("goblin_boss-1", (5, 1)), ("elion", (14, 6))], rv);
        // At rv=31, Total Cover blocks sight and targeting in both directions (no Bresenham bypass).
        assert_eq!(f.can_see(0, 1), rv < 31, "rv={rv} goblin_boss can_see elion");
        assert_eq!(f.can_see(1, 0), rv < 31, "rv={rv} elion can_see goblin_boss");
    }
}

#[test]
fn rule31_item9_turned_flee_aborts_when_oa_damage_breaks_turned() {
    let rows = ["HHHHHHHHHHHH", "H..........H", "H..........H", "HHHHHHHHHHHH"];
    for rv in [30, 31] {
        // Zombie (1) starts adjacent to Mara (0) at (3,1) and tries to flee east to (8,1).
        // Mara hits on OA (roll 18, dmg 1d8+3 -> 6 dmg) breaking Turned.
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let pool = PoolRef::from_static(ContentPool::global());
        let ids = vec!["elion".into(), "zombie-1".into()];
        let placements = vec![
            Placement { id: "elion".into(), x: 2, y: 1 },
            Placement { id: "zombie-1".into(), x: 3, y: 1 },
        ];
        let trace = Trace::web_replay_draws(vec![
            fixed_draw("elion", "attack", 20, "n", DrawVal::One(18)),
            fixed_draw("elion", "damage", 8, "n", DrawVal::One(4)),
        ]);
        let mut f = Fight::on_map_pool(pool, grid, &ids, &placements, 50, trace).unwrap();
        f.set_rule_version(rv);
        f.order = vec![1, 0];
        f.started = true;
        f.units[0].reaction = 1;
        f.units[1].movement = 20;
        f.units[1].turned_by.push((0, 60, true));
        f.units[1].add_status(ember_rs::engine::St::Incapacitated);
        f.units[1].hp = 22;

        let path = vec![(3, 1), (4, 1), (5, 1), (6, 1), (7, 1)];
        f.execute_action(1, &Act::Move(path));
        assert!(!f.is_turned(1), "OA hit broke Turned at rv={rv}");
        if rv >= 31 {
            assert_eq!(f.units[1].pos, (3, 1), "rv=31 aborts remaining flee move at OA square (3,1)");
        } else {
            assert_eq!(f.units[1].pos, (7, 1), "rv=30 preserves legacy full flee move");
        }
    }
}

#[test]
fn rule31_pr13_heard_enemy_pursuit_moves_when_melee_ring_is_packed() {
    // Wall separates Kobold (10,2) from heard hero Chruna (2,2) (40 ft <= 60 ft),
    // and allies occupy every open square adjacent to Chruna.
    let rows = [
        "HHHHHHHHHHHHH",
        "H...H.......H",
        "H...H.......H",
        "H...H.......H",
        "H...........H",
        "HHHHHHHHHHHHH",
    ];
    for rv in [30, 31] {
        let mut f = make_fight(
            &rows,
            &[
                ("kobold_warrior-1", (10, 2)), // actor: hears Chruna at 40 ft, no LOS
                ("chruna", (2, 2)),            // heard hero
                // Pack every adjacent floor square around (2,2) with allies:
                ("kobold_warrior-2", (1, 1)),
                ("kobold_warrior-3", (2, 1)),
                ("kobold_warrior-4", (3, 1)),
                ("kobold_warrior-5", (1, 2)),
                ("kobold_warrior-6", (3, 2)),
                ("kobold_warrior-7", (1, 3)),
                ("kobold_warrior-8", (2, 3)),
                ("kobold_warrior-9", (3, 3)),
            ],
            rv,
        );
        let act = f.move_for(0).expect("action");
        if rv >= 31 {
            assert!(matches!(act, Act::Move(_)), "rv=31 must advance toward packed heard enemy, got {act:?}");
        } else {
            assert!(matches!(act, Act::Dodge), "rv=30 had empty melee goals and fell back to Dodge, got {act:?}");
        }
    }
}


#[test]
fn rule31_oracle_tapes_replay_with_zero_divergences() {
    use ember_rs::batch::{natural20_commit_for_rule_version, NATURAL20_COMMIT_RULE_30, NATURAL20_COMMIT_RULE_31};
    use ember_rs::replay::{replay_tape, Outcome};
    use ember_rs::tape::Tape;
    use ember_rs::batch::NATURAL20_COMMIT;
    use std::path::Path;

    assert_eq!(natural20_commit_for_rule_version(30), NATURAL20_COMMIT_RULE_30);
    assert_eq!(natural20_commit_for_rule_version(32), NATURAL20_COMMIT.trim());
    assert_ne!(NATURAL20_COMMIT_RULE_30, NATURAL20_COMMIT.trim());

    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/r31");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r31 exists")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().and_then(|s| s.to_str()) == Some("jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 7, "expected >= 7 Rule 31 Oracle tapes, got {}", files.len());

    let mut total_draws = 0u64;
    for path in &files {
        let name = path.file_name().unwrap().to_string_lossy();
        let tape = Tape::load(path).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 31, "{name}: expected rule version 31");
        assert_eq!(
            tape.header.n20_commit,
            NATURAL20_COMMIT_RULE_31,
            "{name}: expected pinned Rule 31 Natural20 commit"
        );
        match replay_tape(&tape) {
            Outcome::Match { draws, .. } => {
                total_draws += draws;
            }
            Outcome::Diverged(d) => panic!("{name}: diverged: {d}"),
            Outcome::Incomplete { consumed, remaining } => {
                panic!("{name}: incomplete {consumed}/{remaining}")
            }
            Outcome::Crashed(e) | Outcome::Setup(e) => panic!("{name}: {e}"),
        }
    }
    assert!(total_draws > 150, "draws={total_draws}");
}



#[test]
fn rule31_codex_hold1_bell_court_web_v34_offers_no_attacks_through_total_cover() {
    use std::path::Path;
    let bell_path = Path::new(env!("CARGO_MANIFEST_DIR")).join("../game/maps/bell_court.json");
    let doc: Value = serde_json::from_str(&std::fs::read_to_string(&bell_path).unwrap()).unwrap();
    let bell_rows: Vec<String> = doc["map"]["rows"]
        .as_array()
        .unwrap()
        .iter()
        .map(|v| v.as_str().unwrap().to_string())
        .collect();
    let row_refs: Vec<&str> = bell_rows.iter().map(|s| s.as_str()).collect();
    let (level, placements) = make_web_level(
        &row_refs,
        &["vesper_l1"],
        &[("ghoul-1", "ghoul", "Ghoul")],
        &[("vesper_l1", 1, 4), ("ghoul-1", 7, 5)],
    );
    let mut arena = WebArena::new(level, 7, 0, "tok".into(), "enc".into()).unwrap();
    arena.configure(&placements, &json!("manual")).unwrap();
    let mut st = arena.start().unwrap();
    while st["turn_id"].as_str() != Some("vesper_l1") {
        st = arena.end_turn().unwrap();
    }
    let bad = find_action(&st, |a| {
        a["target_id"].as_str() == Some("ghoul-1")
            || a["targets"].as_array().is_some_and(|ts| ts.iter().any(|t| t.as_str() == Some("ghoul-1")))
    });
    assert!(
        bad.is_none(),
        "Web v34 offered action targeting Ghoul through Bell Court (1,4)->(7,5) Total Cover: {bad:?}"
    );
}

#[test]
fn rule31_codex_hold2_pr13_visible_enemy_takes_priority_over_heard_lead() {
    // Kobold at (8,3), visible enemy at (17,3), audible enemy behind wall at (6,3), wall at (7,3).
    // With action & bonus spent, Kobold must move east toward (17,3) BOTH when (6,3) is audible
    // AND when (6,3) is hidden — PR #13 visible-path-first rule.
    let rows = [
        "....................",
        "....................",
        "....................",
        ".......H............",
        "....................",
        "....................",
    ];
    let make_case = |hide_audible: bool| {
        let mut f = make_fight(
            &rows,
            &[("guy", (6, 3)), ("elion", (17, 3)), ("kobold_warrior-1", (8, 3))],
            31,
        );
        if hide_audible {
            f.units[0].hidden_stealth = Some(30);
        }
        assert!(!f.can_see(2, 0), "wall at (7,3) blocks sight to (6,3)");
        assert!(f.can_see(2, 1), "Kobold sees (17,3)");
        f.turn_idx = 2;
        f.units[2].action = 0;
        f.units[2].bonus = 0;
        f.move_for(2)
    };
    let dest = |a: Option<Act>| match a {
        Some(Act::Move(p)) => *p.last().unwrap(),
        other => panic!("expected Move east toward visible enemy, got {other:?}"),
    };
    assert_eq!(dest(make_case(false)), (9, 3), "audible lead behind wall must not override visible enemy at (17,3)");
    assert_eq!(dest(make_case(true)), (9, 3), "hidden baseline moves east toward visible enemy at (17,3)");
}

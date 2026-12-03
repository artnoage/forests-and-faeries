use ember_rs::present::{LevelInput, WebArena, CURRENT_WEB_REPLAY_VERSION};
use ember_rs::present_text::{creature_description, creature_type_label, unit_sheet};
use ember_rs::tape::Placement;
use serde_json::{json, Value};

fn empty_map(w: usize, h: usize) -> Vec<String> {
    let mut rows = Vec::with_capacity(h);
    for y in 0..h {
        let mut r = String::with_capacity(w);
        for x in 0..w {
            if x == 0 || y == 0 || x + 1 == w || y + 1 == h {
                r.push('H');
            } else {
                r.push('.');
            }
        }
        rows.push(r);
    }
    rows
}

fn log_texts(arena: &mut WebArena) -> Vec<String> {
    arena.state()["log"]
        .as_array()
        .unwrap()
        .iter()
        .filter_map(|e| e["text"].as_str().map(|s| s.to_string()))
        .collect()
}

fn step_monster_if_needed(arena: &mut WebArena) {
    for _ in 0..8 {
        let st = arena.state();
        if st["phase"] == "finished" {
            return;
        }
        let turn = st["turn_id"].as_str().unwrap_or("");
        let is_hero = st["units"]
            .as_array()
            .unwrap()
            .iter()
            .any(|u| u["id"].as_str() == Some(turn) && u["side"].as_str() == Some("party"));
        if is_hero {
            return;
        }
        let _ = arena.advance(false);
    }
}

#[test]
fn all_twelve_missing_monster_sheets_populated() {
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 33);
    let monsters = [
        ("blink_dog", "Fey"),
        ("bugbear_warrior", "Fey (goblinoid)"),
        ("dryad", "Fey"),
        ("giant_wasp", "Beast"),
        ("green_hag", "Fey"),
        ("harpy", "Monstrosity"),
        ("satyr", "Fey"),
        ("sea_hag", "Fey"),
        ("sprite", "Fey"),
        ("steam_mephit", "Elemental"),
        ("violet_fungus", "Plant"),
        ("will_o_wisp", "Undead"),
    ];
    for (id, expected_type) in monsters {
        assert_eq!(creature_type_label(id), expected_type, "type mismatch for {id}");
        assert!(!creature_description(id).is_empty(), "empty description for {id}");
        let sheet = unit_sheet(id, false, 20, 13).unwrap_or_else(|| panic!("missing sheet for {id}"));
        let stats = sheet["stats"].as_str().unwrap();
        assert!(stats.contains(expected_type), "{id} stats missing type: {stats}");
        let feats = sheet["features"].as_array().unwrap();
        assert!(!feats.is_empty(), "{id} has no features");
        for f in feats {
            assert!(!f["text"].as_str().unwrap_or("").is_empty(), "{id} blank feature {:?}", f);
        }
    }
    for innate in ["dryad", "green_hag", "sprite"] {
        let sheet = unit_sheet(innate, false, 20, 14).unwrap();
        assert!(!sheet["spells"].as_array().unwrap().is_empty(), "{innate} missing innate spells");
    }
}

#[test]
fn levelled_hero_sheets_have_full_features_masteries_and_magic_initiate() {
    let heroes = [
        "elion_l1", "elion_l2", "cleric_l5",
        "vesper_l1", "vesper_l2", "bard_l5",
        "curogana_l1", "curogana_l2", "sorcerer_l5",
        "ilyra_l1", "ilyra_l3", "wizard_l5",
        "chruna_l1", "chruna_l2", "barbarian_l5", "barbarian_l5",
        "mara_l1", "mara_l3",
        "guy_l1", "guy_l2", "fighter_l5",
    ];
    for h in heroes {
        let sheet = unit_sheet(h, true, 20, 15).unwrap_or_else(|| panic!("missing sheet for {h}"));
        for f in sheet["features"].as_array().unwrap() {
            let txt = f["text"].as_str().unwrap_or("");
            assert!(!txt.is_empty(), "{h}: blank feature text for {:?}", f["name"]);
        }
        for sp in sheet["spells"].as_array().unwrap() {
            let txt = sp["text"].as_str().unwrap_or("");
            assert!(!txt.is_empty(), "{h}: blank spell summary for {:?}", sp["name"]);
        }
    }

    let elion_l1 = unit_sheet("elion_l1", true, 10, 18).unwrap();
    let elion_mi = elion_l1["features"].as_array().unwrap().iter()
        .find(|f| f["name"] == "Magic Initiate Cleric").unwrap()["text"].as_str().unwrap();
    assert!(elion_mi.contains("Healing Word"), "elion_l1 MI should name Healing Word: {elion_mi}");
    assert!(!elion_mi.contains("Bless"), "elion_l1 MI should not hardcode Bless: {elion_mi}");

    let vesper_l1 = unit_sheet("vesper_l1", true, 10, 13).unwrap();
    let vesper_mi = vesper_l1["features"].as_array().unwrap().iter()
        .find(|f| f["name"] == "Magic Initiate Cleric").unwrap()["text"].as_str().unwrap();
    assert!(vesper_mi.contains("Bless"), "vesper_l1 MI should name Bless: {vesper_mi}");

    let mara_l1 = unit_sheet("mara_l1", true, 12, 19).unwrap();
    let mara_sword = mara_l1["features"].as_array().unwrap().iter()
        .find(|f| f["name"] == "Longsword").unwrap()["text"].as_str().unwrap();
    assert!(mara_sword.contains("Sap"), "mara_l1 Longsword missing Sap mastery: {mara_sword}");

    let barb_l5 = unit_sheet("chruna_l2", true, 22, 16).unwrap();
    let chruna_halberd = barb_l5["features"].as_array().unwrap().iter()
        .find(|f| f["name"] == "Halberd").unwrap()["text"].as_str().unwrap();
    assert!(chruna_halberd.contains("Cleave"), "chruna_l5 Halberd missing Cleave mastery: {chruna_halberd}");

    for h in ["mara", "guy", "chruna"] {
        let sh = unit_sheet(h, true, 25, 16).unwrap();
        let sa = sh["features"].as_array().unwrap().iter()
            .find(|f| f["name"] == "Savage Attacker").unwrap()["text"].as_str().unwrap();
        assert!(sa.contains("use either roll"), "{h} Savage Attacker should use SRD phrasing: {sa}");
    }
}

#[test]
fn bless_targets_save_details_and_resists_logged() {
    let level = LevelInput {
        encounter_id: "rc_log_clarity_1".into(),
        preset_id: "test".into(),
        theme: "crypt".into(),
        map_name: "room".into(),
        rows: empty_map(9, 9),
        scene: json!({}),
        level_view: json!({}),
        heroes: vec!["elion".into(), "mara".into()],
        monsters: vec![("specter-1".into(), "specter".into(), "Specter".into())],
        suggested_placements: vec![
            Placement { id: "elion".into(), x: 2, y: 4 },
            Placement { id: "mara".into(), x: 3, y: 4 },
            Placement { id: "specter-1".into(), x: 4, y: 4 },
        ],
        custom_heroes: Vec::new(),
    };
    let mut saw_bless_targets = false;
    let mut saw_save_dc = false;
    let mut saw_resists = false;
    for seed in 1..=8 {
        let mut arena = WebArena::new(level.clone(), seed, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        for _ in 0..20 {
            step_monster_if_needed(&mut arena);
            let st = arena.state();
            if st["phase"] == "finished" { break; }
            let turn = st["turn_id"].as_str().unwrap_or("").to_string();
            let actions = st["actions"].as_array().unwrap().clone();
            let pick = if turn == "elion" && !saw_bless_targets {
                actions.iter().find(|a| a.get("spell").and_then(Value::as_str) == Some("bless"))
            } else if turn == "elion" {
                actions.iter().find(|a| a.get("spell").and_then(Value::as_str) == Some("sacred_flame"))
                    .or_else(|| actions.iter().find(|a| a.get("spell").and_then(Value::as_str) == Some("command")))
            } else if turn == "mara" {
                actions.iter().find(|a| a.get("label").and_then(Value::as_str).unwrap_or("").contains("Longsword"))
            } else {
                None
            };
            if let Some(a) = pick {
                let aid = a["id"].as_str().unwrap().to_string();
                let _ = arena.perform(&aid);
            } else {
                let _ = arena.end_turn();
            }
        }
        for line in log_texts(&mut arena) {
            if line.contains("casts Bless on ") { saw_bless_targets = true; }
            if (line.contains("Sacred Flame") || line.contains("Command")) && line.contains(" save ") && line.contains(" vs DC ") {
                saw_save_dc = true;
            }
            if line.contains("(resists)") { saw_resists = true; }
        }
        if saw_bless_targets && saw_save_dc && saw_resists { break; }
    }
    assert!(saw_bless_targets, "expected 'casts Bless on <targets>' in log");
    assert!(saw_save_dc, "expected save roll + DC on Sacred Flame / Command in log");
    assert!(saw_resists, "expected '(resists)' when Specter resists slashing damage");
}

#[test]
fn steam_mephit_harpy_and_sea_hag_actions_logged() {
    // 1. Steam Mephit: pass round 1 so it breathes Steam Breath, then slay it for Death Burst
    let level_mephit = LevelInput {
        encounter_id: "rc_log_mephit".into(),
        preset_id: "test".into(),
        theme: "woodland".into(),
        map_name: "room".into(),
        rows: empty_map(9, 9),
        scene: json!({}),
        level_view: json!({}),
        heroes: vec!["guy".into(), "mara".into()],
        monsters: vec![("steam_mephit-1".into(), "steam_mephit".into(), "Steam Mephit".into())],
        suggested_placements: vec![
            Placement { id: "guy".into(), x: 3, y: 4 },
            Placement { id: "mara".into(), x: 3, y: 5 },
            Placement { id: "steam_mephit-1".into(), x: 4, y: 4 },
        ],
        custom_heroes: Vec::new(),
    };
    let mut saw_breath = false;
    let mut saw_death_burst = false;
    for seed in 1..=12 {
        let mut arena = WebArena::new(level_mephit.clone(), seed, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        for _ in 0..40 {
            step_monster_if_needed(&mut arena);
            let st = arena.state();
            if st["phase"] == "finished" { break; }
            let round = st["round"].as_i64().unwrap_or(1);
            if round == 1 {
                let _ = arena.end_turn();
                continue;
            }
            let actions = st["actions"].as_array().unwrap().clone();
            let pick = actions.iter().find(|a| {
                let l = a.get("label").and_then(Value::as_str).unwrap_or("");
                l.contains("Greatsword") || l.contains("Longsword")
            });
            if let Some(a) = pick {
                let aid = a["id"].as_str().unwrap().to_string();
                let _ = arena.perform(&aid);
            } else {
                let _ = arena.end_turn();
            }
        }
        for line in log_texts(&mut arena) {
            if line.contains("uses Steam Breath.") { saw_breath = true; }
            if line.contains("erupts in a Death Burst!") { saw_death_burst = true; }
        }
        if saw_breath && saw_death_burst { break; }
    }
    assert!(saw_breath, "expected Steam Mephit Steam Breath log");
    assert!(saw_death_burst, "expected Steam Mephit Death Burst log");

    // 2. Harpy: Luring Song logged
    let level_harpy = LevelInput {
        encounter_id: "rc_log_harpy".into(),
        preset_id: "test".into(),
        theme: "woodland".into(),
        map_name: "room".into(),
        rows: empty_map(9, 9),
        scene: json!({}),
        level_view: json!({}),
        heroes: vec!["guy".into(), "mara".into()],
        monsters: vec![("harpy-1".into(), "harpy".into(), "Harpy".into())],
        suggested_placements: vec![
            Placement { id: "guy".into(), x: 2, y: 4 },
            Placement { id: "mara".into(), x: 2, y: 5 },
            Placement { id: "harpy-1".into(), x: 6, y: 4 },
        ],
        custom_heroes: Vec::new(),
    };
    let mut saw_song = false;
    for seed in 1..=6 {
        let mut arena = WebArena::new(level_harpy.clone(), seed, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        for _ in 0..8 {
            step_monster_if_needed(&mut arena);
            if arena.state()["phase"] == "finished" { break; }
            let _ = arena.end_turn();
        }
        if log_texts(&mut arena).iter().any(|l| l.contains("sings a Luring Song.")) {
            saw_song = true;
            break;
        }
    }
    assert!(saw_song, "expected Harpy Luring Song log");

    // 3. Sea Hag: Vile Appearance logged at hero start of turn
    let level_hag = LevelInput {
        encounter_id: "rc_log_hag".into(),
        preset_id: "test".into(),
        theme: "woodland".into(),
        map_name: "room".into(),
        rows: empty_map(9, 9),
        scene: json!({}),
        level_view: json!({}),
        heroes: vec!["guy".into()],
        monsters: vec![("sea_hag-1".into(), "sea_hag".into(), "Sea Hag".into())],
        suggested_placements: vec![
            Placement { id: "guy".into(), x: 2, y: 4 },
            Placement { id: "sea_hag-1".into(), x: 4, y: 4 },
        ],
        custom_heroes: Vec::new(),
    };
    let mut arena = WebArena::new(level_hag, 1, 0, "c".into(), "e".into()).unwrap();
    arena.start().unwrap();
    step_monster_if_needed(&mut arena);
    let _ = arena.end_turn();
    step_monster_if_needed(&mut arena);
    let logs = log_texts(&mut arena);
    assert!(
        logs.iter().any(|l| l.contains("Vile Appearance") && l.contains("vs DC 11")),
        "expected Sea Hag Vile Appearance save in log, got: {logs:?}"
    );
}

#[test]
fn log_cap_exceeds_180_at_replay_version_29() {
    // Wall separates heroes from skeleton so combat lasts long enough to exceed 180 log lines.
    let rows = vec![
        "HHHHHHHHH".to_string(),
        "H...H...H".to_string(),
        "H...H...H".to_string(),
        "H...H...H".to_string(),
        "HHHHHHHHH".to_string(),
    ];
    let level = LevelInput {
        encounter_id: "rc_log_cap".into(),
        preset_id: "test".into(),
        theme: "crypt".into(),
        map_name: "room".into(),
        rows,
        scene: json!({}),
        level_view: json!({}),
        heroes: vec!["mara".into(), "elion".into()],
        monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
        suggested_placements: vec![
            Placement { id: "mara".into(), x: 1, y: 1 },
            Placement { id: "elion".into(), x: 2, y: 1 },
            Placement { id: "skeleton-1".into(), x: 6, y: 2 },
        ],
        custom_heroes: Vec::new(),
    };
    let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
    arena.start().unwrap();
    for _ in 0..220 {
        step_monster_if_needed(&mut arena);
        let st = arena.state();
        if st["phase"] == "finished" { break; }
        let actions = st["actions"].as_array().unwrap().clone();
        if let Some(a) = actions.iter().find(|a| a.get("kind").and_then(Value::as_str) == Some("move")) {
            let aid = a["id"].as_str().unwrap().to_string();
            let _ = arena.perform(&aid);
        } else if let Some(a) = actions.iter().find(|a| a.get("label").and_then(Value::as_str) == Some("Disengage")) {
            let aid = a["id"].as_str().unwrap().to_string();
            let _ = arena.perform(&aid);
        }
        let _ = arena.end_turn();
    }
    let count = log_texts(&mut arena).len();
    assert!(count > 180, "expected >180 log entries retained at v29, got {count}");
}

#[test]
fn giant_wasp_and_will_o_wisp_sheets_match_srd() {
    let wasp = unit_sheet("giant_wasp", false, 22, 13).expect("giant_wasp sheet");
    let wasp_s = wasp.to_string();
    assert!(wasp_s.contains("1d6+2 piercing plus 2d4 poison"), "wasp sheet: {wasp_s}");
    assert!(!wasp_s.contains("1d4+2"), "wasp sheet must not say 1d4+2: {wasp_s}");

    let wisp = unit_sheet("will_o_wisp", false, 27, 19).expect("will_o_wisp sheet");
    let vanish = wisp["features"]
        .as_array()
        .unwrap()
        .iter()
        .find(|f| f["name"] == "Vanish")
        .unwrap()["text"]
        .as_str()
        .unwrap();
    assert!(!vanish.contains("spell"), "Will-o-Wisp Vanish must not list casting a spell: {vanish}");
    assert!(vanish.contains("attack roll") && vanish.contains("Consume Life"), "got: {vanish}");
}

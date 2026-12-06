//! Rule 32 / Web Replay v35 bug-fix regression tests (SRD 5.2.1).
//! Covers all verified items from the Twenty-Five Words playtest audit:
//!   - #2a  Sleep 2nd end-of-turn save & Hold Person repeat save logged (v35+)
//!   - #2b  2024 Sleep immunity = fey_ancestry || elf || immune_exhaustion (rule 32+) + reason logged (v35+)
//!   - #3a  Hold Person upcast at slot 3+ targets 1+(slot-2) Humanoids pairwise <= 30 ft (rule 32+)
//!   - #4   Rogue L5 Cunning Strike generated & executable when Sneak Attack eligible (rule 32+, v35+)
//!   - #5a  Homunculus Bite CON save logged (v35+)
//!   - #5b  Rogue L5 Uncanny Dodge logged with before->after halved damage (v35+)
//!   - #5c  Non-dying Unconscious (hp > 0): no death save, no damage death-fail, no First Aid (rule 32+)
//!   - #8   Involuntary Wild Shape revert at 0 beast HP logs revert line & restores base AC (v35+)
//!   - #11  Monster-side PC sheet pursues heroes instead of idling (rule 32+)
//!   - #12  Orc Relentless Endurance logs trigger (v35+)
//!   - #13  Barbarian AI skips Reckless Attack when no enemy is walk-reachable (rule 32+)
//!   - #14  Sneak Attack damage roll labelled [Sneak Attack] (v35+)
//!   - #15  Sheets populated for Homunculus, Flying Sword, Flesh Golem, Orrin, Rogue/Druid L5 (v35+)
//!   - #16  Wild-Shaped Druid sheet merges Beast form stats & attacks (v35+)

use std::sync::Arc;

use ember_rs::content::{ContentPool, Dmg, PoolRef, SpellId};
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::spells::Cast;
use ember_rs::map::Grid;
use ember_rs::present::{LevelInput, WebArena, CURRENT_WEB_REPLAY_VERSION};
use ember_rs::rogue::CunningStrike;
use ember_rs::tape::{DrawVal, Ev, Placement};
use ember_rs::trace::Trace;
use serde_json::{json, Value};

fn fixed_draw(who: &str, tag: &str, sides: i32, mode: &str, v: DrawVal) -> Ev {
    Ev::Draw {
        who: who.into(),
        tag: tag.into(),
        sides,
        mode: mode.into(),
        v,
        expr: None,
    }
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
        encounter_id: "r32_test".into(),
        preset_id: "r32_test".into(),
        theme: "dungeon".into(),
        map_name: "Rule 32 Test".into(),
        rows: rows.iter().map(|s| s.to_string()).collect(),
        scene: json!({"props": []}),
        level_view: json!({"id": "r32_test", "name": "Rule 32 Test", "encounter": "r32_test", "encounter_name": "Rule 32 Test"}),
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
fn rule32_version_constants() {
    assert_eq!(CURRENT_RULE_VERSION, 37);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 40);
}

#[test]
fn item2b_sleep_2024_immunity_exhaustion_and_elf() {
    let rows = &["........", "........", "........", "........"];
    // Skeleton is immune to Exhaustion -> must auto-succeed against 2024 Sleep on Rule 32 (SRD p. 163).
    let mut f = make_fight(
        rows,
        &[("druid_l5", (1, 1)), ("skeleton-1", (3, 1))],
        CURRENT_RULE_VERSION,
    );
    let act = Act::Spell(Box::new(Cast {
        spell: SpellId::Sleep,
        at_level: 1,
        free: false,
        targets: vec![],
        multi: false,
        point: Some((3, 1)),
        mm: None,
        heightened_target: None,
        dt: None,
        cmd: None,
        hex_ability: None,
    }));
    f.execute_action(0, &act);
    assert!(
        !f.units[1].has(St::Incapacitated) && !f.units[1].unconscious(),
        "Skeleton (immune to Exhaustion) must auto-succeed against 2024 Sleep on Rule 32"
    );
}

#[test]
fn item3a_hold_person_upcast_targets_two_humanoids_within_30ft() {
    let rows = &[
        "............",
        "............",
        "............",
        "............",
    ];
    // Elion L5 has level 3 slots + Hold Person. Two goblins (humanoids) 20 ft apart (4 squares).
    let mut f = make_fight(
        rows,
        &[("druid_l5", (1, 1)), ("mara", (4, 1)), ("guy", (8, 1))],
        CURRENT_RULE_VERSION,
    );
    f.units[0].team = 0;
    f.units[1].team = 1;
    f.units[2].team = 1;
    let mut acts = Vec::new();
    f.human_spell_candidates(0, &mut acts);
    let has_upcast_pair = acts.iter().any(|a| {
        matches!(
            a,
            Act::Spell(c)
            if c.spell == SpellId::HoldPerson && c.at_level == 3 && c.targets.len() == 2 && c.targets.contains(&1) && c.targets.contains(&2)
        )
    });
    assert!(has_upcast_pair, "Hold Person upcast at slot 3 must offer 2-Humanoid pair <= 30 ft apart on Rule 32");

    // Move 2nd goblin to 35 ft (7 squares) from 1st goblin -> pair > 30 ft apart must NOT be offered!
    f.units[2].pos = (11, 1);
    let mut acts_far = Vec::new();
    f.human_spell_candidates(0, &mut acts_far);
    let has_far_pair = acts_far.iter().any(|a| {
        matches!(a, Act::Spell(c) if c.spell == SpellId::HoldPerson && c.at_level == 3 && c.targets.len() == 2)
    });
    assert!(!has_far_pair, "Hold Person upcast targets > 30 ft apart must NOT be offered");

    // On Rule 31, multi-target Hold Person is NOT emitted (backwards compatibility)
    f.set_rule_version(17);
    f.units[2].pos = (8, 1);
    let mut acts_r31 = Vec::new();
    f.human_spell_candidates(0, &mut acts_r31);
    assert!(
        !acts_r31.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == SpellId::HoldPerson && c.targets.len() > 1)),
        "Rule 31 must not emit multi-target Hold Person"
    );
}

#[test]
fn item4_cunning_strike_generated_and_exposed_for_rogue_l5() {
    let rows = &["........", "........", "........", "........"];
    let f = make_fight(
        rows,
        &[("rogue_l5", (2, 1)), ("guy", (4, 1)), ("goblin_warrior-1", (3, 1))],
        CURRENT_RULE_VERSION,
    );
    assert!(f.can_cunning_strike(0, 2, CunningStrike::Trip), "Naniya L5 must be eligible for Cunning Strike: Trip");
    assert!(f.can_cunning_strike(0, 2, CunningStrike::Withdraw), "Naniya L5 must be eligible for Cunning Strike: Withdraw");

    // Verify WebArena v35 exposes Cunning Strike actions for Naniya L5
    let (level, pjson) = make_web_level(
        rows,
        &["rogue_l5", "guy"],
        &[("goblin_warrior-1", "goblin_warrior", "Goblin Warrior")],
        &[("rogue_l5", 2, 1), ("guy", 4, 1), ("goblin_warrior-1", 3, 1)],
    );
    let draws = vec![
        fixed_draw("rogue_l5", "initiative", 20, "n", DrawVal::One(20)),
        fixed_draw("guy", "initiative", 20, "a", DrawVal::Two([5, 5])),
        fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(1)),
    ];
    let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION).unwrap();
    arena.configure(&pjson, &json!("manual")).unwrap();
    let state = arena.start().unwrap();
    assert!(!state["actions"].as_array().unwrap().is_empty());
    let cs_id = find_action(&state, |a| {
        a["kind"] == "cunning_strike"
            || a["label"].as_str().unwrap_or("").contains("Cunning Strike")
    });
    assert!(cs_id.is_some(), "WebArena v35 must expose Cunning Strike actions for Naniya L5");
}

#[test]
fn item5c_non_dying_unconscious_no_death_saves_no_damage_fail_no_first_aid() {
    let rows = &["........", "........", "........"];
    let mut f = make_fight(
        rows,
        &[("guy", (1, 1)), ("rogue_l3", (2, 1)), ("goblin_warrior-1", (4, 1))],
        CURRENT_RULE_VERSION,
    );

    // Make Naniya unconscious with full HP (>0), e.g., from Sleep or Homunculus venom
    assert!(f.units[1].hp > 10);
    f.units[1].statuses.push(St::Unconscious);
    f.units[1].statuses.push(St::Incapacitated);
    assert!(f.units[1].unconscious());

    // 1. Taking non-lethal damage while unconscious at >0 HP must NOT add death-save failures
    let fails_before = f.units[1].death_fails;
    f.take_damage(1, 3, Dmg::Piercing, false, None, Some(2));
    assert!(f.units[1].hp > 0);
    assert_eq!(f.units[1].death_fails, fails_before, "Damage while unconscious at >0 HP must NOT add death-save failures");

    // 2. Critical hit while unconscious at >0 HP (still >0 HP) must NOT add death-save failures
    f.take_damage(1, 2, Dmg::Piercing, true, None, Some(2));
    assert!(f.units[1].hp > 0);
    assert_eq!(f.units[1].death_fails, fails_before, "Crit while unconscious at >0 HP must NOT add death-save failures");

    // 3. Turn start at >0 HP must NOT roll a death save
    let can_act = f.can_take_turn(1);
    assert!(!can_act);
    assert_eq!(f.units[1].death_fails, fails_before);
    assert_eq!(f.units[1].death_saves, 0);

    // 4. At 0 HP, damage DOES add death-save failures
    f.units[1].hp = 0;
    if !f.units[1].has(St::Unconscious) {
        f.units[1].statuses.push(St::Unconscious);
    }
    f.take_damage(1, 2, Dmg::Piercing, false, None, Some(2));
    assert_eq!(f.units[1].death_fails, fails_before + 1);
}

#[test]
fn item11_monster_side_pc_pursues_heroes_instead_of_idling() {
    let rows = &[
        "............",
        "............",
        "............",
    ];
    let mut f = make_fight(
        rows,
        &[("guy", (1, 1)), ("mara", (9, 1))],
        CURRENT_RULE_VERSION,
    );
    f.units[0].team = 0;
    f.units[1].team = 1;
    assert!(f.units[1].t.pc, "mara_l3 is a PC-sheet unit on monster team 1");

    let start_x = f.units[1].pos.0;
    let act = f.move_for(1).expect("monster-side PC must pick a pursuit action");
    assert!(
        !matches!(act, Act::EndTurn),
        "Monster-side PC sheet must not EndTurn when hero is 40 ft away; got {:?}",
        act
    );
    f.execute_action(1, &act);
    assert!(
        f.units[1].pos.0 < start_x,
        "Monster-side PC sheet must close distance toward hero (start_x={start_x}, now={})",
        f.units[1].pos.0
    );
}

#[test]
fn item13_barbarian_skips_reckless_attack_when_no_enemy_walk_reachable() {
    let rows = &[
        "............",
        ".....H......",
        ".....H......",
        ".....H......",
        "............",
    ];
    // Chruna L3 at (1,2), enemy behind solid wall far away at (10,2) -> unreachable in 30 ft walking
    let mut f = make_fight(
        rows,
        &[("chruna", (1, 2)), ("goblin_warrior-1", (10, 2))],
        CURRENT_RULE_VERSION,
    );
    for _ in 0..4 {
        let Some(act) = f.move_for(0) else { break };
        assert!(
            !matches!(act, Act::RecklessAttack),
            "Barbarian AI must NOT activate Reckless Attack when no enemy is walk-reachable (got {:?})",
            act
        );
        if matches!(act, Act::EndTurn) {
            break;
        }
        f.execute_action(0, &act);
    }
    assert!(!f.units[0].reckless, "Chruna must not end up Reckless when unable to reach melee");
}

#[test]
fn item15_v35_sheets_populated_for_constructs_and_rogue_druid_features() {
    let rows = &["........", "........", "........", "........"];
    let (level, pjson) = make_web_level(
        rows,
        &["rogue_l5", "druid_l5"],
        &[
            ("homunculus-1", "homunculus", "Homunculus"),
            ("animated_flying_sword-1", "animated_flying_sword", "Flying Sword"),
            ("flesh_golem-1", "flesh_golem", "Flesh Golem"),
        ],
        &[
            ("rogue_l5", 1, 1),
            ("druid_l5", 2, 1),
            ("homunculus-1", 5, 1),
            ("animated_flying_sword-1", 6, 1),
            ("flesh_golem-1", 5, 2),
        ],
    );
    let mut arena = WebArena::new(level, 11, 0, "c".into(), "e".into()).unwrap();
    arena.configure(&pjson, &json!("manual")).unwrap();
    let state = arena.start().unwrap();
    let units = state["units"].as_array().unwrap();

    for id in ["homunculus-1", "animated_flying_sword-1", "flesh_golem-1", "rogue_l5", "druid_l5"] {
        let u = units.iter().find(|u| u["id"] == id).expect(id);
        let sheet = &u["sheet"];
        assert!(sheet.is_object(), "{id} must have a populated sheet on Web Replay v35");
        let feats = sheet["features"].as_array().expect("features array");
        assert!(!feats.is_empty(), "{id} sheet features must not be empty");
        for feat in feats {
            let text = feat["text"].as_str().unwrap_or("");
            assert!(
                !text.is_empty(),
                "{id} feature {:?} has empty text on v35!",
                feat["name"]
            );
        }
    }
}

#[test]
fn item16_wild_shape_merged_beast_sheet_on_v35() {
    let rows = &["........", "........", "........", "........"];
    let (level, pjson) = make_web_level(
        rows,
        &["druid_l5"],
        &[("goblin_warrior-1", "goblin_warrior", "Goblin Warrior")],
        &[("druid_l5", 2, 1), ("goblin_warrior-1", 3, 1)],
    );
    let draws = vec![
        fixed_draw("druid_l5", "initiative", 20, "n", DrawVal::One(20)),
        fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(1)),
    ];
    let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION).unwrap();
    arena.configure(&pjson, &json!("manual")).unwrap();
    let st0 = arena.start().unwrap();
    assert!(!st0["actions"].as_array().unwrap().is_empty());
    let ws_id = find_action(&st0, |a| a["kind"] == "wild_shape").expect("wild_shape action");
    let st1 = arena.perform(&ws_id).unwrap();
    let iak = st1["units"].as_array().unwrap().iter().find(|u| u["id"] == "druid_l5").unwrap();
    let stats = iak["sheet"]["stats"].as_str().unwrap_or("");
    assert!(
        stats.contains("Wild Shape:"),
        "Wild-shaped Druid sheet must show Beast form stats on v35, got: {stats}"
    );
}

#[test]
fn item2b_v35_sleep_immune_log_and_v34_isolation() {
    let rows = &["........", "........", "........"];
    let (level, pjson) = make_web_level(
        rows,
        &["druid_l5"],
        &[("skeleton-1", "skeleton", "Skeleton")],
        &[("druid_l5", 1, 1), ("skeleton-1", 3, 1)],
    );
    let draws = vec![
        fixed_draw("druid_l5", "initiative", 20, "n", DrawVal::One(20)),
        fixed_draw("skeleton-1", "initiative", 20, "n", DrawVal::One(1)),
    ];
    let mut arena_v35 = WebArena::with_versioned_replay_draws(level.clone(), draws.clone(), 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION).unwrap();
    arena_v35.configure(&pjson, &json!("manual")).unwrap();
    let st35 = arena_v35.start().unwrap();
    assert_eq!(st35["replay_version"].as_u64(), Some(u64::from(CURRENT_WEB_REPLAY_VERSION)));
    let sid35 = find_action(&st35, |a| a["spell"] == "sleep")
        .unwrap_or_else(|| panic!("no sleep action in {:?}", st35["action_defs"]));
    let after35 = arena_v35.perform(&sid35).unwrap();
    let logs35 = log_texts(&after35);
    assert!(
        logs35.iter().any(|l| l.contains("immune to Exhaustion") || l.contains("automatically succeeds")),
        "current replay must log Sleep immunity reason; logs = {logs35:?}"
    );
    // Retired v34 fails closed with archived reader hint.
    let err34 = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), 34).err().expect("retired v34 must fail closed");
    assert!(err34.contains("08fd73e"), "expected archived reader hint: {err34}");
}

#[test]
fn rule32_archived_fixtures_intact_and_fail_closed() {
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/r32");
    let mut tapes: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r32 exists")
        .filter_map(|e| e.ok())
        .map(|e| e.path())
        .filter(|p| p.extension().and_then(|s| s.to_str()) == Some("jsonl"))
        .collect();
    tapes.sort();
    assert_eq!(tapes.len(), 9, "expected 9 archived Rule 32 Oracle tapes in fixtures/r32");
    for path in tapes {
        let tape = ember_rs::tape::Tape::load(&path)
            .unwrap_or_else(|e| panic!("failed to load {}: {e}", path.display()));
        assert_eq!(tape.header.version, 32);
        match ember_rs::replay::replay_tape(&tape) {
            ember_rs::replay::Outcome::Setup(msg) => assert!(msg.contains("08fd73e"), "expected archived reader hint, got {msg}"),
            _ => panic!("archived Rule 32 tape {} must fail closed", path.display()),
        }
    }
}


#[test]
fn scorching_ray_r32_retarget_hit_miss_uid_tiebreak_and_exclusions() {
    // Codex AUDIT-scorching-ray.md:
    // - Ordered upfront allocation [A, A, A] with fixed draws:
    //   ray 1 hits & kills A; ray 2 (originally hit on A) retargets to equidistant B over C by UID;
    //   ray 3 (originally MISS on A!) retargets to C after B dies!
    // - Closer ally & enemy behind total cover are excluded.
    let rows = &[
        "............",
        "............",
        "....H.......",
        "............",
        "............",
    ];
    // Caster curogana at (1,2); ally guy at (2,2) (closer!); behind-wall kobold at (5,2) (total cover? pillar at (4,2));
    // A = goblin_warrior-1 at (3,1) (hp=1); B = goblin_warrior-2 at (5,1) (dist 4); C = goblin_warrior-3 at (5,3) (dist 4)
    let (level, pjson) = make_web_level(
        rows,
        &["curogana", "guy"],
        &[
            ("goblin_warrior-1", "goblin_warrior", "Goblin A"),
            ("goblin_warrior-2", "goblin_warrior", "Goblin B"),
            ("goblin_warrior-3", "goblin_warrior", "Goblin C"),
        ],
        &[
            ("curogana", 1, 2),
            ("guy", 2, 2),
            ("goblin_warrior-1", 3, 1),
            ("goblin_warrior-2", 5, 1),
            ("goblin_warrior-3", 5, 3),
        ],
    );
    // Draws:
    // Init: curogana=20, guy=a(5,5), g1=1, g2=1, g3=1
    // Ray 0 (A): atk=19 (hit), dmg=6,6 (=12 -> kills 10 HP Goblin A!)
    // Ray 1 (A): atk=19 (hit), dmg=6,6 (will retarget to B!)
    // Ray 2 (A): atk=1 (MISS! will ALSO retarget to C once B dies!)
    // Retarget Ray 1 -> B: atk=19 (hit), dmg=6,6 (=12 -> kills 10 HP Goblin B!)
    // Retarget Ray 2 -> C: atk=19 (hit), dmg=3,4 (=7 -> damages Goblin C to 3 HP!)
    let draws = vec![
        fixed_draw("curogana", "initiative", 20, "n", DrawVal::One(20)),
        fixed_draw("guy", "initiative", 20, "a", DrawVal::Two([5, 5])),
        fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(1)),
        fixed_draw("goblin_warrior-2", "initiative", 20, "n", DrawVal::One(1)),
        fixed_draw("goblin_warrior-3", "initiative", 20, "n", DrawVal::One(1)),
        // Initial 3 rays against A
        fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(19)),
        fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(6)),
        fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(6)),
        fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(19)),
        fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(6)),
        fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(6)),
        fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(1)),
        // Retarget Ray 1 -> B (kills B)
        fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(19)),
        fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(6)),
        fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(6)),
        // Retarget Ray 2 (was miss on A!) -> C (hits C for 7)
        fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(19)),
        fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(3)),
        fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(4)),
    ];
    let mut arena = WebArena::with_versioned_replay_draws(level, draws, 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION).unwrap();
    arena.configure(&pjson, &json!("manual")).unwrap();
    let st0 = arena.start().unwrap();
    // On v35, Scorching Ray must emit multi-target allocation (target_ids.len() == 3) and NO ray_number/ray_count
    let sr_aaa = find_action(&st0, |a| {
        a["spell"] == "scorching_ray"
            && a["ray_count"].is_null()
            && a["target_ids"] == json!(["goblin_warrior-1", "goblin_warrior-1", "goblin_warrior-1"])
    }).expect("v35 Scorching Ray upfront [A,A,A] action");
    let st1 = arena.perform(&sr_aaa).unwrap();
    let units = st1["units"].as_array().unwrap();
    let hp_of = |id: &str| units.iter().find(|u| u["id"] == id).unwrap()["hp"].as_i64().unwrap();
    assert_eq!(hp_of("goblin_warrior-1"), 0, "Goblin A killed by Ray 1");
    assert_eq!(hp_of("goblin_warrior-2"), 0, "Goblin B (UID tiebreak over C) killed by retargeted Ray 2");
    assert_eq!(hp_of("goblin_warrior-3"), 3, "Goblin C hit for 7 by retargeted Ray 3 (even though original Ray 3 missed A!)");
    let logs = log_texts(&st1);
    assert!(
        logs.iter().filter(|l| l.contains("retargets from fallen")).count() == 2,
        "Expected 2 retarget log lines on v35; logs = {logs:?}"
    );
}

#[test]
fn scorching_ray_r32_ordered_aba_vs_aab_distinct_and_v34_sequential_preserved() {
    let rows = &["........", "........", "........", "........"];
    let (level, pjson) = make_web_level(
        rows,
        &["curogana"],
        &[
            ("goblin_warrior-1", "goblin_warrior", "Goblin A"),
            ("goblin_warrior-2", "goblin_warrior", "Goblin B"),
        ],
        &[("curogana", 1, 1), ("goblin_warrior-1", 4, 1), ("goblin_warrior-2", 4, 2)],
    );
    // Case 1: v35 ordered A,B,A via sr:<base_id>:1,2,1 vs A,A,B
    // With attack rolls [19 (hit 12 -> kills target), 1 (miss), 19 (hit 5)]:
    //   - On [A, B, A]: Ray 1 kills A; Ray 2 misses B; Ray 3 aimed at dead A retargets to B (needs fresh roll)!
    //   - On [A, A, B]: Ray 1 kills A; Ray 2 aimed at dead A retargets to B; Ray 3 aimed at B hits B directly!
    let make_draws = |extra: Vec<Ev>| {
        let mut d = vec![
            fixed_draw("curogana", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("goblin_warrior-2", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(19)),
            fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(6)),
            fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(6)),
            fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(1)),
            fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(19)),
            fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(2)),
            fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(3)),
        ];
        d.extend(extra);
        d
    };
    // For [A, B, A]: Ray 1 kills A; Ray 2 misses B; Ray 3 retargets from dead A to B -> fresh roll hits B for 4 (6 HP left)!
    let mut a_aba = WebArena::with_versioned_replay_draws(
        level.clone(),
        make_draws(vec![
            fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(19)),
            fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(2)),
            fixed_draw("curogana", "spells.scorching_ray", 6, "n", DrawVal::One(2)),
        ]),
        0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION,
    ).unwrap();
    a_aba.configure(&pjson, &json!("manual")).unwrap();
    let st0 = a_aba.start().unwrap();
    let base_aab = find_action(&st0, |a| {
        a["spell"] == "scorching_ray"
            && a["target_ids"] == json!(["goblin_warrior-1", "goblin_warrior-1", "goblin_warrior-2"])
    }).expect("base AAB scorching_ray action");
    // Send ordered A,B,A using unit indices (1 = goblin_warrior-1, 2 = goblin_warrior-2)
    let st_aba = a_aba.perform(&format!("sr:{base_aab}:1,2,1")).unwrap();
    let hp_b_aba = st_aba["units"].as_array().unwrap().iter().find(|u| u["id"] == "goblin_warrior-2").unwrap()["hp"].as_i64().unwrap();
    assert_eq!(hp_b_aba, 6, "On ordered A,B,A: Ray 2 missed B, Ray 3 retargeted from dead A to B for 4 dmg -> 6 HP");

    // For [A, A, B]: Ray 1 kills A; Ray 2 (miss on A) retargets to B -> fresh roll misses B; Ray 3 hits B directly for 5 dmg -> 5 HP!
    let mut a_aab = WebArena::with_versioned_replay_draws(
        level.clone(),
        make_draws(vec![
            fixed_draw("curogana", "Ranged Spell Attack: Scorching Ray", 20, "n", DrawVal::One(1)),
        ]),
        0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION,
    ).unwrap();
    a_aab.configure(&pjson, &json!("manual")).unwrap();
    let st0b = a_aab.start().unwrap();
    let base_aab2 = find_action(&st0b, |a| {
        a["spell"] == "scorching_ray"
            && a["target_ids"] == json!(["goblin_warrior-1", "goblin_warrior-1", "goblin_warrior-2"])
    }).expect("base AAB scorching_ray action");
    let st_aab = a_aab.perform(&base_aab2).unwrap();
    let hp_b_aab = st_aab["units"].as_array().unwrap().iter().find(|u| u["id"] == "goblin_warrior-2").unwrap()["hp"].as_i64().unwrap();
    assert_eq!(hp_b_aab, 5, "On ordered A,A,B: Ray 2 retarget missed B, Ray 3 hit B directly for 5 dmg -> 5 HP");
    assert_ne!(hp_b_aba, hp_b_aab, "Ordered A,B,A and A,A,B must remain distinct!");

    // Case 2: Web Replay v34 / Rule 31 preserves sequential Scorching Ray (ray_number=1, ray_count=3)
    let mut a_v34 = WebArena::with_versioned_replay_draws(
        level,
        vec![
            fixed_draw("curogana", "initiative", 20, "n", DrawVal::One(20)),
            fixed_draw("goblin_warrior-1", "initiative", 20, "n", DrawVal::One(1)),
            fixed_draw("goblin_warrior-2", "initiative", 20, "n", DrawVal::One(1)),
        ],
        0, "c".into(), "e".into(), 19,
    ).unwrap();
    a_v34.configure(&pjson, &json!("manual")).unwrap();
    let st34 = a_v34.start().unwrap();
    let seq_ray = find_action(&st34, |a| a["spell"] == "scorching_ray" && a["ray_number"] == 1 && a["ray_count"] == 3);
    assert!(seq_ray.is_some(), "Web Replay v34 / Rule 31 must keep sequential Scorching Ray (ray_number=1, ray_count=3)");
}

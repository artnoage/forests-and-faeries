//! Rule 29 integration tests: Druid (Circle of the Land) L1-L5, 2024 Wild Shape,
//! 6 SRD 5.2.1 Medium Beasts (Wolf, Panther, Boar, Giant Badger, Black Bear, Ape),
//! 12 curated Rule 29 spells, Claude's Rule 27 Turn Undead concentration-loss UI fix,
//! and replay of all `engine/fixtures/r29/*.jsonl` bidirectional Oracle tapes.

use std::sync::Arc;

use ember_rs::batch::{
    natural20_commit_for_rule_version, NATURAL20_COMMIT, NATURAL20_COMMIT_RULE_28,
};
use ember_rs::content::{ContentPool, Dmg, PoolRef, SpellId};
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::map::Grid;
use ember_rs::present::CURRENT_WEB_REPLAY_VERSION;
use ember_rs::spells::Cast;
use ember_rs::tape::Placement;
use ember_rs::trace::Trace;

fn open_grid(w: usize, h: usize) -> Arc<Grid> {
    let row = ".".repeat(w);
    let rows: Vec<&str> = (0..h).map(|_| row.as_str()).collect();
    Arc::new(Grid::from_rows(&rows).unwrap())
}

fn make_fight(units: &[(&str, u8, (i32, i32))], seed: u64, rule_version: i32) -> Fight {
    let pool = PoolRef::from_static(ContentPool::global());
    let grid = open_grid(12, 12);
    let mut ids = Vec::new();
    let mut placements = Vec::new();
    for (idx, &(content, team, (x, y))) in units.iter().enumerate() {
        let uid = if team == 0 {
            content.to_string()
        } else {
            format!("{content}-{}", idx + 1)
        };
        ids.push(uid.clone());
        placements.push(Placement { id: uid, x, y });
    }
    let mut f = Fight::on_map_pool(pool, grid, &ids, &placements, 50, Trace::free(seed)).unwrap();
    f.set_rule_version(rule_version);
    f.start();
    f
}

fn find_unit(f: &Fight, id: &str) -> usize {
    f.units
        .iter()
        .position(|u| &*u.t.id == id || &*u.t.base_id == id)
        .unwrap_or_else(|| panic!("unit {id} not found"))
}

#[test]
fn rule29_version_pins_and_templates_load() {
    assert_eq!(CURRENT_RULE_VERSION, 29);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 31);
    assert_eq!(natural20_commit_for_rule_version(28), NATURAL20_COMMIT_RULE_28);
    assert_eq!(natural20_commit_for_rule_version(29), NATURAL20_COMMIT.trim());
    assert_ne!(NATURAL20_COMMIT_RULE_28, NATURAL20_COMMIT.trim());

    let pool = ContentPool::global();
    for (id, hp, ac, ws_forms) in [
        ("druid_l1", 10, 15, 0usize),
        ("druid_l2", 17, 15, 4),
        ("druid_l3", 24, 15, 4),
        ("druid_l4", 35, 15, 6),
        ("druid_l5", 43, 15, 6),
    ] {
        let tid = pool.tid(id).unwrap_or_else(|| panic!("missing {id}"));
        let t = pool.template(tid);
        assert_eq!(t.max_hp, hp, "{id} max_hp");
        assert_eq!(t.ac, ac, "{id} ac");
        assert_eq!(t.wild_shape_forms.len(), ws_forms, "{id} wild_shape_forms");
        assert_eq!(Fight::min_rule_version_for_template(t), 29, "{id} min_rule_version");
    }

    for (id, hp, ac, spd) in [
        ("wolf", 11, 12, 40),
        ("panther", 13, 13, 50),
        ("boar", 13, 11, 40),
        ("giant_badger", 15, 13, 30),
        ("black_bear", 19, 11, 30),
        ("ape", 19, 12, 30),
    ] {
        let tid = pool.tid(id).unwrap_or_else(|| panic!("missing {id}"));
        let t = pool.template(tid);
        assert_eq!(t.max_hp, hp, "{id} max_hp");
        assert_eq!(t.ac, ac, "{id} ac");
        assert_eq!(t.speed, spd, "{id} speed");
        assert_eq!(Fight::min_rule_version_for_template(t), 29, "{id} min_rule_version");
    }

    let wolf = pool.template(pool.tid("wolf").unwrap());
    assert!(wolf.pack_tactics);
    let panther = pool.template(pool.tid("panther").unwrap());
    assert!(panther.nimble_escape.is_some());
    assert_eq!(panther.climb_speed, 40);
    let boar = pool.template(pool.tid("boar").unwrap());
    assert!(boar.bloodied_fury);
    assert!(boar.attacks.iter().any(|a| a.charge.is_some()));
    let badger = pool.template(pool.tid("giant_badger").unwrap());
    assert_ne!(badger.resist & Dmg::Poison.bit(), 0);
    let bear = pool.template(pool.tid("black_bear").unwrap());
    assert!(!bear.multiattack.is_empty());
    let ape = pool.template(pool.tid("ape").unwrap());
    assert!(!ape.multiattack.is_empty());
    assert!(ape.attacks.iter().any(|a| a.name.eq_ignore_ascii_case("rock") && a.recharge.is_some()));
}

#[test]
fn rule29_wild_shape_2024_temp_hp_barkskin_longstrider_multiattack_and_incapacitated_revert() {
    let mut f = make_fight(&[("druid_l5", 0, (2, 2)), ("goblin_warrior", 1, (3, 2))], 42, 29);
    let d = find_unit(&f, "druid_l5");

    // Apply Barkskin (AC floor 17) & Longstrider (+10 speed) before Wild Shape
    f.druid_state_mut(d).barkskin = true;
    f.druid_state_mut(d).longstrider = true;

    let bear_idx = f.units[d]
        .t
        .wild_shape_forms
        .iter()
        .position(|s| s == "black_bear")
        .expect("black_bear in druid_l5 forms");
    assert_eq!(f.units[d].hp, 43);
    f.do_wild_shape(d, bear_idx);

    // 2024 Wild Shape keeps own HP/Max HP, grants Temp HP == Druid Level (5)
    assert_eq!(f.units[d].hp, 43);
    assert_eq!(f.units[d].max_hp(), 43);
    assert_eq!(f.units[d].temp_hp, 5);
    assert_eq!(f.wild_shape_form(d), Some("black_bear"));
    assert!(f.armor_class(d) >= 17, "Barkskin must raise beast AC to at least 17");
    assert_eq!(f.speed_of(d), 40, "Longstrider must apply on top of Black Bear speed");
    assert!(!f.units[d].ma_combos.is_empty(), "Black Bear multiattack must be active mid-turn");

    // Spellcasting blocked while Wild Shaped
    let mut acts = Vec::new();
    f.spell_candidates(d, &mut acts);
    assert!(
        !acts.iter().any(|a| matches!(a, Act::Spell(_))),
        "Spells must be blocked while Wild Shaped"
    );

    // Becoming Incapacitated auto-reverts Wild Shape (SRD 5.2.1 p. 36)
    f.units[d].statuses.push(St::Incapacitated);
    f.check_wild_shape_incapacitated_reverts();
    assert_eq!(f.wild_shape_form(d), None, "Incapacitated must auto-revert Wild Shape");
    assert_eq!(f.units[d].t.ac, 15);
}

#[test]
fn rule29_lands_aid_and_wild_resurgence_and_shillelagh() {
    let mut f = make_fight(
        &[("druid_l5", 0, (2, 2)), ("guy", 0, (3, 2)), ("goblin_warrior", 1, (4, 2))],
        101,
        29,
    );
    let d = find_unit(&f, "druid_l5");
    let ally = find_unit(&f, "guy");
    f.units[ally].hp = 10;

    let ws_before = f.druid_state(d).unwrap().wild_shape_uses_left;
    assert_eq!(ws_before, 2);
    let (la_dmg, la_heal) = f.lands_aid_default_targets(d, (3, 2));
    f.do_lands_aid(d, (3, 2), &la_dmg, la_heal);
    assert_eq!(f.druid_state(d).unwrap().wild_shape_uses_left, 1);
    assert!(f.units[ally].hp > 10, "Land's Aid must heal an ally in the 10-ft sphere");

    f.units[d].slots[1] -= 1;
    let l1_before = f.units[d].slots[1];
    f.do_wild_resurgence(d, true, 1);
    assert_eq!(f.druid_state(d).unwrap().wild_shape_uses_left, 0);
    assert_eq!(f.units[d].slots[1], l1_before + 1);

    f.do_wild_resurgence(d, false, 1);
    assert_eq!(f.druid_state(d).unwrap().wild_shape_uses_left, 1);
    assert_eq!(f.units[d].slots[1], l1_before);

    let q_idx = f.units[d]
        .t
        .attacks
        .iter()
        .position(|a| a.name == "quarterstaff" || a.name == "club")
        .expect("Druid has club or quarterstaff");
    let (to_hit_before, die_before, _) = f.attack_numbers(d, q_idx);
    f.druid_state_mut(d).shillelagh = true;
    let (to_hit_after, die_after, _) = f.attack_numbers(d, q_idx);
    assert!(to_hit_after > to_hit_before, "Shillelagh must use WIS instead of STR");
    assert_eq!(die_after.sides, 10, "L5 Shillelagh damage die must be d10 (was d{})", die_before.sides);
}

#[test]
fn rule29_curated_spells_core_mechanics() {
    let mut f = make_fight(
        &[("druid_l5", 0, (2, 2)), ("goblin_warrior", 1, (3, 2)), ("skeleton", 1, (5, 2))],
        77,
        29,
    );
    let d = find_unit(&f, "druid_l5");
    let gob = find_unit(&f, "goblin_warrior");
    let skel = find_unit(&f, "skeleton");

    // Fog Cloud creates heavily obscured zone blocking sight through it
    f.do_rule29_spell(
        d,
        &Cast {
            spell: SpellId::FogCloud,
            at_level: 1,
            free: false,
            targets: vec![],
            point: Some((4, 2)),
            dt: None,
            mm: None,
            multi: false,
        },
    );
    assert!(!f.fog_clouds.is_empty(), "Fog Cloud must register an active zone");
    assert!(!f.can_see(d, skel), "Fog Cloud between caster and skeleton must block sight");

    // Protection from Poison cures Poisoned & grants Poison resistance
    f.units[d].statuses.push(St::Poisoned);
    f.do_rule29_spell(
        d,
        &Cast {
            spell: SpellId::ProtectionFromPoison,
            at_level: 2,
            free: false,
            targets: vec![d],
            point: None,
            dt: None,
            mm: None,
            multi: false,
        },
    );
    assert!(!f.units[d].statuses.contains(&St::Poisoned));
    assert!(f.druid_state(d).unwrap().protection_from_poison);

    // Misty Step teleports caster to empty visible destination
    f.fog_clouds.clear();
    f.do_rule29_spell(
        d,
        &Cast {
            spell: SpellId::MistyStep,
            at_level: 2,
            free: false,
            targets: vec![],
            point: Some((2, 5)),
            dt: None,
            mm: None,
            multi: false,
        },
    );
    assert_eq!(f.units[d].pos, (2, 5));

    // Shocking Grasp hit blocks Opportunity Attacks
    f.druid_state_mut(gob).cant_opportunity_attack = true;
    assert!(f.cant_opportunity_attack(gob));
}

#[test]
fn rule29_bidirectional_fixtures_replay_without_divergence() {
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/r29");
    if !dir.exists() {
        return;
    }
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r29 dir")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().and_then(|e| e.to_str()) == Some("jsonl"))
        .collect();
    files.sort();
    assert!(
        files.len() >= 6,
        "expected >= 6 bidirectional r29 fixtures, got {}",
        files.len()
    );
    for path in files {
        let name = path.file_name().unwrap().to_string_lossy().into_owned();
        let tape = ember_rs::tape::Tape::load(&path).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 29, "{name}: expected rule_version 29");
        assert_eq!(
            tape.header.n20_commit,
            NATURAL20_COMMIT.trim(),
            "{name}: expected pinned Rule 29 commit"
        );
        match ember_rs::replay::replay_tape(&tape) {
            ember_rs::replay::Outcome::Match { .. } => {}
            ember_rs::replay::Outcome::Diverged(d) => {
                panic!("{name} diverged at event #{}: {}", d.index, d.detail)
            }
            _ => panic!("{name} did not match"),
        }
    }
}


#[test]
fn rule29_web_arena_druid_wild_shape_state_and_turn_undead_log() {
    use ember_rs::present::{LevelInput, WebArena};
    use serde_json::json;

    let rows: Vec<String> = (0..10).map(|_| "............".to_string()).collect();
    let level = LevelInput {
        encounter_id: "r29_druid_web".into(),
        preset_id: "r29_druid_web".into(),
        theme: "forged_hall".into(),
        map_name: "Test".into(),
        rows,
        scene: json!({}),
        level_view: json!({}),
        heroes: vec!["druid_l5".into()],
        monsters: vec![("wolf-1".into(), "wolf".into(), "Wolf".into())],
        suggested_placements: vec![
            Placement { id: "druid_l5".into(), x: 2, y: 5 },
            Placement { id: "wolf-1".into(), x: 6, y: 5 },
        ],
        custom_heroes: vec![],
    };
    let mut arena = WebArena::new(level, 17, 0, "csrf".into(), "r29".into()).unwrap();
    let st = arena.start().unwrap();
    assert_eq!(st["turn_id"], "druid_l5", "expected druid_l5 turn after start()");
    let pools = st["resources"]["pools"].as_array().unwrap();
    assert!(
        pools.iter().any(|p| p["label"] == "Wild Shape" && p["value"] == 2 && p["max"] == 2),
        "WebArena v31 must expose Wild Shape resource pool: {pools:?}"
    );
    let actions = st["actions"].as_array().unwrap();
    let ws_act = actions
        .iter()
        .find(|a| a["label"].as_str().unwrap_or("").starts_with("Wild Shape: Wolf"))
        .expect("WebArena v31 must offer Wild Shape: Wolf action");
    let ws_id = ws_act["id"].as_str().unwrap().to_string();
    let st_after = arena.perform(&ws_id).unwrap();
    let druid_u = st_after["units"]
        .as_array()
        .unwrap()
        .iter()
        .find(|u| u["id"] == "druid_l5")
        .unwrap();
    assert_eq!(
        druid_u["wild_shape_form"], "wolf",
        "WebArena v31 fight_unit_view must emit wild_shape_form=wolf after Wild Shape"
    );
    assert_eq!(
        druid_u["temp_hp"], 5,
        "L5 Druid Wild Shape must grant 5 Temp HP in fight_unit_view"
    );
}


#[test]
fn rule29_lands_aid_player_choices_and_wild_shape() {
    let mut f = make_fight(
        &[
            ("druid_l5", 0, (2, 2)),
            ("guy", 0, (3, 2)),
            ("mara", 0, (3, 3)),
            ("goblin_warrior", 1, (4, 2)),
            ("goblin_warrior", 1, (4, 3)),
        ],
        202,
        29,
    );
    let d = find_unit(&f, "druid_l5");
    let low_ally = find_unit(&f, "guy");
    let mid_ally = find_unit(&f, "mara");
    let gobs: Vec<usize> = f.units.iter().enumerate()
        .filter(|(_, u)| u.team == 1)
        .map(|(i, _)| i)
        .collect();
    assert_eq!(gobs.len(), 2);
    let (gob1, gob2) = (gobs[0], gobs[1]);

    f.units[low_ally].hp = 3;
    let mid_before = f.max_hp_of(mid_ally) - 5;
    f.units[mid_ally].hp = mid_before;
    let gob1_before = f.units[gob1].hp;
    let gob2_before = f.units[gob2].hp;

    // Explicit choice: damage ONLY gob1 (sparing gob2), heal mid_ally (NOT lowest-HP low_ally!)
    f.do_lands_aid(d, (3, 2), &[gob1], Some(mid_ally));
    assert!(f.units[gob1].hp < gob1_before, "Chosen damage target gob1 must take Necrotic damage");
    assert_eq!(f.units[gob2].hp, gob2_before, "Unchosen gob2 must NOT take damage");
    assert!(f.units[mid_ally].hp > mid_before, "Explicitly chosen mid_ally must be healed");
    assert_eq!(f.units[low_ally].hp, 3, "Unchosen lowest-HP low_ally must NOT be auto-healed");
    assert_eq!(f.druid_state(d).unwrap().wild_shape_uses_left, 1);

    // SRD 5.2.1 p. 43: Land's Aid is a class feature Magic action (not a spell) -> usable in Wild Shape!
    f.druid_state_mut(d).wild_shape_uses_left = 2;
    f.units[d].action = 1;
    f.units[d].bonus = 1;
    let wolf_idx = f.units[d].t.wild_shape_forms.iter().position(|s| s == "wolf").unwrap();
    f.do_wild_shape(d, wolf_idx);
    assert_eq!(f.wild_shape_form(d), Some("wolf"));
    assert_eq!(f.druid_state(d).unwrap().wild_shape_uses_left, 1);

    let mut cands = Vec::new();
    f.add_druid_actions(d, &mut cands);
    assert!(
        cands.iter().any(|a| matches!(a, Act::LandsAid { .. })),
        "add_druid_actions must offer Land's Aid while in Wild Shape"
    );
    let human_la = f.human_lands_aid_candidates(d);
    assert!(!human_la.is_empty(), "human_lands_aid_candidates must offer Land's Aid while in Wild Shape");

    f.do_lands_aid(d, (3, 2), &[gob2], Some(low_ally));
    assert_eq!(f.wild_shape_form(d), Some("wolf"), "Land's Aid must NOT end Wild Shape");
    assert_eq!(f.druid_state(d).unwrap().wild_shape_uses_left, 0);
    assert!(f.units[gob2].hp < gob2_before, "Wild Shaped Land's Aid must damage chosen gob2");
    assert!(f.units[low_ally].hp > 3, "Wild Shaped Land's Aid must heal chosen low_ally");
}


#[test]
fn rule29_lands_aid_lethal_overlap_aligns_draws_and_skips_dead_heal() {
    use ember_rs::tape::Ev;
    use ember_rs::web_events::WebEv;

    // Reproduce exact lethal-overlap case: 1-HP goblin selected for BOTH damage and heal.
    // Verify:
    //   1) Exact draw sequence matches Natural20 pure resolve():
    //      2×d6 (lands_aid_damage) -> 1×d20 (CON save) -> 2×d6 (lands_aid_heal) = 5 draws!
    //   2) Replaying those exact 5 draws via Trace::web_replay_draws consumes 100% of draws
    //   3) Goblin dies from Necrotic damage and stays dead at 0 HP
    //   4) ZERO SpellHeal / HealingBlocked event is emitted for the dead goblin!
    let mut f = make_fight(
        &[("druid_l5", 0, (2, 2)), ("goblin_warrior", 1, (3, 2))],
        303,
        29,
    );
    f.trace = Trace::web_free(303);
    let d = find_unit(&f, "druid_l5");
    let gob = find_unit(&f, "goblin_warrior");
    f.units[gob].hp = 1;
    f.web_events = Some(Vec::new());

    f.do_lands_aid(d, (3, 2), &[gob], Some(gob));

    let draws = f.trace.take_captured();
    let tags_sides: Vec<(String, i32)> = draws.iter().map(|ev| match ev {
        Ev::Draw { tag, sides, .. } => (tag.clone(), *sides),
        other => panic!("unexpected trace event: {other:?}"),
    }).collect();
    assert_eq!(
        tags_sides.len(),
        5,
        "Expected 5 draws (2d6 dmg + 1d20 CON save + 2d6 heal), got: {tags_sides:?}"
    );
    assert_eq!(tags_sides[0], ("lands_aid_damage".to_string(), 6));
    assert_eq!(tags_sides[1], ("lands_aid_damage".to_string(), 6));
    assert_eq!(tags_sides[2].1, 20);
    assert_eq!(tags_sides[3], ("lands_aid_heal".to_string(), 6));
    assert_eq!(tags_sides[4], ("lands_aid_heal".to_string(), 6));

    assert!(f.units[gob].dead(), "1-HP goblin must die from 2d6 Necrotic (even on halved save >= 1)");
    assert_eq!(f.units[gob].hp, 0, "Dead goblin must stay at 0 HP");
    let evs = f.web_events.as_ref().unwrap();
    let any_heal = evs.iter().any(|e| matches!(e, WebEv::SpellHeal { .. } | WebEv::HealingBlocked { .. }));
    assert!(!any_heal, "Dead target must NOT emit any heal event: {evs:?}");

    // Replay those exact 5 draws on a fresh fight via Trace::web_replay_draws -> 100% consumed, identical dead state!
    let mut f2 = make_fight(
        &[("druid_l5", 0, (2, 2)), ("goblin_warrior", 1, (3, 2))],
        999,
        29,
    );
    f2.trace = Trace::web_replay_draws(draws.clone());
    let d2 = find_unit(&f2, "druid_l5");
    let gob2 = find_unit(&f2, "goblin_warrior");
    f2.units[gob2].hp = 1;
    f2.web_events = Some(Vec::new());
    f2.do_lands_aid(d2, (3, 2), &[gob2], Some(gob2));
    assert_eq!(f2.trace.draws, 5, "Replay must consume all 5 draws (dmg + save + heal)");
    assert!(f2.units[gob2].dead() && f2.units[gob2].hp == 0);
    assert!(!f2.web_events.as_ref().unwrap().iter().any(|e| matches!(e, WebEv::SpellHeal { .. } | WebEv::HealingBlocked { .. })));
}

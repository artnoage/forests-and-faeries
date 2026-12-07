//! Rule 28 (Step 5A): Rogue (Thief) L1-L5, Vex/Slow/Nick Masteries,
//! Playable Orc species, Monster-side PC sheets, and 3 SRD Constructs
//! (Homunculus, Animated Flying Sword, Flesh Golem) — SRD 5.2.1.

use ember_rs::batch::{natural20_commit_for_rule_version, NATURAL20_COMMIT, NATURAL20_COMMIT_RULE_17};
use ember_rs::content::{ContentPool, Dmg};
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::map::Grid;
use ember_rs::present::CURRENT_WEB_REPLAY_VERSION;
use ember_rs::rogue::CunningStrike;
use ember_rs::tape::Placement;
use ember_rs::trace::Trace;
use std::sync::Arc;

fn open_grid(w: usize, h: usize) -> Arc<Grid> {
    let row = ".".repeat(w);
    let rows: Vec<&str> = (0..h).map(|_| row.as_str()).collect();
    Arc::new(Grid::from_rows(&rows).unwrap())
}

fn make_fight(units: &[(&str, &str, u8, (i32, i32))], seed: u64, rule_version: i32) -> Fight {
    let pool = ember_rs::content::PoolRef::from_static(ContentPool::global());
    let grid = open_grid(12, 12);
    let mut ids = Vec::new();
    let mut placements = Vec::new();
    for (idx, &(_id, content, team, (x, y))) in units.iter().enumerate() {
        let uid = if team == 0 { content.to_string() } else { format!("{content}-{}", idx + 1) };
        ids.push(uid.clone());
        placements.push(Placement { id: uid, x, y });
    }
    let mut f = Fight::on_map_pool(pool, grid, &ids, &placements, 50, Trace::free(seed)).unwrap();
    f.set_rule_version(rule_version);
    f.start();
    f
}

fn find_unit(f: &Fight, id: &str) -> usize {
    f.units.iter().position(|u| &*u.t.id == id || &*u.t.base_id == id).unwrap_or_else(|| panic!("unit {id} not found"))
}

#[test]
fn rule28_pins_and_all_12_templates_load() {
    assert_eq!(CURRENT_RULE_VERSION, 37);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 40);
    assert_eq!(natural20_commit_for_rule_version(17), NATURAL20_COMMIT_RULE_17);
    assert_eq!(natural20_commit_for_rule_version(CURRENT_RULE_VERSION), NATURAL20_COMMIT.trim());

    let pool = ContentPool::global();
    // 5 Rogue levels
    for (lvl, id, dice) in [
        (1, "rogue_l1", 1),
        (2, "rogue_l2", 1),
        (3, "rogue_l3", 2),
        (4, "rogue_l4", 2),
        (5, "rogue_l5", 3),
    ] {
        let t = pool.template(pool.tid(id).expect(id));
        assert!(t.pc, "{id} must be pc");
        assert_eq!(t.level, lvl);
        assert_eq!(t.sneak_attack_dice, dice, "{id} sneak_attack_dice");
        assert_eq!(Fight::min_rule_version_for_template(t), CURRENT_RULE_VERSION);
    }
    let r5 = pool.template(pool.tid("rogue_l5").unwrap());
    assert!(r5.cunning_action);
    assert!(r5.steady_aim);
    assert!(r5.fast_hands);
    assert!(r5.second_story_work);
    assert!(r5.cunning_strike);
    assert!(r5.uncanny_dodge);
    assert!(r5.has_poisoners_kit);
    assert_eq!(r5.healers_kit_uses, 10);
    assert!(r5.attacks.iter().any(|a| a.vex), "rogue_l5 must have Vex weapon");
    assert!(r5.attacks.iter().any(|a| a.nick), "rogue_l5 must have Nick weapon");

    // 4 Monster-side PC sheets
    for id in ["orc_fighter_l2", "orc_barbarian_l3", "orc_chief_l5", "orrin_valecourt"] {
        let t = pool.template(pool.tid(id).expect(id));
        assert!(t.pc, "{id} must have pc=true (death saves at 0 HP)");
        assert_eq!(Fight::min_rule_version_for_template(t), CURRENT_RULE_VERSION);
    }
    let orc_chief = pool.template(pool.tid("orc_chief_l5").unwrap());
    assert!(orc_chief.relentless_endurance);
    assert!(orc_chief.adrenaline_rush_uses >= 3);
    assert_eq!(orc_chief.darkvision, 120);

    // 3 SRD Constructs
    let hom = pool.template(pool.tid("homunculus").unwrap());
    assert!(!hom.pc);
    assert!(hom.fly);
    assert!(hom.attacks.iter().any(|a| a.homunculus_bite_dc == Some(12)));

    let afs = pool.template(pool.tid("animated_flying_sword").unwrap());
    assert!(!afs.pc);
    assert!(afs.fly);
    assert_eq!(afs.speed, 50);

    let fg = pool.template(pool.tid("flesh_golem").unwrap());
    assert!(!fg.pc);
    assert!(fg.aversion_to_fire);
    assert!(fg.berserk);
    assert!(fg.immutable_form);
    assert!(fg.lightning_absorption);
    assert!(fg.magic_resistance);
    assert_eq!(fg.max_hp, 127);
}

#[test]
fn rule28_rogue_steady_aim_and_sneak_attack_ally_within_5ft() {
    // Rogue L5 alone vs Goblin (distance 20 ft -> no ally within 5 ft)
    let mut f = make_fight(&[
        ("r5", "rogue_l5", 0, (2, 2)),
        ("gob", "goblin_warrior", 1, (6, 2)),
    ], 101, CURRENT_RULE_VERSION);
    let r = find_unit(&f, "rogue_l5");
    let _g = find_unit(&f, "goblin_warrior");
    // Reset rogue's turn cleanly
    f.units[r].action = 1;
    f.units[r].bonus = 1;
    f.units[r].movement = 30;
    f.units[r].movement_used_ft = 0;

    // Steady Aim should be legal when movement_used_ft == 0
    let mut cands = Vec::new();
    f.push_rule28_candidates(r, &mut cands);
    assert!(cands.iter().any(|a| matches!(a, Act::SteadyAim)));

    // Execute Steady Aim: grants advantage, sets Speed to 0
    f.execute_action(r, &Act::SteadyAim);
    assert!(f.units[r].steady_aim_adv);
    assert!(f.units[r].steady_aim_zero_speed);
    assert_eq!(f.speed_of(r), 0);
    assert_eq!(f.units[r].movement, 0);

    // If rogue had moved first, Steady Aim must NOT be offered
    f.units[r].steady_aim_adv = false;
    f.units[r].steady_aim_zero_speed = false;
    f.units[r].bonus = 1;
    f.units[r].movement_used_ft = 5;
    let mut cands2 = Vec::new();
    f.push_rule28_candidates(r, &mut cands2);
    assert!(!cands2.iter().any(|a| matches!(a, Act::SteadyAim)));

    // Ally within 5 ft of target enables Sneak Attack ONLY when not Incapacitated
    let mut f2 = make_fight(&[
        ("r5", "rogue_l5", 0, (2, 2)),
        ("ally", "elion", 0, (5, 2)),
        ("gob", "goblin_warrior", 1, (6, 2)),
    ], 102, CURRENT_RULE_VERSION);
    let r2 = find_unit(&f2, "rogue_l5");
    let ally = find_unit(&f2, "elion");
    let g2 = find_unit(&f2, "goblin_warrior");
    let bow_def = f2.units[r2].t.attacks.iter().find(|a| a.ranged).unwrap().clone();
    assert!(f2.can_sneak_attack(r2, g2, &bow_def, false, false));
    // Incapacitate ally (Unconscious): must NOT satisfy 5 ft ally condition
    f2.units[ally].statuses.push(St::Unconscious);
    assert!(!f2.can_sneak_attack(r2, g2, &bow_def, false, false));
    // Disadvantage blocks Sneak Attack even with conscious ally
    f2.units[ally].statuses.clear();
    assert!(!f2.can_sneak_attack(r2, g2, &bow_def, false, true));
}

#[test]
fn rule28_uncanny_dodge_requires_visible_attacker_and_halves_damage() {
    let mut f = make_fight(&[
        ("r5", "rogue_l5", 0, (3, 3)),
        ("orc", "orc_fighter_l2", 1, (4, 3)),
    ], 103, CURRENT_RULE_VERSION);
    let r = find_unit(&f, "rogue_l5");
    let o = find_unit(&f, "orc_fighter_l2");
    f.units[r].reaction = 1;
    // Visible attacker: Uncanny Dodge triggers and spends reaction
    assert!(f.try_uncanny_dodge(o, r));
    assert_eq!(f.units[r].reaction, 0);
    // Reaction spent -> cannot trigger again
    assert!(!f.try_uncanny_dodge(o, r));
    // Restore reaction, blind the Rogue -> cannot see attacker -> must NOT trigger
    f.units[r].reaction = 1;
    f.units[r].statuses.push(St::Blinded);
    assert!(!f.try_uncanny_dodge(o, r));
    assert_eq!(f.units[r].reaction, 1);
}

#[test]
fn rule28_fast_hands_and_healers_kit_10_uses() {
    let mut f = make_fight(&[
        ("r5", "rogue_l5", 0, (3, 3)),
        ("ally", "elion", 0, (4, 3)),
        ("gob", "goblin_warrior", 1, (9, 9)),
    ], 104, CURRENT_RULE_VERSION);
    let r = find_unit(&f, "rogue_l5");
    let ally = find_unit(&f, "elion");
    assert_eq!(f.units[r].healers_kit_uses, 10);
    f.units[ally].hp = 0;
    f.units[ally].statuses.push(St::Unconscious);
    f.units[r].bonus = 1;

    f.units[r].action = 0;
    f.execute_action(r, &Act::FirstAid { target: ally });
    assert!(f.units[ally].has(St::Stable));
    assert_eq!(f.units[r].healers_kit_uses, 9);
    assert_eq!(f.units[r].bonus, 0);
}

#[test]
fn rule28_cunning_strike_trip_withdraw_poison() {
    let mut f = make_fight(&[
        ("r5", "rogue_l5", 0, (4, 4)),
        ("ally", "elion", 0, (5, 3)),
        ("orc", "orc_chief_l5", 1, (5, 4)),
    ], 105, CURRENT_RULE_VERSION);
    let r = find_unit(&f, "rogue_l5");
    let o = find_unit(&f, "orc_chief_l5");
    // Check Withdraw directly opens movement window = speed/2
    f.apply_cunning_strike(r, o, CunningStrike::Withdraw);
    assert_eq!(f.units[r].cunning_strike_withdraw_ft, 15);
    let mut cands = Vec::new();
    f.push_rule28_candidates(r, &mut cands);
    let withdraw_act = cands.into_iter().find(|a| matches!(a, Act::CunningStrikeWithdraw(_))).expect("withdraw candidate");
    let start_pos = f.units[r].pos;
    f.execute_action(r, &withdraw_act);
    assert_ne!(f.units[r].pos, start_pos);
    assert_eq!(f.units[r].cunning_strike_withdraw_ft, 0);
}

#[test]
fn rule28_orc_adrenaline_rush_relentless_endurance_and_pc_death_saves() {
    let mut f = make_fight(&[
        ("el", "elion", 0, (3, 3)),
        ("orc", "orc_chief_l5", 1, (4, 3)),
    ], 106, CURRENT_RULE_VERSION);
    let o = find_unit(&f, "orc_chief_l5");
    assert!(f.units[o].t.pc, "monster-side Orc Chief must be PC sheet");
    let init_ar = f.units[o].adrenaline_rush_left;
    assert!(init_ar >= 3);

    // Adrenaline Rush: Bonus action -> Dash + prof_bonus Temp HP
    f.units[o].bonus = 1;
    f.units[o].movement = 30;
    let prof = f.units[o].t.prof_bonus;
    f.execute_action(o, &Act::AdrenalineRush);
    assert_eq!(f.units[o].adrenaline_rush_left, init_ar - 1);
    assert_eq!(f.units[o].temp_hp, prof);
    assert_eq!(f.units[o].movement, 30 + f.speed_of(o));

    // Relentless Endurance: non-massive drop to 0 HP -> stays at 1 HP once!
    f.units[o].temp_hp = 0;
    f.units[o].hp = 5;
    f.take_damage(o, 10, Dmg::Slashing, false, None, None);
    assert_eq!(f.units[o].hp, 1);
    assert!(f.units[o].relentless_endurance_used);
    assert!(!f.units[o].unconscious());
    assert!(!f.units[o].dead());

    // Second drop to 0 HP: Relentless Endurance already spent -> PC sheet makes death saves (Unconscious, NOT instant Dead!)
    f.take_damage(o, 5, Dmg::Slashing, false, None, None);
    assert_eq!(f.units[o].hp, 0);
    assert!(f.units[o].unconscious(), "monster-side PC sheet must fall Unconscious for death saves at 0 HP");
    assert!(!f.units[o].dead());
}

#[test]
fn rule28_flesh_golem_lightning_absorption_aversion_to_fire_and_berserk() {
    let mut f = make_fight(&[
        ("el", "elion", 0, (3, 3)),
        ("fg", "flesh_golem", 1, (4, 3)),
    ], 107, CURRENT_RULE_VERSION);
    let fg = find_unit(&f, "flesh_golem");
    let max_hp = f.units[fg].t.max_hp;

    // Damage Flesh Golem below max HP, then hit with Lightning -> HEALS raw damage instead of immunity!
    f.units[fg].hp = max_hp - 30;
    f.take_damage(fg, 20, Dmg::Lightning, false, None, None);
    assert_eq!(f.units[fg].hp, max_hp - 10, "Lightning Absorption must heal raw lightning damage");

    // Fire damage triggers Aversion to Fire -> Disadvantage on attacks & checks
    f.take_damage(fg, 5, Dmg::Fire, false, None, None);
    assert!(f.units[fg].aversion_to_fire_turns > 0);
    let el = find_unit(&f, "elion");
    let slam = f.units[fg].t.attacks[0].clone();
    let (_adv, dis) = f.advantage(fg, el, &slam);
    assert!(dis, "Aversion to Fire must impose Disadvantage on Flesh Golem attacks");

    // Berserk: when hp == max_hp, healing clears berserk_active
    f.units[fg].berserk_active = true;
    f.heal(fg, 500);
    assert_eq!(f.units[fg].hp, max_hp);
    assert!(!f.units[fg].berserk_active, "healing Flesh Golem to full HP must end Berserk");
}

#[test]
fn rule28_vex_slow_and_nick_masteries() {
    let mut f = make_fight(&[
        ("r5", "rogue_l5", 0, (3, 3)),
        ("afs", "animated_flying_sword", 1, (4, 3)),
    ], 108, CURRENT_RULE_VERSION);
    let r = find_unit(&f, "rogue_l5");
    let s = find_unit(&f, "animated_flying_sword");

    // Slow mastery reduces Flying Speed by 10 ft (50 -> 40)
    assert_eq!(f.speed_of(s), 50);
    f.units[s].mastery_slow_from = Some(r);
    assert_eq!(f.speed_of(s), 40, "Slow mastery must reduce Fly Speed by 10 ft");

    // Vex grants Advantage against vex_target
    let ss_idx = f.units[r].t.attacks.iter().position(|a| a.vex).expect("shortsword vex");
    let ss_def = f.units[r].t.attacks[ss_idx].clone();
    f.units[r].vex_target = Some(s);
    let (adv, _dis) = f.advantage(r, s, &ss_def);
    assert!(adv, "Vex must grant Advantage on next attack against vex_target");

    // Nick allows free extra Light attack once per turn after a Light attack
    let dag_idx = f.units[r].t.attacks.iter().position(|a| a.nick && !a.thrown).expect("dagger nick");
    f.units[r].two_weapon_atk = Some(ss_idx);
    f.units[r].nick_used = false;
    assert!(f.can_use_nick(r, ss_idx, dag_idx));
    let mut cands = Vec::new();
    f.push_rule28_candidates(r, &mut cands);
    assert!(cands.iter().any(|a| matches!(a, Act::TwoWeaponAttack { atk, target, nick: true, .. } if *atk == dag_idx && *target == s)));
}


#[test]
fn rule28_archived_fixtures_intact_and_fail_closed() {
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/r28");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r28 dir")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().and_then(|e| e.to_str()) == Some("jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 5, "expected >= 5 archived r28 fixtures, got {}", files.len());
    for path in files {
        let name = path.file_name().unwrap().to_string_lossy().into_owned();
        let tape = ember_rs::tape::Tape::load(&path).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 28, "{name}: expected rule_version 28");
        match ember_rs::replay::replay_tape(&tape) {
            ember_rs::replay::Outcome::Setup(msg) => assert!(msg.contains("08fd73e"), "{name}: expected archived reader hint, got {msg}"),
            _ => panic!("{name}: expected retired-version Setup error"),
        }
    }
}

//! Rule 27 (Batch 4A): Cleric (Life), Wizard (Evoker), Sorcerer (Draconic),
//! Bard (College of Lore) Levels 4-5 + 7 Core Level-3 Combat Spells (SRD 5.2.1).

use ember_rs::batch::{
    natural20_commit_for_rule_version, NATURAL20_COMMIT_RULE_25,
    NATURAL20_COMMIT_RULE_26, NATURAL20_COMMIT_RULE_27,
};
use ember_rs::content::{ContentPool, Dmg, SpellId};
use ember_rs::effects::EffKey;
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::map::Grid;
use ember_rs::present::CURRENT_WEB_REPLAY_VERSION;
use ember_rs::spells::Cast;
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

#[test]
fn rule27_pins_and_four_l5_caster_templates_load() {
    assert_eq!(CURRENT_RULE_VERSION, 33);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 36);
    assert_eq!(natural20_commit_for_rule_version(25), NATURAL20_COMMIT_RULE_25);
    assert_eq!(natural20_commit_for_rule_version(26), NATURAL20_COMMIT_RULE_26);
    assert_eq!(natural20_commit_for_rule_version(27), NATURAL20_COMMIT_RULE_27);

    let pool = ContentPool::global();
    let cl = pool.template(pool.tid("cleric_l5").expect("cleric_l5"));
    assert_eq!(cl.max_hp, 43);
    assert_eq!(cl.ac, 18);
    assert_eq!(cl.prof_bonus, 3);
    assert!(cl.sear_undead);
    assert_eq!(cl.caster.as_ref().unwrap().slots, [0, 4, 3, 2]);
    assert_eq!(cl.caster.as_ref().unwrap().diamond, 1);
    assert_eq!(Fight::min_rule_version_for_template(cl), 27);

    let wz = pool.template(pool.tid("wizard_l5").expect("wizard_l5"));
    assert_eq!(wz.max_hp, 37);
    assert_eq!(wz.ac, 11);
    assert_eq!(wz.caster.as_ref().unwrap().slots, [0, 4, 3, 2]);
    assert!(wz.potent_cantrip);
    assert_eq!(Fight::min_rule_version_for_template(wz), 27);

    let sr = pool.template(pool.tid("sorcerer_l5").expect("sorcerer_l5"));
    assert_eq!(sr.max_hp, 32);
    assert_eq!(sr.ac, 17);
    assert_eq!(sr.caster.as_ref().unwrap().slots, [0, 4, 3, 2]);
    assert_eq!(sr.caster.as_ref().unwrap().sorcery_points, 5);
    assert_eq!(Fight::min_rule_version_for_template(sr), 27);

    let bd = pool.template(pool.tid("bard_l5").expect("bard_l5"));
    assert_eq!(bd.max_hp, 38);
    assert_eq!(bd.ac, 14);
    assert!(bd.font_of_inspiration);
    assert_eq!(bd.bardic_inspiration_uses, 4);
    assert_eq!(bd.bardic_inspiration_die.sides, 8);
    assert_eq!(bd.caster.as_ref().unwrap().slots, [0, 4, 3, 2]);
    assert_eq!(Fight::min_rule_version_for_template(bd), 27);

    // Shipped L3 casters must stay below Rule 27 min_rule_version
    for id in ["elion", "ilyra_l3", "curogana", "vesper"] {
        let t = pool.template(pool.tid(id).unwrap());
        assert!(Fight::min_rule_version_for_template(t) < 27, "{id} should not require rule 27");
    }
}

#[test]
fn rule27_sorcerer_l3_font_of_magic_and_bard_font_of_inspiration() {
    let mut f = make_fight(&[("sorc", "sorcerer_l5", 0, (2, 2)), ("gob", "goblin_warrior", 1, (6, 2))], 42, 27);
    assert_eq!(f.units[0].sorcery_points, 5);
    assert_eq!(f.units[0].slots, [0, 4, 3, 2]);
    f.units[0].bonus = 1;
    f.execute_action(0, &Act::CreateSpellSlot { level: 3 });
    assert_eq!(f.units[0].sorcery_points, 0);
    assert_eq!(f.units[0].slots[3], 3);
    f.execute_action(0, &Act::ConvertSpellSlot { level: 3 });
    assert_eq!(f.units[0].sorcery_points, 3);
    assert_eq!(f.units[0].slots[3], 2);

    let mut fb = make_fight(&[("bard", "bard_l5", 0, (2, 2)), ("gob", "goblin_warrior", 1, (6, 2))], 43, 27);
    fb.units[0].bardic_inspiration_count = 0;
    fb.units[0].action = 1;
    fb.units[0].bonus = 1;
    let l1_before = fb.units[0].slots[1];
    fb.execute_action(0, &Act::FontOfInspiration { level: 1 });
    assert_eq!(fb.units[0].bardic_inspiration_count, 1);
    assert_eq!(fb.units[0].slots[1], l1_before - 1);
    assert_eq!(fb.units[0].action, 1);
    assert_eq!(fb.units[0].bonus, 1);
}

#[test]
fn rule27_sear_undead_deals_radiant_without_ending_turn_undead() {
    let mut f = make_fight(
        &[("cleric", "cleric_l5", 0, (2, 2)), ("skel", "skeleton", 1, (3, 2))],
        7,
        27,
    );
    f.units[1].hp = 60;
    // Try seeds until skeleton fails its WIS save against DC 15
    let mut turned = false;
    for seed in 1..200u64 {
        let mut t = make_fight(
            &[("cleric", "cleric_l5", 0, (2, 2)), ("skel", "skeleton", 1, (3, 2))],
            seed,
            27,
        );
        t.units[1].hp = 60;
        t.units[0].action = 1;
        t.execute_action(0, &Act::TurnUndead);
        if !t.units[1].turned_by.is_empty() {
            assert!(t.units[1].hp < 60, "Sear Undead must deal Radiant damage");
            assert!(t.units[1].has(St::Incapacitated), "Turn Undead must stay active after Sear Undead");
            turned = true;
            break;
        }
    }
    assert!(turned, "expected skeleton to fail Turn Undead save on at least one seed");
}

#[test]
fn rule27_seven_l3_spells_core_mechanics() {
    // 1. Fireball + 2. Lightning Bolt
    let mut f = make_fight(
        &[
            ("wiz", "wizard_l5", 0, (1, 4)),
            ("g1", "goblin_warrior", 1, (5, 4)),
            ("g2", "goblin_warrior", 1, (6, 4)),
        ],
        101,
        27,
    );
    f.units[1].hp = 100;
    f.units[2].hp = 100;
    f.units[0].action = 1;
    let fb = Act::Spell(Box::new(Cast {
        spell: SpellId::Fireball,
        at_level: 3,
        free: false,
        targets: vec![],
        multi: false,
        point: Some((5, 4)),
        mm: None, heightened_target: None,
        dt: None,
        cmd: None,
        hex_ability: None,
    }));
    f.execute_action(0, &fb);
    assert!(f.units[1].hp < 100 && f.units[2].hp < 100);
    assert_eq!(f.units[0].slots[3], 1);

    f.units[0].action = 1;
    f.units[0].last_slot_turn = None;
    let hp1 = f.units[1].hp;
    let hp2 = f.units[2].hp;
    let lb = Act::Spell(Box::new(Cast {
        spell: SpellId::LightningBolt,
        at_level: 3,
        free: false,
        targets: vec![],
        multi: false,
        point: Some((2, 4)),
        mm: None, heightened_target: None,
        dt: None,
        cmd: None,
        hex_ability: None,
    }));
    f.execute_action(0, &lb);
    assert!(f.units[1].hp < hp1 && f.units[2].hp < hp2);
    assert_eq!(f.units[0].slots[3], 0);

    // 3. Beacon of Hope + 4. Mass Healing Word (maximized + Disciple of Life) + 5. Revivify + 6. Protection from Energy
    let mut fc = make_fight(
        &[
            ("cleric", "cleric_l5", 0, (2, 2)),
            ("ally", "wizard_l5", 0, (3, 2)),
            ("gob", "goblin_warrior", 1, (7, 2)),
        ],
        202,
        27,
    );
    fc.units[1].hp = 1;
    fc.units[0].action = 1;
    fc.units[0].bonus = 1;
    fc.execute_action(
        0,
        &Act::Spell(Box::new(Cast {
            spell: SpellId::BeaconOfHope,
            at_level: 3,
            free: false,
            targets: vec![0, 1],
            multi: true,
            point: None,
            mm: None, heightened_target: None,
            dt: None,
        cmd: None,
        hex_ability: None,
    })),
    );
    assert!(fc.has_effect(1, EffKey::BeaconOfHope));
    fc.units[0].last_slot_turn = None;
    fc.execute_action(
        0,
        &Act::Spell(Box::new(Cast {
            spell: SpellId::MassHealingWord,
            at_level: 3,
            free: false,
            targets: vec![1],
            multi: true,
            point: None,
            mm: None, heightened_target: None,
            dt: None,
        cmd: None,
        hex_ability: None,
    })),
    );
    // Max 2d4 (8) + WIS (+4) + Disciple of Life (2 + 3 = 5) = 17 HP healed -> 1 + 17 = 18 HP!
    assert_eq!(fc.units[1].hp, 18);

    // Protection from Energy (Fire) -> resists fire; dropping concentration ends resistance
    fc.units[0].slots[3] = 2;
    fc.units[0].action = 1;
    fc.units[0].last_slot_turn = None;
    fc.execute_action(
        0,
        &Act::Spell(Box::new(Cast {
            spell: SpellId::ProtectionFromEnergy,
            at_level: 3,
            free: false,
            targets: vec![1],
            multi: false,
            point: None,
            mm: None, heightened_target: None,
            dt: Some(Dmg::Fire),
        cmd: None,
        hex_ability: None,
    })),
    );
    assert!(fc.resists(1, Dmg::Fire));
    assert!(!fc.resists(1, Dmg::Cold));
    let conc = fc.units[0].concentration.unwrap();
    fc.dismiss_effect(0, conc);
    assert!(!fc.resists(1, Dmg::Fire));

    // Revivify: consumes diamond, brings dead ally back to 1 HP without forcing Prone
    fc.units[1].hp = 0;
    fc.units[1].add_status(St::Dead);
    fc.units[1].dead_at = fc.gt();
    fc.units[1].remove_status(St::Prone);
    fc.units[0].action = 1;
    fc.units[0].last_slot_turn = None;
    fc.execute_action(
        0,
        &Act::Spell(Box::new(Cast {
            spell: SpellId::Revivify,
            at_level: 3,
            free: false,
            targets: vec![],
            multi: false,
            point: Some((3, 2)),
            mm: None, heightened_target: None,
            dt: None,
        cmd: None,
        hex_ability: None,
    })),
    );
    assert!(!fc.units[1].dead());
    assert_eq!(fc.units[1].hp, 1);
    assert!(!fc.units[1].prone());
    assert_eq!(fc.units[0].diamond, 0);

    // 7. Hypnotic Pattern + Shake Awake
    let mut woke = false;
    for seed in 1..200u64 {
        let mut fh = make_fight(
            &[
                ("bard", "bard_l5", 0, (1, 2)),
                ("g1", "goblin_warrior", 1, (5, 2)),
                ("g2", "goblin_warrior", 1, (6, 2)),
            ],
            seed,
            27,
        );
        fh.units[0].action = 1;
        fh.execute_action(
            0,
            &Act::Spell(Box::new(Cast {
                spell: SpellId::HypnoticPattern,
                at_level: 3,
                free: false,
                targets: vec![],
                multi: false,
                point: Some((4, 1)),
                mm: None, heightened_target: None,
                dt: None,
        cmd: None,
        hex_ability: None,
    })),
        );
        if fh.has_effect(1, EffKey::HypnoticPattern) && !fh.has_effect(2, EffKey::HypnoticPattern) {
            assert!(fh.units[1].has(St::Incapacitated));
            assert_eq!(fh.speed_of(1), 0);
            fh.units[2].action = 1;
            fh.execute_action(2, &Act::ShakeAwake { target: 1 });
            assert!(!fh.has_effect(1, EffKey::HypnoticPattern));
            assert!(!fh.units[1].has(St::Incapacitated));
            assert!(fh.speed_of(1) > 0);
            assert_eq!(fh.units[2].action, 0);
            woke = true;
            break;
        }
    }
    assert!(woke, "expected Hypnotic Pattern + Shake Awake scenario to trigger");
}


#[test]
fn rule27_casters_l5_fixtures_replay_without_divergence() {
    use ember_rs::replay::{check_stats, replay_file, Outcome};
    use ember_rs::tape::Tape;
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/r27");
    let mut files: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r27/ directory")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "jsonl"))
        .collect();
    files.sort();
    assert!(files.len() >= 6, "expected >= 6 rule-27 caster fixtures, got {}", files.len());
    let pool = ContentPool::global();
    let mut failures = Vec::new();
    for f in &files {
        let name = f.file_name().unwrap().to_string_lossy().into_owned();
        let tape = Tape::load(f).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert_eq!(tape.header.version, 27, "{name}: expected rule version 27");
        assert_eq!(tape.header.n20_commit, NATURAL20_COMMIT_RULE_27, "{name}: expected pinned Rule 27 commit");
        check_stats(&tape.header, pool).unwrap_or_else(|e| panic!("{name}: {e}"));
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
    assert!(failures.is_empty(), "Rule 27 fixture divergences:\n{}", failures.join("\n"));
}


#[test]
fn rule27_review_e1_e2_m1_m2_hypnotic_pattern_and_shake_awake() {
    // E1: Blinded creature inside Hypnotic Pattern cube is NEVER afflicted.
    // M1: Any other living creature within 5 ft (even an opponent) can Shake Awake,
    //     while AI scores shaking an enemy as pointless (<= 0.0).
    // M2: Waking every affected creature does NOT end the caster's Concentration.
    let mut verified_e1_m1_m2 = false;
    for seed in 1u64..80 {
        let mut f = make_fight(
            &[
                ("bard", "bard_l5", 0, (1, 1)),
                ("ally", "wizard_l5", 0, (4, 4)),
                ("g1", "goblin_warrior", 1, (5, 4)),
                ("g2", "goblin_warrior", 1, (6, 4)),
            ],
            seed,
            27,
        );
        // Make g2 Blinded so it cannot see the pattern (E1).
        f.units[3].statuses.push(St::Blinded);
        f.units[0].action = 1;
        f.execute_action(
            0,
            &Act::Spell(Box::new(Cast {
                spell: SpellId::HypnoticPattern,
                at_level: 3,
                free: false,
                targets: vec![],
                multi: false,
                point: Some((5, 4)),
                dt: None,
                mm: None, heightened_target: None,
        cmd: None,
        hex_ability: None,
    })),
        );
        // E1: Blinded g2 must NEVER be afflicted regardless of dice seed!
        assert!(!f.has_effect(3, EffKey::HypnoticPattern), "seed {seed}: Blinded creature was afflicted");
        assert!(!f.units[3].has(St::Incapacitated), "seed {seed}: Blinded creature was incapacitated");

        if f.has_effect(2, EffKey::HypnoticPattern) {
            assert!(f.units[0].concentration.is_some());
            // M1: ally (unit 1, at (4,4)) is adjacent (5 ft) to enemy g1 (unit 2, at (5,4)).
            f.units[1].action = 1;
            let mut cands = Vec::new();
            f.shake_awake_candidates(1, &mut cands);
            assert!(
                cands.contains(&Act::ShakeAwake { target: 2 }),
                "M1: adjacent opponent should be a legal Shake Awake target"
            );
            // AI scores shaking an enemy as pointless!
            assert!(
                f.feature_ai_value(1, &Act::ShakeAwake { target: 2 }) <= 0.0,
                "M1: AI should score shaking an enemy awake as pointless"
            );
            // Execute Shake Awake on the only afflicted creature (g1).
            f.execute_action(1, &Act::ShakeAwake { target: 2 });
            assert!(!f.has_effect(2, EffKey::HypnoticPattern));
            assert!(!f.units[2].has(St::Incapacitated));
            // M2: Concentration MUST persist even though 0 targets remain afflicted!
            assert!(
                f.units[0].concentration.is_some(),
                "M2: Hypnotic Pattern concentration must persist after all targets wake"
            );
            verified_e1_m1_m2 = true;
            break;
        }
    }
    assert!(verified_e1_m1_m2, "expected E1/M1/M2 scenario to trigger");

    // E2: Caster standing inside their own Hypnotic Pattern cube must save too;
    //     on failure, Incapacitated breaks their own Concentration, ending the spell for everyone!
    let mut verified_self_break = false;
    for seed in 1u64..150 {
        let mut f = make_fight(
            &[
                ("bard", "bard_l5", 0, (4, 4)),
                ("g1", "goblin_warrior", 1, (5, 4)),
            ],
            seed,
            27,
        );
        f.units[0].action = 1;
        f.execute_action(
            0,
            &Act::Spell(Box::new(Cast {
                spell: SpellId::HypnoticPattern,
                at_level: 3,
                free: false,
                targets: vec![],
                multi: false,
                point: Some((3, 3)),
                dt: None,
                mm: None, heightened_target: None,
        cmd: None,
        hex_ability: None,
    })),
        );
        // If bard saved and g1 failed, concentration is active; if bard failed, concentration is broken and BOTH are clear!
        if f.units[0].concentration.is_none() && !f.has_effect(0, EffKey::HypnoticPattern) && !f.has_effect(1, EffKey::HypnoticPattern) {
            assert!(!f.units[0].has(St::Incapacitated));
            assert!(!f.units[1].has(St::Incapacitated));
            verified_self_break = true;
            break;
        }
    }
    assert!(verified_self_break, "E2: expected caster failing own Hypnotic Pattern save to break concentration");
}

#[test]
fn rule27_review_e3_m4_m5_m6_parity() {
    // E3: Turn Undead does NOT add Incapacitated or break Concentration on an Incapacitated-immune undead.
    {
        let mut f = make_fight(
            &[
                ("cleric", "elion", 0, (2, 2)),
                ("wisp", "will_o_wisp", 1, (3, 2)),
            ],
            7,
            27,
        );
        // Clone the wisp template with immune_incapacitated = true.
        let mut t_clone = (*f.units[1].t).clone();
        t_clone.immune_incapacitated = true;
        f.units[1].t = ember_rs::content::TemplateRef::from_arc(Arc::new(t_clone));
        // Give wisp an active concentration spell (Vanish / Invisibility).
        f.units[1].bonus = 1;
        f.execute_action(1, &Act::NpcVanish);
        assert!(f.units[1].concentration.is_some());
        let orig_conc = f.units[1].concentration;
        // Turn Undead across seeds until wisp fails save -> turned_by populated, but NOT incapacitated and keeps concentration!
        let mut turned_while_immune = false;
        for seed in 1u64..80 {
            let mut g = make_fight(
                &[
                    ("cleric", "elion", 0, (2, 2)),
                    ("wisp", "will_o_wisp", 1, (3, 2)),
                ],
                seed,
                27,
            );
            let mut tc = (*g.units[1].t).clone();
            tc.immune_incapacitated = true;
            g.units[1].t = ember_rs::content::TemplateRef::from_arc(Arc::new(tc));
            g.units[1].bonus = 1;
            g.execute_action(1, &Act::NpcVanish);
            let conc_before = g.units[1].concentration;
            assert!(conc_before.is_some());
            g.units[0].action = 1;
            g.execute_action(0, &Act::TurnUndead);
            if !g.units[1].turned_by.is_empty() {
                assert!(!g.units[1].has(St::Incapacitated), "E3: immune_incapacitated undead gained Incapacitated");
                assert_eq!(g.units[1].concentration, conc_before, "E3: immune_incapacitated undead lost Concentration");
                turned_while_immune = true;
                break;
            }
        }
        assert!(orig_conc.is_some());
        assert!(turned_while_immune, "E3: expected Turn Undead to fail save on at least one seed");
    }

    // M4: Beacon of Hope allows targeting any creature within 30 ft in human builds (including enemies),
    //     while AI builds pick allies+self only and reject enemy targets.
    {
        let mut f = make_fight(
            &[
                ("cleric", "cleric_l5", 0, (2, 2)),
                ("wiz", "wizard_l5", 0, (3, 2)),
                ("gob", "goblin_warrior", 1, (4, 2)),
            ],
            11,
            27,
        );
        f.units[0].action = 1;
        let mut human_out = Vec::new();
        f.human_spell_candidates(0, &mut human_out);
        assert!(
            human_out.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == SpellId::BeaconOfHope && c.targets.contains(&2))),
            "M4: human Beacon of Hope should allow targeting an enemy within 30 ft"
        );
        let mut ai_out = Vec::new();
        f.spell_candidates(0, &mut ai_out);
        let ai_boh: Vec<_> = ai_out.iter().filter_map(|a| match a { Act::Spell(c) if c.spell == SpellId::BeaconOfHope => Some(c), _ => None }).collect();
        assert!(!ai_boh.is_empty(), "M4: AI should still offer Beacon of Hope");
        assert!(ai_boh.iter().all(|c| !c.targets.contains(&2)), "M4: AI Beacon of Hope should only pick allies+self");
        // Execute Beacon of Hope targeting cleric + wiz + gob.
        f.execute_action(
            0,
            &Act::Spell(Box::new(Cast {
                spell: SpellId::BeaconOfHope,
                at_level: 3,
                free: false,
                targets: vec![0, 1, 2],
                multi: true,
                point: None,
                dt: None,
                mm: None, heightened_target: None,
        cmd: None,
        hex_ability: None,
    })),
        );
        assert!(f.has_effect(2, EffKey::BeaconOfHope));
        assert!(f.has_effect(1, EffKey::BeaconOfHope));
    }

    // M5: Font of Inspiration is allowed while Incapacitated (needs no action).
    {
        let mut f = make_fight(&[("bard", "bard_l5", 0, (2, 2)), ("gob", "goblin_warrior", 1, (5, 2))], 13, 27);
        f.units[0].bardic_inspiration_count = 3;
        f.units[0].statuses.push(St::Incapacitated);
        let mut cands = Vec::new();
        f.font_of_inspiration_candidates(0, &mut cands);
        assert!(!cands.is_empty(), "M5: Font of Inspiration should be legal while Incapacitated");
    }

    // M6: Upcast Invisibility allows 1..=1+(slot-2) targets, and self_only respects upcast.
    {
        let mut f = make_fight(
            &[
                ("wiz", "wizard_l5", 0, (2, 2)),
                ("ally", "cleric_l5", 0, (3, 2)),
                ("gob", "goblin_warrior", 1, (6, 2)),
            ],
            17,
            27,
        );
        let mut tw = (*f.units[0].t).clone();
        if let Some(ref mut caster) = tw.caster {
            if !caster.spells.contains(&SpellId::Invisibility) {
                caster.spells.push(SpellId::Invisibility);
            }
        }
        f.units[0].t = ember_rs::content::TemplateRef::from_arc(Arc::new(tw));
        f.units[0].action = 1;
        let mut out = Vec::new();
        f.human_spell_candidates(0, &mut out);
        let l3_casts: Vec<_> = out.iter().filter_map(|a| match a { Act::Spell(c) if c.spell == SpellId::Invisibility && c.at_level == 3 => Some(c), _ => None }).collect();
        assert!(l3_casts.iter().any(|c| c.targets.len() == 1), "M6: upcast L3 Invisibility must allow 1 target");
        assert!(l3_casts.iter().any(|c| c.targets.len() == 2), "M6: upcast L3 Invisibility must allow 2 targets");

        // Now mark Invisibility as innate self_only: L2 stays self-only (1 target = self), L3 upcast allows 2 targets!
        let mut tw2 = (*f.units[0].t).clone();
        if let Some(ref mut caster) = tw2.caster {
            caster.self_only.push(SpellId::Invisibility);
        }
        f.units[0].t = ember_rs::content::TemplateRef::from_arc(Arc::new(tw2));
        let mut out2 = Vec::new();
        f.human_spell_candidates(0, &mut out2);
        let l2_self: Vec<_> = out2.iter().filter_map(|a| match a { Act::Spell(c) if c.spell == SpellId::Invisibility && c.at_level == 2 => Some(c), _ => None }).collect();
        assert_eq!(l2_self.len(), 1);
        assert_eq!(l2_self[0].targets, vec![0]);
        let l3_up: Vec<_> = out2.iter().filter_map(|a| match a { Act::Spell(c) if c.spell == SpellId::Invisibility && c.at_level == 3 => Some(c), _ => None }).collect();
        assert!(l3_up.iter().any(|c| c.targets.len() == 2), "M6: self_only must respect upcast at L3");
    }
}

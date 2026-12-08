//! Warlock and Ranger rules checked against the SRD 5.2.1 text after the rule 37 audit.

use crate::content::{Ability, ContentPool, Dmg, SpellId, TemplateRef};
use crate::effects::{EffKey, ObjKind};
use crate::engine::{Act, Fight, CURRENT_RULE_VERSION};
use crate::map::Grid;
use crate::reactions::ReactionPref;
use crate::rule37::HuntersPrey;
use crate::spells::Cast;
use crate::tape::Placement;
use crate::trace::Trace;
use crate::web_events::WebEv;
use std::sync::Arc;

fn fight(units: &[&str], pos: &[(i32, i32)], seed: u64) -> Fight {
    let grid = Arc::new(Grid::from_rows(&vec![".".repeat(30); 20]).unwrap());
    let ids: Vec<String> = units.iter().map(|s| s.to_string()).collect();
    let places: Vec<Placement> = ids.iter().zip(pos).map(|(id, &(x, y))| Placement { id: id.clone(), x, y }).collect();
    let mut f = Fight::on_map(ContentPool::global(), grid, &ids, &places, 30, Trace::free(seed)).unwrap();
    f.order = (0..units.len()).collect();
    f.started = true;
    f.round = 1;
    f.turn_idx = 0;
    f.set_rule_version(CURRENT_RULE_VERSION);
    for u in &mut f.units {
        u.action = 1;
        u.bonus = 1;
        u.reaction = 1;
        u.movement = u.t.speed;
    }
    f
}

fn cast(spell: SpellId, at_level: i32, targets: Vec<usize>, point: Option<(i32, i32)>) -> Cast {
    Cast {
        spell, at_level, free: false, multi: targets.len() > 1, targets, point, mm: None, heightened_target: None,
        dt: None, cmd: None, hex_ability: Some(Ability::Str),
    }
}

fn attack(f: &Fight, u: usize, name: &str) -> usize {
    f.units[u].t.attacks.iter().position(|a| a.name == name).unwrap()
}

fn horde_breaker(f: &mut Fight, u: usize) {
    let mut t = (*f.units[u].t).clone();
    t.hunters_prey = Some(HuntersPrey::HordeBreaker);
    f.units[u].t = TemplateRef::from_arc(Arc::new(t));
}

fn answer(f: &mut Fight, choice: &str) {
    let window = f.pending_decision.as_ref().expect("an open window").window_id;
    f.answer_pending_decision(window, choice).unwrap();
}

fn window(f: &Fight) -> Option<&str> {
    f.pending_decision.as_ref().map(|d| d.window_key.as_str())
}

// ---------------------------------------------------------------- Hellish Rebuke (p. 140)

#[test]
fn rebuke_needs_a_conscious_warlock_and_counts_temporary_hp() {
    let mut f = fight(&["ogre-1", "cassian_l5"], &[(3, 3), (1, 3)], 5);
    f.units[1].hp = 3;
    let slots = f.units[1].slots;
    f.take_damage(1, 20, Dmg::Bludgeoning, false, None, Some(0));
    assert!(f.units[1].unconscious());
    assert_eq!(f.units[1].slots, slots, "an Unconscious Warlock can't cast");

    let mut f = fight(&["ogre-1", "cassian_l5"], &[(3, 3), (1, 3)], 5);
    f.units[1].temp_hp = 12;
    f.take_damage(1, 8, Dmg::Bludgeoning, false, None, Some(0));
    assert_eq!(f.units[1].reaction, 0, "damage absorbed by Temporary HP is damage taken (p. 18)");
    assert_eq!(f.units[1].slots[3], 1);
}

#[test]
fn rebuke_respects_silence_the_slot_limit_and_allies() {
    let mut f = fight(&["rowan_l5", "cassian_l5", "ogre-1"], &[(20, 15), (5, 5), (6, 5)], 5);
    f.do_spell(0, &cast(SpellId::Silence, 2, vec![], Some((5, 5))));
    f.take_damage(1, 5, Dmg::Bludgeoning, false, None, Some(2));
    assert_eq!(f.units[1].reaction, 1, "Verbal spells are impossible in Silence (p. 162)");

    let mut f = fight(&["cassian_l5", "ogre-1"], &[(5, 5), (7, 5)], 5);
    f.do_spell(0, &cast(SpellId::Hex, 3, vec![1], None));
    f.take_damage(0, 5, Dmg::Bludgeoning, false, None, Some(1));
    assert_eq!(f.units[0].reaction, 1, "one spell slot per turn (p. 105)");

    let mut f = fight(&["ogre-1", "cassian_l5", "rowan_l5"], &[(20, 15), (5, 5), (7, 5)], 5);
    f.take_damage(1, 5, Dmg::Piercing, false, None, Some(2));
    assert_eq!(f.units[1].reaction, 1, "the AI doesn't burn an ally");
}

#[test]
fn rebuke_asks_the_player_and_respects_the_preference() {
    let hit = |pref: ReactionPref| {
        for seed in 0..60 {
            let mut f = fight(&["ogre-1", "cassian_l5"], &[(5, 5), (7, 5)], seed);
            f.web_human_reactions = true;
            f.units[1].reaction_pref = pref;
            let hp = f.units[1].hp;
            f.execute_action(0, &Act::Attack { atk: 0, target: 1, reaction: false });
            if f.units[1].hp < hp && f.units[1].hp > 0 {
                return f;
            }
        }
        panic!("the ogre never hit");
    };
    let asked = hit(ReactionPref::Ask);
    assert_eq!(window(&asked), Some("hellish_rebuke"));
    let mut yes = asked.clone();
    let ogre = yes.units[0].hp;
    answer(&mut yes, "rebuke_l3");
    assert!(yes.pending_decision.is_none());
    assert!(yes.units[0].hp < ogre);
    assert_eq!((yes.units[1].slots[3], yes.units[1].reaction), (1, 0));
    assert_eq!(yes.units[1].hp, asked.units[1].hp, "the triggering damage is rolled once");
    let mut no = asked.clone();
    answer(&mut no, "decline");
    assert_eq!((no.units[1].slots[3], no.units[1].reaction, no.units[0].hp), (2, 1, ogre));

    let never = hit(ReactionPref::Never);
    assert!(never.pending_decision.is_none() && never.units[1].slots[3] == 2);
    let always = hit(ReactionPref::Always);
    assert!(always.pending_decision.is_none() && always.units[1].slots[3] == 1);
}

#[test]
fn rebuke_window_opened_outside_an_action_still_resolves() {
    let mut f = fight(&["cassian_l5", "ogre-1"], &[(5, 5), (7, 5)], 5);
    f.web_human_reactions = true;
    f.units[0].reaction_pref = ReactionPref::Ask;
    let ogre = f.units[1].hp;
    f.take_damage(0, 5, Dmg::Fire, false, None, Some(1));
    answer(&mut f, "rebuke_l3");
    assert!(f.units[1].hp < ogre);
    assert_eq!(f.units[0].slots[3], 1);
}

// ---------------------------------------------------------------- Ensnaring Strike (p. 128)

#[test]
fn ensnaring_strike_only_on_the_rangers_own_turn() {
    for seed in 0..60 {
        let mut f = fight(&["ogre-1", "rowan_l5"], &[(5, 5), (7, 5)], seed);
        let slots = f.units[1].slots;
        let scimitar = attack(&f, 1, "scimitar");
        f.do_attack(1, scimitar, 0, true);
        assert_eq!(f.units[1].slots, slots, "a Bonus Action needs your own turn (p. 10)");
    }
}

#[test]
fn ensnaring_strike_asks_the_player() {
    let mut asked = 0;
    for seed in 0..60 {
        let mut f = fight(&["rowan_l5", "ogre-1"], &[(5, 5), (12, 5)], seed);
        f.web_human_reactions = true;
        let slots = f.units[0].slots;
        let bow = attack(&f, 0, "longbow");
        f.execute_action(0, &Act::Attack { atk: bow, target: 1, reaction: false });
        if f.pending_decision.is_none() {
            assert_eq!(f.units[0].slots, slots);
            continue;
        }
        asked += 1;
        assert_eq!(window(&f), Some("ensnaring_strike"));
        let mut no = f.clone();
        answer(&mut no, "decline");
        assert_eq!((no.units[0].slots, no.units[0].bonus), (slots, 1));
        assert!(no.units[1].hp < no.units[1].t.max_hp);
        answer(&mut f, "ensnaring_l2");
        assert_eq!((f.units[0].slots[1], f.units[0].slots[2], f.units[0].bonus), (slots[1], slots[2] - 1, 0));
        assert_eq!(f.units[1].hp, no.units[1].hp);
    }
    assert!(asked > 10);
}

#[test]
fn ensnaring_strike_ends_the_old_concentration_even_on_a_successful_save() {
    let (mut saved, mut failed) = (0, 0);
    for seed in 0..200 {
        let mut f = fight(&["rowan_l5", "ogre-1"], &[(5, 5), (12, 5)], seed);
        f.units[1].hp = 200;
        f.do_spell(0, &cast(SpellId::HuntersMark, 1, vec![1], None));
        f.round = 2;
        f.units[0].bonus = 1;
        let slots = f.units[0].slots;
        let bow = attack(&f, 0, "longbow");
        f.do_attack(0, bow, 1, false);
        if f.units[0].slots == slots {
            continue;
        }
        assert!(!f.r37_hm_active_on(0, 1), "casting a Concentration spell ends the old one (p. 179)");
        if f.has_effect(1, EffKey::EnsnaringStrike) { failed += 1 } else { saved += 1 }
    }
    assert!(saved > 0 && failed > 0);
}

// ---------------------------------------------------------------- Eldritch Blast (pp. 74, 127)

fn blast_until(pos: &[(i32, i32)], web: bool, ok: impl Fn(&Fight) -> bool) -> Fight {
    for seed in 0..200 {
        let mut f = fight(&["cassian_l5", "skeleton-1", "skeleton-2"], pos, seed);
        f.web_human_reactions = web;
        f.web_events = Some(Vec::new());
        f.units[1].hp = 60;
        f.execute_action(0, &Act::Spell(Box::new(cast(SpellId::EldritchBlast, 0, vec![1, 1], None))));
        if ok(&f) {
            return f;
        }
    }
    panic!("no matching cast");
}

#[test]
fn beams_resolve_one_by_one() {
    // Adjacent target: the first push removes the close-combat Disadvantage of the second beam.
    let f = blast_until(&[(5, 5), (6, 5), (20, 15)], false, |f| f.units[1].pos == (10, 5));
    let rolls: Vec<String> = f.web_events.unwrap().into_iter().filter_map(|e| match e {
        WebEv::AttackOutcome { atk_roll_fmt, .. } => atk_roll_fmt,
        _ => None,
    }).collect();
    assert!(rolls[0].to_lowercase().contains("disadvantage"), "{rolls:?}");
    assert!(!rolls[1].to_lowercase().contains("disadvantage"), "{rolls:?}");
}

#[test]
fn a_beam_never_hits_a_corpse() {
    for seed in 0..80 {
        let mut f = fight(&["cassian_l5", "skeleton-1", "skeleton-2"], &[(5, 5), (10, 5), (12, 8)], seed);
        f.web_events = Some(Vec::new());
        f.units[1].hp = 1;
        f.execute_action(0, &Act::Spell(Box::new(cast(SpellId::EldritchBlast, 0, vec![1, 1], None))));
        let outcomes: Vec<(Option<usize>, bool)> = f.web_events.take().unwrap().into_iter().filter_map(|e| match e {
            WebEv::AttackOutcome { tgt, hit, .. } => Some((tgt, hit)),
            _ => None,
        }).collect();
        assert_eq!(outcomes.len(), 2);
        assert_eq!(outcomes[1].0, Some(if outcomes[0].1 { 2 } else { 1 }));
    }
}

#[test]
fn repelling_blast_is_the_players_choice() {
    let f = blast_until(&[(2, 5), (8, 5), (20, 15)], true, |f| window(f) == Some("repelling_blast"));
    let push = |choice: &str| {
        let mut f = f.clone();
        answer(&mut f, choice);
        while window(&f) == Some("repelling_blast") {
            answer(&mut f, "decline");
        }
        assert!(f.pending_decision.is_none());
        f.units[1].pos
    };
    assert_eq!(push("decline"), (8, 5));
    assert_eq!(push("push_5"), (9, 5));
    assert_eq!(push("push_10"), (10, 5));
}

#[test]
fn hex_dice_are_named_after_the_hit_and_before_the_fall() {
    for seed in 0..80 {
        let mut f = fight(&["cassian_l1", "skeleton-1"], &[(5, 5), (10, 5)], seed);
        f.do_spell(0, &cast(SpellId::Hex, 1, vec![1], None));
        f.units[1].hp = 2;
        f.web_events = Some(Vec::new());
        f.execute_action(0, &Act::Spell(Box::new(cast(SpellId::EldritchBlast, 0, vec![1], None))));
        if !f.units[1].dead() {
            continue;
        }
        let events = f.web_events.unwrap();
        let hit = events.iter().position(|e| matches!(e, WebEv::AttackOutcome { hit: true, .. })).unwrap();
        assert!(matches!(&events[hit + 1], WebEv::RiderDamage { plain_roll: Some(r), dt: Dmg::Necrotic, .. } if r.starts_with("Hex: ")));
        assert!(events[..hit].iter().all(|e| !matches!(e, WebEv::StatusEffectApplied { .. })));
        return;
    }
    panic!("no kill");
}

// ---------------------------------------------------------------- Spike Growth (p. 164)

fn spikes(units: &[&str], pos: &[(i32, i32)], seed: u64) -> Fight {
    let mut f = fight(units, pos, seed);
    f.do_spell(0, &cast(SpellId::SpikeGrowth, 2, vec![], Some((10, 8))));
    f
}

#[test]
fn a_creature_dropped_by_spikes_stops_there() {
    for seed in 0..40 {
        let mut f = spikes(&["rowan_l5", "cassian_l5", "skeleton-1"], &[(1, 1), (5, 8), (25, 15)], seed);
        let first = (0..30).find(|&x| f.r37_is_spike_growth_square((x, 8))).unwrap();
        f.move_to(1, (first - 1, 8));
        f.turn_idx = 1;
        f.units[1].hp = 2;
        f.units[1].movement = 60;
        f.execute_action(1, &Act::Move((first - 1..=first + 4).map(|x| (x, 8)).collect()));
        assert!(f.units[1].unconscious());
        assert_eq!((f.units[1].pos, f.units[1].death_fails, f.units[1].movement), ((first, 8), 0, 0));
    }
}

#[test]
fn spikes_count_the_whole_body_spare_flyers_and_dont_stack() {
    let mut f = spikes(&["rowan_l5", "ogre-1"], &[(1, 1), (2, 8)], 5);
    let first = (0..30).find(|&x| f.r37_is_spike_growth_square((x, 8))).unwrap();
    let hp = f.units[1].hp;
    f.r37_on_movement_step(1, (first - 2, 8), (first - 1, 8));
    assert!(f.units[1].hp < hp, "half of the ogre stands in the spikes");

    let mut f = spikes(&["rowan_l5", "specter-1"], &[(1, 1), (2, 8)], 5);
    assert!(f.units[1].t.fly);
    let hp = f.units[1].hp;
    f.r37_on_movement_step(1, (9, 8), (10, 8));
    assert_eq!(f.units[1].hp, hp);

    let mut most = 0;
    for seed in 0..60 {
        let mut f = spikes(&["rowan_l5", "rowan_l4", "ogre-1"], &[(1, 1), (2, 1), (20, 15)], seed);
        f.do_spell(1, &cast(SpellId::SpikeGrowth, 2, vec![], Some((10, 8))));
        let hp = f.units[2].hp;
        f.r37_on_movement_step(2, (9, 8), (10, 8));
        most = most.max(hp - f.units[2].hp);
    }
    assert!(most <= 8, "the same spell doesn't combine with itself (p. 106): {most}");
}

#[test]
fn spikes_hurt_a_pushed_creature_and_a_walking_grappler() {
    let mut f = spikes(&["rowan_l5", "ogre-1"], &[(1, 1), (20, 15)], 5);
    f.move_to(1, (8, 8));
    let hp = f.units[1].hp;
    f.push_to(1, (10, 8));
    assert!(f.units[1].hp <= hp - 4, "two squares, 2d4 each");

    let mut f = spikes(&["rowan_l5", "ogre-1", "cassian_l5"], &[(1, 1), (20, 15), (21, 17)], 5);
    f.move_to(1, (8, 8));
    f.move_to(2, (7, 8));
    f.units[1].grappling.push(2);
    f.turn_idx = 1;
    f.units[1].movement = 60;
    let before = (f.units[1].hp, f.units[2].hp);
    f.commit_move_segment(1, vec![(8, 8), (9, 8), (10, 8), (11, 8)]);
    assert!(f.units[1].hp < before.0 && f.units[2].hp < before.1, "{before:?}");
}

// ---------------------------------------------------------------- Silence and Invisibility on every path

#[test]
fn silence_blocks_every_verbal_spell() {
    for spell in [SpellId::MagicMissile, SpellId::BurningHands, SpellId::Thunderwave] {
        assert!(spell.has_verbal(), "{spell:?}");
    }
    for seed in 0..80 {
        let mut f = fight(&["ogre-1", "wizard_l5", "rowan_l5"], &[(8, 8), (10, 8), (25, 15)], seed);
        f.do_spell(2, &cast(SpellId::Silence, 2, vec![], Some((10, 8))));
        let slots = f.units[1].slots;
        f.do_attack(0, 0, 1, false);
        assert_eq!(f.units[1].slots, slots, "Shield is Verbal");
        let mut f = fight(&["sera_l5", "ogre-1", "rowan_l5"], &[(8, 8), (9, 8), (25, 15)], seed);
        f.do_spell(2, &cast(SpellId::Silence, 2, vec![], Some((9, 8))));
        let before = (f.units[0].slots, f.units[0].free_casts.len());
        f.do_attack(0, 0, 1, false);
        assert_eq!((f.units[0].slots, f.units[0].free_casts.len()), before, "the smites are Verbal");
    }
}

#[test]
fn every_casting_ends_invisibility() {
    let invisible = |unit: &str| {
        let mut f = fight(&[unit, "ogre-1", "wizard_l5"], &[(1, 1), (4, 1), (1, 2)], 5);
        f.do_spell(2, &cast(SpellId::Invisibility, 2, vec![0], None));
        assert!(f.units[0].invisible());
        f
    };
    for (unit, spell, level, targets, point) in [
        ("cassian_l5", SpellId::Hex, 3, vec![1], None),
        ("cassian_l5", SpellId::FalseLife, 1, vec![0], None),
        ("rowan_l5", SpellId::HuntersMark, 1, vec![1], None),
        ("rowan_l5", SpellId::SpikeGrowth, 2, vec![], Some((10, 10))),
        ("rowan_l5", SpellId::Silence, 2, vec![], Some((10, 10))),
        ("rowan_l5", SpellId::Longstrider, 1, vec![0], None),
    ] {
        let mut f = invisible(unit);
        f.do_spell(0, &cast(spell, level, targets, point));
        assert!(!f.units[0].invisible(), "{spell:?}");
    }
    let mut f = invisible("cassian_l5");
    f.units[1].t = {
        let mut t = (*f.units[1].t).clone();
        t.truesight = 60;
        TemplateRef::from_arc(Arc::new(t))
    };
    f.take_damage(0, 5, Dmg::Bludgeoning, false, None, Some(1));
    assert_eq!(f.units[0].reaction, 0);
    assert!(!f.units[0].invisible(), "Hellish Rebuke");
    let mut f = invisible("sorcerer_l5");
    let shield = f.check_shield_reaction(1, 0, f.units[0].t.ac + 1, f.units[0].t.ac, false, false, false, false);
    assert!(matches!(shield, crate::reactions::ShieldOutcome::Cast { .. }));
    assert!(!f.units[0].invisible(), "Shield");
}

// ---------------------------------------------------------------- Hex (p. 140), Horde Breaker (p. 61), Hunter's Mark (p. 141)

#[test]
fn hex_gives_disadvantage_on_the_chosen_ability_checks() {
    let rolls = |ability: Ability| {
        let mut f = fight(&["cassian_l5", "ogre-1", "druid_l5"], &[(5, 5), (8, 5), (1, 1)], 3);
        let mut c = cast(SpellId::Hex, 3, vec![1], None);
        c.hex_ability = Some(ability);
        f.do_spell(0, &c);
        f.web_events = Some(Vec::new());
        f.units[1].grappled_by.push((0, Some(99)));
        f.units[0].grappling.push(1);
        f.execute_action(1, &Act::EscapeGrapple { target: 0 });
        let passive = f.passive_perception_against(1, 0) - f.units[1].t.passive_perception;
        let text = f.web_events.take().unwrap().into_iter().find_map(|e| match e {
            WebEv::EscapeGrapple { roll_fmt, .. } => Some(roll_fmt),
            _ => None,
        }).unwrap();
        (text.contains(" | "), passive)
    };
    assert_eq!(rolls(Ability::Str), (true, 0));
    assert_eq!(rolls(Ability::Cha), (false, 0));
    assert_eq!(rolls(Ability::Wis), (false, -5));
}

#[test]
fn horde_breaker_checks_the_targets_again() {
    let mut f = fight(&["rowan_l5", "ogre-1", "skeleton-1", "skeleton-2"], &[(5, 5), (12, 5), (14, 5), (12, 7)], 3);
    horde_breaker(&mut f, 0);
    let bow = attack(&f, 0, "longbow");
    f.do_attack(0, bow, 1, false);
    let targets = |f: &Fight| {
        let mut acts = Vec::new();
        f.r37_push_horde_breaker_candidates(0, &mut acts);
        acts.into_iter().map(|a| match a { Act::HordeBreakerAttack { target, .. } => target, a => panic!("{a:?}") }).collect::<Vec<_>>()
    };
    assert_eq!(targets(&f), [2, 3]);
    f.move_to(2, (25, 15));
    assert_eq!(targets(&f), [3], "no longer within 5 ft of the first target");
    let fist = attack(&f, 0, "unarmed_attack");
    f.r37_record_horde_breaker_attack(0, 3, fist, false, false);
    assert!(targets(&f).is_empty(), "already attacked this turn");
}

#[test]
fn hunters_mark_helps_to_find_the_quarry() {
    let mut f = fight(&["rowan_l5", "ogre-1", "skeleton-1"], &[(5, 5), (12, 5), (12, 8)], 3);
    f.do_spell(0, &cast(SpellId::HuntersMark, 1, vec![1], None));
    let base = f.units[0].t.passive_perception;
    assert_eq!((f.passive_perception_against(0, 1), f.passive_perception_against(0, 2)), (base + 5, base));
    f.units[1].hidden_stealth = Some(base + 5);
    f.units[2].hidden_stealth = Some(base + 5);
    assert!(f.can_see(0, 1) && !f.can_see(0, 2));
}

#[test]
fn readying_a_spell_is_casting_it() {
    use crate::reactions::{ReadyPrepared, ReadyTriggerKind};
    let blast = ReadyPrepared::Spell { spell: SpellId::EldritchBlast, level: 0, target: None };
    let trigger = ReadyTriggerKind::AllyAttacks;
    let mut f = fight(&["cassian_l5", "ogre-1", "wizard_l5", "rowan_l5"], &[(5, 5), (8, 5), (5, 6), (25, 15)], 3);
    let mut acts = Vec::new();
    f.push_rule33_human_candidates(0, &mut acts);
    assert!(acts.iter().any(|a| matches!(a, Act::Ready { prepared: ReadyPrepared::Spell { spell: SpellId::EldritchBlast, .. }, .. })));
    f.do_spell(2, &cast(SpellId::Invisibility, 2, vec![0], None));
    f.do_ready(0, trigger, blast.clone());
    assert!(f.units[0].ready_state.is_some() && !f.units[0].invisible());

    let mut f = fight(&["cassian_l5", "ogre-1", "rowan_l5"], &[(5, 5), (8, 5), (25, 15)], 3);
    f.do_spell(2, &cast(SpellId::Silence, 2, vec![], Some((5, 5))));
    f.do_ready(0, trigger, blast);
    assert!(f.units[0].ready_state.is_none());

    let mut f = fight(&["wizard_l5", "ogre-1"], &[(5, 5), (8, 5)], 3);
    f.units[0].last_slot_turn = Some((f.round, f.turn_idx));
    f.do_ready(0, trigger, ReadyPrepared::Spell { spell: SpellId::MagicMissile, level: 1, target: None });
    assert!(f.units[0].ready_state.is_none(), "one spell slot per turn (p. 105)");
}

#[test]
fn only_a_creature_entirely_inside_silence_is_deaf_and_immune_to_thunder() {
    let mut f = fight(&["rowan_l5", "ogre-1"], &[(1, 1), (14, 10)], 3);
    f.do_spell(0, &cast(SpellId::Silence, 2, vec![], Some((10, 10))));
    assert!(f.r37_in_silence(1) && !f.r37_pos_in_silence((15, 10)), "the Ogre stands on the edge");
    assert!(!f.damage_immune(1, Dmg::Thunder) && f.can_hear(1));
    f.units[1].pos = (10, 10);
    assert!(f.damage_immune(1, Dmg::Thunder) && !f.can_hear(1));
}

#[test]
fn an_ally_in_reach_can_break_ensnaring_strike_but_not_entangle() {
    let mut f = fight(&["ogre-1", "skeleton-1", "rowan_l5"], &[(5, 5), (7, 5), (12, 5)], 3);
    let obj = f.new_obj(SpellId::EnsnaringStrike, ObjKind::EnsnaringStrike { target: 1, dc: 1, dice: 1 }, 2, vec![1], true);
    f.units[2].concentration = Some(obj);
    f.register_effect(1, EffKey::EscapableRestraint, obj, Some(60));
    let mut acts = Vec::new();
    f.r37_free_ally_candidates(0, &mut acts);
    assert!(matches!(acts[..], [Act::BreakFree { target: 1 }]));
    f.r37_free_ally_candidates(2, &mut acts);
    assert_eq!(acts.len(), 1, "an enemy out of reach has no such action");
    f.execute_action(0, &acts[0]);
    assert!(f.active_effects(1, EffKey::EscapableRestraint).is_empty());
    assert_eq!((f.units[0].action, f.units[2].concentration), (0, None));

    let zone = f.new_obj(SpellId::Entangle, ObjKind::EntangleRestraint { target: 1, dc: 1, zone: 0 }, 2, vec![1], true);
    f.register_effect(1, EffKey::EscapableRestraint, zone, Some(60));
    f.units[0].action = 1;
    assert!(!f.r37_can_free(0, 1));
}

#[test]
fn pass_without_trace_covers_the_allies_chosen_at_the_cast() {
    let mut f = fight(&["rowan_l5", "guy", "ilyra", "ogre-1"], &[(5, 5), (8, 5), (20, 5), (6, 8)], 3);
    f.do_spell(0, &cast(SpellId::PassWithoutTrace, 2, vec![0], None));
    let bonus = |f: &Fight| (0..4).map(|u| f.r37_stealth_bonus(u)).collect::<Vec<_>>();
    assert_eq!(bonus(&f), [10, 10, 0, 0]);
    f.units[1].pos = (20, 6);
    f.units[2].pos = (6, 5);
    assert_eq!(bonus(&f), [10, 0, 0, 0], "only inside the aura, and nobody joins later");
    f.units[1].pos = (8, 5);
    f.do_spell(0, &cast(SpellId::HuntersMark, 1, vec![3], None));
    assert_eq!(bonus(&f), [0; 4], "Concentration ended");
}

#[test]
fn pass_without_trace_adds_ten_to_the_stealth_roll() {
    let total = |aura: bool| {
        let mut f = fight(&["rowan_l5", "ogre-1"], &[(5, 5), (15, 5)], 3);
        if aura {
            f.do_spell(0, &cast(SpellId::PassWithoutTrace, 2, vec![0], None));
            f.units[0].action = 1;
        }
        f.web_events = Some(Vec::new());
        f.do_hide_action(0);
        f.web_events.unwrap().iter().find_map(|e| match e { WebEv::HideResult { total, .. } => Some(*total), _ => None }).unwrap()
    };
    assert_eq!(total(true), total(false) + 10);
}

#[test]
fn a_ranger_can_cast_magic_weapon() {
    let mut f = fight(&["rowan_l5", "ogre-1"], &[(5, 5), (15, 5)], 3);
    let mut t = (*f.units[0].t).clone();
    t.caster.as_mut().unwrap().spells.push(SpellId::MagicWeapon);
    f.units[0].t = TemplateRef::from_arc(Arc::new(t));
    let mut acts = Vec::new();
    f.human_spell_candidates(0, &mut acts);
    assert!(acts.iter().any(|a| matches!(a, Act::MagicWeapon { holder: 0, .. })));
}

#[test]
fn hunters_lore_tells_the_player_about_the_quarry() {
    let mut f = fight(&["rowan_l5", "skeleton-1"], &[(5, 5), (9, 5)], 3);
    f.web_events = Some(Vec::new());
    f.do_spell(0, &cast(SpellId::HuntersMark, 1, vec![1], None));
    let told = f.web_events.unwrap().iter().any(|e| matches!(e, WebEv::StatusEffectApplied { tgt: 1, message, .. }
        if message.contains("Immunity to poison, Exhaustion, Poisoned; Vulnerability to bludgeoning")));
    assert!(told);
}

fn fight_on(rows: &[&str], units: &[&str], pos: &[(i32, i32)], seed: u64) -> Fight {
    let grid = Arc::new(Grid::from_rows(rows).unwrap());
    let ids: Vec<String> = units.iter().map(|s| s.to_string()).collect();
    let places: Vec<Placement> = ids.iter().zip(pos).map(|(id, &(x, y))| Placement { id: id.clone(), x, y }).collect();
    let mut f = Fight::on_map(ContentPool::global(), grid, &ids, &places, 30, Trace::free(seed)).unwrap();
    f.order = (0..units.len()).collect();
    f.started = true;
    f.round = 1;
    f.turn_idx = 0;
    f.set_rule_version(CURRENT_RULE_VERSION);
    for u in &mut f.units {
        u.action = 1;
        u.bonus = 1;
        u.reaction = 1;
        u.movement = u.t.speed;
    }
    f
}

#[test]
fn chasm_allows_sight_cover_light_ranged_and_areas_but_blocks_walking_and_pushes() {
    let rows = [
        "HHHHHHHHHHHH",
        "H...CCDDDDDH",
        "H...CCDDDDDH",
        "H..........H",
        "H..........H",
        "HHHHHHHHHHHH",
    ];
    let f = fight_on(&rows, &["guy", "curogana", "skeleton-1", "goblin_warrior-1"], &[(2, 1), (3, 1), (6, 1), (7, 1)], 11);
    // Line of sight, line of effect, and zero cover across 'C'.
    assert!(f.clear_sight((3, 1), (6, 1)));
    assert!(f.clear_effect((3, 1), (6, 1)));
    assert_eq!(f.grid.corner_wall_grade((3, 1), (6, 1)), 0);
    // Spell areas spread across 'C' (Shatter / Fireball / Burning Hands / Thunderwave / Lightning Bolt).
    assert!(f.squares_in_radius((5, 1), 10, true).contains(&(6, 1)));
    assert!(f.squares_in_cone((3, 1), (5, 1), 3, true).contains(&(6, 1)));
    assert!(f.cube_squares((3, 1), (4, 1), 3).contains(&(6, 1)));
    assert!(f.squares_in_line((3, 1), (4, 1), 30, 5).contains(&(6, 1)));
    // Walking cannot enter or end on 'C', but CAN cut diagonally past a 'C' corner.
    assert!(!f.passable(0, (4, 1)));
    assert!(!f.placeable(0, (4, 1)));
    assert!(f.step_clears_corner(1, (3, 2), (4, 3)));
    let (moves, _) = f.compute_actual_moves(1, &[(3, 1), (4, 1)], 6);
    assert_eq!(moves, vec![(3, 1)], "walker stops before chasm");
    let (diag, _) = f.compute_actual_moves(1, &[(3, 2), (4, 3)], 6);
    assert_eq!(diag, vec![(3, 2), (4, 3)], "walker can move diagonally past a chasm corner");
    // Forced push stops at the chasm edge (never enters 'C').
    assert_eq!(f.push_square_dist(1, (2, 1), &[], 10), (3, 1), "push east stops at chasm (4,1)");
    // Light shines across 'C' into dark squares on the far side.
    let mut f_light = fight_on(&rows, &["sera", "skeleton-1"], &[(3, 1), (2, 1)], 11);
    assert_eq!(f_light.effective_light_level((6, 1)), 0, "dark before light source");
    let atk = f_light.units[0].t.attacks.iter().position(|a| a.melee_type && a.item.is_some()).unwrap();
    let gear = f_light.units[0].t.attacks[atk].item.unwrap();
    let boost = crate::rule34::SacredAttack { weapon: crate::rule34::WeaponHandle { gear, copy: 0 }, activate: true, radiant: true };
    assert!(f_light.r34_activate_or_validate_sacred_weapon(0, atk, 1, boost));
    assert_eq!(f_light.effective_light_level((6, 1)), 2, "Sacred Weapon bright light crosses chasm");
    assert_eq!(f_light.effective_light_level((8, 1)), 1, "Sacred Weapon dim light crosses chasm");
}

#[test]
fn chasm_blocks_spawning_teleporting_summoning_and_lets_flyers_cross_to_floor() {
    let rows = [
        "HHHHHHHHHHHH",
        "H...CC.....H",
        "H...CC.....H",
        "H..........H",
        "HHHHHHHHHHHH",
    ];
    let grid = Arc::new(Grid::from_rows(&rows).unwrap());
    // Spawning onto 'C' is rejected.
    let bad_spawn = Fight::on_map(
        ContentPool::global(),
        grid.clone(),
        &["guy".into(), "skeleton-1".into()],
        &[Placement { id: "guy".into(), x: 4, y: 1 }, Placement { id: "skeleton-1".into(), x: 8, y: 1 }],
        30,
        Trace::free(1),
    );
    assert!(bad_spawn.is_err(), "spawning on a chasm must fail");

    // Teleporting (Misty Step, Blink Dog Teleport) and summoning (Find Steed) never land on 'C'.
    let mut f = fight_on(&rows, &["cassian", "sera_l5", "blink_dog-1"], &[(3, 1), (2, 1), (3, 2)], 7);
    let mut misty = Vec::new();
    f.human_spell_candidates(0, &mut misty);
    assert!(!misty.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == SpellId::MistyStep && c.point.is_some_and(|p| f.grid.is_chasm(p.0, p.1)))));
    assert!(misty.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == SpellId::MistyStep && c.point == Some((6, 1)))), "Misty Step can cross chasm to floor");
    let blink_dests = f.npc_teleport_destinations(2, 0);
    assert!(!blink_dests.iter().any(|&p| f.grid.is_chasm(p.0, p.1)));
    assert!(blink_dests.contains(&(6, 1)), "Blink Dog can teleport across chasm to floor");
    let mut steed_acts = Vec::new();
    f.find_steed_candidates(1, 2, false, true, &mut steed_acts);
    assert!(!steed_acts.is_empty());
    assert!(!steed_acts.iter().any(|a| matches!(a, Act::FindSteed { pos, .. }
        if [(0, 0), (1, 0), (0, 1), (1, 1)].iter().any(|&(dx, dy)| f.grid.is_chasm(pos.0 + dx, pos.1 + dy)))));

    // Flying creature (Harpy) and incorporeal flyer (Specter) may cross 'C' to floor, never end on 'C'.
    let f_fly = fight_on(&rows, &["guy", "harpy-1", "specter-1"], &[(1, 3), (3, 1), (3, 2)], 5);
    assert!(f_fly.units[1].t.fly && f_fly.units[2].t.fly && f_fly.incorporeal(2));
    assert!(f_fly.passable(1, (4, 1)) && !f_fly.placeable(1, (4, 1)));
    assert!(f_fly.passable(2, (4, 2)) && !f_fly.placeable(2, (4, 2)));
    // Flyer ending on floor across chasm succeeds; ending on chasm trims back to floor.
    let (cross, _) = f_fly.compute_actual_moves(1, &[(3, 1), (4, 1), (5, 1), (6, 1)], 8);
    assert_eq!(cross, vec![(3, 1), (4, 1), (5, 1), (6, 1)]);
    let (short, _) = f_fly.compute_actual_moves(1, &[(3, 1), (4, 1), (5, 1)], 8);
    assert_eq!(short, vec![(3, 1)], "flyer cannot end move over chasm");
    let paths = crate::batch::movement_paths(&f_fly, 1, 0, false, None);
    assert!(paths.iter().any(|p| p.last() == Some(&(6, 1)) && p.iter().any(|&c| f_fly.grid.is_chasm(c.0, c.1))));
    assert!(!paths.iter().any(|p| p.last().is_some_and(|&c| f_fly.grid.is_chasm(c.0, c.1))));
}

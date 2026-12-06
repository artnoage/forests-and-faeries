//! Rule 33 comprehensive integration tests:
//! - Draft 4 A1-A8 (Reactions, 5 Standard SRD 5.2.1 Actions, Second Wind max, Rule 34 Paladin continuation)
//! - 5-word Command (Approach/Drop/Flee/Grovel/Halt)
//! - Stage 3 Items 1, 3, 4, 5, 6
//! - RL encoder `ember-gen-v6` & strict `<= Rule 32` / Rule 17 isolation

use std::sync::Arc;

use ember_rs::content::{ContentPool, PoolRef};
use ember_rs::encode::{Version, FEATURE_VERSION_V6};
use ember_rs::engine::{Act, Fight, St, CURRENT_RULE_VERSION};
use ember_rs::map::Grid;
use ember_rs::tape::Placement;
use ember_rs::present::CURRENT_WEB_REPLAY_VERSION;
use ember_rs::reactions::{
    CommandWord, DecisionClass, ReactionPref, ReadyPrepared, ReadyTriggerKind,
};
use ember_rs::trace::Trace;

fn open_fight(units: &[(&str, (i32, i32))], seed: u64) -> Fight {
    let rows = vec![
        "HHHHHHHHHH".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "H........H".to_string(),
        "HHHHHHHHHH".to_string(),
    ];
    let grid = Arc::new(Grid::from_rows(&rows).unwrap());
    let pool = PoolRef::from_static(ContentPool::global());
    let ids: Vec<String> = units.iter().map(|(id, _)| (*id).to_string()).collect();
    let placements: Vec<Placement> = units
        .iter()
        .map(|(id, (x, y))| Placement { id: (*id).to_string(), x: *x, y: *y })
        .collect();
    let mut f = Fight::on_map_pool(pool, grid, &ids, &placements, 40, Trace::free(seed)).unwrap();
    f.set_rule_version(CURRENT_RULE_VERSION);
    f.web_events = Some(Vec::new());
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
fn rule33_version_constants_and_v6_encoder() {
    assert_eq!(CURRENT_RULE_VERSION, 37);
    assert_eq!(CURRENT_WEB_REPLAY_VERSION, 40);
    assert_eq!(Version::V6.name(), FEATURE_VERSION_V6);
    assert_eq!(Version::parse("ember-gen-v6").unwrap(), Version::V6);
    assert_eq!(Version::V6.creature(), Version::V5.creature());
    assert_eq!(Version::V6.cand(), Version::V5.cand());
}

#[test]
fn rule33_grapple_and_shove_zero_cost_defender_choice_works_with_zero_reaction() {
    let mut f = open_fight(&[("skeleton-1", (2, 2)), ("guy", (3, 2))], 42);
    f.web_human_reactions = true;
    f.units[1].reaction_pref = ReactionPref::Never;
    f.units[1].reaction = 0; // Reaction already spent AND pref is Never!
    f.units[0].action = 1;

    // Goblin attempts Shove (Knock Prone) on Guy: zero-cost defender choice MUST STILL open!
    f.do_shove(0, 1, false, false);
    let pd = f.pending_decision.as_ref().expect("Zero-cost defender choice must open even with reaction=0 and Never pref");
    assert_eq!(pd.class, DecisionClass::ZeroCostDefender);
    assert_eq!(pd.actor, 1);
    assert!(!pd.can_decline);
    assert_eq!(pd.options.len(), 3); // STR save, DEX save, Voluntarily Fail
    let wid = pd.window_id;

    // Defender voluntarily fails without rolling -> becomes Prone, reaction still 0
    f.answer_pending_decision(wid, "fail").unwrap();
    assert!(f.pending_decision.is_none());
    assert!(f.units[1].prone());
    assert_eq!(f.units[1].reaction, 0);
}

#[test]
fn rule33_grapple_2024_free_hand_extra_attack_and_auto_fail_conditions() {
    let mut f = open_fight(&[("fighter_l5", (2, 2)), ("skeleton-1", (3, 2))], 17);
    f.units[0].action = 1;
    // Unarmed / single-handed fighter has a free hand -> can grapple & shove
    // Make sure fighter has at most 1 hand occupied
    f.units[0].gear_off = !0u32; // empty hands
    assert!(f.has_free_hand(0));
    assert!(f.can_grapple_target(0, 1, false));

    // Incapacitated alone must NOT auto-fail STR/DEX save under 5e-2024
    f.units[1].add_status(St::Incapacitated);
    assert!(!f.auto_fails_unarmed_save_2024(1));
    // Paralyzed / Unconscious DO auto-fail
    f.units[1].add_status(St::Paralyzed);
    assert!(f.auto_fails_unarmed_save_2024(1));

    // Level 5 Extra Attack substitution: Shove spends Action and opens 1 Extra Attack slot!
    f.do_shove(0, 1, false, false);
    assert_eq!(f.units[0].action, 0);
    assert_eq!(f.units[0].extra_attacks_remaining, 1);
    assert!(f.units[1].prone());
    assert!(f.can_grapple_target(0, 1, false));
    // Second slot: Grapple succeeds on Paralyzed goblin
    f.do_grapple(0, 1, false);
    assert_eq!(f.units[0].extra_attacks_remaining, 0);
    assert!(f.units[1].is_grappled());
}

#[test]
fn rule33_shove_push_5ft_moves_target_away() {
    let mut f = open_fight(&[("guy", (2, 2)), ("skeleton-1", (3, 2))], 11);
    f.units[1].add_status(St::Paralyzed); // deterministic auto-fail
    f.do_shove(0, 1, true, false);
    assert_eq!(f.units[1].pos, (4, 2));
}

#[test]
fn rule33_help_attack_preserves_on_helper_attack_and_help_check_expires_on_helper_turn() {
    let mut f = open_fight(&[("guy", (2, 2)), ("elion", (4, 2)), ("skeleton-1", (3, 2))], 19);
    // Guy helps distract Goblin
    f.do_help(0, 2, None);
    assert!(f.has_help_distract(1, 2)); // Ally Elion gets Advantage!
    assert!(!f.has_help_distract(0, 2)); // Helper Guy does NOT!

    // Helper Guy attacking does NOT consume distract mark
    assert!(!f.consume_help_distract(0, 2));
    assert!(f.has_help_distract(1, 2));

    // Ally Elion's first attack consumes it once
    assert!(f.consume_help_distract(1, 2));
    assert!(!f.has_help_distract(1, 2));

    // Ally Help (Ability Check): Guy helps Elion on Stealth
    f.units[0].action = 1;
    f.units[1].pos = (2, 3);
    f.do_help(0, 1, Some("stealth"));
    // Recipient Elion's turn starts -> Help MUST survive!
    f.expire_help_by(1);
    assert!(!f.units[1].help_check.is_empty());
    // Helper Guy's next turn starts -> Help expires!
    f.expire_help_by(0);
    assert!(f.units[1].help_check.is_empty());
}

#[test]
fn rule33_ready_held_spell_expiry_clears_concentration_and_human_prompt_decline_vs_release() {
    let mut f = open_fight(&[("elion", (2, 2)), ("skeleton-1", (6, 2))], 23);
    f.web_human_reactions = true;
    f.units[0].reaction_pref = ReactionPref::Ask;
    f.units[0].action = 1;
    f.units[0].reaction = 1;

    // 1. Ready a spell -> spends slot & sets HeldSpell concentration; clear_ready_action drops it cleanly!
    let slots_before = f.units[0].slots[1];
    f.do_ready(
        0,
        ReadyTriggerKind::MovementWithinRange { range_ft: 10 },
        ReadyPrepared::Spell { spell: ember_rs::content::SpellId::MagicMissile, level: 1, target: None },
    );
    assert_eq!(f.units[0].slots[1], slots_before - 1);
    assert!(f.units[0].concentration.is_some());
    f.clear_ready_action(0);
    assert!(f.units[0].concentration.is_none());

    // 2. Ready Move with human prompt: decline keeps reaction unspent; accept moves & spends reaction
    f.units[0].action = 1;
    f.do_ready(
        0,
        ReadyTriggerKind::MovementWithinRange { range_ft: 10 },
        ReadyPrepared::Move { destination: (2, 4) },
    );
    // Starting already inside 10 ft does NOT trigger!
    f.dispatch_ready_triggers("movement", 1, Some(&[(3, 2), (4, 2)]));
    assert!(f.pending_decision.is_none());

    // Entering from outside 10 ft (6,2 -> 4,2) DOES trigger and prompts human!
    f.units[1].pos = (4, 2);
    f.dispatch_ready_triggers("movement", 1, Some(&[(6, 2), (5, 2), (4, 2)]));
    let wid1 = f.pending_decision.as_ref().expect("Ready prompt should open").window_id;
    f.answer_pending_decision(wid1, "decline").unwrap();
    assert_eq!(f.units[0].reaction, 1);
    assert_eq!(f.units[0].pos, (2, 2));

    // Second trigger accepted -> executes held Move to (2, 4) and spends reaction!
    f.dispatch_ready_triggers("movement", 1, Some(&[(6, 2), (5, 2), (4, 2)]));
    let wid2 = f.pending_decision.as_ref().expect("Ready prompt should open again").window_id;
    f.answer_pending_decision(wid2, "release").unwrap();
    assert_eq!(f.units[0].reaction, 0);
    assert_eq!(f.units[0].pos, (2, 4));
}

#[test]
fn rule33_stage3_nick_different_weapon_cunning_strike_poison_and_shillelagh_active() {
    // Stage 3 Item 3: Nick/TWF requires a DIFFERENT Light weapon unless >= 2 copies held
    let mut f = open_fight(&[("rogue_l5", (2, 2)), ("animated_armor-1", (3, 2))], 31);
    let dagger_idx = f.units[0].t.attacks.iter().position(|a| a.name == "dagger" && !a.thrown).unwrap();
    let ss_idx = f.units[0].t.attacks.iter().position(|a| a.name == "shortsword").unwrap();
    assert!(!f.can_use_nick(0, ss_idx, ss_idx), "Cannot off-hand with the same single Shortsword");
    assert!(f.can_use_nick(0, dagger_idx, ss_idx), "Can Nick with a different Light weapon (Shortsword)");
    assert!(f.can_use_nick(0, ss_idx, dagger_idx), "Can Nick with Dagger after Shortsword");
    assert!(f.can_use_nick(0, dagger_idx, dagger_idx), "Can Nick with spare Dagger while spares > 0");
    f.units[0].spares.fill(0);
    assert!(!f.can_use_nick(0, dagger_idx, dagger_idx), "Cannot Nick with the same single Dagger when 0 spares remain");

    // Stage 3 Item 5a: Cunning Strike Poison is NOT offered against poison-immune Animated Armor
    assert!(!f.can_cunning_strike(0, 1, ember_rs::rogue::CunningStrike::Poison));
    assert!(f.can_cunning_strike(0, 1, ember_rs::rogue::CunningStrike::Trip));

    // Stage 3 Item 5b: Shillelagh not offered when already active
    let mut fd = open_fight(&[("druid_l5", (2, 2)), ("skeleton-1", (3, 2))], 37);
    let mut spells_before = Vec::new();
    fd.human_spell_candidates(0, &mut spells_before);
    assert!(spells_before.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == ember_rs::content::SpellId::Shillelagh)));
    fd.druid_state_mut(0).shillelagh = true;
    let mut spells_after = Vec::new();
    fd.human_spell_candidates(0, &mut spells_after);
    assert!(!spells_after.iter().any(|a| matches!(a, Act::Spell(c) if c.spell == ember_rs::content::SpellId::Shillelagh)));
}

#[test]
fn rule33_five_word_command_and_rule34_paladin_attack_continuation_contract() {
    let mut f = open_fight(&[("curogana", (2, 2)), ("skeleton-1", (4, 2))], 43);
    let mut spells = Vec::new();
    f.human_spell_candidates(0, &mut spells);
    let cmd_words: Vec<CommandWord> = spells
        .iter()
        .filter_map(|a| match a {
            Act::Spell(c) if c.spell == ember_rs::content::SpellId::Command && c.at_level == 1 && c.mm.is_none() => c.cmd,
            _ => None,
        })
        .collect();
    for w in CommandWord::ALL {
        assert!(cmd_words.contains(&w), "Missing Command word {:?}", w);
    }

    // Rule 34 Paladin AttackContinuation contract check
    let cont = f.build_attack_continuation(0, 1, 0, 18, false, 9, true);
    assert_eq!(cont.original_turn_idx, f.turn_idx);
    assert_eq!(cont.attacker, 0);
    assert_eq!(cont.final_target, 1);
    assert_eq!(cont.rolled_weapon_damage, 9);
    assert!(cont.defender_reactions_done);
}


#[test]
fn rule33_archived_fixtures_intact_and_fail_closed() {
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/r33");
    let mut tapes: Vec<_> = std::fs::read_dir(&dir)
        .expect("fixtures/r33 exists")
        .filter_map(Result::ok)
        .map(|e| e.path())
        .filter(|p| p.extension().and_then(|s| s.to_str()) == Some("jsonl"))
        .collect();
    tapes.sort();
    assert_eq!(tapes.len(), 8, "expected 8 archived Rule 33 Oracle tapes in fixtures/r33");
    for path in tapes {
        let tape = ember_rs::tape::Tape::load(&path).expect("valid tape");
        assert_eq!(tape.header.version, 33);
        match ember_rs::replay::replay_tape(&tape) {
            ember_rs::replay::Outcome::Setup(msg) => assert!(msg.contains("08fd73e"), "expected archived reader hint, got {msg}"),
            _ => panic!("archived Rule 33 tape {} must fail closed", path.display()),
        }
    }
}

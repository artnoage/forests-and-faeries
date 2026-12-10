//! Web game tests for the Paladin, the Otherworldly Steed and the Monk.

use serde_json::json;

use super::*;
use crate::engine::St;

/// A started web fight on open floor with `hero` (first in the order) to move.
pub(super) fn web(hero: &str, at: Pos, monsters: &[(&str, &str, Pos)], seed: u64) -> (WebArena, usize) {
    let mut placements = vec![Placement { id: hero.into(), x: at.0, y: at.1 }];
    placements.extend(monsters.iter().map(|m| Placement { id: m.0.into(), x: m.2 .0, y: m.2 .1 }));
    let level = LevelInput {
        encounter_id: "f1".into(), preset_id: "test".into(), theme: "ossuary".into(),
        map_name: "room".into(), rows: vec!["............".to_owned(); 10], scene: json!({}), level_view: json!({}),
        heroes: vec![hero.into()],
        monsters: monsters.iter().map(|m| (m.0.into(), m.1.into(), m.1.into())).collect(),
        suggested_placements: placements, custom_heroes: Vec::new(),
    };
    let mut game = WebArena::new(level, seed, 0, "csrf".into(), "enc".into()).unwrap();
    game.start().unwrap();
    let f = game.fight.as_mut().unwrap();
    let actor = f.units.iter().position(|u| u.id == hero).unwrap();
    f.turn_idx = f.order.iter().position(|&u| u == actor).unwrap();
    f.reset_turn(actor);
    game.cache_revision = None;
    game.build_candidates();
    (game, actor)
}

/// Ids of the actions on offer whose description contains `what`.
fn offered(game: &WebArena, actor: usize, what: &str) -> Vec<String> {
    let f = game.fight.as_ref().unwrap();
    let mut found: Vec<_> = game.candidates.iter()
        .filter(|(_, c)| f.describe(actor, &c.act).contains(what)).map(|(id, _)| id.clone()).collect();
    found.sort();
    found
}

#[test]
fn sacred_weapon_is_offered_to_the_player() {
    let (game, sera) = web("sera", (4, 4), &[("zombie-1", "zombie", (5, 4))], 3);
    let f = game.fight.as_ref().unwrap();
    // two melee weapons in hand (longsword and the equipped javelin, SRD 5.2.1 pp. 53, 91), each with
    // normal and Radiant damage; the thrown javelin row cannot be imbued
    for weapon in ["longsword", "javelin"] {
        let acts: Vec<_> = game.candidates.values()
            .filter(|c| matches!(c.act, Act::SacredWeaponAttack { atk, .. } if f.units[sera].t.attacks[atk].name == weapon && !f.units[sera].t.attacks[atk].thrown))
            .collect();
        assert_eq!(acts.len(), 2, "{weapon}: normal and Radiant damage: {:?}", game.candidates.values().map(|c| f.describe(sera, &c.act)).collect::<Vec<_>>());
    }
    let all = game.candidates.values().filter(|c| matches!(c.act, Act::SacredWeaponAttack { .. })).count();
    assert_eq!(all, 4, "only the two melee rows are imbued");
}

fn pending(game: &WebArena) -> Option<(String, Vec<String>)> {
    let pd = game.fight.as_ref().unwrap().pending_decision.as_ref()?;
    Some((pd.window_key.clone(), pd.options.iter().map(|o| o.id.clone()).collect()))
}

fn answer(game: &mut WebArena, choice: &str) {
    let id = game.fight.as_ref().unwrap().pending_decision.as_ref().unwrap().window_id;
    game.react(id, choice).unwrap();
}

fn log_has(game: &WebArena, text: &str) -> bool {
    game.log.iter().any(|l| l.to_string().contains(text))
}

/// Kahiko (level 5) next to two ogres, Flurry of Blows on the first one.
/// `choose` answers every window; returns the windows in order.
fn flurry(seed: u64, choose: impl Fn(&str, &[String]) -> String) -> (WebArena, usize, Vec<String>) {
    let (mut game, monk) = web("kahiko_l5", (4, 4), &[("ogre-1", "ogre", (5, 4)), ("ogre-2", "ogre", (3, 5))], seed);
    let id = offered(&game, monk, "flurry_of_blows:>ogre-1").remove(0);
    game.perform(&id).unwrap();
    let mut seen = Vec::new();
    while let Some((key, options)) = pending(&game) {
        let choice = choose(&key, &options);
        seen.push(key);
        answer(&mut game, &choice);
    }
    (game, monk, seen)
}

#[test]
fn the_player_makes_the_monks_choices() {
    let mut windows = std::collections::BTreeSet::new();
    for seed in 0..30 {
        // Addle, no Stunning Strike, and the other ogre for the second strike.
        let (game, monk, seen) = flurry(seed, |key, options| match key {
            "open_hand" => { assert_eq!(options, ["topple", "push", "addle", "decline"]); "addle".into() }
            "stunning_strike" => "decline".into(),
            "flurry_second_target" => { assert_eq!(options, ["target:ogre-1", "target:ogre-2"]); "target:ogre-2".into() }
            other => panic!("unexpected window {other}"),
        });
        let f = game.fight.as_ref().unwrap();
        let hits = seen.iter().filter(|k| *k == "open_hand").count();
        assert_eq!(seen.iter().filter(|k| *k == "flurry_second_target").count(), 1);
        assert_eq!(seen.iter().filter(|k| *k == "stunning_strike").count(), hits);
        let addled = f.units.iter().filter(|u| u.druid_state.as_ref().is_some_and(|d| d.cant_opportunity_attack)).count();
        assert_eq!(addled, hits);
        assert_eq!(f.r35_focus_remaining(monk), 4, "only the Flurry costs Focus");
        assert!(f.units.iter().all(|u| !u.prone() && !u.has(St::Stunned)));
        assert!(log_has(&game, "uses Flurry of Blows (4 of 5 Focus Points left)"));
        assert_eq!(log_has(&game, "is Addled by"), hits > 0);
        windows.extend(seen);
    }
    assert_eq!(windows.len(), 3);
}

#[test]
fn open_hand_push_and_stunning_strike_are_logged() {
    let (mut pushed, mut stunned) = (false, false);
    for seed in 0..30 {
        let (game, _, _) = flurry(seed, |key, _| match key {
            "open_hand" => "push".into(),
            "stunning_strike" => "stunning_strike".into(),
            _ => "target:ogre-1".into(),
        });
        pushed |= log_has(&game, "is pushed 15 ft by");
        stunned |= log_has(&game, "is Stunned by");
    }
    assert!(pushed && stunned);
}

#[test]
fn computer_monk_still_topples_and_stuns_without_asking() {
    for seed in 0..10 {
        let (mut game, monk) = web("kahiko_l5", (4, 4), &[("ogre-1", "ogre", (5, 4)), ("ogre-2", "ogre", (3, 5))], seed);
        let f = game.fight.as_mut().unwrap();
        f.web_human_reactions = false;
        let ogre = f.units.iter().position(|u| u.id == "ogre-1").unwrap();
        f.execute_action(monk, &Act::FlurryOfBlows { target: ogre });
        assert!(f.pending_decision.is_none());
    }
}

/// An ogre (or a distant goblin archer) hits Kahiko; the windows that opened.
fn hit_the_monk(seed: u64, pref: &str, choose: impl Fn(&str) -> &'static str) -> (WebArena, usize, Vec<String>) {
    let (mut game, monk) = web("kahiko_l5", (4, 4), &[("goblin_warrior-1", "goblin_warrior", (5, 4)), ("goblin_boss-1", "goblin_boss", (4, 5))], seed);
    game.monster_control = "manual".into();
    game.set_reaction_pref("kahiko_l5", pref).unwrap();
    let f = game.fight.as_mut().unwrap();
    let goblin = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
    f.turn_idx = f.order.iter().position(|&u| u == goblin).unwrap();
    f.units[monk].reaction = 1;
    f.units[goblin].hp = 60; // survives the redirected attack
    f.reset_turn(goblin);
    game.cache_revision = None;
    game.build_candidates();
    let id = offered(&game, goblin, "attack:scimitar:>kahiko_l5").remove(0);
    game.perform(&id).unwrap();
    let mut seen = Vec::new();
    while let Some((key, options)) = pending(&game) {
        if key == "deflect_redirect" {
            assert_eq!(options, ["target:goblin_warrior-1", "target:goblin_boss-1", "decline"], "the attacker comes first");
        }
        answer(&mut game, choose(&key));
        seen.push(key);
    }
    (game, monk, seen)
}

#[test]
fn deflect_attacks_asks_and_respects_the_reaction_setting() {
    let (mut asked, mut redirected) = (0, 0);
    for seed in 0..40 {
        let (game, monk, seen) = hit_the_monk(seed, "ask", |key| if key == "deflect_attacks" { "deflect_attacks" } else { "target:goblin_warrior-1" });
        let f = game.fight.as_ref().unwrap();
        if seen.contains(&"deflect_attacks".to_string()) {
            asked += 1;
            assert_eq!(f.units[monk].reaction, 0);
            assert!(log_has(&game, "uses Deflect Attacks: d10("));
        }
        if seen.contains(&"deflect_redirect".to_string()) {
            redirected += 1;
            assert_eq!(f.r35_focus_remaining(monk), 4);
            assert!(log_has(&game, "redirected attack"));
            assert!(f.units.iter().filter(|u| u.id == "goblin_boss-1").all(|u| u.hp == u.max_hp()));
        }

        let (game, monk, seen) = hit_the_monk(seed, "ask", |_| "decline");
        assert!(seen.len() <= 1);
        assert_eq!(game.fight.as_ref().unwrap().units[monk].reaction, 1);

        let (game, monk, seen) = hit_the_monk(seed, "never", |_| "decline");
        assert!(seen.is_empty());
        assert_eq!(game.fight.as_ref().unwrap().units[monk].reaction, 1);
    }
    assert!(asked > 5 && redirected > 5, "{asked} asked, {redirected} redirected");
}

#[test]
fn monk_costs_and_focus_points_are_shown() {
    let (mut game, monk) = web("kahiko_l5", (4, 4), &[("ogre-1", "ogre", (5, 4))], 1);
    let view = game.resources_view(Some(monk)).to_string();
    assert!(view.contains(r#""label":"Focus Points","max":5,"value":5"#), "{view}");
    let state = game.state().to_string();
    for (label, cost) in [("Bonus Unarmed Strike", "bonus action"), ("Patient Defense: Disengage + Dodge", "bonus action · 1 Focus Point"),
        ("Bonus Unarmed Strike: Grapple", "bonus action"), ("Step of the Wind: Dash", "bonus action")]
    {
        assert!(state.contains(label) && state.contains(cost), "{label}");
    }
}

#[test]
fn bonus_unarmed_strike_can_shove_and_keeps_the_action() {
    for seed in 0..20 {
        let (mut game, monk) = web("kahiko_l5", (4, 4), &[("ogre-1", "ogre", (5, 4))], seed);
        let id = offered(&game, monk, "martial_arts_unarmed:shove_push").remove(0);
        game.perform(&id).unwrap();
        let f = game.fight.as_ref().unwrap();
        assert!(f.pending_decision.is_none());
        assert_eq!((f.units[monk].action, f.units[monk].bonus, f.r35_focus_remaining(monk)), (1, 0, 5));

        let (mut game, monk) = web("kahiko_l5", (4, 4), &[("ogre-1", "ogre", (5, 4))], seed);
        let id = offered(&game, monk, "flurry_of_blows:grapple").remove(0);
        game.perform(&id).unwrap();
        while pending(&game).is_some() { answer(&mut game, "decline"); }
        let f = game.fight.as_ref().unwrap();
        assert_eq!((f.units[monk].action, f.units[monk].bonus, f.r35_focus_remaining(monk)), (1, 0, 4));
    }
}

#[test]
fn charmed_monk_and_unseen_enemies() {
    let (mut game, monk) = web("kahiko_l5", (4, 4), &[("ogre-1", "ogre", (5, 4)), ("ogre-2", "ogre", (3, 5))], 1);
    let f = game.fight.as_mut().unwrap();
    let id = |f: &Fight, name: &str| f.units.iter().position(|u| u.id == name).unwrap();
    let (a, b) = (id(f, "ogre-1"), id(f, "ogre-2"));
    f.apply_charm(monk, a, None, None, false, false, None);
    f.units[b].add_status(St::Hidden);
    f.units[b].hidden_stealth = Some(40);
    game.cache_revision = None;
    game.build_candidates();
    // Direct target-by-id attacks must never be offered against a charmer or a hidden enemy.
    for what in ["martial_arts_unarmed:>", "flurry_of_blows:>"] {
        assert!(offered(&game, monk, what).is_empty(), "{what}");
    }
    // Blind square attacks (e.g. targeting an adjacent dark/unseen square) ARE offered on empty/hidden squares!
    assert!(!offered(&game, monk, "martial_arts_unarmed:@3,5").is_empty());
    assert!(!offered(&game, monk, "flurry_of_blows:@3,5").is_empty());
}

#[test]
fn blind_nick_monk_and_sacred_weapon_radiant_are_offered_and_executable() {
    // 1. Monk blind Flurry of Blows hits/misses an unseen enemy without leaking occupancy.
    let (mut game, monk) = web("kahiko_l5", (4, 4), &[("ogre-1", "ogre", (5, 4))], 7);
    let f = game.fight.as_mut().unwrap();
    let ogre = f.units.iter().position(|u| u.id == "ogre-1").unwrap();
    f.units[ogre].add_status(St::Invisible);
    game.cache_revision = None;
    game.build_candidates();
    let flurry_id = offered(&game, monk, "flurry_of_blows:@5,4").remove(0);
    game.perform(&flurry_id).unwrap();
    while pending(&game).is_some() { answer(&mut game, "decline"); }
    let f = game.fight.as_ref().unwrap();
    assert_eq!((f.units[monk].bonus, f.r35_focus_remaining(monk)), (0, 4));

    // 2. Rogue blind Light attack unlocks blind Nick attack on an invisible adjacent enemy.
    let (mut game, rogue) = web("rogue_l5", (4, 4), &[("ogre-1", "ogre", (5, 4))], 7);
    let f = game.fight.as_mut().unwrap();
    let ogre = f.units.iter().position(|u| u.id == "ogre-1").unwrap();
    f.units[ogre].add_status(St::Invisible);
    game.cache_revision = None;
    game.build_candidates();
    let ss_id = offered(&game, rogue, "attack:shortsword:@5,4").remove(0);
    game.perform(&ss_id).unwrap();
    game.build_candidates();
    let nick_id = offered(&game, rogue, "two_weapon_attack:dagger:nick:@5,4").remove(0);
    game.perform(&nick_id).unwrap();
    assert!(game.fight.as_ref().unwrap().units[rogue].nick_used);

    // 3. Paladin Sacred Weapon offers imbue/Radiant on blind attacks against an invisible enemy.
    let (mut game, sera) = web("sera_l5", (4, 4), &[("will_o_wisp-1", "will_o_wisp", (5, 4))], 7);
    let f = game.fight.as_mut().unwrap();
    let wisp = f.units.iter().position(|u| u.id == "will_o_wisp-1").unwrap();
    f.units[wisp].add_status(St::Invisible);
    game.cache_revision = None;
    game.build_candidates();
    let sw_id = offered(&game, sera, "sacred_weapon_attack:longsword:0:imbue_radiant:@5,4").remove(0);
    game.perform(&sw_id).unwrap();
    while pending(&game).is_some() { answer(&mut game, "decline"); }
    let f = game.fight.as_ref().unwrap();
    let ls = f.units[sera].t.attacks.iter().position(|a| a.name == "longsword").unwrap();
    let w = f.r34_default_weapon_handle(sera, ls).unwrap();
    assert!(f.r34_sacred_weapon_active(sera, w), "Sacred Weapon imbue must activate on blind attack");
}

#[test]
fn smite_line_comes_before_the_hit_and_names_no_advantage_rider() {
    let mut smites = 0;
    for seed in 0..20 {
        let (mut game, sera) = web("sera_l5", (4, 4), &[("zombie-1", "zombie", (5, 4))], seed);
        let id = offered(&game, sera, "attack:longsword").into_iter().next().unwrap();
        game.perform(&id).unwrap();
        while let Some((_, options)) = pending(&game) {
            answer(&mut game, &options[0]);
            smites += 1;
        }
        let lines: Vec<String> = game.log.iter().map(|l| l.to_string()).collect();
        let at = |text: &str| lines.iter().position(|l| l.contains(text));
        assert_eq!(at("advantage rider"), None);
        if let (Some(smite), Some(hit)) = (at("'s Divine Smite (Bonus Action"), at("additional radiant damage")) {
            assert!(smite < hit);
        }
    }
    assert!(smites > 0);
}

/// SRD 5.2.1 pp. 184, 189: Stunned and Incapacitated do not set the Speed to 0.
#[test]
fn stunned_player_may_move_but_not_act() {
    for (status, may_move) in [(St::Stunned, true), (St::Incapacitated, true), (St::Paralyzed, false), (St::Unconscious, false)] {
        for manual in [false, true] {
            let (mut game, monk) = web("kahiko_l5", (1, 1), &[("ogre-1", "ogre", (6, 5))], 3);
            let f = game.fight.as_mut().unwrap();
            let ogre = f.units.iter().position(|u| u.id == "ogre-1").unwrap();
            if manual { game.monster_control = "manual".into(); }
            let f = game.fight.as_mut().unwrap();
            let victim = if manual { ogre } else { monk };
            f.turn_idx = f.order.iter().position(|&u| u != victim).unwrap();
            f.units[victim].add_status(status);
            f.units[victim].add_status(St::Prone);
            f.units[victim].reaction = 0;
            game.end_turn_flow();
            let f = game.fight.as_ref().unwrap();
            assert_eq!(f.current() == victim, may_move, "{status:?}");
            if !may_move { continue; }
            game.cache_revision = None;
            game.build_candidates();
            assert!(game.candidates.values().all(|c| matches!(c.act, Act::Move(_) | Act::Stand)), "{:?}",
                game.candidates.values().filter(|c| !matches!(c.act, Act::Move(_))).map(|c| game.fight.as_ref().unwrap().describe(victim, &c.act)).collect::<Vec<_>>());
            let stand = offered(&game, victim, "stand").remove(0);
            game.perform(&stand).unwrap();
            game.build_candidates();
            let from = game.fight.as_ref().unwrap().units[victim].pos;
            let step = offered(&game, victim, "move").remove(0);
            game.perform(&step).unwrap();
            assert_ne!(game.fight.as_ref().unwrap().units[victim].pos, from);
            assert!(log_has(&game, "Incapacitated: movement only."));
        }
        // Rule 38: the computer walks such a creature too (upstream issue #34 Q5), and every
        // turn start gives the Reaction back, also to a creature that cannot move (SRD 5.2.1 p. 10).
        let (mut game, _) = web("kahiko_l5", (1, 1), &[("ogre-1", "ogre", (6, 5))], 3);
        let f = game.fight.as_mut().unwrap();
        let ogre = f.units.iter().position(|u| u.id == "ogre-1").unwrap();
        f.units[ogre].add_status(status);
        f.units[ogre].reaction = 0;
        let pos = f.units[ogre].pos;
        game.end_turn_flow();
        let f = game.fight.as_ref().unwrap();
        assert_eq!(f.units[ogre].reaction, 1, "{status:?}: the turn start gives the Reaction back");
        assert_eq!(f.current() == ogre, may_move, "{status:?}");
        if may_move {
            assert!(log_has(&game, "Incapacitated: movement only."));
            game.advance(false).unwrap();
            let f = game.fight.as_ref().unwrap();
            assert!(f.current() != ogre && f.units[ogre].pos != pos, "{status:?}: the computer walks it");
        } else {
            assert_eq!(f.units[ogre].pos, pos);
        }
    }
}

#[test]
fn steed_divine_sense_and_death_saves_are_logged() {
    let (mut game, sera) = web("sera_l5", (3, 4), &[("zombie-1", "zombie", (9, 4))], 5);
    let sense = offered(&game, sera, "divine_sense").remove(0);
    game.perform(&sense).unwrap();
    assert!(log_has(&game, "senses an undead at [9, 4] within 60 ft"));

    let f = game.fight.as_mut().unwrap();
    f.do_find_steed(sera, crate::steed::SteedType::Celestial, (4, 4), 2, true);
    f.units[sera].movement = 30;
    f.units[sera].hp = 10;
    let steed = f.units.len() - 1;
    f.take_web_events();
    for (what, line) in [("mount", "mounts "), ("steed_dash", "takes the Dash action (+60 ft)"), ("steed_heal", "'s Healing Touch (d8("),
        ("dismount", "dismounts to [")]
    {
        game.cache_revision = None;
        game.build_candidates();
        let f = game.fight.as_ref().unwrap();
        let mut ids = offered(&game, sera, what);
        ids.retain(|id| f.describe(sera, &game.candidates[id].act).starts_with(what));
        assert!(!ids.is_empty(), "{what}: {:?}", game.candidates.values().map(|c| f.describe(sera, &c.act)).collect::<Vec<_>>());
        game.perform(&ids[0]).unwrap();
        assert!(log_has(&game, line), "{what}");
    }
    assert!(game.fight.as_ref().unwrap().units[steed].conscious());

    let unit = &mut game.fight.as_mut().unwrap().units[sera];
    (unit.hp, unit.death_saves, unit.death_fails) = (0, 2, 1);
    game.log_death_save(sera, crate::web_events::DeathSave::Roll {
        passed: true, description: "d20(17) = 17".into(), stabilized: false, regained_hp: false }, 1);
    assert!(log_has(&game, "(2 of 3 successes, 1 of 3 failures)"));
}

#[test]
fn part3_searing_smite_aversion_berserk_and_log_menu_fixes() {
    use crate::content::{Dmg, SpellId};
    use crate::effects::{EffKey, ObjKind};
    use crate::web_events::WebEv;

    // 1. Searing Smite initial fire rider triggers Flesh Golem Aversion to Fire;
    //    start-of-turn tick logs damage roll -> Aversion to Fire -> CON save!
    let (mut game, sera) = web("sera_l5", (2, 2), &[("flesh_golem-1", "flesh_golem", (3, 2))], 7);
    let golem = game.fight.as_ref().unwrap().units.iter().position(|u| u.id == "flesh_golem-1").unwrap();
    {
        let f = game.fight.as_mut().unwrap();
        let mut hs = crate::engine::HitState::default();
        let riders = vec![(6, Dmg::Fire, Some("d6(6) = 6".to_string()))];
        f.r37_apply_typed_hit(sera, golem, 10, Dmg::Radiant, &riders, false, &mut hs);
        assert!(f.units[golem].aversion_to_fire_turns > 0, "Searing Smite fire rider must trigger Aversion to Fire");
        let dc = f.spell_dc_for(sera, SpellId::SearingSmite);
        let obj = f.new_obj(SpellId::SearingSmite, ObjKind::SearingSmite { dice: 1, dc }, sera, vec![golem], true);
        f.add_casted(sera, golem, obj, Some(60));
        f.register_effect(golem, EffKey::SearingSmite, obj, Some(60));
        f.register_hook(golem, crate::effects::HookEv::StartOfTurn, crate::effects::HookKind::SearingSmiteStart, obj, Some(60));
        f.units[golem].aversion_to_fire_turns = 0;
        let _ = f.take_web_events();
    }
    let log_before = game.log.len();
    {
        let f = game.fight.as_mut().unwrap();
        f.turn_idx = f.order.iter().position(|&u| u == golem).unwrap();
        f.reset_turn(golem);
    }
    let evs = game.fight.as_mut().unwrap().take_web_events();
    game.process_non_action_events(evs);
    let lines: Vec<String> = game.log.iter().skip(log_before).filter_map(|e| e["text"].as_str().map(String::from)).collect();
    let joined = lines.join("\n");
    assert!(joined.contains("fire damage from") && joined.contains("Searing Smite (d6("), "expected Searing Smite damage roll:\n{joined}");
    assert!(joined.contains("Aversion to Fire"), "expected start-of-turn Aversion to Fire:\n{joined}");
    assert!(joined.contains("CON save") && joined.contains("Searing Smite"), "expected Searing Smite CON save:\n{joined}");
    let dmg_idx = lines.iter().position(|l| l.contains("fire damage from")).unwrap();
    let av_idx = lines.iter().position(|l| l.contains("Aversion to Fire")).unwrap();
    let save_idx = lines.iter().position(|l| l.contains("CON save")).unwrap();
    assert!(dmg_idx < av_idx && av_idx < save_idx, "expected order damage -> Aversion -> CON save:\n{joined}");

    // 2. Flesh Golem Berserk logs 1d6 roll (both calm and berserk) and clears when healed above Bloodied
    let mut saw_berserk = false;
    let mut saw_calm = false;
    for _ in 0..40 {
        let lb = game.log.len();
        {
            let f = game.fight.as_mut().unwrap();
            f.units[golem].berserk_active = false;
            f.units[golem].hp = f.max_hp_of(golem) / 2;
            f.check_flesh_golem_berserk(golem);
        }
        let evs = game.fight.as_mut().unwrap().take_web_events();
        game.process_non_action_events(evs);
        let j: String = game.log.iter().skip(lb).filter_map(|e| e["text"].as_str()).collect::<Vec<_>>().join("\n");
        assert!(j.contains("rolls Berserk (d6("), "Berserk roll must be logged: {j}");
        if j.contains("goes Berserk!") { saw_berserk = true; }
        if j.contains("stays calm.") { saw_calm = true; }
        if saw_berserk && saw_calm { break; }
    }
    assert!(saw_berserk && saw_calm);
    {
        let f = game.fight.as_mut().unwrap();
        f.units[golem].berserk_active = true;
        f.units[golem].hp = f.max_hp_of(golem) / 2;
        f.heal(golem, 5);
        assert!(f.units[golem].hp > f.max_hp_of(golem) / 2 && f.units[golem].hp < f.max_hp_of(golem));
        assert!(!f.units[golem].berserk_active, "healing above Bloodied must end Berserk (SRD 5.2.1 p. 285)");
    }

    // 3. Cutting Words logs −1d8(7) at L5 + no duplicate Font of Inspiration / Shake Awake
    let level_bard = LevelInput {
        encounter_id: "bard_menu".into(), preset_id: "test".into(), theme: "ossuary".into(),
        map_name: "room".into(), rows: vec!["............".to_owned(); 8], scene: json!({}), level_view: json!({}),
        heroes: vec!["vesper_l5".into(), "guy".into()],
        monsters: vec![("zombie-1".into(), "zombie".into(), "Zombie 1".into())],
        suggested_placements: vec![
            Placement { id: "vesper_l5".into(), x: 2, y: 2 },
            Placement { id: "guy".into(), x: 3, y: 2 },
            Placement { id: "zombie-1".into(), x: 5, y: 2 },
        ],
        custom_heroes: Vec::new(),
    };
    let mut gb = WebArena::new(level_bard, 3, 0, "csrf".into(), "enc".into()).unwrap();
    gb.start().unwrap();
    let (vesper, guy, zombie) = {
        let f = gb.fight.as_mut().unwrap();
        let v = f.units.iter().position(|u| u.id == "vesper_l5").unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let z = f.units.iter().position(|u| u.id == "zombie-1").unwrap();
        f.order = vec![v, guy, z];
        f.turn_idx = 0;
        f.reset_turn(v);
        f.units[v].bardic_inspiration_count = 0;
        let hp_obj = f.new_obj(SpellId::HypnoticPattern, ObjKind::Spell, z, vec![guy], true);
        f.register_effect(guy, EffKey::HypnoticPattern, hp_obj, Some(60));
        (v, guy, z)
    };
    gb.cache_revision = None;
    gb.build_candidates();
    assert_eq!(gb.candidates.values().filter(|c| matches!(c.act, Act::ShakeAwake { .. })).count(), 1, "Shake Awake must appear once");
    assert_eq!(gb.candidates.values().filter(|c| matches!(c.act, Act::FontOfInspiration { level: 1 })).count(), 1, "Font of Inspiration (L1) must appear once");

    let lb = gb.log.len();
    gb.process_action_events(vesper, &Act::Dodge, None, vec![WebEv::CuttingWordsAttack {
        bard: vesper, attacker: zombie, target: guy,
        bard_pos: (2, 2), attacker_pos: (5, 2), roll: 7,
        old_total: 18, new_total: 11, ac: 16, turned_miss: true,
    }], false);
    let cw_line = gb.log.iter().skip(lb).filter_map(|e| e["text"].as_str()).collect::<Vec<_>>().join("\n");
    assert!(cw_line.contains("−1d8(7)") && !cw_line.contains("1d6"), "expected −1d8(7) at L5, got: {cw_line}");

    // 4. Turn Undead + Sear Undead order: save -> radiant damage with roll -> death or turned
    let mut saw_kill_and_turn = false;
    for seed in 1u64..40 {
        let (mut gc, elion) = web("elion_l5", (2, 2), &[("skeleton-1", "skeleton", (4, 2)), ("wight-1", "wight", (5, 2))], seed);
        let (skel, wight) = {
            let f = gc.fight.as_mut().unwrap();
            let s = f.units.iter().position(|u| u.id == "skeleton-1").unwrap();
            let w = f.units.iter().position(|u| u.id == "wight-1").unwrap();
            f.units[s].hp = 1;
            f.units[w].hp = 60;
            (s, w)
        };
        let lb = gc.log.len();
        gc.fight.as_mut().unwrap().do_feature(elion, &Act::TurnUndead);
        let evs = gc.fight.as_mut().unwrap().take_web_events();
        gc.process_action_events(elion, &Act::TurnUndead, None, evs, false);
        let f = gc.fight.as_ref().unwrap();
        if f.units[skel].dead() && f.is_turned(wight) {
            saw_kill_and_turn = true;
            let lines: Vec<String> = gc.log.iter().skip(lb).filter_map(|e| e["text"].as_str().map(String::from)).collect();
            let j = lines.join("\n");
            let sk_save = lines.iter().position(|l| l.contains("skeleton") && l.contains("fails the save")).unwrap();
            let sk_dmg = lines.iter().position(|l| l.contains("skeleton") && l.contains("radiant damage from") && l.contains("Sear Undead (d8(")).unwrap();
            let sk_dead = lines.iter().position(|l| l.contains("skeleton") && l.contains("falls dead")).unwrap();
            assert!(sk_save < sk_dmg && sk_dmg < sk_dead, "expected save -> Sear Undead dmg -> dead:\n{j}");
            assert!(!lines.iter().any(|l| l.contains("skeleton") && l.contains("is turned")), "dead target must not log turned:\n{j}");

            let wi_save = lines.iter().position(|l| l.contains("wight") && l.contains("fails the save")).unwrap();
            let wi_dmg = lines.iter().position(|l| l.contains("wight") && l.contains("radiant damage from") && l.contains("Sear Undead (d8(")).unwrap();
            let wi_turn = lines.iter().position(|l| l.contains("wight") && l.contains("is turned")).unwrap();
            assert!(wi_save < wi_dmg && wi_dmg < wi_turn, "expected save -> Sear Undead dmg -> turned:\n{j}");
            break;
        }
    }
    assert!(saw_kill_and_turn, "expected seed where both skeleton and wight fail Turn Undead");
}

/// Rule 39 (SRD 5.2.1 p. 163): "someone within 5 feet" of a creature the 2024 Sleep
/// holds may shake it awake, so the player's list offers it on a sleeping foe too;
/// rule 38 offered it only on an ally.
#[test]
fn shake_awake_on_a_sleeping_foe_is_offered_from_rule_39() {
    for (rule, offered) in [(38, 0), (crate::engine::CURRENT_RULE_VERSION, 1)] {
        let level = LevelInput {
            encounter_id: "shake_awake".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(), rows: vec!["............".to_owned(); 8], scene: json!({}), level_view: json!({}),
            heroes: vec!["vesper_l5".into(), "guy".into()],
            monsters: vec![("zombie-1".into(), "zombie".into(), "Zombie 1".into())],
            suggested_placements: vec![
                Placement { id: "vesper_l5".into(), x: 2, y: 2 },
                Placement { id: "guy".into(), x: 6, y: 6 },
                Placement { id: "zombie-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 3, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let z = {
            let f = game.fight.as_mut().unwrap();
            f.rule_version = rule;
            let v = f.units.iter().position(|u| u.id == "vesper_l5").unwrap();
            let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
            let z = f.units.iter().position(|u| u.id == "zombie-1").unwrap();
            f.order = vec![v, guy, z];
            f.turn_idx = 0;
            f.reset_turn(v);
            f.units[z].druid_state.get_or_insert_with(Default::default).sleep_stage = 2;
            z
        };
        game.cache_revision = None;
        game.build_candidates();
        let n = game.candidates.values().filter(|c| matches!(c.act, Act::ShakeAwake { target } if target == z)).count();
        assert_eq!(n, offered, "rule {rule}: Shake Awake on the sleeping zombie");
    }
}

use serde_json::{json, Map, Value};
use crate::content::SpellId;
use crate::effects::{EffKey, ObjKind};
use crate::web_events::WebEv;
use crate::engine::St;
use super::*;
use super::wire::*;

mod tests {
    use super::*;

    #[test]
    fn manual_shortbow_menu_replays_the_recorded_cover_rule() {
        let level = LevelInput {
            encounter_id: "range".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "range".into(), rows: ["...............", "..H............", "..............."]
                .into_iter().map(String::from).collect(), scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()], monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
            suggested_placements: vec![Placement { id: "guy".into(), x: 0, y: 0 },
                                       Placement { id: "skeleton-1".into(), x: 1, y: 1 }],
            custom_heroes: Vec::new(),
        };
        assert!(WebArena::with_trace(level.clone(), Trace::web_free(1), 0, "csrf".into(), "enc".into(), 15).is_err());
        for version in [1, 19, CURRENT_WEB_REPLAY_VERSION] {
            let mut game = WebArena::with_trace(level.clone(), Trace::web_free(1), 0, "csrf".into(), "enc".into(), version).unwrap();
            game.monster_control = "manual".into();
            game.start().unwrap();
            let f = game.fight.as_mut().unwrap();
            let skeleton = f.units.iter().position(|u| u.id == "skeleton-1").unwrap();
            let hero = f.units.iter().position(|u| u.id == "guy").unwrap();
            f.turn_idx = f.order.iter().position(|&u| u == skeleton).unwrap();
            f.units[hero].hidden_stealth = Some(40);
            f.units[hero].statuses.push(St::Hidden);
            f.units[skeleton].action = 1;
            f.units[skeleton].unseen.push((hero, (13, 2), f.round));
            game.cache_revision = None;
            game.build_candidates();
            let f = game.fight.as_ref().unwrap();
            let offered = game.candidates.values().any(|c| f.describe(skeleton, &c.act) == "attack:shortbow:@13,2");
            assert_eq!(offered, version >= 19);
        }
    }

    #[test]
    fn concealed_adjacent_token_has_the_same_routes_as_empty_floor() {
        let level = LevelInput {
            encounter_id: "preview".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(), rows: ["........", "........", "........", "........", "....D...", "........", "........", ".......D"]
                .into_iter().map(String::from).collect(), scene: json!({}), level_view: json!({}),
            heroes: vec!["ilyra_l1".into()],
            monsters: vec![("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin".into())],
            suggested_placements: vec![Placement { id: "ilyra_l1".into(), x: 3, y: 3 },
                                       Placement { id: "goblin_warrior-1".into(), x: 4, y: 4 }],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 1, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let actor = f.units.iter().position(|u| u.id == "ilyra_l1").unwrap();
        let goblin = 1 - actor;
        f.units[goblin].statuses.push(St::Hidden);
        f.units[goblin].hidden_stealth = Some(30);
        f.units[actor].movement = 30;
        let offered = game.movement_candidates(actor);
        assert!(offered.contains(&Act::Move(vec![(3, 3), (4, 4)])));
        game.fight.as_mut().unwrap().move_to(goblin, (7, 7));
        assert_eq!(offered, game.movement_candidates(actor));
        game.fight.as_mut().unwrap().move_to(goblin, (4, 4));
        // A physically occupied destination still stops the mover.
        game.execute_move_with_oas(actor, &[(3, 3), (4, 4)]);
        assert_eq!(game.fight.as_ref().unwrap().units[actor].pos, (3, 3));
        game.execute_move_with_oas(actor, &[(3, 3), (4, 4), (5, 5)]);
        let f = game.fight.as_ref().unwrap();
        assert_eq!(f.units[actor].pos, (5, 5));
        assert_eq!(f.token_at((4, 4)), Some(goblin));
        assert_eq!(f.units[actor].movement, 15);
    }

    #[test]
    fn web_arena_enforces_max_rounds_cap() {
        let level = LevelInput {
            encounter_id: "cap".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(), rows: ["......", "......", "......"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
            suggested_placements: vec![Placement { id: "guy".into(), x: 1, y: 1 },
                                       Placement { id: "skeleton-1".into(), x: 4, y: 1 }],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 1, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        assert!(!game.finished);
        game.fight.as_mut().unwrap().round = crate::engine::MAX_ROUNDS;
        assert!(game.finish_if_needed());
        assert!(game.finished);
        assert_eq!(game.winner, None);
        assert!(game.log.iter().any(|e| e.get("text").and_then(Value::as_str)
            .is_some_and(|t| t.contains("50 rounds with no winner"))));
    }

    #[test]
    fn human_action_bar_and_events_for_first_aid_escape_grapple_and_break_free() {
        let level = LevelInput {
            encounter_id: "remedies".into(), preset_id: "test".into(), theme: "woodland".into(),
            map_name: "glade".into(), rows: ["........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into(), "ilyra".into()],
            monsters: vec![
                ("bugbear_warrior-1".into(), "bugbear_warrior".into(), "Bugbear Warrior".into()),
                ("dryad-1".into(), "dryad".into(), "Dryad".into()),
            ],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 2 },
                Placement { id: "ilyra".into(), x: 2, y: 1 },
                Placement { id: "bugbear_warrior-1".into(), x: 3, y: 2 },
                Placement { id: "dryad-1".into(), x: 5, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 7, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let ilyra = f.units.iter().position(|u| u.id == "ilyra").unwrap();
        let bugbear = f.units.iter().position(|u| u.id == "bugbear_warrior-1").unwrap();
        let dryad = f.units.iter().position(|u| u.id == "dryad-1").unwrap();
        f.turn_idx = f.order.iter().position(|&u| u == guy).unwrap();
        f.units[guy].action = 3;
        // 1) Adjacent dying ally -> First Aid
        f.units[ilyra].hp = 0;
        f.units[ilyra].statuses.push(St::Unconscious);
        // 2) Grappled by Bugbear -> Escape Grapple
        f.apply_grapple(bugbear, guy, Some(12));
        // 3) Restrained by Dryad Entangle -> Break Free
        let zone_obj = f.new_obj(
            SpellId::Entangle,
            ObjKind::Entangle { squares: vec![(2, 2)], dc: 12, restraints: Vec::new(), expires_at: 99 },
            dryad,
            Vec::new(),
            true,
        );
        let r_obj = f.new_obj(
            SpellId::Entangle,
            ObjKind::EntangleRestraint { target: guy, dc: 12, zone: zone_obj },
            dryad,
            vec![guy],
            true,
        );
        f.register_effect(guy, EffKey::RestrainedOverride, r_obj, Some(10));
        f.register_effect(guy, EffKey::EscapableRestraint, r_obj, Some(10));

        game.cache_revision = None;
        let state = game.state();
        let acts = state.get("actions").and_then(Value::as_array).unwrap();
        let fa_id = acts.iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("first_aid")
                && a.get("target_id").and_then(Value::as_str) == Some("ilyra"))
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .expect("First Aid offered for adjacent dying ally")
            .to_string();
        let eg_id = acts.iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("escape_grapple")
                && a.get("target_id").and_then(Value::as_str) == Some("bugbear_warrior-1"))
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .expect("Escape Grapple offered for grappler")
            .to_string();
        let bf_id = acts.iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("break_free")
                && a.get("target_id").is_none())
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .expect("Break Free offered as self action")
            .to_string();

        // Execute First Aid and confirm chronicle log + 3D cue emitted
        let after_fa = game.perform(&fa_id).unwrap();
        let logs = after_fa.get("log").and_then(Value::as_array).unwrap();
        assert!(logs.iter().any(|e| e.get("text").and_then(Value::as_str).is_some_and(|t| t.contains("First Aid (Medicine"))));
        let effects = after_fa.get("effects").and_then(Value::as_array).unwrap();
        assert!(effects.iter().any(|e| e.get("variant").and_then(Value::as_str) == Some("first_aid")));

        // Execute Escape Grapple
        let st2 = game.state();
        let eg_id2 = st2.get("actions").and_then(Value::as_array).unwrap().iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("escape_grapple"))
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .unwrap().to_string();
        let _ = eg_id;
        let after_eg = game.perform(&eg_id2).unwrap();
        assert!(after_eg.get("log").and_then(Value::as_array).unwrap().iter()
            .any(|e| e.get("text").and_then(Value::as_str).is_some_and(|t| t.contains("grapple ("))));
        assert!(after_eg.get("effects").and_then(Value::as_array).unwrap().iter()
            .any(|e| e.get("variant").and_then(Value::as_str) == Some("escape_grapple")));

        // Execute Break Free
        let st3 = game.state();
        let bf_id2 = st3.get("actions").and_then(Value::as_array).unwrap().iter()
            .find(|a| a.get("kind").and_then(Value::as_str) == Some("break_free"))
            .and_then(|a| a.get("id").and_then(Value::as_str))
            .unwrap().to_string();
        let _ = bf_id;
        let after_bf = game.perform(&bf_id2).unwrap();
        assert!(after_bf.get("log").and_then(Value::as_array).unwrap().iter()
            .any(|e| e.get("text").and_then(Value::as_str).is_some_and(|t| t.contains("break free from restraint") || t.contains("breaks free from restraint"))));
        assert!(after_bf.get("effects").and_then(Value::as_array).unwrap().iter()
            .any(|e| e.get("variant").and_then(Value::as_str) == Some("break_free")));
    }

    #[test]
    fn ai_v17_first_aid_scoring_and_corpse_investigate_pruning() {
        let level = LevelInput {
            encounter_id: "ai17".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(), rows: ["........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["elion".into(), "guy".into()],
            monsters: vec![("ghast-1".into(), "ghast".into(), "Ghast".into())],
            suggested_placements: vec![
                Placement { id: "elion".into(), x: 2, y: 2 },
                Placement { id: "guy".into(), x: 2, y: 1 },
                Placement { id: "ghast-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 3, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let elion = f.units.iter().position(|u| u.id == "elion").unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let ghast = f.units.iter().position(|u| u.id == "ghast-1").unwrap();
        // 1) Adjacent dying ally with heal spell available -> FirstAid scored -0.5
        f.units[guy].hp = 0;
        f.units[guy].statuses.push(St::Unconscious);
        f.units[elion].action = 1;
        f.units[elion].bonus = 1;
        let cands = f.available_moves(elion);
        let (scores, _) = f.sort_with_scores(elion, &cands, None);
        let fa_idx = cands.iter().position(|a| matches!(a, Act::FirstAid { target } if *target == guy)).unwrap();
        assert_eq!(scores[fa_idx], -0.5);

        // 2) Ghast sees Guy, then Guy dies -> Ghast must prune Guy's corpse from known & investigate
        f.units[guy].hp = 10;
        f.units[guy].statuses.retain(|s| *s != St::Unconscious);
        let _ = f.observe_enemies(ghast);
        assert!(f.units[ghast].mem.known.iter().any(|(k, _)| *k == guy));
        f.units[guy].hp = 0;
        f.units[guy].statuses.push(St::Dead);
        let _ = f.observe_enemies(ghast);
        assert!(!f.units[ghast].mem.known.iter().any(|(k, _)| *k == guy));
        assert!(!f.units[ghast].mem.investigate.iter().any(|(p, _)| *p == (2, 1)));
    }

    #[test]
    fn web_v19_invisibility_shimmer_flag_and_attack_any_square_without_leaking_hidden() {
        let level = LevelInput {
            encounter_id: "unseen_v19".into(), preset_id: "test".into(), theme: "woodland".into(),
            map_name: "glade".into(),
            rows: [
                "........",
                "........",
                "........",
                "........",
                "........",
            ].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["ilyra".into()],
            monsters: vec![
                ("sprite-1".into(), "sprite".into(), "Sprite".into()),
                ("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior".into()),
            ],
            suggested_placements: vec![
                Placement { id: "ilyra".into(), x: 2, y: 2 },
                Placement { id: "sprite-1".into(), x: 3, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 4, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 11, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let ilyra = f.units.iter().position(|u| u.id == "ilyra").unwrap();
        let sprite = f.units.iter().position(|u| u.id == "sprite-1").unwrap();
        let goblin = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
        f.turn_idx = f.order.iter().position(|&u| u == ilyra).unwrap();
        f.units[ilyra].action = 1;
        // 1) Sprite is invisible, NOT hidden -> location known, invisible_to_heroes = true, not hidden_from_heroes
        f.units[sprite].add_status(St::Invisible);
        // 2) Goblin is hidden (and invisible, so it stays concealed in open floor when moved) -> hidden_from_heroes = true
        f.units[goblin].add_status(St::Invisible);
        f.units[goblin].add_status(St::Hidden);
        f.units[goblin].hidden_stealth = Some(30);

        // Verify Fight::available_moves (batch trainer / AI path) does NOT offer empty squares!
        let ai_moves = f.available_moves(ilyra);
        assert!(
            !ai_moves.iter().any(|a| matches!(a, Act::BlindAttack { square: (1, 1), .. })),
            "batch trainer/AI action list must remain unchanged (no empty-square blind attacks)"
        );

        game.cache_revision = None;
        let st = game.state();
        let units = st.get("units").and_then(Value::as_array).unwrap();
        let sprite_v = units.iter().find(|u| u["id"] == "sprite-1").unwrap();
        assert_eq!(sprite_v.get("invisible_to_heroes"), Some(&json!(true)));
        assert!(sprite_v.get("hidden_from_heroes").is_none());
        assert!(
            units.iter().all(|u| u["id"] != "goblin_warrior-1"),
            "v19+ omits units hidden from heroes on the server instead of relying on browser filtering"
        );

        // Compare web actions with Goblin at (4, 2) vs Goblin moved to (7, 4):
        // Attack-a-square menu MUST be 100% identical (zero leak of hidden Goblin!).
        let acts_here: Vec<(String, i64, i64, bool)> = st["actions"].as_array().unwrap().iter()
            .filter(|a| a.get("square_attack") == Some(&json!(true)))
            .map(|a| (
                a["label"].as_str().unwrap().to_string(),
                a["x"].as_i64().unwrap(),
                a["y"].as_i64().unwrap(),
                a["disadvantage"].as_bool().unwrap_or(false),
            ))
            .collect();
        // Adjacent melee dagger & thrown dagger offered on empty square (1, 1), invisible Sprite (3, 2), and hidden Goblin (4, 2)
        assert!(acts_here.iter().any(|(l, x, y, dis)| l == "Dagger" && (*x, *y) == (1, 1) && *dis));
        assert!(acts_here.iter().any(|(l, x, y, dis)| l == "Dagger" && (*x, *y) == (3, 2) && *dis));
        assert!(acts_here.iter().any(|(l, x, y, dis)| l == "Dagger (thrown)" && (*x, *y) == (4, 2) && *dis));
        assert!(acts_here.iter().any(|(l, x, y, dis)| l == "Dagger (thrown)" && (*x, *y) == (5, 2) && *dis));

        game.fight.as_mut().unwrap().move_to(goblin, (7, 4));
        game.cache_revision = None;
        let st_moved = game.state();
        let acts_moved: Vec<(String, i64, i64, bool)> = st_moved["actions"].as_array().unwrap().iter()
            .filter(|a| a.get("square_attack") == Some(&json!(true)))
            .map(|a| (
                a["label"].as_str().unwrap().to_string(),
                a["x"].as_i64().unwrap(),
                a["y"].as_i64().unwrap(),
                a["disadvantage"].as_bool().unwrap_or(false),
            ))
            .collect();
        assert_eq!(acts_here, acts_moved, "hidden creature position must not alter square-attack menu");

        // Throw a Dagger at empty square (5, 2): spends action + spare dagger, logs miss at F3 with display name
        let spares_before = game.fight.as_ref().unwrap().units[ilyra].spares.clone();
        let throw_empty_id = st_moved["actions"].as_array().unwrap().iter()
            .find(|a| a["label"] == "Dagger (thrown)" && a.get("square_attack") == Some(&json!(true))
                && a["x"] == 5 && a["y"] == 2)
            .unwrap()["id"].as_str().unwrap().to_string();
        let after = game.perform(&throw_empty_id).unwrap();
        assert_eq!(after["resources"]["action"], json!(0));
        let spares_after = game.fight.as_ref().unwrap().units[ilyra].spares.clone();
        assert_ne!(spares_before, spares_after, "thrown weapon ammo/spare must be spent on empty-square miss");
        assert!(after["log"].as_array().unwrap().iter().any(|e| {
            let t = e["text"].as_str().unwrap_or("");
            t == "Ilyra: Dagger misses at F3."
        }), "empty-square attack must log plain miss without roll or modifiers");
        let last_tl = after["timeline"].as_array().unwrap().last().unwrap();
        assert_eq!(last_tl["draws"], json!([]), "square-attack miss must emit no dice on the wire");
        assert!(after["effects"].as_array().unwrap().iter().any(|e| {
            e["outcome"] == "miss" && e["target"]["x"] == 5 && e["target"]["y"] == 2
        }));
    }

    #[test]
    fn web_v19_square_attack_miss_full_wire_identical_across_all_modifier_cases() {
        let make_arena = |hero: &str, seed: u64, goblin_pos: (i32, i32)| -> WebArena {
            let level = LevelInput {
                encounter_id: "blind_parity".into(), preset_id: "test".into(), theme: "woodland".into(),
                map_name: "glade".into(),
                rows: ["............", "............", "............", "............", "............"]
                    .into_iter().map(String::from).collect(),
                scene: json!({}), level_view: json!({}),
                heroes: vec![hero.into()],
                monsters: vec![("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior".into())],
                suggested_placements: vec![
                    Placement { id: hero.into(), x: 2, y: 2 },
                    Placement { id: "goblin_warrior-1".into(), x: goblin_pos.0, y: goblin_pos.1 },
                ],
                custom_heroes: Vec::new(),
            };
            let mut game = WebArena::new(level, seed, 0, "csrf".into(), "enc".into()).unwrap();
            game.start().unwrap();
            let f = game.fight.as_mut().unwrap();
            let h = f.units.iter().position(|u| u.id == hero).unwrap();
            let g = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
            f.turn_idx = f.order.iter().position(|&u| u == h).unwrap();
            f.units[h].action = 1;
            f.units[h].bonus = 1;
            f.units[g].add_status(St::Invisible);
            f.units[g].add_status(St::Hidden);
            f.units[g].hidden_stealth = Some(30);
            game
        };

        let find_square_attack = |st: &Value, label: &str, sq: (i32, i32)| -> String {
            st["actions"].as_array().unwrap().iter()
                .find(|a| a.get("square_attack") == Some(&json!(true))
                    && a["label"].as_str() == Some(label)
                    && a["x"] == sq.0 && a["y"] == sq.1)
                .unwrap_or_else(|| panic!("missing square_attack {label} at {sq:?}"))["id"]
                .as_str().unwrap().to_string()
        };

        // Helper: run occupied vs empty across seeds until a miss occurs, then assert
        // ENTIRE wire JSON is identical, miss log has no roll text, and draws is empty.
        let check_full_wire_parity = |case_name: &str, hero: &str, label: &str, sq: (i32, i32), setup: &dyn Fn(&mut Fight, usize, usize)| {
            let mut checked = false;
            for seed in 1u64..120 {
                let mut occ = make_arena(hero, seed, sq);
                let (h, g, hp_before) = {
                    let f = occ.fight.as_mut().unwrap();
                    let h = f.units.iter().position(|u| u.id == hero).unwrap();
                    let g = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
                    setup(f, h, g);
                    (h, g, f.units[g].hp)
                };
                let _ = h;
                occ.cache_revision = None;
                let st_occ = occ.state();
                let act_id = find_square_attack(&st_occ, label, sq);
                let after_occ = occ.perform(&act_id).unwrap();
                if occ.fight.as_ref().unwrap().units[g].hp != hp_before {
                    continue; // hit — look for a miss seed
                }
                let wire_occ = occ.wire(after_occ);

                let mut emp = make_arena(hero, seed, (11, 0));
                {
                    let f = emp.fight.as_mut().unwrap();
                    let h2 = f.units.iter().position(|u| u.id == hero).unwrap();
                    let g2 = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
                    setup(f, h2, g2);
                }
                emp.cache_revision = None;
                let st_emp = emp.state();
                let act_id2 = find_square_attack(&st_emp, label, sq);
                let after_emp = emp.perform(&act_id2).unwrap();
                let wire_emp = emp.wire(after_emp);

                assert_eq!(wire_occ, wire_emp, "{case_name} (seed {seed}): occupied wire must equal empty wire completely");
                let tl = wire_occ["timeline"].as_array().unwrap();
                assert_eq!(tl.len(), 1);
                assert_eq!(tl[0]["draws"], json!([]), "{case_name}: wire timeline draws must be empty on blind miss");
                let miss_line = wire_occ["log"].as_array().unwrap().last().unwrap()["text"].as_str().unwrap();
                let expected_cell = cell_label(sq);
                assert!(
                    miss_line.ends_with(&format!("misses at {expected_cell}.")) && !miss_line.contains("(attack "),
                    "{case_name}: expected plain miss line without roll, got: {miss_line}"
                );
                assert!(!serde_json::to_string(&wire_occ).unwrap().contains("goblin_warrior-1"));
                checked = true;
                break;
            }
            assert!(checked, "{case_name}: failed to find a miss seed");
        };

        // Target-side modifiers (Leak A): prone target, restrained target, Guiding Bolt on target, Reckless target.
        check_full_wire_parity("prone target", "guy", "Unarmed Attack", (3, 2), &|_f, _h, g| {
            _f.units[g].add_status(St::Prone);
        });
        check_full_wire_parity("restrained target", "guy", "Unarmed Attack", (3, 2), &|f, _h, g| {
            f.units[g].add_status(St::Restrained);
        });
        check_full_wire_parity("Guiding Bolt on target", "guy", "Unarmed Attack", (3, 2), &|f, h, g| {
            let obj = f.new_obj(SpellId::GuidingBolt, ObjKind::Spell, h, vec![g], false);
            f.register_effect(g, EffKey::TargetedAdvantageOverride, obj, Some(10));
        });
        check_full_wire_parity("Reckless target", "guy", "Unarmed Attack", (3, 2), &|f, _h, g| {
            f.units[g].reckless = true;
        });

        // Invisible hero (via both Invisibility spell hook and raw status).
        check_full_wire_parity("invisible hero (spell hook)", "guy", "Unarmed Attack", (3, 2), &|f, h, _g| {
            let obj = f.new_obj(SpellId::Invisibility, ObjKind::Vanish, h, vec![h], true);
            f.register_effect(h, EffKey::Invisible, obj, Some(3600));
            f.register_hook(h, crate::effects::HookEv::AttackResolved, crate::effects::HookKind::InvisibilityBreak, obj, Some(3600));
            f.units[h].add_status(St::Invisible);
        });
        check_full_wire_parity("invisible hero (status)", "guy", "Unarmed Attack", (3, 2), &|f, h, _g| {
            f.units[h].add_status(St::Invisible);
        });

        // Attacker-side modifiers + damage die pre-roll cases (Leak B): Bless, Sap, Poisoned, Reckless, thrown dagger normal & long range.
        check_full_wire_parity("Blessed hero unarmed", "guy", "Unarmed Attack", (3, 2), &|f, h, _g| {
            let obj = f.new_obj(SpellId::Bless, ObjKind::Spell, h, vec![h], false);
            f.register_effect(h, EffKey::Bless, obj, Some(10));
        });
        check_full_wire_parity("Sapped Mara Longsword", "mara", "Longsword", (3, 2), &|f, h, g| {
            f.units[h].sap = Some(g);
        });
        check_full_wire_parity("Poisoned Elion Warhammer", "elion", "Warhammer", (3, 2), &|f, h, _g| {
            f.units[h].add_status(St::Poisoned);
        });
        check_full_wire_parity("Reckless Chruna Halberd 5ft", "chruna", "Halberd", (3, 2), &|f, h, _g| {
            f.units[h].reckless = true;
        });
        check_full_wire_parity("Reckless Chruna Halberd 10ft", "chruna", "Halberd", (4, 2), &|f, h, _g| {
            f.units[h].reckless = true;
        });
        check_full_wire_parity("Ilyra thrown Dagger normal range", "ilyra", "Dagger (thrown)", (5, 2), &|_f, _h, _g| {});
        check_full_wire_parity("Ilyra thrown Dagger long range", "ilyra", "Dagger (thrown)", (8, 2), &|_f, _h, _g| {});

        // Graze on miss against unseen occupant: deals damage, names "something unseen", target_id: null, and still emits no dice!
        let mut tested_graze = false;
        for seed in 1u64..80 {
            let mut occ = make_arena("guy", seed, (3, 2));
            let g = occ.fight.as_ref().unwrap().units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
            let hp_before = occ.fight.as_ref().unwrap().units[g].hp;
            occ.cache_revision = None;
            let st_occ = occ.state();
            let act_id = find_square_attack(&st_occ, "Greatsword", (3, 2));
            let after_occ = occ.perform(&act_id).unwrap();
            let has_miss = after_occ["log"].as_array().unwrap().iter()
                .any(|e| e["text"].as_str() == Some("Guy: Greatsword misses at D3."));
            if !has_miss { continue; }
            assert!(occ.fight.as_ref().unwrap().units[g].hp < hp_before, "Graze must still deal damage on miss");
            let wire = occ.wire(after_occ);
            let tl = wire["timeline"].as_array().unwrap();
            assert_eq!(tl[0]["draws"], json!([]), "Graze miss must carry no dice on wire");
            let graze_line = wire["log"].as_array().unwrap().iter()
                .filter_map(|e| e["text"].as_str())
                .find(|t| t.contains("with Graze on the miss."))
                .expect("Graze log line expected");
            assert!(graze_line.contains("something unseen") && !graze_line.contains("Goblin"));
            let graze_eff = tl[0]["effects"].as_array().unwrap().iter()
                .find(|e| e.get("variant") == Some(&json!("graze")))
                .expect("Graze effect expected");
            assert_eq!(graze_eff.get("target_id"), Some(&Value::Null));
            assert!(!serde_json::to_string(&wire).unwrap().contains("goblin_warrior-1"));
            tested_graze = true;
            break;
        }
        assert!(tested_graze, "expected a Greatsword miss seed");
    }

    #[test]
    fn web_v19_hidden_monster_turn_redacted_and_replays_cleanly() {
        let level = LevelInput {
            encounter_id: "hidden_turn_replay".into(), preset_id: "test".into(), theme: "woodland".into(),
            map_name: "glade".into(),
            rows: [
                "........",
                "....H...",
                "....H...",
                "....H...",
                "........",
            ].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("goblin_minion-1".into(), "goblin_minion".into(), "Goblin Minion 1".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 1, y: 2 },
                Placement { id: "goblin_minion-1".into(), x: 6, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut live = WebArena::new(level.clone(), 19, 0, "csrf".into(), "enc".into()).unwrap();
        let initial_st = live.state();
        let initial_wire = live.wire(initial_st);
        let start_st = live.start().unwrap();
        let start_wire = live.wire(start_st);

        // Advance until Goblin Minion 1 is hidden (it's behind the full wall column x=4), or force a clean
        // sequence: visible HideBonus -> hidden turn (turn begins + Dodge) -> hero blind miss -> replay!
        let mut steps: Vec<(&str, String, Value)> = vec![("start", String::new(), start_wire)];
        // Run up to 6 turns so Goblin Minion 1 hides and takes hidden turns, while Guy attacks an empty square.
        for _ in 0..8 {
            if live.finished { break; }
            let st = live.state();
            if st["can_act"] == json!(true) {
                let sq_opt = st["actions"].as_array().unwrap().iter()
                    .find(|a| a.get("square_attack") == Some(&json!(true)))
                    .and_then(|a| a["id"].as_str())
                    .map(str::to_string);
                if let Some(aid) = sq_opt {
                    let st_p = live.perform(&aid).unwrap();
                    let w = live.wire(st_p);
                    // On a blind miss, draws must be empty.
                    if w["log"].as_array().unwrap().last().and_then(|e| e["text"].as_str()).is_some_and(|t| t.contains("misses at ")) {
                        assert_eq!(w["timeline"].as_array().unwrap()[0]["draws"], json!([]));
                    }
                    steps.push(("perform", aid, w));
                }
                let st_end = live.end_turn().unwrap();
                let w_end = live.wire(st_end);
                steps.push(("end_turn", String::new(), w_end));
            } else {
                // Before advancing the monster turn, check if Goblin is ALREADY hidden!
                let goblin_idx = live.fight.as_ref().unwrap().units.iter().position(|u| u.id == "goblin_minion-1").unwrap();
                let was_hidden_at_turn_start = live.concealed_from_heroes(goblin_idx);
                let log_len_before = live.log.len();
                let st_adv = live.advance(false).unwrap();
                let w_adv = live.wire(st_adv);
                let still_hidden = !live.finished && live.concealed_from_heroes(goblin_idx);
                if still_hidden {
                    let serialized = serde_json::to_string(&w_adv).unwrap();
                    assert!(!serialized.contains("goblin_minion-1"), "hidden monster id leaked: {serialized}");
                    // Hidden monster must have no draws on the wire (dice tray stays clean).
                    for rec in w_adv["timeline"].as_array().unwrap() {
                        assert!(rec["draws"].as_array().unwrap().is_empty(), "hidden turn leaked draws: {rec}");
                    }
                    // If it was ALREADY hidden when its turn began, ZERO new log lines may name it (Leak C)!
                    if was_hidden_at_turn_start {
                        for entry in live.log.iter().skip(log_len_before) {
                            let txt = entry["text"].as_str().unwrap_or("");
                            assert!(
                                !txt.contains("Goblin Minion 1"),
                                "hidden monster named on its own turn: {txt}"
                            );
                        }
                    } else {
                        // When hiding from visible, Stealth roll total must not leak.
                        for entry in live.log.iter().skip(log_len_before) {
                            let txt = entry["text"].as_str().unwrap_or("");
                            assert!(!txt.contains("vs DC 15"), "successful Hide leaked Stealth roll: {txt}");
                        }
                    }
                }
                steps.push(("advance", String::new(), w_adv));
            }
        }

        // Leak D: replay the ENTIRE v19 session with hidden monsters + blind misses from server-side recorded_draws!
        let raw_draws = live.recorded_draws();
        let parsed_draws: Vec<crate::tape::Ev> = raw_draws.iter().map(parse_draw_json).collect::<Result<_, _>>().unwrap();
        let mut replay = WebArena::with_versioned_replay_draws(
            level, parsed_draws, 0, "csrf".into(), "enc".into(), CURRENT_WEB_REPLAY_VERSION,
        ).unwrap();
        let r_init = replay.state();
        assert_eq!(replay.wire(r_init), initial_wire);
        for (op, arg, expected_wire) in steps {
            let raw = match op {
                "start" => replay.start().unwrap(),
                "perform" => replay.perform(&arg).unwrap(),
                "end_turn" => replay.end_turn().unwrap(),
                "advance" => replay.advance(false).unwrap(),
                _ => unreachable!(),
            };
            let got = replay.wire(raw);
            assert_eq!(got, expected_wire, "v19 replay wire diverged on {op}({arg})");
        }
        assert_eq!(replay.remaining_replay_draws(), 0, "all recorded v19 draws must be consumed on replay");
    }

    #[test]
    fn web_v19_wire_omits_hidden_unit_id_square_hp_and_dice_who() {
        let level = LevelInput {
            encounter_id: "hidden_wire".into(), preset_id: "test".into(), theme: "woodland".into(),
            map_name: "glade".into(),
            rows: [
                "........",
                "....H...",
                "........",
                "........",
                "........",
            ].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 1, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 6, y: 3 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level, 19, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let f = game.fight.as_mut().unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let goblin = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
        // Force Goblin to be hidden at (6, 3) with distinctive HP 5, and record a Goblin timeline
        // entry with a Stealth draw at the current revision before handing the turn to Guy.
        f.units[goblin].hp = 5;
        f.units[goblin].add_status(St::Invisible);
        f.units[goblin].add_status(St::Hidden);
        f.units[goblin].hidden_stealth = Some(25);
        f.turn_idx = f.order.iter().position(|&u| u == goblin).unwrap();
        let before = game.presentation_snapshot();
        let first_eff = game.effect_counter;
        game.fight.as_mut().unwrap().trace.draw("goblin_warrior-1", "stealth", 20, crate::trace::RollMode::Normal);
        game.record_action(goblin, &Act::HideBonus, None, None, before, first_eff, Vec::new(), false);
        game.revision += 1;
        game.fight.as_mut().unwrap().turn_idx = game.fight.as_ref().unwrap().order.iter().position(|&u| u == guy).unwrap();
        game.cache_revision = None;

        let st = game.state();
        let wire = game.wire(st.clone());
        for (label, payload) in [("state", &st), ("wire", &wire)] {
            let serialized = serde_json::to_string(payload).unwrap();
            assert!(
                !serialized.contains("goblin_warrior-1"),
                "hidden unit id must appear nowhere in hero-turn {label} JSON: {serialized}"
            );
            let units = payload["units"].as_array().unwrap();
            assert_eq!(units.len(), 1);
            assert_eq!(units[0]["id"], json!("guy"));
            for key in ["roster", "placements", "suggested_placements"] {
                let arr = payload["setup"][key].as_array().unwrap();
                assert!(arr.iter().all(|e| e["id"] != "goblin_warrior-1"), "hidden unit leaked in {label}.setup.{key}");
            }
            for d in payload["initiative_draws"].as_array().unwrap() {
                assert_ne!(d["who"], json!("goblin_warrior-1"), "hidden unit leaked in {label}.initiative_draws.who");
                assert_ne!(d["who"], json!(""), "blanked who stub must not appear in {label}.initiative_draws");
            }
            // The hidden-only HideBonus record is omitted completely from timeline (no ": Hide Bonus" or Stealth draw!).
            assert!(
                payload["timeline"].as_array().unwrap().is_empty(),
                "hidden-only HideBonus record must be omitted from {label}.timeline: {}",
                payload["timeline"]
            );
        }

        // Server-side recorded_draws retains the full unredacted draws (initiative + stealth) for replay!
        let rec_draws = game.recorded_draws();
        assert!(rec_draws.iter().any(|d| d["who"] == json!("goblin_warrior-1") && d["tag"] == json!("stealth")));

        // Manual monster control and finished games keep full information, as today.
        game.monster_control = "manual".into();
        game.cache_revision = None;
        let st_manual = game.state();
        let wire_manual = game.wire(st_manual);
        assert!(wire_manual["units"].as_array().unwrap().iter().any(|u| u["id"] == "goblin_warrior-1" && u["x"] == 6 && u["y"] == 3 && u["hp"] == 5));

        game.monster_control = "ai".into();
        game.finished = true;
        game.cache_revision = None;
        let st_done = game.state();
        let wire_done = game.wire(st_done);
        assert!(wire_done["units"].as_array().unwrap().iter().any(|u| u["id"] == "goblin_warrior-1" && u["x"] == 6 && u["y"] == 3 && u["hp"] == 5));
    }

    #[test]
    fn web_v19_hidden_monster_turn_menu_blank_and_single_gate_blocks_stench_and_cues() {
        // 1) Boundary safety for `text_mentions_unit_token`: hidden "Goblin" must NOT suppress
        //    visible "Goblin Warrior 1", yet MUST catch standalone "Goblin" and "goblin-1".
        assert!(!text_mentions_unit_token("Goblin Warrior 1 hits Guy.", "Goblin", &["Goblin Warrior 1"]));
        assert!(text_mentions_unit_token("Goblin succeeds on the save.", "Goblin", &["Goblin Warrior 1"]));
        assert!(text_mentions_unit_token("Goblin's Rage ends.", "Goblin", &["Goblin Warrior 1"]));
        assert!(!text_mentions_unit_token("Goblin 10 hits Guy.", "Goblin 1", &[]));
        assert!(text_mentions_unit_token("target goblin_minion-1 failed", "goblin_minion-1", &[]));

        // 2) Leak E + Leak F combined reproduction:
        //    Hidden Goblin Minion 1 stands adjacent to a Ghast behind a wall; Guy ends his turn,
        //    handing the turn to the hidden Goblin Minion 1 (triggering start-of-turn StenchSave).
        let level = LevelInput {
            encounter_id: "leak_ef".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "stench_room".into(),
            rows: [
                "...H....",
                "...H....",
                "...H....",
                "...H....",
                "...H....",
            ].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![
                ("goblin_minion-1".into(), "goblin_minion".into(), "Goblin Minion 1".into()),
                ("ghast-1".into(), "ghast".into(), "Ghast 1".into()),
            ],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 1, y: 2 },
                Placement { id: "goblin_minion-1".into(), x: 5, y: 2 },
                Placement { id: "ghast-1".into(), x: 6, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut game = WebArena::new(level.clone(), 19, 0, "csrf".into(), "enc".into()).unwrap();
        game.start().unwrap();
        let (guy, goblin) = {
            let f = game.fight.as_mut().unwrap();
            let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
            let goblin = f.units.iter().position(|u| u.id == "goblin_minion-1").unwrap();
            let ghast = f.units.iter().position(|u| u.id == "ghast-1").unwrap();
            // Put Guy first, then hidden Goblin Minion 1 next, then Ghast.
            f.order = vec![guy, goblin, ghast];
            f.turn_idx = 0;
            f.units[goblin].add_status(St::Hidden);
            f.units[goblin].hidden_stealth = Some(30);
            (guy, goblin)
        };
        let _ = (guy, goblin);
        game.cache_revision = None;
        let log_before = game.log.len();

        // End Guy's turn -> advances to hidden Goblin Minion 1's turn & triggers Ghast StenchSave!
        let st_end = game.end_turn().unwrap();
        let w_end = game.wire(st_end);

        // Leak E: hidden monster's own turn has null turn_id, empty actions/action_defs, blank resources, empty areas.
        assert_eq!(w_end["turn_id"], Value::Null, "hidden actor turn_id must be null");
        assert_eq!(w_end["actions"], json!([]), "hidden actor actions must be empty on wire");
        assert_eq!(w_end["action_defs"], json!([]), "hidden actor action_defs must be empty on wire");
        assert_eq!(
            w_end["resources"],
            json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0}),
            "hidden actor resources must be blank on wire"
        );
        assert_eq!(w_end["areas"], json!({}), "hidden actor must not populate AoE areas");

        // Leak F: StenchSave log and effect for hidden Goblin Minion 1 must be suppressed,
        // and NEITHER id NOR display name may appear anywhere on the wire!
        let wire_str = serde_json::to_string(&w_end).unwrap();
        assert!(!wire_str.contains("goblin_minion-1"), "hidden monster id leaked on wire: {wire_str}");
        assert!(!wire_str.contains("Goblin Minion 1"), "hidden monster name leaked on wire: {wire_str}");
        for entry in game.log.iter().skip(log_before) {
            let txt = entry["text"].as_str().unwrap_or("");
            assert!(!txt.contains("Stench"), "hidden monster Stench save leaked to log: {txt}");
            assert!(!txt.contains("Goblin Minion 1"), "hidden monster named in log: {txt}");
        }

        // Single-gate future-proofing check: arbitrary future log line or effect mentioning the
        // concealed unit by name OR id is blocked by `push_log` / `push_effect` directly.
        let n_log = game.log.len();
        let n_eff = game.effects.len();
        game.push_log("Goblin Minion 1 takes 4 ongoing acid damage from a future aura.", "damage", 1);
        game.push_log("Future cue targeting goblin_minion-1.", "status", 1);
        assert_eq!(game.log.len(), n_log, "single log gate must drop any line naming a concealed unit");
        let mut fake_eff = Map::new();
        fake_eff.insert("type".into(), json!("attack"));
        fake_eff.insert("source_id".into(), json!("ghast-1"));
        fake_eff.insert("target_id".into(), json!("goblin_minion-1"));
        assert!(game.push_effect(fake_eff).is_none(), "single effect gate must drop any effect targeting a concealed unit");
        assert_eq!(game.effects.len(), n_eff);
    }

    #[test]
    fn web_v19_hidden_hit_kill_stench_and_aoe_use_something_unseen_and_reveal_dead() {
        // 1) Leak G: Hero's BlindAttack hits a hidden Goblin Warrior that survives ->
        //    "hits something unseen" with full roll & damage, target_id null, NO name or id anywhere!
        let level_g = LevelInput {
            encounter_id: "leak_g".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(),
            rows: ["........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![
                ("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior 1".into()),
                ("skeleton-1".into(), "skeleton".into(), "Skeleton 1".into()),
            ],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 3, y: 2 },
                Placement { id: "skeleton-1".into(), x: 7, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut saw_living_hit = false;
        let mut saw_kill = false;
        for seed in 1..60u64 {
            if saw_living_hit && saw_kill { break; }
            for lethal in [false, true] {
                if (!lethal && saw_living_hit) || (lethal && saw_kill) { continue; }
                let mut g = WebArena::new(level_g.clone(), seed, 0, "csrf".into(), "enc".into()).unwrap();
                g.start().unwrap();
                let (guy, gob) = {
                    let f = g.fight.as_mut().unwrap();
                    let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
                    let gob = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
                    let skel = f.units.iter().position(|u| u.id == "skeleton-1").unwrap();
                    f.order = vec![guy, gob, skel];
                    f.turn_idx = 0;
                    f.units[guy].action = 1;
                    f.units[gob].add_status(St::Invisible);
                    f.units[gob].add_status(St::Hidden);
                    f.units[gob].hidden_stealth = Some(30);
                    f.units[gob].hp = if lethal { 1 } else { 40 };
                    (guy, gob)
                };
                let _ = guy;
                g.cache_revision = None;
                let st0 = g.state();
                let aid = st0["actions"].as_array().unwrap().iter()
                    .find(|a| a.get("square_attack") == Some(&json!(true))
                        && a["label"].as_str().is_some_and(|l| l.contains("Greatsword"))
                        && a["x"] == json!(3) && a["y"] == json!(2))
                    .unwrap()["id"].as_str().unwrap().to_string();
                let log_before = g.log.len();
                let st_after = g.perform(&aid).unwrap();
                let w_after = g.wire(st_after);
                let new_logs: Vec<String> = g.log.iter().skip(log_before)
                    .filter_map(|e| e["text"].as_str().map(str::to_string)).collect();
                let hit_line = new_logs.iter().find(|l| l.contains("hits ") && l.contains("damage."));
                let Some(line) = hit_line else { continue };
                if !lethal {
                    // Surviving hidden creature: "hits something unseen", full roll, NO id or name anywhere!
                    assert!(!g.finished);
                    assert!(line.contains("hits something unseen"), "living hidden hit must say 'hits something unseen': {line}");
                    assert!(line.contains("(attack "), "living hidden hit must keep the full attack roll: {line}");
                    let wire_str = serde_json::to_string(&w_after).unwrap();
                    assert!(!wire_str.contains("goblin_warrior-1"), "living hidden hit leaked id: {wire_str}");
                    assert!(!wire_str.contains("Goblin Warrior 1"), "living hidden hit leaked name: {wire_str}");
                    let rec = &w_after["timeline"].as_array().unwrap()[0];
                    assert!(!rec["descriptor"].as_str().unwrap().contains("goblin_warrior-1"));
                    assert_eq!(rec["effects"].as_array().unwrap()[0]["target_id"], Value::Null);
                    assert!(g.concealed_from_heroes(gob));
                    saw_living_hit = true;
                } else {
                    // Leak H: Killing the hidden creature reveals it immediately mid-combat (body + death line)!
                    assert!(!g.finished, "combat must still be live (Skeleton 1 alive) to prove H works mid-combat");
                    assert!(!g.concealed_from_heroes(gob), "dead creature must no longer be concealed");
                    assert!(new_logs.iter().any(|l| l.contains("Goblin Warrior 1 falls dead.")), "death line missing: {new_logs:?}");
                    assert!(w_after["units"].as_array().unwrap().iter()
                        .any(|u| u["id"] == "goblin_warrior-1" && u["dead"] == json!(true)),
                        "dead body must appear in units");
                    saw_kill = true;
                }
            }
        }
        assert!(saw_living_hit, "must exercise living BlindAttack hit (Leak G)");
        assert!(saw_kill, "must exercise lethal BlindAttack kill (Leak H)");

        // 2) Hero's own Stench save against a hidden Ghast says "something unseen's Stench"
        //    and NEVER leaks the Ghast's name, id, or square!
        let level_s = LevelInput {
            encounter_id: "hidden_stench".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(),
            rows: ["........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("ghast-1".into(), "ghast".into(), "Ghast 1".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 2 },
                Placement { id: "ghast-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut gs = WebArena::new(level_s, 1, 0, "csrf".into(), "enc".into()).unwrap();
        gs.start().unwrap();
        let (guy, ghast) = {
            let f = gs.fight.as_mut().unwrap();
            let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
            let ghast = f.units.iter().position(|u| u.id == "ghast-1").unwrap();
            f.units[ghast].add_status(St::Invisible);
            f.units[ghast].add_status(St::Hidden);
            f.units[ghast].hidden_stealth = Some(30);
            (guy, ghast)
        };
        let log_before = gs.log.len();
        gs.process_non_action_events(vec![WebEv::StenchSave {
            source: ghast, victim: guy, victim_pos: (2, 2), total: 8, dc: 10, passed: false,
        }]);
        let stench_log = gs.log.iter().skip(log_before)
            .filter_map(|e| e["text"].as_str()).collect::<Vec<_>>().join("\n");
        assert!(stench_log.contains("something unseen's Stench"), "hero Stench save must say something unseen: {stench_log}");
        assert!(!stench_log.contains("Ghast 1") && !stench_log.contains("ghast-1"));
        let eff = gs.pending_effects.last().expect("hero Stench effect should still play on hero");
        assert_eq!(eff["source_id"], Value::Null);
        assert_eq!(eff["source"], json!({"x": 2, "y": 2}), "hidden Ghast square (3,2) must not leak in effect.source");

        // 3) Hidden creature caught in a hero's Shatter says "Something unseen" with NO name, id, or square!
        let level_a = LevelInput {
            encounter_id: "hidden_aoe".into(), preset_id: "test".into(), theme: "ossuary".into(),
            map_name: "room".into(),
            rows: ["........", "........", "........", "........", "........"].into_iter().map(String::from).collect(),
            scene: json!({}), level_view: json!({}),
            heroes: vec!["curogana".into()],
            monsters: vec![("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin Warrior 1".into())],
            suggested_placements: vec![
                Placement { id: "curogana".into(), x: 1, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 5, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut ga = WebArena::new(level_a, 1, 0, "csrf".into(), "enc".into()).unwrap();
        ga.start().unwrap();
        {
            let f = ga.fight.as_mut().unwrap();
            let cur = f.units.iter().position(|u| u.id == "curogana").unwrap();
            let gob = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
            f.order = vec![cur, gob];
            f.turn_idx = 0;
            f.units[cur].action = 1;
            f.units[gob].add_status(St::Invisible);
            f.units[gob].add_status(St::Hidden);
            f.units[gob].hidden_stealth = Some(30);
            f.units[gob].hp = 40; // survive Shatter so it remains hidden
        }
        ga.cache_revision = None;
        let st_a = ga.state();
        let shatter_id = st_a["actions"].as_array().unwrap().iter()
            .find(|a| a.get("spell") == Some(&json!("shatter")) && a["x"] == json!(4) && a["y"] == json!(2))
            .unwrap()["id"].as_str().unwrap().to_string();
        let log_before = ga.log.len();
        let st_shatter = ga.perform(&shatter_id).unwrap();
        let w_shatter = ga.wire(st_shatter);
        let aoe_logs = ga.log.iter().skip(log_before)
            .filter_map(|e| e["text"].as_str()).collect::<Vec<_>>().join("\n");
        assert!(aoe_logs.contains("Something unseen") && aoe_logs.contains("Shatter"),
            "hidden creature in Shatter must produce 'Something unseen' save/damage line: {aoe_logs}");
        let wire_aoe = serde_json::to_string(&w_shatter).unwrap();
        assert!(!wire_aoe.contains("goblin_warrior-1") && !wire_aoe.contains("Goblin Warrior 1"),
            "hidden creature in Shatter leaked name/id: {wire_aoe}");
        // Targeted effect on goblin's secret square (5, 2) must be suppressed (only aim (4,2) was chosen).
        let rec_effs = w_shatter["timeline"].as_array().unwrap()[0]["effects"].as_array().unwrap();
        assert!(rec_effs.iter().all(|e| e["target"] != json!({"x": 5, "y": 2})),
            "hidden creature's square (5,2) leaked in Shatter effects: {rec_effs:?}");
    }

    #[test]
    fn replace_unit_token_respects_boundaries_and_visible_names() {
        let vis = ["Goblin Warrior 1", "goblin_warrior-1", "Elion"];
        assert_eq!(replace_unit_token("Goblin Warrior 6: shortbow hits Elion.", "Goblin Warrior 6", &vis),
            "Something unseen: shortbow hits Elion.");
        assert_eq!(replace_unit_token("Elion takes 4 damage. Goblin Warrior 6 uses Hide.", "Goblin Warrior 6", &vis),
            "Elion takes 4 damage. Something unseen uses Hide.");
        assert_eq!(replace_unit_token("Guy: longsword hits Goblin Warrior 6 (Goblin Warrior 60 watches).", "Goblin Warrior 6", &vis),
            "Guy: longsword hits something unseen (Goblin Warrior 60 watches).");
        assert_eq!(replace_unit_token("Goblin Warrior 1 cheers.", "Goblin Warrior", &vis), "Goblin Warrior 1 cheers.");
    }

    /// tall_farm / tc1_the_broken_fence: a goblin that starts its turn hidden, shows itself
    /// (an attack ends Hidden, a move brings it into view) and hides again before the turn
    /// ends must not be named in that turn's log from web v27 (seeds 10, 45, 54, 107 named
    /// it before); v26 keeps the old wording so recorded games replay byte-for-byte.
    #[test]
    fn web_v27_rehidden_turn_is_anonymous_and_v26_unchanged() {
        let level: LevelInput = serde_json::from_str(include_str!(
            "../../fixtures/r25/web_tall_farm_tc1_the_broken_fence_level.json")).unwrap();
        // (turns that began and ended hidden after showing itself, turns that named it)
        let play = |version: u8, seed: u64| -> (usize, usize) {
            let mut g = WebArena::with_trace(level.clone(), Trace::web_free(seed), 0, "csrf".into(), "enc".into(), version).unwrap();
            g.start().unwrap();
            let (mut rehidden, mut named) = (0, 0);
            for _ in 0..80 {
                if g.finished { break; }
                let actor = g.fight.as_ref().unwrap().current();
                let hidden_before = g.fight.as_ref().unwrap().units[actor].team != 0 && g.concealed_from_heroes(actor);
                let last_id = g.log_counter;
                g.advance(true).unwrap();
                if hidden_before && !g.finished && g.concealed_from_heroes(actor) {
                    let name = g.unit_display_name(actor).to_string();
                    let id = g.fight.as_ref().unwrap().units[actor].id.clone();
                    let lines: Vec<&str> = g.log.iter()
                        .filter(|e| e["id"].as_i64().unwrap() > last_id)
                        .map(|e| e["text"].as_str().unwrap()).collect();
                    if lines.iter().any(|l| l.contains("slips out of sight")) {
                        rehidden += 1;
                    }
                    if lines.iter().any(|l| text_mentions_unit_token(l, &name, &[]) || l.contains(id.as_str())) {
                        named += 1;
                    }
                }
            }
            (rehidden, named)
        };
        for retired in [26u8, 27u8] {
            let err = WebArena::with_trace(level.clone(), Trace::web_free(45), 0, "csrf".into(), "enc".into(), retired).err().expect("retired web version must fail closed");
            assert!(err.contains("08fd73e"), "retired web v{retired} must fail closed: {err}");
        }
        for seed in [10, 45, 54, 107] {
            let (_rehidden, named) = play(CURRENT_WEB_REPLAY_VERSION, seed);
            assert_eq!(named, 0, "v{CURRENT_WEB_REPLAY_VERSION} seed {seed}: a goblin that ended its turn hidden was named in the log");
        }
    }

    #[test]
    fn v29_turn_undead_hint_does_not_leak_hidden_shadow_range() {
        let make_label = |shadow_x: i32| {
            let level = LevelInput {
                encounter_id: "tu_leak".into(),
                preset_id: "test".into(),
                theme: "crypt".into(),
                map_name: "room".into(),
                rows: vec![
                    "HHHHHHHHHHHH".into(),
                    "H..........H".into(),
                    "H..........H".into(),
                    "HHHHHHHHHHHH".into(),
                ],
                scene: json!({}),
                level_view: json!({}),
                heroes: vec!["elion".into()],
                monsters: vec![("shadow-1".into(), "shadow".into(), "Shadow".into())],
                suggested_placements: vec![
                    Placement { id: "elion".into(), x: 1, y: 1 },
                    Placement { id: "shadow-1".into(), x: shadow_x, y: 1 },
                ],
                custom_heroes: Vec::new(),
            };
            let mut a = WebArena::new(level, 11, 0, "c".into(), "e".into()).unwrap();
            a.start().unwrap();
            {
                let f = a.fight.as_mut().unwrap();
                let elion = f.units.iter().position(|u| u.id == "elion").unwrap();
                let sh = f.units.iter().position(|u| u.id == "shadow-1").unwrap();
                f.order = vec![elion, sh];
                f.turn_idx = 0;
                f.units[elion].action = 1; f.units[elion].cd = 2;
                f.units[sh].add_status(St::Hidden);
                f.units[sh].hidden_stealth = Some(30);
            }
            a.cache_revision = None;
            let st = a.state();
            assert!(!st["units"].as_array().unwrap().iter().any(|u| u["id"] == "shadow-1"), "shadow-1 must be concealed from units");
            st["actions"]
                .as_array()
                .unwrap()
                .iter()
                .find(|act| act["label"].as_str().is_some_and(|l| l.starts_with("Turn Undead")))
                .expect("Turn Undead action present")["label"]
                .as_str()
                .unwrap()
                .to_string()
        };
        let near = make_label(4); // 15 ft (within 30 ft, hidden)
        let far = make_label(9);  // 40 ft (outside 30 ft, hidden)
        assert_eq!(near, far, "Hidden Shadow at 15 ft vs 40 ft must produce identical Turn Undead label");
        assert!(near.contains("no visible undead"), "got: {near}");
    }

    #[test]
    fn v29_entangle_zone_emits_terrain_footprint_overlay() {
        let level = LevelInput {
            encounter_id: "entangle_zone".into(),
            preset_id: "test".into(),
            theme: "forest".into(),
            map_name: "glade".into(),
            rows: vec![
                "HHHHHHHH".into(),
                "H......H".into(),
                "H......H".into(),
                "H......H".into(),
                "HHHHHHHH".into(),
            ],
            scene: json!({}),
            level_view: json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("dryad-1".into(), "dryad".into(), "Dryad".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 2 },
                Placement { id: "dryad-1".into(), x: 5, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut a = WebArena::new(level, 17, 0, "c".into(), "e".into()).unwrap();
        a.start().unwrap();
        {
            let f = a.fight.as_mut().unwrap();
            let dryad = f.units.iter().position(|u| u.id == "dryad-1").unwrap();
            let exp = f.gt() + 60;
            f.new_obj(
                SpellId::Entangle,
                ObjKind::Entangle {
                    squares: vec![(1, 1), (2, 1), (1, 2), (2, 2)],
                    dc: 14,
                    restraints: Vec::new(),
                    expires_at: exp,
                },
                dryad,
                Vec::new(),
                true,
            );
        }
        let st = a.state();
        let zones = st["zones"].as_array().expect("zones present in v29 state");
        assert_eq!(zones.len(), 1);
        assert_eq!(zones[0]["kind"], "entangle");
        assert_eq!(zones[0]["cells"].as_array().unwrap().len(), 4);
    }
}

mod rule30_heightened_concealment_tests {
    use super::*;
    use crate::tape::{DrawVal, Ev, Placement};

    #[test]
    fn concealed_hidden_monster_is_omitted_from_heightened_spell_pills() {
        let level = LevelInput {
            encounter_id: "r30_heightened_conceal".into(),
            preset_id: "test".into(),
            theme: "mire".into(),
            map_name: "Conceal Room".into(),
            rows: vec![
                "HHHHHHHHHH".into(),
                "H........H".into(),
                "H........H".into(),
                "H........H".into(),
                "HHHHHHHHHH".into(),
            ],
            scene: json!({"props": []}),
            level_view: json!({"id": "r30_heightened_conceal", "preset": "test"}),
            heroes: vec!["curogana".into(), "guy".into()],
            monsters: vec![
                ("goblin_warrior-1".into(), "goblin_warrior".into(), "Goblin 1".into()),
                ("goblin_warrior-2".into(), "goblin_warrior".into(), "Goblin 2".into()),
            ],
            suggested_placements: vec![
                Placement { id: "curogana".into(), x: 1, y: 2 },
                Placement { id: "guy".into(), x: 5, y: 1 },
                Placement { id: "goblin_warrior-1".into(), x: 5, y: 2 },
                Placement { id: "goblin_warrior-2".into(), x: 6, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let draws = vec![
            Ev::Draw { who: "curogana".into(), tag: "initiative".into(), sides: 20, mode: "n".into(), v: DrawVal::One(20), expr: None },
            Ev::Draw { who: "guy".into(), tag: "initiative".into(), sides: 20, mode: "a".into(), v: DrawVal::Two([10, 10]), expr: None },
            Ev::Draw { who: "goblin_warrior-1".into(), tag: "initiative".into(), sides: 20, mode: "n".into(), v: DrawVal::One(5), expr: None },
            Ev::Draw { who: "goblin_warrior-2".into(), tag: "initiative".into(), sides: 20, mode: "n".into(), v: DrawVal::One(1), expr: None },
        ];
        let mut arena = WebArena::with_versioned_replay_draws(
            level, draws, 0, "c".into(), "e".into(), CURRENT_WEB_REPLAY_VERSION,
        ).unwrap();
        let st = arena.start().unwrap();
        assert_eq!(st["turn_id"], "curogana");
        // Mark goblin_warrior-2 as Hidden + Invisible (unseen by heroes) in AI mode!
        {
            let f = arena.fight.as_mut().unwrap();
            let g2 = f.units.iter().position(|u| u.id == "goblin_warrior-2").unwrap();
            f.units[g2].add_status(St::Hidden);
            f.units[g2].add_status(St::Invisible);
            f.units[g2].hidden_stealth = Some(30);
        }
        arena.cache_revision = None;
        let st2 = arena.state();
        // One action per aim; its allocation lists the creatures Heightened Spell can be put on.
        let heightened: Vec<&Value> = st2["actions"].as_array().unwrap().iter().filter(|a| {
            a["spell"] == "acid_splash" && a["metamagic"] == "heightened_spell" && a["x"] == 5 && a["y"] == 2
        }).collect();
        assert_eq!(heightened.len(), 1);
        let targets = heightened[0]["allocation"]["targets"].as_array().unwrap();
        assert!(targets.contains(&json!("goblin_warrior-1")), "visible Goblin 1 offered: {targets:?}");
        assert!(targets.contains(&json!("guy")), "visible ally Guy offered: {targets:?}");
        assert!(!targets.contains(&json!("goblin_warrior-2")), "concealed Goblin 2 must NOT leak: {targets:?}");
        let id = heightened[0]["id"].as_str().unwrap();
        assert!(arena.perform(&format!("al:{id}:{}", targets.len())).is_err(), "no pick beyond the visible creatures");
    }
}

mod playtest_r37_bugfix_tests {
    use super::*;
    use crate::content::{Dmg, SpellId};
    use crate::reactions::{CuttingWordsOutcome, ReactionPref};
    use crate::rogue::CunningStrike;
    use crate::spells::Cast;
    use crate::tape::Placement;

    fn open_level(heroes: Vec<&str>, monsters: Vec<(&str, &str, &str)>, placements: Vec<Placement>) -> LevelInput {
        LevelInput {
            encounter_id: "playtest_r37_fix".into(),
            preset_id: "test".into(),
            theme: "mire".into(),
            map_name: "Open Room".into(),
            rows: vec![
                "HHHHHHHHHH".into(),
                "H........H".into(),
                "H........H".into(),
                "H........H".into(),
                "H........H".into(),
                "HHHHHHHHHH".into(),
            ],
            scene: json!({"props": []}),
            level_view: json!({"id": "playtest_r37_fix", "preset": "test"}),
            heroes: heroes.into_iter().map(String::from).collect(),
            monsters: monsters.into_iter().map(|(a, b, c)| (a.into(), b.into(), c.into())).collect(),
            suggested_placements: placements,
            custom_heroes: Vec::new(),
        }
    }

    #[test]
    fn cutting_words_never_prompts_on_allies_or_unpreventable_hits() {
        let level = open_level(
            vec!["vesper", "elion"],
            vec![("goblin_warrior-1", "goblin_warrior", "Goblin 1")],
            vec![
                Placement { id: "vesper".into(), x: 2, y: 2 },
                Placement { id: "elion".into(), x: 4, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 5, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let f = arena.fight.as_mut().unwrap();
        let vesper = f.units.iter().position(|u| u.id == "vesper").unwrap();
        let elion = f.units.iter().position(|u| u.id == "elion").unwrap();
        let goblin = f.units.iter().position(|u| u.id == "goblin_warrior-1").unwrap();
        f.web_human_reactions = true;
        f.units[vesper].reaction_pref = ReactionPref::Ask;
        f.units[vesper].reaction = 1;
        f.units[vesper].bardic_inspiration_count = 2;

        // Ally Elion attacking Goblin must NEVER prompt Vesper!
        assert!(matches!(
            f.try_cutting_words_attack_ex(elion, goblin, 16, 15, false),
            CuttingWordsOutcome::None
        ));
        assert!(f.pending_decision.is_none());

        // Ally Elion rolling damage against Goblin must NEVER prompt Vesper!
        assert!(matches!(
            f.try_cutting_words_damage_roll_ex(elion, 10, &[(goblin, false)]),
            CuttingWordsOutcome::None
        ));
        assert!(f.pending_decision.is_none());

        // Enemy hitting ally by >= 6 (cannot turn into miss with -1d6) must NOT prompt!
        assert!(matches!(
            f.try_cutting_words_attack_ex(goblin, elion, 22, 16, false),
            CuttingWordsOutcome::None
        ));
        assert!(f.pending_decision.is_none());

        // Enemy hitting ally within 0..5 of AC MUST prompt Vesper!
        assert!(matches!(
            f.try_cutting_words_attack_ex(goblin, elion, 20, 16, false),
            CuttingWordsOutcome::Pending
        ));
        assert!(f.pending_decision.is_some());
    }

    #[test]
    fn cunning_strike_withdraw_grants_move_even_on_killing_blow() {
        let level = open_level(
            vec!["rogue_l5", "guy"],
            vec![("homunculus-1", "homunculus", "Homunculus 1")],
            vec![
                Placement { id: "rogue_l5".into(), x: 3, y: 2 },
                Placement { id: "guy".into(), x: 4, y: 3 },
                Placement { id: "homunculus-1".into(), x: 4, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let f = arena.fight.as_mut().unwrap();
        let naniya = f.units.iter().position(|u| u.id == "rogue_l5").unwrap();
        let hom = f.units.iter().position(|u| u.id == "homunculus-1").unwrap();
        f.units[hom].hp = 1;
        f.take_damage(hom, 50, Dmg::Piercing, false, None, Some(naniya));
        assert!(f.units[hom].dead());
        // Directly verify apply_cunning_strike(Withdraw) grants half speed even when target is dead.
        f.apply_cunning_strike(naniya, hom, CunningStrike::Withdraw);
        assert_eq!(f.units[naniya].cunning_strike_withdraw_ft, 15);
    }

    #[test]
    fn wild_shape_and_revert_adjust_mid_turn_movement_budget() {
        let level = open_level(
            vec!["druid_l4"],
            vec![("goblin_warrior-1", "goblin_warrior", "Goblin 1")],
            vec![
                Placement { id: "druid_l4".into(), x: 2, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 7, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let f = arena.fight.as_mut().unwrap();
        let iak = f.units.iter().position(|u| u.id == "druid_l4").unwrap();
        f.units[iak].movement = 20; // e.g., already walked 10 ft of 30 ft speed
        f.units[iak].bonus = 1;
        let wolf_idx = f.units[iak].t.wild_shape_forms.iter().position(|s| s == "wolf").unwrap();
        f.do_wild_shape(iak, wolf_idx);
        assert_eq!(f.units[iak].movement, 30, "30->40 ft Wolf should add +10 ft remaining movement");
        // Spend 25 ft in Wolf form (leaving 5 ft), then revert to 30 ft humanoid -> clamps to 0 ft
        f.units[iak].movement = 5;
        f.units[iak].bonus = 1;
        f.do_revert_wild_shape(iak, true);
        assert_eq!(f.units[iak].movement, 0, "40->30 ft revert with 5 ft left must clamp to 0 ft");
    }

    #[test]
    fn harpy_luring_song_offers_forced_step_and_blocks_end_turn() {
        let level = open_level(
            vec!["vesper"],
            vec![("harpy-1", "harpy", "Harpy 1")],
            vec![
                Placement { id: "vesper".into(), x: 1, y: 2 },
                Placement { id: "harpy-1".into(), x: 6, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        {
            let f = arena.fight.as_mut().unwrap();
            let vesper = f.units.iter().position(|u| u.id == "vesper").unwrap();
            let harpy = f.units.iter().position(|u| u.id == "harpy-1").unwrap();
            f.turn_idx = f.order.iter().position(|&u| u == vesper).unwrap();
            f.units[vesper].movement = 30;
            let obj = f.new_obj(
                SpellId::CharmMonster,
                crate::effects::ObjKind::LuringSong { dc: 11 },
                harpy,
                Vec::new(),
                true,
            );
            f.concentration_on(harpy, obj);
            f.apply_lure(vesper, harpy, 11);
        }
        arena.cache_revision = None;
        let st = arena.state();
        let moves: Vec<_> = st["actions"].as_array().unwrap().iter().filter(|a| a["category"] == "move").collect();
        assert_eq!(moves.len(), 1, "lured hero must be offered exactly the forced step toward Harpy");
        assert!(moves[0]["x"].as_i64().unwrap() > 1, "forced step must move toward Harpy");
        assert!(arena.end_turn().is_err(), "end_turn must be blocked while forced lure step remains");
    }

    #[test]
    fn magic_missile_defers_death_burst_until_all_darts_land() {
        let level = open_level(
            vec!["curogana"],
            vec![("steam_mephit-1", "steam_mephit", "Steam Mephit 1")],
            vec![
                Placement { id: "curogana".into(), x: 2, y: 2 },
                Placement { id: "steam_mephit-1".into(), x: 3, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let (curo, mephit) = {
            let f = arena.fight.as_mut().unwrap();
            let c = f.units.iter().position(|u| u.id == "curogana").unwrap();
            let m = f.units.iter().position(|u| u.id == "steam_mephit-1").unwrap();
            f.units[m].hp = 5; // dies by dart 2
            f.turn_idx = f.order.iter().position(|&u| u == c).unwrap();
            f.units[c].action = 1;
            f.units[c].slots[1] = 2;
            (c, m)
        };
        let cast = Cast {
            spell: SpellId::MagicMissile,
            at_level: 1,
            free: false,
            targets: vec![mephit, mephit, mephit],
            multi: false,
            point: None,
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: None,
        };
        arena.fight.as_mut().unwrap().do_spell(curo, &cast);
        let evs = arena.fight.as_mut().unwrap().take_web_events();
        let mm_indices: Vec<usize> = evs.iter().enumerate().filter_map(|(i, e)| {
            matches!(e, crate::web_events::WebEv::AttackOutcome { attack_name, .. } if *attack_name == "spell.magic_missile").then_some(i)
        }).collect();
        let db_idx = evs.iter().position(|e| matches!(e, crate::web_events::WebEv::DeathBurstUse { .. })).expect("DeathBurstUse fired");
        assert_eq!(mm_indices.len(), 3, "all 3 darts emitted");
        assert!(db_idx > *mm_indices.last().unwrap(), "Death Burst must fire AFTER all 3 simultaneous darts: mm={mm_indices:?}, db={db_idx}");
    }

    #[test]
    fn undead_fortitude_logs_once_and_aversion_to_fire_exposed() {
        let level = open_level(
            vec!["curogana"],
            vec![
                ("zombie-1", "zombie", "Zombie 1"),
                ("flesh_golem-1", "flesh_golem", "Flesh Golem 1"),
            ],
            vec![
                Placement { id: "curogana".into(), x: 1, y: 2 },
                Placement { id: "zombie-1".into(), x: 3, y: 2 },
                Placement { id: "flesh_golem-1".into(), x: 5, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        {
            let f = arena.fight.as_mut().unwrap();
            let curo = f.units.iter().position(|u| u.id == "curogana").unwrap();
            let golem = f.units.iter().position(|u| u.id == "flesh_golem-1").unwrap();
            f.take_damage(golem, 4, Dmg::Fire, false, None, Some(curo));
        }
        let evs = arena.fight.as_mut().unwrap().take_web_events();
        arena.process_non_action_events(evs);
        let st = arena.state();
        let golem_u = st["units"].as_array().unwrap().iter().find(|u| u["id"] == "flesh_golem-1").unwrap();
        let conds: Vec<&str> = golem_u["conditions"].as_array().unwrap().iter().filter_map(Value::as_str).collect();
        assert!(conds.contains(&"aversion_to_fire"), "aversion_to_fire must be in conditions: {conds:?}");
        let log_texts: Vec<&str> = st["log"].as_array().unwrap().iter().filter_map(|e| e["text"].as_str()).collect();
        assert!(log_texts.iter().any(|t| t.contains("Aversion to Fire")), "Aversion to Fire log missing: {log_texts:?}");

        // Verify Undead Fortitude logs exactly once (not duplicated)
        let curo = arena.fight.as_ref().unwrap().units.iter().position(|u| u.id == "curogana").unwrap();
        {
            let f = arena.fight.as_mut().unwrap();
            let z = f.units.iter().position(|u| u.id == "zombie-1").unwrap();
            f.emit_web(crate::web_events::WebEv::UndeadFortitude {
                u: z, pos: (3, 2), success: false, roll: "d20(5) + 3 = 8".into(), dc: 17,
            });
        }
        let evs2 = arena.fight.as_mut().unwrap().take_web_events();
        let _ = arena.process_action_events(curo, &Act::Dodge, None, evs2, false);
        let st2 = arena.state();
        let uf_lines: Vec<&str> = st2["log"].as_array().unwrap().iter()
            .filter_map(|e| e["text"].as_str())
            .filter(|t| t.contains("Undead Fortitude"))
            .collect();
        assert_eq!(uf_lines.len(), 1, "Undead Fortitude must log exactly once: {uf_lines:?}");
    }

    #[test]
    fn steady_aim_blocked_after_move_and_withdraw_capped_to_half_speed() {
        let level = open_level(
            vec!["rogue_l5"],
            vec![("goblin_warrior-1", "goblin_warrior", "Goblin 1")],
            vec![
                Placement { id: "rogue_l5".into(), x: 1, y: 2 },
                Placement { id: "goblin_warrior-1".into(), x: 8, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        {
            let f = arena.fight.as_mut().unwrap();
            let rog = f.units.iter().position(|u| u.id == "rogue_l5").unwrap();
            f.turn_idx = f.order.iter().position(|&u| u == rog).unwrap();
            f.units[rog].bonus = 1;
            f.units[rog].movement = 30;
            f.units[rog].movement_used_ft = 0;
            // Before moving: Steady Aim IS offered.
            let mut before = Vec::new();
            f.push_rule28_candidates(rog, &mut before);
            assert!(before.iter().any(|a| matches!(a, Act::SteadyAim)), "Steady Aim offered before moving");
            // Standing up spends movement but is not moving (Natural20 reads p. 62 the same way).
            f.units[rog].add_status(St::Prone);
            f.execute_action_inner(rog, &Act::Stand);
            assert_eq!(f.units[rog].movement, 15);
            let mut stood = Vec::new();
            f.push_rule28_candidates(rog, &mut stood);
            assert!(stood.iter().any(|a| matches!(a, Act::SteadyAim)), "Steady Aim offered after standing up");
            // Move 1 square via commit_move_segment (human WebArena move path) -> Steady Aim MUST vanish.
            f.commit_move_segment(rog, vec![(1, 2), (2, 2)]);
            assert_eq!(f.units[rog].movement_used_ft, 5);
            let mut after = Vec::new();
            f.push_rule28_candidates(rog, &mut after);
            assert!(!after.iter().any(|a| matches!(a, Act::SteadyAim)), "Steady Aim must be blocked after moving");

            // Cunning Strike Withdraw (15 ft = 3 squares max): every destination must be <= 3 squares away.
            f.units[rog].cunning_strike_withdraw_ft = 15;
            let mut w_cands = Vec::new();
            f.push_rule28_candidates(rog, &mut w_cands);
            let w_paths: Vec<&Vec<(i32, i32)>> = w_cands.iter().filter_map(|a| {
                if let Act::CunningStrikeWithdraw(p) = a { Some(p) } else { None }
            }).collect();
            assert!(!w_paths.is_empty(), "Withdraw paths generated");
            let origin = f.units[rog].pos;
            for p in &w_paths {
                let dest = *p.last().unwrap();
                let cheb = (dest.0 - origin.0).abs().max((dest.1 - origin.1).abs());
                assert!(cheb <= 3, "Withdraw dest {dest:?} exceeds 15 ft (3 squares) from {origin:?}");
            }
        }
    }

    #[test]
    fn luring_song_reaches_unconscious_creatures() {
        // SRD 5.2.1 p. 297: "each Humanoid and Giant" in the Emanation, conscious or not.
        let level = open_level(
            vec!["vesper", "curogana"],
            vec![("harpy-1", "harpy", "Harpy 1")],
            vec![
                Placement { id: "vesper".into(), x: 2, y: 2 },
                Placement { id: "curogana".into(), x: 2, y: 3 },
                Placement { id: "harpy-1".into(), x: 6, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let f = arena.fight.as_mut().unwrap();
        let at = |id: &str| f.units.iter().position(|u| u.id == id).unwrap();
        let (vesper, curo, harpy) = (at("vesper"), at("curogana"), at("harpy-1"));
        f.units[vesper].hp = 0;
        f.units[vesper].add_status(St::Unconscious);
        assert_eq!(f.luring_song_targets(harpy), vec![vesper, curo]);
    }

    fn scorching_rays(f: &mut Fight, caster: usize, target: usize) {
        f.do_spell(caster, &crate::spells::Cast {
            spell: crate::content::SpellId::ScorchingRay, at_level: 2, free: false, targets: vec![target; 3], multi: true,
            point: None, mm: None, heightened_target: None, dt: None, cmd: None, hex_ability: None,
        });
    }

    /// Rays resolve one after the other (SRD 5.2.1 p. 159): a wizard with 1 HP who
    /// was hit by the first ray is down and cannot answer the later ones with Shield.
    /// A caster who becomes Incapacitated casts no further ray.
    #[test]
    fn scorching_ray_no_shield_after_the_drop_and_no_ray_from_an_incapacitated_caster() {
        let (mut dropped_first, mut shielded) = (0, 0);
        for seed in 0..60 {
            let level = open_level(
                vec!["curogana", "wizard_l5"],
                vec![("goblin_warrior-1", "goblin_warrior", "Goblin 1")],
                vec![
                    Placement { id: "curogana".into(), x: 2, y: 2 },
                    Placement { id: "wizard_l5".into(), x: 6, y: 2 },
                    Placement { id: "goblin_warrior-1".into(), x: 8, y: 4 },
                ],
            );
            let mut arena = WebArena::new(level, seed, 0, "c".into(), "e".into()).unwrap();
            arena.start().unwrap();
            let f = arena.fight.as_mut().unwrap();
            f.web_human_reactions = false;
            let at = |id: &str| f.units.iter().position(|u| u.id == id).unwrap();
            let (caster, wizard, goblin) = (at("curogana"), at("wizard_l5"), at("goblin_warrior-1"));
            f.units[wizard].hp = 1;
            f.units[wizard].reaction = 1;
            f.web_events = Some(Vec::new());
            scorching_rays(f, caster, wizard);
            let events = f.web_events.take().unwrap();
            let shield = events.iter().any(|e| matches!(e, crate::web_events::WebEv::ShieldCast { .. }));
            let first_hit = events.iter().find_map(|e| match e {
                crate::web_events::WebEv::AttackOutcome { hit, .. } => Some(*hit),
                _ => None,
            });
            shielded += i32::from(shield);
            if first_hit == Some(true) {
                dropped_first += 1;
                assert!(!shield, "seed {seed}: Shield cast by an Unconscious wizard");
            }
            f.units[caster].add_status(St::Stunned);
            let hp = f.units[goblin].hp;
            scorching_rays(f, caster, goblin);
            assert_eq!(f.units[goblin].hp, hp, "seed {seed}: an Incapacitated caster shot a ray");
        }
        assert!(dropped_first > 5 && shielded > 5, "{dropped_first} {shielded}");
    }

    #[test]
    fn neon_r37_large_no_squeeze_around_creatures_on_open_floor() {
        // 10x7 arena with a 1-wide gap at (5,2)..(5,3) and wide open 2x2 floor on rows 4-5.
        let level = LevelInput {
            encounter_id: "squeeze".into(),
            preset_id: "test".into(),
            theme: "ossuary".into(),
            map_name: "squeeze".into(),
            rows: vec![
                "HHHHHHHHHH".into(),
                "H........H".into(),
                "H.HHH.HH.H".into(),
                "H.HHH.HH.H".into(),
                "H........H".into(),
                "H........H".into(),
                "HHHHHHHHHH".into(),
            ],
            scene: json!({}),
            level_view: json!({}),
            heroes: vec!["mara".into()],
            monsters: vec![
                ("ogre-1".into(), "ogre".into(), "Ogre 1".into()),
                ("ogre-2".into(), "ogre".into(), "Ogre 2".into()),
            ],
            suggested_placements: vec![
                Placement { id: "mara".into(), x: 3, y: 5 },
                Placement { id: "ogre-1".into(), x: 4, y: 4 },
                Placement { id: "ogre-2".into(), x: 7, y: 4 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut arena = WebArena::new(level, 1, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let f = arena.fight.as_ref().unwrap();
        let ogre1 = f.units.iter().position(|u| u.id == "ogre-1").unwrap();
        // Open floor (2,4) with opposing hero Mara at (3,5): must NOT squeeze!
        assert!(!f.requires_squeeze(ogre1, (2, 4)), "Enemy on open floor must not trigger squeeze");
        assert!(!f.passable(ogre1, (2, 4)), "Large must not pass through enemy on open floor by squeezing");
        assert!(!f.placeable(ogre1, (2, 4)), "Large must not end squeezed next to enemy on open floor");
        // Open floor (6,4) with allied Ogre 2 at (7,4): must NOT squeeze to overlap ally!
        assert!(!f.requires_squeeze(ogre1, (6, 4)), "Ally on open floor must not trigger squeeze");
        assert!(!f.placeable(ogre1, (6, 4)), "Large must not end squeezed overlapping ally on open floor");
        // Genuine 1-wide terrain gap (5,3): MUST still allow squeezing!
        assert!(f.requires_squeeze(ogre1, (5, 3)), "1-wide wall gap must require squeeze");
        assert!(f.placeable(ogre1, (5, 3)), "1-wide wall gap must remain placeable when squeezing");
    }

    #[test]
    fn neon_r37_ready_attack_flushes_concentration_immediately() {
        let level = open_level(
            vec!["guy"],
            vec![("harpy-1", "harpy", "Harpy 1")],
            vec![
                Placement { id: "guy".into(), x: 3, y: 3 },
                Placement { id: "harpy-1".into(), x: 5, y: 3 },
            ],
        );
        let mut arena = WebArena::new(level, 42, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let f = arena.fight.as_mut().unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let harpy = f.units.iter().position(|u| u.id == "harpy-1").unwrap();
        f.web_human_reactions = false; // auto-release Ready for deterministic check
        // Harpy starts concentrating on Luring Song; Guy readies Greatsword on Harpy entering 5 ft.
        f.units[harpy].action = 1;
        f.execute_action_inner(harpy, &Act::LuringSong);
        assert!(f.units[harpy].concentration.is_some(), "Harpy must be concentrating on Luring Song");
        let gs = f.units[guy].t.attacks.iter().position(|a| a.name.contains("greatsword")).unwrap_or(0);
        f.units[guy].action = 1;
        f.units[guy].reaction = 1;
        f.do_ready(
            guy,
            crate::reactions::ReadyTriggerKind::MovementWithinRange { range_ft: 5 },
            crate::reactions::ReadyPrepared::Attack { atk: gs, target: None },
        );
        // Move Harpy into 5 ft of Guy so Readied Greatsword fires.
        f.units[harpy].movement = 30;
        f.execute_action_inner(harpy, &Act::Move(vec![(5, 3), (4, 3)]));
        assert!(
            f.pending_concentration.is_empty(),
            "Readied attack must flush pending_concentration immediately, not defer to a later turn"
        );
    }

    #[test]
    fn neon_r37_steady_aim_blocked_after_withdraw_and_cunning_strike_on_nick() {
        let level = open_level(
            vec!["rogue_l5", "guy"],
            vec![("skeleton-1", "skeleton", "Skeleton 1")],
            vec![
                Placement { id: "rogue_l5".into(), x: 2, y: 2 },
                Placement { id: "guy".into(), x: 3, y: 3 },
                Placement { id: "skeleton-1".into(), x: 3, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 7, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let rog = arena.fight.as_ref().unwrap().units.iter().position(|u| u.id == "rogue_l5").unwrap();
        let skel = arena.fight.as_ref().unwrap().units.iter().position(|u| u.id == "skeleton-1").unwrap();
        {
            let f = arena.fight.as_mut().unwrap();
            f.turn_idx = f.order.iter().position(|&u| u == rog).unwrap();
            let ss = f.units[rog].t.attacks.iter().position(|a| a.name == "shortsword").unwrap();
            f.units[rog].bonus = 1;
            f.units[rog].movement = 30;
            f.units[rog].movement_used_ft = 0;
            // Simulate missed Shortsword: Sneak Attack unused, two_weapon_atk set so Dagger (Nick) is available.
            f.units[rog].two_weapon_atk = Some(ss);
            f.units[rog].light_extra_attack_used = false;
            f.units[rog].sneak_attack_turn = None;
            f.units[rog].action = 0;
        }
        // Web v40 candidates must offer Cunning Strike variants on Dagger (Nick)!
        arena.cache_revision = None;
        arena.build_candidates();
        assert!(
            arena.candidates.values().any(|c| matches!(
                c.act,
                Act::TwoWeaponAttack { target, nick: true, strike: Some(crate::rogue::CunningStrike::Withdraw), .. }
                    if target == skel
            )),
            "Dagger (Nick) must offer Cunning Strike: Withdraw when Sneak Attack is eligible"
        );
        // After executing Cunning Strike Withdraw move, Steady Aim must be blocked.
        {
            let f = arena.fight.as_mut().unwrap();
            f.units[rog].cunning_strike_withdraw_ft = 15;
            f.do_cunning_strike_withdraw(rog, &[(2, 2), (1, 2)]);
            assert_eq!(f.units[rog].movement_used_ft, 5, "Withdraw must increment movement_used_ft");
            let mut after = Vec::new();
            f.push_rule28_candidates(rog, &mut after);
            assert!(!after.iter().any(|a| matches!(a, Act::SteadyAim)), "Steady Aim must be blocked after Withdraw");
        }
        // Cunning Action Hide (Act::HideBonus) must use Naniya's +10 Stealth Expertise, never +0!
        {
            let f = arena.fight.as_mut().unwrap();
            assert_eq!(f.units[rog].t.stealth_mod, 10, "rogue_l5 must have +10 Stealth Expertise");
            f.units[rog].bonus = 1;
            f.web_events = Some(Vec::new());
            f.execute_action_inner(rog, &Act::HideBonus);
            let hide_total = f.web_events.as_ref().unwrap().iter().find_map(|ev| match ev {
                crate::web_events::WebEv::HideResult { actor, total, .. } if *actor == rog => Some(*total),
                _ => None,
            }).expect("HideResult emitted");
            assert!(hide_total >= 11, "Cunning Action Hide total {hide_total} must include +10 Stealth (min 11)");
        }
    }

    #[test]
    fn neon_r37_ready_ally_attacks_triggers_on_spell_attack_when_target_visible() {
        // Pillar at (4,2)..(4,4) blocks Guy (2,4) from seeing Ilyra (7,5),
        // while Guy stands right next to Ghast 1 at (2,5) and watches Fire Bolt hit it.
        let level = LevelInput {
            encounter_id: "ready_spell".into(),
            preset_id: "test".into(),
            theme: "ossuary".into(),
            map_name: "ready_spell".into(),
            rows: vec![
                "HHHHHHHHHH".into(),
                "H........H".into(),
                "H...H....H".into(),
                "H...H....H".into(),
                "H...H....H".into(),
                "H........H".into(),
                "HHHHHHHHHH".into(),
            ],
            scene: json!({}),
            level_view: json!({}),
            heroes: vec!["guy".into(), "ilyra".into()],
            monsters: vec![("ghast-1".into(), "ghast".into(), "Ghast 1".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 2, y: 4 },
                Placement { id: "ilyra".into(), x: 7, y: 5 },
                Placement { id: "ghast-1".into(), x: 2, y: 5 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut arena = WebArena::new(level, 11, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let f = arena.fight.as_mut().unwrap();
        let guy = f.units.iter().position(|u| u.id == "guy").unwrap();
        let ilyra = f.units.iter().position(|u| u.id == "ilyra").unwrap();
        let ghast = f.units.iter().position(|u| u.id == "ghast-1").unwrap();
        assert!(f.can_see(guy, ghast), "Guy sees adjacent Ghast");
        assert!(f.can_see(ilyra, ghast), "Ilyra sees Ghast along row 5");
        let gs = f.units[guy].t.attacks.iter().position(|a| a.name.contains("greatsword")).unwrap_or(0);
        f.units[guy].action = 1;
        f.units[guy].reaction = 1;
        f.web_human_reactions = true;
        f.do_ready(
            guy,
            crate::reactions::ReadyTriggerKind::AllyAttacks,
            crate::reactions::ReadyPrepared::Attack { atk: gs, target: None },
        );
        // Ilyra casts Fire Bolt on Ghast 1 -> Guy's Ready: Ally attacks must trigger!
        f.units[ilyra].action = 1;
        let cast = crate::spells::Cast {
            spell: SpellId::Firebolt,
            at_level: 0,
            free: false,
            targets: vec![ghast],
            multi: false,
            point: Some(f.units[ghast].pos),
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: None,
        };
        f.execute_action_inner(ilyra, &Act::Spell(Box::new(cast)));
        assert!(
            matches!(
                f.pending_decision.as_ref().map(|d| &d.kind),
                Some(crate::reactions::PendingWindowKind::ReadyTrigger { readier, .. }) if *readier == guy
            ),
            "Guy's Ready: Ally attacks must open when Ilyra casts Fire Bolt at visible adjacent Ghast"
        );
    }

    #[test]
    fn neon_r37_incapacitated_breaks_concentration() {
        let level = open_level(
            vec!["vesper", "elion"],
            vec![("harpy-1", "harpy", "Harpy 1")],
            vec![
                Placement { id: "vesper".into(), x: 2, y: 2 },
                Placement { id: "elion".into(), x: 2, y: 3 },
                Placement { id: "harpy-1".into(), x: 5, y: 2 },
            ],
        );
        let mut arena = WebArena::new(level, 5, 0, "c".into(), "e".into()).unwrap();
        arena.start().unwrap();
        let f = arena.fight.as_mut().unwrap();
        let vesper = f.units.iter().position(|u| u.id == "vesper").unwrap();
        let elion = f.units.iter().position(|u| u.id == "elion").unwrap();
        // Vesper casts Bless on Vesper + Elion (Concentration).
        f.units[vesper].action = 1;
        let cast = crate::spells::Cast {
            spell: SpellId::Bless,
            at_level: 1,
            free: true,
            targets: vec![vesper, elion],
            multi: false,
            point: None,
            mm: None,
            heightened_target: None,
            dt: None,
            cmd: None,
            hex_ability: None,
        };
        f.execute_action_inner(vesper, &Act::Spell(Box::new(cast)));
        assert!(f.units[vesper].concentration.is_some(), "Vesper is concentrating on Bless");
        assert!(f.has_effect(elion, EffKey::Bless), "Elion has Bless");
        // Vesper becomes Incapacitated while at full HP (e.g. from Harpy Luring Song).
        f.web_events = Some(Vec::new());
        f.units[vesper].add_status(St::Incapacitated);
        f.check_incapacitated_concentration_breaks();
        assert!(f.units[vesper].concentration.is_none(), "Incapacitated must immediately break Concentration");
        assert!(!f.has_effect(elion, EffKey::Bless), "Bless must be dismissed from allies when caster is Incapacitated");
        assert!(
            f.web_events.as_ref().unwrap().iter().any(|ev| matches!(
                ev,
                WebEv::ConcentrationLost { caster, spell: SpellId::Bless, reason: "incapacitated" } if *caster == vesper
            )),
            "ConcentrationLost(incapacitated) event must be emitted"
        );
    }

    /// Command must bind a monster whichever AI plays it (SRD 5.2.1 p. 116). The tactical
    /// AIs used to ignore it: the log said "must obey" and the monster attacked anyway.
    #[test]
    fn command_binds_native_and_tactical_monsters_for_all_five_words() {
        use crate::reactions::CommandWord;
        for ai in ["native", "tactical", "tactical_preview"] {
            for word in CommandWord::ALL {
                let mut seed = 0;
                let (mut arena, ids) = loop {
                    seed += 1;
                    assert!(seed < 60, "{ai} {word:?}: no seed fails the save");
                    let level = open_level(
                        vec!["curogana", "guy"],
                        vec![("ghoul-1", "ghoul", "Ghoul 1")],
                        vec![
                            Placement { id: "curogana".into(), x: 1, y: 2 },
                            Placement { id: "guy".into(), x: 6, y: 2 },
                            Placement { id: "ghoul-1".into(), x: 5, y: 2 },
                        ],
                    );
                    let mut arena = WebArena::new(level, seed, 0, "c".into(), "e".into()).unwrap();
                    arena.set_monster_ai(ai).unwrap();
                    arena.start().unwrap();
                    let f = arena.fight.as_mut().unwrap();
                    let at = |id: &str| f.units.iter().position(|u| u.id == id).unwrap();
                    let ids = (at("curogana"), at("guy"), at("ghoul-1"));
                    f.order = vec![ids.0, ids.2, ids.1];
                    f.turn_idx = 0;
                    f.units[ids.0].action = 1;
                    // no Opportunity Attack prompt from Guy
                    f.units[ids.1].reaction = 0;
                    let cast = crate::spells::Cast {
                        spell: SpellId::Command, at_level: 1, free: false, targets: vec![ids.2], multi: false,
                        point: None, mm: None, heightened_target: None, dt: None, cmd: Some(word), hex_ability: None,
                    };
                    f.execute_action_inner(ids.0, &Act::Spell(Box::new(cast)));
                    if f.commanded(ids.2) {
                        break (arena, ids);
                    }
                };
                arena.cache_revision = None;
                arena.end_turn().unwrap();
                let f = arena.fight.as_ref().unwrap();
                assert_eq!(f.current(), ids.2, "{ai} {word:?}: the ghoul is up");
                let (pos, guy_hp, far) = (f.units[ids.2].pos, f.units[ids.1].hp, f.dist(ids.0, ids.2));
                let st = arena.advance(false).unwrap();
                let logs: Vec<&str> = st["log"].as_array().unwrap().iter().filter_map(|l| l["text"].as_str()).collect();
                let f = arena.fight.as_ref().unwrap();
                assert_eq!(f.units[ids.1].hp, guy_hp, "{ai} {word:?}: the ghoul attacked: {logs:?}");
                assert!(
                    !logs.iter().any(|l| l.contains("Bite") || l.contains("Claw")),
                    "{ai} {word:?}: the ghoul attacked: {logs:?}"
                );
                let now = f.dist(ids.0, ids.2);
                match word {
                    CommandWord::Approach => assert_eq!(now, 1, "{ai}: Approach ends within 5 ft of the caster"),
                    CommandWord::Flee => assert!(now > far, "{ai}: Flee moves away ({far} -> {now})"),
                    CommandWord::Halt | CommandWord::Drop | CommandWord::Grovel => {
                        assert_eq!(f.units[ids.2].pos, pos, "{ai} {word:?}: no movement");
                        assert_eq!(f.units[ids.2].has(St::Prone), word == CommandWord::Grovel, "{ai} {word:?}");
                        assert!(logs.iter().any(|l| l.contains("obeys Command")), "{ai} {word:?}: {logs:?}");
                    }
                }
            }
        }
    }

    fn commanded_ghoul(rows: &[&str], ghoul: Pos, word: crate::reactions::CommandWord, own_turn: bool) -> Fight {
        let grid = std::sync::Arc::new(crate::map::Grid::from_rows(rows).unwrap());
        let ids: Vec<String> = vec!["curogana".into(), "ghoul-1".into()];
        let placements = [
            Placement { id: "curogana".into(), x: 2, y: 2 },
            Placement { id: "ghoul-1".into(), x: ghoul.0, y: ghoul.1 },
        ];
        for seed in 1..60 {
            let trace = crate::trace::Trace::free(seed);
            let mut f = Fight::on_map(crate::content::ContentPool::global(), grid.clone(), &ids, &placements, 50, trace).unwrap();
            f.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
            f.start();
            f.order = vec![0, 1];
            f.turn_idx = 0;
            if own_turn {
                f.arena_end_turn();
            }
            f.units[0].action = 1;
            let cast = crate::spells::Cast {
                spell: SpellId::Command, at_level: 1, free: false, targets: vec![1], multi: false,
                point: None, mm: None, heightened_target: None, dt: None, cmd: Some(word), hex_ability: None,
            };
            f.execute_action_inner(0, &Act::Spell(Box::new(cast)));
            if f.commanded(1) {
                return f;
            }
        }
        panic!("no seed fails the save");
    }

    /// "The shortest and most direct route" (SRD 5.2.1 p. 116): around the wall, where the
    /// squares straight towards the caster are a dead end.
    #[test]
    fn command_approach_walks_around_a_wall() {
        let rows = ["HHHHHHHHH", "H...H...H", "H...H...H", "H...H...H", "H.......H", "HHHHHHHHH"];
        let mut f = commanded_ghoul(&rows, (5, 1), crate::reactions::CommandWord::Approach, false);
        f.arena_end_turn();
        for _ in 0..8 {
            let Some(act) = f.move_for(1) else { break };
            f.execute_action_inner(1, &act);
        }
        assert_eq!(f.dist(0, 1), 1, "ghoul at {:?}", f.units[1].pos);
    }

    /// A Command received during the creature's own turn binds its next one (SRD 5.2.1 p. 116).
    #[test]
    fn command_on_its_own_turn_binds_the_next_turn() {
        let rows = ["HHHHHHHHH", "H.......H", "H.......H", "H.......H", "HHHHHHHHH"];
        let mut f = commanded_ghoul(&rows, (6, 2), crate::reactions::CommandWord::Halt, true);
        assert!(f.move_for(1).is_some(), "the current turn goes on");
        f.arena_end_turn();
        assert!(f.commanded(1));
        f.arena_end_turn();
        assert_eq!(f.current(), 1);
        assert!(f.move_for(1).is_none(), "the next turn is lost");
    }

    fn plain_fight(rows: &[&str], units: &[(&str, i32, i32)], seed: u64) -> Fight {
        let grid = std::sync::Arc::new(crate::map::Grid::from_rows(rows).unwrap());
        let ids: Vec<String> = units.iter().map(|u| u.0.to_string()).collect();
        let places: Vec<Placement> = units.iter().map(|&(id, x, y)| Placement { id: id.into(), x, y }).collect();
        let trace = crate::trace::Trace::free(seed);
        let mut f = Fight::on_map(crate::content::ContentPool::global(), grid, &ids, &places, 50, trace).unwrap();
        f.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
        f.start();
        f.order = (0..units.len()).collect();
        f.turn_idx = 0;
        f.units[0].action = 1;
        f.units[0].bonus = 1;
        f
    }

    fn cast_at(f: &mut Fight, u: usize, spell: SpellId, at_level: i32, targets: Vec<usize>) {
        f.units[u].action = 1;
        f.units[u].bonus = 1;
        let cast = crate::spells::Cast {
            spell, at_level: at_level as _, free: false, multi: targets.len() > 1, targets, point: None, mm: None,
            heightened_target: None, dt: None, cmd: None, hex_ability: None,
        };
        f.execute_action_inner(u, &Act::Spell(Box::new(cast)));
    }

    const ROOM: [&str; 5] = ["HHHHHHHHHHHH", "H..........H", "H..........H", "H..........H", "HHHHHHHHHHHH"];

    /// "An attack roll or a damaging spell" (SRD 5.2.1 p. 159): the caster saves, and a
    /// failure loses the spell. Command deals no damage, so Sanctuary does not stop it.
    #[test]
    fn sanctuary_wards_against_damaging_spells_only() {
        let (mut lost, mut landed, mut commanded) = (0, 0, 0);
        for seed in 1..60 {
            let mut f = plain_fight(&ROOM, &[("elion", 2, 2), ("curogana", 3, 2), ("ghoul-1", 8, 2)], seed);
            f.units[0].team = f.units[2].team; // Elion guards the ghoul
            cast_at(&mut f, 0, SpellId::Sanctuary, 1, vec![2]);
            assert!(f.has_effect(2, crate::effects::EffKey::TargetingWard));
            let mut command = f.clone();
            let (hp, slots) = (f.units[2].hp, f.units[1].slots[1]);
            cast_at(&mut f, 1, SpellId::MagicMissile, 1, vec![2, 2, 2]);
            assert_eq!(f.units[1].slots[1], slots - 1, "the slot is spent either way");
            if f.units[2].hp < hp { landed += 1 } else { lost += 1 }
            command.units[1].last_slot_turn = None;
            let cast = crate::spells::Cast {
                spell: SpellId::Command, at_level: 1, free: false, targets: vec![2], multi: false, point: None, mm: None,
                heightened_target: None, dt: None, cmd: Some(crate::reactions::CommandWord::Halt), hex_ability: None,
            };
            command.units[1].action = 1;
            command.execute_action_inner(1, &Act::Spell(Box::new(cast)));
            commanded += i32::from(command.commanded(2));
        }
        assert!(lost > 5 && landed > 5, "lost {lost}, landed {landed}");
        assert!(commanded > lost / 2 + 5, "Command ignores the ward: {commanded}");
    }

    /// An Opportunity Attack needs sight of the mover where it leaves the reach (SRD 5.2.1 p. 185).
    #[test]
    fn no_opportunity_attack_on_a_mover_unseen_in_the_dark() {
        let dark = ["HHHHHHHHHHHH", "HDDDDDDDDDDH", "HDDDDDDDDDDH", "HDDDDDDDDDDH", "HHHHHHHHHHHH"];
        for (rows, attacks) in [(&ROOM, 1), (&dark, 0)] {
            // Guy is human: no Darkvision
            let f = plain_fight(rows, &[("skeleton-1", 4, 2), ("guy", 3, 2)], 4);
            assert_eq!(f.opportunity_attacks(0, &[(4, 2), (5, 2)]).len(), attacks);
        }
    }

    /// One spell slot per turn (SRD 5.2.1 p. 105), Reactions on the own turn included.
    #[test]
    fn no_hellish_rebuke_after_a_slot_was_spent_this_turn() {
        for spent in [false, true] {
            let mut f = plain_fight(&ROOM, &[("cassian_l5", 3, 2), ("ogre-1", 5, 2)], 4);
            let slots = f.units[0].slots.iter().sum::<i32>();
            f.units[0].last_slot_turn = spent.then_some((f.round, f.turn_idx));
            f.r36_try_hellish_rebuke(0, 1);
            assert_eq!(f.units[0].slots.iter().sum::<i32>(), slots - i32::from(!spent), "spent: {spent}");
        }
    }

    /// Aid raises the Hit Point maximum of any creature (SRD 5.2.1 p. 107), not only of heroes.
    #[test]
    fn aid_raises_the_maximum_of_an_npc_ally() {
        let mut f = plain_fight(&ROOM, &[("cleric_l5", 3, 2), ("wolf-1", 5, 2)], 4);
        f.units[1].team = f.units[0].team;
        let (hp, max) = (f.units[1].hp, f.max_hp_of(1));
        cast_at(&mut f, 0, SpellId::Aid, 2, vec![1]);
        assert_eq!((f.units[1].hp, f.max_hp_of(1)), (hp + 5, max + 5));
    }
}

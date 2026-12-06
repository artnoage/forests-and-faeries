use crate::content::{Ability, ContentPool, SpellId};
use crate::map::{Grid, Pos};
use crate::tape::{Ev, Placement};
use crate::trace::Trace;
use super::*;

mod srd_level_tests {
    use super::*;

    fn fight(rows: &[&str], roster: &[(&str, Pos)]) -> Fight {
        let units = roster.iter().map(|(id, _)| id.to_string()).collect::<Vec<_>>();
        let places = roster.iter().map(|&(id, (x, y))| Placement { id: id.into(), x, y }).collect::<Vec<_>>();
        let mut f = Fight::on_map(ContentPool::global(), Grid::shared(rows).unwrap(), &units, &places, 30, Trace::recording(17)).unwrap();
        f.order = (0..units.len()).collect();
        f
    }

    #[test]
    fn blessed_death_saves_keep_the_natural_faces_and_legacy_draws() {
        use crate::effects::{EffKey, ObjKind};
        use crate::tape::{DrawVal, Ev};
        for (version, face, bonus, cursed, saves, fails, hp) in [
            (13, 8, Some(2), false, 1, 0, 0), (13, 5, Some(4), false, 0, 1, 0),
            (13, 1, Some(4), false, 0, 2, 0), (13, 20, Some(1), false, 0, 0, 1),
            (13, 20, Some(1), true, 1, 0, 0), (12, 8, None, false, 0, 1, 0),
        ] {
            let mut f = fight(&["....."], &[("guy", (0,0)), ("elion", (1,0))]);
            f.set_rule_version(version);
            f.units[0].hp = 0;
            f.make_unconscious(0);
            f.units[0].cursed = cursed;
            let obj = f.new_obj(SpellId::Bless, ObjKind::Spell, 1, vec![0], false);
            f.register_effect(0, EffKey::Bless, obj, None);
            let draw = |tag: &str, sides, value| Ev::Draw {
                who: "guy".into(), tag: tag.into(), sides, mode: "n".into(), v: DrawVal::One(value), expr: None,
            };
            let mut draws = vec![draw("death_saving_throw", 20, face)];
            if let Some(value) = bonus { draws.push(draw("bless", 4, value)); }
            f.trace = Trace::web_replay_draws(draws);
            f.death_saving_throw(0);
            assert_eq!((f.units[0].death_saves, f.units[0].death_fails, f.units[0].hp), (saves, fails, hp));
            assert_eq!(f.trace.remaining(), 0);
        }
    }

    #[test]
    fn dodge_is_lost_on_knockout_even_if_healed_before_the_next_turn() {
        for version in [12, 13] {
            let mut f = fight(&["....."], &[("guy", (0,0)), ("elion", (1,0))]);
            f.set_rule_version(version);
            f.units[0].dodge = true;
            f.units[0].hp = 0;
            f.make_unconscious(0);
            f.heal(0, 5);
            assert_eq!(f.benefits_from_dodge(0), version == 12);
        }
    }

    #[test]
    fn dodge_ends_when_grappled_in_rule_19_but_persists_in_rules_17_and_18() {
        use crate::trace::RollMode;
        for version in [17, 18, 19] {
            let mut f = fight(
                &["......"],
                &[("guy", (2, 0)), ("bugbear_warrior-1", (1, 0)), ("bugbear_warrior-2", (3, 0))],
            );
            f.set_rule_version(version);
            f.units[0].action = 1;
            f.execute_action(0, &Act::Dodge);
            assert!(f.units[0].dodge && f.benefits_from_dodge(0));

            // Before being grappled, Bugbear 1's Grab attack roll still has Disadvantage
            // in all versions (17, 18, 19).
            let grab_idx = f.units[1].t.attacks.iter().position(|a| a.name == "grab").unwrap();
            let (adv0, dis0) = f.advantage(1, 0, &f.units[1].t.attacks[grab_idx]);
            assert_eq!(Fight::mode_of(adv0, dis0), RollMode::Disadvantage);

            // Grab hits: force a hit roll (d20d [17, 12] -> 12+4=16 >= AC 16) + 2d6 damage [3, 3]
            f.trace = Trace::web_replay_draws(vec![
                crate::tape::Ev::Draw {
                    who: "bugbear_warrior-1".into(),
                    tag: "attack".into(),
                    sides: 20,
                    mode: "d".into(),
                    v: crate::tape::DrawVal::Two([17, 12]),
                    expr: None,
                },
                crate::tape::Ev::Draw {
                    who: "bugbear_warrior-1".into(),
                    tag: "damage".into(),
                    sides: 6,
                    mode: "n".into(),
                    v: crate::tape::DrawVal::One(3),
                    expr: None,
                },
                crate::tape::Ev::Draw {
                    who: "bugbear_warrior-1".into(),
                    tag: "damage".into(),
                    sides: 6,
                    mode: "n".into(),
                    v: crate::tape::DrawVal::One(3),
                    expr: None,
                },
            ]);
            f.units[1].action = 1;
            f.execute_action(1, &Act::Attack { atk: grab_idx, target: 0, reaction: false });
            assert_eq!(f.trace.remaining(), 0);
            assert!(f.units[0].is_grappled());

            // In rule 19, Grappled sets Speed to 0 so Dodge is lost immediately;
            // in rules 17 and 18, Dodge persists byte-identically.
            let expect_dodge = version < 19;
            assert_eq!(f.units[0].dodge, expect_dodge, "version {version} dodge status");
            assert_eq!(f.benefits_from_dodge(0), expect_dodge, "version {version} benefits_from_dodge");

            // Bugbear 2's follow-up attack rolls Normal in v19 and Disadvantage in v17/v18.
            let (adv2, dis2) = f.advantage(2, 0, &f.units[2].t.attacks[grab_idx]);
            assert_eq!(
                Fight::mode_of(adv2, dis2),
                if expect_dodge { RollMode::Disadvantage } else { RollMode::Normal },
                "version {version} follow-up attack roll mode"
            );

            // Releasing the grapple does not restore Dodge once lost in rule 19.
            f.release_grapple(1, 0);
            assert!(!f.units[0].is_grappled());
            assert_eq!(f.units[0].dodge, expect_dodge, "version {version} after release");
            assert_eq!(f.benefits_from_dodge(0), expect_dodge, "version {version} benefits after release");
        }
    }

    #[test]
    fn specter_crosses_enemies_and_walls_pays_only_inside_a_wall_at_turn_end() {
        let mut f = fight(&[".....", "..H..", "....."], &[("specter-1", (0,1)), ("elion", (1,1))]);
        let path = [(0,1), (1,1), (2,1), (3,1)];
        assert!(f.passable(0, (1,1)) && !f.placeable(0, (1,1)));
        assert!(!f.passable(0, (-1,1)));
        assert_eq!(f.compute_actual_moves(0, &path, 5), (path.to_vec(), 0));
        assert_eq!(f.compute_actual_moves(0, &path, 4).0, path[..3]);
        let before = f.units[0].hp;
        f.move_to(0, (2,1));
        assert_eq!(f.units[0].hp, before);
        f.web_events = Some(Vec::new());
        f.battle_end_turn();
        let damage = before - f.units[0].hp;
        assert!((1..=10).contains(&damage));
        assert!(f.take_web_events().iter().any(|ev| matches!(ev,
            crate::web_events::WebEv::IncorporealDamage { target: 0, roll, applied, .. }
            if *roll == damage && *applied == damage)));
        let after = f.units[0].hp;
        f.move_to(0, (3,1));
        f.battle_end_turn();
        assert_eq!(f.units[0].hp, after);
    }

    #[test]
    fn shadow_stealth_uses_the_current_square_and_spends_the_bonus_action() {
        let mut f = fight(&[".dD.."], &[("shadow-1", (0,0)), ("guy", (4,0))]);
        f.units[0].bonus = 1;
        let start = 4 * f.grid.cells();
        assert_eq!(&f.grid.static_planes()[start..start + 5], &[2, 1, 0, 2, 2]);
        assert!(!f.available_moves(0).contains(&Act::HideBonus));
        f.move_to(0, (1,0));
        assert!(f.available_moves(0).contains(&Act::HideBonus));
        f.move_to(0, (2,0));
        assert!(f.available_moves(0).contains(&Act::HideBonus));
        assert!(!f.can_see(1, 0));
        f.execute_action(0, &Act::HideBonus);
        assert_eq!(f.units[0].bonus, 0);
        assert!(!f.available_moves(0).contains(&Act::HideBonus));
    }

    #[test]
    fn rule31_codex_hold1_grade4_vetoes_quadrant_across_all_13_maps() {
        use std::path::Path;
        let maps_dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("../game/maps");
        let mut map_count = 0usize;
        let mut violations = 0usize;
        let mut bell_rows: Vec<String> = Vec::new();
        let mut tall_rows: Vec<String> = Vec::new();
        for entry in std::fs::read_dir(&maps_dir).expect("game/maps exists") {
            let path = entry.unwrap().path();
            if path.extension().and_then(|s| s.to_str()) != Some("json") { continue; }
            let doc: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
            let rows: Vec<String> = doc["map"]["rows"].as_array().unwrap().iter().map(|v| v.as_str().unwrap().to_string()).collect();
            if path.file_name().unwrap() == "bell_court.json" { bell_rows = rows.clone(); }
            else if path.file_name().unwrap() == "tall_ledges.json" { tall_rows = rows.clone(); }
            let row_refs: Vec<&str> = rows.iter().map(|s| s.as_str()).collect();
            let floors: Vec<(i32, i32)> = rows.iter().enumerate().flat_map(|(y, r)| {
                r.chars().enumerate().filter(|&(_, ch)| ch != 'H').map(move |(x, _)| (x as i32, y as i32))
            }).collect();
            let f = fight(&row_refs, &[("guy", floors[0]), ("goblin_warrior-1", floors[1])]);
            for &a in &floors {
                for &b in &floors {
                    if a == b { continue; }
                    if f.grid.corner_wall_grade(a, b) == 4 {
                        if f.partial_wall_sight(a, b) || f.clear_sight(a, b) || f.clear_effect(a, b) {
                            violations += 1;
                        }
                    }
                }
            }
            map_count += 1;
        }
        assert!(map_count >= 13, "expected >= 13 public maps, got {map_count}");
        assert_eq!(violations, 0, "found {violations} grade-4 Total Cover leaks across {map_count} maps");

        // Bell Court (1,4)->(7,5) masks 3/3; (1,1)->(4,9) masks 15/13
        let bell_refs: Vec<&str> = bell_rows.iter().map(|s| s.as_str()).collect();
        let f_bell = fight(&bell_refs, &[("vesper_l1", (1, 4)), ("ghoul-1", (7, 5))]);
        assert_eq!(f_bell.grid.corner_wall_grade((1, 4), (7, 5)), 4);
        assert_eq!(f_bell.grid.wall_cover_mask((1, 4), (7, 5)), 3);
        assert_eq!(f_bell.grid.wall_cover_mask((7, 5), (1, 4)), 3);
        assert!(!f_bell.can_see(0, 1) && !f_bell.can_see(1, 0));
        assert!(!f_bell.partial_wall_sight((1, 4), (7, 5)));
        assert!(!f_bell.clear_sight((1, 4), (7, 5)) && !f_bell.clear_effect((1, 4), (7, 5)));
        assert_eq!(f_bell.cover_bonus_between(0, 1), 0);
        assert_eq!(f_bell.known_point_cover((1, 4), 1, 0), 0);
        assert!(!f_bell.sees_hider_clearly(0, 1));
        assert!(!f_bell.clear_sight((1, 1), (4, 9)) && !f_bell.clear_sight((4, 9), (1, 1)));
        assert!(!f_bell.clear_effect((1, 1), (4, 9)) && !f_bell.clear_effect((4, 9), (1, 1)));

        // Tall Ledges (11,1)->(6,8) masks 15/7
        let tall_refs: Vec<&str> = tall_rows.iter().map(|s| s.as_str()).collect();
        let f_tall = fight(&tall_refs, &[("vesper_l1", (11, 1)), ("ghoul-1", (6, 8))]);
        assert_eq!(f_tall.grid.corner_wall_grade((11, 1), (6, 8)), 4);
        assert!(!f_tall.clear_sight((11, 1), (6, 8)) && !f_tall.clear_sight((6, 8), (11, 1)));
        assert!(!f_tall.clear_effect((11, 1), (6, 8)) && !f_tall.clear_effect((6, 8), (11, 1)));
    }

    #[test]
    fn a_partial_wall_opening_has_reciprocal_sight() {
        let a = (2, 5);
        let b = (0, 0);
        let mut f = fight(&["...", "H..", "H..", "..H", "...", "H.."], &[("guy", a), ("mummy-1", b)]);
        assert!(!f.grid.los(a, b));
        assert!(f.can_see(0, 1) && f.can_see(1, 0));
        assert!(f.clear_effect(a, b) && !f.clear_effect(b, a));
        assert_eq!(f.cover_bonus_from(b, 0), 2);
        assert_eq!(f.known_point_cover(a, 1, 0), 5);
        assert_eq!(f.known_point_cover(b, 0, 0), 0);
        f.set_rule_version(10);
        assert_eq!(f.cover_bonus_from(b, 0), 5);
        f.set_rule_version(9);
        assert!(f.can_see(0, 1));
        assert!(!f.can_see(1, 0));
    }

    #[test]
    fn cover_from_creatures_and_wall_edges_uses_the_effect_origin() {
        let mut f = fight(&["....."; 5], &[("guy",(0,2)), ("goblin_warrior-1",(2,2)), ("specter-1",(4,2))]);
        assert_eq!(f.cover_bonus_from((0,2), 2), 2);
        assert_eq!(f.attack_ac((0,2), 2), f.armor_class(2) + 2);
        assert_eq!(f.save_cover((0,2), 2, Ability::Dex), 2);
        assert_eq!(f.save_cover((0,2), 2, Ability::Con), 0);
        assert_eq!(f.cover_bonus_from((3,2), 2), 0);
        assert_eq!(f.known_cover((0,2), 2, 1 << 1), 0);
        f.units[1].hp = 0;
        f.units[1].add_status(St::Dead);
        assert_eq!(f.cover_bonus_from((0,2), 2), 0);
        let mut edge = fight(&[".....","..H..",".....",".....","....."], &[("guy",(0,0)),("shadow-1",(4,1))]);
        assert!(edge.clear_effect((0,0), (4,1)));
        assert_eq!(edge.cover_bonus_from((0,0), 1), 2);
        assert_eq!(edge.point_save_cover((0,0), 1, Ability::Dex), 2);
        edge.move_to(1, (4,0));
        assert!(edge.clear_effect((0,1), (4,0)));
        assert_eq!(edge.cover_bonus_from((0,1), 1), 2);
        assert_eq!(edge.point_save_cover((0,1), 1, Ability::Dex), 5);
        assert!(!edge.clear_effect((0,1), (4,1)));
    }

    #[test]
    fn best_corner_clears_diagonal_figures_and_one_wall_but_not_two_walls() {
        let src = (1, 1);
        let dst = (2, 2);
        let mut f = fight(&["...."; 4], &[("mara", src), ("goblin_boss-1", dst),
            ("guy", (1, 2)), ("animated_armor-1", (2, 1))]);
        assert_eq!(f.known_point_cover(src, 1, 0), 2);
        assert_eq!(f.attack_ac(src, 1), f.armor_class(1));
        f.set_rule_version(10);
        assert_eq!(f.attack_ac(src, 1), f.armor_class(1) + 2);

        for (side, visible) in [("....", true), (".H..", false)] {
            let f = fight(&["....", "..H.", side, "...."], &[("mara", src), ("goblin_boss-1", dst)]);
            assert_eq!(f.clear_sight(src, dst), visible);
            assert_eq!(f.clear_sight(dst, src), visible);
            assert_eq!(f.grid.corner_wall_grade(src, dst), if visible { 0 } else { 4 });
        }
    }

    #[test]
    fn skeleton_shortbow_uses_best_corner_for_remembered_squares() {
        for (origin, target, wall_row, grade) in [
            ((1, 9), (13, 10), "..H............", 2),
            ((1, 10), (14, 9), "...........H.H.", 3),
            ((1, 9), (13, 9), "..H............", 4),
            ((1, 9), (13, 9), ".............H.", 4),
        ] {
            let mut rows = ["..............."; 11];
            rows[9] = wall_row;
            let mut f = fight(&rows, &[("skeleton-1", origin), ("guy", (0, 0))]);
            f.units[0].action = 1;
            f.units[0].unseen.push((1, target, f.round));
            f.units[1].hidden_stealth = Some(40);
            f.units[1].add_status(St::Hidden);
            assert_eq!(f.grid.corner_wall_grade(origin, target), grade);
            for version in [14, 15] {
                f.set_rule_version(version);
                let moves = f.available_moves(0);
                let shortbow = moves.iter().any(|a| matches!(a, Act::BlindAttack { atk, square, heard: false }
                    if f.units[0].t.attacks[*atk].name == "shortbow" && *square == target));
                assert_eq!(shortbow, version >= 15 && grade < 4, "v{version} {origin:?} -> {target:?}");
            }
        }
    }

    #[test]
    fn either_movers_exposed_step_ends_hide_even_if_both_endpoints_are_protected() {
        let rows = [".......", ".......", ".HH.HH.", ".......", "......."];
        let path = [(1,3), (2,3), (3,3), (4,3), (5,3)];
        for (goblin, hero, mover) in [((1,3), (3,0), 0), ((3,0), (1,3), 1)] {
            let mut f = fight(&rows, &[("goblin_boss-1", goblin), ("guy", hero)]);
            assert!(!f.sees_hider_clearly(1, 0));
            f.units[0].hidden_stealth = Some(40);
            f.units[0].add_status(St::Hidden);
            f.units[mover].movement = 30;
            f.web_events = Some(Vec::new());
            f.commit_move_segment(mover, path.to_vec());
            assert_eq!(f.units[mover].pos, (5,3));
            assert!(!f.sees_hider_clearly(1, 0));
            assert!(!f.units[0].hidden());
            use crate::web_events::WebEv;
            let events = f.take_web_events();
            assert!(matches!(events.as_slice(), [WebEv::MoveExecuted { u, .. }, WebEv::HiddenFound { target: 0 }] if *u == mover));
        }
        let mut f = fight(&rows, &[("goblin_boss-1", (2,3)), ("guy", (3,0))]);
        assert!(f.can_see(1, 0));
        assert_eq!(f.cover_bonus_from((3,0), 0), 5);
        assert!(!f.sees_hider_clearly(1, 0));
        f.units[0].hidden_stealth = Some(40);
        f.set_rule_version(10);
        f.move_to(0, (3,3));
        assert!(f.units[0].hidden());
    }

    #[test]
    fn redirect_on_a_miss_can_be_declined_or_chosen() {
        let mut f = fight(&["....."; 3], &[("mara", (1, 1)), ("goblin_boss-1", (2, 1)), ("goblin_minion-1", (3, 1))]);
        let origin = f.units[0].pos;
        f.set_rule_version(11);
        assert_eq!(f.redirect_window(0, 1, 10, 15, true, origin), None);
        assert!(f.trace.recorded().is_empty());

        f.set_rule_version(CURRENT_RULE_VERSION);
        assert_eq!(f.redirect_window(0, 1, 1, 25, false, origin), None);
        assert!(matches!(f.trace.recorded().as_slice(), [Ev::Dec { cands, chosen, .. }]
            if cands == &["redirect_attack:>goblin_minion-1:reaction"] && chosen == "none"));
        assert_eq!(f.units[1].reaction, 1);

        f.prefer.push("goblin_boss:redirect_attack".into());
        assert_eq!(f.redirect_window(0, 1, 10, 15, true, origin), Some(2));
        assert_eq!((f.units[1].pos, f.units[2].pos), ((3, 1), (2, 1)));
        assert_eq!(f.units[1].reaction, 0);
    }

    #[test]
    fn spiritual_weapon_previews_the_square_it_will_strike_from() {
        use crate::effects::ObjKind;
        let mut f = fight(&["HHHHHHH", ".......", "HHHHHHH"], &[("elion", (0, 1)), ("animated_armor-1", (5, 1))]);
        let force = f.new_obj(SpellId::SpiritualWeapon, ObjKind::Force {
            level: 2, pos: (1, 1), modifier: 3, cast_turn: (-1, 0), last_attack_turn: None, expires_at: 1000,
        }, 0, Vec::new(), true);
        f.set_rule_version(11);
        assert_eq!(f.force_attack_origin(0, 1, Some(force)), (1, 1));
        f.set_rule_version(CURRENT_RULE_VERSION);
        assert_eq!(f.force_attack_origin(0, 1, Some(force)), (4, 1));
        assert!(matches!(f.objs[force as usize].kind, ObjKind::Force { pos: (1, 1), .. }));
        f.move_to(1, (2, 1));
        assert_eq!(f.force_attack_origin(0, 1, Some(force)), (1, 1));
    }

    #[test]
    fn turned_specter_crosses_walls_to_retreat_without_ending_on_one() {
        let mut f = fight(&["..H..H", "..H.HH", "..H.HH", "....HH"], &[("specter-1", (1,0)), ("elion", (0,0))]);
        f.units[0].turned_by.push((1, 60, true));
        f.units[0].add_status(St::Incapacitated);
        f.units[0].movement = 50;
        let path = f.flee_step(0).unwrap();
        assert_eq!(path, [(1,0), (2,0), (3,0), (4,0)]);
        f.commit_move_segment(0, path);
        assert!(f.units[0].movement >= 10);
        assert!(f.flee_step(0).is_none());
        let hp = f.units[0].hp;
        f.battle_end_turn();
        assert_eq!(f.units[0].hp, hp);
        assert!(f.is_turned(0));
        f.move_to(0, (5,0));
        f.battle_end_turn();
        assert!((1..=10).contains(&(hp - f.units[0].hp)));
        assert!(!f.is_turned(0));

        let mut f = fight(&["....H", "....."], &[("specter-1", (3,0)), ("elion", (0,0))]);
        f.move_to(0, (4,0));
        f.units[0].turned_by.push((1, 60, true));
        f.units[0].movement = 5;
        assert_eq!(f.flee_step(0).as_deref(), Some([(4,0), (4,1)].as_slice()));
    }

    #[test]
    fn spell_payments_and_dc_keep_their_source() {
        let mut f = fight(&["....."], &[("curogana",(0,0)), ("zombie-1",(3,0))]);
        f.units[0].action = 1;
        f.units[0].innate_until = Some(60);
        assert_eq!(f.spell_dc_for(0, SpellId::AcidSplash), f.spell_dc(0) + 1);
        assert_eq!(f.spell_dc_for(0, SpellId::Command), f.spell_dc(0) + 1);
        assert_eq!(f.spell_dc_for(0, SpellId::SacredFlame), f.spell_dc(0));
        let choices = |f: &mut Fight| {
            let mut acts = Vec::new();
            f.human_spell_candidates(0, &mut acts);
            acts.into_iter().filter_map(|a| match a {
                Act::Spell(c) if c.spell == SpellId::MagicMissile && c.mm.is_none() => Some((c.at_level,c.free,c.targets.len())),
                _ => None,
            }).collect::<std::collections::BTreeSet<_>>()
        };
        assert_eq!(choices(&mut f), [(1,true,3),(1,false,3),(2,false,4)].into_iter().collect());
        f.units[0].last_slot_turn = Some((f.round, f.turn_idx));
        assert_eq!(choices(&mut f), [(1,true,3)].into_iter().collect());
    }

    #[test]
    fn multisquare_ogre_and_owlbear_rules_and_pins() {
        use crate::batch::{natural20_commit_for_rule_version, DEFAULT_BATCH_RULE_VERSION, NATURAL20_COMMIT_RULE_17, NATURAL20_COMMIT_RULE_18_19};
        let pool = ContentPool::global();
        let ogre_t = pool.template(pool.tid("ogre").expect("ogre loaded"));
        let owlbear_t = pool.template(pool.tid("owlbear").expect("owlbear loaded"));
        assert_eq!(ogre_t.token_size, 2);
        assert_eq!(ogre_t.climb_speed, 0);
        assert_eq!(ogre_t.max_hp, 68);
        assert_eq!(ogre_t.ac, 11);
        assert_eq!(ogre_t.speed, 40);
        assert_eq!(owlbear_t.token_size, 2);
        assert_eq!(owlbear_t.climb_speed, 40);
        assert_eq!(owlbear_t.max_hp, 59);
        assert_eq!(owlbear_t.ac, 13);
        assert_eq!(owlbear_t.speed, 40);
        assert_eq!(DEFAULT_BATCH_RULE_VERSION, 17);
        assert_eq!(natural20_commit_for_rule_version(17), NATURAL20_COMMIT_RULE_17);
        assert_eq!(natural20_commit_for_rule_version(18), NATURAL20_COMMIT_RULE_18_19);
        assert_eq!(natural20_commit_for_rule_version(19), NATURAL20_COMMIT_RULE_18_19);
        assert_ne!(natural20_commit_for_rule_version(20), NATURAL20_COMMIT_RULE_18_19);

        // 2x2 occupancy, distance, move_to, opportunity attacks, partial-area deduplication, blind attack, death cleanup
        let open = [
            "........",
            "........",
            "........",
            "........",
            "........",
            "........",
        ];
        let mut f = fight(&open, &[("ogre-1", (3, 2)), ("guy", (5, 2))]);
        f.set_rule_version(20);
        for c in [(3, 2), (3, 3), (4, 2), (4, 3)] {
            assert_eq!(f.token_at(c), Some(0));
            assert!(f.unit_occupies(0, c));
        }
        assert_eq!(f.dist(0, 1), 1);
        // Stepping west from (3,2) to (2,2) leaves Guy's 5-ft reach (2..3 vs 5) -> OA at index 1
        assert_eq!(f.opportunity_attacks(0, &[(3, 2), (2, 2)]), vec![(1, 1)]);
        // Stepping south from (3,2) to (3,3) stays within 5 ft of Guy at (5,2) (4,3 is Chebyshev 1 from 5,2) -> no OA
        assert!(f.opportunity_attacks(0, &[(3, 2), (3, 3)]).is_empty());
        // Partial-area touching 1 corner or all 4 corners hits Ogre exactly once
        assert_eq!(f.creatures_in_squares(&[(4, 3)], None), vec![0]);
        assert_eq!(f.creatures_in_squares(&[(3, 2), (3, 3), (4, 2), (4, 3)], None), vec![0]);
        // Moving updates all 4 cells cleanly
        f.move_to(0, (2, 2));
        assert_eq!(f.token_at((4, 2)), None);
        assert_eq!(f.token_at((4, 3)), None);
        assert_eq!(f.token_at((2, 2)), Some(0));
        assert_eq!(f.token_at((2, 3)), Some(0));
        // Large grappler drag AND dragging a Large target are both blocked (TODO(multi-square-drag-block)),
        // while Medium-on-Medium dragging continues to work cleanly.
        f.move_to(0, (3, 2));
        f.units[0].grappling.push(1);
        f.units[1].grappled_by.push((0, None));
        f.units[0].movement = 40;
        f.commit_move_segment(0, vec![(3, 2), (2, 2)]);
        assert_eq!(f.units[0].pos, (2, 2));
        assert_eq!(f.units[1].pos, (5, 2));
        // Clear ogre->guy grapple; now Guy (Medium) grapples Ogre (Large) at (3,2) and steps (5,2)->(5,3):
        // Ogre stays put at (3,2) and grapple remains intact (still adjacent).
        f.units[0].grappling.clear();
        f.units[1].grappled_by.clear();
        f.move_to(0, (3, 2));
        f.units[1].grappling.push(0);
        f.units[0].grappled_by.push((1, None));
        f.units[1].movement = 30;
        f.commit_move_segment(1, vec![(5, 2), (5, 3)]);
        assert_eq!(f.units[1].pos, (5, 3));
        assert_eq!(f.units[0].pos, (3, 2), "dragging a Large target must be blocked");
        assert!(f.units[1].grappling.contains(&0), "legal grapple on Large target stays intact");
        f.move_to(0, (2, 2));
        // Medium-on-Medium drag control (Guy drags Skeleton)
        let mut f_med = fight(&open, &[("guy", (4, 4)), ("skeleton-1", (5, 4))]);
        f_med.units[0].grappling.push(1);
        f_med.units[1].grappled_by.push((0, None));
        f_med.units[0].movement = 30;
        f_med.commit_move_segment(0, vec![(4, 4), (4, 5)]);
        assert_eq!(f_med.units[0].pos, (4, 5));
        assert_eq!(f_med.units[1].pos, (4, 4), "Medium-on-Medium drag still trails cleanly");
        // Killing Ogre clears all 4 cells from occ
        f.make_dead(0);
        for c in [(2, 2), (2, 3), (3, 2), (3, 3)] {
            assert_eq!(f.token_at(c), None);
        }

        // Squeeze block vs 2-wide doorway (TODO(multi-square-squeeze-block))
        let wall_1 = [
            "HHH.HHH",
            ".......",
            ".......",
            ".......",
        ];
        let mut f1 = fight(&wall_1, &[("ogre-1", (2, 1)), ("guy", (0, 1))]);
        f1.set_rule_version(20);
        assert!(!f1.passable(0, (3, 0)));
        assert!(!f1.placeable(0, (3, 0)));
        let wall_2 = [
            "HH..HHH",
            ".......",
            ".......",
            ".......",
        ];
        let mut f2 = fight(&wall_2, &[("ogre-1", (2, 1)), ("guy", (0, 1))]);
        f2.set_rule_version(20);
        assert!(f2.passable(0, (2, 0)));
        assert!(f2.placeable(0, (2, 0)));

        // Rule-20 minimum enforced on game creation, replay, and web replay
        assert!(f1.validate_rule_version(17).is_err());
        assert!(f1.validate_rule_version(18).is_err());
        assert!(f1.validate_rule_version(19).is_err());
        assert!(f1.validate_rule_version(20).is_ok());

        // Catalog fixed-footprint validation and multi-square zone auto-placement
        {
            use crate::catalog::Entry;
            let room10x8: Vec<String> = std::iter::once("HHHHHHHHHH".to_string())
                .chain((0..6).map(|_| "H........H".to_string()))
                .chain(std::iter::once("HHHHHHHHHH".to_string()))
                .collect();
            let bad_wall = serde_json::json!({
                "id": "bad-ogre-wall",
                "map": {"name": "room", "rows": room10x8},
                "party": ["guy"],
                "roster": ["ogre"],
                "layout": {"rule": "fixed", "placements": [
                    {"id": "guy", "x": 1, "y": 1},
                    {"id": "ogre-1", "x": 8, "y": 3},
                ]}
            });
            assert!(Entry::from_json(&bad_wall, pool).is_err(), "wall-clipping Ogre must be rejected");

            let bad_overlap = serde_json::json!({
                "id": "bad-ogre-overlap",
                "map": {"name": "room", "rows": room10x8},
                "party": ["guy"],
                "roster": ["ogre"],
                "layout": {"rule": "fixed", "placements": [
                    {"id": "guy", "x": 4, "y": 4},
                    {"id": "ogre-1", "x": 3, "y": 3},
                ]}
            });
            assert!(Entry::from_json(&bad_overlap, pool).is_err(), "hero inside Ogre far corner must be rejected");

            for monster in ["ogre", "owlbear"] {
                let row = serde_json::json!({
                    "id": format!("zone-{monster}"),
                    "map": {"name": "room", "rows": room10x8},
                    "party": ["guy", "elion"],
                    "roster": [monster],
                    "layout": {"rule": "zone", "require_sight": true},
                });
                let entry = Entry::from_json(&row, pool).expect("zone entry valid");
                for seed in 0..32u64 {
                    let placed = entry.place(seed).expect("zone placement succeeds");
                    let fg = Fight::on_map(pool, entry.grid.clone(), &entry.units, &placed.placements, 30, Trace::free(seed));
                    assert!(fg.is_ok(), "{monster} seed {seed}: {:?}", fg.err());
                }
            }

            // BatchEnv/Game rejects rule < 20 for Ogre/Owlbear
            use crate::batch::{EnvConfig, EpisodeSpec, Game};
            use crate::env::Controller;
            let good_fixed = serde_json::json!({
                "id": "good-ogre",
                "map": {"name": "room", "rows": room10x8},
                "party": ["guy"],
                "roster": ["ogre"],
                "layout": {"rule": "fixed", "placements": [
                    {"id": "guy", "x": 1, "y": 1},
                    {"id": "ogre-1", "x": 4, "y": 3},
                ]}
            });
            let entry = std::sync::Arc::new(Entry::from_json(&good_fixed, pool).unwrap());
            let spec = EpisodeSpec { encounter: "good-ogre".into(), map_seed: 0, layout_seed: 0, dice_seed: 7, offset_x: 0, offset_y: 0 };
            let cfg = EnvConfig { scores: false, health: true, max_rounds: 30, standing_weight: 0.5, max_steps: 256 };
            for bad_ver in [17, 18, 19] {
                assert!(
                    Game::with_rule_version(&entry, &spec, [Controller::External, Controller::Native], &[], &cfg, pool, bad_ver).is_err(),
                    "rule {bad_ver} must reject Ogre"
                );
            }
            assert!(Game::with_rule_version(&entry, &spec, [Controller::External, Controller::Native], &[], &cfg, pool, 20).is_ok());

            // v5 observation: full 2x2 enemy footprint + threat plane + reach at (6, 3)
            use crate::encode::{Obs, Objective, Version, CELLS, N, R, S};
            use crate::env::{Control, Env};
            let obs_room = [
                "HHHHHHHHHH",
                "H........H",
                "H........H",
                "H........H",
                "H........H",
                "H........H",
                "H........H",
                "HHHHHHHHHH",
            ];
            let mut f_obs = Fight::on_map(
                pool,
                Grid::shared(&obs_room).unwrap(),
                &["guy".into(), "ogre-1".into()],
                &[Placement { id: "guy".into(), x: 6, y: 3 }, Placement { id: "ogre-1".into(), x: 4, y: 3 }],
                30,
                Trace::free(1),
            ).unwrap();
            f_obs.set_rule_version(20);
            let mut env = Env::new(
                f_obs,
                Control { teams: [Controller::External, Controller::External], external_units: vec![] },
                false,
            );
            if env.decision().unwrap().actor == 1 {
                let end_row = env.decision().unwrap().legal.iter().position(|a| matches!(a, Act::EndTurn)).unwrap();
                env.step(end_row).unwrap();
            }
            assert_eq!(env.decision().unwrap().actor, 0);
            let obs = Obs::of_version(&env, Some(0), (0, 0), &Objective::default(), Version::V5).unwrap();
            let enemy_ch = 7usize;
            let threat_ch = 11usize;
            let path_ch = 13usize;
            for (x, y) in [(4usize, 3usize), (5, 3), (4, 4), (5, 4)] {
                assert_eq!(obs.map[enemy_ch * CELLS + y * S + x], 1, "enemy plane missing ({x},{y})");
                assert_eq!(obs.map[path_ch * CELLS + y * S + x], 255, "path plane walkable on ogre ({x},{y})");
            }
            assert!(obs.map[threat_ch * CELLS + 3 * S + 6] >= 1, "threat plane must cover hero at (6,3)");
            // creature_rel[hero=0, ogre=1, IN_REACH=4] and [ogre=1, hero=0, IN_REACH=4]
            assert_eq!(obs.creature_rel[(0 * N + 1) * R + 4], 1);
            assert_eq!(obs.creature_rel[(1 * N + 0) * R + 4], 1);
        }

        // Web replay v21 omits token_size/cells/climb_speed (1x1) and rejects Large creatures; v22 includes them
        use crate::present::{LevelInput, WebArena, CURRENT_WEB_REPLAY_VERSION};
        use crate::tape::Placement;
        assert!(CURRENT_WEB_REPLAY_VERSION >= 36);
        let level_skel = LevelInput {
            encounter_id: "test-skel".into(),
            preset_id: "test-skel".into(),
            theme: "woodland".into(),
            map_name: "open".into(),
            rows: open.iter().map(|s| s.to_string()).collect(),
            scene: serde_json::json!({"props": []}),
            level_view: serde_json::json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("skeleton-1".into(), "skeleton".into(), "Skeleton".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 0, y: 0 },
                Placement { id: "skeleton-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut a21 = WebArena::with_trace(level_skel, Trace::web_free(7), 0, "c".into(), "e".into(), 21).unwrap();
        let st21 = a21.start().unwrap();
        let sk21 = st21["units"].as_array().unwrap().iter().find(|u| u["id"] == "skeleton-1").unwrap();
        assert!(sk21.get("token_size").is_none());
        assert!(sk21.get("cells").is_none());
        assert!(sk21.get("climb_speed").is_none());

        let level = LevelInput {
            encounter_id: "test".into(),
            preset_id: "test".into(),
            theme: "woodland".into(),
            map_name: "open".into(),
            rows: open.iter().map(|s| s.to_string()).collect(),
            scene: serde_json::json!({"props": []}),
            level_view: serde_json::json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("owlbear-1".into(), "owlbear".into(), "Owlbear".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 0, y: 0 },
                Placement { id: "owlbear-1".into(), x: 3, y: 2 },
            ],
            custom_heroes: Vec::new(),
        };
        assert!(
            WebArena::with_trace(level.clone(), Trace::web_free(7), 0, "c".into(), "e".into(), 21).is_err(),
            "web replay v21 must reject Owlbear"
        );
        let mut a22 = WebArena::with_trace(level, Trace::web_free(7), 0, "c".into(), "e".into(), 22).unwrap();
        let st22 = a22.start().unwrap();
        let owl22 = st22["units"].as_array().unwrap().iter().find(|u| u["id"] == "owlbear-1").unwrap();
        assert_eq!(owl22["token_size"], 2);
        assert_eq!(owl22["climb_speed"], 40);
        assert_eq!(owl22["cells"], serde_json::json!([[3, 2], [3, 3], [4, 2], [4, 3]]));
    }

    #[test]
    fn rule_21_upstream_rulings_squeeze_cover_drag_and_web_v23() {
        // 1. Squeezing (1a7eeb03): 1-wide gap sets St::Squeezed, shrinks footprint to 1x1,
        //    adds +1 movement cost, preserves 2024 no-attack-modifier rule, and unsqueezes on exit.
        let squeeze_arena = [
            "HHHHHHHHHH",
            "H........H",
            "H.HHH.HH.H",
            "H.HHH.HH.H",
            "H........H",
            "H........H",
            "HHHHHHHHHH",
        ];
        let mut f = fight(&squeeze_arena, &[("ogre-1", (4, 4)), ("guy", (5, 1))]);
        assert_eq!(f.rule_version(), CURRENT_RULE_VERSION);
        assert!(!f.units[0].squeezed());
        assert_eq!(f.unit_cells(0).collect::<Vec<_>>().len(), 4);
        assert!(f.requires_squeeze(0, (5, 3)));
        assert_eq!(f.step_cost(0, (5, 4)), 1);
        assert_eq!(f.step_cost(0, (5, 3)), 2);
        f.units[0].movement = 40;
        f.commit_move_segment(0, vec![(4, 4), (5, 4), (5, 3)]);
        assert_eq!(f.units[0].pos, (5, 3));
        assert!(f.units[0].squeezed());
        assert_eq!(f.units[0].movement, 25, "1 normal + 1 squeeze = 3 squares = 15 ft spent");
        assert_eq!(f.unit_cells(0).collect::<Vec<_>>(), vec![(5, 3)]);
        assert_eq!(f.dist(0, 1), 2, "squeezed ogre at (5,3) is 10 ft from guy at (5,1)");
        // Leaving gap unsqueezes and restores 2x2 footprint.
        f.move_to(0, (4, 4));
        assert!(!f.units[0].squeezed());
        assert_eq!(f.unit_cells(0).collect::<Vec<_>>().len(), 4);

        // 2. Greatest cover over ALL source x target pairs (1a7eeb03) vs rule 20 early return.
        //    Fighter at (1,1), Ogre at (5,1) covering (5,1),(5,2),(6,1),(6,2), wall pillar at (4,2)
        //    creating cover on the later target square (6,2) while (5,1) has clean LOS.
        let cover_map = [
            "HHHHHHHHHH",
            "H........H",
            "H...H....H",
            "H........H",
            "H........H",
            "HHHHHHHHHH",
        ];
        let mut fc = fight(&cover_map, &[("guy", (1, 1)), ("ogre-1", (5, 1))]);
        fc.set_rule_version(20);
        let cov20 = fc.known_cover_from_unit(0, 1, 0);
        fc.set_rule_version(21);
        let cov21 = fc.known_cover_from_unit(0, 1, 0);
        assert_eq!(cov20, 0, "rule 20 stops at first LOS pair (1,1)->(5,1) with 0 cover");
        assert!(cov21 >= 2, "rule 21 scans all pairs and takes greatest cover (got {cov21})");

        // 3. Drag clamp (8f46774a + 1a7eeb03):
        //    (a) Ally pass-through: Bugbear at (2,2) grappling Guy at (1,2) crosses ally at (3,2) -> (4,2).
        //        Rule 20 leaves Guy stacked on ally (3,2); Rule 21 clamps Guy to (2,2) while grapple holds
        //        until Bugbear's next turn start.
        let open = [
            "HHHHHHHHHH",
            "H........H",
            "H........H",
            "H........H",
            "H........H",
            "H........H",
            "HHHHHHHHHH",
        ];
        for (rv, expect_guy) in [(20, (3, 2)), (21, (2, 2))] {
            let mut fd = fight(&open, &[("guy", (1, 2)), ("bugbear_warrior-1", (2, 2)), ("skeleton-1", (3, 2))]);
            fd.set_rule_version(rv);
            fd.apply_grapple(1, 0, Some(12));
            fd.units[1].movement = 30;
            fd.commit_move_segment(1, vec![(2, 2), (3, 2), (4, 2)]);
            assert_eq!(fd.units[1].pos, (4, 2));
            assert_eq!(fd.units[2].pos, (3, 2));
            assert_eq!(fd.units[0].pos, expect_guy, "rule {rv} ally pass-through drag");
        }
        //    (b) Medium grappler at (4,3) holding Large Ogre at (5,3):
        //        stepping south to (4,4) clamps Ogre at (5,3); stepping west to (3,3) legally pulls Ogre to (4,3).
        let mut fl = fight(&open, &[("guy", (4, 3)), ("ogre-1", (5, 3))]);
        fl.apply_grapple(0, 1, None);
        fl.units[0].movement = 30;
        fl.commit_move_segment(0, vec![(4, 3), (4, 4)]);
        assert_eq!(fl.units[0].pos, (4, 4));
        assert_eq!(fl.units[1].pos, (5, 3), "south step overlaps grappler_stay (4,4) -> clamped");
        fl.move_to(0, (4, 3));
        fl.units[0].movement = 30;
        fl.commit_move_segment(0, vec![(4, 3), (3, 3)]);
        assert_eq!(fl.units[0].pos, (3, 3));
        assert_eq!(fl.units[1].pos, (4, 3), "west step leaves (4,3)..(5,4) clear -> legally pulls Large target");
        //    (c) Large grappler at (3,3) holding hero at (3,2) stepping west to (2,3) -> stay_squares block (3,3).
        let mut fg = fight(&open, &[("ogre-1", (3, 3)), ("guy", (3, 2))]);
        fg.apply_grapple(0, 1, None);
        fg.units[0].movement = 40;
        fg.commit_move_segment(0, vec![(3, 3), (2, 3)]);
        assert_eq!(fg.units[0].pos, (2, 3));
        assert_eq!(fg.units[1].pos, (3, 2), "Large grappler stay_squares prevent dropping catch inside body");

        // 4. Web replay v23 exposes rule 21 (v22 stays rule 20) and squeezed `cells` + condition.
        use crate::present::{LevelInput, WebArena};
        use crate::tape::Placement;
        let sq_level = LevelInput {
            encounter_id: "sq-v23".into(),
            preset_id: "sq-v23".into(),
            theme: "woodland".into(),
            map_name: "squeeze".into(),
            rows: squeeze_arena.iter().map(|s| s.to_string()).collect(),
            scene: serde_json::json!({"props": []}),
            level_view: serde_json::json!({}),
            heroes: vec!["guy".into()],
            monsters: vec![("ogre-1".into(), "ogre".into(), "Ogre".into())],
            suggested_placements: vec![
                Placement { id: "guy".into(), x: 1, y: 1 },
                Placement { id: "ogre-1".into(), x: 4, y: 4 },
            ],
            custom_heroes: Vec::new(),
        };
        let mut a22 = WebArena::with_trace(sq_level.clone(), Trace::web_free(9), 0, "c".into(), "e".into(), 22).unwrap();
        a22.start().unwrap();
        let mut a23 = WebArena::with_trace(sq_level, Trace::web_free(9), 0, "c".into(), "e".into(), 23).unwrap();
        let st23 = a23.start().unwrap();
        let og23 = st23["units"].as_array().unwrap().iter().find(|u| u["id"] == "ogre-1").unwrap();
        assert_eq!(og23["cells"], serde_json::json!([[4, 4], [4, 5], [5, 4], [5, 5]]));

        // 5. Edge squeeze (Claude audit #4): borderless floor reaching last row/col must never
        //    panic in PathCompute::footprint_difficult or difficult_ignoring_masked, and must
        //    match Natural20's legal squeeze for both Large (2x2 -> 1x1 at x=w-1/y=h-1) and
        //    Huge (3x3 -> 2x2 at x=w-2/y=h-2, refused at x=w-1/y=h-1).
        let borderless = [
            "......",
            "......",
            "......",
            "......",
            "......",
        ];
        let mut fe = fight(&borderless, &[("ogre-1", (3, 2)), ("guy", (5, 4))]);
        assert!(fe.requires_squeeze(0, (5, 2)));
        assert!(fe.requires_squeeze(0, (3, 4)));
        assert_eq!(fe.step_cost(0, (5, 2)), 2);
        // Observe enemies & compute_path across the last column/row without panicking.
        let mut pc = crate::path::PathCompute::new(&fe.grid, false, false, fe.occupied_mask(0));
        pc.solid_wall_corners = true;
        pc.token_size = 2;
        pc.eff_size = 2;
        pc.allow_squeeze = true;
        let path_edge = pc.compute_path((3, 2), (5, 2)).expect("Large squeezes onto last col x=5");
        assert_eq!(*path_edge.last().unwrap(), (5, 2));
        let path_bottom = pc.compute_path((3, 2), (3, 4)).expect("Large squeezes onto last row y=4");
        assert_eq!(*path_bottom.last().unwrap(), (3, 4));
        fe.units[0].movement = 40;
        fe.commit_move_segment(0, vec![(3, 2), (4, 2), (5, 2)]);
        assert_eq!(fe.units[0].pos, (5, 2));
        assert!(fe.units[0].squeezed());
        assert_eq!(fe.unit_cells(0).collect::<Vec<_>>(), vec![(5, 2)]);

        // Huge (3x3 -> 2x2) edge squeeze: fits at x=w-2 (4) and y=h-2 (3), refused at x=w-1 (5) / y=h-1 (4).
        let mut pc_huge = crate::path::PathCompute::new(&fe.grid, false, false, fe.occupied_mask(0));
        pc_huge.solid_wall_corners = true;
        pc_huge.token_size = 3;
        pc_huge.eff_size = 3;
        pc_huge.allow_squeeze = true;
        assert!(pc_huge.compute_path((1, 1), (4, 1)).is_some(), "Huge squeezes 3x3->2x2 at x=w-2");
        assert!(pc_huge.compute_path((1, 1), (1, 3)).is_some(), "Huge squeezes 3x3->2x2 at y=h-2");
        assert!(pc_huge.compute_path((1, 1), (5, 1)).is_none(), "Huge cannot fit 2x2 at x=w-1");
        assert!(pc_huge.compute_path((1, 1), (1, 4)).is_none(), "Huge cannot fit 2x2 at y=h-1");
    }

    #[test]
    fn rule22_entangle_difficult_terrain_persists_until_caster_turn_in_round_r_plus_10() {
        use crate::effects::ObjKind;

        let mut f = fight(&["......"; 5], &[("mara", (1, 2)), ("dryad-1", (4, 2))]);
        f.round = 1; // gt == 6; Entangle cast in round 1 lasts 10 rounds (expires_at == 66)
        let zone_sq = (2, 2);
        let zone_obj = f.new_obj(
            SpellId::Entangle,
            ObjKind::Entangle {
                squares: vec![zone_sq, (2, 3), (3, 2), (3, 3)],
                dc: 12,
                restraints: Vec::new(),
                expires_at: f.gt() + 60,
            },
            1,
            Vec::new(),
            true,
        );
        f.add_casted(1, 1, zone_obj, Some(60));
        f.concentration_on(1, zone_obj);

        // Round 10 (gt == 60 < 66): difficult terrain under both rule 21 and rule 22.
        f.round = 10;
        for rv in [21, 22] {
            f.set_rule_version(rv);
            assert!(f.is_entangle_square(zone_sq), "round 10 rule {rv}: zone active");
            assert_eq!(f.step_cost(0, zone_sq), 2, "round 10 rule {rv}: 10 ft step cost");
            assert!(f.occupied_mask(0).get(f.grid.index(zone_sq.0, zone_sq.1)), "round 10 rule {rv}: mask set");
        }

        // Round 11 (gt == 66 == expires_at), BEFORE dryad-1's turn:
        // - Rule 21 (legacy): terrain switches off at top of round 11 (5 ft).
        // - Rule 22 (SRD 5.2.1 / Natural20): terrain stays difficult until dryad-1's cleanup (10 ft).
        f.round = 11;
        f.set_rule_version(21);
        assert!(!f.is_entangle_square(zone_sq), "rule 21 preserves legacy top-of-round-11 expiry");
        assert_eq!(f.step_cost(0, zone_sq), 1);
        assert!(!f.occupied_mask(0).get(f.grid.index(zone_sq.0, zone_sq.1)));

        f.set_rule_version(22);
        assert!(f.is_entangle_square(zone_sq), "rule 22 keeps Entangle terrain active before caster's turn in round r+10");
        assert_eq!(f.step_cost(0, zone_sq), 2);
        assert!(f.occupied_mask(0).get(f.grid.index(zone_sq.0, zone_sq.1)));

        // Start of dryad-1's turn in round 11: cleanup_effects dismisses the zone and concentration.
        f.cleanup_effects(1);
        assert!(f.objs[zone_obj as usize].ended);
        assert_eq!(f.units[1].concentration, None);
        assert!(!f.is_entangle_square(zone_sq), "zone ends at caster's round r+10 cleanup");
        assert_eq!(f.step_cost(0, zone_sq), 1);
        assert!(!f.occupied_mask(0).get(f.grid.index(zone_sq.0, zone_sq.1)));

        // Web replay v23 preserves rule 21 while v24 maps to rule 22.
        assert_eq!(crate::present::web_replay_rule_version(23), 21);
        assert_eq!(crate::present::web_replay_rule_version(24), 22);
    }
}

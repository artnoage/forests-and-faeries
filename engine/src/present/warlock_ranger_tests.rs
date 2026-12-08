//! Web game tests for the Warlock and the Ranger.

use serde_json::json;

use super::paladin_monk_tests::web;
use super::*;
use crate::content::SpellId;
use crate::spells::Cast;

fn views<'a>(game: &'a WebArena, kind: &str) -> Vec<&'a Value> {
    game.action_views.iter().filter(|v| v["kind"] == kind).collect()
}

fn rebuild(game: &mut WebArena) {
    game.cache_revision = None;
    game.build_candidates();
}

const TWO: [(&str, &str, Pos); 2] = [("skeleton-1", "skeleton", (8, 4)), ("ghoul-1", "ghoul", (8, 6))];

#[test]
fn the_player_picks_where_hunters_mark_goes() {
    let (mut game, rowan) = web("rowan_l5", (2, 4), &TWO, 3);
    let mark = game.action_views.iter().find(|v| v["spell"] == "hunters_mark").unwrap();
    assert_eq!(mark["cost"], "bonus action + Favored Enemy free cast");
    let pools = game.resources_view(Some(rowan))["pools"].clone();
    let pool = |label: &str| pools.as_array().unwrap().iter().find(|p| p["label"] == label).cloned().unwrap_or_else(|| panic!("{pools}"));
    assert_eq!((pool("Favored Enemy (hunters mark)")["value"].clone(), pool("Favored Enemy (hunters mark)")["max"].clone()), (json!(3), json!(3)));
    assert_eq!(pool("Elven Lineage (pass without trace)")["max"], 1);

    let f = game.fight.as_mut().unwrap();
    let rs = f.r37_ranger_state_mut(rowan);
    rs.hm_target = None;
    let dead = f.units.iter().position(|u| u.id == "skeleton-1").unwrap();
    f.do_spell(rowan, &Cast {
        spell: SpellId::HuntersMark, at_level: 1, free: true, targets: vec![dead], multi: false, point: None, mm: None,
        heightened_target: None, dt: None, cmd: None, hex_ability: None,
    });
    f.r37_ranger_state_mut(rowan).hm_dropped_ready = true;
    f.units[rowan].bonus = 1;
    rebuild(&mut game);
    let moves = views(&game, "move_hunters_mark");
    assert!(moves.iter().any(|v| v["target_id"] == "ghoul-1"), "{moves:?}");
    assert!(moves.iter().all(|v| v["cost"] == "bonus action" && v["label"] == "Move Hunter's Mark"));
}

#[test]
fn the_hex_ability_is_on_the_label() {
    let (game, _) = web("cassian_l5", (2, 4), &TWO, 3);
    let hexes: Vec<_> = game.action_views.iter().filter(|v| v["spell"] == "hex" && v["target_id"] == "ghoul-1").collect();
    assert_eq!(hexes.len(), 6);
    for ab in ["STR", "DEX", "CON", "INT", "WIS", "CHA"] {
        assert!(hexes.iter().any(|v| v["label"] == format!("Hex ({ab})")), "{hexes:?}");
    }
    let vigor = game.action_views.iter().find(|v| v["spell"] == "false_life").unwrap();
    assert_eq!(vigor["cost"], "action · no spell slot");
}

#[test]
fn warlock_and_ranger_abilities_are_explained() {
    for hero in ["cassian_l5", "rowan_l5"] {
        let sheet = crate::present_text::unit_sheet(hero, true, 40, 15).unwrap();
        for part in ["features", "spells"] {
            for item in sheet[part].as_array().unwrap() {
                assert_ne!(item["text"], "", "{hero}: {item}");
            }
        }
    }
}

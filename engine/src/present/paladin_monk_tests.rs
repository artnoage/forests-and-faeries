//! Web game tests for the Paladin, the Otherworldly Steed and the Monk.

use serde_json::json;

use super::*;

/// A started web fight on open floor with `hero` (first in the order) to move.
fn web(hero: &str, at: Pos, monsters: &[(&str, &str, Pos)], seed: u64) -> (WebArena, usize) {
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
#[allow(dead_code)]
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
    let acts: Vec<_> = game.candidates.values().filter(|c| matches!(c.act, Act::SacredWeaponAttack { .. })).collect();
    assert_eq!(acts.len(), 2, "normal and Radiant damage: {:?}", game.candidates.values().map(|c| f.describe(sera, &c.act)).collect::<Vec<_>>());
}

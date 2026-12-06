//! Find Steed and mounted turn state (SRD 5.2.1, pp. 15–16, 130–131).

use std::sync::Arc;

use crate::content::{Ability, Dice, Dmg, SpellId, TemplateRef};
use crate::effects::HookEv;
use crate::engine::{Act, Fight, St, Unit};
use crate::map::Pos;
use crate::spells::Cast;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SteedType {
    Celestial,
    Fey,
    Fiend,
}

impl SteedType {
    const ALL: [Self; 3] = [Self::Celestial, Self::Fey, Self::Fiend];

    pub fn key(self) -> &'static str {
        match self {
            Self::Celestial => "celestial",
            Self::Fey => "fey",
            Self::Fiend => "fiend",
        }
    }

    fn damage_type(self) -> Dmg {
        match self {
            Self::Celestial => Dmg::Radiant,
            Self::Fey => Dmg::Psychic,
            Self::Fiend => Dmg::Necrotic,
        }
    }
}

#[derive(Clone, Copy, Debug)]
pub(crate) struct SteedState {
    pub owner: usize,
    pub kind: SteedType,
    pub level: i32,
    pub bonus_used: bool,
    pub dismissed: bool,
    controlled_turn: Option<(i32, usize)>,
}

impl Fight {
    fn steed_space_clear(&self, caster: usize, pos: Pos) -> bool {
        let path_clear = self.unit_cells(caster).any(|origin| {
            self.square_distance(origin, pos) <= 6 && self.clear_effect(origin, pos)
        });
        path_clear && [(0, 0), (1, 0), (0, 1), (1, 1)].into_iter().all(|(dx, dy)| {
            let square = (pos.0 + dx, pos.1 + dy);
            self.grid.in_bounds(square.0, square.1) && !self.grid.is_wall(square.0, square.1)
                && self.occ[self.grid.index(square.0, square.1)].is_none()
        })
    }

    fn owned_steed(&self, owner: usize) -> Option<usize> {
        self.units.iter().position(|u| u.steed.is_some_and(|s| s.owner == owner && !s.dismissed))
    }

    pub(crate) fn has_steed(&self, owner: usize) -> bool {
        self.owned_steed(owner).is_some()
    }

    pub(crate) fn find_steed_candidates(
        &self, caster: usize, level: i32, free: bool, all_cells: bool, out: &mut Vec<Act>,
    ) {
        if self.units.len() >= 32 {
            return;
        }
        let origin = self.units[caster].pos;
        let mut candidates = Vec::new();
        for y in (origin.1 - 6).max(0)..=(origin.1 + 6).min(self.grid.h as i32 - 1) {
            for x in (origin.0 - 6).max(0)..=(origin.0 + 6).min(self.grid.w as i32 - 1) {
                if self.steed_space_clear(caster, (x, y)) {
                    candidates.push((x, y));
                }
            }
        }
        if !all_cells {
            let best = candidates.into_iter().min_by_key(|&pos| (self.dist_to_square(caster, pos), pos));
            candidates = best.into_iter().collect();
        }
        for pos in candidates {
            out.extend(SteedType::ALL.into_iter().map(|kind| Act::FindSteed { kind, pos, level, free }));
        }
    }

    pub(crate) fn do_find_steed(&mut self, caster: usize, kind: SteedType, pos: Pos, level: i32, free: bool) {
        let spell = SpellId::FindSteed;
        if self.rule_version < 37 || self.units.len() >= 32 || !self.can_cast(caster, spell)
            || !self.units[caster].t.caster.as_ref().is_some_and(|s| s.spells.contains(&spell))
            || self.units[caster].incapacitated() || !self.cast_payments(caster, spell).contains(&(level, free))
            || !self.steed_space_clear(caster, pos)
        {
            return;
        }
        let Some(tid) = self.pool.tid("otherworldly_steed") else { return; };
        let mut template = self.pool.template(tid).clone();
        template.level = level;
        template.ac = 10 + level;
        template.max_hp = 5 + 10 * level;
        template.fly = level >= 4;
        template.prof_bonus = self.units[caster].t.prof_bonus;
        template.celestial = kind == SteedType::Celestial;
        template.fey = kind == SteedType::Fey;
        template.fiend = kind == SteedType::Fiend;
        let to_hit = self.spell_dc_for(caster, spell) - 8;
        let attack = &mut template.attacks[0];
        attack.to_hit = to_hit;
        attack.damage = Dice::new(1, 8, level);
        attack.damage_type = kind.damage_type();
        template.erd = (vec![(Some(to_hit), 4.5 + f64::from(level))], 1);
        let id = format!("{}-steed-{}", self.units[caster].id, self.units.len());
        let index = self.units.len();
        let mut unit = Unit::from_template(id, pos, tid, TemplateRef::from_arc(Arc::new(template)), self.grid.cells());
        unit.team = self.units[caster].team;
        unit.initiative = self.units[caster].initiative;
        unit.steed = Some(SteedState {
            owner: caster, kind, level, bonus_used: false, dismissed: false, controlled_turn: None,
        });

        self.consume_spell(caster, &Cast {
            spell, at_level: level, free, targets: Vec::new(), multi: false, point: Some(pos),
            mm: None, heightened_target: None, dt: None, cmd: None, hex_ability: None,
        });
        self.resolve_trigger(caster, HookEv::SpellCast);
        if let Some(prior) = self.owned_steed(caster) {
            self.dismiss_steed(prior);
        }
        self.any_large = true;
        self.units.push(unit);
        for (x, y) in self.unit_cells(index) {
            self.occ[self.grid.index(x, y)] = Some(index as u8);
        }
        if let Some(owner_turn) = self.order.iter().position(|&i| i == caster) {
            self.order.insert(owner_turn + 1, index);
            if owner_turn < self.turn_idx { self.turn_idx += 1; }
        }
        self.move_cache = Default::default();
        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
            src: caster, tgt: index, message: format!("appears as a {} steed", kind.key()),
        });
    }

    pub(crate) fn steed_dismissed(&self, unit: usize) -> bool {
        self.units[unit].steed.is_some_and(|steed| steed.dismissed)
    }

    fn dismiss_steed(&mut self, unit: usize) {
        let Some(steed) = self.units[unit].steed.as_mut() else { return; };
        let rider = steed.owner;
        steed.dismissed = true;
        if self.units[rider].riding == Some(unit) {
            self.r34_fall_from_steed(rider, unit);
        }
        self.units[unit].hp = 0;
        self.units[unit].add_status(St::Dead);
        for (x, y) in self.unit_cells(unit) {
            let index = self.grid.index(x, y);
            if self.occ[index] == Some(unit as u8) {
                self.occ[index] = None;
            }
        }
        self.move_cache = Default::default();
    }

    pub(crate) fn expire_steeds(&mut self) {
        for unit in 0..self.units.len() {
            if self.units[unit].steed.is_some_and(|s| {
                !s.dismissed && (self.units[unit].hp <= 0 || self.units[s.owner].dead())
            }) {
                self.dismiss_steed(unit);
            }
        }
    }

    pub(crate) fn heal_from_slotted_spell(&mut self, target: usize, amount: i32, level: i32) {
        let before = self.units[target].hp;
        self.heal(target, amount);
        if self.rule_version >= 37 && level >= 1 && self.units[target].hp > before {
            if let Some(steed) = self.owned_steed(target).filter(|&s| self.dist(target, s) <= 1) {
                self.heal(steed, self.units[target].hp - before);
            }
        }
    }

    pub(crate) fn riding_controlled(&self, rider: usize) -> Option<usize> {
        if self.rule_version < 37 || self.units[rider].incapacitated() {
            return None;
        }
        self.units[rider].riding.filter(|&steed| {
            self.units[steed].conscious() && !self.units[steed].incapacitated()
        })
    }

    pub(crate) fn is_controlled_steed(&self, u: usize) -> bool {
        self.units[u].steed.is_some_and(|state| self.riding_controlled(state.owner) == Some(u))
    }

    pub(crate) fn mount_available(&self, rider: usize, steed: usize) -> bool {
        self.rule_version >= 37 && self.units[rider].riding.is_none()
            && self.owned_steed(rider) == Some(steed)
            && self.units[rider].t.size_rank < self.units[steed].t.size_rank
            && self.units[steed].conscious() && !self.units[steed].incapacitated()
            && !self.units[rider].incapacitated() && self.dist(rider, steed) <= 1
            && self.unit_cells(steed).any(|p| self.clear_effect(self.units[rider].pos, p))
            && self.speed_of(rider) > 0
            && self.units[rider].available_movement() >= self.speed_of(rider) / 2
    }

    fn adjacent_mount_spaces(&self, rider: usize, steed: usize) -> Vec<Pos> {
        let position = self.units[steed].pos;
        let mut spaces = Vec::new();
        for y in position.1 - 1..=position.1 + 2 {
            for x in position.0 - 1..=position.0 + 2 {
                let square = (x, y);
                if self.grid.in_bounds(x, y) && self.occ[self.grid.index(x, y)].is_none()
                    && self.placeable(rider, square) && self.dist_to_square(steed, square) <= 1
                    && self.unit_cells(steed).any(|p| self.clear_effect(p, square))
                {
                    spaces.push(square);
                }
            }
        }
        spaces
    }

    pub(crate) fn r34_mount_steed(&mut self, rider: usize, steed: usize) {
        if !self.mount_available(rider, steed) {
            return;
        }
        let from = self.units[rider].pos;
        let square = self.grid.index(from.0, from.1);
        if self.occ[square] == Some(rider as u8) {
            self.occ[square] = None;
        }
        self.units[rider].movement -= self.speed_of(rider) / 2;
        self.units[rider].riding = Some(steed);
        self.units[rider].pos = self.units[steed].pos;
        self.r34_reset_controlled_steed(rider);
        self.move_cache = Default::default();
    }

    pub(crate) fn r34_dismount_steed(&mut self, rider: usize, square: Pos) {
        let Some(steed) = self.units[rider].riding else { return; };
        if !self.can_dismount(rider) || !self.adjacent_mount_spaces(rider, steed).contains(&square) {
            return;
        }
        self.units[rider].movement -= self.speed_of(rider) / 2;
        self.units[rider].riding = None;
        self.move_to(rider, square);
        self.move_cache = Default::default();
    }

    fn can_dismount(&self, rider: usize) -> bool {
        let speed = self.speed_of(rider);
        speed > 0 && !self.units[rider].incapacitated()
            && self.units[rider].available_movement() >= speed / 2
    }

    fn r34_fall_from_steed(&mut self, rider: usize, steed: usize) {
        self.units[rider].riding = None;
        self.units[rider].add_status(St::Prone);
        if let Some(position) = self.adjacent_mount_spaces(rider, steed).first().copied() {
            self.move_to(rider, position);
        }
    }

    pub(crate) fn r34_check_steed_fall(&mut self, steed: usize) {
        let Some(state) = self.units[steed].steed else { return; };
        if self.units[state.owner].riding == Some(steed) {
            let (save, _) = self.save_with_dc(state.owner, Ability::Dex, 10, false, 0, false, false, false);
            if save < 10 {
                self.r34_fall_from_steed(state.owner, steed);
            }
        }
    }

    pub(crate) fn knock_prone(&mut self, unit: usize) {
        let already_prone = self.units[unit].prone();
        self.units[unit].do_prone();
        if self.rule_version >= 37 && !already_prone && self.units[unit].prone() {
            if let Some(steed) = self.units[unit].riding.or_else(|| self.units[unit].steed.map(|_| unit)) {
                self.r34_check_steed_fall(steed);
            }
        }
    }

    pub(crate) fn r34_reset_controlled_steed(&mut self, rider: usize) {
        if let Some(steed) = self.riding_controlled(rider) {
            let turn = (self.round, self.turn_idx);
            let state = self.units[steed].steed.as_mut().unwrap();
            if state.controlled_turn == Some(turn) { return; }
            state.controlled_turn = Some(turn);
            self.units[steed].turn_start_pos = self.units[steed].pos;
            self.resolve_trigger(steed, HookEv::StartOfTurn);
            self.cleanup_effects(steed);
            self.reset_turn(steed);
        }
    }

    pub(crate) fn mount_action_candidates(&mut self, rider: usize, out: &mut Vec<Act>, all_cells: bool) {
        if self.rule_version < 37 { return; }
        if let Some(steed) = self.units[rider].riding {
            if self.can_dismount(rider) {
                out.extend(self.adjacent_mount_spaces(rider, steed).into_iter().map(|pos| Act::DismountSteed { pos }));
            }
            if self.riding_controlled(rider) == Some(steed) {
                let paths = self.available_moves(steed);
                out.extend(paths.into_iter().filter_map(|act| match act {
                    Act::Move(path) => Some(Act::MoveSteed { path }),
                    _ => None,
                }));
                if self.units[steed].action > 0 {
                    out.extend([Act::SteedDash, Act::SteedDisengage, Act::SteedDodge]);
                }
                self.steed_bonus_candidates(steed, out, all_cells);
            }
        } else if let Some(steed) = self.owned_steed(rider).filter(|&s| self.mount_available(rider, s)) {
            out.push(Act::MountSteed { steed });
        }
    }

    pub(crate) fn r34_command_steed(&mut self, rider: usize, act: &Act) {
        let Some(steed) = self.riding_controlled(rider) else { return; };
        let command = match act {
            Act::MoveSteed { path } => Act::Move(path.clone()),
            Act::SteedDash if self.units[steed].action > 0 => Act::Dash,
            Act::SteedDisengage if self.units[steed].action > 0 => Act::Disengage,
            Act::SteedDodge if self.units[steed].action > 0 => Act::Dodge,
            _ => return,
        };
        self.execute_action_inner(steed, &command);
    }

    pub(crate) fn steed_bonus_candidates(&self, unit: usize, out: &mut Vec<Act>, all_cells: bool) {
        let Some(steed) = self.units[unit].steed else { return; };
        if steed.bonus_used || steed.dismissed || self.units[unit].bonus <= 0
            || self.units[unit].incapacitated()
        {
            return;
        }
        match steed.kind {
            SteedType::Celestial => {
                for target in 0..self.units.len() {
                    if self.lay_on_hands_in_reach(unit, target) && self.can_see(unit, target)
                        && self.units[target].hp < self.max_hp_of(target) && !self.units[target].cursed
                    {
                        out.push(Act::SteedHeal { target });
                    }
                }
            }
            SteedType::Fiend => {
                for target in self.acquire_targets(unit, 60, crate::spells::TargetTypes::Enemies) {
                    out.push(Act::SteedGlare { target });
                }
            }
            SteedType::Fey if all_cells => {
                let here = self.units[unit].pos;
                for y in (here.1 - 12).max(0)..=(here.1 + 12).min(self.grid.h as i32 - 1) {
                    for x in (here.0 - 12).max(0)..=(here.0 + 12).min(self.grid.w as i32 - 1) {
                        let destination = (x, y);
                        if self.steed_teleport_legal(unit, destination) {
                            out.push(Act::SteedFeyStep { destination });
                        }
                    }
                }
            }
            SteedType::Fey => {}
        }
    }

    fn steed_teleport_legal(&self, unit: usize, dest: Pos) -> bool {
        let sz = self.units[unit].t.token_size;
        self.dist_to_square(unit, dest) <= 12 && dest != self.units[unit].pos
            && self.footprint_terrain_clear(unit, dest)
            && crate::engine::UnitCells::new(dest, sz).all(|(x, y)| {
                self.grid.in_bounds(x, y) && !self.grid.is_wall(x, y)
                    && self.occ[self.grid.index(x, y)].is_none_or(|occ| occ as usize == unit)
            })
    }

    pub(crate) fn r34_steed_bonus(&mut self, actor: usize, act: &Act) {
        let unit = self.riding_controlled(actor).unwrap_or(actor);
        let Some(steed) = self.units[unit].steed else { return; };
        if steed.bonus_used || steed.dismissed || self.units[unit].incapacitated()
            || self.units[unit].bonus <= 0
        {
            return;
        }
        match (steed.kind, act) {
            (SteedType::Celestial, Act::SteedHeal { target })
                if self.lay_on_hands_in_reach(unit, *target) && self.can_see(unit, *target)
                    && self.units[*target].hp < self.max_hp_of(*target) && !self.units[*target].cursed => {
                    let hp: i32 = self.roll_dice(unit, "steed.healing_touch", 2, 8).iter().sum();
                    self.heal(*target, hp + steed.level);
                }
            (SteedType::Fiend, Act::SteedGlare { target })
                if !self.units[*target].dead() && self.dist(unit, *target) <= 12 && self.can_see(unit, *target) => {
                    let dc = self.spell_dc_for(steed.owner, SpellId::FindSteed);
                    let (save, _) = self.save_with_dc(*target, Ability::Wis, dc, false, 0, true, false, false);
                    if save < dc { self.apply_source_fear_until_turn(*target, unit, steed.owner); }
                }
            (SteedType::Fey, Act::SteedFeyStep { destination }) if self.steed_teleport_legal(unit, *destination) => {
                self.move_to(unit, *destination);
                self.move_cache = Default::default();
            }
            _ => return,
        }
        self.units[unit].bonus -= 1;
        self.units[unit].steed.as_mut().unwrap().bonus_used = true;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::content::ContentPool;
    use crate::map::Grid;
    use crate::tape::Placement;
    use crate::trace::Trace;

    #[test]
    fn find_steed_shares_initiative_and_supports_mounting_life_bond_and_replacement() {
        let ids = ["sera_l5".to_owned(), "skeleton-1".to_owned()];
        let placements = [
            Placement { id: ids[0].clone(), x: 1, y: 1 },
            Placement { id: ids[1].clone(), x: 7, y: 5 },
        ];
        let rows = vec!["........".to_owned(); 6];
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let mut fight = Fight::on_map(ContentPool::global(), grid, &ids, &placements, 30, Trace::free(1)).unwrap();
        fight.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
        fight.order = vec![0, 1];
        fight.units[0].action = 1;
        fight.units[0].movement = 30;
        fight.units[0].initiative = 15.0;

        fight.do_find_steed(0, SteedType::Celestial, (2, 1), 2, true);
        assert_eq!(fight.order, [0, 2, 1]);
        assert_eq!(fight.units[2].initiative, 15.0);
        assert_eq!(fight.units[2].hp, 25);
        assert_eq!(fight.units[2].t.ac, 12);
        assert_eq!(fight.units[0].slots[2], 2);
        assert!(!fight.units[0].free_casts.contains(&SpellId::FindSteed));
        assert!(fight.unit_cells(2).all(|p| fight.occ[fight.grid.index(p.0, p.1)] == Some(2)));

        fight.units[0].hp -= 5;
        fight.units[2].hp -= 10;
        fight.heal_from_slotted_spell(0, 7, 1);
        assert_eq!(fight.units[2].hp, 20);
        fight.r34_mount_steed(0, 2);
        assert_eq!(fight.units[0].movement, 15);
        assert_eq!(fight.riding_controlled(0), Some(2));
        assert_eq!(fight.units[0].pos, (2, 1));
        fight.execute_action(0, &Act::Move(vec![(2, 1), (2, 2)]));
        assert_eq!(fight.units[0].pos, (2, 1));
        fight.r34_command_steed(0, &Act::SteedDash);
        assert_eq!(fight.units[2].movement, 120);
        fight.r34_command_steed(0, &Act::MoveSteed { path: vec![(2, 1), (3, 1)] });
        assert_eq!(fight.units[2].pos, (3, 1));
        assert_eq!(fight.units[0].pos, (3, 1));
        assert_eq!(fight.occ[fight.grid.index(2, 1)], None);
        fight.r34_dismount_steed(0, (2, 1));
        assert_eq!(fight.units[0].movement, 0);
        assert_eq!(fight.units[0].riding, None);
        assert_eq!(fight.occ[fight.grid.index(2, 1)], Some(0));

        fight.units[0].action = 1;
        fight.do_find_steed(0, SteedType::Fey, (0, 3), 2, false);
        assert!(fight.steed_dismissed(2));
        assert_eq!(fight.units[0].slots[2], 1);
        assert_eq!(fight.units[3].t.attacks[0].damage_type, Dmg::Psychic);
        assert_eq!(fight.occ[fight.grid.index(3, 1)], None);
        fight.units[0].movement = 30;
        fight.move_to(0, (1, 2));
        fight.r34_mount_steed(0, 3);
        let mut actions = Vec::new();
        fight.mount_action_candidates(0, &mut actions, true);
        let step = Act::SteedFeyStep { destination: (4, 3) };
        assert!(actions.contains(&step));
        fight.r34_steed_bonus(0, &step);
        assert_eq!(fight.units[0].pos, (4, 3));
        assert_eq!(fight.units[3].pos, (4, 3));
        assert!(fight.units[3].steed.unwrap().bonus_used);
        assert_eq!(fight.units[3].bonus, 0);
        fight.r34_steed_bonus(0, &Act::SteedFeyStep { destination: (6, 3) });
        assert_eq!(fight.units[3].pos, (4, 3));
        fight.units[3].hp = 0;
        fight.expire_steeds();
        assert!(fight.steed_dismissed(3));
        assert_eq!(fight.occ[fight.grid.index(4, 3)], None);
    }

    #[test]
    fn controlled_steed_runs_start_of_turn_hooks_and_fell_glare_expires_on_paladin_turn() {
        let ids = ["sera_l5".to_owned(), "skeleton-1".to_owned()];
        let placements = [
            Placement { id: ids[0].clone(), x: 1, y: 1 },
            Placement { id: ids[1].clone(), x: 5, y: 1 },
        ];
        let rows = vec!["........".to_owned(); 6];
        let grid = Arc::new(Grid::from_rows(&rows).unwrap());
        let mut fight = Fight::on_map(ContentPool::global(), grid, &ids, &placements, 30, Trace::free(1)).unwrap();
        fight.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
        fight.started = true;
        fight.order = vec![0, 1];
        fight.turn_idx = 0;
        fight.round = 1;
        fight.units[0].action = 1;
        fight.units[0].movement = 30;
        fight.units[0].initiative = 15.0;

        fight.do_find_steed(0, SteedType::Fiend, (2, 1), 2, true);
        fight.r34_apply_heroism(0, vec![2]);
        assert_eq!(fight.units[2].temp_hp, 0);

        // Mounting triggers controlled-steed start-of-turn hooks (Heroism temp HP).
        fight.r34_mount_steed(0, 2);
        assert_eq!(fight.units[2].temp_hp, 2);

        // Fell Glare applied during the Paladin's turn expires at the end of the Paladin's NEXT turn.
        fight.apply_source_fear_until_turn(1, 2, 0);
        assert!(fight.units[1].has(St::Frightened));
        fight.source_fear_end_of_turn(0); // end of current turn (skipped)
        assert!(fight.units[1].has(St::Frightened));
        fight.source_fear_end_of_turn(0); // end of Paladin's next turn (expires)
        assert!(!fight.units[1].has(St::Frightened));
    }
}

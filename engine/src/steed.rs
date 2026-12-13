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
            self.grid.in_bounds(square.0, square.1) && !self.grid.is_blocked(square.0, square.1)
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
        unit.reaction_pref = self.units[caster].reaction_pref;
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
        let killed = self.units[unit].hp <= 0;
        self.units[unit].hp = 0;
        self.units[unit].add_status(St::Dead);
        // The steed's space is free before its rider needs a place to land.
        for (x, y) in self.unit_cells(unit) {
            let index = self.grid.index(x, y);
            if self.occ[index] == Some(unit as u8) {
                self.occ[index] = None;
            }
        }
        if self.units[rider].riding == Some(unit) {
            if self.units[rider].dead() {
                self.units[rider].riding = None;
            } else if !killed || !self.r34_rider_falls(rider, unit, &[]) {
                // SRD 5.2.1 p. 130: the steed only "disappears". Its rider stands
                // where it was; a dying steed goes down first (DC 10 save, p. 16).
                self.r34_land_rider(rider, unit, &[], false);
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
        self.log_status(steed, rider, |_| "mounts {src}".into());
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
        self.log_status(steed, rider, |_| format!("dismounts to [{}, {}]", square.0, square.1));
    }

    fn can_dismount(&self, rider: usize) -> bool {
        let speed = self.speed_of(rider);
        speed > 0 && !self.units[rider].incapacitated()
            && self.units[rider].available_movement() >= speed / 2
    }

    /// Take `rider` off `steed` into a free square that is not in `reserved`:
    /// the steed's own square when it left one (`fallen` is false), else one
    /// within 5 feet (`mounted_combat.fall_off` order), else the nearest one.
    fn r34_land_rider(&mut self, rider: usize, steed: usize, reserved: &[Pos], fallen: bool) {
        let origin = self.units[steed].pos;
        let free = |p: Pos| {
            self.grid.in_bounds(p.0, p.1) && !reserved.contains(&p)
                && self.occ[self.grid.index(p.0, p.1)].is_none() && self.placeable(rider, p)
        };
        let mut landing = (!fallen && free(origin)).then_some(origin);
        if landing.is_none() {
            landing = self.adjacent_mount_spaces(rider, steed).into_iter()
                .filter(|p| !reserved.contains(p)).min();
        }
        if landing.is_none() {
            landing = (0..self.grid.w).flat_map(|x| (0..self.grid.h).map(move |y| (x, y)))
                .filter(|&p| free(p)).min_by_key(|&p| (self.square_distance(origin, p), p));
        }
        // A map without one free square: the rider stays in the saddle.
        let Some(landing) = landing else { return; };
        self.units[rider].riding = None;
        self.move_to(rider, landing);
        self.move_cache = Default::default();
    }

    /// SRD 5.2.1 p. 16 (Falling Off): a DC 10 Dexterity save, or the rider
    /// lands Prone. An Unconscious rider fails it without a roll.
    fn r34_rider_falls(&mut self, rider: usize, steed: usize, reserved: &[Pos]) -> bool {
        let falls = self.units[rider].unconscious()
            || self.save_with_dc(rider, Ability::Dex, 10, false, 0, false, false, false).0 < 10;
        if falls {
            self.r34_land_rider(rider, steed, reserved, true);
            self.units[rider].add_status(St::Prone);
        }
        self.emit_web(crate::web_events::WebEv::StatusEffectApplied {
            src: steed, tgt: rider,
            message: match (falls, self.steed_dismissed(steed)) {
                (true, _) => "falls off the steed and lands Prone",
                (false, true) => "lands standing as the steed disappears (Dexterity save, DC 10)",
                (false, false) => "stays in the saddle (Dexterity save, DC 10)",
            }.to_string(),
        });
        falls
    }

    /// A push is about to move `unit` through `swept` (its own squares on the
    /// way). A pushed rider leaves the saddle (`Map.move_to`); the rider of a
    /// pushed steed saves and does not fall into the steed's way.
    pub(crate) fn r34_before_forced_move(&mut self, unit: usize, swept: &[Pos]) {
        if self.units[unit].riding.take().is_some() {
            self.move_cache = Default::default();
        } else if let Some(owner) = self.units[unit].steed.map(|s| s.owner) {
            if self.units[owner].riding == Some(unit) {
                self.r34_rider_falls(owner, unit, swept);
            }
        }
    }

    /// `unit` has just gone Prone: a rider, or the rider of this steed, saves.
    pub(crate) fn r34_mounted_prone(&mut self, unit: usize) {
        if self.rule_version < 37 { return; }
        if let Some(steed) = self.units[unit].riding {
            self.r34_rider_falls(unit, steed, &[]);
        } else if let Some(owner) = self.units[unit].steed.map(|s| s.owner) {
            if self.units[owner].riding == Some(unit) {
                self.r34_rider_falls(owner, unit, &[]);
            }
        }
    }

    pub(crate) fn knock_prone(&mut self, unit: usize) {
        let already_prone = self.units[unit].prone();
        self.units[unit].do_prone();
        if !already_prone && self.units[unit].prone() {
            self.r34_mounted_prone(unit);
        }
    }

    /// SRD 5.2.1 p. 16: a controlled mount moves on its rider's turn. That was
    /// its turn this round, also if the rider has dismounted since.
    pub(crate) fn steed_turn_taken(&self, unit: usize) -> bool {
        self.rule_version >= 37 && !self.units[unit].dead()
            && self.units[unit].steed.is_some_and(|s| s.controlled_turn.is_some_and(|t| t.0 == self.round))
    }

    /// The steed `rider` controlled this turn and no longer rides.
    pub(crate) fn dismounted_this_turn(&self, rider: usize) -> Option<usize> {
        if self.rule_version < 37 { return None; }
        self.owned_steed(rider).filter(|&s| {
            self.units[s].steed.is_some_and(|st| st.controlled_turn == Some((self.round, self.turn_idx)))
        })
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
        match &command {
            Act::Dash => {
                let feet = self.speed_of(steed);
                self.log_status(rider, steed, |_| format!("takes the Dash action (+{feet} ft)"));
            }
            Act::Disengage => self.log_status(rider, steed, |_| "takes the Disengage action".into()),
            Act::Dodge => self.log_status(rider, steed, |_| "takes the Dodge action".into()),
            Act::Move(path) => {
                let (x, y) = path.last().copied().unwrap_or(self.units[steed].pos);
                self.log_status(rider, steed, |_| format!("carries {{src}} towards [{x}, {y}]"));
            }
            _ => {}
        }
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
                self.grid.in_bounds(x, y) && !self.grid.is_blocked(x, y)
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
                    let rolls = self.roll_dice(unit, "steed.healing_touch", 2, 8);
                    let hp = rolls.iter().sum::<i32>() + steed.level;
                    let before = self.units[*target].hp;
                    self.heal(*target, hp);
                    self.log_status(unit, *target, |f| format!("regains {} HP from {{src}}'s Healing Touch ({})", f.units[*target].hp - before,
                        crate::web_events::fmt_dice_roll(8, &rolls, steed.level, false, hp)));
                }
            (SteedType::Fiend, Act::SteedGlare { target })
                if !self.units[*target].dead() && self.dist(unit, *target) <= 12 && self.can_see(unit, *target) => {
                    let dc = self.spell_dc_for(steed.owner, SpellId::FindSteed);
                    let (save, roll) = self.save_with_dc(*target, Ability::Wis, dc, false, 0, true, false, false);
                    self.log_status(unit, *target, |f| format!("{} {{src}}'s Fell Glare ({})",
                        if save >= dc { "resists" } else if f.immune_to_fright(*target) { "can't be Frightened by" } else { "is Frightened by" },
                        crate::web_events::fmt_save_info(Ability::Wis, Some(&roll), dc)));
                    if save < dc { self.apply_source_fear_until_turn(*target, unit, steed.owner); }
                }
            (SteedType::Fey, Act::SteedFeyStep { destination }) if self.steed_teleport_legal(unit, *destination) => {
                self.move_to(unit, *destination);
                self.move_cache = Default::default();
                self.log_status(unit, unit, |_| format!("uses Fey Step and teleports to [{}, {}]", destination.0, destination.1));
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
        // The rider stands there if she made the save, else the square is free.
        let standing = (!fight.units[0].prone()).then_some(0);
        assert_eq!(fight.occ[fight.grid.index(4, 3)], standing);
        assert_eq!(fight.occ[fight.grid.index(5, 4)], None);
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

    /// Sera (unit 0) on her steed (unit 2, at (4, 4)) and one enemy (unit 1).
    fn mounted(enemy: &str, at: Pos, seed: u64) -> Fight {
        let ids = ["sera_l5".to_owned(), enemy.to_owned()];
        let placements = [
            Placement { id: ids[0].clone(), x: 3, y: 4 },
            Placement { id: ids[1].clone(), x: at.0, y: at.1 },
        ];
        let grid = Arc::new(Grid::from_rows(&vec!["............".to_owned(); 12]).unwrap());
        let mut f = Fight::on_map(ContentPool::global(), grid, &ids, &placements, 30, Trace::free(seed)).unwrap();
        f.set_rule_version(crate::engine::CURRENT_RULE_VERSION);
        f.started = true;
        f.round = 1;
        f.order = vec![0, 1];
        f.units[0].action = 1;
        f.units[0].movement = 30;
        f.do_find_steed(0, SteedType::Celestial, (4, 4), 2, true);
        f.r34_mount_steed(0, 2);
        assert_eq!(f.units[0].riding, Some(2));
        f
    }

    /// Every living creature that does not ride owns exactly its own squares.
    fn check_occupancy(f: &Fight) {
        for y in 0..f.grid.h {
            for x in 0..f.grid.w {
                let here: Vec<usize> = (0..f.units.len())
                    .filter(|&u| !f.units[u].dead() && f.units[u].riding.is_none() && f.unit_occupies(u, (x, y)))
                    .collect();
                assert!(here.len() <= 1, "{here:?} share ({x}, {y})");
                assert_eq!(f.occ[f.grid.index(x, y)].map(usize::from), here.first().copied(), "({x}, {y})");
            }
        }
    }

    #[test]
    fn mounted_rider_has_no_independent_batch_walk_when_an_opponent_is_hidden() {
        let mut f = mounted("skeleton-1", (9, 9), 1);
        assert!(f.units[0].available_movement() > 0);
        for hidden in [false, true] {
            f.units[1].hidden_stealth = hidden.then_some(40);
            let d = f.external_decision(0, false, 0);
            assert_eq!(crate::encode::masked_from(&f, d.team) != 0, hidden);
            assert!(!d.legal.iter().any(|a| matches!(a, Act::Move(_))));
            assert!(d.legal.iter().any(|a| matches!(a, Act::MoveSteed { .. })));
            assert!(d.legal.iter().any(|a| matches!(a, Act::DismountSteed { .. })));
            let paths = crate::batch::destinations(&f, d.actor, d.team, &d.legal);
            assert!(paths.is_empty(), "offered a walk while mounted, hidden={hidden}");
        }
    }

    #[test]
    fn pushed_rider_leaves_the_saddle() {
        // Away from the steed's other squares, and across them.
        for (from, dest) in [((6, 4), (2, 4)), ((3, 4), (6, 4)), ((4, 6), (4, 2)), ((3, 3), (6, 6))] {
            let mut f = mounted("ogre-1", (9, 9), 1);
            f.move_to(1, (0, 10));
            let dest_found = f.push_square_dist(0, from, &[], 10);
            assert_eq!(dest_found, dest, "pushed from {from:?}");
            f.push_to(0, dest);
            assert_eq!((f.units[0].pos, f.units[0].riding), (dest, None));
            assert_eq!(f.units[2].pos, (4, 4));
            check_occupancy(&f);
        }
        // 5 feet do not take her past the steed: she stays where she is.
        let f = mounted("ogre-1", (9, 9), 1);
        assert_eq!(f.push_square_dist(0, (3, 4), &[], 5), (4, 4));
    }

    #[test]
    fn pushed_steed_makes_its_rider_save() {
        let mut fell = 0;
        for seed in 0..200 {
            let mut f = mounted("skeleton-1", (9, 9), seed);
            f.move_to(1, (3, 4));
            f.r35_push_away(1, 2, 2);
            assert_eq!(f.units[2].pos, (6, 4));
            if f.units[0].riding.is_none() {
                fell += 1;
                assert!(f.units[0].prone());
            } else {
                assert_eq!(f.units[0].pos, (6, 4));
            }
            check_occupancy(&f);
        }
        assert!((40..120).contains(&fell), "{fell} of 200 fell");
    }

    #[test]
    fn unconscious_rider_falls_off() {
        for seed in 0..20 {
            let mut f = mounted("skeleton-1", (9, 9), seed);
            let hp = f.units[0].hp + f.units[0].temp_hp;
            f.take_damage(0, hp, Dmg::Force, false, None, Some(1));
            assert!(f.units[0].unconscious() && f.units[0].prone());
            assert_eq!(f.units[0].riding, None);
            assert_ne!(f.units[0].pos, (4, 4));
            check_occupancy(&f);
        }
    }

    #[test]
    fn rider_saves_when_the_steed_dies_and_keeps_a_square() {
        let (mut fell, mut stood) = (0, 0);
        for seed in 0..100 {
            let mut f = mounted("skeleton-1", (9, 9), seed);
            f.units[2].hp = 0;
            f.expire_steeds();
            assert_eq!(f.units[0].riding, None);
            if f.units[0].prone() { fell += 1 } else { stood += 1; assert_eq!(f.units[0].pos, (4, 4)); }
            check_occupancy(&f);
        }
        assert!(fell > 10 && stood > 10, "{fell} fell, {stood} stood");

        // Walled in: the only free squares are the steed's own.
        for seed in 0..20 {
            let mut f = mounted("skeleton-1", (9, 9), seed);
            let mut rows = vec!["HHHHHHHHHHHH".to_owned(); 12];
            for y in [4, 5] { rows[y] = "HHHH..HHHHHH".to_owned(); }
            rows[9] = "HHHHHHHHH.HH".to_owned();
            f.grid = Arc::new(Grid::from_rows(&rows).unwrap());
            f.units[2].hp = 0;
            f.expire_steeds();
            assert_eq!(f.units[0].riding, None);
            check_occupancy(&f);
        }
    }

    #[test]
    fn replaced_steed_leaves_its_rider_standing() {
        for seed in 0..20 {
            let mut f = mounted("skeleton-1", (9, 9), seed);
            f.units[0].action = 1;
            f.do_find_steed(0, SteedType::Fey, (7, 7), 2, false);
            assert!(f.steed_dismissed(2));
            assert_eq!((f.units[0].pos, f.units[0].riding), ((4, 4), None));
            assert!(!f.units[0].prone());
            check_occupancy(&f);
        }
    }

    #[test]
    fn dismounted_steed_has_no_second_turn_in_the_round() {
        let mut f = mounted("skeleton-1", (9, 9), 1);
        assert_eq!(f.order, [0, 2, 1]);
        f.units[0].movement = 30;
        f.r34_dismount_steed(0, (3, 4));
        assert_eq!(f.units[0].riding, None);
        f.battle_end_turn();
        f.next_turn();
        f.skip_dead_turns();
        assert_eq!(f.current(), 1);
        // Next round nobody rides it: it has its own turn again.
        f.next_turn();
        f.start_turn();
        f.battle_end_turn();
        f.next_turn();
        f.skip_dead_turns();
        assert_eq!((f.round, f.current()), (2, 2));
    }
}

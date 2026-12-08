//! Web target allocation: spells that split darts, rays or targets over several creatures.
//!
//! Listing every split grows with the number of creatures to the power of the number of darts
//! (Magic Missile from a level 3 slot against 23 creatures has 80,730 splits), so a human turn
//! gets ONE candidate per casting. It carries its limits (`Allocation`), the player's client
//! sends the picks, and `Fight::allocate` checks them. Heightened Spell works the same way: the
//! first pick is the creature that gets Disadvantage, and for an area it is the only pick.

use crate::content::SpellId;
use crate::engine::{Act, Fight};
use crate::spells::{Cast, Mm, TargetTypes};

/// The legal picks of one casting.
#[derive(Clone, Debug, PartialEq)]
pub struct Allocation {
    /// Creatures that can be picked; a pick is an index into this list.
    pub pool: Vec<usize>,
    pub min: usize,
    pub max: usize,
    /// Whether one creature can be picked more than once (darts, rays, beams).
    pub repeat: bool,
    /// Every two picked creatures must be at most this many feet apart.
    pub apart_ft: Option<i32>,
}

impl Fight {
    /// What the player still chooses for `cast`, if anything.
    pub fn cast_allocation(&self, u: usize, cast: &Cast) -> Option<Allocation> {
        if cast.point.is_none() {
            return self.allocation(u, cast.spell, cast.at_level, cast.free);
        }
        let heightened = self.rule_version >= 37 && cast.mm == Some(Mm::Heightened);
        heightened.then(|| Allocation {
            pool: self.heightened_eligible_targets(u, cast), min: 1, max: 1, repeat: false, apart_ft: None,
        })
    }

    /// The split of a casting, or `None` when it has at most one target to choose.
    pub(crate) fn allocation(&self, u: usize, spell: SpellId, at_level: i32, free: bool) -> Option<Allocation> {
        use SpellId::*;
        if self.rule_version < 37 {
            return None;
        }
        let template = &self.units[u].t;
        let by_name = |pool: &mut Vec<usize>| {
            pool.sort_by(|&a, &b| {
                self.units[a].t.name.cmp(&self.units[b].t.name).then_with(|| self.units[a].id.cmp(&self.units[b].id))
            })
        };
        let mut apart_ft = None;
        let (mut pool, min, max, repeat) = match spell {
            MagicMissile | ScorchingRay | EldritchBlast => {
                let count = match spell {
                    MagicMissile => 3 + (at_level - 1),
                    ScorchingRay => crate::spells::ScorchingRays::count(at_level),
                    _ => self.r36_eldritch_blast_beams(u) as i32,
                };
                if count <= 1 {
                    return None;
                }
                (self.acquire_targets(u, 120, TargetTypes::Enemies), count as usize, count as usize, true)
            }
            Bless | Aid | Command | Heroism => {
                let (range, types, num, min) = self.spell_param(u, spell, at_level);
                let mut pool = self.acquire_targets(u, range, types);
                if spell == Heroism {
                    pool.retain(|&t| self.lay_on_hands_in_reach(u, t));
                }
                (pool, min as usize, num as usize, false)
            }
            Invisibility => {
                let self_only = template.caster.as_ref().is_some_and(|c| c.self_only.contains(&Invisibility)) && at_level <= 2;
                if self_only || (free && template.one_with_shadows) {
                    return None;
                }
                (self.acquire_targets(u, 5, TargetTypes::AlliesSelf), 1, (1 + (at_level - 2).max(0)) as usize, false)
            }
            BeaconOfHope => {
                let pool = self.acquire_targets(u, 30, TargetTypes::AlliesSelfEnemies);
                let max = pool.len();
                (pool, 1, max, false)
            }
            Longstrider => {
                let team = self.units[u].team;
                let mut pool: Vec<usize> = (0..self.units.len())
                    .filter(|&t| self.units[t].team == team && self.dist(u, t) <= 1)
                    .collect();
                by_name(&mut pool);
                (pool, 1, at_level.max(1) as usize, false)
            }
            HoldPerson => {
                let team = self.units[u].team;
                let mut pool: Vec<usize> = (0..self.units.len())
                    .filter(|&t| {
                        self.units[t].team != team && self.units[t].t.humanoid && self.dist(u, t) <= 12 && self.can_see(u, t)
                    })
                    .collect();
                by_name(&mut pool);
                apart_ft = Some(30);
                (pool, 1, (1 + (at_level - 2).max(0)) as usize, false)
            }
            _ => return None,
        };
        pool.retain(|&t| {
            let own = t == u || self.allies(u, t);
            !self.units[t].dead()
                && if spell.harmful() { !own && !self.is_charmed_by(u, t) } else { spell == BeaconOfHope || !self.opposing(u, t) }
        });
        let max = if repeat { max } else { max.min(pool.len()) };
        (!pool.is_empty() && max > 1).then_some(Allocation { pool, min, max, repeat, apart_ft })
    }

    /// `cast` with the picked targets, or `None` when the picks break the limits.
    pub fn allocate(&self, cast: &Cast, a: &Allocation, picks: &[usize]) -> Option<Cast> {
        if !(a.min..=a.max).contains(&picks.len()) {
            return None;
        }
        let heightened_target = match cast.mm {
            Some(Mm::Heightened) => Some(*a.pool.get(*picks.first()?)?),
            _ => None,
        };
        if cast.point.is_some() {
            return Some(Cast { heightened_target, ..cast.clone() });
        }
        let mut picks = picks.to_vec();
        // Rays and beams are fired one after the other, in the player's order.
        if !matches!(cast.spell, SpellId::ScorchingRay | SpellId::EldritchBlast) {
            picks.sort_unstable();
        }
        let mut targets = Vec::with_capacity(picks.len());
        for pick in picks {
            let t = *a.pool.get(pick)?;
            if !a.repeat && targets.contains(&t) {
                return None;
            }
            if a.apart_ft.is_some_and(|ft| targets.iter().any(|&o| self.dist(o, t) * 5 > ft)) {
                return None;
            }
            targets.push(t);
        }
        let in_pool_order = matches!(cast.spell, SpellId::Longstrider | SpellId::HoldPerson);
        if !in_pool_order && !matches!(cast.spell, SpellId::ScorchingRay | SpellId::EldritchBlast) {
            targets.sort_by(|&x, &y| self.units[x].id.cmp(&self.units[y].id));
        }
        Some(Cast { multi: !in_pool_order || targets.len() > 1, targets, heightened_target, ..cast.clone() })
    }

    /// The picks of the candidate itself: everything on the nearest creature, or the nearest
    /// creatures up to the limit (never an enemy for a beneficial spell).
    fn default_picks(&self, u: usize, cast: &Cast, a: &Allocation) -> Vec<usize> {
        let mut near: Vec<usize> = (0..a.pool.len())
            .filter(|&i| cast.spell.harmful() || !self.opposing(u, a.pool[i]))
            .collect();
        near.sort_by_key(|&i| (self.dist(u, a.pool[i]), i));
        if a.repeat {
            return vec![near[0]; a.max];
        }
        let mut picks: Vec<usize> = Vec::new();
        for i in near {
            let fits = |&p: &usize| a.apart_ft.is_none_or(|ft| self.dist(a.pool[p], a.pool[i]) * 5 <= ft);
            if picks.len() < a.max && picks.iter().all(fits) {
                picks.push(i);
            }
        }
        picks
    }

    /// One candidate per casting option (Command word, Metamagic) of an allocated spell.
    pub(crate) fn allocated_casts(&self, u: usize, spell: SpellId, at_level: i32, free: bool, a: &Allocation, out: &mut Vec<Act>) {
        let words: Vec<Option<crate::reactions::CommandWord>> = if spell == SpellId::Command {
            crate::reactions::CommandWord::ALL.into_iter().map(Some).collect()
        } else {
            vec![None]
        };
        for cmd in words {
            let whole = Cast {
                spell, at_level, free,
                targets: a.pool.clone(), multi: true, point: None,
                mm: None, heightened_target: None, dt: None, cmd, hex_ability: None,
            };
            let mut casts = Vec::new();
            self.metamagic_variants(u, &whole, &mut casts);
            casts.push(Act::Spell(Box::new(whole)));
            let mut offered = Vec::new();
            for act in casts {
                let Act::Spell(cast) = act else { continue };
                if offered.contains(&cast.mm) {
                    continue; // Heightened Spell lists a variant per creature
                }
                offered.push(cast.mm);
                if let Some(cast) = self.allocate(&cast, a, &self.default_picks(u, &cast, a)) {
                    out.push(Act::Spell(Box::new(cast)));
                }
            }
        }
    }
}

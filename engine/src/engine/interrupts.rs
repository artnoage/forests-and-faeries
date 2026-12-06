//! Phase 3c: Consolidated interrupt & continuation frames (`Continuation`,
//! `ContinuationStack`, `InterruptedMove`, and Step 4B `SpellCastReaction`).
//!
//! Unifies Rule 33 reactions (`PendingDecision`), Rule 34/35 post-hit
//! continuations (`AttackContinuation`), Champion Remarkable Athlete
//! interrupted movement (`InterruptedMove`), and a drop-in `SpellCastReaction`
//! slot prepared for Step 4B `Counterspell` (SRD 5.2.1 p. 119).

use crate::content::SpellId;
use crate::map::Pos;
use crate::reactions::{AttackContinuation, PendingDecision, PendingWindowKind};

use super::Fight;

/// Interrupted movement continuation frame (Champion Remarkable Athlete crit-move
/// and Opportunity Attack chains, shared between `engine` and `present`).
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct InterruptedMove {
    pub champion: usize,
    pub mover: usize,
    pub requested: Vec<Pos>,
    pub moves: Vec<Pos>,
    pub opportunities: Vec<(usize, usize)>,
}

/// Step 4B `Counterspell` (SRD 5.2.1 p. 119) continuation slot.
///
/// Carried across serial spell-cast reaction prompts before the spell resolves
/// so any eligible enemy within 60 ft who can see the caster can attempt to
/// counter the casting without introducing a bespoke fourth interrupt struct.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct SpellCastReaction {
    pub caster: usize,
    pub spell: SpellId,
    pub cast_level: i32,
    pub target_units: Vec<usize>,
    pub target_point: Option<Pos>,
    pub remaining_reactors: Vec<usize>,
    pub cursor: usize,
    pub countered: bool,
}

impl SpellCastReaction {
    /// Create a fresh spell-cast reaction window for a casting by `caster`.
    pub fn new(
        caster: usize,
        spell: SpellId,
        cast_level: i32,
        target_units: Vec<usize>,
        target_point: Option<Pos>,
        remaining_reactors: Vec<usize>,
    ) -> Self {
        Self {
            caster,
            spell,
            cast_level,
            target_units,
            target_point,
            remaining_reactors,
            cursor: 0,
            countered: false,
        }
    }

    /// Next reactor awaiting a Counterspell decision, if any.
    #[inline]
    pub fn next_reactor(&self) -> Option<usize> {
        if self.countered {
            None
        } else {
            self.remaining_reactors.get(self.cursor).copied()
        }
    }

    /// Advance past the current reactor; sets `countered` when the spell is negated.
    #[inline]
    pub fn record_decision(&mut self, countered: bool) {
        if countered {
            self.countered = true;
        }
        if self.cursor < self.remaining_reactors.len() {
            self.cursor += 1;
        }
    }
}

/// One stackable frame on the consolidated interrupt/continuation stack.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Continuation {
    Attack(AttackContinuation),
    Move(InterruptedMove),
    Reaction(PendingDecision),
    SpellCast(SpellCastReaction),
}

impl Continuation {
    /// Unit currently responsible for resolving this continuation frame, if any.
    pub fn actor(&self) -> Option<usize> {
        match self {
            Continuation::Attack(c) => Some(c.attacker),
            Continuation::Move(m) => Some(m.champion),
            Continuation::Reaction(d) => Some(d.actor),
            Continuation::SpellCast(s) => s.next_reactor(),
        }
    }
}

/// LIFO stack of nested continuations (e.g. Move -> OA -> Shield / Counterspell).
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct ContinuationStack {
    frames: Vec<Continuation>,
}

impl ContinuationStack {
    #[inline]
    pub fn new() -> Self {
        Self { frames: Vec::new() }
    }

    #[inline]
    pub fn push(&mut self, frame: Continuation) {
        self.frames.push(frame);
    }

    #[inline]
    pub fn pop(&mut self) -> Option<Continuation> {
        self.frames.pop()
    }

    #[inline]
    pub fn top(&self) -> Option<&Continuation> {
        self.frames.last()
    }

    #[inline]
    pub fn top_mut(&mut self) -> Option<&mut Continuation> {
        self.frames.last_mut()
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.frames.is_empty()
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.frames.len()
    }

    #[inline]
    pub fn active_actor(&self) -> Option<usize> {
        self.top().and_then(Continuation::actor)
    }

    #[inline]
    pub fn has_spell_cast_reaction(&self) -> bool {
        self.frames.iter().any(|f| matches!(f, Continuation::SpellCast(_)))
    }
}

impl Fight {
    /// View the currently open engine interrupt as a unified `Continuation` frame.
    pub fn active_continuation(&self) -> Option<Continuation> {
        let dec = self.pending_decision.as_ref()?;
        match &dec.kind {
            PendingWindowKind::PostHitSmiteOffer { continuation } => {
                Some(Continuation::Attack(continuation.clone()))
            }
            PendingWindowKind::SpellCastReaction(scr) => {
                Some(Continuation::SpellCast(scr.clone()))
            }
            _ => Some(Continuation::Reaction(dec.clone())),
        }
    }

    /// SRD 5.2.1 p. 119 `Counterspell` eligibility predicate: enemy reactor is
    /// conscious, not Incapacitated, has a Reaction available, is within
    /// `range_ft` (typically 60 ft) of `caster`, and can see `caster`.
    pub fn can_counterspell_candidate(&self, caster: usize, reactor: usize, range_ft: i32) -> bool {
        if caster == reactor || caster >= self.units.len() || reactor >= self.units.len() {
            return false;
        }
        let u_c = &self.units[caster];
        let u_r = &self.units[reactor];
        if u_c.team == u_r.team || !u_r.conscious() || !u_r.has_reaction() {
            return false;
        }
        let dist_sq = self.dist(reactor, caster);
        if dist_sq * 5 > range_ft {
            return false;
        }
        self.can_see(reactor, caster)
    }

    /// Eligible enemy reactors for a `SpellCastReaction` (in initiative/unit order).
    pub fn counterspell_candidates(&self, caster: usize, range_ft: i32) -> Vec<usize> {
        (0..self.units.len())
            .filter(|&r| self.can_counterspell_candidate(caster, r, range_ft))
            .collect()
    }
}

#[cfg(test)]
mod phase3c_tests {
    use super::*;
    use crate::content::SpellId;
    use crate::engine::{Fight, St, CURRENT_RULE_VERSION};
    use crate::reactions::{DecisionClass, PendingDecision, PendingWindowKind};
    use crate::tape::Placement;
    use crate::trace::Trace;

    fn fight_counterspell() -> Fight {
        let grid = std::sync::Arc::new(crate::map::Grid::from_rows(&["............"; 12]).unwrap());
        let ids: Vec<String> = vec![
            "ilyra".into(),
            "goblin_warrior-1".into(),
            "goblin_warrior-2".into(),
        ];
        let placements = vec![
            Placement { id: "ilyra".into(), x: 1, y: 1 },
            Placement { id: "goblin_warrior-1".into(), x: 6, y: 1 }, // 25 ft away (within 60 ft)
            Placement { id: "goblin_warrior-2".into(), x: 11, y: 11 }, // 50 ft away (Chebyshev 10 sq = 50 ft)
        ];
        let mut f = Fight::on_map(
            crate::content::ContentPool::global(),
            grid,
            &ids,
            &placements,
            50,
            Trace::free(99),
        )
        .unwrap();
        f.set_rule_version(CURRENT_RULE_VERSION);
        f
    }

    #[test]
    fn continuation_stack_handles_nested_move_attack_and_spell_cast() {
        let mut stack = ContinuationStack::new();
        assert!(stack.is_empty());

        stack.push(Continuation::Move(InterruptedMove {
            champion: 0,
            mover: 1,
            requested: vec![(2, 1), (3, 1)],
            moves: vec![(2, 1)],
            opportunities: vec![(0, 0)],
        }));
        assert_eq!(stack.len(), 1);
        assert_eq!(stack.active_actor(), Some(0));

        let mut scr = SpellCastReaction::new(0, SpellId::Fireball, 3, vec![1, 2], Some((6, 1)), vec![1, 2]);
        assert_eq!(scr.next_reactor(), Some(1));
        scr.record_decision(false);
        assert_eq!(scr.next_reactor(), Some(2));
        scr.record_decision(true);
        assert_eq!(scr.next_reactor(), None);
        assert!(scr.countered);

        stack.push(Continuation::SpellCast(SpellCastReaction::new(
            0,
            SpellId::Shield,
            1,
            vec![0],
            None,
            vec![1],
        )));
        assert!(stack.has_spell_cast_reaction());
        assert_eq!(stack.active_actor(), Some(1));

        assert!(matches!(stack.pop(), Some(Continuation::SpellCast(_))));
        assert!(!stack.has_spell_cast_reaction());
        assert_eq!(stack.active_actor(), Some(0));
        assert!(matches!(stack.pop(), Some(Continuation::Move(_))));
        assert!(stack.is_empty());
    }

    #[test]
    fn spell_cast_reaction_eligibility_and_active_continuation() {
        let mut f = fight_counterspell();
        assert_eq!(f.counterspell_candidates(0, 60), vec![1, 2]);
        assert_eq!(f.counterspell_candidates(0, 30), vec![1]);

        // Spent reaction or Incapacitated disqualifies reactor.
        f.units[1].reaction = 0;
        assert_eq!(f.counterspell_candidates(0, 60), vec![2]);
        f.units[2].add_status(St::Incapacitated);
        assert!(f.counterspell_candidates(0, 60).is_empty());

        // Active continuation exposes SpellCastReaction cleanly when pending.
        let scr = SpellCastReaction::new(0, SpellId::Fireball, 3, vec![1], Some((6, 1)), vec![1]);
        f.pending_decision = Some(PendingDecision {
            window_id: 1,
            window_key: "spell_cast_reaction".into(),
            class: DecisionClass::GenuineReaction,
            actor: 1,
            active_turn_idx: 0,
            title: "Counterspell".into(),
            prompt: "Counterspell Fireball?".into(),
            trigger_unit: Some(0),
            options: Vec::new(),
            decline_label: "Decline".into(),
            can_decline: true,
            kind: PendingWindowKind::SpellCastReaction(scr.clone()),
        });
        assert_eq!(f.active_continuation(), Some(Continuation::SpellCast(scr)));
    }
}

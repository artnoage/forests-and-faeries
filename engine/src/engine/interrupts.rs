//! Interrupted movement, shared between `engine` and `present`.

use crate::map::Pos;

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

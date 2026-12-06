use std::cell::RefCell;

use crate::engine::Fight;
use crate::env::Env;

use super::features::encode;
use super::schema::*;

// ----------------------------------------------------------------------------
// Buffers
// ----------------------------------------------------------------------------

/// One observation's buffers, owned by the caller (one batch slot): `K` is
/// `cand_mask.len()`, at least the decision's legal row count. The widths
/// follow `version` (`creature_rel` is empty for `ember-gen-v1`).
pub struct ObsSlot<'a> {
    pub version: Version,
    pub creatures: &'a mut [f32],
    pub creature_ids: &'a mut [i16],
    pub creature_mask: &'a mut [bool],
    pub map: &'a mut [u8],
    pub global: &'a mut [f32],
    pub cands: &'a mut [f32],
    pub cand_ids: &'a mut [i16],
    pub cand_tgt: &'a mut [i16],
    pub cand_tgt_n: &'a mut [u8],
    pub cand_cell: &'a mut [i16],
    pub cand_mask: &'a mut [bool],
    pub actor: &'a mut i16,
    pub native_raw: &'a mut [f32],
    pub native_dropped: &'a mut [bool],
    pub native_choice: &'a mut i16,
    /// `[N, N, R]` relations (`ember-gen-v2`; empty for v1).
    pub creature_rel: &'a mut [u8],
}

impl ObsSlot<'_> {
    pub fn k(&self) -> usize {
        self.cand_mask.len()
    }

    pub(super) fn check(&self) -> Result<(), String> {
        let k = self.k();
        let v = self.version;
        let sizes = [
            ("creatures", self.creatures.len(), N * v.creature()),
            ("creature_ids", self.creature_ids.len(), N * 3),
            ("creature_mask", self.creature_mask.len(), N),
            ("map", self.map.len(), v.map_channels() * CELLS),
            ("global", self.global.len(), v.global()),
            ("cands", self.cands.len(), k * v.cand()),
            ("cand_ids", self.cand_ids.len(), k * 3),
            ("cand_tgt", self.cand_tgt.len(), k * T),
            ("cand_tgt_n", self.cand_tgt_n.len(), k * T),
            ("cand_cell", self.cand_cell.len(), k),
            ("native_raw", self.native_raw.len(), k),
            ("native_dropped", self.native_dropped.len(), k),
            ("creature_rel", self.creature_rel.len(), N * N * v.relations()),
        ];
        for (name, got, want) in sizes {
            if got != want {
                return Err(format!("buffer {name}: {got} values, expected {want} (K = {k}, {})", v.name()));
            }
        }
        Ok(())
    }
}

/// An owned observation (tools, tests).
#[derive(Clone, Debug)]
pub struct Obs {
    pub version: Version,
    pub k: usize,
    pub creatures: Vec<f32>,
    pub creature_ids: Vec<i16>,
    pub creature_mask: Vec<bool>,
    pub map: Vec<u8>,
    pub global: Vec<f32>,
    pub cands: Vec<f32>,
    pub cand_ids: Vec<i16>,
    pub cand_tgt: Vec<i16>,
    pub cand_tgt_n: Vec<u8>,
    pub cand_cell: Vec<i16>,
    pub cand_mask: Vec<bool>,
    pub actor: i16,
    pub native_raw: Vec<f32>,
    pub native_dropped: Vec<bool>,
    pub native_choice: i16,
    /// `[N, N, R]` (`ember-gen-v2`; empty for v1).
    pub creature_rel: Vec<u8>,
}

impl Obs {
    /// Buffers for `k` candidate rows (the default version).
    pub fn new(k: usize) -> Obs {
        Obs::with_version(k, Version::default())
    }

    /// Buffers for `k` candidate rows of `version`.
    pub fn with_version(k: usize, version: Version) -> Obs {
        let v = version;
        Obs {
            version,
            k,
            creatures: vec![0.0; N * v.creature()],
            creature_ids: vec![-1; N * 3],
            creature_mask: vec![false; N],
            map: vec![0; v.map_channels() * CELLS],
            global: vec![0.0; v.global()],
            cands: vec![0.0; k * v.cand()],
            cand_ids: vec![-1; k * 3],
            cand_tgt: vec![-1; k * T],
            cand_tgt_n: vec![0; k * T],
            cand_cell: vec![-1; k],
            cand_mask: vec![false; k],
            actor: -1,
            native_raw: vec![0.0; k],
            native_dropped: vec![false; k],
            native_choice: -1,
            creature_rel: vec![0; N * N * v.relations()],
        }
    }

    pub fn slot(&mut self) -> ObsSlot<'_> {
        ObsSlot {
            version: self.version,
            creatures: &mut self.creatures,
            creature_ids: &mut self.creature_ids,
            creature_mask: &mut self.creature_mask,
            map: &mut self.map,
            global: &mut self.global,
            cands: &mut self.cands,
            cand_ids: &mut self.cand_ids,
            cand_tgt: &mut self.cand_tgt,
            cand_tgt_n: &mut self.cand_tgt_n,
            cand_cell: &mut self.cand_cell,
            cand_mask: &mut self.cand_mask,
            actor: &mut self.actor,
            native_raw: &mut self.native_raw,
            native_dropped: &mut self.native_dropped,
            native_choice: &mut self.native_choice,
            creature_rel: &mut self.creature_rel,
        }
    }

    /// Encode with exactly the decision's row count (`K` = legal rows), in
    /// the default version.
    pub fn of(env: &Env, team: Option<u8>, offset: (i32, i32), obj: &Objective) -> Result<Obs, String> {
        Obs::of_version(env, team, offset, obj, Version::default())
    }

    /// [`Obs::of`] in `version`.
    pub fn of_version(env: &Env, team: Option<u8>, offset: (i32, i32), obj: &Objective, version: Version) -> Result<Obs, String> {
        let k = env.decision().map_or(0, |d| d.legal.len());
        let mut o = Obs::with_version(k, version);
        encode(env, team, offset, obj, &mut o.slot())?;
        Ok(o)
    }

    /// A 64-bit FNV-1a digest of every array's bytes (determinism and golden
    /// tests; float bits, so NaN payloads count).
    pub fn digest(&self) -> u64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        let mut eat = |bytes: &[u8]| {
            for &b in bytes {
                h ^= b as u64;
                h = h.wrapping_mul(0x0000_0100_0000_01b3);
            }
        };
        for v in [&self.creatures, &self.global, &self.cands, &self.native_raw] {
            for x in v.iter() {
                eat(&x.to_bits().to_le_bytes());
            }
        }
        for v in [&self.creature_ids, &self.cand_ids, &self.cand_tgt, &self.cand_cell] {
            for x in v.iter() {
                eat(&x.to_le_bytes());
            }
        }
        for v in [&self.creature_mask, &self.cand_mask, &self.native_dropped] {
            for x in v.iter() {
                eat(&[*x as u8]);
            }
        }
        eat(&self.map);
        eat(&self.cand_tgt_n);
        eat(&self.actor.to_le_bytes());
        eat(&self.native_choice.to_le_bytes());
        // v2 only (empty in v1, so v1 digests are the v1 encoder's)
        eat(&self.creature_rel);
        h
    }
}

/// The objective as the trainer configures it (global features 2-3; the
/// environment does not know it).
#[derive(Clone, Copy, Debug)]
pub struct Objective {
    pub standing_weight: f32,
    /// `health_score` (true) or native elimination (false).
    pub health: bool,
}

impl Default for Objective {
    fn default() -> Objective {
        Objective { standing_weight: 0.5, health: true }
    }
}

/// The per-team visibility mask: creatures of the other team that are
/// hidden and seen (`Fight::can_see`: passive Perception against the
/// Stealth total, then line of sight) by no conscious member of `view`.
pub fn masked_from(f: &Fight, view: u8) -> u32 {
    let mut m = 0u32;
    for (i, u) in f.units.iter().enumerate().take(N) {
        if u.team == view || !u.hidden() {
            continue;
        }
        let seen = f.units.iter().enumerate().any(|(o, x)| x.team == view && x.conscious() && f.can_see(o, i));
        if !seen {
            m |= 1 << i;
        }
    }
    m
}

/// What [`encode`] wrote besides the arrays.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Encoded {
    /// The view team.
    pub team: u8,
    /// Real creatures and legal rows (both prefixes).
    pub creatures: usize,
    pub legal: usize,
    pub actor: i16,
    pub native_choice: i16,
}

/// A canvas offset for a `w` x `h` map drawn from `seed` (training's random
/// placement, GENERAL_ENV.md §5.3); every placement that fits is possible.
pub fn random_offset(w: i32, h: i32, seed: u64) -> (i32, i32) {
    let mut z = seed.wrapping_add(0x9E37_79B9_7F4A_7C15);
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^= z >> 31;
    let fx = (S as i32 - w + 1).max(1) as u64;
    let fy = (S as i32 - h + 1).max(1) as u64;
    ((z % fx) as i32, ((z >> 32) % fy) as i32)
}

// ----------------------------------------------------------------------------
// Scratch (per thread; no allocation per call once warm)
// ----------------------------------------------------------------------------

pub(super) const INF: u16 = u16::MAX;

pub(super) struct Scratch {
    /// Actor BFS steps per map cell (`INF`: unreachable).
    pub(super) steps: Vec<u16>,
    /// Steps to the nearest conscious enemy of the view team (walls only).
    pub(super) enemy_steps: Vec<u16>,
    pub(super) threat: Vec<u8>,
    pub(super) exposure: Vec<u8>,
    /// Per creature: position in the initiative order (-1 none), DPR estimate.
    pub(super) order_pos: Vec<i32>,
    pub(super) dpr: Vec<f64>,
    /// Per creature (`ember-gen-v2`), one bit per creature `j`: the active
    /// sources of its Frightened, the creatures whose save effect it is immune
    /// to, the creatures whose effect it is under ([`relation_masks`]).
    pub(super) fear: Vec<u32>,
    pub(super) immune: Vec<u32>,
    pub(super) effect: Vec<u32>,
}

impl Scratch {
    fn new() -> Scratch {
        Scratch {
            steps: vec![INF; CELLS],
            enemy_steps: vec![INF; CELLS],
            threat: vec![0; CELLS],
            exposure: vec![0; CELLS],
            order_pos: Vec::with_capacity(256),
            dpr: Vec::with_capacity(256),
            fear: Vec::with_capacity(N),
            immune: Vec::with_capacity(N),
            effect: Vec::with_capacity(N),
        }
    }
}

thread_local! {
    pub(super) static SCRATCH: RefCell<Scratch> = RefCell::new(Scratch::new());
}


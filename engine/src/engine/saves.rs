use crate::content::{Ability, Dmg};
use crate::dice::plus_string_modifier;
use crate::effects::{EffKey, HookEv};
use crate::tape::Ev;
use crate::trace::RollMode;

use super::actions::Act;
use super::state::{team_name, Fight, St};

impl Fight {
    // ------------------------------------------------------------------
    // Dice
    // ------------------------------------------------------------------

    /// `count` normal draws of d`sides`.
    pub fn roll_dice(&mut self, who: usize, tag: &str, count: i32, sides: i32) -> Vec<i32> {
        let mut out = Vec::with_capacity(count.max(0) as usize);
        for _ in 0..count {
            let v = self.trace.draw(&self.units[who].id, tag, sides, RollMode::Normal).one();
            out.push(v);
        }
        out
    }

    /// One d20 (or a 2-sample for advantage/disadvantage), returning `(selected_face, raw_draw)`.
    pub(crate) fn roll_d20_raw(&mut self, who: usize, tag: &str, mode: RollMode) -> (i32, crate::tape::DrawVal) {
        let v = self.trace.draw(&self.units[who].id, tag, 20, mode);
        let face = match mode {
            RollMode::Normal => v.one(),
            RollMode::Advantage => {
                let [a, b] = v.pair();
                a.max(b)
            }
            RollMode::Disadvantage => {
                let [a, b] = v.pair();
                a.min(b)
            }
        };
        (face, v)
    }

    /// One d20 (or a 2-sample for advantage/disadvantage). Returns the
    /// selected face (`_sum_rolls`: max for advantage, min for disadvantage).
    pub fn roll_d20(&mut self, who: usize, tag: &str, mode: RollMode) -> i32 {
        self.roll_d20_raw(who, tag, mode).0
    }

    /// `Entity.save_throw(save, battle, opts={'dc': dc})` returning `(total, formatted_roll)`.
    pub(crate) fn save_throw_fmt(&mut self, u: usize, ab: Ability) -> (i32, String) {
        self.save_throw_disadvantage(u, ab, false)
    }

    pub(crate) fn save_throw_disadvantage(&mut self, u: usize, ab: Ability, disadvantage: bool) -> (i32, String) {
        self.save_throw_with_cover(u, ab, disadvantage, 0)
    }

    /// `Entity._roll_save_throw` auto-fail: Paralyzed creatures fail Strength
    /// and Dexterity saves; rule 26 adds Unconscious (SRD 5.2.1 p. 191; the
    /// engine models no Petrified or Stunned creature).
    #[inline]
    pub(crate) fn auto_fails_save(&self, u: usize, ab: Ability) -> bool {
        matches!(ab, Ability::Str | Ability::Dex)
            && (self.units[u].has(St::Paralyzed)
                || (self.rule_version >= 37 && self.units[u].has(St::Unconscious))
                || (self.rule_version >= 37 && self.units[u].has(St::Stunned)))
    }

    pub(crate) fn save_throw_with_cover(&mut self, u: usize, ab: Ability, disadvantage: bool, cover: i32) -> (i32, String) {
        self.save_throw_ex(u, ab, disadvantage, cover, false, false, false)
    }

    pub(crate) fn save_throw_ex(
        &mut self,
        u: usize,
        ab: Ability,
        disadvantage: bool,
        cover: i32,
        is_magical: bool,
        is_charmed: bool,
        extra_adv: bool,
    ) -> (i32, String) {
        if self.auto_fails_save(u, ab) {
            // `DieRoll.roll("1")` -> `DieRoll([1], 0, 0)` -> `describe() == "0"`, `result() == 1`
            return (1, "0 = 1".to_string());
        }
        let m = self.units[u].save_mod(ab) + cover;
        // Rage: Advantage on Strength saves; Danger Sense: on Dexterity saves
        // unless Incapacitated (2024); Magic Resistance: on saves vs spells &
        // magical effects; Fey Ancestry: on saves vs Charmed.
        let adv_rage = ab == Ability::Str && self.is_raging(u);
        let adv_danger = ab == Ability::Dex && self.units[u].t.danger_sense && !self.units[u].incapacitated();
        let adv_dodge = ab == Ability::Dex && self.rule_version >= 17 && self.benefits_from_dodge(u);
        let adv_mr = is_magical && self.units[u].t.magic_resistance;
        let adv_fey = is_charmed && self.units[u].t.fey_ancestry;
        let adv_beacon = ab == Ability::Wis && self.has_effect(u, EffKey::BeaconOfHope);
        let adv = adv_rage || adv_danger || adv_dodge || adv_mr || adv_fey || adv_beacon || extra_adv;
        // Heightened Spell: the first opponent of the caster to save rolls
        // with Disadvantage (`metamagic.heightened_disadvantage`).
        // Restrained: Disadvantage on Dexterity saving throws.
        let dis_restrained = ab == Ability::Dex && self.is_restrained(u);
        let mut dis_heightened = false;
        let mut dis = disadvantage || dis_restrained;
        if let Some((caster, explicit, used)) = self.heightened {
            let matches = match explicit {
                Some(ht) => u == ht,
                None => !used && caster != u && self.opposing(caster, u),
            };
            if matches {
                self.heightened = Some((caster, explicit, true));
                dis = true;
                dis_heightened = true;
            }
        }
        let mode = Fight::mode_of(adv, dis);
        let (face, dv) = self.roll_d20_raw(u, ab.save_tag(), mode);
        let mut total = face + m;
        let bless = if self.has_effect(u, EffKey::Bless) {
            let b = self.roll_dice(u, "bless", 1, 4)[0];
            total += b;
            Some(b)
        } else {
            None
        };
        let fmt = if self.web_events.is_some() {
            let mut s = crate::web_events::fmt_d20_roll(dv, mode, m, bless);
            if self.rule_version >= 37 && (adv || dis) {
                let mut adv_reasons: Vec<&'static str> = Vec::new();
                if adv_mr { adv_reasons.push("Magic Resistance"); }
                if adv_fey { adv_reasons.push("Fey Ancestry"); }
                if adv_rage { adv_reasons.push("Rage"); }
                if adv_danger { adv_reasons.push("Danger Sense"); }
                if adv_dodge { adv_reasons.push("Dodge"); }
                if adv_beacon { adv_reasons.push("Beacon of Hope"); }
                if extra_adv { adv_reasons.push("in combat"); }
                let mut dis_reasons: Vec<&'static str> = Vec::new();
                if dis_heightened { dis_reasons.push("Heightened Spell"); }
                if dis_restrained { dis_reasons.push("Restrained"); }
                if disadvantage { dis_reasons.push("trait"); }
                let mut parts: Vec<String> = Vec::new();
                if !adv_reasons.is_empty() {
                    parts.push(format!("Advantage from {}", adv_reasons.join(", ")));
                }
                if !dis_reasons.is_empty() {
                    parts.push(format!("Disadvantage from {}", dis_reasons.join(", ")));
                }
                if !parts.is_empty() {
                    if adv && dis {
                        parts.push("the two cancel".to_string());
                    }
                    s.push_str(&format!(" [{}]", parts.join("; ")));
                }
            }
            s
        } else {
            String::new()
        };
        (total, fmt)
    }

    /// Saving throw against a known `dc`, triggering automatic post-failure
    /// Bardic Inspiration (SRD 5.2.1, rules v18+) when rolling the die's max
    /// can turn the failure into a success.
    #[allow(clippy::too_many_arguments)]
    pub fn save_with_dc(
        &mut self,
        u: usize,
        ab: Ability,
        dc: i32,
        disadvantage: bool,
        cover: i32,
        is_magical: bool,
        is_charmed: bool,
        extra_adv: bool,
    ) -> (i32, String) {
        let auto_fail = self.auto_fails_save(u, ab);
        let (mut total, mut fmt) = self.save_throw_ex(u, ab, disadvantage, cover, is_magical, is_charmed, extra_adv);
        if self.rule_version >= 37 && !auto_fail && total < dc {
            if let Some((bi_roll, new_total)) = self.try_bardic_inspiration(u, total, dc, "saving throw") {
                total = new_total;
                if self.web_events.is_some() {
                    fmt.push_str(&format!(" + Bardic Inspiration({bi_roll}) = {new_total}"));
                }
            }
        }
        (total, fmt)
    }

    /// `Entity.save_throw(save, battle, opts={'dc': dc})` for the scenario's
    /// creatures; returns the total.
    pub fn save_throw(&mut self, u: usize, ab: Ability) -> i32 {
        self.save_throw_fmt(u, ab).0
    }

    // ------------------------------------------------------------------
    // Setup and turn loop
    // ------------------------------------------------------------------

    /// `Battle.start()` initiative roll + combat order setup (shared with `WebArena::start`).
    pub(crate) fn roll_initiative(&mut self) {
        self.sync_sight_grid();
        self.started = true;
        self.turn_idx = 0;
        for u in 0..self.units.len() {
            if self.units[u].dead() {
                continue;
            }
            let (init_adv, init_bonus, dex) = {
                let t = &self.units[u].t;
                (t.init_adv, t.init_bonus, t.abil[1])
            };
            let mode = if init_adv { RollMode::Advantage } else { RollMode::Normal };
            let face = self.roll_d20(u, "initiative", mode);
            let total = face + plus_string_modifier_init(init_bonus);
            self.units[u].initiative = total as f64 + dex as f64 / 100.0;
            self.emit_web(crate::web_events::WebEv::Initiative { u, roll_total: total });
            self.r35_offer_uncanny_metabolism(u);
        }
        let mut order: Vec<usize> = (0..self.units.len()).filter(|&u| !self.units[u].dead()).collect();
        // sorted(..., key=initiative, reverse=True): stable for ties.
        order.sort_by(|&a, &b| self.units[b].initiative.partial_cmp(&self.units[a].initiative).unwrap());
        self.order = order;
    }

    /// `Arena.start`: `Battle.add` in roster order, `Battle.start` (initiative),
    /// then `_open_turn`.
    pub fn start(&mut self) {
        if self.trace.on() {
            self.trace.emit(Ev::Start {});
        }
        self.roll_initiative();
        self.open_turn();
        // `Arena.start` returns `_state()`, which builds the first actor's
        // candidates (its spell list creates lazily registered pools).
        let cur = self.current();
        if self.units[cur].t.caster.is_some() && !self.units[cur].incapacitated() && !self.finished {
            self.units[cur].pools_init = true;
        }
        if self.trace.on() {
            let st = self.digest();
            self.trace.emit(Ev::State(st));
        }
    }

    /// `GeneralArena._can_take_turn`: a turned or lured creature still gets its turn;
    /// from rule 38 so does a Stunned (or plainly Incapacitated) one, which walks.
    pub fn can_take_turn(&mut self, u: usize) -> bool {
        if !self.units[u].conscious() {
            return false;
        }
        !self.units[u].incapacitated() || self.can_flee(u) || self.can_lure_move(u)
            || (self.rule_version >= 38 && self.can_move_incapacitated(u))
    }

    /// `movement.can_move_incapacitated`: Stunned and plain Incapacitated stop
    /// actions, not movement (SRD 5.2.1 pp. 184, 189); Paralyzed, Petrified and
    /// Unconscious set the Speed to 0. Rule 37: only players use it
    /// (computer-controlled creatures stay where they are), and Sleep at either
    /// stage stops it. Rule 38: the native AI walks such a creature too, Sleep's
    /// first stage (only Incapacitated, p. 163) walks like Stunned, and
    /// `speed_of` is 0 for Paralyzed and Unconscious creatures, so they need no
    /// test of their own.
    pub fn can_move_incapacitated(&self, u: usize) -> bool {
        let unit = &self.units[u];
        self.rule_version >= 37 && unit.conscious() && unit.incapacitated()
            && (self.rule_version >= 38
                || (!unit.has(St::Paralyzed) && !unit.druid_state.as_deref().is_some_and(|ds| ds.sleep_stage > 0)))
            && !unit.is_grappled() && unit.riding.is_none() && !self.is_turned(u) && !self.is_lured(u)
            && !self.has_effect(u, EffKey::Commanded) && self.speed_of(u) > 0
    }

    /// Single iteration of `_open_turn` (shared between `Fight::open_turn` and `WebArena::open_turn_loop`).
    pub(crate) fn open_turn_step(&mut self) -> (usize, bool) {
        self.skip_dead_turns();
        let actor = self.current();
        self.start_turn();
        if self.rule_version >= 38 {
            // Every turn start refreshes the creature's turn (`Battle.while_active`):
            // its Reaction comes back (SRD 5.2.1 p. 10) and its start-of-turn effects
            // run even while it is Incapacitated, which leaves it no Action or Bonus
            // Action. A Stunned creature still walks (`can_take_turn`).
            if self.units[actor].dead() {
                return (actor, false);
            }
            self.reset_turn(actor);
            if self.units[actor].incapacitated() {
                self.units[actor].action = 0;
                self.units[actor].bonus = 0;
            }
            let ready = self.can_take_turn(actor);
            return (actor, ready);
        }
        if self.can_take_turn(actor) || self.can_move_incapacitated(actor) {
            self.reset_turn(actor);
            if self.can_take_turn(actor) {
                return (actor, true);
            }
        }
        (actor, false)
    }

    /// `UndeadArena._open_turn`.
    pub(super) fn open_turn(&mut self) {
        while !self.finish_if_needed() {
            let (actor, ready) = self.open_turn_step();
            if ready {
                self.emit_web(crate::web_events::WebEv::TurnBegins { u: actor, round: self.round });
                return;
            }
            self.emit_web(crate::web_events::WebEv::TurnSkipped { u: actor, round: self.round });
            self.end_and_next_turn();
        }
    }

    /// `Arena._finish_if_needed`.
    pub fn finish_if_needed(&mut self) -> bool {
        let mut teams = [false; 2];
        for u in &self.units {
            let active = if self.rule_version >= 37 { u.in_fight() } else { u.conscious() };
            if active {
                teams[u.team as usize] = true;
            }
        }
        if teams[0] && teams[1] {
            return false;
        }
        if !self.finished {
            self.finished = true;
            self.winner = if teams[0] {
                Some(0)
            } else if teams[1] {
                Some(1)
            } else {
                None
            };
            if self.started {
                self.battle_end_turn();
                self.next_turn();
            }
        }
        true
    }

    /// `Battle.skip_dead_turns`.
    pub(crate) fn skip_dead_turns(&mut self) {
        for _ in 0..self.order.len() {
            let current = self.current();
            if self.rule_version >= 37 && (self.is_controlled_steed(current) || self.steed_turn_taken(current)) {
                self.advance_turn_index();
                continue;
            }
            if !self.units[current].dead() {
                return;
            }
            if self.rule_version >= 37 {
                // The dead creature's turn never starts: its Sap markers,
                // Dodge and Disengage end here (`Battle.skip_dead_turns`).
                self.expire_mastery(current);
                self.units[current].dodge = false;
                self.units[current].disengage = false;
                self.r35_on_unit_turn_start(current);
            }
            self.advance_turn_index();
        }
    }

    /// `Battle._advance_turn_index`.
    pub(super) fn advance_turn_index(&mut self) {
        self.turn_idx += 1;
        if self.turn_idx >= self.order.len() {
            self.turn_idx = 0;
            self.round += 1;
        }
    }

    /// `Battle.battle_ends`.
    pub(super) fn battle_ends(&self) -> bool {
        let mut teams = [false; 2];
        for &u in &self.order {
            let active = if self.rule_version >= 37 { self.units[u].in_fight() } else { self.units[u].conscious() };
            if active {
                teams[self.units[u].team as usize] = true;
            }
        }
        !(teams[0] && teams[1])
    }

    /// `Battle.next_turn`.
    pub(crate) fn next_turn(&mut self) {
        if self.started && self.battle_ends() {
            self.started = false;
            return;
        }
        self.advance_turn_index();
    }

    /// `Battle.start_turn`: lapsed conditions end before and after the
    /// start-of-turn processing (`timed_conditions`, N20-046).
    pub(crate) fn start_turn(&mut self) {
        self.expire_timed_conditions();
        self.start_turn_inner();
        self.expire_timed_conditions();
    }

    /// `Battle._start_turn`.
    pub(super) fn start_turn_inner(&mut self) {
        let u = self.current();
        // the observation's trail of this turn (no rule reads it)
        let here = self.units[u].pos;
        self.units[u].turn_start_pos = here;
        if self.rule_version >= 37 { self.r29_start_of_turn(u); }
        if self.rule_version >= 37 { self.r35_on_unit_turn_start(u); }
        self.units[u].trail.clear();
        self.units[u].trail.push(here);
        if self.trace.on() {
            self.trace.emit(Ev::Turn { who: self.units[u].id.clone(), round: self.round });
        }
        self.turns += 1;
        if self.rule_version == 17 { self.units[u].dodge = false; }
        if self.units[u].unconscious()
            && !self.units[u].has(St::Stable)
            && (self.rule_version < 37 || self.units[u].hp <= 0)
        {
            self.death_saving_throw(u);
        }
        if self.units[u].dead() {
            return;
        }
        // expire_until_next_turn: Stench poisoning ends, Command becomes due.
        self.units[u].stench_poison.clear();
        let due: Vec<u32> = std::mem::take(&mut self.units[u].until_next_turn);
        for obj in due {
            if !self.objs[obj as usize].ended {
                if let crate::effects::ObjKind::Command { due, .. } = &mut self.objs[obj as usize].kind {
                    *due = true;
                }
            }
        }
        if self.rule_version >= 37 {
            // Rule 26 (`Battle._start_turn`): the Sap markers it applied end
            // for every creature, and Dodge/Disengage end at the start of
            // its turn even when it cannot act (after the death save, so a
            // creature that dies on it keeps them until its turn is skipped).
            self.expire_mastery(u);
            self.units[u].dodge = false;
            self.units[u].disengage = false;
        }
        // an unconscious creature gets no reset_turn, so its start-of-turn
        // hooks fire here (Shield, Ray of Frost, Guiding Bolt end on time)
        if self.units[u].unconscious() {
            self.barbarian_start_of_turn(u);
            self.resolve_trigger(u, HookEv::StartOfTurn);
            // and the weapon-mastery markers it applied end (N20-032)
            if self.rule_version < 37 {
                self.expire_mastery(u);
            }
        }
        self.stench_start_of_turn(u);
        self.vile_appearance_start_of_turn(u);
        self.expire_charms_on_turn_start(u);
        self.roll_recharges(u);
        self.prune_invalid_grapples(u);
        let grapplers: Vec<usize> = self.units[u].grappled_by.iter().map(|&(g, _)| g).collect();
        for g in grapplers {
            self.prune_invalid_grapples(g);
        }
    }

    /// `StenchEffect.start_of_turn`: a CON save against each living ghast
    /// within 5 ft (map order); failure poisons until the start of our next
    /// turn, success makes us immune to that ghast.
    pub(super) fn stench_start_of_turn(&mut self, u: usize) {
        if self.units[u].dead() {
            return;
        }
        let pos = self.units[u].pos;
        let sources: Vec<usize> = (0..self.units.len())
            .filter(|&o| {
                o != u
                    && self.units[o].t.stench_dc.is_some()
                    && !self.units[o].dead()
                    && self.square_distance(self.units[o].pos, pos) * 5 <= 5
                    // Rule 26: an Emanation stops at Total Cover (SRD 5.2.1 p. 177).
                    && (self.rule_version < 37 || self.emanation_reaches(o, u))
            })
            .collect();
        if sources.is_empty() || self.units[u].t.immune_poisoned {
            return;
        }
        for src in sources {
            if self.units[u].stench_immune.contains(&src) {
                continue;
            }
            let dc = self.units[src].t.stench_dc.unwrap_or(10);
            let total = self.save_with_dc(u, Ability::Con, dc, false, 0, false, false, false).0;
            let passed = total >= dc;
            if passed {
                self.units[u].stench_immune.push(src);
            } else {
                self.units[u].stench_poison.push(src);
            }
            self.emit_web(crate::web_events::WebEv::StenchSave { source: src, victim: u, victim_pos: pos, total, dc, passed });
        }
    }

    /// `Entity.reset_turn` (+ PlayerCharacter first-turn bonus, which is 0 here).
    pub(crate) fn reset_turn(&mut self, u: usize) {
        let speed = self.speed_of(u);
        let unit = &mut self.units[u];
        unit.action = 1;
        unit.bonus = 1;
        unit.reaction = 1;
        unit.movement = speed;
        unit.action_surge_flag = false;
        unit.last_slot_turn = None;
        unit.dodge = false;
        unit.disengage = false;
        unit.ma_started = false;
        unit.two_weapon = false;
        unit.cleave = None;
        unit.cleave_used = false;
        unit.extra_attacks_remaining = 0;
        unit.tactical_shift_movement = 0;
        unit.movement_used_ft = 0;
        unit.steady_aim_adv = false;
        unit.steady_aim_zero_speed = false;
        unit.cunning_strike_withdraw_ft = 0;
        unit.two_weapon_atk = None;
        unit.nick_used = false;
        unit.light_extra_attack_used = false;
        self.expire_mastery(u);
        if self.rule_version >= 37 {
            self.expire_help_by(u);
            self.clear_ready_action(u);
        }
        self.check_flesh_golem_berserk(u);
        // the barbarian's hook is its first start-of-turn hook
        self.barbarian_start_of_turn(u);
        self.resolve_trigger(u, HookEv::StartOfTurn);
        self.cleanup_effects(u);
        if self.rule_version >= 37 {
            self.r34_reset_controlled_steed(u);
        }
        let unit = &mut self.units[u];
        if unit.t.pc && !unit.first_turn_taken {
            unit.first_turn_taken = true;
        }
        if !unit.t.multiattack.is_empty() {
            let mut groups: Vec<(i32, Vec<&'static str>)> = Vec::new();
            for a in &unit.t.attacks {
                if let Some(g) = a.multiattack_group {
                    match groups.iter_mut().find(|(k, _)| *k == g) {
                        Some(e) => e.1.push(a.name),
                        None => groups.push((g, vec![a.name])),
                    }
                }
            }
            // Innate spells named in multiattack (e.g. Dryad Charm Monster) join group 1.
            if let Some(caster) = unit.t.caster.as_ref() {
                for &sp in &caster.spells {
                    let key = sp.key();
                    if unit.t.multiattack.iter().any(|c| c.contains(&key)) {
                        match groups.iter_mut().find(|(k, _)| *k == 1) {
                            Some(e) => {
                                if !e.1.contains(&key) {
                                    e.1.push(key);
                                }
                            }
                            None => groups.push((1, vec![key])),
                        }
                    }
                }
            }
            unit.ma_combos = unit.t.multiattack.clone();
            unit.ma_groups = groups;
            self.narrow_multiattack(u, None);
        }
    }

    /// Populate multiattack state for unit `u` from its current template
    /// (used both at start of turn and mid-turn after Wild Shape into a
    /// beast with Multiattack such as Black Bear or Ape).
    pub(crate) fn populate_multiattack_state(&mut self, u: usize) {
        let unit = &mut self.units[u];
        unit.ma_groups.clear();
        unit.ma_combos.clear();
        unit.ma_started = false;
        if !unit.t.multiattack.is_empty() {
            let mut groups: Vec<(i32, Vec<&'static str>)> = Vec::new();
            for a in &unit.t.attacks {
                if let Some(g) = a.multiattack_group {
                    match groups.iter_mut().find(|(k, _)| *k == g) {
                        Some(e) => e.1.push(a.name),
                        None => groups.push((g, vec![a.name])),
                    }
                }
            }
            unit.ma_combos = unit.t.multiattack.clone();
            unit.ma_groups = groups;
            self.narrow_multiattack(u, None);
        }
    }

    /// `weapon_mastery.expire_mastery_start_of_turn`: the Sap markers this
    /// creature applied end ("before the start of your next turn"), whatever
    /// the creature hit (every creature in the battle, dead or alive).
    pub(super) fn expire_mastery(&mut self, u: usize) {
        for o in 0..self.units.len() {
            if self.units[o].sap == Some(u) {
                self.units[o].sap = None;
                self.notes.sap_expired += 1;
            }
            if self.rule_version >= 37 && self.units[o].mastery_slow_from == Some(u) {
                let old_speed = self.speed_of(o);
                self.units[o].mastery_slow_from = None;
                self.adjust_movement_for_speed_change(o, old_speed);
            }
        }
    }

    /// `Battle.end_turn`.
    pub(crate) fn battle_end_turn(&mut self) {
        self.scorching_rays = None;
        let current = self.current();
        if self.rule_version >= 37 { self.r29_end_of_turn(current); }
        self.units[current].champion_movement = 0;
        // `extra_attacks_remaining` resets in `reset_turn` (Natural20 `battle.py:846`), not `end_turn`.
        self.units[current].tactical_shift_movement = 0;
        if self.rule_version >= 17 && !self.units[current].dead() && self.units[current].t.size != "tiny" {
            let size_rank = |size: &str| ["tiny", "small", "medium", "large", "huge", "gargantuan"].iter().position(|&s| s == size);
            let actor = &self.units[current];
            if self.units.iter().enumerate().any(|(i, other)| i != current && actor.riding != Some(i)
                && !other.dead() && other.pos == actor.pos
                && size_rank(other.t.size) >= size_rank(actor.t.size)) {
                self.knock_prone(current);
            }
        }
        // before the end-of-turn effects: a cleric Incapacitated only for its
        // own turn (Command) still ends its turns
        self.expire_timed_conditions();
        self.end_turn_rule28(current);
        if let Some(steed) = self.riding_controlled(current).or_else(|| self.dismounted_this_turn(current)) {
            self.resolve_trigger(steed, HookEv::EndOfTurn);
            self.source_fear_end_of_turn(steed);
        }
        // `current.resolve_trigger('end_of_turn')`: timed conditions end at the
        // end of the bearer's next turn (one skipped if applied on its own turn).
        let u = self.current();
        let unit = &mut self.units[u];
        if !unit.paralysis.is_empty() {
            let before = unit.paralysis.len();
            let mut kept = Vec::new();
            for &skip in &unit.paralysis {
                if skip {
                    kept.push(false);
                }
            }
            let ended = kept.len() < before;
            unit.paralysis = kept;
            if ended && unit.paralysis.is_empty() {
                unit.remove_status(St::Paralyzed);
            }
        }
        // the barbarian's end-of-turn hook comes first (registered at load)
        let pos = self.units[u].pos;
        if self.incorporeal(u) && self.grid.is_wall(pos.0, pos.1) {
            let damage = self.roll_dice(u, "incorporeal_movement", 1, 10)[0];
            let before = self.web_events.as_ref().map(Vec::len);
            let applied = self.take_damage(u, damage, Dmg::Force, false, None, None);
            if self.rule_version >= 17 {
                if let (Some(index), Some(events)) = (before, &mut self.web_events) {
                    events.insert(index, crate::web_events::WebEv::IncorporealDamage {
                        target: u, roll: damage, applied: applied.unwrap_or(0), round: self.round,
                    });
                }
            }
        }
        self.barbarian_end_of_turn(u);
        self.resolve_trigger(u, HookEv::EndOfTurn);
        // `SourceTurnExpiry.end_of_turn` hooks on this creature: the fear it
        // caused ends at the end of its next turn
        self.source_fear_end_of_turn(u);
        if self.is_lured(u) {
            self.repeat_lure_save(u);
        }
    }

    /// `Battle.end_turn` + `Battle.next_turn` (shared with `WebArena`).
    pub(crate) fn end_and_next_turn(&mut self) {
        self.battle_end_turn();
        self.next_turn();
    }

    /// `Arena._end_turn`.
    pub(crate) fn arena_end_turn(&mut self) {
        if self.trace.on() {
            let who = self.units[self.current()].id.clone();
            self.trace.emit(Ev::EndTurn { who });
        }
        self.end_and_next_turn();
        self.open_turn();
        if self.trace.on() {
            let st = self.digest();
            self.trace.emit(Ev::State(st));
        }
    }

    /// `UndeadArena.advance(autoplay=True)`.
    pub fn advance(&mut self) {
        let actor = self.current();
        let mut n = 0;
        while n < 24 || self.pending_rays(actor).is_some() {
            n += 1;
            if self.finished || !self.can_take_turn(actor) {
                break;
            }
            let Some(action) = self.move_for(actor) else { break };
            self.execute(action);
        }
        if !self.finished {
            self.arena_end_turn();
        }
    }

    /// `run_fight`: advance until the fight ends or the round cap.
    pub fn run(&mut self) {
        self.start();
        while !self.finished && self.round < self.max_rounds {
            self.advance();
        }
        if self.trace.on() {
            self.trace.emit(Ev::End {
                winner: if self.finished { self.winner.map(|t| team_name(t).to_string()) } else { None },
                finished: self.finished,
                round: self.round,
                turns: 0,
                decisions: 0,
                wall_s: 0.0,
                tally: serde_json::Value::Null,
                ext: None,
            });
        }
    }

    /// `UndeadArena._execute` -> `Battle.execute_action` + `_finish_if_needed`.
    pub fn execute(&mut self, act: Act) {
        debug_assert!(act != Act::EndTurn, "End Turn is not an action");
        let src = self.current();
        if self.trace.on() {
            let desc = self.describe(src, &act);
            self.trace.emit(Ev::Act { who: self.units[src].id.clone(), a: desc });
        }
        self.decisions += 1;
        self.execute_action(src, &act);
        self.finish_if_needed();
        if self.trace.on() {
            let st = self.digest();
            self.trace.emit(Ev::State(st));
        }
    }

    /// `Battle.execute_action` (resolve + commit) with Rule 33 checkpoint-replay support.
    pub fn execute_action(&mut self, src: usize, act: &Act) {
        if self.rule_version >= 37 && self.web_human_reactions && self.pending_checkpoint.is_none() {
            let mut snap = self.clone();
            snap.pending_checkpoint = None;
            self.execute_action_inner(src, act);
            if self.pending_decision.is_some() {
                self.pending_checkpoint = Some(Box::new(crate::reactions::FightCheckpoint {
                    fight_before: Box::new(snap),
                    actor: src,
                    act: act.clone(),
                    resolved_replies: Vec::new(),
                }));
            }
            return;
        }
        self.execute_action_inner(src, act);
    }

    pub(crate) fn execute_action_inner(&mut self, src: usize, act: &Act) {
        let was_unseen_before_act: Vec<bool> = if self.rule_version >= 37 {
            self.units.iter().map(|u| u.hidden() || u.invisible()).collect()
        } else {
            Vec::new()
        };
        self.last_attack_target = None;
        self.spell_uncanny = None;
        if !matches!(act, Act::Move(_)) {
            self.units[src].champion_movement = 0;
            if !matches!(act, Act::SecondWind) {
                self.units[src].tactical_shift_movement = 0;
            }
        }
        // `Battle.commit` -> `lapse_cleave_window`: any action of the wielder
        // other than the Cleave closes its window
        if !matches!(act, Act::Cleave { .. }) {
            self.lapse_cleave(src);
        }
        if !matches!(act, Act::CunningStrikeWithdraw(_)) && self.rule_version >= 37 {
            self.units[src].cunning_strike_withdraw_ft = 0;
        }
        match act {
            Act::Move(path) => self.do_move(src, path),
            Act::Attack { atk, target, reaction } => {
                self.do_attack(src, *atk, *target, *reaction);
                self.note_noise(src);
            }
            Act::BlindAttack { atk, square, .. } => {
                self.do_blind_attack(src, *atk, *square);
                self.note_noise(src);
            }
            Act::Dash => {
                let s = self.speed_of(src);
                let u = &mut self.units[src];
                u.movement += s;
                u.action -= 1;
            }
            Act::Disengage => {
                let u = &mut self.units[src];
                u.disengage = true;
                u.action -= 1;
            }
            Act::Dodge => {
                let eligible = self.rule_version < 17
                    || (!self.units[src].incapacitated()
                        && !self.units[src].is_grappled()
                        && self.speed_of(src) > 0);
                let u = &mut self.units[src];
                u.dodge = eligible;
                u.action = (u.action - 1).max(0);
            }
            Act::Stand => {
                // `StandAction.apply`: stand(), then consume half the speed
                self.notes.stands += 1;
                self.units[src].remove_status(St::Prone);
                let cost = self.speed_of(src) / 2;
                // Standing spends movement but is not moving: Steady Aim stays legal (as in Natural20).
                let u = &mut self.units[src];
                u.movement = (u.movement - cost).max(0);
            }
            Act::SecondWind => {
                let die = self.units[src].t.second_wind_die;
                let rolls = self.roll_dice(src, "second_wind", die.count, die.sides);
                let amount: i32 = rolls.iter().sum::<i32>() + die.modifier;
                let pos = self.units[src].pos;
                let hp_before = self.units[src].hp;
                self.units[src].second_wind_count -= 1;
                self.heal(src, amount);
                let healed = (self.units[src].hp - hp_before).max(0);
                let u = &mut self.units[src];
                u.bonus = (u.bonus - 1).max(0);
                if self.rule_version >= 37
                    && self.units[src].t.tactical_shift
                    && !self.units[src].incapacitated()
                    && !self.units[src].is_grappled()
                {
                    let sp = self.speed_of(src);
                    if sp >= 10 {
                        self.units[src].tactical_shift_movement = sp / 2;
                    }
                }
                if self.web_events.is_some() {
                    let roll_fmt = crate::web_events::fmt_dice_roll(die.sides, &rolls, die.modifier, false, amount);
                    self.emit_web(crate::web_events::WebEv::SecondWind { u: src, pos, roll_fmt, healed });
                }
            }
            Act::ActionSurge => {
                let u = &mut self.units[src];
                u.action_surge_count -= 1;
                u.action += 1;
                u.action_surge_flag = true;
            }
            Act::DisengageBonus => {
                // `DisengageAction.apply`: `do_disengage`, a bonus action
                self.notes.disengage_bonus += 1;
                let u = &mut self.units[src];
                u.disengage = true;
                u.bonus = (u.bonus - 1).max(0);
            }
            Act::HideBonus => self.do_hide(src),
            Act::Rage => self.do_rage(src),
            Act::ExtendRage => self.do_extend_rage(src),
            Act::RecklessAttack => {
                // `RecklessAttackAction.apply`: no cost
                self.notes.reckless += 1;
                self.units[src].reckless = true;
            }
            Act::Cleave { atk, target } => {
                self.notes.cleaves += 1;
                self.do_attack_ex(src, *atk, *target, false, true);
                self.note_noise(src);
            }
            Act::Spell(c) => {
                self.do_spell(src, c);
                self.note_noise(src);
            }
            Act::FirstAid { target } => self.do_first_aid(src, *target),
            Act::EscapeGrapple { target } => self.do_escape_grapple(src, *target),
            Act::BreakFree { target } => self.do_break_free(src, *target),
            Act::DropGrapple { target } => self.release_grapple(src, *target),
            Act::NpcAreaAbility { idx, target } => {
                self.do_npc_area_ability(src, *idx, *target);
                self.note_noise(src);
            }
            Act::NpcTeleport { idx, dest } => self.do_npc_teleport(src, *idx, *dest),
            Act::LuringSong => {
                self.do_luring_song(src);
                self.note_noise(src);
            }
            Act::NpcVanish => self.do_npc_vanish(src),
            Act::BardicInspiration { target } => self.do_bardic_inspiration(src, *target),
            Act::FontOfInspiration { level } => self.do_font_of_inspiration(src, *level),
            Act::ShakeAwake { target } => { if self.rule_version >= 37 { self.r29_wake_sleep(*target); } self.do_shake_awake(src, *target); }
            Act::DashBonus => self.do_dash_bonus(src),
            Act::SteadyAim => self.do_steady_aim(src),
            Act::AdrenalineRush => self.do_adrenaline_rush(src),
            Act::TwoWeaponAttack { atk, target, nick, strike } => {
                self.do_attack_r28(src, *atk, *target, false, false, Some(*nick), *strike);
                self.note_noise(src);
            }
            Act::CunningStrikeAttack { atk, target, strike } => {
                self.do_attack_r28(src, *atk, *target, false, false, None, Some(*strike));
                self.note_noise(src);
            }
            Act::CunningStrikeWithdraw(path) => self.do_cunning_strike_withdraw(src, path),
            Act::FirstAidBonus { target } => self.do_first_aid_bonus(src, *target),
            Act::WildShape { form_idx } => self.do_wild_shape(src, *form_idx),
            Act::RevertWildShape => self.do_revert_wild_shape(src, true),
            Act::LandsAid { center, damage_targets, heal_target } => self.do_lands_aid(src, *center, damage_targets, *heal_target),
            Act::LayOnHands { target, heal, cure_poison } => self.do_lay_on_hands(src, *target, *heal, *cure_poison),
            Act::DivineSense => self.do_divine_sense(src),
            Act::SacredWeaponAttack { atk, target, choice } => {
                if self.r34_activate_or_validate_sacred_weapon(src, *atk, *target, *choice) {
                    self.do_attack_inner(src, *atk, *target, false, false, None, None, None, Some(*choice), None);
                }
            }
            Act::SacredBlindAttack { atk, square, choice } => {
                self.do_sacred_blind_attack(src, *atk, *square, *choice);
                self.note_noise(src);
            }
            Act::BlindTwoWeaponAttack { atk, square, nick } => {
                self.do_blind_two_weapon_attack(src, *atk, *square, *nick);
                self.note_noise(src);
            }
            Act::DismissSacredWeapon => self.r34_end_sacred_weapon(src),
            Act::FindSteed { kind, pos, level, free } => self.do_find_steed(src, *kind, *pos, *level, *free),
            Act::MountSteed { steed } => self.r34_mount_steed(src, *steed),
            Act::DismountSteed { pos } => self.r34_dismount_steed(src, *pos),
            Act::MoveSteed { .. } | Act::SteedDash | Act::SteedDisengage | Act::SteedDodge => self.r34_command_steed(src, act),
            Act::SteedHeal { .. } | Act::SteedGlare { .. } | Act::SteedFeyStep { .. } => self.r34_steed_bonus(src, act),
            Act::MartialArtsUnarmed { target } => self.r35_do_martial_arts_unarmed(src, *target),
            Act::BlindMartialArtsUnarmed { square } => {
                self.r35_do_blind_martial_arts_unarmed(src, *square);
                self.note_noise(src);
            }
            Act::FlurryOfBlows { target } => self.r35_do_flurry_of_blows(src, *target),
            Act::BlindFlurryOfBlows { square } => {
                self.r35_do_blind_flurry_of_blows(src, *square);
                self.note_noise(src);
            }
            Act::MonkUnarmedOption { target, option, flurry } => self.r35_do_unarmed_option(src, *target, *option, *flurry),
            Act::PatientDefenseDisengage => self.r35_do_patient_defense(src, false),
            Act::PatientDefenseDodge => self.r35_do_patient_defense(src, true),
            Act::StepOfTheWindDash => self.r35_do_step_of_the_wind(src, false),
            Act::StepOfTheWindDisengageDash => self.r35_do_step_of_the_wind(src, true),
            Act::UncannyMetabolism => self.r35_apply_uncanny_metabolism(src),
            Act::HexTransfer { target } => self.r36_exec_hex_transfer(src, *target),
            Act::MoveHuntersMark { target } => self.r37_exec_move_hm(src, *target),
            Act::HordeBreakerAttack { atk, target } => {
                self.r37_in_horde_breaker = true;
                self.do_attack(src, *atk, *target, false);
                self.r37_in_horde_breaker = false;
                self.note_noise(src);
            }
            Act::EnsnaringStrike { .. }
            | Act::DeflectAttacksReaction
            | Act::DeflectAttacksRedirect { .. }
            | Act::OpenHandChoice { .. }
            | Act::StunningStrikeChoice => {}
            Act::MagicWeapon { holder, weapon, level, free } => {
                self.r34_cast_magic_weapon(src, *holder, *weapon, *level, *free);
            }
            Act::WildResurgence { to_spell_slot, slot_level } => self.do_wild_resurgence(src, *to_spell_slot, *slot_level),
            Act::ProduceFlameThrow { target } => self.do_produce_flame_throw(src, *target),
            Act::CallLightningBolt { center } => self.do_call_lightning_bolt(src, *center),
            Act::Grapple { target, reaction } => self.do_grapple(src, *target, *reaction),
            Act::Shove { target, push, reaction } => self.do_shove(src, *target, *push, *reaction),
            Act::Help { target, skill } => self.do_help(src, *target, *skill),
            Act::Hide => self.do_hide_action(src),
            Act::Ready { trigger, prepared } => self.do_ready(src, *trigger, prepared.clone()),
            other => self.do_feature(src, other),
        }
        // the end of `Battle.commit`: Incapacitated breaks Concentration immediately
        // (SRD 5.2.1 pp. 363, 369), then pooled Concentration saves (rule 26),
        // then conditions whose source dropped or lapsed end.
        if self.pending_decision.is_none() {
            if self.rule_version >= 37 { self.check_incapacitated_concentration_breaks(); }
            self.flush_pending_concentration();
        }
        if self.rule_version >= 37 && self.pending_decision.is_none() {
            let is_reaction = matches!(
                act,
                Act::Attack { reaction: true, .. }
                    | Act::Grapple { reaction: true, .. }
                    | Act::Shove { reaction: true, .. }
            );
            let atk_tgt_opt = self.last_attack_target.take();
            // Any creature that transitioned from Hidden or Invisible -> visible
            // (including Will-o'-Wisp breaking Vanish on attack or losing Concentration!)
            // triggers `becomes_visible` Ready actions exactly once per action.
            for (u_idx, &was_unseen) in was_unseen_before_act.iter().enumerate() {
                if self.pending_decision.is_some() {
                    break;
                }
                if was_unseen && (!is_reaction || u_idx != src) {
                    let u = &self.units[u_idx];
                    if !u.dead() && !u.hidden() && !u.invisible() {
                        self.dispatch_ready_triggers("becomes_visible", u_idx, None);
                    }
                }
            }
            if !is_reaction {
                if let Some(atk_tgt) = atk_tgt_opt {
                    if self.pending_decision.is_none() {
                        self.dispatch_ready_triggers_ex("ally_attacks", src, None, Some(atk_tgt));
                    }
                }
            }
        }
        if self.rule_version >= 37 { self.check_wild_shape_incapacitated_reverts(); }
        self.expire_timed_conditions();
    }

}

/// `1d20+{bonus}` as natural20 builds it for initiative.
fn plus_string_modifier_init(bonus: i32) -> i32 {
    plus_string_modifier(bonus)
}


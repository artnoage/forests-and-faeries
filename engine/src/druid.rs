//! Rule 29 (Step 5B): SRD 5.2.1 Druid (Circle of the Land) L1-L5, 2024 Wild Shape,
//! 6 SRD Medium Beasts, and 12 curated Druid/Land spells.
//!
//! All per-unit Rule 29 state lives behind a single `Option<Box<DruidUnitState>>`
//! on `Unit` (8 bytes inline, `None` for all non-Rule-29 / non-Druid units) so
//! Rule 17 RL hot-path throughput and digests remain untouched.

use std::sync::Arc;

use crate::content::{Ability, Dice, Dmg, SpellId, Template, TemplateRef};
use crate::engine::{Act, Fight, St, WeaponKind};
use crate::map::Pos;
use crate::web_events::{fmt_dice_roll, fmt_save_info, SaveOutcome, WebEv};

/// Active 2024 Wild Shape overlay on a Druid.
#[derive(Clone, Debug)]
pub struct WildShapeOverlay {
    pub form: String,
    pub orig_t: TemplateRef,
}

/// Active Call Lightning storm cloud held by a concentrating caster.
#[derive(Clone, Debug)]
pub struct CallLightningState {
    pub center: Pos,
    pub at_level: i32,
    pub dc: i32,
    pub last_bolt_round: i32,
    pub last_bolt_turn: usize,
}

/// Active Fog Cloud Heavily Obscured sphere (`Fight.fog_clouds`).
#[derive(Clone, Debug)]
pub struct FogCloudZone {
    pub caster: usize,
    pub center: Pos,
    pub radius_sq: i32,
}

/// Boxed per-unit Rule 29 state (8 bytes inline on `Unit`).
#[derive(Clone, Debug, Default)]
pub struct DruidUnitState {
    pub wild_shape_uses_left: i32,
    pub wild_resurgence_used_turn: bool,
    pub wild_resurgence_slot_used: bool,
    pub wild_shape: Option<WildShapeOverlay>,
    pub shillelagh: bool,
    pub produce_flame: bool,
    pub longstrider: bool,
    pub barkskin: bool,
    pub protection_from_poison: bool,
    pub cant_opportunity_attack: bool,
    /// 2024 Sleep stage: 0 = none, 1 = Incapacitated (awaiting end-of-turn 2nd save), 2 = Unconscious.
    pub sleep_stage: u8,
    pub sleep_dc: i32,
    pub sleep_src: Option<usize>,
    pub sleep_heightened: bool,
    /// Hold Person Paralyzed repeat-save tracking.
    pub hold_person_dc: i32,
    pub hold_person_src: Option<usize>,
    pub hold_person_heightened: bool,
    pub call_lightning: Option<CallLightningState>,
}

impl DruidUnitState {
    pub fn for_template(t: &Template) -> Option<Box<Self>> {
        if t.wild_shape_uses > 0 || t.druid_level > 0 {
            Some(Box::new(Self {
                wild_shape_uses_left: t.wild_shape_uses,
                ..Default::default()
            }))
        } else {
            None
        }
    }
}

/// Compute cantrip dice count by total character level (SRD 5.2.1).
#[inline]
pub fn cantrip_tier(level: i32) -> i32 {
    if level >= 17 {
        4
    } else if level >= 11 {
        3
    } else if level >= 5 {
        2
    } else {
        1
    }
}

/// Shillelagh damage die by character level (SRD 5.2.1 p. 162: d8 / d10 at L5 / d12 at L11 / 2d6 at L17).
#[inline]
pub fn shillelagh_dice(level: i32) -> Dice {
    if level >= 17 {
        Dice::new(2, 6, 0 )
    } else if level >= 11 {
        Dice::new(1, 12, 0 )
    } else if level >= 5 {
        Dice::new(1, 10, 0 )
    } else {
        Dice::new(1, 8, 0 )
    }
}

/// True if a weapon name qualifies for Shillelagh (Club or Quarterstaff).
#[inline]
pub fn is_shillelagh_weapon(name: &str) -> bool {
    let lo = name.to_ascii_lowercase();
    lo == "club" || lo == "quarterstaff"
}

/// True if a creature auto-succeeds on 2024 Sleep (SRD 5.2.1 p. 163: Elves / Fey Ancestry / Exhaustion immunity).
pub fn immune_to_sleep_2024(t: &Template) -> bool {
    t.fey_ancestry || t.elf || t.undead || t.construct || t.immune_exhaustion || t.immune_incapacitated
}

pub fn immune_to_sleep_2024_for_rule(t: &Template, rule_version: i32) -> bool {
    crate::special::is_sleep_2024_immune(t, rule_version)
}

/// Build the merged 2024 Wild Shape `TemplateRef` for a Druid assuming `beast`:
/// Keeps Druid HP/Max HP, creature type, INT/WIS/CHA, class features, proficiencies,
/// spellcasting; adopts beast STR/DEX/CON, AC, Speed, Climb/Swim, Size, Attacks,
/// Multiattack, Traits (pack_tactics, bloodied_fury, nimble_escape, poison resistance).
pub fn merge_wild_shape_template(orig: &Template, beast: &Template) -> TemplateRef {
    let mut m = orig.clone();
    m.abil[0] = beast.abil[0];
    m.abil[1] = beast.abil[1];
    m.abil[2] = beast.abil[2];
    for i in 0..6 {
        m.save_prof[i] = orig.save_prof[i] || beast.save_prof[i];
    }
    m.ac = beast.ac;
    m.speed = beast.speed;
    m.climb_speed = beast.climb_speed;
    m.size_rank = beast.size_rank;
    m.token_size = beast.token_size;
    m.darkvision = orig.darkvision.max(beast.darkvision);
    m.attacks = beast.attacks.clone();
    m.multiattack = beast.multiattack.clone();
    m.pack_tactics = orig.pack_tactics || beast.pack_tactics;
    m.bloodied_fury = orig.bloodied_fury || beast.bloodied_fury;
    m.nimble_escape = orig.nimble_escape.or(beast.nimble_escape);
    m.resist |= beast.resist;
    TemplateRef::from_arc(Arc::new(m))
}

impl Fight {
    #[inline]
    pub fn druid_state(&self, u: usize) -> Option<&DruidUnitState> {
        self.units[u].druid_state.as_deref()
    }

    #[inline]
    pub fn druid_state_mut(&mut self, u: usize) -> &mut DruidUnitState {
        let ws_uses = self.units[u].t.wild_shape_uses;
        self.units[u].druid_state.get_or_insert_with(|| {
            Box::new(DruidUnitState {
                wild_shape_uses_left: ws_uses,
                ..Default::default()
            })
        })
    }

    #[inline]
    pub fn is_wild_shaped(&self, u: usize) -> bool {
        self.druid_state(u).and_then(|s| s.wild_shape.as_ref()).is_some()
    }

    #[inline]
    pub fn wild_shape_form(&self, u: usize) -> Option<&str> {
        self.druid_state(u)
            .and_then(|s| s.wild_shape.as_ref())
            .map(|o| o.form.as_str())
    }

    #[inline]
    pub fn has_barkskin(&self, u: usize) -> bool {
        self.druid_state(u).map_or(false, |s| s.barkskin)
    }

    #[inline]
    pub fn has_longstrider(&self, u: usize) -> bool {
        self.druid_state(u).map_or(false, |s| s.longstrider)
    }

    #[inline]
    pub fn has_shillelagh(&self, u: usize) -> bool {
        self.druid_state(u).map_or(false, |s| s.shillelagh)
    }

    #[inline]
    pub fn has_protection_from_poison(&self, u: usize) -> bool {
        self.druid_state(u).map_or(false, |s| s.protection_from_poison)
    }

    #[inline]
    pub fn cant_opportunity_attack(&self, u: usize) -> bool {
        self.druid_state(u).map_or(false, |s| s.cant_opportunity_attack)
    }

    #[inline]
    pub fn in_fog_cloud(&self, pos: Pos) -> bool {
        if self.fog_clouds.is_empty() {
            return false;
        }
        self.fog_clouds.iter().any(|z| {
            let dx = (pos.0 - z.center.0).abs();
            let dy = (pos.1 - z.center.1).abs();
            dx.max(dy) <= z.radius_sq
        })
    }

    /// 2024 Wild Shape (SRD 5.2.1 pp. 42-43): Bonus Action, spend 1 WS use, adopt beast form,
    /// gain Temp HP = Druid level, populate beast Multiattack mid-turn.
    pub fn do_wild_shape(&mut self, src: usize, form_idx: usize) {
        if self.is_wild_shaped(src) {
            self.do_revert_wild_shape(src, false);
        }
        let form_id = match self.units[src].t.wild_shape_forms.get(form_idx) {
            Some(f) => f.clone(),
            None => return,
        };
        let beast_t = match self.pool.tid(&form_id).map(|tid| self.pool.template_ref(tid)) {
            Some(t) => t,
            None => return,
        };
        let orig_t = self.units[src].t.clone();
        let old_speed = self.speed_of(src);
        let druid_level = orig_t.druid_level.max(2);
        let merged = merge_wild_shape_template(&orig_t, &beast_t);
        self.units[src].t = merged;
        let new_speed = self.speed_of(src);
        if self.rule_version >= 37 && new_speed != old_speed {
            self.units[src].movement = (self.units[src].movement + new_speed - old_speed).max(0);
        }
        self.units[src].bonus = (self.units[src].bonus - 1).max(0);
        if self.units[src].temp_hp < druid_level {
            self.units[src].temp_hp = druid_level;
        }
        // Populate beast Multiattack mid-turn (fixes upstream Natural20 bug #1)
        self.units[src].ma_started = false;
        self.units[src].ma_combos = self.units[src].t.multiattack.clone();
        self.populate_multiattack_state(src);
        let pos = self.units[src].pos;
        let ds = self.druid_state_mut(src);
        ds.wild_shape_uses_left = (ds.wild_shape_uses_left - 1).max(0);
        ds.wild_shape = Some(WildShapeOverlay {
            form: form_id.clone(),
            orig_t,
        });
        if let Some(ev) = &mut self.web_events {
            ev.push(WebEv::WildShape {
                u: src,
                pos,
                form: form_id,
                temp_hp: druid_level,
            });
        }
    }

    /// Revert from Wild Shape (Bonus Action if voluntary, free if Incapacitated/0 HP).
    pub fn do_revert_wild_shape(&mut self, src: usize, consume_bonus: bool) {
        let orig_t = match self.units[src].druid_state.as_mut().and_then(|s| s.wild_shape.take()) {
            Some(o) => o.orig_t,
            None => return,
        };
        let old_speed = self.speed_of(src);
        self.units[src].t = orig_t;
        let new_speed = self.speed_of(src);
        if self.rule_version >= 37 && new_speed != old_speed {
            self.units[src].movement = (self.units[src].movement + new_speed - old_speed).max(0);
        }
        if consume_bonus {
            self.units[src].bonus = (self.units[src].bonus - 1).max(0);
        }
        self.units[src].ma_started = false;
        self.units[src].ma_combos = self.units[src].t.multiattack.clone();
        self.populate_multiattack_state(src);
        let pos = self.units[src].pos;
        if let Some(ev) = &mut self.web_events {
            ev.push(WebEv::WildShapeRevert { u: src, pos, involuntary: !consume_bonus });
        }
    }

    /// SRD 5.2.1 p. 42: Wild Shape ends if you have the Incapacitated condition or die.
    pub fn check_wild_shape_incapacitated_reverts(&mut self) {
        let n = self.units.len();
        for u in 0..n {
            if !self.is_wild_shaped(u) {
                continue;
            }
            if self.units[u].dead() || self.units[u].unconscious() || self.units[u].incapacitated() {
                self.do_revert_wild_shape(u, false);
            }
        }
    }

    /// SRD 5.2.1 pp. 363, 369: gaining the Incapacitated condition (while > 0 HP,
    /// e.g. Harpy Luring Song, Paralyzed, Stunned, Hypnotic Pattern, Sleep, Hold Person)
    /// immediately ends active Concentration.
    pub fn check_incapacitated_concentration_breaks(&mut self) {
        if self.rule_version < 37 {
            return;
        }
        let n = self.units.len();
        for u in 0..n {
            if !self.units[u].incapacitated() {
                continue;
            }
            if let Some(oid) = self.units[u].concentration {
                let spell = self.objs.get(oid as usize).map(|o| o.spell);
                self.dismiss_effect(u, oid);
                if self.units[u].ready_state.as_ref().is_some_and(|st| st.held_spell_conc) {
                    self.clear_ready_action(u);
                }
                if let Some(sp) = spell {
                    if self.web_events.is_some() {
                        self.emit_web(crate::web_events::WebEv::ConcentrationLost {
                            caster: u,
                            spell: sp,
                            reason: "incapacitated",
                        });
                    }
                }
            }
        }
    }

    /// Default AI target selection for Land's Aid at `center`: all living enemies
    /// in the 10-ft Sphere (sorted by unit id) and the lowest-HP injured ally in sphere.
    pub fn lands_aid_default_targets(&self, src: usize, center: Pos) -> (Vec<usize>, Option<usize>) {
        let src_team = self.units[src].team;
        let mut enemies = Vec::new();
        let mut allies = Vec::new();
        for (i, u) in self.units.iter().enumerate() {
            if u.dead() {
                continue;
            }
            let d = (u.pos.0 - center.0).abs().max((u.pos.1 - center.1).abs());
            if d <= 2 {
                if u.team != src_team {
                    enemies.push(i);
                } else {
                    allies.push(i);
                }
            }
        }
        enemies.sort_by(|&a, &b| self.units[a].id.cmp(&self.units[b].id));
        allies.retain(|&a| self.units[a].hp < self.units[a].max_hp());
        allies.sort_by(|&a, &b| self.units[a].hp.cmp(&self.units[b].hp).then_with(|| self.units[a].id.cmp(&self.units[b].id)));
        (enemies, allies.first().copied())
    }

    /// Living units inside the 10-ft-radius Sphere (2-sq Chebyshev) centered at `center`.
    pub fn lands_aid_sphere_units(&self, center: Pos) -> Vec<usize> {
        let mut out = Vec::new();
        for (i, u) in self.units.iter().enumerate() {
            if u.dead() {
                continue;
            }
            let d = (u.pos.0 - center.0).abs().max((u.pos.1 - center.1).abs());
            if d <= 2 {
                out.push(i);
            }
        }
        out.sort_by(|&a, &b| self.units[a].id.cmp(&self.units[b].id));
        out
    }

    /// Human Web UI candidates for Land's Aid (SRD 5.2.1 pp. 43 & 46):
    /// usable out of AND in Wild Shape; emits distinct sphere centers in 60 ft with LOS
    /// covering every reachable creature subset (tactical best center first).
    pub fn human_lands_aid_candidates(&mut self, src: usize) -> Vec<Act> {
        if self.rule_version < 37 {
            return Vec::new();
        }
        let unit = &self.units[src];
        let ws_left = self.druid_state(src).map_or(0, |s| s.wild_shape_uses_left);
        if !unit.t.lands_aid || ws_left <= 0 || unit.action <= 0 {
            return Vec::new();
        }
        let origin = unit.pos;
        let mut centers: Vec<Pos> = Vec::new();
        if let Some(best) = self.radius_target(src, 60, 10, true) {
            centers.push(best);
        }
        // Always include each living creature's own square if within 60 ft with LOS
        for u in &self.units {
            if u.dead() {
                continue;
            }
            let p = u.pos;
            let dist_sq = (p.0 - origin.0).abs().max((p.1 - origin.1).abs());
            if dist_sq <= 12 && self.clear_effect(origin, p) && !centers.contains(&p) {
                centers.push(p);
            }
        }
        // Also scan all in-range LOS squares for any unique multi-creature sphere coverage set
        let mut seen_sets: std::collections::BTreeSet<Vec<usize>> = std::collections::BTreeSet::new();
        for &c in &centers {
            seen_sets.insert(self.lands_aid_sphere_units(c));
        }
        let w = self.grid.w;
        let h = self.grid.h;
        let x0 = (origin.0 - 12).max(0);
        let x1 = (origin.0 + 12).min(w - 1);
        let y0 = (origin.1 - 12).max(0);
        let y1 = (origin.1 + 12).min(h - 1);
        for y in y0..=y1 {
            for x in x0..=x1 {
                let p = (x, y);
                if !self.clear_effect(origin, p) {
                    continue;
                }
                let set = self.lands_aid_sphere_units(p);
                if set.is_empty() {
                    continue;
                }
                if seen_sets.insert(set) {
                    centers.push(p);
                }
            }
        }
        let mut out = Vec::with_capacity(centers.len());
        for c in centers {
            let (damage_targets, heal_target) = self.lands_aid_default_targets(src, c);
            out.push(Act::LandsAid { center: c, damage_targets, heal_target });
        }
        out
    }

    /// Circle of the Land L3: Land's Aid (SRD 5.2.1 pp. 43 & 46).
    /// Magic Action + 1 Wild Shape use (usable in Wild Shape): 60 ft range, 10-ft Sphere.
    /// Each creature of your choice in the Sphere makes a CON save vs spell save DC:
    /// 2d6 Necrotic damage (half on success). One creature of your choice in the Sphere
    /// regains 2d6 HP (respecting Beacon of Hope max healing).
    pub fn do_lands_aid(&mut self, src: usize, center: Pos, damage_targets: &[usize], heal_target: Option<usize>) {
        self.units[src].action = (self.units[src].action - 1).max(0);
        {
            let ds = self.druid_state_mut(src);
            ds.wild_shape_uses_left = (ds.wild_shape_uses_left - 1).max(0);
        }
        let dice = self.units[src].t.lands_aid_dice.unwrap_or(Dice::new(2, 6, 0));
        let dc = self.units[src].t.caster.as_ref().map_or(13, |sp| sp.dc);

        // Capture heal eligibility BEFORE damage is applied so draw order matches
        // Natural20 pure resolve(); skip applying heal/event if damage kills target.
        let heal_at_cast = heal_target.filter(|&ht| {
            ht < self.units.len()
                && !self.units[ht].dead()
                && (self.units[ht].pos.0 - center.0).abs().max((self.units[ht].pos.1 - center.1).abs()) <= 2
        });

        let mut dmg_list: Vec<usize> = Vec::new();
        for &e in damage_targets {
            if e < self.units.len() && !self.units[e].dead() {
                let d = (self.units[e].pos.0 - center.0).abs().max((self.units[e].pos.1 - center.1).abs());
                if d <= 2 && !dmg_list.contains(&e) {
                    dmg_list.push(e);
                }
            }
        }
        dmg_list.sort_by(|&a, &b| self.units[a].id.cmp(&self.units[b].id));

        if !dmg_list.is_empty() {
            let (dmg_total, faces) = self.r29_roll_faces(src, "lands_aid_damage", dice, false);
            for e in dmg_list {
                let (passed, save, info) = self.r29_web_save(e, Ability::Con, dc);
                let amt = if passed { dmg_total / 2 } else { dmg_total };
                let roll = self.r29_roll_text(dice, &faces, passed, amt);
                self.r29_report_attack(src, e, "lands_aid", true, false, Some((amt, Dmg::Necrotic)),
                    None, roll, Some((save, info)), false);
            }
        }

        if let Some(heal_t) = heal_at_cast {
            let (raw_heal, roll) = self.r29_roll_dice(src, "lands_aid_heal", dice, false);
            let heal_amt = if self.has_effect(heal_t, crate::effects::EffKey::BeaconOfHope) {
                dice.count * dice.sides + dice.modifier
            } else {
                raw_heal
            };
            if heal_amt > 0 && !self.units[heal_t].dead() {
                let before = self.units[heal_t].hp;
                self.heal(heal_t, heal_amt);
                if self.web_replay_version >= 40 {
                    self.emit_web(WebEv::SpellHeal {
                        caster: src, target: heal_t, src_pos: self.units[src].pos,
                        tgt_pos: self.units[heal_t].pos, style_key: "lands_aid",
                        healed: (self.units[heal_t].hp - before).max(0), roll,
                    });
                }
            }
        }
    }

    /// Druid L5: Wild Resurgence (SRD 5.2.1 p. 43). No action required.
    pub fn do_wild_resurgence(&mut self, src: usize, to_spell_slot: bool, slot_level: i32) {
        if to_spell_slot {
            let can = self.druid_state(src).map_or(false, |s| s.wild_shape_uses_left > 0 && !s.wild_resurgence_slot_used);
            if can {
                let max_l1 = self.units[src].t.caster.as_ref().map_or(0, |sp| sp.slots[1]);
                if self.units[src].slots[1] < max_l1 {
                    self.units[src].slots[1] += 1;
                    let ds = self.druid_state_mut(src);
                    ds.wild_shape_uses_left -= 1;
                    ds.wild_resurgence_slot_used = true;
                }
            }
        } else {
            let lvl = slot_level as usize;
            let can = lvl >= 1
                && lvl < self.units[src].slots.len()
                && self.units[src].slots[lvl] > 0
                && self.druid_state(src).map_or(false, |s| s.wild_shape_uses_left == 0 && !s.wild_resurgence_used_turn);
            if can {
                self.units[src].slots[lvl] -= 1;
                let max_ws = self.units[src].t.wild_shape_uses;
                let ds = self.druid_state_mut(src);
                ds.wild_shape_uses_left = (ds.wild_shape_uses_left + 1).min(max_ws);
                ds.wild_resurgence_used_turn = true;
            }
        }
    }

    /// Produce Flame Magic Action throw (SRD 5.2.1 p. 156): 60 ft ranged spell attack, 1d8/2d8 Fire.
    pub fn do_produce_flame_throw(&mut self, src: usize, target: usize) {
        self.units[src].action = (self.units[src].action - 1).max(0);
        let tier = cantrip_tier(self.units[src].t.level);
        let wk = self.kind_for_spell(src, SpellId::ProduceFlame, WeaponKind::spell_ranged(60));
        let (hit, nat20, dismiss, target, atk_fmt) = self.evaluate_spell_attack(src, target, SpellId::ProduceFlame, wk);
        if self.pending_decision.is_some() { return; }
        for d in dismiss { self.dismiss_effect(d.0, d.1); }
        if hit {
            let crit = nat20 || (self.units[target].unconscious() && self.dist(src, target) <= 1);
            let dice = Dice::new(tier, 8, 0);
            let (mut dmg, roll) = self.r29_roll_dice(src, "spells.produce_flame", dice, crit);
            dmg = self.halve_for_uncanny_dodge(src, target, dmg);
            self.r29_report_attack(src, target, "produce_flame", true, crit, Some((dmg, Dmg::Fire)), atk_fmt, roll, None, true);
        } else {
            self.r29_report_attack(src, target, "produce_flame", false, false, None, atk_fmt, None, None, true);
        }
    }

    /// Call Lightning follow-up Magic Action bolt (SRD 5.2.1 p. 114): 5-ft sphere DEX save 3d10+1d10/slot Lightning.
    pub fn do_call_lightning_bolt(&mut self, src: usize, center: Pos) {
        let Some(cl) = self.druid_state(src).and_then(|s| s.call_lightning.clone()) else {
            return;
        };
        self.units[src].action = (self.units[src].action - 1).max(0);
        {
            let round = self.round;
            let turn_idx = self.turn_idx;
            if let Some(st) = self.druid_state_mut(src).call_lightning.as_mut() {
                st.last_bolt_round = round;
                st.last_bolt_turn = turn_idx;
            }
        }
        let n_dice = 3 + (cl.at_level - 3).max(0);
        let dice = Dice::new(n_dice, 10, 0 );
        let targets: Vec<usize> = self
            .units
            .iter()
            .enumerate()
            .filter(|&(i, u)| {
                !u.dead()
                    && if self.rule_version >= 37 {
                        self.dist_to_square(i, center) <= 1
                    } else {
                        (u.pos.0 - center.0).abs().max((u.pos.1 - center.1).abs()) <= 1
                    }
            })
            .map(|(i, _)| i)
            .collect();
        for t in targets {
            let (passed, save, info) = self.r29_web_save_from(Some(center), None, t, Ability::Dex, cl.dc);
            let (dmg, faces) = self.r29_roll_faces(src, "spells.call_lightning", dice, false);
            let amt = if passed { dmg / 2 } else { dmg };
            let roll = self.r29_roll_text(dice, &faces, passed, amt);
            self.r29_report_attack(src, t, "call_lightning", true, false, Some((amt, Dmg::Lightning)),
                None, roll, Some((save, info)), false);
        }
    }

    /// Start-of-turn Rule 29 cleanup (clear Shocking Grasp NoOA & Wild Resurgence per-turn flag).
    pub fn r29_start_of_turn(&mut self, u: usize) {
        if let Some(ds) = self.units[u].druid_state.as_mut() {
            ds.cant_opportunity_attack = false;
            ds.wild_resurgence_used_turn = false;
        }
    }

    /// End-of-turn Rule 29 repeat saves (Hold Person & Sleep 2024 Stage 1 -> Stage 2).
    pub fn r29_end_of_turn(&mut self, u: usize) {
        if self.units[u].dead() {
            return;
        }
        let (hp_dc, hp_src, hp_ht) = self.druid_state(u).map_or((0, None, false), |s| {
            (s.hold_person_dc, s.hold_person_src, s.hold_person_heightened)
        });
        if hp_dc > 0 && self.units[u].has(St::Paralyzed) {
            let prev_ht = self.heightened;
            if self.rule_version >= 37 && hp_ht {
                self.heightened = Some((hp_src.unwrap_or(u), Some(u), false));
            }
            let save = self.r29_roll_save(u, Ability::Wis, hp_dc, true, false);
            self.heightened = prev_ht;
            let passed = save >= hp_dc;
            if passed {
                self.units[u].statuses.retain(|&s| s != St::Paralyzed);
                if self.druid_state(u).map_or(true, |s| s.sleep_stage == 0) {
                    self.units[u].statuses.retain(|&s| s != St::Incapacitated);
                }
                if let Some(ds) = self.units[u].druid_state.as_mut() {
                    ds.hold_person_dc = 0;
                    ds.hold_person_src = None;
                    ds.hold_person_heightened = false;
                }
            }
            if self.web_replay_version >= 40 {
                self.emit_web(WebEv::RepeatConditionSave {
                    tgt: u,
                    spell: "Hold Person",
                    ability: Ability::Wis,
                    dc: hp_dc,
                    total: save,
                    passed,
                    ended: passed,
                    next_effect: None,
                });
            }
        }
        let (sl_stage, sl_dc, sl_src, sl_ht) = self.druid_state(u).map_or((0, 0, None, false), |s| {
            (s.sleep_stage, s.sleep_dc, s.sleep_src, s.sleep_heightened)
        });
        if sl_stage == 1 && sl_dc > 0 {
            let prev_ht = self.heightened;
            if self.rule_version >= 37 && sl_ht {
                self.heightened = Some((sl_src.unwrap_or(u), Some(u), false));
            }
            let save = self.r29_roll_save(u, Ability::Wis, sl_dc, true, false);
            self.heightened = prev_ht;
            let passed = save >= sl_dc;
            if passed {
                self.units[u].statuses.retain(|&s| s != St::Incapacitated);
                if let Some(ds) = self.units[u].druid_state.as_mut() {
                    ds.sleep_stage = 0;
                    ds.sleep_dc = 0;
                    ds.sleep_src = None;
                    ds.sleep_heightened = false;
                }
            } else {
                if !self.units[u].has(St::Unconscious) {
                    self.units[u].statuses.push(St::Unconscious);
                }
                if !self.units[u].t.immune_exhaustion
                    && !self.units[u].has(St::Prone)
                {
                    self.units[u].statuses.push(St::Prone);
                }
                self.r34_mounted_prone(u);
                if let Some(ds) = self.units[u].druid_state.as_mut() {
                    ds.sleep_stage = 2;
                }
            }
            if self.web_replay_version >= 40 {
                self.emit_web(WebEv::RepeatConditionSave {
                    tgt: u,
                    spell: "Sleep",
                    ability: Ability::Wis,
                    dc: sl_dc,
                    total: save,
                    passed,
                    ended: passed,
                    next_effect: if passed { None } else { Some("Unconscious") },
                });
            }
        }
    }

    /// Wake a target from 2024 Sleep on taking damage or Shake Awake.
    pub fn r29_wake_sleep(&mut self, u: usize) {
        let hp = self.units[u].hp;
        self.r29_wake_sleep_at(u, hp);
    }

    /// Wake a sleeper judged at `hp` Hit Points: a creature at 0 keeps Sleep's
    /// Unconscious and Incapacitated (it is dying). The damage path passes the Hit
    /// Points before the hit from rule 38 (see `take_damage`).
    pub fn r29_wake_sleep_at(&mut self, u: usize, hp: i32) {
        let stage = self.druid_state(u).map_or(0, |s| s.sleep_stage);
        if stage > 0 {
            if stage == 2 && hp > 0 {
                self.units[u].statuses.retain(|&s| s != St::Unconscious);
            }
            if !self.units[u].has(St::Paralyzed) && hp > 0 {
                self.units[u].statuses.retain(|&s| s != St::Incapacitated);
            }
            if let Some(ds) = self.units[u].druid_state.as_mut() {
                ds.sleep_stage = 0;
                ds.sleep_dc = 0;
                ds.sleep_src = None;
            }
        }
    }

    /// Clean up all Rule 29 concentration effects owned by `caster` when concentration breaks.
    pub fn r29_clear_concentration(&mut self, caster: usize) {
        self.fog_clouds.retain(|z| z.caster != caster);
        if let Some(ds) = self.units[caster].druid_state.as_mut() {
            ds.call_lightning = None;
        }
        for i in 0..self.units.len() {
            let clear_hp = self.druid_state(i).map_or(false, |s| s.hold_person_src == Some(caster));
            if clear_hp {
                self.units[i].statuses.retain(|&s| s != St::Paralyzed);
                if self.druid_state(i).map_or(true, |s| s.sleep_stage == 0) {
                    self.units[i].statuses.retain(|&s| s != St::Incapacitated);
                }
                if let Some(ds) = self.units[i].druid_state.as_mut() {
                    ds.hold_person_dc = 0;
                    ds.hold_person_src = None;
                }
            }
            let clear_sl = self.druid_state(i).map_or(false, |s| s.sleep_src == Some(caster));
            if clear_sl {
                self.r29_wake_sleep(i);
            }
        }
    }

    /// Emit Rule 29 Druid / spell follow-up candidate actions for unit `u`.
    pub fn add_druid_actions(&mut self, u: usize, out: &mut Vec<Act>) {
        if self.rule_version < 37 {
            return;
        }
        let unit = &self.units[u];
        let is_ws = self.is_wild_shaped(u);
        let ws_left = self.druid_state(u).map_or(0, |s| s.wild_shape_uses_left);

        if unit.t.wild_shape_uses > 0 && ws_left > 0 && unit.bonus > 0 {
            for idx in 0..unit.t.wild_shape_forms.len() {
                out.push(Act::WildShape { form_idx: idx });
            }
        }
        if is_ws && unit.bonus > 0 {
            out.push(Act::RevertWildShape);
        }
        // SRD 5.2.1 p. 43 & p. 46: Land's Aid is a Magic action class feature (not a spell),
        // so it remains usable while transformed in Wild Shape.
        let can_lands_aid = unit.t.lands_aid && ws_left > 0 && unit.action > 0;
        if can_lands_aid {
            if let Some(c) = self.radius_target(u, 60, 10, true) {
                let (damage_targets, heal_target) = self.lands_aid_default_targets(u, c);
                out.push(Act::LandsAid { center: c, damage_targets, heal_target });
            }
        }
        let unit = &self.units[u];
        if unit.t.wild_resurgence {
            let used_turn = self.druid_state(u).map_or(false, |s| s.wild_resurgence_used_turn);
            let slot_used = self.druid_state(u).map_or(false, |s| s.wild_resurgence_slot_used);
            if ws_left == 0 && !used_turn {
                for lvl in 1..unit.slots.len() {
                    if unit.slots[lvl] > 0 {
                        out.push(Act::WildResurgence { to_spell_slot: false, slot_level: lvl as i32 });
                    }
                }
            }
            if ws_left > 0 && !slot_used {
                let max_l1 = unit.t.caster.as_ref().map_or(0, |sp| sp.slots[1]);
                if unit.slots[1] < max_l1 {
                    out.push(Act::WildResurgence { to_spell_slot: true, slot_level: 1 });
                }
            }
        }
        if !is_ws && unit.action > 0 && self.druid_state(u).map_or(false, |s| s.produce_flame) {
            for (i, other) in self.units.iter().enumerate() {
                if !other.dead() && other.team != unit.team && self.dist(u, i) <= 12 && self.can_see(u, i) {
                    out.push(Act::ProduceFlameThrow { target: i });
                }
            }
        }
        if !is_ws && unit.action > 0 {
            if let Some(cl) = self.druid_state(u).and_then(|s| s.call_lightning.as_ref()) {
                if !(cl.last_bolt_round == self.round && cl.last_bolt_turn == self.turn_idx) {
                    let mut centers: Vec<Pos> = Vec::new();
                    for (i, other) in self.units.iter().enumerate() {
                        if !other.dead()
                            && other.team != unit.team
                            && (other.pos.0 - cl.center.0).abs().max((other.pos.1 - cl.center.1).abs()) <= 12
                            && self.can_see(u, i)
                        {
                            if !centers.contains(&other.pos) {
                                centers.push(other.pos);
                            }
                        }
                    }
                    for c in centers {
                        out.push(Act::CallLightningBolt { center: c });
                    }
                }
            }
        }
        // Rules 37 and 38: a PC shakes an ally out of Sleep. From rule 39
        // `shake_awake_candidates` offers it to anyone within 5 ft.
        if unit.action > 0 && self.rule_version < 39 {
            for (i, other) in self.units.iter().enumerate() {
                if i != u
                    && other.team == unit.team
                    && !other.dead()
                    && self.druid_state(i).map_or(false, |s| s.sleep_stage > 0)
                    && self.dist(u, i) <= 1
                    && !out.iter().any(|a| matches!(a, Act::ShakeAwake { target } if *target == i))
                {
                    out.push(Act::ShakeAwake { target: i });
                }
            }
        }
    }
}


/// True for the 12 curated Rule 29 Druid / Circle of the Land spells.
#[inline]
pub fn is_rule29_spell(spell: crate::content::SpellId) -> bool {
    use crate::content::SpellId::*;
    matches!(
        spell,
        Shillelagh
            | ProduceFlame
            | IceKnife
            | Longstrider
            | Barkskin
            | HoldPerson
            | ProtectionFromPoison
            | CallLightning
            | MistyStep
            | ShockingGrasp
            | Sleep
            | FogCloud
    )
}

impl Fight {
    #[allow(dead_code)]
    pub(crate) fn r29_effective_ac(&self, target: usize) -> i32 {
        self.armor_class(target)
    }

    fn r29_roll_faces(&mut self, who: usize, tag: &str, dice: Dice, crit: bool) -> (i32, Vec<i32>) {
        let n = if crit { dice.count * 2 } else { dice.count };
        let faces = if n > 0 && dice.sides > 0 {
            self.roll_dice(who, tag, n, dice.sides)
        } else {
            Vec::new()
        };
        (faces.iter().sum::<i32>() + dice.modifier, faces)
    }

    fn r29_roll_text(&self, dice: Dice, faces: &[i32], halved: bool, total: i32) -> Option<String> {
        (self.web_replay_version >= 40).then(|| fmt_dice_roll(dice.sides, faces, dice.modifier, halved, total))
    }

    fn r29_roll_dice(&mut self, who: usize, tag: &str, dice: Dice, crit: bool) -> (i32, Option<String>) {
        let (total, faces) = self.r29_roll_faces(who, tag, dice, crit);
        (total, self.r29_roll_text(dice, &faces, false, total))
    }

    pub(crate) fn r29_roll_save(&mut self, tgt: usize, ab: Ability, dc: i32, magical: bool, poison_cond: bool) -> i32 {
        let mut total = self.save_with_dc(tgt, ab, dc, false, 0, magical, false, false).0;
        if poison_cond && self.has_protection_from_poison(tgt) {
            let second = self.save_with_dc(tgt, ab, dc, false, 0, magical, false, false).0;
            total = total.max(second);
        }
        total
    }

    fn r29_web_save(&mut self, target: usize, ability: Ability, dc: i32) -> (bool, SaveOutcome, Option<String>) {
        self.r29_web_save_from(None, None, target, ability, dc)
    }

    fn r29_web_save_from(
        &mut self,
        origin: Option<Pos>,
        ignore: Option<usize>,
        target: usize,
        ability: Ability,
        dc: i32,
    ) -> (bool, SaveOutcome, Option<String>) {
        let cover = if self.rule_version >= 37 {
            origin.map_or(0, |o| self.point_save_cover_ignoring(o, target, ability, ignore))
        } else {
            0
        };
        let (total, roll) = self.save_with_dc(target, ability, dc, false, cover, true, false, false);
        let passed = total >= dc;
        let rolled = self.web_replay_version < 40 || !self.auto_fails_save(target, ability);
        let info = (self.web_replay_version >= 40).then(|| fmt_save_info(ability, rolled.then_some(roll.as_str()), dc));
        (passed, SaveOutcome::from_check(passed, rolled), info)
    }

    /// Apply the existing damage once, then publish the outcome with its original rolls.
    fn r29_report_attack(
        &mut self, src: usize, tgt: usize, name: &'static str, hit: bool, crit: bool, damage: Option<(i32, Dmg)>,
        atk_roll_fmt: Option<String>, dmg_roll_fmt: Option<String>, save: Option<(SaveOutcome, Option<String>)>, ranged: bool,
    ) {
        let (raw_damage, dt) = damage.map_or((0, None), |(amount, ty)| (amount, Some(ty)));
        let report = self.web_replay_version >= 40;
        let resisted = report && dt.is_some_and(|ty| self.damage_resisted(tgt, ty));
        let immune = report && dt.is_some_and(|ty| self.damage_immune(tgt, ty));
        let vulnerable = report && dt.is_some_and(|ty| self.damage_vulnerable(tgt, ty));
        let damage_uses_save = save.is_some();
        let event_index = if report {
            let index = self.web_events.as_ref().map(Vec::len);
            let (save, save_info) = save.map_or((None, None), |(result, info)| (Some(result), info));
            self.emit_web(WebEv::AttackOutcome {
                src, tgt: Some(tgt), src_pos: self.units[src].pos, tgt_pos: self.units[tgt].pos,
                attack_name: name, spell_style: SpellId::from_key(name).map(|s| s.key()), ranged_weapon: ranged,
                hit, crit, reaction: false, save, save_info, dt, raw_damage, applied_damage: 0,
                resisted, immune, vulnerable, rage_bonus: 0, atk_roll_fmt, dmg_roll_fmt,
            });
            index
        } else { None };
        let applied = match damage {
            Some((amount, ty)) if !damage_uses_save || amount > 0 => {
                self.take_damage(tgt, amount, ty, crit, None, Some(src)).unwrap_or(0)
            }
            _ => 0,
        };
        if let (Some(index), Some(events)) = (event_index, &mut self.web_events) {
            if let WebEv::AttackOutcome { applied_damage, .. } = &mut events[index] {
                *applied_damage = applied;
            }
        }
    }

    #[allow(dead_code)]
    pub(crate) fn r29_spell_attack_roll(
        &mut self,
        src: usize,
        tgt: usize,
        tag: &str,
        atk_bonus: i32,
        wk: WeaponKind,
    ) -> (i32, i32) {
        let ((adv, disadv), _) = self.attack_roll_modifiers(src, tgt, wk);
        let mode = match (adv, disadv) {
            (true, false) => crate::trace::RollMode::Advantage,
            (false, true) => crate::trace::RollMode::Disadvantage,
            _ => crate::trace::RollMode::Normal,
        };
        let nat = self.roll_d20(src, tag, mode);
        (nat, nat + atk_bonus)
    }

    /// Creatures inside a 2024 Sleep 5-ft sphere (living, conscious, opposing).
    pub(crate) fn sleep_2024_area_targets(&self, u: usize, center: Pos) -> Vec<usize> {
        let src_team = self.units[u].team;
        self.units
            .iter()
            .enumerate()
            .filter(|(_, x)| {
                !x.dead()
                    && !x.unconscious()
                    && x.team != src_team
                    && (x.pos.0 - center.0).abs().max((x.pos.1 - center.1).abs()) <= 1
            })
            .map(|(i, _)| i)
            .collect()
    }

    /// Creatures inside a 2024 Sleep 5-ft sphere that actually make a Wisdom save
    /// (excluding sleep-immune creatures like Undead / Exhaustion-immune constructs).
    pub(crate) fn sleep_2024_save_targets(&self, u: usize, center: Pos) -> Vec<usize> {
        self.sleep_2024_area_targets(u, center)
            .into_iter()
            .filter(|&i| !immune_to_sleep_2024_for_rule(&self.units[i].t, self.rule_version))
            .collect()
    }

    /// Candidate builder for all 12 curated Rule 29 Druid / Circle of the Land spells.
    pub fn build_rule29_casts(
        &mut self,
        u: usize,
        spell: crate::content::SpellId,
        at_level: i32,
        free: bool,
        out: &mut Vec<Act>,
    ) {
        use crate::content::SpellId::*;
        use crate::spells::Cast;
        let mk = |targets: Vec<usize>, point: Option<Pos>| {
            Act::Spell(Box::new(Cast {
                spell,
                at_level,
                free,
                targets,
                multi: false,
                point,
                mm: None, heightened_target: None,
                dt: None, cmd: None, hex_ability: None
            }))
        };
        let my_team = self.units[u].team;
        let my_pos = self.units[u].pos;
        match spell {
            Shillelagh => {
                let holds = self.units[u].t.attacks.iter().any(|a| is_shillelagh_weapon(&a.name));
                if holds {
                    out.push(mk(vec![u], None));
                }
            }
            ProduceFlame => {
                out.push(mk(vec![u], None));
            }
            Longstrider => {
                let mut pool: Vec<usize> = Vec::new();
                for (i, other) in self.units.iter().enumerate() {
                    if !other.dead() && other.team == my_team && self.dist(u, i) <= 1 {
                        pool.push(i);
                    }
                }
                if self.rule_version >= 37 {
                    pool.sort_by(|&a, &b| {
                        self.units[a].t.name.cmp(&self.units[b].t.name)
                            .then_with(|| self.units[a].id.cmp(&self.units[b].id))
                    });
                }
                let need = at_level.max(1) as usize;
                let sizes: Vec<usize> = if self.rule_version >= 37 {
                    (1..=need.min(pool.len())).collect()
                } else if need == 1 {
                    if pool.is_empty() { Vec::new() } else { vec![1] }
                } else if pool.len() >= need {
                    vec![need]
                } else {
                    Vec::new()
                };
                for k_size in sizes {
                    if k_size == 1 {
                        for &t in &pool {
                            out.push(mk(vec![t], None));
                        }
                    } else {
                        let mut idx: Vec<usize> = (0..k_size).collect();
                        loop {
                            let mut combo: Vec<usize> = idx.iter().map(|&k| pool[k]).collect();
                            combo.sort_by(|&a, &b| self.units[a].id.cmp(&self.units[b].id)); // `GeneralArena`: by unit id
                            out.push(Act::Spell(Box::new(Cast {
                                spell,
                                at_level,
                                free,
                                targets: combo,
                                multi: true,
                                point: None,
                                mm: None, heightened_target: None,
                                dt: None, cmd: None, hex_ability: None
                            })));
                            let mut k = k_size;
                            while k > 0 && idx[k - 1] == pool.len() - (k_size - (k - 1)) {
                                k -= 1;
                            }
                            if k == 0 { break; }
                            idx[k - 1] += 1;
                            for j in k..k_size { idx[j] = idx[j - 1] + 1; }
                        }
                    }
                }
            }
            Barkskin | ProtectionFromPoison => {
                for (i, other) in self.units.iter().enumerate() {
                    if !other.dead() && other.team == my_team && self.dist(u, i) <= 1 {
                        out.push(mk(vec![i], None));
                    }
                }
            }
            IceKnife => {
                for (i, other) in self.units.iter().enumerate() {
                    if !other.dead() && other.team != my_team && self.dist(u, i) <= 12 && self.can_see(u, i) {
                        out.push(mk(vec![i], None));
                    }
                }
            }
            ShockingGrasp => {
                for (i, other) in self.units.iter().enumerate() {
                    if !other.dead() && other.team != my_team && self.dist(u, i) <= 1 && self.can_see(u, i) {
                        out.push(mk(vec![i], None));
                    }
                }
            }
            HoldPerson => {
                let mut pool: Vec<usize> = Vec::new();
                for (i, other) in self.units.iter().enumerate() {
                    if !other.dead()
                        && other.team != my_team
                        && other.t.humanoid
                        && self.dist(u, i) <= 12
                        && self.can_see(u, i)
                    {
                        pool.push(i);
                    }
                }
                let max_targets = if self.rule_version >= 37 {
                    (1 + (at_level - 2).max(0)) as usize
                } else {
                    1
                };
                if max_targets == 1 {
                    for &t in &pool {
                        out.push(mk(vec![t], None));
                    }
                } else {
                    pool.sort_by(|&a, &b| {
                        self.units[a].t.name.cmp(&self.units[b].t.name)
                            .then_with(|| self.units[a].id.cmp(&self.units[b].id))
                    });
                    for &t in &pool {
                        out.push(mk(vec![t], None));
                    }
                    let upper = max_targets.min(pool.len());
                    for need in 2..=upper {
                        let mut idx: Vec<usize> = (0..need).collect();
                        loop {
                            let mut combo: Vec<usize> = idx.iter().map(|&k| pool[k]).collect();
                            combo.sort_by(|&a, &b| self.units[a].id.cmp(&self.units[b].id)); // `GeneralArena`: by unit id
                            // SRD 5.2.1 p. 141: upcast Hold Person has no 30-ft between-targets limit.
                            out.push(Act::Spell(Box::new(Cast {
                                spell,
                                at_level,
                                free,
                                targets: combo,
                                multi: true,
                                point: None,
                                mm: None,
                                heightened_target: None,
                                dt: None, cmd: None, hex_ability: None
                            })));
                            let mut k = need;
                            while k > 0 && idx[k - 1] == pool.len() - (need - (k - 1)) {
                                k -= 1;
                            }
                            if k == 0 { break; }
                            idx[k - 1] += 1;
                            for j in k..need { idx[j] = idx[j - 1] + 1; }
                        }
                    }
                }
            }
            CallLightning => {
                let open_sky = false;
                if open_sky {
                    if let Some(p) = self.radius_target(u, 120, 5, false) {
                        out.push(mk(Vec::new(), Some(p)));
                    }
                }
            }
            Sleep => {
                if let Some(p) = self.radius_target(u, 60, 5, false) {
                    out.push(mk(Vec::new(), Some(p)));
                }
            }
            FogCloud => {
                let rad_ft = 20 * at_level.max(1);
                if let Some(p) = self.radius_target(u, 120, rad_ft, false) {
                    out.push(mk(Vec::new(), Some(p)));
                }
            }
            MistyStep => {
                let (ux, uy) = my_pos;
                for dx in -6..=6 {
                    for dy in -6..=6 {
                        if dx == 0 && dy == 0 {
                            continue;
                        }
                        let dest = (ux + dx, uy + dy);
                        if !self.grid.in_bounds(dest.0, dest.1) || self.grid.is_blocked(dest.0, dest.1) {
                            continue;
                        }
                        if self.occ[self.grid.index(dest.0, dest.1)].is_some() {
                            continue;
                        }
                        let can_see_dest = if self.rule_version >= 37 {
                            let blinded = self.units[u].has(St::Blinded);
                            let in_fog = self.in_fog_cloud(dest) || self.in_fog_cloud(my_pos);
                            let blindsight_ok = self.units[u].t.blindsight > 0
                                && self.square_distance(my_pos, dest) * 5 <= self.units[u].t.blindsight
                                && self.clear_sight(my_pos, dest);
                            if blinded || in_fog {
                                blindsight_ok
                            } else {
                                self.sees_lit_square(u, dest)
                            }
                        } else {
                            self.clear_sight(my_pos, dest) && !self.in_fog_cloud(dest)
                        };
                        if can_see_dest {
                            out.push(mk(Vec::new(), Some(dest)));
                        }
                    }
                }
            }
            _ => {}
        }
    }

    /// AI score for all 12 curated Rule 29 spells.
    /// Exact IEEE-754 port of Natural20 `DieRoll.estimate(d20(bonus), adv, dis).prob(ac)`
    /// for `AttackSpell.compute_hit_probability`.
    fn r29_die_roll_prob(&self, caster: usize, target: usize, wk: WeaponKind) -> f64 {
        let bonus = self.units[caster].t.caster.as_ref().map_or(0, |c| c.spell_attack);
        let ac = self.attack_ac(Some(caster), self.units[caster].pos, target);
        let (adv_flag, dis_flag) = self.advantage_flags(caster, target, wk);
        let adv = adv_flag && !dis_flag;
        let dis = dis_flag && !adv_flag;
        if ac > 20 + bonus {
            return 0.0;
        }
        if ac < 1 + bonus {
            return 1.0;
        }
        let x_adj = ac - bonus;
        let mut sum = 0.0_f64;
        if adv {
            for i in x_adj..=20 {
                let p = 1.0_f64 / 20.0;
                let p2 = (i as f64) * (1.0_f64 / 20.0);
                let p3 = ((i - 1) as f64) * (1.0_f64 / 20.0);
                sum += p * p2 + p3 * p;
            }
        } else if dis {
            for i in x_adj..=20 {
                let p = 1.0_f64 / 20.0;
                let p2 = ((20 - i + 1) as f64) * (1.0_f64 / 20.0);
                let p3 = ((20 - i) as f64) * (1.0_f64 / 20.0);
                sum += p * p2 + p3 * p;
            }
        } else {
            sum = ((20 - x_adj + 1) as f64) / 20.0;
        }
        sum
    }

    pub fn rule29_spell_ai_value(&self, u: usize, c: &crate::spells::Cast) -> f64 {
        use crate::content::SpellId::*;
        use crate::spells::POINTLESS;
        match c.spell {
            Shillelagh => if self.has_shillelagh(u) { POINTLESS } else { 3.0 },
            ProduceFlame => if self.druid_state(u).map_or(false, |s| s.produce_flame) { POINTLESS } else { 1.5 },
            Longstrider => {
                if c.targets.is_empty() || c.targets.iter().all(|&t| self.has_longstrider(t)) {
                    POINTLESS
                } else {
                    1.5 * c.targets.len() as f64
                }
            }
            Barkskin => {
                let Some(&t) = c.targets.first() else { return POINTLESS };
                if !self.units[t].conscious() || self.has_barkskin(t) {
                    return POINTLESS;
                }
                let ac_now = self.armor_class(t);
                if ac_now >= 17 {
                    return POINTLESS;
                }
                let prevented = 3.0 * self.ac_gain_prevented_per_round(t, ac_now, 17);
                if prevented > 0.0 { prevented } else { POINTLESS }
            }
            ProtectionFromPoison => {
                let mut score = 0.0;
                for &t in &c.targets {
                    if t == u || self.allies(u, t) {
                        if self.units[t].poisoned() {
                            score += 2.5;
                        } else if self.has_protection_from_poison(t) {
                            score -= 0.25;
                        } else {
                            score += 1.0;
                            // Rule 39: natural20 `has_melee_pressure`: a conscious target
                            // with an enemy in melee range (generic_controller.py).
                            let pressure = if self.rule_version >= 39 {
                                self.units[t].conscious() && self.enemy_in_melee_range(t)
                            } else {
                                !self.foes_near(t, 5).is_empty()
                            };
                            if pressure {
                                score += 0.5;
                            }
                        }
                    }
                }
                let sees_enemy = (0..self.units.len()).any(|o| !self.units[o].dead() && self.opposing(o, u) && self.can_see(u, o));
                if sees_enemy {
                    score -= 0.3;
                }
                score
            }
            IceKnife => {
                let Some(&t) = c.targets.first() else { return 0.0 };
                let wk = self.kind_for_spell(u, IceKnife, WeaponKind::spell_ranged(60));
                let p_hit = self.r29_die_roll_prob(u, t, wk);
                p_hit * 5.500000000000001_f64
            }
            ShockingGrasp => 0.0,
            CallLightning => {
                let dice = (3 + (c.at_level - 3).max(0)) as f64;
                dice * 5.5 * 0.75
            }
            FogCloud => if self.fog_clouds.iter().any(|z| z.caster == u) { POINTLESS } else { 0.5 },
            HoldPerson | Sleep | MistyStep => 0.0,
            _ => 0.0,
        }
    }

    /// Execute any of the 12 curated Rule 29 Druid / Circle of the Land spells.
    pub fn do_rule29_spell(&mut self, u: usize, c: &crate::spells::Cast) {
        use crate::content::SpellId::*;
        // Spend action / bonus action and spell slot
        if c.spell.bonus_action() {
            self.units[u].bonus = (self.units[u].bonus - 1).max(0);
        } else {
            self.units[u].action = (self.units[u].action - 1).max(0);
        }
        if c.at_level >= 1 && !c.free {
            let lvl = c.at_level as usize;
            if lvl < self.units[u].slots.len() && self.units[u].slots[lvl] > 0 {
                self.units[u].slots[lvl] -= 1;
            }
            self.units[u].last_slot_turn = Some((self.round, self.turn_idx));
        }
        if self.rule_version >= 37 {
            let unit = &mut self.units[u];
            let at_will = unit.t.caster.as_ref().is_some_and(|k| k.at_will.contains(&c.spell));
            if c.free && !at_will {
                if let Some(i) = unit.free_casts.iter().position(|&s| s == c.spell) {
                    unit.free_casts.remove(i);
                }
            }
            self.resolve_trigger(u, crate::effects::HookEv::SpellCast);
        }
        if c.spell.concentration() {
            if self.rule_version >= 37 {
                self.r36_replace_concentration(u);
            } else if let Some(prior) = self.units[u].concentration {
                self.dismiss_effect(u, prior);
            }
            self.r29_clear_concentration(u);
            if c.spell != Sleep {
                let obj = self.new_obj(c.spell, crate::effects::ObjKind::Spell, u, c.targets.clone(), true);
                self.concentration_on(u, obj);
            }
        }
        let dc = self.units[u].t.caster.as_ref().map_or(13, |sp| sp.dc);
        let _atk = self.units[u].t.caster.as_ref().map_or(5, |sp| sp.spell_attack);
        let lvl = self.units[u].t.level;
        let armed_heightened = self.rule_version >= 37 && c.mm == Some(crate::spells::Mm::Heightened);
        if armed_heightened {
            self.heightened = Some((u, c.heightened_target, false));
        }
        match c.spell {
            Shillelagh => {
                self.druid_state_mut(u).shillelagh = true;
            }
            ProduceFlame => {
                self.druid_state_mut(u).produce_flame = true;
            }
            Longstrider => {
                for &t in &c.targets {
                    let old_speed = self.speed_of(t);
                    self.druid_state_mut(t).longstrider = true;
                    self.adjust_movement_for_speed_change(t, old_speed);
                }
            }
            Barkskin => {
                for &t in &c.targets {
                    self.druid_state_mut(t).barkskin = true;
                }
            }
            ProtectionFromPoison => {
                for &t in &c.targets {
                    self.druid_state_mut(t).protection_from_poison = true;
                    self.units[t].statuses.retain(|&s| s != St::Poisoned);
                }
            }
            IceKnife => {
                if let Some(&t) = c.targets.first() {
                    let wk = self.kind_for_spell(u, IceKnife, WeaponKind::spell_ranged(60));
                    let (hit, nat20, dismiss, t, atk_fmt) = self.evaluate_spell_attack(u, t, IceKnife, wk);
                    if self.pending_decision.is_some() { return; }
                    for d in dismiss { self.dismiss_effect(d.0, d.1); }
                    if hit {
                        let crit = nat20 || (self.units[t].unconscious() && self.dist(u, t) <= 1);
                        let (mut pierce, roll) = self.r29_roll_dice(u, "spells.ice_knife", Dice::new(1, 10, 0), crit);
                        pierce = self.halve_for_uncanny_dodge(u, t, pierce);
                        self.r29_report_attack(u, t, "ice_knife", true, crit, Some((pierce, Dmg::Piercing)), atk_fmt, roll, None, true);
                    } else {
                        self.r29_report_attack(u, t, "ice_knife", false, false, None, atk_fmt, None, None, true);
                    }
                    let center = self.units[t].pos;
                    let cold_n = (c.at_level + 1).max(2);
                    let mut affected: Vec<usize> = vec![t];
                    for (i, x) in self.units.iter().enumerate() {
                        if i != t && !x.dead() {
                            let in_burst = if self.rule_version >= 37 {
                                self.dist(t, i) <= 1
                            } else {
                                (x.pos.0 - center.0).abs().max((x.pos.1 - center.1).abs()) <= 1
                            };
                            if in_burst {
                                affected.push(i);
                            }
                        }
                    }
                    let target_cells: Vec<Pos> = self.unit_cells(t).collect();
                    for a in affected {
                        if self.units[a].dead() { continue; }
                        let burst_origin = if a == t {
                            None
                        } else {
                            let apos = self.units[a].pos;
                            target_cells.iter().copied().min_by_key(|&c| (c.0 - apos.0).abs().max((c.1 - apos.1).abs()))
                        };
                        let (passed, save, info) = self.r29_web_save_from(burst_origin, Some(t), a, Ability::Dex, dc);
                        let (damage, roll) = if passed { (None, None) } else {
                            let (cold, roll) = self.r29_roll_dice(u, "spells.ice_knife", Dice::new(cold_n, 6, 0), false);
                            (Some((cold, Dmg::Cold)), roll)
                        };
                        self.r29_report_attack(u, a, "ice_knife", !passed, false, damage,
                            None, roll, Some((save, info)), false);
                    }
                }
            }
            ShockingGrasp => {
                if let Some(&t) = c.targets.first() {
                    let wk = self.kind_for_spell(u, ShockingGrasp, WeaponKind::melee());
                    let (hit, nat20, dismiss, t, atk_fmt) = self.evaluate_spell_attack(u, t, ShockingGrasp, wk);
                    if self.pending_decision.is_some() { return; }
                    for d in dismiss { self.dismiss_effect(d.0, d.1); }
                    if hit {
                        let crit = nat20 || self.units[t].unconscious();
                        let tier = cantrip_tier(lvl);
                        let (mut dmg, roll) = self.r29_roll_dice(u, "spells.shocking_grasp", Dice::new(tier, 8, 0), crit);
                        dmg = self.halve_for_uncanny_dodge(u, t, dmg);
                        self.r29_report_attack(u, t, "shocking_grasp", true, crit, Some((dmg, Dmg::Lightning)), atk_fmt, roll, None, false);
                        // SRD 5.2.1 p. 162: can't make Opportunity Attacks until start of its next turn
                        self.druid_state_mut(t).cant_opportunity_attack = true;
                    } else {
                        self.r29_report_attack(u, t, "shocking_grasp", false, false, None, atk_fmt, None, None, false);
                    }
                }
            }
            HoldPerson => {
                for &t in &c.targets {
                    if !self.units[t].t.humanoid || self.units[t].dead() {
                        continue;
                    }
                    let (passed, save, save_info) = self.r29_web_save(t, Ability::Wis, dc);
                    let immune = self.units[t].t.immune_paralyzed;
                    if self.web_replay_version >= 40 {
                        self.emit_web(WebEv::SpellConditionSave { src: u, tgt: t, spell: "Hold Person", save,
                            save_info, immune, afflicted: !passed && !immune, effect: "Paralyzed" });
                    }
                    if !passed && !immune {
                        if !self.units[t].has(St::Paralyzed) {
                            self.units[t].statuses.push(St::Paralyzed);
                        }
                        if !self.units[t].has(St::Incapacitated) {
                            self.units[t].statuses.push(St::Incapacitated);
                        }
                        let is_ht = armed_heightened && c.heightened_target.map_or(true, |ht| ht == t);
                        let ds = self.druid_state_mut(t);
                        ds.hold_person_dc = dc;
                        ds.hold_person_src = Some(u);
                        ds.hold_person_heightened = is_ht;
                    }
                }
            }
            CallLightning => {
                let center = c.point.unwrap_or(self.units[u].pos);
                let round = self.round;
                let turn_idx = self.turn_idx;
                self.druid_state_mut(u).call_lightning = Some(CallLightningState {
                    center,
                    at_level: c.at_level.max(3),
                    dc,
                    last_bolt_round: round,
                    last_bolt_turn: turn_idx,
                });
                let n_dice = 3 + (c.at_level - 3).max(0);
                let dice = Dice::new(n_dice, 10, 0 );
                let targets: Vec<usize> = self
                    .units
                    .iter()
                    .enumerate()
                    .filter(|&(i, x)| {
                        !x.dead()
                            && if self.rule_version >= 37 {
                                self.dist_to_square(i, center) <= 1
                            } else {
                                (x.pos.0 - center.0).abs().max((x.pos.1 - center.1).abs()) <= 1
                            }
                    })
                    .map(|(i, _)| i)
                    .collect();
                for t in targets {
                    let (dmg, faces) = self.r29_roll_faces(u, "spells.call_lightning", dice, false);
                    let (passed, save, info) = self.r29_web_save_from(Some(center), None, t, Ability::Dex, dc);
                    let amt = if passed { dmg / 2 } else { dmg };
                    let roll = self.r29_roll_text(dice, &faces, passed, amt);
                    self.r29_report_attack(u, t, "call_lightning", true, false, Some((amt, Dmg::Lightning)),
                        None, roll, Some((save, info)), false);
                }
            }
            MistyStep => {
                if let Some(dest) = c.point {
                    // Teleport without provoking OAs; escapes Grappled/Restrained
                    self.units[u].grappled_by.clear();
                    self.move_to(u, dest);
                }
            }
            Sleep => {
                let center = c.point.unwrap_or(self.units[u].pos);
                let targets = self.sleep_2024_area_targets(u, center);
                let mut any_failed = false;
                for t in targets {
                    if immune_to_sleep_2024_for_rule(&self.units[t].t, self.rule_version) {
                        if self.web_replay_version >= 40 {
                            let reason = if self.units[t].t.immune_exhaustion {
                                "immune to Exhaustion"
                            } else {
                                "doesn't sleep"
                            };
                            self.emit_web(WebEv::SleepImmune { src: u, tgt: t, reason });
                        }
                        continue;
                    }
                    let (passed, save, save_info) = self.r29_web_save(t, Ability::Wis, dc);
                    if self.web_replay_version >= 40 {
                        self.emit_web(WebEv::SpellConditionSave { src: u, tgt: t, spell: "Sleep", save,
                            save_info, immune: false, afflicted: !passed, effect: "Incapacitated" });
                    }
                    if !passed {
                        if !any_failed {
                            any_failed = true;
                            let obj = self.new_obj(Sleep, crate::effects::ObjKind::Spell, u, Vec::new(), true);
                            self.concentration_on(u, obj);
                        }
                        if !self.units[t].has(St::Incapacitated) {
                            self.units[t].statuses.push(St::Incapacitated);
                        }
                        let is_ht = armed_heightened && c.heightened_target.map_or(true, |ht| ht == t);
                        let ds = self.druid_state_mut(t);
                        ds.sleep_stage = 1;
                        ds.sleep_dc = dc;
                        ds.sleep_src = Some(u);
                        ds.sleep_heightened = is_ht;
                    }
                }
            }
            FogCloud => {
                let center = c.point.unwrap_or(self.units[u].pos);
                let radius_sq = 4 * c.at_level.max(1);
                self.fog_clouds.retain(|z| z.caster != u);
                self.fog_clouds.push(FogCloudZone {
                    caster: u,
                    center,
                    radius_sq,
                });
            }
            _ => {}
        }
        if armed_heightened {
            self.heightened = None;
            let cost = crate::spells::Mm::Heightened.cost();
            if self.units[u].sorcery_points >= cost {
                self.units[u].sorcery_points -= cost;
            }
        }
    }
}

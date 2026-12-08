use std::collections::{HashMap, HashSet};

use serde_json::{json, Map, Value};

use crate::content::SpellId;
use crate::effects::{EffKey, MarkSlot, ObjKind};
use crate::engine::St;
use crate::map::Pos;
use crate::present_text;

use super::*;

impl WebArena {
    // ------------------------------------------------------------------
    // State, Snapshots & `wire()`
    // ------------------------------------------------------------------

    pub(super) fn unit_marks(&self, u: usize) -> Vec<&'static str> {
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[u];
        let gt = f.gt();
        let mut marks: Vec<&'static str> = Vec::new();

        for slot in &unit.effect_key_order {
            match *slot {
                MarkSlot::StrengthOverride => {
                    if unit.str_drain.is_some() && !marks.contains(&"strength_drain") {
                        marks.push("strength_drain");
                    }
                }
                MarkSlot::HealOverride => {
                    if unit.cursed && !marks.contains(&"cursed") {
                        marks.push("cursed");
                    }
                }
                MarkSlot::Eff(key) => {
                    let Some((_, list)) = unit.effects.iter().find(|(k, _)| *k == key) else { continue };
                    for entry in list {
                        if !entry.exp.map_or(true, |x| x > gt) {
                            continue;
                        }
                        let obj = &f.objs[entry.obj as usize];
                        if obj.ended {
                            continue;
                        }
                        let name = match key {
                            EffKey::TargetedAdvantageOverride => Some("guiding_bolt"),
                            EffKey::SpeedOverride => Some("slowed"),
                            EffKey::Bless => Some("bless"),
                            EffKey::AcBonus if obj.spell == SpellId::ShieldOfFaith => Some("shield_of_faith"),
                            EffKey::TargetingWard => Some("sanctuary"),
                            EffKey::AttackedAdvantageModifier => match obj.kind {
                                ObjKind::Blur => Some("blur"),
                                _ if obj.spell == SpellId::ProtectionFromEvilAndGood => Some("protection"),
                                _ => None,
                            },
                            EffKey::HitPointMaxOverride => Some("aid"),
                            EffKey::FaerieFire => Some("faerie_fire"),
                            EffKey::SeeInvisibility => Some("see_invisibility"),
                            EffKey::BardicInspiration => Some("bardic_inspiration"),
                            EffKey::ViciousMockery => Some("vicious_mockery"),
                            EffKey::StarryWisp => Some("starry_wisp"),
                            EffKey::BeaconOfHope => Some("beacon_of_hope"),
                            EffKey::ProtectionFromEnergy => Some("protection_from_energy"),
                            EffKey::HypnoticPattern => Some("hypnotic_pattern"),
                            _ => None,
                        };
                        if let Some(n) = name {
                            if !marks.contains(&n) {
                                marks.push(n);
                            }
                        }
                    }
                }
            }
        }
        for (st, name) in [(St::Paralyzed, "paralyzed"), (St::Frightened, "frightened")] {
            if unit.has(st) && !marks.contains(&name) {
                marks.push(name);
            }
        }
        if unit.t.stench_dc.is_some() && !unit.dead() {
            marks.push("stench");
        }
        if unit.t.sorcerer && f.innate_active(u) {
            marks.push("innate_sorcery");
        }
        if self.replay_version >= 40 {
            if let Some(ds) = f.druid_state(u) {
                if ds.wild_shape.is_some() { marks.push("wild_shape"); }
                if ds.barkskin { marks.push("barkskin"); }
                if ds.shillelagh { marks.push("shillelagh"); }
                if ds.produce_flame { marks.push("produce_flame"); }
                if ds.longstrider { marks.push("longstrider"); }
                if ds.protection_from_poison { marks.push("protection_from_poison"); }
                if ds.call_lightning.is_some() { marks.push("call_lightning"); }
                if ds.sleep_stage > 0 { marks.push("sleep"); }
            }
        }
        marks
    }

    pub(super) fn zones_view(&self) -> Vec<Value> {
        let Some(f) = &self.fight else { return Vec::new() };
        let gt = f.gt();
        let r22 = f.rule_version >= 37;
        let mut out = Vec::new();
        for (idx, obj) in f.objs.iter().enumerate() {
            if obj.ended {
                continue;
            }
            if let ObjKind::Entangle { squares, dc, expires_at, .. } = &obj.kind {
                if (if r22 { gt <= *expires_at } else { gt < *expires_at }) && !squares.is_empty() {
                    let cells: Vec<[i32; 2]> = squares.iter().map(|&(x, y)| [x, y]).collect();
                    out.push(json!({
                        "id": format!("entangle-{idx}"),
                        "kind": "entangle",
                        "label": format!("Entangle (difficult terrain, DC {dc})"),
                        "cells": cells,
                    }));
                }
            }
        }
        if self.replay_version >= 40 && !f.fog_clouds.is_empty() {
            let cells: Vec<[i32; 2]> = self.level.rows.iter().enumerate().flat_map(|(y, row)| {
                (0..row.len()).filter_map(move |x| {
                    f.in_fog_cloud((x as i32, y as i32)).then_some([x as i32, y as i32])
                })
            }).collect();
            out.push(json!({"id": "fog-cloud", "kind": "fog_cloud", "label": "Fog Cloud", "cells": cells}));
        }
        out
    }

    pub(super) fn forces_view(&self) -> Vec<Value> {
        let Some(f) = &self.fight else { return Vec::new() };
        let mut out = Vec::new();
        for (ri, ru) in self.roster.iter().enumerate() {
            if ru.team != "heroes" {
                continue;
            }
            let Some(u) = self.roster_to_fight.get(ri).copied().flatten() else { continue };
            if let Some(force) = f.active_force(u) {
                if let ObjKind::Force { pos, .. } = f.objs[force as usize].kind {
                    out.push(json!({
                        "id": format!("force-{}", ru.id),
                        "owner_id": ru.id,
                        "kind": "spiritual_weapon",
                        "x": pos.0,
                        "y": pos.1,
                    }));
                }
            }
        }
        out
    }

    /// The feature that lets a hero cast `spell` without a slot.
    pub(super) fn free_cast_source(&self, u: usize, spell: SpellId) -> &'static str {
        let rule37 = self.fight.as_ref().is_some_and(|f| f.rule_version >= 37);
        match spell {
            SpellId::DivineSmite if rule37 => "Paladin’s Smite",
            SpellId::FindSteed if rule37 => "Faithful Steed",
            SpellId::HuntersMark if rule37 => "Favored Enemy",
            SpellId::Longstrider | SpellId::PassWithoutTrace if rule37 && self.fight.as_ref().unwrap().units[u].t.elf => "Elven Lineage",
            SpellId::RayOfSickness if self.replay_version >= 40 => "Abyssal Legacy",
            _ => "Magic Initiate",
        }
    }

    pub(super) fn resources_view(&self, actor: Option<usize>) -> Value {
        let Some(u) = actor else {
            return json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0});
        };
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[u];
        let mut pools: Vec<Value> = Vec::new();
        if let Some(c) = unit.t.caster.as_ref() {
            if self.replay_version >= 19 {
                for &spell in &c.free_casts {
                    let text = spell.key().replace('_', " ");
                    let src_label = self.free_cast_source(u, spell);
                    let (left, max) = if f.rule_version >= 37 {
                        let uses = c.free_casts.iter().position(|&s| s == spell).and_then(|i| c.free_cast_uses.get(i));
                        (unit.free_casts.iter().filter(|&&s| s == spell).count(), uses.map_or(1, |&n| n.max(1)))
                    } else {
                        (usize::from(unit.free_casts.contains(&spell)), 1)
                    };
                    pools.push(json!({"label": format!("{src_label} ({text})"), "value": left, "max": max}));
                }
            }
            for lvl in 1..c.slots.len() {
                if c.slots[lvl] > 0 || (self.replay_version >= 40 && unit.slots[lvl] > 0) {
                    pools.push(json!({
                        "label": format!("Level {lvl} slots"),
                        "value": unit.slots[lvl],
                        "max": if self.replay_version >= 40 { c.slots[lvl].max(unit.slots[lvl]) } else { c.slots[lvl] },
                    }));
                }
            }
            if c.diamond > 0 {
                pools.push(json!({
                    "label": "Diamond (300 GP)",
                    "value": unit.diamond,
                    "max": c.diamond,
                }));
            }
        }
        if f.rule_version >= 37 && unit.t.lay_on_hands_max > 0 {
            pools.push(json!({
                "label": "Lay on Hands", "value": unit.lay_on_hands_remaining,
                "max": unit.t.lay_on_hands_max,
            }));
        }
        if f.rule_version >= 37 && unit.t.focus_max > 0 {
            pools.push(json!({"label": "Focus Points", "value": f.r35_focus_remaining(u), "max": unit.t.focus_max}));
        }
        if let Some(steed) = f.riding_controlled(u) {
            pools.push(json!({"label": "Steed movement (ft)", "value": f.units[steed].available_movement(), "max": null}));
        }
        if unit.t.fighter {
            let sw_max = if self.replay_version >= 40 { json!(unit.t.second_wind_uses) } else { Value::Null };
            pools.push(json!({"label": "Second Wind", "value": unit.second_wind_count, "max": sw_max}));
            if self.replay_version < 40 || unit.t.action_surge_uses > 0 {
                let as_max = if self.replay_version >= 40 { json!(unit.t.action_surge_uses) } else { Value::Null };
                pools.push(json!({"label": "Action Surge", "value": unit.action_surge_count, "max": as_max}));
            }
        }
        if unit.t.channel_divinity {
            let max_cd = unit.t.caster.as_ref().map(|c| c.channel_divinity);
            pools.push(json!({"label": "Channel Divinity", "value": unit.cd, "max": max_cd}));
        }
        if unit.t.sorcerer {
            let max_sp = unit.t.caster.as_ref().map_or(0, |c| c.sorcery_points);
            pools.push(json!({"label": "Sorcery points", "value": unit.sorcery_points, "max": max_sp}));
            pools.push(json!({"label": "Innate Sorcery", "value": unit.innate_sorcery, "max": null}));
            if f.innate_active(u) {
                pools.push(json!({"label": "Innate Sorcery", "value": "active", "max": null}));
            }
        }
        if unit.t.barbarian {
            pools.push(json!({"label": "Rage", "value": unit.rage_count, "max": null}));
            if f.is_raging(u) {
                pools.push(json!({"label": "Raging", "value": "active", "max": null}));
            }
            if unit.reckless {
                pools.push(json!({"label": "Reckless", "value": "active", "max": null}));
            }
        }
        if unit.t.bard {
            let bi_label = if self.replay_version >= 40 {
                format!("Bardic Inspiration ({})", unit.t.bardic_inspiration_die.text())
            } else {
                "Bardic Inspiration (1d6)".to_string()
            };
            pools.push(json!({
                "label": bi_label,
                "value": unit.bardic_inspiration_count,
                "max": unit.t.bardic_inspiration_uses,
            }));
        }
        if self.replay_version >= 40 {
            if unit.t.druid_level > 0 && unit.t.wild_shape_uses > 0 {
                let left = f.druid_state(u).map_or(unit.t.wild_shape_uses, |d| d.wild_shape_uses_left);
                pools.push(json!({
                    "label": "Wild Shape",
                    "value": left,
                    "max": unit.t.wild_shape_uses,
                }));
            }
            if let Some(form) = f.wild_shape_form(u) {
                pools.push(json!({
                    "label": "Wild Shape Form",
                    "value": present_text::title_words(form),
                    "max": null,
                }));
            }
            if unit.t.adrenaline_rush_uses > 0 {
                pools.push(json!({
                    "label": "Adrenaline Rush",
                    "value": unit.adrenaline_rush_left,
                    "max": unit.t.adrenaline_rush_uses,
                }));
            }
            if unit.t.relentless_endurance {
                pools.push(json!({
                    "label": "Relentless Endurance",
                    "value": if unit.relentless_endurance_used { "spent" } else { "ready" },
                    "max": null,
                }));
            }
            if unit.t.healers_kit_uses > 0 {
                pools.push(json!({
                    "label": "Healer's Kit",
                    "value": unit.healers_kit_uses,
                    "max": unit.t.healers_kit_uses,
                }));
            }
            if unit.steady_aim_adv {
                pools.push(json!({
                    "label": "Steady Aim",
                    "value": "active",
                    "max": null,
                }));
            }
            if unit.temp_hp > 0 {
                pools.push(json!({
                    "label": "Temp HP",
                    "value": unit.temp_hp,
                    "max": null,
                }));
            }
        }
        let incap_zero = self.replay_version >= 40 && unit.incapacitated();
        let mut resources = json!({
            "action": if incap_zero { 0 } else { unit.action },
            "bonus_action": if incap_zero { 0 } else { unit.bonus },
            "reaction": if incap_zero { 0 } else { unit.reaction },
            "movement": unit.movement,
            "pools": pools,
        });
        if self.replay_version >= 19 && unit.champion_movement > 0 {
            resources["champion_movement"] = json!(unit.champion_movement);
        }
        if self.replay_version >= 40 && unit.extra_attacks_remaining > 0 {
            resources["extra_attacks_remaining"] = json!(unit.extra_attacks_remaining);
        }
        if self.replay_version >= 40 && unit.tactical_shift_movement >= 5 {
            resources["tactical_shift_movement"] = json!(unit.tactical_shift_movement);
        }
        resources
    }

    pub(super) fn with_interrupt_state(&self, mut state: Value) -> Value {
        if self.replay_version >= 19 {
            state["champion_interrupt"] = json!(self.interrupted_move.is_some());
        }
        state
    }

    pub(super) fn presentation_snapshot(&self) -> Value {
        let f = self.fight.as_ref().unwrap();
        let actor = if self.in_setup || self.finished { None } else { Some(self.acting_unit(f)) };
        let mut units = Vec::with_capacity(f.order.len());
        for &u in &f.order {
            if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                continue;
            }
            let unit = &f.units[u];
            let mut conds: Vec<&str> = unit.statuses.iter().map(|s| s.name()).collect();
            if self.replay_version >= 19 && unit.poisoned() && !conds.contains(&"poisoned") { conds.push("poisoned"); }
            if self.replay_version >= 40 && unit.aversion_to_fire_turns > 0 && !conds.contains(&"aversion_to_fire") { conds.push("aversion_to_fire"); }
            conds.sort_unstable();
            let mut uobj = json!({
                "id": unit.id,
                "x": unit.pos.0,
                "y": unit.pos.1,
                "hp": unit.hp,
                "max_hp": f.max_hp_of(u),
                "alive": unit.conscious(),
                "active": Some(u) == actor,
                "conditions": conds,
                "marks": self.unit_marks(u),
                "str_loss": unit.str_drain.unwrap_or(0),
                "dead": unit.dead(),
            });
            if self.replay_version >= 19 {
                uobj["invisible_to_heroes"] = json!(self.invisible_unseen_by_heroes(u));
            }
            if self.replay_version >= 40 {
                if let Some(form) = f.wild_shape_form(u) {
                    uobj["wild_shape_form"] = json!(form);
                }
            }
            if self.replay_version >= 40 {
                uobj["melee_ft"] = json!(unit.t.melee_ft);
                uobj["cells"] = json!(f.unit_cells(u).into_iter().map(|(cx, cy)| [cx, cy]).collect::<Vec<_>>());
            }
            units.push(uobj);
        }
        let visible_actor = actor.filter(|&u| self.replay_version < 19 || !self.concealed_from_heroes(u));
        let base_res = match visible_actor {
            Some(u) => {
                let incap_zero = self.replay_version >= 40 && f.units[u].incapacitated();
                json!({
                    "action": if incap_zero { 0 } else { f.units[u].action },
                    "bonus_action": if incap_zero { 0 } else { f.units[u].bonus },
                    "reaction": if incap_zero { 0 } else { f.units[u].reaction },
                    "movement": f.units[u].movement,
                })
            }
            None => json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0}),
        };
        let visible_turn_id = visible_actor.map(|u| f.units[u].id.clone());
        let mut snap = json!({
            "units": units,
            "objects": [],
            "resources": base_res,
            "turn_id": visible_turn_id,
            "round": f.round,
            "winner": self.winner,
            "phase": self.phase(),
            "can_act": self.can_act(),
            "log_id": self.log_counter,
            "forces": self.forces_view(),
        });
        if self.replay_version >= 40 {
            if let Some(m) = snap.as_object_mut() {
                m.insert("zones".into(), json!(self.zones_view()));
            }
        }
        self.with_interrupt_state(snap)
    }

    pub(super) fn roster_unit_view(&self, ri: usize, position: Option<Pos>) -> Value {
        let ru = &self.roster[ri];
        let hp = ru.t.max_hp;
        let ac = ru.t.ac;
        let controlled_by = if ru.team == "heroes" || self.monster_control == "manual" { "human" } else { "ai" };
        let mut m = Map::new();
        m.insert("id".into(), json!(ru.id));
        m.insert("kind".into(), json!(ru.content));
        m.insert("team".into(), json!(ru.team));
        m.insert("name".into(), json!(ru.name));
        m.insert("hp".into(), json!(hp));
        m.insert("max_hp".into(), json!(hp));
        m.insert("ac".into(), json!(ac));
        m.insert("alive".into(), json!(true));
        m.insert("active".into(), json!(false));
        if let Some(ref cm) = ru.custom {
            m.insert("description".into(), json!(cm.description));
            m.insert("conditions".into(), json!([]));
            m.insert("controlled_by".into(), json!(controlled_by));
            m.insert("initiative_roll".into(), json!(self.initiative_rolls.get(&ru.id)));
            m.insert("initiative".into(), json!(null));
            if self.replay_version >= 19 {
                m.insert("base_id".into(), json!(cm.model_key));
            }
            let lvl = ru.t.level;
            let mut classes = Map::new();
            classes.insert(cm.class_id.clone(), json!(lvl));
            m.insert("level".into(), json!(lvl));
            m.insert("classes".into(), Value::Object(classes));
            m.insert("class".into(), json!(cm.class_id));
            m.insert("subclass".into(), json!(cm.subclass_id));
            m.insert("custom".into(), json!(true));
        } else {
            m.insert("description".into(), json!(present_text::creature_description(&ru.t.base_id)));
            m.insert("conditions".into(), json!([]));
            m.insert("controlled_by".into(), json!(controlled_by));
            m.insert("initiative_roll".into(), json!(self.initiative_rolls.get(&ru.id)));
            m.insert("initiative".into(), json!(null));
            if let Some((_, cls, sub)) = present_text::hero_class_meta(&ru.t.base_id) {
                let lvl = ru.t.level;
                let sub = if lvl < 3 { None } else { match &*ru.t.base_id { "mara" => Some("champion"), "ilyra" => Some("evoker"), _ => sub } };
                if self.replay_version >= 19 {
                    m.insert("base_id".into(), json!(&*ru.t.base_id));
                }
                let mut classes = Map::new();
                classes.insert(cls.to_string(), json!(lvl));
                m.insert("level".into(), json!(lvl));
                m.insert("classes".into(), Value::Object(classes));
                m.insert("class".into(), json!(cls));
                m.insert("subclass".into(), json!(sub));
            }
        }
        if let Some((x, y)) = position {
            m.insert("x".into(), json!(x));
            m.insert("y".into(), json!(y));
            if self.replay_version >= 40 {
                let sz = i32::from(ru.t.token_size);
                let mut cells = Vec::with_capacity((sz * sz) as usize);
                for ox in 0..sz {
                    for oy in 0..sz {
                        cells.push([x + ox, y + oy]);
                    }
                }
                m.insert("cells".into(), json!(cells));
            }
        }
        if self.replay_version >= 40 {
            m.insert("token_size".into(), json!(ru.t.token_size));
            if ru.t.climb_speed > 0 {
                m.insert("climb_speed".into(), json!(ru.t.climb_speed));
            }
        }
        m.insert("content".into(), json!(ru.content));
        m.insert("dead".into(), json!(false));
        let model_id: &str = ru.custom.as_ref().map(|c| c.model_key.as_str()).unwrap_or(&ru.t.base_id);
        m.insert("model".into(), present_text::model_recipe(model_id));
        m.insert("marks".into(), if ru.content == "ghast" { json!(["stench"]) } else { json!([]) });
        m.insert("str_loss".into(), json!(0));
        let sheet = if let Some(ref cm) = ru.custom {
            Some(present_text::custom_hero_sheet_for_replay(cm, &ru.t, hp, ac, self.replay_version))
        } else {
            present_text::unit_sheet_for_replay(&ru.content, ru.t.pc, hp, ac, self.replay_version)
        };
        if let Some(sheet) = sheet {
            m.insert("sheet".into(), sheet);
        }
        Value::Object(m)
    }

    pub(super) fn fight_unit_view(&self, u: usize, actor: Option<usize>, include_pos: bool) -> Value {
        let f = self.fight.as_ref().unwrap();
        let unit = &f.units[u];
        let spawned;
        let ru = if let Some(&ri) = self.fight_to_roster.get(u) {
            &self.roster[ri]
        } else {
            spawned = RosterUnit {
                id: unit.id.clone(), content: unit.t.id.to_string(),
                team: if unit.team == 0 { "heroes" } else { "monsters" },
                name: unit.display_name.clone(), t: unit.t.clone(), custom: None,
            };
            &spawned
        };
        let hp = unit.hp;
        let max_hp = f.max_hp_of(u);
        let ac = f.armor_class(u);
        let controlled_by = if self.human_controlled_fight(u) { "human" } else { "ai" };
        let mut conds: Vec<&str> = unit.statuses.iter().map(|s| s.name()).collect();
        if self.replay_version >= 19 && unit.poisoned() && !conds.contains(&"poisoned") { conds.push("poisoned"); }
        if self.replay_version >= 19 && f.is_restrained(u) && !conds.contains(&"restrained") { conds.push("restrained"); }
        if self.replay_version >= 40 && unit.aversion_to_fire_turns > 0 && !conds.contains(&"aversion_to_fire") { conds.push("aversion_to_fire"); }
        conds.sort_unstable();

        let mut m = Map::new();
        m.insert("id".into(), json!(ru.id));
        m.insert("kind".into(), json!(ru.content));
        m.insert("team".into(), json!(ru.team));
        m.insert("name".into(), json!(ru.name));
        m.insert("hp".into(), json!(hp));
        m.insert("max_hp".into(), json!(max_hp));
        m.insert("ac".into(), json!(ac));
        m.insert("alive".into(), json!(unit.conscious()));
        m.insert("active".into(), json!(Some(u) == actor));
        if let Some(ref cm) = ru.custom {
            m.insert("description".into(), json!(cm.description));
        } else {
            m.insert("description".into(), json!(present_text::creature_description(&ru.t.base_id)));
        }
        m.insert("conditions".into(), json!(conds));
        if self.concealed_from_heroes(u) {
            m.insert("hidden_from_heroes".into(), json!(true));
        }
        if self.invisible_unseen_by_heroes(u) {
            m.insert("invisible_to_heroes".into(), json!(true));
        }
        m.insert("controlled_by".into(), json!(controlled_by));
        m.insert("initiative_roll".into(), json!(self.initiative_rolls.get(&ru.id)));
        m.insert("initiative".into(), if self.in_setup { json!(null) } else { json!(unit.initiative) });
        if let Some(ref cm) = ru.custom {
            let lvl = ru.t.level;
            if self.replay_version >= 19 {
                m.insert("base_id".into(), json!(cm.model_key));
            }
            let mut classes = Map::new();
            classes.insert(cm.class_id.clone(), json!(lvl));
            m.insert("level".into(), json!(lvl));
            m.insert("classes".into(), Value::Object(classes));
            m.insert("class".into(), json!(cm.class_id));
            m.insert("subclass".into(), json!(cm.subclass_id));
            m.insert("custom".into(), json!(true));
        } else if let Some((_, cls, sub)) = present_text::hero_class_meta(&ru.t.base_id) {
            let lvl = ru.t.level;
            let sub = if lvl < 3 { None } else { match &*ru.t.base_id { "mara" => Some("champion"), "ilyra" => Some("evoker"), _ => sub } };
            if self.replay_version >= 19 {
                m.insert("base_id".into(), json!(&*ru.t.base_id));
            }
            let mut classes = Map::new();
            classes.insert(cls.to_string(), json!(lvl));
            m.insert("level".into(), json!(lvl));
            m.insert("classes".into(), Value::Object(classes));
            m.insert("class".into(), json!(cls));
            m.insert("subclass".into(), json!(sub));
        }
        if include_pos {
            m.insert("x".into(), json!(unit.pos.0));
            m.insert("y".into(), json!(unit.pos.1));
            if self.replay_version >= 40 {
                let sz = i32::from(if self.replay_version >= 40 {
                    f.effective_token_size(u)
                } else {
                    ru.t.token_size
                });
                let mut cells = Vec::with_capacity((sz * sz) as usize);
                for ox in 0..sz {
                    for oy in 0..sz {
                        cells.push([unit.pos.0 + ox, unit.pos.1 + oy]);
                    }
                }
                m.insert("cells".into(), json!(cells));
            }
        }
        if self.replay_version >= 40 {
            m.insert("token_size".into(), json!(ru.t.token_size));
            if ru.t.climb_speed > 0 {
                m.insert("climb_speed".into(), json!(ru.t.climb_speed));
            }
        }
        m.insert("content".into(), json!(ru.content));
        m.insert("dead".into(), json!(unit.dead()));
        let model_id: &str = ru.custom.as_ref().map(|c| c.model_key.as_str()).unwrap_or(&ru.t.base_id);
        m.insert("model".into(), present_text::model_recipe(model_id));
        m.insert("marks".into(), json!(self.unit_marks(u)));
        m.insert("str_loss".into(), json!(unit.str_drain.unwrap_or(0)));
        if self.replay_version >= 40 {
            if let Some(form) = f.wild_shape_form(u) {
                m.insert("wild_shape_form".into(), json!(form));
            }
            if unit.temp_hp > 0 {
                m.insert("temp_hp".into(), json!(unit.temp_hp));
            }
        }
        if self.replay_version >= 40 {
            m.insert("melee_ft".into(), json!(unit.t.melee_ft));
        }
        let sheet_opt = if self.replay_version >= 40 && f.wild_shape_form(u).is_some() {
            let form = f.wild_shape_form(u).unwrap();
            Some(present_text::wild_shape_sheet_for_replay(form, &unit.t, hp, ac, unit.temp_hp, self.replay_version))
        } else if let Some(ref cm) = ru.custom {
            Some(present_text::custom_hero_sheet_for_replay(cm, &ru.t, hp, ac, self.replay_version))
        } else {
            present_text::unit_sheet_for_replay(&ru.content, ru.t.pc, hp, ac, self.replay_version)
        };
        if let Some(mut sheet) = sheet_opt {
            if self.replay_version >= 19 && unit.str_drain.unwrap_or(0) > 0 {
                if self.replay_version >= 19 {
                    if let Some(features) = sheet["features"].as_array_mut() {
                        for (atk, def) in unit.t.attacks.iter().enumerate().filter(|(_, d)| !d.thrown) {
                            let name = present_text::title_words(def.name);
                            let Some(feature) = features.iter_mut().find(|line| line["name"] == name) else { continue };
                            let Some((hit, damage_line)) = feature["text"].as_str().and_then(|s| s.split_once(", ")) else { continue };
                            let Some((_, detail)) = damage_line.split_once(' ') else { continue };
                            let (bonus, damage, graze) = f.attack_numbers_ex(u, atk, false);
                            let hit_suffix = if hit.ends_with(" to hit") { " to hit" } else { "" };
                            let mut detail = detail.to_owned();
                            if let (Some(old), Some(new)) = (def.graze, graze) {
                                detail = detail.replace(&format!("Graze deals {old} damage"), &format!("Graze deals {} damage", new.max(0)));
                            }
                            feature["text"] = json!(format!("{bonus:+}{hit_suffix}, {} {detail}", damage.text()));
                        }
                    }
                }
                if let Some(stats) = sheet["stats"].as_str() {
                    let old = format!("STR {}", unit.t.abil[0]);
                    sheet["stats"] = json!(if stats.contains(&old) {
                        stats.replacen(&old, &format!("STR {}", unit.strength()), 1)
                    } else { format!("{stats} · STR {}", unit.strength()) });
                }
            }
            m.insert("sheet".into(), sheet);
        }
        Value::Object(m)
    }

    pub(super) fn map_view(&self) -> Value {
        let tiles: Vec<String> = self.level.rows.iter().map(|r| r.replace(['H', 'C'], "#")).collect();
        let mut scene = self.level.scene.clone();
        if let Some(fields) = scene.as_object_mut() {
            fields.remove("sacred_sites");
        }
        json!({
            "width": self.grid.w,
            "height": self.grid.h,
            "tiles": tiles,
            "name": self.level.map_name,
            "theme": self.level.theme,
            "scene": scene,
        })
    }

    pub fn state(&mut self) -> Value {
        self.build_candidates();
        let actor = if self.in_setup || self.finished {
            None
        } else {
            self.fight.as_ref().map(|f| self.acting_unit(f))
        };
        let visible_actor = actor.filter(|&u| self.replay_version < 19 || !self.concealed_from_heroes(u));
        let actor_concealed = actor.is_some() && visible_actor.is_none();
        let resources = self.resources_view(visible_actor);
        let units: Vec<Value> = if self.in_setup {
            self.placements
                .iter()
                .map(|p| {
                    let ri = self.roster_by_id[&p.id];
                    self.roster_unit_view(ri, Some((p.x, p.y)))
                })
                .collect()
        } else {
            let f = self.fight.as_ref().unwrap();
            let order = f.order.clone();
            order
                .into_iter()
                .filter(|&u| !f.steed_dismissed(u) && (self.replay_version < 19 || !self.concealed_from_heroes(u)))
                .map(|u| self.fight_unit_view(u, actor, true))
                .collect()
        };

        let setup_roster: Vec<Value> = (0..self.roster.len())
            .filter_map(|ri| match self.roster_to_fight.get(ri).copied().flatten() {
                Some(u) if !self.in_setup => {
                    if self.replay_version >= 19 && self.concealed_from_heroes(u) {
                        None
                    } else {
                        Some(self.fight_unit_view(u, None, false))
                    }
                }
                _ => Some(self.roster_unit_view(ri, None)),
            })
            .collect();

        let hidden_ids = self.hidden_unit_ids();
        let setup_placements: Vec<Placement> = if hidden_ids.is_empty() {
            self.placements.clone()
        } else {
            self.placements.iter().filter(|p| !hidden_ids.contains(&p.id)).cloned().collect()
        };
        let setup_suggested: Vec<Placement> = if hidden_ids.is_empty() {
            self.level.suggested_placements.clone()
        } else {
            self.level.suggested_placements.iter().filter(|p| !hidden_ids.contains(&p.id)).cloned().collect()
        };

        let turn_id = visible_actor.map(|u| self.fight.as_ref().unwrap().units[u].id.clone());
        let actions_for_state: Vec<Value> = if actor_concealed { Vec::new() } else { self.action_views.clone() };
        let log_vec: Vec<Value> = self.log.iter().cloned().collect();
        let tl_vec: Vec<Value> = self.timeline.iter().cloned().collect();
        let eff_vec: Vec<Value> = self.effects.iter().cloned().collect();

        let mut setup_obj = json!({
            "roster": setup_roster,
            "placements": setup_placements,
            "monster_control": self.monster_control,
            "suggested_placements": setup_suggested,
            "can_start": self.in_setup && self.can_start(),
            "encounter": self.level.encounter_id,
            "preset": self.level.preset_id,
        });
        if self.monster_ai != "native" {
            setup_obj["monster_ai"] = json!(self.monster_ai);
        }
        let mut payload = self.with_interrupt_state(json!({
            "revision": self.revision,
            "csrf_token": self.csrf_token,
            "encounter_id": self.encounter_id,
            "effects": eff_vec,
            "timeline": tl_vec,
            "round": self.current_round(),
            "turn_id": turn_id,
            "phase": self.phase(),
            "can_act": self.can_act(),
            "setup": setup_obj,
            "objects": [],
            "winner": self.winner,
            "map": self.map_view(),
            "units": units,
            "resources": resources,
            "actions": actions_for_state,
            "log": log_vec,
            "engine": "ember-rs · 5e-2024 (SRD 5.2.1)",
            "encounter": self.level.encounter_id,
            "level": self.level.level_view,
            "theme": self.level.theme,
            "areas": self.areas,
            "forces": self.forces_view(),
            "initiative_draws": self.initiative_draws,
            "last_action_id": self.action_counter,
        }));
        if let Some(f) = self.fight.as_ref() {
            if let Some(viewer) = actor.filter(|&u| f.units[u].team == 0 && f.divine_sense_active(u)) {
                let targets: Vec<_> = (0..f.units.len()).filter_map(|u| {
                    let creature_type = f.divine_sense_type(viewer, u)?;
                    let (x, y) = f.units[u].pos;
                    Some(json!({ "type": creature_type, "x": x, "y": y }))
                }).collect();
                let mut sites = std::collections::BTreeSet::new();
                if let Some(markers) = self.level.scene["sacred_sites"].as_array() {
                    for marker in markers {
                        let (Some(x), Some(y), Some(kind)) =
                            (marker["x"].as_i64(), marker["y"].as_i64(), marker["type"].as_str()) else { continue; };
                        let Ok(x) = i32::try_from(x) else { continue; };
                        let Ok(y) = i32::try_from(y) else { continue; };
                        if matches!(kind, "consecrated" | "desecrated")
                            && f.grid.in_bounds(x, y) && f.dist_to_square(viewer, (x, y)) <= 12
                        {
                            sites.insert(kind);
                        }
                    }
                }
                payload["divine_sense"] = json!({ "creatures": targets, "sites": sites });
            }
        }
        if self.replay_version >= 40 {
            if let Some(obj) = payload.as_object_mut() {
                obj.insert("zones".into(), json!(self.zones_view()));
            }
        }
        if self.replay_version >= 40 {
            payload["replay_version"] = json!(self.replay_version);
        }
        if self.replay_version >= 40 {
            if let Some(f) = &self.fight {
                let prefs: serde_json::Map<String, Value> = f.units.iter()
                    .filter(|u| u.team == 0 || f.web_manual_monsters)
                    .map(|u| (u.id.clone(), json!(u.reaction_pref.as_str())))
                    .collect();
                payload["reaction_prefs"] = Value::Object(prefs);
                let cmd_must_act = !self.in_setup
                    && !self.finished
                    && !f.order.is_empty()
                    && f.command_blocks_end_turn(self.acting_unit(f)).is_some();
                payload["command_must_act"] = json!(cmd_must_act);
                if let Some(pd) = &f.pending_decision {
                    payload["pending_decision"] = json!({
                        "window_id": pd.window_id,
                        "window_key": pd.window_key,
                        "decision_class": pd.class,
                        "class": pd.class,
                        "actor_id": f.units[pd.actor].id,
                        "actor_name": self.unit_display_name(pd.actor),
                        "active_turn_id": f.order.get(pd.active_turn_idx).map(|&u| f.units[u].id.clone()),
                        "title": pd.title,
                        "prompt": pd.prompt,
                        "trigger_unit_id": pd.trigger_unit.map(|u| f.units[u].id.clone()),
                        "options": pd.options,
                        "decline_label": pd.decline_label,
                        "can_decline": pd.can_decline,
                    });
                } else {
                    payload["pending_decision"] = Value::Null;
                }
            }
        }
        if !hidden_ids.is_empty() {
            if let Some(obj) = payload.as_object_mut() {
                scrub_hidden_from_wire(obj, &hidden_ids);
            }
        }
        payload
    }

    pub fn wire(&self, mut state: Value) -> Value {
        let Some(obj) = state.as_object_mut() else { return state };
        let Some(actions) = obj.get("actions").and_then(Value::as_array).cloned() else { return state };

        let static_keys = ["kind", "category", "label", "cost", "spell", "spell_level", "at_level", "free_cast", "metamagic", "mode", "option", "ray_number", "ray_count", "square_attack", "disadvantage", "uses_left", "uses_max", "command_word"];
        let row_keys = ["target_ids", "x", "y", "area", "hits", "allies", "path", "cover", "aid_no_hp_targets", "sphere_units", "damage_target_ids", "heal_target_id", "allocation", "immune_targets", "immune_note"];

        // Smaller since replay 40: no empty lists, and area squares as cell numbers.
        let compact = self.replay_version >= 40;
        let mut defs: Vec<Value> = Vec::new();
        let mut def_index: HashMap<String, usize> = HashMap::new();
        let mut rows: Vec<Value> = Vec::with_capacity(actions.len());

        for view in &actions {
            let Some(vobj) = view.as_object() else { continue };
            let is_move = vobj.get("kind").and_then(Value::as_str) == Some("move");
            let mut def = Map::new();
            for &k in &static_keys {
                if is_move && k == "cost" {
                    continue;
                }
                if let Some(val) = vobj.get(k) {
                    def.insert(k.to_string(), val.clone());
                }
            }
            let key_json = serde_json::to_string(&def).unwrap();
            let d_idx = match def_index.get(&key_json) {
                Some(&i) => i,
                None => {
                    let i = defs.len();
                    def_index.insert(key_json, i);
                    defs.push(Value::Object(def));
                    i
                }
            };
            let mut row = Map::new();
            if let Some(id_val) = vobj.get("id") {
                row.insert("id".into(), id_val.clone());
            }
            row.insert("d".into(), json!(d_idx));
            for &k in &row_keys {
                if let Some(val) = vobj.get(k).filter(|v| !compact || v.as_array().is_none_or(|a| !a.is_empty())) {
                    row.insert(k.to_string(), val.clone());
                }
            }
            if is_move {
                if let Some(cval) = vobj.get("cost") {
                    row.insert("cost".into(), cval.clone());
                }
            }
            rows.push(Value::Object(row));
        }

        let rev = obj.get("revision").and_then(Value::as_i64).unwrap_or(0);
        if let Some(tl) = obj.get_mut("timeline").and_then(Value::as_array_mut) {
            tl.retain(|r| r.get("revision").and_then(Value::as_i64).unwrap_or(0) >= rev);
        }
        let hidden_ids = self.hidden_unit_ids();
        let actor_concealed = !self.in_setup
            && !self.finished
            && self.replay_version >= 19
            && self.fight.as_ref().is_some_and(|f| self.concealed_from_heroes(self.acting_unit(f)));
        if actor_concealed {
            rows.clear();
            defs.clear();
            obj.insert("turn_id".into(), Value::Null);
            obj.insert("resources".into(), self.resources_view(None));
        }
        if !hidden_ids.is_empty() {
            scrub_hidden_from_wire(obj, &hidden_ids);
        }
        obj.remove("effects");
        // A cell number is y * width + x: half the size of a coordinate pair.
        let width = self.fight.as_ref().map_or(1, |f| f.grid.w as i64);
        for cells in obj.get_mut("areas").filter(|_| compact).and_then(Value::as_object_mut).into_iter().flat_map(|a| a.values_mut()) {
            let numbers = cells.as_array().into_iter().flatten()
                .map(|c| json!(c[1].as_i64().unwrap_or(0) * width + c[0].as_i64().unwrap_or(0))).collect();
            *cells = Value::Array(numbers);
        }
        obj.insert("actions".into(), Value::Array(rows));
        obj.insert("action_defs".into(), Value::Array(defs));
        state
    }

    pub(super) fn hidden_unit_ids(&self) -> HashSet<String> {
        if self.replay_version < 19 || self.in_setup || self.finished || self.monster_control == "manual" {
            return HashSet::new();
        }
        let Some(f) = &self.fight else { return HashSet::new() };
        (0..f.units.len())
            .filter(|&u| self.concealed_from_heroes(u))
            .map(|u| f.units[u].id.clone())
            .collect()
    }
}


fn is_unit_token_char(b: u8) -> bool {
    b.is_ascii_alphanumeric() || b == b'_' || b == b'-'
}

fn has_token_boundaries(text: &str, start: usize, end: usize) -> bool {
    let bytes = text.as_bytes();
    let left_ok = start == 0 || !is_unit_token_char(bytes[start - 1]);
    let right_ok = end == bytes.len() || !is_unit_token_char(bytes[end]);
    left_ok && right_ok
}

/// True when `needle` appears as a standalone token in `text` and that match is
/// not strictly contained within a longer visible unit's display name or id
/// (e.g. hidden `"Goblin"` will not match visible `"Goblin Warrior 1"`).
pub(super) fn text_mentions_unit_token(text: &str, needle: &str, visible_needles: &[&str]) -> bool {
    if needle.is_empty() {
        return false;
    }
    let mut from = 0;
    while let Some(rel) = text[from..].find(needle) {
        let start = from + rel;
        let end = start + needle.len();
        if has_token_boundaries(text, start, end) {
            let shadowed_by_visible = visible_needles.iter().any(|&vis| {
                if vis.len() <= needle.len() || !vis.contains(needle) {
                    return false;
                }
                let mut vfrom = 0;
                while let Some(vrel) = text[vfrom..].find(vis) {
                    let vstart = vfrom + vrel;
                    let vend = vstart + vis.len();
                    if vstart <= start && end <= vend && has_token_boundaries(text, vstart, vend) {
                        return true;
                    }
                    vfrom = vstart + 1;
                }
                false
            });
            if !shadowed_by_visible {
                return true;
            }
        }
        from = start + 1;
    }
    false
}

/// Replaces every standalone mention of `needle` that is not part of a longer
/// visible name or id (the matches `text_mentions_unit_token` reports) with "something unseen", capitalised at the start
/// of a sentence.
pub(super) fn replace_unit_token(text: &str, needle: &str, visible_needles: &[&str]) -> String {
    if needle.is_empty() {
        return text.to_string();
    }
    let mut out = String::with_capacity(text.len());
    let mut copied = 0;
    let mut from = 0;
    while let Some(rel) = text[from..].find(needle) {
        let start = from + rel;
        let end = start + needle.len();
        if has_token_boundaries(text, start, end)
            && !visible_needles.iter().any(|&vis| {
                vis.len() > needle.len() && vis.contains(needle) && text.match_indices(vis).any(|(vstart, _)| {
                    let vend = vstart + vis.len();
                    vstart <= start && end <= vend && has_token_boundaries(text, vstart, vend)
                })
            })
        {
            out.push_str(&text[copied..start]);
            let head = text[..start].trim_end();
            let sentence_start = head.is_empty() || head.ends_with(['.', '!', '?']);
            out.push_str(if sentence_start { "Something unseen" } else { "something unseen" });
            copied = end;
            from = end;
        } else {
            from = start + 1;
        }
    }
    out.push_str(&text[copied..]);
    out
}

pub(super) fn scrub_hidden_from_wire(obj: &mut Map<String, Value>, hidden_ids: &HashSet<String>) {
    let is_hidden = |v: Option<&Value>| v.and_then(Value::as_str).is_some_and(|s| hidden_ids.contains(s));
    let scrub_draws = |draws: &mut Vec<Value>| {
        draws.retain(|d| !is_hidden(d.get("who")));
    };
    let scrub_effects = |effs: &mut Vec<Value>| {
        effs.retain(|e| !is_hidden(e.get("source_id")) && !is_hidden(e.get("target_id")));
    };
    let scrub_snapshot = |snap: &mut Value| {
        let Some(sobj) = snap.as_object_mut() else { return };
        if let Some(units) = sobj.get_mut("units").and_then(Value::as_array_mut) {
            units.retain(|u| !is_hidden(u.get("id")));
        }
        if is_hidden(sobj.get("turn_id")) {
            sobj.insert("turn_id".into(), Value::Null);
            sobj.insert("resources".into(), json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0}));
        }
    };

    if let Some(units) = obj.get_mut("units").and_then(Value::as_array_mut) {
        units.retain(|u| !is_hidden(u.get("id")));
    }
    if is_hidden(obj.get("turn_id")) {
        obj.insert("turn_id".into(), Value::Null);
        obj.insert("actions".into(), json!([]));
        obj.insert("action_defs".into(), json!([]));
        obj.insert("resources".into(), json!({"action": 0, "bonus_action": 0, "reaction": 0, "movement": 0}));
    }
    if let Some(setup) = obj.get_mut("setup").and_then(Value::as_object_mut) {
        for key in ["roster", "placements", "suggested_placements"] {
            if let Some(arr) = setup.get_mut(key).and_then(Value::as_array_mut) {
                arr.retain(|u| !is_hidden(u.get("id")));
            }
        }
    }
    if let Some(init_draws) = obj.get_mut("initiative_draws").and_then(Value::as_array_mut) {
        scrub_draws(init_draws);
    }
    if let Some(effs) = obj.get_mut("effects").and_then(Value::as_array_mut) {
        scrub_effects(effs);
    }
    if let Some(tl) = obj.get_mut("timeline").and_then(Value::as_array_mut) {
        tl.retain_mut(|rec| {
            let Some(robj) = rec.as_object_mut() else { return true };
            if let Some(before) = robj.get_mut("before") {
                scrub_snapshot(before);
            }
            if let Some(after) = robj.get_mut("after") {
                scrub_snapshot(after);
            }
            let hidden_src = is_hidden(robj.get("source_id"));
            if let Some(draws) = robj.get_mut("draws").and_then(Value::as_array_mut) {
                if hidden_src {
                    draws.clear();
                } else {
                    scrub_draws(draws);
                }
            }
            if let Some(moves) = robj.get_mut("moves").and_then(Value::as_array_mut) {
                moves.retain(|m| !is_hidden(m.get("source_id")));
            }
            if let Some(effs) = robj.get_mut("effects").and_then(Value::as_array_mut) {
                scrub_effects(effs);
            }
            if hidden_src {
                let no_moves = robj.get("moves").and_then(Value::as_array).map_or(true, Vec::is_empty);
                let no_effs = robj.get("effects").and_then(Value::as_array).map_or(true, Vec::is_empty);
                let no_draws = robj.get("draws").and_then(Value::as_array).map_or(true, Vec::is_empty);
                if no_moves && no_effs && no_draws {
                    return false;
                }
                robj.insert("source_id".into(), Value::Null);
                robj.insert("descriptor".into(), json!(""));
            } else if let Some(desc) = robj.get("descriptor").and_then(Value::as_str) {
                if hidden_ids.iter().any(|hid| desc.contains(hid.as_str())) {
                    robj.insert("descriptor".into(), json!(""));
                }
            }
            true
        });
    }
}


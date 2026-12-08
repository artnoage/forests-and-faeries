//! Static display metadata for `present::WebArena`: spell names, creature
//! descriptions, miniature fallback recipes, and SRD 5.2.1 inspect sheets
//! (`webgame/undead_text.py` + `webgame/ff/arena.py`).

use serde_json::{json, Value};

pub fn spell_display_name(key: &str) -> String {
    match key {
        "firebolt" => "Fire Bolt".to_string(),
        "dragons_breath" => "Dragon's Breath".to_string(),
        "protection_from_evil_and_good" => "Protection from Evil and Good".to_string(),
        "ray_of_frost" => "Ray of Frost".to_string(),
        "ray_of_sickness" => "Ray of Sickness".to_string(),
        "shield_of_faith" => "Shield of Faith".to_string(),
        "spare_the_dying" => "Spare the Dying".to_string(),
        "protection_from_poison" => "Protection from Poison".to_string(),
        "hunters_mark" => "Hunter's Mark".to_string(),
        _ => title_words(key),
    }
}

pub fn title_words(raw: &str) -> String {
    raw.split('_')
        .map(|w| {
            let mut chars = w.chars();
            match chars.next() {
                None => String::new(),
                Some(first) => first.to_uppercase().collect::<String>() + &chars.as_str().to_lowercase(),
            }
        })
        .collect::<Vec<_>>()
        .join(" ")
}

/// Display name of a class feature: `title_words` with the apostrophes and little words the SRD uses.
fn feature_name(id: &str, replay_version: u8) -> String {
    if replay_version >= 40 {
        let name = match id {
            "lay_on_hands" => "Lay On Hands",
            "paladins_smite" => "Paladin's Smite",
            "oath_of_devotion" => "Oath of Devotion",
            "unarmored_defense_monk" => "Unarmored Defense",
            "monks_focus" => "Monk's Focus",
            "flurry_of_blows" => "Flurry of Blows",
            "step_of_the_wind" => "Step of the Wind",
            "monastic_tradition" => "Monk Subclass",
            "warrior_of_the_open_hand" => "Warrior of the Open Hand",
            "otherworldly_patron" => "Warlock Subclass",
            "dark_ones_blessing" => "Dark One's Blessing",
            "devils_sight" => "Devil's Sight",
            "armor_of_shadows" => "Armor of Shadows",
            "one_with_shadows" => "One with Shadows",
            "ranger_archetype" => "Ranger Subclass",
            "hunters_lore" => "Hunter's Lore",
            "hunters_prey" => "Hunter's Prey",
            _ => "",
        };
        if !name.is_empty() {
            return name.to_string();
        }
    }
    title_words(id)
}

/// Sheet texts of the Paladin, Monk, Warlock and Ranger features (SRD 5.2.1 pp. 50-61 and 70-76).
fn rule37_feature_text(id: &str) -> &'static str {
    match id {
        "lay_on_hands" => "Bonus Action: touch a creature and heal it from a pool of 5 HP per Paladin level (refills on a Long Rest). 5 points can instead end Poisoned.",
        "paladins_smite" => "Divine Smite is always prepared, and you can cast it once per Long Rest without a spell slot.",
        "oath_of_devotion" => "Your Paladin subclass. You always have its oath spells prepared.",
        "divine_sense" => "Bonus Action (Channel Divinity): for 10 minutes, know where Celestials, Fiends and Undead within 60 ft are.",
        "sacred_weapon" => "When you take the Attack action (Channel Divinity): for 10 minutes, add your CHA modifier to attack rolls with one Melee weapon, and choose Radiant or its normal damage on each hit.",
        "faithful_steed" => "Find Steed is always prepared, and you can cast it once per Long Rest without a spell slot.",
        "martial_arts" => "Without armor or a Shield: make an Unarmed Strike as a Bonus Action, use DEX for Unarmed Strikes and Monk weapons, and roll your Martial Arts die for their damage (d6, or d8 from level 5).",
        "unarmored_defense_monk" => "Without armor or a Shield, your base AC is 10 + DEX + WIS.",
        "monks_focus" => "You have 1 Focus Point per Monk level for your Monk features. All of them return on a Short or Long Rest.",
        "flurry_of_blows" => "Bonus Action (1 Focus Point): make two Unarmed Strikes.",
        "patient_defense" => "Bonus Action: Disengage. For 1 Focus Point, Disengage and Dodge.",
        "step_of_the_wind" => "Bonus Action: Dash. For 1 Focus Point, Disengage and Dash, and your jumps are twice as long this turn.",
        "unarmored_movement" => "+10 ft Speed without armor or a Shield.",
        "uncanny_metabolism" => "Once per Long Rest when you roll Initiative: regain all Focus Points and heal your Monk level plus a roll of your Martial Arts die.",
        "deflect_attacks" => "Reaction when an attack that deals Bludgeoning, Piercing or Slashing damage hits you: reduce its damage by 1d10 + DEX + Monk level. At 0 damage, spend 1 Focus Point to send it at another creature (DEX save).",
        "monastic_tradition" => "Your Monk subclass is Warrior of the Open Hand.",
        "warrior_of_the_open_hand" => "Monks of this subclass control their enemies with Unarmed Strikes.",
        "open_hand_technique" => "When Flurry of Blows hits, choose one: no Opportunity Attacks until the target's next turn, a push of up to 15 ft (STR save), or Prone (DEX save).",
        "slow_fall" => "Reaction when you fall: take 5 x your Monk level less damage from the fall.",
        "stunning_strike" => "Once per turn when you hit with a Monk weapon or Unarmed Strike (1 Focus Point): CON save or Stunned until the start of your next turn. On a success, its Speed is halved and the next attack against it has Advantage.",
        "pact_magic" => "Your few spell slots are all of the same level and return on a Short or Long Rest.",
        "eldritch_invocations" => "Pieces of forbidden knowledge that give you lasting magical abilities, listed below.",
        "magical_cunning" => "Once per Long Rest, a 1-minute rite restores up to half your Pact Magic slots (round up). Too slow for a fight.",
        "otherworldly_patron" => "Your Warlock subclass is Fiend Patron.",
        "dark_ones_blessing" => "When you drop an enemy to 0 HP, or someone else does within 10 ft of you, gain Temporary HP equal to your CHA modifier + Warlock level.",
        "fiend_spells" => "You always have the spells of your Fiend Patron prepared.",
        "eldritch_mind" => "Advantage on CON saves to keep Concentration.",
        "agonizing_blast" => "Add your CHA modifier to the damage of Eldritch Blast.",
        "repelling_blast" => "When Eldritch Blast hits a Large or smaller creature, you can push it up to 10 ft straight away.",
        "fiendish_vigor" => "Cast False Life on yourself without a spell slot, always with the highest roll.",
        "devils_sight" => "See normally in Dim Light and Darkness within 120 ft, even if the Darkness is magical.",
        "armor_of_shadows" => "Cast Mage Armor on yourself without a spell slot.",
        "one_with_shadows" => "In Dim Light or Darkness, cast Invisibility on yourself without a spell slot.",
        "favored_enemy" => "Hunter's Mark is always prepared. You can cast it 2 times per Long Rest without a spell slot (3 times from level 5).",
        "deft_explorer" => "Expertise in one of your skills, and two more languages.",
        "fighting_style" => "You have a Fighting Style feat or the Druidic Warrior option.",
        "archery" => "+2 to attack rolls with Ranged weapons.",
        "two_weapon_fighting" => "Add your ability modifier to the damage of the extra attack with a Light weapon.",
        "blessed_warrior" => "You know two Cleric cantrips and cast them with CHA.",
        "druidic_warrior" => "You know two Druid cantrips and cast them with WIS.",
        "ranger_archetype" => "Your Ranger subclass is Hunter.",
        "hunters_lore" => "You know the Immunities, Resistances and Vulnerabilities of the creature under your Hunter's Mark.",
        "hunters_prey" => "You have one of two hunting techniques: Colossus Slayer or Horde Breaker.",
        "colossus_slayer" => "Once per turn, a weapon hit deals an extra 1d8 damage if the target is missing HP.",
        "horde_breaker" => "Once on each of your turns when you attack with a weapon, attack a different creature within 5 ft of the first target with the same weapon.",
        _ => "",
    }
}

const PALADIN_CHANNEL_DIVINITY: &str = "2 uses for Divine Sense or Sacred Weapon. One returns on a Short Rest, all on a Long Rest.";

pub fn default_hero_name(content: &str) -> &'static str {
    match content {
        "mara" => "Mara",
        "ilyra" => "Ilyra",
        "guy" => "Guy",
        "elion" => "Elion",
        "curogana" => "Curogana",
        "chruna" => "Chruna",
        "vesper" => "Vesper",
        "iak" | "druid" | "druid_l1" | "druid_l2" | "druid_l3" | "druid_l4" | "druid_l5" => "Iak",
        _ => "Hero",
    }
}

pub fn hero_class_meta(content: &str) -> Option<(i32, &'static str, Option<&'static str>)> {
    match content {
        "mara" => Some((2, "fighter", None)),
        "ilyra" => Some((2, "wizard", None)),
        "guy" => Some((3, "fighter", Some("champion"))),
        "elion" => Some((3, "cleric", Some("life"))),
        "curogana" => Some((3, "sorcerer", Some("draconic"))),
        "chruna" => Some((3, "barbarian", Some("path_of_the_berserker"))),
        "vesper" => Some((3, "bard", Some("college_of_lore"))),
        "iak" | "druid" | "druid_l5" => Some((5, "druid", Some("circle_of_the_land"))),
        "druid_l4" => Some((4, "druid", Some("circle_of_the_land"))),
        "druid_l3" => Some((3, "druid", Some("circle_of_the_land"))),
        "druid_l2" => Some((2, "druid", None)),
        "druid_l1" => Some((1, "druid", None)),
        "rogue" => Some((5, "rogue", Some("thief"))),
        "sera" => Some((5, "paladin", Some("oath_of_devotion"))),
        "kahiko" => Some((5, "monk", Some("warrior_of_the_open_hand"))),
        "cassian" => Some((5, "warlock", Some("fiend_patron"))),
        "rowan" => Some((5, "ranger", Some("hunter"))),
        _ => None,
    }
}

pub fn creature_description(content: &str) -> &'static str {
    match content {
        "mara" => "A human soldier with longsword and shield.",
        "ilyra" => "A human sage who studies the arcane.",
        "guy" => "A human champion with a greatsword.",
        "elion" => "A human priest of life in heavy plate.",
        "curogana" => "A high elf sorcerer with draconic scales.",
        "chruna" => "A human berserker in scale mail with a halberd, and a spare on her back.",
        "vesper" => "A tiefling College of Lore bard armed with daggers and a darkwood lute.",
        "animated_armor" => "An empty suit of plate armor that strikes with its gauntlets.",
        "kobold_warrior" => "A small dragon that fights alongside its allies with daggers.",
        "ghast" => "A ghoul-like undead wreathed in a sickening stench.",
        "ghoul" => "A gaunt, ravenous undead with a paralyzing claw.",
        "goblin_boss" => "A goblin chief who fights with scimitar and shortbow and hides behind its underlings.",
        "goblin_minion" => "A small, sly goblin armed with a handful of daggers.",
        "goblin_warrior" => "A small goblin fighter with scimitar, shield and shortbow.",
        "mummy" => "A desiccated undead in grave wrappings whose touch curses and whose glare terrifies.",
        "shadow" => "A living darkness that drains the strength of the living.",
        "skeleton" => "Animated bones that fight with a shortsword and a shortbow.",
        "specter" => "The angry spirit of a creature denied its rest.",
        "wight" => "An armored undead warrior that drains life with blade, bow and touch.",
        "zombie" => "A rotting corpse animated by necromancy that lurches toward the living.",
        "ogre" => "A towering, hulking giant wielding an iron-banded greatclub and heavy javelins.",
        "owlbear" => "A ferocious, feathered woodland predator with an owl's beak and a bear's claws.",
        "iak" | "druid" => "A human Circle of the Land druid carrying a gnarled oak quarterstaff and wooden shield.",
        "wolf" => "A swift pack hunter whose bite can knock prey prone.",
        "panther" => "A stealthy big cat that pounces from the shadows.",
        "boar" => "A bristling tusked beast that charges with reckless fury.",
        "giant_badger" => "A burrowing woodland beast resistant to poison.",
        "black_bear" => "A sturdy forest bear that strikes with rending claws.",
        "ape" => "A powerful primate that batters foes with heavy fists or hurled rocks.",
        "sera" => "A human paladin of devotion with longsword and shield.",
        "kahiko" => "A human monk of the Open Hand who fights unarmed and unarmored.",
        "cassian" => "A human warlock who bargained with a fiend.",
        "rowan" => "A wood elf hunter with longbow, scimitar and shortsword.",
        "naniya" | "rogue" => "A nimble thief armed with twin daggers, shortsword, and shortbow.",
        "orrin" | "orrin_valecourt" => "A human evocation wizard who fights with arcane bolts and spells.",
        "flesh_golem" => "A towering stitched construct immune to lightning and driven berserk when bloodied.",
        "homunculus" => "A tiny winged construct whose venomous bite can sap consciousness.",
        "animated_flying_sword" => "A hovering enchanted blade that darts through the air to slash foes.",
        "orc_warrior" | "orc_fighter" => "An orc champion fighter wielding a heavy greatsword.",
        "orc_berserker" | "orc_barbarian" => "A raging orc berserker swinging a brutal greataxe.",
        "orc_chief" => "A fierce orc war-chief fighting with a greataxe and relentless grit.",
        "fighter" => "A disciplined human fighter trained in martial weapons and armor.",
        "barbarian" => "A fierce human berserker fueled by primal rage.",
        "cleric" => "A devoted Life Domain cleric channeling radiant healing.",
        "wizard" => "A scholarly evocation wizard wielding arcane spells.",
        "sorcerer" => "A draconic sorcerer channeling innate elemental magic.",
        "bard" => "A College of Lore bard inspiring allies and cutting foes with wit.",
        "blink_dog" => "A sleek fey hound that blinks through space to flank its quarry.",
        "bugbear_warrior" => "A hulking, stealthy goblinoid with long arms built for grabbing prey.",
        "dryad" => "A woodland fey spirit bound to living trees, wielding thorns and enchanting magic.",
        "giant_wasp" => "A swift winged insect that darts in and out with a venomous stinger.",
        "green_hag" => "A spiteful fey crone cloaked in illusion, poison, and jagged claws.",
        "harpy" => "A winged monstrosity whose haunting song lures travellers into its claws.",
        "satyr" => "A swift fey reveler that kicks foes back and mocks them with psychic barbs.",
        "sea_hag" => "A hideous aquatic crone whose very sight terrifies and whose glare can fell the frightened.",
        "sprite" => "A tiny winged fey scout armed with a needle sword and an enchanting bow.",
        "steam_mephit" => "A boiling elemental imp of scalding steam that bursts into fire when slain.",
        "violet_fungus" => "A slow-creeping subterranean fungus that lashes out with rotting tentacles.",
        "will_o_wisp" => "A flickering undead lantern-spirit that shocks the living and drinks their dying breath.",
        _ => "",
    }
}

pub fn creature_type_label(content: &str) -> &'static str {
    match content {
        "skeleton" | "zombie" | "ghoul" | "ghast" | "specter" | "shadow" | "wight" | "mummy" | "will_o_wisp" => "Undead",
        "goblin_minion" | "goblin_warrior" | "goblin_boss" | "bugbear_warrior" => "Fey (goblinoid)",
        "blink_dog" | "dryad" | "green_hag" | "satyr" | "sea_hag" | "sprite" => "Fey",
        "animated_armor" => "Construct",
        "kobold_warrior" => "Dragon",
        "ogre" => "Giant",
        "owlbear" | "harpy" => "Monstrosity",
        "wolf" | "panther" | "boar" | "giant_badger" | "black_bear" | "ape" | "giant_wasp" => "Beast",
        "flesh_golem" | "homunculus" | "animated_flying_sword" => "Construct",
        "steam_mephit" => "Elemental",
        "violet_fungus" => "Plant",
        "orc_warrior" | "orc_fighter" | "orc_berserker" | "orc_barbarian" | "orc_chief" | "orrin" | "orrin_valecourt" => "Humanoid",
        _ => "Monster",
    }
}

pub fn model_recipe(content: &str) -> Value {
    match content {
        "guy" => json!({"base": "fighter", "tint": "#e8e2d0", "scale": 1.04}),
        "elion" => json!({"base": "fighter", "tint": "#f4f0d8", "scale": 1.0, "accent": "#e8c96a"}),
        "curogana" => json!({"base": "mage", "tint": "#d8a0a0", "scale": 1.0, "accent": "#e0603a"}),
        "chruna" => json!({"base": "fighter", "tint": "#ffffff", "scale": 1.0}),
        "vesper" => json!({"base": "vesper", "tint": "#ffffff", "scale": 1.0}),
        "iak" | "druid" => json!({"base": "mage", "tint": "#6f9a64", "scale": 1.0}),
        "wolf" => json!({"base": "goblin", "tint": "#7c828a", "scale": 0.9}),
        "panther" => json!({"base": "goblin", "tint": "#2c2e35", "scale": 0.88}),
        "boar" => json!({"base": "goblin", "tint": "#6c4e3d", "scale": 0.86}),
        "giant_badger" => json!({"base": "goblin", "tint": "#585652", "scale": 0.85}),
        "black_bear" => json!({"base": "fighter", "tint": "#322b26", "scale": 1.08}),
        "ape" => json!({"base": "fighter", "tint": "#4f4339", "scale": 1.12}),
        "skeleton" => json!({"base": "skeleton", "tint": "#ffffff", "scale": 1.0}),
        "zombie" => json!({"base": "goblin", "tint": "#8fa07a", "scale": 1.2}),
        "ghoul" => json!({"base": "goblin", "tint": "#a7a28a", "scale": 1.12}),
        "ghast" => json!({"base": "goblin", "tint": "#8a7f9a", "scale": 1.25}),
        "specter" => json!({"base": "mage", "tint": "#a8c8ff", "scale": 1.0, "ghost": 0.55}),
        "shadow" => json!({"base": "skeleton", "tint": "#33283f", "scale": 1.0, "ghost": 0.5}),
        "wight" => json!({"base": "fighter", "tint": "#5c6a66", "scale": 1.12, "accent": "#6ff0b0"}),
        "mummy" => json!({"base": "fighter", "tint": "#a89270", "scale": 1.1}),
        "mara" => json!({"base": "fighter", "tint": "#ffffff", "scale": 1.0}),
        "ilyra" => json!({"base": "mage", "tint": "#ffffff", "scale": 1.0}),
        "goblin_minion" => json!({"base": "goblin", "tint": "#e6edcf", "scale": 0.9}),
        "goblin_warrior" => json!({"base": "goblin", "tint": "#ffffff", "scale": 1.0}),
        "goblin_boss" => json!({"base": "goblin", "tint": "#e0b8a8", "scale": 1.1}),
        "ogre" => json!({"base": "goblin", "tint": "#8d8a78", "scale": 1.9}),
        "owlbear" => json!({"base": "goblin", "tint": "#7d6044", "scale": 1.85}),
        _ => json!({}),
    }
}

fn pairs(items: &[(&str, &str)]) -> Vec<Value> {
    items.iter().map(|(n, t)| json!({"name": n, "text": t})).collect()
}

pub fn unit_sheet(content: &str, pc: bool, hp: i32, ac: i32) -> Option<Value> {
    unit_sheet_for_replay(content, pc, hp, ac, crate::present::CURRENT_WEB_REPLAY_VERSION)
}

pub(crate) fn unit_sheet_for_replay(content: &str, pc: bool, hp: i32, ac: i32, replay_version: u8) -> Option<Value> {
    let legacy_replay = replay_version == 1;
    if pc && (replay_version >= 40 || content.contains("_l")) {
        let pool = crate::content::ContentPool::global();
        let doc = &pool.docs[pool.tid(content)? as usize];
        let mut features: Vec<_> = doc.attacks.iter().filter(|a| !a.thrown).map(|a| {
            let mut text = format!("{:+} to hit, {} {}.", a.to_hit.unwrap_or_default(), a.damage, a.damage_type.as_deref().unwrap_or(""));
            if replay_version >= 40 && !a.masteries.is_empty() {
                for m in &a.masteries {
                    let desc = match m.as_str() {
                        "sap" => " Mastery: Sap (target has Disadvantage on its next attack roll before your next turn).",
                        "graze" => " Mastery: Graze (on a miss, deal your ability modifier in damage).",
                        "cleave" => " Mastery: Cleave (once per turn on a hit, make a second attack against a different creature within 5 ft of the target and within reach, without adding your ability modifier to damage).",
                        "vex" => " Mastery: Vex (on a hit, gain Advantage on your next attack roll against that creature before the end of your next turn).",
                        "slow" => " Mastery: Slow (on a hit that deals damage, reduce the target's Speed by 10 ft until the start of your next turn).",
                        "nick" => " Mastery: Nick (extra Light-weapon attack is part of the Attack action).",
                        "push" => " Mastery: Push (push a Large or smaller target up to 10 ft straight away).",
                        "topple" => " Mastery: Topple (CON save or the target falls Prone).",
                        _ => "",
                    };
                    text.push_str(desc);
                }
            }
            json!({"name": title_words(&a.name), "text": text})
        }).collect();
        let free_cast_for_pool = |pool_key: &str| -> Option<String> {
            doc.spellcasting.as_ref().and_then(|sc| {
                sc.free_casts.iter().find(|fc| fc.pool == pool_key).map(|fc| spell_display_name(&fc.spell))
            })
        };
        let has = |id: &str| doc.features.iter().any(|f| f.id == id);
        let (paladin, ranger) = (has("divine_sense"), has("favored_enemy"));
        features.extend(doc.features.iter().map(|f| {
            let detail: String = if replay_version >= 40 && f.id == "magic_initiate_cleric" {
                match free_cast_for_pool("magic_initiate_cleric") {
                    Some(sp) => format!("You know two Cleric cantrips and have {sp} prepared with one free cast per Long Rest."),
                    None => "You know two Cleric cantrips and have one level 1 Cleric spell prepared with one free cast per Long Rest.".to_string(),
                }
            } else if replay_version >= 40 && f.id == "magic_initiate_wizard" {
                match free_cast_for_pool("magic_initiate_wizard") {
                    Some(sp) => format!("You know two Wizard cantrips and have {sp} prepared with one free cast per Long Rest."),
                    None => "You know two Wizard cantrips and have one level 1 Wizard spell prepared with one free cast per Long Rest.".to_string(),
                }
            } else if replay_version >= 40 && f.id == "channel_divinity" && paladin {
                PALADIN_CHANNEL_DIVINITY.to_string()
            } else if replay_version >= 40 && f.id == "elven_lineage" && ranger {
                "Wood Elf lineage: 35 ft Speed, the Druidcraft cantrip, Longstrider from level 3 and Pass without Trace from level 5, each with one free cast per Long Rest.".to_string()
            } else {
                let s = match f.id.as_str() {
                    "remarkable_athlete" => "Advantage on initiative and Athletics. A critical hit permits half-speed movement without opportunity attacks.",
                    "potent_cantrip" => "Missed cantrip attacks and successful saves still deal half damage with no additional effects.",
                    "evocation_savant" => "Adds two evocations to the spellbook.",
                    _ if replay_version < 19 => "",
                    "savage_attacker" => "Once per turn on a weapon hit, roll the weapon’s damage dice twice and use either roll.",
                    "alert" => "Add your Proficiency Bonus to Initiative.",
                    "defense" => "Gain +1 AC while wearing armor.",
                    "resourceful" => "Gain Heroic Inspiration when you finish a Long Rest.",
                    "skillful" => "Gain proficiency in one skill of your choice.",
                    "versatile" => "Gain an Origin feat of your choice.",
                    "second_wind" => "As a Bonus Action, regain 1d10 HP plus your Fighter level.",
                    "weapon_mastery" => "Use the mastery properties of your chosen weapons.",
                    "action_surge" => "Once per Short or Long Rest, take one extra action on your turn, except the Magic action.",
                    "martial_archetype" => "Your Fighter subclass is Champion.",
                    "improved_critical" => "Your weapon attacks and Unarmed Strikes score a Critical Hit on a natural 19 or 20.",
                    _ if replay_version < 40 => "",
                    "bardic_inspiration" => "Bonus Action (3 uses, Long Rest): grant an ally within 60 ft a d6 die for 1 hour. Auto-triggers when the ally misses an attack or fails a saving throw by 1–6.",
                    "cutting_words" => "College of Lore Reaction (spends 1 Bardic Inspiration die): subtract 1d6 from an enemy within 60 ft. Prompts when a non-critical enemy hit against an ally can be turned into a miss (beats AC by 0–5), or when an enemy rolls damage against an ally (or an enemy check can be turned into a failure).",
                    "expertise" => "Double your Proficiency Bonus for Perception and Stealth.",
                    "jack_of_all_trades" => "Add half your Proficiency Bonus (+1) to ability checks you aren't proficient in (does not apply to Initiative).",
                    "college_of_lore" => "Your Bard subclass is College of Lore.",
                    "bonus_proficiencies" => "Gain proficiency in Arcana, Investigation, and Medicine.",
                    "abyssal_legacy" => "Tiefling Fiendish Legacy (Abyssal): Poison Resistance, Poison Spray cantrip, and at level 3 Ray of Sickness always prepared with one free cast per Long Rest.",
                    "otherworldly_presence" => "You know the Thaumaturgy cantrip.",
                    "darkvision" => "See in Dim Light within 60 ft as Bright Light, and in Darkness as Dim Light.",
                    "magic_initiate_cleric" => "You know Guidance and Spare the Dying, and have Bless prepared with one free cast per Long Rest.",
                    _ if replay_version < 40 => "",
                    "ability_score_improvement" => "Increase one ability score by 2, or two ability scores by 1 each (maximum 20).",
                    "extra_attack" => "Attack twice instead of once whenever you take the Attack action on your turn.",
                    "tactical_shift" => "Whenever you activate Second Wind with a Bonus Action, move up to half your Speed without provoking Opportunity Attacks.",
                    _ if replay_version < 40 => "",
                    "fast_movement" => "+10 ft Speed while not wearing Heavy armor.",
                    _ if replay_version < 40 => "",
                    "rage" => "Bonus Action: enter Rage for resistance to bludgeoning, piercing, and slashing damage, bonus damage on Strength attacks, and Advantage on Strength checks and saves. Cannot cast or concentrate on spells while raging.",
                    "reckless_attack" => "Before your first attack roll on a turn, gain Advantage on Strength attack rolls until your next turn, but attack rolls against you also have Advantage.",
                    "danger_sense" => "Advantage on Dexterity saving throws unless Incapacitated.",
                    "frenzy" => "Path of the Berserker: while raging and using Reckless Attack, your first Strength hit each turn deals extra d6 damage equal to your Rage Damage bonus.",
                    "primal_path" => "Your Barbarian subclass is Path of the Berserker.",
                    "primal_knowledge" => "Gain an extra Barbarian skill proficiency.",
                    "unarmored_defense_barbarian" => "While not wearing armor, your base AC equals 10 + DEX + CON (shield permitted).",
                    "great_weapon_fighting" => "With a Two-Handed or Versatile weapon held in two hands, treat any 1 or 2 on a damage die as a 3.",
                    "divine_order" => "Protector: proficiency with Martial weapons and training with Heavy armor.",
                    "divine_domain" => "Your Cleric subclass is Life Domain.",
                    "disciple_of_life" => "Healing spells cast with a spell slot restore an extra 2 + slot level HP.",
                    "channel_divinity" => "Channel divine energy for Divine Spark, Turn Undead, or Preserve Life.",
                    "channel_divinity_turn_undead" => "Action (Channel Divinity): Undead within 30 ft make a WIS save or are Frightened and Incapacitated for 1 minute, fleeing on their turns.",
                    "divine_spark" => "Action (Channel Divinity): restore 1d8 + WIS modifier HP to a creature within 30 ft, or force a CON save for 1d8 + WIS modifier necrotic or radiant damage (half on success).",
                    "preserve_life" => "Action (Channel Divinity): restore up to 5 × Cleric level HP divided among bloodied creatures within 30 ft (up to half their HP maximum).",
                    "sear_undead" => "Undead that fail their save against your Turn Undead take radiant damage equal to your WIS modifier (min 1) d8 without ending the turn.",
                    "innate_sorcery" => "Bonus Action (2 uses, Long Rest): for 1 minute, +1 to Sorcerer spell save DC and Advantage on Sorcerer spell attack rolls.",
                    "font_of_magic" => "Use Sorcery Points for Metamagic or to convert between spell slots and Sorcery Points.",
                    "metamagic" => "Spend Sorcery Points to alter your spells (Empowered Spell, Heightened Spell).",
                    "sorcerer_subclass" => "Your Sorcerer subclass is Draconic Sorcery.",
                    "draconic_resilience" => "Gain +1 HP maximum per Sorcerer level and unarmored AC 10 + DEX + CHA.",
                    "draconic_spells" => "Always have your Draconic Sorcery spells prepared.",
                    "sorcerous_restoration" => "Regain Sorcery Points equal to half your Sorcerer level on a Short Rest.",
                    "elven_lineage" => "High Elf lineage: bonus Wizard cantrip and innate spellcasting.",
                    "fey_ancestry" => "Advantage on saving throws to avoid or end the Charmed condition.",
                    "keen_senses" => "Proficiency in Insight, Perception, or Survival.",
                    "trance" => "Finish a Long Rest in 4 hours of meditation instead of 8 hours of sleep.",
                    "fiendish_legacy" => "Tiefling Abyssal legacy: Poison Resistance and the Poison Spray cantrip.",
                    "bard_subclass" => "Your Bard subclass is College of Lore.",
                    "bardic_inspiration_improvement" => "Your Bardic Inspiration die increases to a d8.",
                    "font_of_inspiration" => "Regain Bardic Inspiration on a Short Rest, or expend a spell slot (no action) to regain one use.",
                    "wizard_subclass" => "Your Wizard subclass is Evoker.",
                    "arcane_recovery" => "Once per day after a Short Rest, recover spell slots with combined level up to half your Wizard level (rounded up).",
                    "ritual_adept" => "Cast prepared Wizard spells with the Ritual tag as rituals.",
                    "scholar" => "Gain Expertise in one academic skill you are proficient in.",
                    "memorize_spell" => "Swap one prepared Wizard spell after finishing a Short Rest.",
                    "spellcasting" => "Prepare and cast spells using your class spell slots and spellcasting ability.",
                    _ if replay_version < 40 => "",
                    "sneak_attack" => "Once per turn on a Finesse or Ranged hit with Advantage (or an ally within 5 ft, no Disadvantage), deal extra Sneak Attack d6 damage.",
                    "thieves_cant" => "Secret mix of dialect, jargon, and code understood by rogues.",
                    "cunning_action" => "Bonus Action: Dash, Disengage, or Hide.",
                    "steady_aim" => "Bonus Action (if you haven't moved this turn): gain Advantage on your next attack roll this turn; your Speed becomes 0 until the turn ends.",
                    "cunning_strike" => "When dealing Sneak Attack damage, forgo 1d6 to add Trip (DEX save or Prone), Withdraw (move half Speed without Opportunity Attacks), or Poison (Poisoner's Kit, CON save or Poisoned).",
                    "uncanny_dodge" => "Reaction when hit by an attacker you can see: halve the attack's damage against you.",
                    "fast_hands" => "Thief: use a Healer's Kit to stabilize a 0-HP ally as a Bonus Action.",
                    "second_story_work" => "Thief: gain a Climb Speed equal to your Speed (jump distance uses DEX).",
                    "druidic" => "You know Druidic and always have Speak with Animals prepared.",
                    "primal_order" => "Druid Primal Order: Magician (+1 cantrip, +WIS to Arcana/Nature) or Warden (Medium armor, Martial weapons).",
                    "wild_shape" => "Bonus Action: transform into a known Beast form, gaining Temporary HP equal to your Druid level.",
                    "wild_companion" => "Expend a Wild Shape use to cast Find Familiar without material components.",
                    "druid_subclass" => "Druid Subclass (Level 3): Circle of the Land — always-prepared terrain spells and Land's Aid.",
                    "circle_of_the_land" => "Druid subclass: Circle of the Land (always-prepared land spells and Land's Aid).",
                    "circle_of_the_land_spells" => "Always have your chosen land terrain's Circle spells prepared.",
                    "lands_aid" => "Action (1 Wild Shape use): 10-ft sphere within 60 ft deals 2d6 necrotic (CON save for half) to enemies and heals one chosen creature for 2d6 HP.",
                    "wild_resurgence" => "Once per turn, expend a spell slot to regain a Wild Shape use, or expend a Wild Shape use to gain a level 1 spell slot.",
                    "adrenaline_rush" => "Orc Bonus Action (PB/Short or Long Rest): Dash and gain Temporary HP equal to your Proficiency Bonus.",
                    "relentless_endurance" => "Orc (1/Long Rest): when reduced to 0 HP but not killed outright, drop to 1 HP instead.",
                    "skilled" => "Gain proficiency in three chosen skills.",
                    "tough" => "Your Hit Point maximum increases by 2 for every character level.",
                    "lucky" => "Luck Points equal to your Proficiency Bonus to gain Advantage on a D20 Test or impose Disadvantage on an attack roll against you.",
                    id => rule37_feature_text(id),
                };
                s.to_string()
            };
            json!({"name": feature_name(&f.id, replay_version), "text": detail})
        }));
        let spells: Vec<_> = doc.spellcasting.iter().flat_map(|s| s.spells.iter().chain(s.reaction_spells.iter()))
            .map(|name| json!({
                "name": spell_display_name(name),
                "text": if replay_version >= 40 { spell_summary_for_replay(name, replay_version) } else { "" },
            })).collect();
        let stats = if replay_version >= 40 {
            let ab = |k: &str| doc.abilities.get(k).copied().unwrap_or(10);
            let mut s = format!(
                "HP {hp} · AC {ac} · STR {} DEX {} CON {} INT {} WIS {} CHA {} · Speed {} ft",
                ab("str"), ab("dex"), ab("con"), ab("int"), ab("wis"), ab("cha"),
                doc.speed,
            );
            if let Some(sc) = &doc.spellcasting {
                s.push_str(&format!(" · Spell save DC {}, attack {:+}", sc.dc, sc.attack));
            }
            s
        } else {
            format!("HP {hp} · AC {ac} · Speed {} ft", doc.speed)
        };
        return Some(json!({"stats": stats, "features": features, "spells": spells}));
    }
    if pc {
        let remarkable_athlete = if legacy_replay {
            "Champion: Advantage on initiative."
        } else {
            "Advantage on initiative and Athletics. Immediately after a critical hit, move up to half your speed without provoking opportunity attacks."
        };
        let savage_attacker = if replay_version >= 40 {
            "Once per turn on a weapon hit, roll the weapon's damage dice twice and use either roll."
        } else {
            "Once per turn, roll a weapon hit's damage dice twice and keep the higher total."
        };
        let (stats, features, spells): (&str, &[(&str, &str)], &[(&str, &str)]) = match content {
            "mara" => (
                "Human · STR 17 DEX 14 CON 14 · Speed 30 ft",
                &[
                    ("Longsword", "+5, 1d8+3 slashing. Mastery: Sap gives the target Disadvantage on its next attack roll."),
                    ("Defense", "+1 AC while wearing armor (AC 19 with chain mail and shield)."),
                    ("Savage Attacker", savage_attacker),
                    ("Second Wind", "Bonus action: regain 1d10+2 HP. Two uses."),
                    ("Action Surge", "Take one extra action this turn. One use."),
                    ("Alert", "Add your proficiency bonus to initiative."),
                ],
                &[],
            ),
            "ilyra" => (
                "Human · INT 17 DEX 14 CON 14 · Spell save DC 13, attack +5 · Speed 30 ft",
                &[
                    ("Dagger", "+4, 1d4+2 piercing; thrown 20/60 ft. She carries two."),
                    ("Quarterstaff", "+1, 1d6-1 bludgeoning."),
                    ("Alert", "Add your proficiency bonus to initiative."),
                ],
                &[
                    ("Fire Bolt", "Cantrip. Ranged attack, 1d10 fire."),
                    ("Ray of Frost", "Cantrip. Ranged attack, 1d8 cold; the target loses 10 ft of speed."),
                    ("Acid Splash", "Cantrip. 5-ft sphere within 60 ft; DEX save or 1d6 acid."),
                    ("Mage Armor", "Level 1. AC becomes 13 + DEX while unarmoured."),
                    ("Magic Missile", "Level 1. Three darts of 1d4+1 force that never miss; split them as you like. One free cast."),
                    ("Chromatic Orb", "Level 1. Ranged attack, 3d8 damage of a type you pick."),
                    ("Burning Hands", "Level 1. 15-ft cone, DEX save, 3d6 fire (half on a success)."),
                    ("Thunderwave", "Level 1. 15-ft cube from you, CON save, 2d8 thunder and a 10-ft push."),
                    ("Shield", "Level 1 reaction (automatic): +5 AC against the triggering hit."),
                ],
            ),
            "guy" => (
                "Human · STR 17 DEX 14 CON 12 · Speed 30 ft",
                &[
                    ("Greatsword", "+5, 2d6+3 slashing. Heavy and two-handed. Mastery: Graze deals 3 damage on a miss."),
                    ("Great Weapon Fighting", "Damage dice that roll a 1 or 2 count as 3."),
                    ("Savage Attacker", savage_attacker),
                    ("Second Wind", "Bonus action: regain 1d10+3 HP. Two uses."),
                    ("Action Surge", "Take one extra action this turn. One use."),
                    ("Improved Critical", "Champion: critical hits on a natural 19 or 20."),
                    ("Remarkable Athlete", remarkable_athlete),
                    ("Alert", "Add your proficiency bonus to initiative."),
                ],
                &[],
            ),
            "elion" => (
                "Human · WIS 17 CON 16 · Spell save DC 13, attack +5 · Speed 30 ft",
                &[
                    ("Warhammer", "+4, 1d8+2 bludgeoning."),
                    ("Divine Spark", "Channel Divinity: a creature within 30 ft regains 1d8+3 HP, or makes a CON save against 1d8+3 radiant or necrotic damage (half on a success)."),
                    ("Turn Undead", "Channel Divinity: each undead within 30 ft makes a WIS save or is Frightened and Incapacitated, and flees. Damage ends it."),
                    ("Preserve Life", "Channel Divinity: divide 15 HP among Bloodied allies within 30 ft, up to half their maximum."),
                    ("Disciple of Life", "Healing spells cast with a slot heal an extra 2 + the slot level."),
                    ("Channel Divinity", "Two uses."),
                ],
                &[
                    ("Sacred Flame", "Cantrip. DEX save or 1d8 radiant. Ignores cover."),
                    ("Guiding Bolt", "Level 1. Ranged attack, 4d6 radiant; the next attack against the target has Advantage."),
                    ("Bless", "Level 1. Up to three creatures add 1d4 to attacks and saves. Concentration."),
                    ("Cure Wounds", "Level 1. Touch: heal 2d8 + WIS."),
                    ("Healing Word", "Level 1, bonus action. Heal 2d4 + WIS at range. One free cast."),
                    ("Shield of Faith", "Level 1, bonus action. +2 AC. Concentration."),
                    ("Command", "Level 1. WIS save or the target falls Prone (Grovel)."),
                    ("Protection from Evil and Good", if replay_version >= 40 {
                        "Level 1, concentration (uses Holy Water). Aberrations, Celestials, Elementals, Fey, Fiends, and Undead have Disadvantage on attacks against the target, which can't be Charmed, Frightened, or Possessed by them."
                    } else {
                        "Level 1. Undead attack the target with Disadvantage. Uses the Holy Water flask."
                    }),
                    ("Sanctuary", "Level 1, bonus action. Attackers must save before targeting the warded creature."),
                    ("Aid", "Level 2. Up to three allies raise their maximum and current HP by 5."),
                    ("Lesser Restoration", if replay_version >= 40 {
                        "Level 2, bonus action. Touch: end Blinded, Deafened, Paralyzed, or Poisoned."
                    } else {
                        "Level 2, bonus action. End a condition."
                    }),
                    ("Spiritual Weapon", if replay_version >= 19 {
                        "Level 2, bonus action, concentration. A force weapon strikes for 1d8 + WIS force damage. Strike again each turn as a bonus action."
                    } else {
                        "Level 2, bonus action. A force weapon strikes (1d8 + WIS force); strike again each turn as a bonus action."
                    }),
                    ("Spare the Dying", "Cantrip. Stabilise a dying creature."),
                ],
            ),
            "curogana" => (
                "High elf · CHA 18 CON 20 · Spell save DC 14, attack +6 · Speed 30 ft",
                &[
                    ("Innate Sorcery", "Bonus action, two uses: spell save DC +1 and Advantage on sorcerer spell attacks for a minute."),
                    ("Font of Magic", "Three sorcery points, spent on Metamagic."),
                    ("Empowered Spell", "Metamagic (1 point): reroll some low damage dice."),
                    ("Heightened Spell", "Metamagic (2 points): one target has Disadvantage on its save."),
                    ("Draconic Resilience", "+3 HP, and AC 10 + DEX + CHA while unarmoured."),
                ],
                if replay_version >= 40 {
                    &[
                        ("Sorcerous Burst", "Cantrip. Ranged attack, 1d8 damage; an 8 explodes into another d8."),
                        ("Fire Bolt", "Cantrip. Ranged attack, 1d10 fire."),
                        ("Ray of Frost", "Cantrip. Ranged attack, 1d8 cold, slows the target."),
                        ("Acid Splash", "Cantrip. 5-ft sphere within 60 ft; DEX save or 1d6 acid."),
                        ("Chromatic Orb", "Level 1. Ranged attack, 3d8 damage of a type you pick."),
                        ("Magic Missile", "Level 1. Three darts of 1d4+1 force that never miss; split them as you like. One free cast."),
                        ("Thunderwave", "Level 1. 15-ft cube from you, CON save, 2d8 thunder and a 10-ft push."),
                        ("See Invisibility", "Level 2 (1 hour, no concentration). You see Invisible creatures and objects as if they were visible."),
                        ("Shatter", "Level 2. 10-ft sphere within 60 ft, CON save, 3d8 thunder (half on a success)."),
                        ("Scorching Ray", "Level 2. Three fire rays, 2d6 each; split them as you like."),
                        ("Dragon's Breath", "Level 2, bonus action, concentration. A willing creature may exhale a 15-ft cone of damage as an action."),
                        ("Blur", "Level 2, concentration. Attackers have Disadvantage against you unless they perceive you with Blindsight or Truesight."),
                        ("Command", "Level 1. WIS save or the target falls Prone."),
                        ("Shield", "Level 1 reaction (automatic): +5 AC against the triggering hit."),
                    ]
                } else {
                    &[
                        ("Sorcerous Burst", "Cantrip. Ranged attack, 1d8 damage; an 8 explodes into another d8."),
                        ("Fire Bolt", "Cantrip. Ranged attack, 1d10 fire."),
                        ("Ray of Frost", "Cantrip. Ranged attack, 1d8 cold, slows the target."),
                        ("Acid Splash", "Cantrip. 5-ft sphere within 60 ft; DEX save or 1d6 acid."),
                        ("Chromatic Orb", "Level 1. Ranged attack, 3d8 damage of a type you pick."),
                        ("Magic Missile", "Level 1. Three darts of 1d4+1 force that never miss; split them as you like. One free cast."),
                        ("Burning Hands", "Level 1. 15-ft cone, DEX save, 3d6 fire (half on a success)."),
                        ("Thunderwave", "Level 1. 15-ft cube from you, CON save, 2d8 thunder and a 10-ft push."),
                        ("Shatter", "Level 2. 10-ft sphere within 60 ft, CON save, 3d8 thunder (half on a success)."),
                        ("Scorching Ray", "Level 2. Three fire rays, 2d6 each; split them as you like."),
                        ("Dragon's Breath", "Level 2, bonus action, concentration. A willing creature may exhale a 15-ft cone of damage as an action."),
                        ("Blur", "Level 2, concentration. Attackers have Disadvantage against you unless they perceive you with Blindsight or Truesight."),
                        ("Command", "Level 1. WIS save or the target falls Prone."),
                        ("Shield", "Level 1 reaction (automatic): +5 AC against the triggering hit."),
                    ]
                },
            ),
            "vesper" => (
                "Tiefling (Abyssal) · CHA 17 DEX 14 WIS 14 CON 12 · Spell save DC 13, attack +5 · Poison Resistance · Darkvision 60 ft · Speed 30 ft",
                &[
                    ("Dagger", "+4, 1d4+2 piercing; thrown 20/60 ft. Carries two."),
                    ("Bardic Inspiration", "Bonus action, 3 uses (d6, Long Rest): grant an ally within 60 ft a d6 die for 1 hour. Auto-triggers when the ally misses an attack or fails a saving throw by 1–6."),
                    ("Cutting Words", "College of Lore reaction (spends 1 Bardic Inspiration die): subtract 1d6 from an enemy within 60 ft. Auto-triggers when a non-critical enemy hit beats AC by 0–5 (so 1–6 can turn it into a miss) or when enemy damage would drop a standing ally and subtracting up to 6 can keep them standing (applied once to an area spell's shared roll before saves halve it)."),
                    ("Jack of All Trades & Expertise", "+1 to non-proficient ability checks (excluding Initiative); double proficiency in Perception (Passive 16) and Stealth; Bonus Proficiencies in Arcana, Investigation, and Medicine."),
                    ("Abyssal Legacy & Darkvision", "Resistance to Poison damage, Darkvision 60 ft, Poison Spray cantrip, and Ray of Sickness always prepared (one free cast)."),
                    ("Magic Initiate (Cleric)", "Knows Guidance and Spare the Dying, and has Bless prepared with one free cast."),
                ],
                &[
                    ("Vicious Mockery", "Cantrip. 60 ft, creature you can see or hear (works on invisible foes who aren't hidden): WIS save or 1d6 psychic and Disadvantage on its next attack roll before the end of its next turn."),
                    ("Starry Wisp", "Cantrip. 60 ft ranged spell attack, 1d8 radiant; target sheds 10-ft Dim Light and can't benefit from Invisible until the end of your next turn."),
                    ("Poison Spray", "Cantrip (Abyssal Legacy). 30 ft ranged spell attack, 1d12 poison."),
                    ("Spare the Dying", "Cantrip (Magic Initiate). Stabilise a dying creature."),
                    ("Faerie Fire", "Level 1, concentration. 20-ft cube within 60 ft: DEX save or outlined in dim light, can't benefit from Invisible, and attacks against it have Advantage."),
                    ("Healing Word", "Level 1, bonus action. Heal 2d4 + CHA at range."),
                    ("Thunderwave", "Level 1. 15-ft cube from you, CON save, 2d8 thunder and a 10-ft push."),
                    ("Command", "Level 1. WIS save or the target falls Prone (Grovel)."),
                    ("Bless", "Level 1, concentration (Magic Initiate, one free cast). Up to three creatures add 1d4 to attacks and saves."),
                    ("Ray of Sickness", "Level 1 (Abyssal Legacy, one free cast). 60 ft ranged spell attack, 2d8 poison and Poisoned until the end of your next turn."),
                    ("Shatter", "Level 2. 10-ft sphere within 60 ft, CON save, 3d8 thunder (half on a success)."),
                    ("Aid", "Level 2. Up to three allies raise their maximum and current HP by 5."),
                ],
            ),
            "chruna" => (
                "Human · STR 17 DEX 14 CON 14 · Speed 30 ft",
                &[
                    ("Halberd", "+5, 1d10+3 slashing. Heavy, reach 10 ft, two-handed. Mastery: Cleave."),
                    ("Cleave", "After a melee hit on her turn: one free attack on a second creature within 5 ft of the first and within reach, without her ability modifier on the damage. Once per turn."),
                    ("Rage", "Bonus action, three uses: Resistance to bludgeoning, piercing and slashing damage, +2 damage with Strength attacks, Advantage on Strength checks and saves, no spells. It lasts until the end of her next turn; attacking an enemy, or a bonus action, keeps it going. It ends if she is Incapacitated."),
                    ("Reckless Attack", "Before her first attack roll on her turn: Advantage on Strength attack rolls until her next turn, but attack rolls against her have Advantage too."),
                    ("Frenzy", "Path of the Berserker: while raging and reckless, the first creature she hits with a Strength attack on her turn takes an extra 2d6."),
                    ("Danger Sense", "Advantage on Dexterity saves unless Incapacitated."),
                    ("Savage Attacker", savage_attacker),
                    ("Alert", "Add your proficiency bonus to initiative."),
                ],
                &[],
            ),
            _ => return None,
        };
        return Some(json!({
            "stats": stats,
            "features": pairs(features),
            "spells": pairs(spells),
        }));
    }

    let features: &[(&str, &str)] = match content {
        "animated_armor" => &[
            ("Slam", "Two attacks, +4 to hit, 1d6+2 bludgeoning each."),
            ("Blindsight", "Perceives creatures within 60 ft unless total cover blocks them."),
            ("Immunities", "Poison and psychic damage. Immune to Charmed, Deafened, Exhaustion, Frightened, Paralyzed, Petrified and Poisoned."),
        ],
        "kobold_warrior" => &[
            ("Dagger", "+4 to hit, 1d4+2 piercing, thrown 20/60 ft. Carries three."),
            ("Pack Tactics", "Advantage on attacks against a target within 5 ft of an ally that can act."),
            ("Sunlight Sensitivity", "Disadvantage on checks and attacks in sunlight."),
        ],
        "mummy" => &[
            ("Rotting Fist (x2)", "+5, 1d10+3 bludgeoning plus 3d6 necrotic. The target is cursed: it cannot regain HP. A creature this attack drops to 0 HP dies."),
            ("Dreadful Glare", "One creature within 60 ft makes a WIS save (DC 11) or is Frightened until the end of the mummy's next turn. On a success it is immune to this mummy's Glare."),
            ("Defenses", "Vulnerable to fire. Immune to necrotic and poison. Speed 20 ft."),
        ],
        "goblin_minion" => &[
            ("Dagger", "+4, 1d4+2 piercing; thrown 20/60 ft."),
            ("Nimble Escape", "Bonus action: Disengage or Hide."),
        ],
        "goblin_warrior" => &[
            ("Scimitar", "+4, 1d6+2 slashing, plus 1d4 with Advantage."),
            ("Shortbow", "+4, 1d6+2 piercing (80/320 ft), plus 1d4 with Advantage."),
            ("Nimble Escape", "Bonus action: Disengage or Hide."),
        ],
        "goblin_boss" => &[
            ("Multiattack", "Two attacks with its scimitar or shortbow: +4, 1d6+2, plus 1d4 with Advantage."),
            ("Redirect Attack", if replay_version >= 19 {
                "When a creature it can see makes an attack roll against it, the boss can use its reaction to swap places with a Small or Medium ally within 5 ft. The ally becomes the target."
            } else { "Reaction: when an attack would hit it, it swaps places with a goblin ally within 5 ft, which becomes the target." }),
            ("Nimble Escape", "Bonus action: Disengage or Hide."),
        ],
        "skeleton" => &[
            ("Shortsword / Shortbow", "+5, 1d6+3 piercing; bow 80/320 ft."),
            ("Vulnerable: bludgeoning", "Takes double damage from bludgeoning."),
        ],
        "zombie" => &[
            ("Slam", "+3, 1d8+1 bludgeoning."),
            ("Undead Fortitude", "At 0 HP, a CON save (DC 5 + damage) leaves it on 1 HP. Radiant damage and critical hits bypass it."),
        ],
        "ghoul" => &[
            ("Bite (x2)", "+4, 1d6+2 piercing plus 1d6 necrotic."),
            ("Claw", "+4, 1d4+2 slashing. A non-undead, non-elf target makes a CON save or is Paralyzed until the end of its next turn."),
        ],
        "ghast" => if replay_version >= 40 {
            &[
                ("Bite", "+5 to hit, 1d8+3 piercing plus 2d8 necrotic."),
                ("Claw", "+5 to hit, 2d6+3 slashing. A non-undead target makes a DC 10 CON save or is Paralyzed until the end of its next turn."),
                ("Stench", "A creature starting its turn within 5 ft makes a DC 10 CON save or is Poisoned until the start of its next turn (24-hour immunity on success)."),
                ("Defenses", "Resists necrotic damage. Immune to poison damage, Charmed, Exhaustion, and Poisoned."),
            ]
        } else {
            &[
                ("Bite", "+5, 1d8+3 piercing plus 2d8 necrotic."),
                ("Claw", "+5, 2d6+3 slashing. A non-undead target makes a CON save or is Paralyzed until the end of its next turn."),
                ("Stench", "A creature starting its turn within 5 ft makes a CON save or is Poisoned until its next turn."),
            ]
        },
        "specter" => &[
            ("Life Drain", "+4, 2d6 necrotic; the target's HP maximum drops by the damage taken."),
            ("Resistances", "Resists most physical and elemental damage. Immune to necrotic."),
        ],
        "shadow" => if replay_version >= 40 {
            &[
                ("Draining Swipe", "+4, 1d6+2 necrotic; the target loses 1d4 Strength."),
                ("Defenses", "Vulnerable to radiant (double damage). Resists acid, cold, fire, lightning, and thunder. Immune to necrotic and poison damage, and to Exhaustion, Frightened, Grappled, Paralyzed, Petrified, Poisoned, Prone, Restrained, and Unconscious."),
            ]
        } else {
            &[
                ("Draining Swipe", "+4, 1d6+2 necrotic; the target loses 1d4 Strength."),
                ("Vulnerable: radiant", if replay_version >= 19 {
                    "Takes double radiant damage. Resists acid, cold, fire, lightning and thunder. Immune to necrotic and poison damage."
                } else { "Takes double radiant damage. Resists acid, cold, fire, lightning and thunder." }),
            ]
        },
        "wight" => &[
            ("Necrotic Sword / Bow", "+4, 1d8+2 plus 1d8 necrotic. Two attacks per action."),
            ("Life Drain", "CON save or 1d8+2 necrotic and the HP maximum drops by that much."),
            ("Resists necrotic", "Takes half necrotic damage."),
        ],
        "ogre" => if replay_version >= 40 {
            &[
                ("Greatclub", "+6 to hit, reach 5 ft, 2d8+4 bludgeoning."),
                ("Javelin", "+6 to hit, reach 5 ft or thrown 30/120 ft, 2d6+4 piercing. Carries three javelins."),
                ("Large (2x2) & Abilities", "Occupies a 10-ft space. STR 19 (+4), DEX 8 (-1), CON 16 (+3), INT 5 (-3), WIS 7 (-2), CHA 7 (-2). Speed 40 ft. Darkvision 60 ft."),
            ]
        } else {
            &[
                ("Greatclub", "+6 to hit, 2d8+4 bludgeoning."),
                ("Javelin", "+6 to hit, 2d6+4 piercing; melee 5 ft or thrown 30/120 ft. Carries three."),
                ("Large (2x2)", "Occupies a 10-ft space. Speed 40 ft. Darkvision 60 ft."),
            ]
        },
        "owlbear" => if replay_version >= 40 {
            &[
                ("Multiattack", "Makes two Rend attacks per Action."),
                ("Rend", "+7 to hit, reach 5 ft, 2d8+5 slashing."),
                ("Large (2x2) & Abilities", "Occupies a 10-ft space. STR 20 (+5), DEX 12 (+1), CON 17 (+3), INT 3 (-4), WIS 12 (+1), CHA 7 (-2). Speed 40 ft, Climb 40 ft. Darkvision 60 ft."),
            ]
        } else {
            &[
                ("Multiattack", "Makes two Rend attacks."),
                ("Rend", "+7 to hit, 2d8+5 slashing."),
                ("Large (2x2)", "Occupies a 10-ft space. Speed 40 ft, Climb 40 ft. Darkvision 60 ft."),
            ]
        },
        "blink_dog" if replay_version >= 40 => &[
            ("Bite", "+5 to hit, 1d4+3 piercing."),
            ("Teleport (Recharge 4–6)", "Bonus action: teleport up to 40 ft to an unoccupied space it can see."),
            ("Senses & Speed", "Speed 40 ft. Darkvision 60 ft."),
        ],
        "bugbear_warrior" if replay_version >= 40 => &[
            ("Grab", "+4 to hit, reach 10 ft, 2d6+2 bludgeoning. A Medium or smaller target is Grappled (escape DC 12)."),
            ("Light Hammer", "+4 to hit, reach 10 ft or thrown 20/60 ft, 3d4+2 bludgeoning. Advantage against a target it is grappling."),
            ("Abduct", "Doesn't spend extra movement to move a creature it is grappling. Darkvision 60 ft."),
        ],
        "dryad" if replay_version >= 40 => &[
            ("Multiattack", "Makes one Vine Lash or Thorn Burst attack, and can cast Charm Monster."),
            ("Vine Lash", "+6 to hit, reach 10 ft, 1d8+4 slashing."),
            ("Thorn Burst", "+6 to hit, range 60 ft, 1d6+4 piercing."),
            ("Tree Stride", "Bonus action: step into a tree within 5 ft and teleport to another tree within 60 ft."),
            ("Magic Resistance", "Advantage on saving throws against spells and other magical effects. Darkvision 60 ft."),
        ],
        "giant_wasp" if replay_version >= 40 => &[
            ("Sting", "+4 to hit, 1d6+2 piercing plus 2d4 poison."),
            ("Flyby", "Doesn't provoke Opportunity Attacks when flying out of an enemy's reach. Fly 50 ft."),
        ],
        "green_hag" if replay_version >= 40 => &[
            ("Multiattack", "Makes two Claw attacks."),
            ("Claw", "+6 to hit, 1d8+4 slashing plus 1d6 poison."),
            ("Amphibious & Senses", "Can breathe air and water. Speed 30 ft. Darkvision 60 ft."),
        ],
        "harpy" if replay_version >= 40 => &[
            ("Claw", "+3 to hit, 2d4+1 slashing."),
            ("Luring Song", "Action (concentration, 300-ft Emanation): Humanoids and Giants make a DC 11 WIS save or are Charmed and Incapacitated, moving toward the harpy. Repeat save at end of turn or when damaged by another source; 24-hour immunity on success."),
            ("Flight", "Fly 40 ft."),
        ],
        "satyr" if replay_version >= 40 => &[
            ("Hooves", "+5 to hit, 1d4+3 bludgeoning. A Medium or smaller target is pushed up to 10 ft straight away."),
            ("Mockery", "Range 90 ft: DC 12 WIS save or 1d6+2 psychic damage."),
            ("Magic Resistance", "Advantage on saving throws against spells and other magical effects. Speed 40 ft."),
        ],
        "sea_hag" if replay_version >= 40 => &[
            ("Claw", "+5 to hit, 2d6+3 slashing."),
            ("Death Glare (Recharge 5–6)", "Range 30 ft, Frightened target: DC 11 WIS save or drop to 0 HP if at 20 HP or fewer (otherwise 3d8 psychic damage)."),
            ("Vile Appearance", "Beasts and Humanoids starting their turn within 30 ft and able to see the hag make a DC 11 WIS save or are Frightened until the start of their next turn (24-hour immunity on success)."),
            ("Amphibious & Senses", "Can breathe air and water. Darkvision 60 ft."),
        ],
        "sprite" if replay_version >= 40 => &[
            ("Needle Sword", "+6 to hit, 1d4+4 piercing."),
            ("Enchanting Bow", "+6 to hit, range 40/160 ft, 1 piercing and the target is Charmed until the start of the sprite's next turn."),
            ("Flight", "Tiny fey. Fly 40 ft."),
        ],
        "steam_mephit" if replay_version >= 40 => &[
            ("Claw", "+2 to hit, 1d4 slashing plus 1d4 fire."),
            ("Steam Breath (Recharge 6)", "15-ft cone: DC 10 CON save, 2d4 fire damage (half on success) and -10 ft Speed until the end of the mephit's next turn on failure."),
            ("Blurred Form", "Attack rolls against the mephit have Disadvantage unless it is Incapacitated."),
            ("Death Burst", "When it dies, creatures within 5 ft make a DC 10 DEX save, taking 2d4 fire damage (half on success)."),
            ("Defenses", "Immune to fire and poison damage, Exhaustion, and Poisoned. Fly 30 ft. Darkvision 60 ft."),
        ],
        "violet_fungus" if replay_version >= 40 => &[
            ("Multiattack", "Makes two Rotting Touch attacks."),
            ("Rotting Touch", "+2 to hit, reach 10 ft, 1d8 necrotic."),
            ("Defenses & Senses", "Speed 5 ft. Blindsight 30 ft. Immune to Blinded, Charmed, Deafened, and Frightened."),
        ],
        "will_o_wisp" if replay_version >= 40 => &[
            ("Shock", "+4 to hit, 2d8+2 lightning."),
            ("Consume Life", "Bonus action (living creature at 0 HP within 5 ft): DC 10 CON save or target dies and the wisp regains 3d6 HP."),
            ("Vanish", "Bonus action (concentration): becomes Invisible until immediately after it makes an attack roll or uses Consume Life."),
            ("Incorporeal Movement", "Moves through creatures and objects as difficult terrain; 1d10 force damage if ending its turn inside an object. Fly 50 ft (hover). Darkvision 120 ft."),
            ("Defenses", "Immune to lightning and poison; resists acid, cold, fire, necrotic, bludgeoning, piercing, and slashing. Immune to Exhaustion, Grappled, Paralyzed, Petrified, Poisoned, Prone, Restrained, and Unconscious."),
        ],
        "homunculus" if replay_version >= 40 => &[
            ("Bite", "+4 to hit, 1 piercing damage. DC 12 CON save: Failure -> Poisoned until end of homunculus's next turn; Failure by 5 or more -> Poisoned for 1 minute and Unconscious while Poisoned (ends early on damage)."),
            ("Telepathic Bond", "While on the same plane as its master, communicates telepathically. Fly 40 ft. Darkvision 60 ft."),
            ("Defenses", "Immune to poison damage; immune to Charmed and Poisoned."),
        ],
        "animated_flying_sword" if replay_version >= 40 => &[
            ("Slash", "+4 to hit, 1d8+2 slashing damage."),
            ("Hovering Blade", "Fly 50 ft (hover). Blindsight 60 ft."),
            ("Defenses", "Immune to poison and psychic damage; immune to Charmed, Deafened, Exhaustion, Frightened, Paralyzed, Petrified, and Poisoned."),
        ],
        "flesh_golem" if replay_version >= 40 => &[
            ("Multiattack", "Makes two Slam attacks."),
            ("Slam", "+7 to hit, 2d8+4 bludgeoning damage plus 1d8 lightning damage."),
            ("Lightning Absorption", "Whenever subjected to Lightning damage, regains HP equal to the Lightning damage dealt."),
            ("Aversion to Fire", "If it takes Fire damage, has Disadvantage on attack rolls and ability checks until the end of its next turn."),
            ("Berserk", "When Bloodied at the start of its turn, roll 1d6: on a 6, goes berserk and attacks the nearest creature it can see."),
            ("Magic Resistance & Immutable Form", "Advantage on saving throws against spells and magical effects; cannot shape-shift."),
            ("Defenses", "Immune to lightning and poison damage; immune to Charmed, Exhaustion, Frightened, Paralyzed, Petrified, and Poisoned."),
        ],
        _ if replay_version >= 40 => {
            // Generic ContentPool fallback so no SRD creature ever renders an empty sheet.
            let pool = crate::content::ContentPool::global();
            let doc = &pool.docs[pool.tid(content)? as usize];
            let mut gen_features: Vec<Value> = Vec::new();
            if !doc.multiattack.is_empty() {
                gen_features.push(json!({"name": "Multiattack", "text": format!("Makes {} attacks.", doc.multiattack[0].len())}));
            }
            for a in doc.attacks.iter().filter(|a| !a.thrown) {
                let mut text = format!("{:+} to hit, {} {}.", a.to_hit.unwrap_or_default(), a.damage, a.damage_type.as_deref().unwrap_or(""));
                for add in &a.additional {
                    text.push_str(&format!(" Plus {} {}.", add.damage, add.damage_type));
                }
                gen_features.push(json!({"name": title_words(&a.name), "text": text}));
            }
            let ab = |k: &str| doc.abilities.get(k).copied().unwrap_or(10);
            let stats = format!(
                "{} · HP {hp} · AC {ac} · STR {} DEX {} CON {} INT {} WIS {} CHA {} · Speed {} ft",
                creature_type_label(content),
                ab("str"), ab("dex"), ab("con"), ab("int"), ab("wis"), ab("cha"),
                doc.speed,
            );
            return Some(json!({"stats": stats, "features": gen_features, "spells": []}));
        }
        _ => return None,
    };
    let mut features = pairs(features);
    if replay_version >= 19 {
        let traits: &[(&str, &str)] = match content {
            "specter" => &[
                ("Incorporeal Movement", "Moves through creatures and solid objects as difficult terrain. Ending its turn inside an object deals 1d10 force damage to it."),
                ("Sunlight Sensitivity", "Sunlight imposes Disadvantage on its ability checks and attack rolls."),
            ],
            "shadow" => &[
                ("Shadow Stealth", "In dim light or darkness, can take the Hide action as a Bonus Action. Stealth +6."),
                ("Sunlight Weakness", "Sunlight imposes Disadvantage on its ability checks, attack rolls and saving throws."),
            ],
            "wight" => &[("Sunlight Sensitivity", "Sunlight imposes Disadvantage on its ability checks and attack rolls.")],
            _ => &[],
        };
        features.extend(pairs(traits));
    }
    let monster_spells: Vec<Value> = if replay_version >= 40 {
        match content {
            "dryad" => pairs(&[
                ("Charm Monster (at will, DC 14)", spell_short_summary("charm_monster")),
                ("Entangle (1/day, DC 14)", spell_short_summary("entangle")),
            ]),
            "green_hag" => pairs(&[
                ("Invisibility (at will, self)", spell_short_summary("invisibility")),
                ("Ray of Sickness (at will, level 3, +4)", "Range 60 ft spell attack, 4d8 poison and Poisoned until end of its next turn."),
            ]),
            "sprite" => pairs(&[
                ("Invisibility (at will, self)", spell_short_summary("invisibility")),
            ]),
            _ => Vec::new(),
        }
    } else {
        Vec::new()
    };
    Some(json!({
        "stats": format!("{} · {} HP · AC {}", creature_type_label(content), hp, ac),
        "features": features,
        "spells": monster_spells,
    }))
}

/// Concise SRD 5.2.1 combat summary for custom hero inspect sheets.
pub fn spell_short_summary(key: &str) -> &'static str {
    match key {
        "sacred_flame" => "Cantrip. 60 ft, DEX save or 1d8 radiant (ignores cover).",
        "spare_the_dying" => "Cantrip. 15 ft, stabilise a dying creature.",
        "sorcerous_burst" => "Cantrip. 120 ft spell attack, 1d8 chosen damage; an 8 explodes into another d8.",
        "firebolt" => "Cantrip. 120 ft spell attack, 1d10 fire.",
        "ray_of_frost" => "Cantrip. 60 ft spell attack, 1d8 cold and -10 ft speed until your next turn.",
        "acid_splash" => "Cantrip. 5-ft sphere within 60 ft, DEX save or 1d6 acid.",
        "poison_spray" => "Cantrip. 30 ft spell attack, 1d12 poison.",
        "vicious_mockery" => "Cantrip. 60 ft, WIS save or 1d6 psychic and Disadvantage on its next attack.",
        "starry_wisp" => "Cantrip. 60 ft spell attack, 1d8 radiant; outlines target and cancels Invisible.",
        "bless" => "Level 1, concentration. Up to 3 allies add 1d4 to attacks and saves.",
        "command" => "Level 1. 60 ft, WIS save or fall Prone (Grovel).",
        "cure_wounds" => "Level 1. Touch: heal 2d8 + spellcasting modifier.",
        "guiding_bolt" => "Level 1. 120 ft spell attack, 4d6 radiant; next attack against target has Advantage.",
        "healing_word" => "Level 1, bonus action. 60 ft: heal 2d4 + spellcasting modifier.",
        "protection_from_evil_and_good" => "Level 1, concentration (uses Holy Water). Aberrations/Fey/Undead etc. have Disadvantage against target.",
        "sanctuary" => "Level 1, bonus action. Attackers must make a WIS save before targeting the warded creature.",
        "shield_of_faith" => "Level 1, bonus action, concentration. +2 AC.",
        "burning_hands" => "Level 1. 15-ft cone, DEX save, 3d6 fire (half on success).",
        "chromatic_orb" => "Level 1. 90 ft spell attack, 3d8 damage of a chosen type (leaps on matching dice).",
        "mage_armor" => "Level 1. Touch unarmored creature: base AC becomes 13 + DEX.",
        "magic_missile" => "Level 1. 120 ft: three 1d4+1 force darts that automatically hit.",
        "ray_of_sickness" => "Level 1. 60 ft spell attack, 2d8 poison and Poisoned until end of your next turn.",
        "shield" => "Level 1, reaction (automatic): +5 AC against the triggering hit.",
        "thunderwave" => "Level 1. 15-ft cube, CON save, 2d8 thunder and 10-ft push (half on success).",
        "faerie_fire" => "Level 1, concentration. 20-ft cube: DEX save or outlined, cancels Invisible, attacks have Advantage.",
        "aid" => "Level 2. Up to 3 allies raise max and current HP by 5.",
        "lesser_restoration" => "Level 2, bonus action. Touch: end Paralyzed or Poisoned.",
        "spiritual_weapon" => "Level 2, bonus action, concentration. Force weapon strikes for 1d8 + spellcasting modifier force.",
        "blur" => "Level 2, concentration. Attackers have Disadvantage unless they use Blindsight or Truesight.",
        "dragons_breath" => "Level 2, bonus action, concentration. Willing creature exhales a 15-ft cone of 3d6 elemental damage.",
        "invisibility" => "Level 2, concentration. Touch: target becomes Invisible until it attacks or casts a spell.",
        "scorching_ray" => "Level 2. 120 ft: three fire rays, 2d6 fire each.",
        "see_invisibility" => "Level 2 (1 hour, no concentration). See Invisible creatures and objects clearly.",
        "shatter" => "Level 2. 10-ft sphere within 60 ft, CON save, 3d8 thunder (half on success).",
        "fireball" => "Level 3. 20-ft sphere within 150 ft, DEX save, 8d6 fire (half on success).",
        "lightning_bolt" => "Level 3. 100-ft × 5-ft line, DEX save, 8d6 lightning (half on success).",
        "mass_healing_word" => "Level 3, bonus action. Up to six creatures within 60 ft regain 2d4 + spellcasting modifier HP.",
        "revivify" => "Level 3. Touch a creature dead for at most 1 minute to restore it to life with 1 HP (consumes a 300 GP diamond).",
        "hypnotic_pattern" => "Level 3, concentration. 30-ft cube within 120 ft, WIS save or Charmed, Incapacitated, and Speed 0 until damaged or shaken awake.",
        "beacon_of_hope" => "Level 3, concentration. Allies within 30 ft gain Advantage on WIS and Death saves and regain maximum HP from healing.",
        "protection_from_energy" => "Level 3, concentration. Touch: target gains Resistance to Acid, Cold, Fire, Lightning, or Thunder damage.",
        "charm_monster" => "Level 4. 30 ft, WIS save (Advantage if fighting you) or Charmed until damaged by you or your allies.",
        "entangle" => "Level 1, concentration. 20-ft square of difficult terrain; STR save or Restrained.",
        _ => "",
    }
}

// These summaries describe the SRD spells. Availability remains a property
// of the encounter and the caster, including the open-sky check for Call Lightning.
fn spell_summary_for_replay(key: &str, replay_version: u8) -> &'static str {
    if replay_version >= 40 && key == "command" {
        return "Level 1. 60 ft, WIS save or obey a 1-word command (Approach, Drop, Flee, Grovel, or Halt) on its next turn.";
    }
    if replay_version >= 40 {
        return match key {
            // SRD 5.2.1 pp. 112, 114, 133, 141, 145, 150, 156–157, 162–163.
            "barkskin" => "Level 2, bonus action. Touch a willing creature to bring its AC up to 17 for an hour if it is lower.",
            "call_lightning" => "Level 3, concentration. Strike a point under the storm cloud. Creatures within 5 ft make DEX saves for half lightning damage. Requires room for the storm cloud above you.",
            "fog_cloud" => "Level 1, concentration. A 20-ft-radius fog bank heavily obscures its area. A higher slot makes the fog spread farther.",
            "hold_person" => "Level 2, concentration. A visible Humanoid within 60 ft makes a WIS save to avoid paralysis and can save again at the end of each turn.",
            "ice_knife" => "Level 1. Ranged spell attack within 60 ft for piercing damage. Hit or miss, the target and creatures within 5 ft make DEX saves to avoid the cold burst.",
            "longstrider" => "Level 1. Touch a creature to add 10 ft to its Speed for an hour.",
            "pass_without_trace" => "Level 2, concentration. You and your allies within 30 ft when you cast it have +10 to Stealth checks while within 30 ft of you.",
            "misty_step" => "Level 2, bonus action. Teleport to a visible vacant space up to 30 ft away.",
            "produce_flame" => "Cantrip, bonus action. Conjure a hand flame. A later Magic action can hurl fire at a target within 60 ft.",
            "protection_from_poison" => "Level 2. Touch ends Poisoned and grants poison resistance plus Advantage on saves against that condition.",
            "shillelagh" => "Cantrip, bonus action. Imbue a held club or quarterstaff and use your casting ability for its melee attacks.",
            "shocking_grasp" => "Cantrip. A melee spell hit deals lightning damage and prevents the target from making Opportunity Attacks until its next turn begins.",
            "sleep" => "Level 1, concentration. Affected creatures make a WIS save. Failure incapacitates them, and a second failure at the end of their turn makes them unconscious.",
            "divine_favor" => "Level 1, bonus action. For 1 minute, your weapon hits deal an extra 1d4 radiant damage.",
            "divine_smite" => "Level 1, bonus action right after you hit with a Melee weapon or Unarmed Strike. +2d8 radiant damage (+1d8 against Fiends and Undead), and +1d8 per slot level above 1.",
            "searing_smite" => "Level 1, bonus action right after you hit with a Melee weapon or Unarmed Strike. +1d6 fire damage, and 1d6 more at the start of each of the target's turns until it makes a CON save.",
            "shining_smite" => "Level 2, concentration, bonus action right after you hit with a Melee weapon or Unarmed Strike. +2d6 radiant damage. The target glows: attacks against it have Advantage, and being Invisible does not help it.",
            "ensnaring_strike" => "Level 1, concentration, bonus action right after you hit with a weapon. STR save or Restrained by vines, with 1d6 piercing damage at the start of each of its turns. It or a creature within reach can take an action and make a STR (Athletics) check to end it.",
            "eldritch_blast" => "Cantrip. Ranged spell attack within 120 ft for 1d10 force damage. From level 5 you fire two beams, at one target or two.",
            "false_life" => "Level 1. Gain 2d4 + 4 Temporary HP, and 5 more per slot level above 1.",
            "find_steed" => "Level 2. Summon a Celestial, Fey or Fiend steed within 30 ft. It acts on your Initiative, and you can ride it.",
            "hellish_rebuke" => "Level 1, reaction when a creature you can see within 60 ft damages you. DEX save: 2d10 fire damage, or half on a success. +1d10 per slot level above 1.",
            "heroism" => "Level 1, concentration. A willing creature you touch can't be Frightened and gains Temporary HP equal to your spellcasting modifier at the start of each of its turns.",
            "hex" => "Level 1, concentration, bonus action. Curse a creature within 90 ft: your attack hits deal it an extra 1d6 necrotic damage, and it has Disadvantage on checks with one ability. If it drops to 0 HP, you can move the curse.",
            "hunters_mark" => "Level 1, concentration, bonus action. Mark a creature within 90 ft: your attack hits deal it an extra 1d6 force damage, and you have Advantage on checks to find it. If it drops to 0 HP, you can move the mark.",
            "silence" => "Level 2, concentration. No sound in a 20-ft-radius sphere within 120 ft. Nobody inside can cast spells with a Verbal component, and creatures entirely inside are Deafened and immune to thunder damage.",
            "spike_growth" => "Level 2, concentration. Spikes in a 20-ft radius within 150 ft: Difficult Terrain that deals 2d4 piercing damage for every 5 ft moved in it.",
            _ => spell_short_summary(key),
        };
    }
    spell_short_summary(key)
}

/// Build a completely data-driven inspect sheet for a Practice custom hero,
/// derived from its actual `Template`, `ContentDoc`, and builder metadata
/// (never reusing built-in hero hardcoded strings).
#[allow(dead_code)]
pub(crate) fn custom_hero_sheet(
    meta: &crate::present::CustomHeroMeta,
    t: &crate::content::Template,
    hp: i32,
    ac: i32,
) -> Value {
    custom_hero_sheet_for_replay(meta, t, hp, ac, crate::present::CURRENT_WEB_REPLAY_VERSION)
}

pub(crate) fn custom_hero_sheet_for_replay(
    meta: &crate::present::CustomHeroMeta,
    t: &crate::content::Template,
    hp: i32,
    ac: i32,
    replay_version: u8,
) -> Value {
    let mut stats_parts: Vec<String> = Vec::new();
    if !meta.species_label.is_empty() {
        stats_parts.push(meta.species_label.clone());
    }
    if !meta.background_label.is_empty() {
        stats_parts.push(meta.background_label.clone());
    }
    stats_parts.push(format!(
        "STR {} DEX {} CON {} INT {} WIS {} CHA {}",
        t.abil[0], t.abil[1], t.abil[2], t.abil[3], t.abil[4], t.abil[5]
    ));
    if let Some(c) = &t.caster {
        stats_parts.push(format!("Spell save DC {}, attack {:+}", c.dc, c.spell_attack));
    }
    if t.darkvision > 0 {
        stats_parts.push(format!("Darkvision {} ft", t.darkvision));
    }
    if t.resist & crate::content::Dmg::Poison.bit() != 0 {
        stats_parts.push("Poison Resistance".to_string());
    }
    stats_parts.push(format!("HP {hp} · AC {ac} · Speed {} ft", t.speed));
    let stats = stats_parts.join(" · ");

    let mut features: Vec<Value> = Vec::new();
    for def in t.attacks.iter().filter(|a| !a.thrown) {
        let mut detail = format!("{:+}, {} {}", def.to_hit, def.damage.text(), def.damage_type.name());
        if let Some(thrown_def) = t.attacks.iter().find(|a| a.thrown && a.name == def.name) {
            detail.push_str(&format!("; thrown {}/{} ft", thrown_def.range, thrown_def.range_max));
        }
        if def.range > 5 && !def.ranged {
            detail.push_str(&format!("; reach {} ft", def.range));
        }
        if let Some(g) = def.graze {
            detail.push_str(&format!(". Mastery: Graze deals {} damage on a miss", g.max(0)));
        }
        if def.sap {
            detail.push_str(". Mastery: Sap gives target Disadvantage on its next attack");
        }
        if def.cleave {
            detail.push_str(". Mastery: Cleave grants one free attack on an adjacent second foe within reach");
        }
        if def.vex {
            detail.push_str(". Mastery: Vex grants Advantage on your next attack roll against the target on a damaging hit");
        }
        if def.slow {
            detail.push_str(". Mastery: Slow reduces the target's Speed by 10 ft until the start of your next turn on a damaging hit");
        }
        if def.nick {
            detail.push_str(". Mastery: Nick moves the extra Light weapon attack into the Attack action (once per turn)");
        }
        detail.push('.');
        features.push(json!({"name": title_words(def.name), "text": detail}));
    }

    let doc = &meta.doc;
    for f in &doc.features {
        let fid = f.id.as_str();
        let text: String = match fid {
            "sneak_attack" => format!("Once per turn on a Finesse or Ranged hit with Advantage (or an ally within 5 ft, no Disadvantage), deal an extra {}d6 damage.", t.sneak_attack_dice.max(1)),
            "cunning_action" => "Bonus Action: Dash, Disengage, or Hide.".into(),
            "steady_aim" => "Bonus Action (if you haven't moved): gain Advantage on your next attack roll this turn; your Speed becomes 0 until end of turn.".into(),
            "fast_hands" => "Thief Bonus Action: Utilize an object (including stabilizing with a Healer's Kit).".into(),
            "second_story_work" => "Thief: Climb Speed equal to your Speed, and jumping distance can use DEX.".into(),
            "cunning_strike" => format!("Trade 1d6 of Sneak Attack for Trip (DEX DC {} or Prone), Withdraw (move half Speed without OA), or Poison (CON DC {} or Poisoned 1 min; requires Poisoner's Kit).", 8 + t.prof_bonus + crate::content::ability_mod(t.abil[1]), 8 + t.prof_bonus + crate::content::ability_mod(t.abil[1])),
            "uncanny_dodge" => "Reaction when an attacker you can see hits you with an attack roll: halve the attack's damage.".into(),
            "adrenaline_rush" => format!("Orc Bonus Action ({} uses): take the Dash action and gain {} Temporary Hit Points.", t.adrenaline_rush_uses.max(2), t.prof_bonus),
            "relentless_endurance" => "Orc (1/Long Rest): when reduced to 0 HP but not killed outright, drop to 1 HP instead.".into(),
            "second_wind" => format!(
                "Bonus action: regain {} HP. {} {}.",
                t.second_wind_die.text(),
                t.second_wind_uses,
                if t.second_wind_uses == 1 { "use" } else { "uses" }
            ),
            "action_surge" => format!(
                "Take one extra action this turn (except Magic). {} {}.",
                t.action_surge_uses,
                if t.action_surge_uses == 1 { "use" } else { "uses" }
            ),
            "ability_score_improvement" => "Increase one ability score by 2, or two ability scores by 1 each (maximum 20).".into(),
            "extra_attack" => format!("Attack {} times whenever you take the Attack action on your turn.", t.extra_attacks.max(2)),
            "tactical_shift" => "Whenever you activate Second Wind with a Bonus Action, move up to half your Speed without provoking Opportunity Attacks.".into(),
            "improved_critical" => "Champion: critical hits on a natural 19 or 20.".into(),
            "remarkable_athlete" => "Advantage on Initiative and Athletics; after a critical hit, move up to half your speed without provoking Opportunity Attacks.".into(),
            "great_weapon_fighting" => "Treat any 1 or 2 on a two-handed or versatile-in-two-hands melee weapon damage die as a 3.".into(),
            "defense" => "+1 AC while wearing armor.".into(),
            "savage_attacker" => "Once per turn on a weapon hit, roll the weapon's damage dice twice and use either roll.".into(),
            "alert" => format!("+{0} to Initiative (Initiative Swap is sheet-only in Practice).", t.prof_bonus),
            "skilled" => "Proficiency in three chosen skills (3-skill subset of SRD skills or tools).".into(),
            "channel_divinity" if doc.features.iter().any(|f| f.id == "divine_sense") => PALADIN_CHANNEL_DIVINITY.into(),
            "channel_divinity" => {
                let uses = t.caster.as_ref().map_or(0, |c| c.channel_divinity);
                format!("{uses} {} (Divine Spark, Turn Undead{}).", if uses == 1 { "use" } else { "uses" }, if t.preserve_life { ", Preserve Life" } else { "" })
            }
            "divine_spark" => {
                let wis_mod = crate::content::ability_mod(t.abil[4]);
                format!("Channel Divinity (30 ft): heal 1d8+{wis_mod} HP, or CON save vs 1d8+{wis_mod} radiant/necrotic damage.")
            }
            "channel_divinity_turn_undead" => "Channel Divinity (30 ft): undead make a WIS save or are Frightened, Incapacitated, and flee.".into(),
            "preserve_life" => {
                let pool = 5 * t.caster.as_ref().map_or(t.level, |c| c.level);
                format!("Channel Divinity (30 ft): divide {pool} HP among Bloodied allies up to half their max HP.")
            }
            "disciple_of_life" => "Healing spells cast with a spell slot restore an extra 2 + slot level HP.".into(),
            "divine_order" => {
                if let Some(order) = f.params.get("order").and_then(|v| v.as_str()) {
                    if order == "thaumaturge" {
                        "Thaumaturge: +1 Cleric cantrip (+WIS to Arcana/Religion is sheet-only in Practice).".into()
                    } else {
                        "Protector: Heavy armor and Martial weapon training.".into()
                    }
                } else {
                    "Cleric Divine Order applied.".into()
                }
            }
            "innate_sorcery" => {
                let uses = t.caster.as_ref().map_or(0, |c| c.innate_sorcery);
                format!("Bonus action, {uses} uses: +1 spell save DC and Advantage on Sorcerer spell attacks for 1 minute.")
            }
            "font_of_magic" => {
                let sp = t.caster.as_ref().map_or(0, |c| c.sorcery_points);
                format!("{sp} Sorcery Points (Metamagic and slot conversions).")
            }
            "metamagic" => {
                let opts = t.caster.as_ref().map(|c| {
                    c.metamagic.iter().map(|m| title_words(m.key())).collect::<Vec<_>>().join(", ")
                }).unwrap_or_default();
                format!("Known Metamagic: {opts}.")
            }
            "draconic_resilience" => format!("+{} max HP and unarmored AC 10 + DEX + CHA.", t.level),
            "potent_cantrip" => "Missed cantrip attacks and saved cantrips still deal half damage with no additional effect.".into(),
            "evocation_savant" => if t.level >= 5 { "Added three Evocation spells (levels 1–3) to the spellbook.".into() } else { "Added two Evocation spells (levels 1–2) to the spellbook.".into() },
            "sear_undead" => "Turn Undead also deals Radiant damage equal to your WIS modifier (min 1) d8 to each Undead that fails its save without ending the turn.".into(),
            "font_of_inspiration" => "Regain Bardic Inspiration on a Short Rest; you can also expend a spell slot (no action) to regain one use.".into(),
            "memorize_spell" => "Swap one prepared Wizard spell after a Short Rest (sheet-only in Practice).".into(),
            "sorcerous_restoration" => "Regain Sorcery Points equal to half your Sorcerer level on a Short Rest (sheet-only in Practice).".into(),
            "rage" => {
                let dmg_label = if replay_version >= 40 {
                    "Strength attack damage"
                } else {
                    "STR melee damage"
                };
                format!(
                    "Bonus action, {} {}: B/P/S resistance, +{} {dmg_label}, Advantage on STR checks/saves, no spells.",
                    t.rage_uses,
                    if t.rage_uses == 1 { "use" } else { "uses" },
                    t.rage_damage
                )
            }
            "reckless_attack" => "Before first attack roll on turn: Advantage on STR attacks until next turn, and attacks against you have Advantage.".into(),
            "danger_sense" => "Advantage on Dexterity saving throws unless Incapacitated.".into(),
            "frenzy" => format!("Path of the Berserker: while raging and reckless, first STR hit of the turn deals +{}d6 extra damage.", t.rage_damage),
            "fast_movement" => "+10 ft Speed while not wearing Heavy armor.".into(),
            "unarmored_defense_barbarian" => "Unarmored AC 10 + DEX + CON (shield permitted).".into(),
            "primal_knowledge" => "Extra Barbarian skill proficiency (using STR for five skills while raging is sheet-only in Practice).".into(),
            "bardic_inspiration" => format!(
                "Bonus action, {} {} ({}, Long Rest): grant an ally within 60 ft a {} die for 1 hour.",
                t.bardic_inspiration_uses,
                if t.bardic_inspiration_uses == 1 { "use" } else { "uses" },
                t.bardic_inspiration_die.text(),
                t.bardic_inspiration_die.text()
            ),
            "cutting_words" => format!(
                "College of Lore reaction (spends 1 Bardic Inspiration): subtract {} from an enemy attack or damage roll within 60 ft.",
                t.bardic_inspiration_die.text()
            ),
            "expertise" => {
                if meta.expertise.is_empty() {
                    "Double proficiency bonus on two chosen proficient skills.".into()
                } else {
                    let list = meta.expertise.iter().map(|s| title_words(s)).collect::<Vec<_>>().join(" and ");
                    format!("Double proficiency bonus in {list}.")
                }
            }
            "jack_of_all_trades" => "+1 to non-proficient ability checks (excluding Initiative).".into(),
            "bonus_proficiencies" => {
                if meta.bonus_proficiencies.is_empty() {
                    "College of Lore: three extra skill proficiencies.".into()
                } else {
                    let list = meta.bonus_proficiencies.iter().map(|s| title_words(s)).collect::<Vec<_>>().join(", ");
                    format!("College of Lore bonus skill proficiencies: {list}.")
                }
            }
            "fey_ancestry" => "Advantage on saving throws to avoid or end the Charmed condition.".into(),
            "fiendish_legacy" => "Abyssal Legacy: Poison Resistance, Poison Spray cantrip, and at level 3 Ray of Sickness (1 free cast per Long Rest).".into(),
            "magic_initiate_cleric" => "Magic Initiate (Cleric): 2 Cleric cantrips and 1 Level 1 Cleric spell (1 free cast per Long Rest).".into(),
            "magic_initiate_wizard" => "Magic Initiate (Wizard): 2 Wizard cantrips and 1 Level 1 Wizard spell (1 free cast per Long Rest).".into(),
            "resourceful" => "Heroic Inspiration on Long Rest (sheet-only in Practice).".into(),
            "slow_fall" => "Reaction: less damage from a fall (sheet-only in Practice: nobody falls).".into(),
            "trance" => "4-hour meditative Long Rest (sheet-only in Practice).".into(),
            "ritual_adept" => "Ritual spellcasting outside combat (sheet-only in Practice).".into(),
            "arcane_recovery" => "Recover spell slots on a Short Rest (sheet-only in Practice).".into(),
            "scholar" => "Skill Expertise recorded on sheet (sheet-only in Practice).".into(),
            "otherworldly_presence" => "Knows Thaumaturgy cantrip (no effect in combat).".into(),
            "spellcasting" | "martial_archetype" | "divine_domain" | "sorcerer_subclass"
            | "wizard_subclass" | "primal_path" | "bard_subclass" | "draconic_spells"
            | "weapon_mastery" | "skillful" | "versatile" | "keen_senses" | "elven_lineage" => continue,
            _ => rule37_feature_text(fid).into(),
        };
        features.push(json!({"name": feature_name(fid, replay_version), "text": text}));
    }

    if !meta.owned_equipment.is_empty() || !meta.coins_label.is_empty() {
        let mut gear_text = meta.owned_equipment.join(", ");
        if !meta.coins_label.is_empty() {
            if !gear_text.is_empty() {
                gear_text.push_str(" · ");
            }
            gear_text.push_str(&meta.coins_label);
        }
        features.push(json!({"name": "Equipment & Coins", "text": gear_text}));
    }

    for note in &meta.notes {
        features.push(json!({"name": "Practice Note", "text": note}));
    }

    let mut spells: Vec<Value> = Vec::new();
    if let Some(sc) = &doc.spellcasting {
        let free_set: std::collections::HashSet<&str> = sc.free_casts.iter().map(|f| f.spell.as_str()).collect();
        for sid in sc.spells.iter().chain(sc.reaction_spells.iter()) {
            let mut txt = spell_summary_for_replay(sid, replay_version).to_string();
            if free_set.contains(sid.as_str()) {
                if !txt.is_empty() {
                    txt.push(' ');
                }
                txt.push_str("One free cast.");
            }
            spells.push(json!({"name": spell_display_name(sid), "text": txt}));
        }
        for sid in &sc.inert_spells {
            let reason = meta
                .inert_spell_reasons
                .get(sid)
                .map(|s| s.as_str())
                .unwrap_or("No effect in combat.");
            spells.push(json!({"name": spell_display_name(sid), "text": reason}));
        }
    }

    json!({
        "stats": stats,
        "features": features,
        "spells": spells,
    })
}

/// Build a live character sheet for a Wild-Shaped Druid (SRD 5.2.1 p. 43:
/// Beast AC, Speed, STR/DEX/CON, attacks/Multiattack, Beast traits + retained
/// Druid HP, Temp HP, INT/WIS/CHA, and class features).
pub(crate) fn wild_shape_sheet_for_replay(
    form: &str,
    t: &crate::content::Template,
    hp: i32,
    ac: i32,
    temp_hp: i32,
    _replay_version: u8,
) -> Value {
    let form_label = title_words(form);
    let mut stats = format!(
        "Wild Shape: {form_label} (Beast) · HP {hp}{} · AC {ac} · STR {} DEX {} CON {} INT {} WIS {} CHA {} · Speed {} ft",
        if temp_hp > 0 { format!(" (+{temp_hp} temp)") } else { String::new() },
        t.abil[0], t.abil[1], t.abil[2], t.abil[3], t.abil[4], t.abil[5],
        t.speed,
    );
    if t.climb_speed > 0 {
        stats.push_str(&format!(" · Climb {} ft", t.climb_speed));
    }
    let mut features: Vec<Value> = Vec::new();
    if !t.multiattack.is_empty() {
        let names: Vec<String> = t.multiattack[0].iter().map(|s| title_words(s)).collect();
        features.push(json!({
            "name": "Multiattack",
            "text": format!("Makes {} attacks ({}).", names.len(), names.join(", ")),
        }));
    }
    let fmt_dice = |d: crate::content::Dice| -> String {
        if d.sides <= 0 {
            format!("{}", d.count + d.modifier)
        } else if d.modifier > 0 {
            format!("{}d{}+{}", d.count, d.sides, d.modifier)
        } else if d.modifier < 0 {
            format!("{}d{}{}", d.count, d.sides, d.modifier)
        } else {
            format!("{}d{}", d.count, d.sides)
        }
    };
    for a in t.attacks.iter().filter(|a| !a.thrown) {
        let mut text = format!("{:+} to hit, {} {}.", a.to_hit, fmt_dice(a.damage), a.damage_type.name());
        for add in &a.additional {
            text.push_str(&format!(" Plus {} {}.", fmt_dice(add.0), add.1.name()));
        }
        features.push(json!({"name": title_words(a.name), "text": text}));
    }
    if t.pack_tactics {
        features.push(json!({"name": "Pack Tactics", "text": "Advantage on an attack roll against a creature if at least one non-Incapacitated ally is within 5 ft of it."}));
    }
    if t.bloodied_fury {
        features.push(json!({"name": "Bloodied Fury", "text": "While Bloodied, has Advantage on attack rolls."}));
    }
    if t.nimble_escape.is_some() {
        features.push(json!({"name": "Nimble Escape", "text": "Bonus Action: Disengage or Hide."}));
    }
    features.push(json!({
        "name": "Wild Shape Rules (SRD p. 43)",
        "text": "Retains Druid HP, creature type, INT/WIS/CHA, and class features. Cannot cast spells while transformed (existing Concentration persists). Reverts early as a Bonus Action or if Incapacitated / at 0 HP.",
    }));
    json!({
        "stats": stats,
        "features": features,
        "spells": [],
    })
}

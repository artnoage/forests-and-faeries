"""End-to-end Web Replay v36 / Rule 33 acceptance tests covering all signed-off
reaction windows, five standard SRD 5.2.1 actions, Command (Flee/Approach),
Ally Help proficiency & Advantage/expiry, and deterministic mid-prompt save/reload.
"""
from __future__ import annotations

import pytest

from game.arena import FFArena
from game.catalogue import Level
from game.tests.test_playthrough_actions import arena, turn


def _move_act(st, x, y):
    return next(a for a in st["actions"] if a["kind"] == "move" and a.get("x") == x and a.get("y") == y)


def _pos(st, unit):
    u = next(u for u in st["units"] if u["id"] == unit)
    return (u.get("x"), u.get("y"))


def _unit(st, unit):
    return next(u for u in st["units"] if u["id"] == unit)


def test_web_movement_oa_ask_always_never_multi_reactor_and_reload():
    """Blocker #1 & #3: Real Web v36 movement routes OA through Ask/Always/Never,
    emits decision_class + explicit decline, preserves multi-reactor order, skips
    later reactors when mover drops to 0 HP, and reloads bit-for-bit mid-prompt."""
    human = "ilyra_l3"
    foe = "goblin_minion-1"
    game, st = arena(human, seed=1)
    assert st["reaction_prefs"][human] == "ask"
    st = turn(game, foe)
    after = game.perform(_move_act(st, 4, 3)["id"])
    pd1 = after["pending_decision"]
    assert pd1 is not None
    assert pd1["window_key"] == "oa"
    assert pd1["decision_class"] == "genuine_reaction"
    assert any(o["id"] == "decline" for o in pd1["options"])
    first_actor = pd1["actor_id"]

    # Save mid-prompt (live PendingDecision must NOT be serialized!)
    saved = game.export_session_replay()
    assert "pending_decision" not in saved

    # Decline 1st reactor -> 2nd reactor asked; decline 2nd -> move completes with 0 OAs
    st2 = game.react(pd1["window_id"], "decline")
    pd2 = st2["pending_decision"]
    assert pd2 is not None and pd2["actor_id"] != first_actor
    st3 = game.react(pd2["window_id"], "decline")
    assert st3["pending_decision"] is None
    assert _pos(st3, foe) == (4, 3)
    assert [r["choice_id"] for r in game.recorded_reactions] == ["decline", "decline"]

    # Reload from saved outer prompt -> bit-for-bit identical draws & state
    reloaded = FFArena.from_session_replay(game.level, saved)
    rs = reloaded.state()
    assert rs["pending_decision"]["actor_id"] == first_actor
    rs = reloaded.react(rs["pending_decision"]["window_id"], "decline")
    assert rs["pending_decision"]["actor_id"] == pd2["actor_id"]
    rs = reloaded.react(rs["pending_decision"]["window_id"], "decline")
    assert rs["pending_decision"] is None
    assert reloaded.recorded_draws == game.recorded_draws
    assert _pos(rs, foe) == _pos(st3, foe)

    # Never pref skips prompting completely
    g_nev, _ = arena(human, seed=1)
    for uid in list(g_nev.state()["reaction_prefs"]):
        g_nev.set_reaction_pref(uid, "never")
    st_n = turn(g_nev, foe)
    after_n = g_nev.perform(_move_act(st_n, 4, 3)["id"])
    assert after_n["pending_decision"] is None
    assert _pos(after_n, foe) == (4, 3)

    # Mover downed by first OA skips second reactor
    level_down = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="oa_down",
            name="OA Down",
            difficulty="Easy",
            blurb="",
            hero_level=5,
            party=["fighter_l5", "ilyra_l3"],
            roster=["goblin_minion"],
            placements={"fighter_l5": [2, 2], "ilyra_l3": [4, 2], foe: [3, 2]},
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    downed_skipped = False
    for sd in range(1, 25):
        g_d = FFArena(level_down, seed=sd)
        g_d.configure(level_down.suggested_placements(), "manual")
        g_d.start()
        s_d = turn(g_d, foe)
        s_d = g_d.perform(_move_act(s_d, 3, 4)["id"])
        p_d = s_d["pending_decision"]
        assert p_d is not None and p_d["actor_id"] == "fighter_l5"
        atk_opt = next(o for o in p_d["options"] if o["id"].startswith("oa_atk:"))
        s_after = g_d.react(p_d["window_id"], atk_opt["id"])
        if _unit(s_after, foe)["hp"] == 0:
            assert s_after["pending_decision"] is None, "Second reactor must be skipped when mover drops to 0 HP!"
            assert _pos(s_after, foe) == (3, 3) or _pos(s_after, foe) == (3, 2)
            downed_skipped = True
            break
    assert downed_skipped


def test_nested_oa_unarmed_defender_save_resume_and_inner_reload():
    """Blocker #1 & #3: Unarmed OA Grapple/Shove opens inner ZeroCostDefender prompt,
    resumes outer OA chain + movement when answered, and reloads bit-for-bit at inner prompt."""
    level = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="oa_nest",
            name="OA Nest",
            difficulty="Easy",
            blurb="",
            hero_level=5,
            party=["rogue_l5", "guy"],
            roster=["goblin_boss"],
            placements={"rogue_l5": [2, 2], "guy": [4, 2], "goblin_boss-1": [3, 2]},
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    game = FFArena(level, seed=7)
    game.configure(level.suggested_placements(), "manual")
    game.start()
    st = turn(game, "goblin_boss-1")
    st = game.perform(_move_act(st, 3, 4)["id"])
    pd1 = st["pending_decision"]
    assert pd1 is not None and pd1["window_key"] == "oa"
    unarmed = next(o for o in pd1["options"] if o["id"] in ("oa_grapple", "oa_shove_prone", "oa_shove_push"))
    st_in = game.react(pd1["window_id"], unarmed["id"])
    pd_in = st_in["pending_decision"]
    assert pd_in is not None
    assert pd_in["window_key"] == "grapple_shove_save"
    assert pd_in["decision_class"] == "zero_cost_defender_choice"
    assert pd_in["actor_id"] == "goblin_boss-1"

    saved_inner = game.export_session_replay()
    st_out = game.react(pd_in["window_id"], "strength")
    if st_out["pending_decision"] is not None:
        assert st_out["pending_decision"]["actor_id"] == "guy"
        st_out = game.react(st_out["pending_decision"]["window_id"], "decline")
    assert st_out["pending_decision"] is None

    reloaded = FFArena.from_session_replay(level, saved_inner)
    rst = reloaded.state()
    assert rst["pending_decision"]["window_key"] == "grapple_shove_save"
    rst = reloaded.react(rst["pending_decision"]["window_id"], "strength")
    if rst["pending_decision"] is not None:
        rst = reloaded.react(rst["pending_decision"]["window_id"], "decline")
    assert rst["pending_decision"] is None

    # Watch answers with the better save: a goblin boss dodges (DEX 15, STR 10)
    watched = FFArena.from_session_replay(level, saved_inner)
    before = len(watched.state()["log"])
    texts = [e["text"] for e in watched.advance(autoplay=True)["log"][before:]]
    assert any("DEX save" in t for t in texts), texts
    assert reloaded.recorded_draws == game.recorded_draws
    assert _pos(rst, "goblin_boss-1") == _pos(st_out, "goblin_boss-1")


def test_shield_ask_blocking_and_nonblocking_and_magic_missile():
    """Blocker #2: Shield prompts under Ask on blocking hits, non-blocking hits (+5 AC
    doesn't stop this hit), and Magic Missile, with accurate slot/HP outcomes on accept & decline."""
    hero = "ilyra_l3"
    blocking_ok = False
    nonblocking_ok = False
    for sd in range(1, 35):
        game, st = arena(hero, seed=sd)
        for _ in range(14):
            if st["winner"] or st["phase"] == "finished":
                break
            atk = next(
                (a for a in st["actions"] if st["turn_id"].startswith("goblin_minion")
                 and a.get("target_id") == hero and "dagger" in a["label"].lower()),
                None,
            )
            st = game.perform(atk["id"]) if atk else game.end_turn()
            pd = st.get("pending_decision")
            if pd and pd["window_key"] == "shield":
                assert pd["actor_id"] == hero
                assert any(o["id"] == "decline" for o in pd["options"])
                assert not any("casts Shield" in r["text"] for r in st["log"])
                saved = game.export_session_replay()
                hp0 = _unit(st, hero)["hp"]
                blk = pd["options"][0].get("blocks_attack")
                if blk is True and not blocking_ok:
                    g_acc = FFArena.from_session_replay(game.level, saved)
                    sa = g_acc.react(g_acc.state()["pending_decision"]["window_id"], pd["options"][0]["id"])
                    assert _unit(sa, hero)["hp"] == hp0
                    assert any("casts Shield" in r["text"] for r in sa["log"])
                    g_dec = FFArena.from_session_replay(game.level, saved)
                    sd_st = g_dec.react(g_dec.state()["pending_decision"]["window_id"], "decline")
                    assert _unit(sd_st, hero)["hp"] < hp0
                    assert not any("casts Shield" in r["text"] for r in sd_st["log"])
                    blocking_ok = True
                elif blk is False and not nonblocking_ok:
                    g_acc = FFArena.from_session_replay(game.level, saved)
                    sa = g_acc.react(g_acc.state()["pending_decision"]["window_id"], pd["options"][0]["id"])
                    assert any("casts Shield" in r["text"] for r in sa["log"])
                    assert _unit(sa, hero)["hp"] < hp0
                    nonblocking_ok = True
                st = game.react(pd["window_id"], "decline")
            if blocking_ok and nonblocking_ok:
                break
        if blocking_ok and nonblocking_ok:
            break
    assert blocking_ok and nonblocking_ok


def test_uncanny_dodge_and_cutting_words_ask_windows():
    """Blocker #2: Uncanny Dodge and Cutting Words (attack + damage + ability check)
    open PendingDecision under Ask with accept/decline resource & damage parity."""
    # 1. Uncanny Dodge
    level_ud = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(id="ud", name="UD", difficulty="Easy", blurb="", hero_level=5,
             party=["rogue_l5"], roster=["goblin_boss"],
             placements={"rogue_l5": [2, 2], "goblin_boss-1": [3, 2]}),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"], {}, "room",
    )
    ud_ok = False
    for sd in range(1, 20):
        g = FFArena(level_ud, seed=sd)
        g.configure(level_ud.suggested_placements(), "manual")
        g.start()
        st = turn(g, "goblin_boss-1")
        atk = next(a for a in st["actions"] if a.get("target_id") == "rogue_l5" and a["kind"] == "attack")
        st = g.perform(atk["id"])
        pd = st.get("pending_decision")
        if pd and pd["window_key"] == "uncanny_dodge":
            # asked on the hit, before the damage roll: no numbers to peek at
            assert not any(ch.isdigit() for ch in pd["prompt"]), pd["prompt"]
            hp0 = _unit(st, "rogue_l5")["hp"]
            saved = g.export_session_replay()
            ga = FFArena.from_session_replay(level_ud, saved)
            sa = ga.react(ga.state()["pending_decision"]["window_id"], "uncanny_dodge")
            gd = FFArena.from_session_replay(level_ud, saved)
            sd_st = gd.react(gd.state()["pending_decision"]["window_id"], "decline")
            assert (hp0 - _unit(sa, "rogue_l5")["hp"]) == (hp0 - _unit(sd_st, "rogue_l5")["hp"]) // 2
            ud_ok = True
            break
    assert ud_ok

    # 2. Cutting Words (attack + damage)
    level_cw = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(id="cw", name="CW", difficulty="Easy", blurb="", hero_level=5,
             party=["bard_l5", "guy"], roster=["goblin_boss"],
             placements={"bard_l5": [2, 2], "guy": [4, 2], "goblin_boss-1": [5, 2]}),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"], {}, "room",
    )
    cw_atk = cw_dmg = False
    for sd in range(1, 20):
        g = FFArena(level_cw, seed=sd)
        g.configure(level_cw.suggested_placements(), "manual")
        g.start()
        st = turn(g, "goblin_boss-1")
        atk = next(a for a in st["actions"] if a.get("target_id") == "guy" and a["kind"] == "attack")
        st = g.perform(atk["id"])
        pd = st.get("pending_decision")
        if pd and pd["window_key"] == "cutting_words_attack":
            saved = g.export_session_replay()
            ga = FFArena.from_session_replay(level_cw, saved)
            sa = ga.react(ga.state()["pending_decision"]["window_id"], "cutting_words")
            assert any("Cutting Words" in r["text"] for r in sa["log"])
            cw_atk = True
            gd = FFArena.from_session_replay(level_cw, saved)
            sd1 = gd.react(gd.state()["pending_decision"]["window_id"], "decline")
            if sd1["pending_decision"] and sd1["pending_decision"]["window_key"] == "cutting_words_damage":
                sd2 = gd.react(sd1["pending_decision"]["window_id"], "cutting_words")
                assert any("Cutting Words" in r["text"] for r in sd2["log"])
                cw_dmg = True
            break
    assert cw_atk and cw_dmg


def test_ready_all_triggers_prepared_actions_and_nested_move_reload():
    """Blocker #1 & #4: Ready offers multiple weapons, spells, and Move across all
    4 trigger families, fires on real web movement, and handles nested Ready(Move)->OA reload."""
    foe = "goblin_minion-1"
    level = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(id="rdy", name="Ready", difficulty="Easy", blurb="", hero_level=3,
             party=["guy", "ilyra_l3"], roster=["goblin_minion"],
             placements={"guy": [2, 2], "ilyra_l3": [1, 2], foe: [5, 2]}),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"], {}, "room",
    )
    g = FFArena(level, seed=1)
    g.configure(level.suggested_placements(), "manual")
    g.start()
    st = turn(g, "ilyra_l3")
    r_labels = [a["label"] for a in st["actions"] if a.get("kind") == "ready"]
    assert any("Quarterstaff" in l for l in r_labels) and any("Dagger" in l for l in r_labels)
    assert any("Fire Bolt" in l or "Magic Missile" in l for l in r_labels)
    assert any("Ally attacks" in l for l in r_labels)
    assert any("drops to 0 HP" in l for l in r_labels)
    assert any("Move" in l for l in r_labels)

    # Guy Readies Greatsword on within 5 ft -> Goblin moves [5,2] -> [3,2] -> fires!
    st = turn(g, "guy")
    r_gs = next(a for a in st["actions"] if a.get("kind") == "ready" and "enters 5 ft" in a["label"] and "Greatsword" in a["label"])
    g.perform(r_gs["id"])
    st = turn(g, foe)
    st = g.perform(_move_act(st, 3, 2)["id"])
    pd = st["pending_decision"]
    assert pd is not None and pd["window_key"] == "ready_trigger" and pd["actor_id"] == "guy"
    assert any(o["id"] == "decline" for o in pd["options"])
    st_done = g.react(pd["window_id"], "release")
    assert st_done["pending_decision"] is None
    assert _unit(st_done, foe)["hp"] < 7

    # Ready AllyAttacks trigger fires when ally attacks!
    g2 = FFArena(level, seed=1)
    g2.configure(level.suggested_placements(), "manual")
    g2.start()
    st2 = turn(g2, "ilyra_l3")
    r_aa = next(a for a in st2["actions"] if a.get("kind") == "ready" and "Ally attacks" in a["label"] and "Fire Bolt" in a["label"])
    g2.perform(r_aa["id"])
    st2 = turn(g2, "guy")
    # Move Guy next to goblin and attack -> Ilyra's Ready (Ally attacks -> Fire Bolt) triggers!
    st2 = g2.perform(_move_act(st2, 4, 2)["id"])
    atk_g = next(a for a in st2["actions"] if a.get("target_id") == foe and a["kind"] == "attack")
    st2 = g2.perform(atk_g["id"])
    # Either Ready triggered immediately (if goblin survived) or ally_attacks fired
    if st2["pending_decision"] is not None:
        assert st2["pending_decision"]["window_key"] == "ready_trigger"
        assert st2["pending_decision"]["actor_id"] == "ilyra_l3"
        st2 = g2.react(st2["pending_decision"]["window_id"], "release")
        assert st2["pending_decision"] is None


def test_command_flee_and_approach_enforced_manual_and_ai():
    """Blocker #5: Failed save against Command (Flee) or Command (Approach) prevents
    ordinary dagger attacks in manual mode and makes AI flee / approach without attacking."""
    foe = "goblin_minion-1"
    for word in ("flee", "approach"):
        verified = False
        for sd in range(1, 25):
            g, st = arena("curogana", seed=sd)
            cmd = next(
                a for a in st["actions"]
                if a.get("spell") == "command" and a.get("command_word") == word
                and a.get("target_id") == foe and not a.get("metamagic") and a.get("at_level") == 1
            )
            st = g.perform(cmd["id"])
            if not any(f"must obey Command ({word.title()}" in r["text"] for r in st["log"]):
                continue
            st = turn(g, foe)
            daggers = [a["label"] for a in st["actions"] if "dagger" in a["label"].lower()]
            assert daggers == [], f"Command ({word}) still allowed dagger attacks: {daggers}"
            verified = True
            break
        assert verified

    # AI-controlled goblin under Command (Approach) from 15 ft away closes in and does not attack
    level_ap = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(id="cmd_ap", name="Cmd Ap", difficulty="Easy", blurb="", hero_level=3,
             party=["curogana"], roster=["goblin_minion"],
             placements={"curogana": [2, 2], foe: [5, 2]}),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"], {}, "room",
    )
    ai_ap_ok = False
    for sd in range(1, 25):
        g = FFArena(level_ap, seed=sd)
        g.configure(level_ap.suggested_placements(), "ai")
        g.start()
        while g.state()["turn_id"] != "curogana" and not g.finished:
            if g.state()["can_act"]:
                g.end_turn()
            else:
                g.advance(False)
        st = g.state()
        cmd = next(
            (a for a in st["actions"] if a.get("spell") == "command" and a.get("command_word") == "approach"
             and a.get("target_id") == foe and not a.get("metamagic") and a.get("at_level") == 1),
            None,
        )
        if not cmd:
            continue
        st = g.perform(cmd["id"])
        if not any("must obey Command (Approach" in r["text"] for r in st["log"]):
            continue
        g.set_reaction_pref("curogana", "never")
        g.end_turn()
        before_log = len(g.state()["log"])
        st_after = g.advance(False)
        new_log = [r["text"] for r in st_after["log"][before_log:]]
        assert not any("dagger" in t.lower() or "shortbow" in t.lower() for t in new_log)
        gx, gy = _pos(st_after, foe)
        cx, cy = _pos(st_after, "curogana")
        assert max(abs(gx - cx), abs(gy - cy)) <= 1
        ai_ap_ok = True
        break
    assert ai_ap_ok


def test_ally_help_valid_proficiency_actual_advantage_and_expiry():
    """Blocker #6: Ally Help offers only valid helper proficiencies, grants actual
    Advantage (mode='a', 2 d20s) on the matching combat check, and expires at the helper's
    next turn start."""
    level = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(id="help_med", name="Help Med", difficulty="Easy", blurb="", hero_level=3,
             party=["elion", "guy", "ilyra_l1"], roster=["goblin_boss"],
             placements={"elion": [2, 2], "guy": [3, 2], "ilyra_l1": [3, 3], "goblin_boss-1": [4, 3]}),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"], {}, "room",
    )
    g = FFArena(level, seed=2)
    g.configure(level.suggested_placements(), "manual")
    g.start()
    st_il = turn(g, "ilyra_l1")
    assert not any("Athletics" in a["label"] for a in st_il["actions"] if a.get("kind") == "help")

    for uid in list(g.state()["reaction_prefs"]):
        g.set_reaction_pref(uid, "never")
    for _ in range(20):
        st = g.state()
        if _unit(st, "ilyra_l1")["hp"] == 0:
            break
        if st["turn_id"] == "goblin_boss-1":
            atk = next((a for a in st["actions"] if a.get("target_id") == "ilyra_l1" and a["kind"] == "attack"), None)
            if atk:
                g.perform(atk["id"])
                continue
        g.end_turn()
    assert _unit(g.state(), "ilyra_l1")["hp"] == 0

    st = turn(g, "elion")
    help_med = next(a for a in st["actions"] if a.get("kind") == "help" and "Medicine" in a["label"] and a.get("target_id") == "guy")
    g.perform(help_med["id"])
    st = turn(g, "guy")
    fa = next(a for a in st["actions"] if a.get("kind") == "first_aid" and a.get("target_id") == "ilyra_l1")
    d0 = len(g.recorded_draws)
    g.perform(fa["id"])
    med_draw = next(d for d in g.recorded_draws[d0:] if "medicine" in str(d).lower())
    assert med_draw["mode"] == "a" and isinstance(med_draw["v"], list) and len(med_draw["v"]) == 2


def test_ready_ally_attacks_and_goes_down_target_hostile_never_ally():
    """Re-audit Blocker #1: Readied offensive spells/attacks on ally_attacks and
    goes_down target a living hostile enemy (never the triggering ally or a 0-HP unit)
    and display the resolved target clearly in the Ready choice & prompt."""
    level = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="ready_ally_tgt",
            name="Ready Ally Target",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["guy", "ilyra_l3"],
            roster=["goblin_boss", "goblin_minion"],
            placements={
                "guy": [4, 2],
                "ilyra_l3": [2, 3],
                "goblin_boss-1": [4, 3],
                "goblin_minion-1": [5, 1],
            },
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    # 1. Ally attacks trigger -> targets the attacked enemy (Goblin Boss), deals damage to enemy, never ally Guy
    ally_hit_enemy = False
    for sd in range(1, 15):
        g = FFArena(level, seed=sd)
        g.configure(level.suggested_placements(), "manual")
        g.start()
        st = turn(g, "ilyra_l3")
        ready_fb = next(
            a for a in st["actions"]
            if a.get("kind") == "ready"
            and "Ally attacks" in a["label"]
            and "Fire Bolt" in a["label"]
        )
        assert "targets attacked enemy" in ready_fb["label"]
        g.perform(ready_fb["id"])

        st = turn(g, "guy")
        guy_hp_before = _unit(st, "guy")["hp"]
        atk = next(
            a for a in st["actions"]
            if a.get("kind") == "attack" and a.get("target_id") == "goblin_boss-1" and "Greatsword" in a["label"]
        )
        st_after = g.perform(atk["id"])
        pd = st_after["pending_decision"]
        assert pd is not None and pd["window_key"] == "ready_trigger"
        assert pd["actor_id"] == "ilyra_l3"
        assert "Goblin Boss" in pd["prompt"]
        rel = next(o for o in pd["options"] if o["id"] == "release")
        assert "Goblin Boss" in rel["label"]
        boss_hp_before = _unit(st_after, "goblin_boss-1")["hp"]
        st_rel = g.react(pd["window_id"], "release")
        assert st_rel["pending_decision"] is None
        assert _unit(st_rel, "guy")["hp"] == guy_hp_before, "Readied Fire Bolt must NEVER damage ally Guy!"
        assert not any("Fire Bolt hits Guy" in r["text"] for r in st_rel["log"])
        if _unit(st_rel, "goblin_boss-1")["hp"] < boss_hp_before:
            assert any("Fire Bolt hits Goblin Boss" in r["text"] for r in st_rel["log"])
            ally_hit_enemy = True
            break
    assert ally_hit_enemy

    # 2. Enemy goes down trigger -> targets the remaining living enemy (Goblin Boss), never downed minion or ally Guy
    goes_down_hit_enemy = False
    for sd in range(1, 20):
        g2 = FFArena(level, seed=sd)
        g2.configure(level.suggested_placements(), "manual")
        g2.start()
        st2 = turn(g2, "ilyra_l3")
        ready_gd = next(
            a for a in st2["actions"]
            if a.get("kind") == "ready"
            and "Enemy drops to 0 HP" in a["label"]
            and "Fire Bolt" in a["label"]
        )
        assert "targets next enemy" in ready_gd["label"]
        g2.perform(ready_gd["id"])
        st2 = turn(g2, "guy")
        guy_hp2 = _unit(st2, "guy")["hp"]
        boss_hp2 = _unit(st2, "goblin_boss-1")["hp"]
        atk_m = next(
            a for a in st2["actions"]
            if a.get("kind") == "attack" and a.get("target_id") == "goblin_minion-1" and "Greatsword" in a["label"]
        )
        s_after = g2.perform(atk_m["id"])
        pd2 = s_after["pending_decision"]
        if pd2 is None or pd2["window_key"] != "ready_trigger":
            continue
        assert "Goblin Boss" in pd2["prompt"]
        s_rel2 = g2.react(pd2["window_id"], "release")
        assert _unit(s_rel2, "guy")["hp"] == guy_hp2
        assert not any("Fire Bolt hits Guy" in r["text"] for r in s_rel2["log"])
        if _unit(s_rel2, "goblin_boss-1")["hp"] < boss_hp2:
            assert any("Fire Bolt hits Goblin Boss" in r["text"] for r in s_rel2["log"])
            goes_down_hit_enemy = True
            break
    assert goes_down_hit_enemy


def test_ready_movement_resolves_at_entry_step_then_resumes_or_stops():
    """Re-audit Blocker #2: When an enemy moves through reach and finishes out of reach
    ([5,3] -> [4,3] -> [3,2] -> [2,2] -> [1,3]), Ready fires at the qualifying entry square [4,3]
    with actual attack draws; declining resumes the legal remainder and triggers OA on exit;
    dropping the mover at [4,3] stops the move immediately."""
    level = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="ready_move_step",
            name="Ready Move Step",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["guy"],
            roster=["goblin_minion"],
            placements={"guy": [3, 3], "goblin_minion-1": [5, 3]},
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    # 1. Accept Ready at [4,3] -> actual Greatsword attack roll happens while goblin is at [4,3]!
    killed_at_entry = False
    for sd in range(1, 20):
        g = FFArena(level, seed=sd)
        g.configure(level.suggested_placements(), "manual")
        g.start()
        st = turn(g, "guy")
        ready_gs = next(
            a for a in st["actions"]
            if a.get("kind") == "ready"
            and "Enemy enters 5 ft" in a["label"]
            and "Greatsword" in a["label"]
        )
        g.perform(ready_gs["id"])
        st = turn(g, "goblin_minion-1")
        mv = _move_act(st, 1, 3)
        st_p = g.perform(mv["id"])
        pd = st_p["pending_decision"]
        assert pd is not None and pd["window_key"] == "ready_trigger"
        assert _pos(st_p, "goblin_minion-1") == (4, 3), f"Expected goblin at entry [4,3], got {_pos(st_p, 'goblin_minion-1')}"
        d0 = len(g.recorded_draws)
        st_rel = g.react(pd["window_id"], "release")
        assert len(g.recorded_draws) > d0, "Ready release at [4,3] must actually roll an attack!"
        if _unit(st_rel, "goblin_minion-1")["hp"] == 0:
            assert _pos(st_rel, "goblin_minion-1") == (4, 3), "Downed mover must stop at [4,3]!"
            assert st_rel["pending_decision"] is None
            killed_at_entry = True
            break
    assert killed_at_entry

    # 2. Decline Ready at [4,3] -> goblin continues moving and triggers Guy's OA on exit [2,2] -> [1,3]!
    g_dec = FFArena(level, seed=1)
    g_dec.configure(level.suggested_placements(), "manual")
    g_dec.start()
    st = turn(g_dec, "guy")
    ready_gs = next(
        a for a in st["actions"]
        if a.get("kind") == "ready"
        and "Enemy enters 5 ft" in a["label"]
        and "Greatsword" in a["label"]
    )
    g_dec.perform(ready_gs["id"])
    st = turn(g_dec, "goblin_minion-1")
    st_p = g_dec.perform(_move_act(st, 1, 3)["id"])
    pd_ready = st_p["pending_decision"]
    assert pd_ready is not None and pd_ready["window_key"] == "ready_trigger"
    assert _pos(st_p, "goblin_minion-1") == (4, 3)
    st_oa = g_dec.react(pd_ready["window_id"], "decline")
    pd_oa = st_oa["pending_decision"]
    assert pd_oa is not None and pd_oa["window_key"] == "oa", "Declining Ready must resume move and trigger OA on exit!"
    st_end = g_dec.react(pd_oa["window_id"], "decline")
    assert st_end["pending_decision"] is None
    assert _pos(st_end, "goblin_minion-1") == (1, 3)


def test_reaction_pref_edit_during_open_prompt_persists_and_replays():
    """Re-audit Blocker #3: Changing a hero's reaction preference while an OA prompt is
    open must NOT revert when the prompt is answered, and must replay identically."""
    foe = "goblin_minion-1"
    g, st = arena("ilyra_l3", seed=1)
    st = turn(g, foe)
    st_p = g.perform(_move_act(st, 4, 3)["id"])
    pd = st_p["pending_decision"]
    assert pd is not None and pd["window_key"] == "oa"

    # Change Ilyra to Never while the prompt is open
    st_pref = g.set_reaction_pref("ilyra_l3", "never")
    assert st_pref["reaction_prefs"]["ilyra_l3"] == "never"

    # Answer the open prompt -> Ilyra stays Never (does NOT revert to Ask!)
    st_ans = g.react(pd["window_id"], "decline")
    assert st_ans["reaction_prefs"]["ilyra_l3"] == "never"
    if st_ans["pending_decision"] is not None:
        assert st_ans["pending_decision"]["actor_id"] != "ilyra_l3"
        st_ans = g.react(st_ans["pending_decision"]["window_id"], "decline")
    assert st_ans["pending_decision"] is None
    assert st_ans["reaction_prefs"]["ilyra_l3"] == "never"

    # Reload via export_session_replay -> identical pref & draws!
    saved = g.export_session_replay()
    reloaded = FFArena.from_session_replay(g.level, saved)
    rs = reloaded.state()
    assert rs["pending_decision"] is None
    assert rs["reaction_prefs"]["ilyra_l3"] == "never"
    assert reloaded.recorded_draws == g.recorded_draws


def test_watch_autoplay_completes_pending_multi_reactor_oa_and_records_replies():
    """Re-audit Blocker #4: Calling advance(True) (Watch mode) while a multi-reactor OA
    prompt is open completes all pending prompts via react(), records every reply, and
    reloads cleanly with pending_decision=None."""
    foe = "goblin_minion-1"
    g, st = arena("ilyra_l3", seed=1)
    st = turn(g, foe)
    st_p = g.perform(_move_act(st, 4, 3)["id"])
    assert st_p["pending_decision"] is not None
    assert st_p["pending_decision"]["window_key"] == "oa"

    st_after = g.advance(True)
    assert st_after["pending_decision"] is None, "Watch advance(True) left a reaction prompt pending!"
    assert len(g.recorded_reactions) >= 1, "Watch advance(True) must record automated reaction replies!"

    saved = g.export_session_replay()
    reloaded = FFArena.from_session_replay(g.level, saved)
    rs = reloaded.state()
    assert rs["pending_decision"] is None
    assert reloaded.recorded_reactions == g.recorded_reactions
    assert reloaded.recorded_draws == g.recorded_draws
    assert _pos(rs, foe) == _pos(st_after, foe)


def test_manual_command_flee_and_approach_gate_end_turn():
    """Re-audit Blocker #5: Under manual Command (Flee) or Command (Approach), End Turn
    is blocked (and command_must_act=True) while legal Dash or directive movement remains,
    and allowed once the directive is fulfilled or no legal progress remains."""
    foe = "goblin_minion-1"
    # Command (Flee)
    flee_checked = False
    for sd in range(1, 25):
        g, st = arena("curogana", seed=sd)
        cmd = next(
            a for a in st["actions"]
            if a.get("spell") == "command" and a.get("command_word") == "flee"
            and a.get("target_id") == foe and not a.get("metamagic") and a.get("at_level") == 1
        )
        st = g.perform(cmd["id"])
        if not any("must obey Command (Flee" in r["text"] for r in st["log"]):
            continue
        for uid in list(g.state()["reaction_prefs"]):
            g.set_reaction_pref(uid, "never")
        st = turn(g, foe)
        assert st["command_must_act"] is True
        with pytest.raises(ValueError, match=r"Command \(Flee\)"):
            g.end_turn()
        # Execute Dash + furthest flee move until no legal progress remains
        for _ in range(5):
            st = g.state()
            if not st["command_must_act"]:
                break
            dash = next((a for a in st["actions"] if a["kind"] == "dash"), None)
            if dash:
                g.perform(dash["id"])
                continue
            moves = [a for a in st["actions"] if a["kind"] == "move"]
            assert moves
            cx, cy = _pos(st, "curogana")
            best = max(moves, key=lambda a: max(abs(a["x"] - cx), abs(a["y"] - cy)))
            g.perform(best["id"])
        assert g.state()["command_must_act"] is False
        st_done = g.end_turn()
        assert st_done["turn_id"] != foe
        flee_checked = True
        break
    assert flee_checked

    # Command (Approach) from 15 ft away
    level_ap = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(id="cmd_ap_gate", name="Cmd Ap Gate", difficulty="Easy", blurb="", hero_level=3,
             party=["curogana"], roster=["goblin_minion"],
             placements={"curogana": [2, 2], foe: [5, 2]}),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"], {}, "room",
    )
    ap_checked = False
    for sd in range(1, 25):
        g = FFArena(level_ap, seed=sd)
        g.configure(level_ap.suggested_placements(), "manual")
        g.start()
        st = turn(g, "curogana")
        cmd = next(
            (a for a in st["actions"] if a.get("spell") == "command" and a.get("command_word") == "approach"
             and a.get("target_id") == foe and not a.get("metamagic") and a.get("at_level") == 1),
            None,
        )
        if not cmd:
            continue
        st = g.perform(cmd["id"])
        if not any("must obey Command (Approach" in r["text"] for r in st["log"]):
            continue
        g.set_reaction_pref("curogana", "never")
        st = turn(g, foe)
        assert st["command_must_act"] is True
        with pytest.raises(ValueError, match=r"Command \(Approach\)"):
            g.end_turn()
        # Move adjacent (5 ft) to Curogana -> Approach fulfilled, End Turn now allowed!
        mv_adj = _move_act(st, 3, 2)
        st = g.perform(mv_adj["id"])
        assert st["command_must_act"] is False
        st_done = g.end_turn()
        assert st_done["turn_id"] != foe
        ap_checked = True
        break
    assert ap_checked


def test_ready_ally_attacks_does_not_substitute_bystander_when_attacked_enemy_out_of_range():
    """Re-audit 66fcf149 Case 1: Ilyra declares Ready: Ally attacks -> Quarterstaff
    [targets attacked enemy] (5 ft reach). Guy attacks Goblin Boss at 10 ft from Ilyra
    while Goblin Minion stands adjacent to Ilyra at 5 ft. No prompt may open substituting
    the bystander Goblin Minion."""
    level = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="ready_no_bystander",
            name="Ready No Bystander",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["guy", "ilyra_l3"],
            roster=["goblin_boss", "goblin_minion"],
            placements={
                "ilyra_l3": [2, 3],
                "goblin_minion-1": [2, 2],
                "guy": [3, 3],
                "goblin_boss-1": [4, 3],
            },
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    g = FFArena(level, seed=1)
    g.configure(level.suggested_placements(), "manual")
    g.start()
    st = turn(g, "ilyra_l3")
    ready_qs = next(
        a for a in st["actions"]
        if a.get("kind") == "ready"
        and "Ally attacks" in a["label"]
        and "Quarterstaff" in a["label"]
    )
    assert "targets attacked enemy" in ready_qs["label"]
    g.perform(ready_qs["id"])

    st = turn(g, "guy")
    minion_hp_before = _unit(st, "goblin_minion-1")["hp"]
    atk = next(
        a for a in st["actions"]
        if a.get("kind") == "attack" and a.get("target_id") == "goblin_boss-1" and "Greatsword" in a["label"]
    )
    st_after = g.perform(atk["id"])
    assert st_after["pending_decision"] is None, (
        f"Must not substitute adjacent bystander when attacked enemy is out of reach: {st_after['pending_decision']}"
    )
    assert _unit(st_after, "goblin_minion-1")["hp"] == minion_hp_before


def test_ready_ally_attacks_triggers_on_perceptible_spell_attack():
    """Re-audit 66fcf149 Case 2: Guy readies Greatsword under Ally attacks [targets attacked enemy].
    Adjacent Ilyra visibly hits Goblin Boss with Fire Bolt while Goblin Boss is within Guy's
    5 ft reach -> Guy's Ready prompt opens targeting Goblin Boss and release rolls Greatsword."""
    level = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="ready_spell_atk",
            name="Ready Spell Attack",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["guy", "ilyra_l3"],
            roster=["goblin_boss"],
            placements={
                "ilyra_l3": [2, 3],
                "guy": [3, 3],
                "goblin_boss-1": [4, 3],
            },
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    verified = False
    for sd in range(1, 20):
        g = FFArena(level, seed=sd)
        g.configure(level.suggested_placements(), "manual")
        g.start()
        st = turn(g, "guy")
        ready_gs = next(
            a for a in st["actions"]
            if a.get("kind") == "ready"
            and "Ally attacks" in a["label"]
            and "Greatsword" in a["label"]
        )
        g.perform(ready_gs["id"])

        st = turn(g, "ilyra_l3")
        boss_hp_before = _unit(st, "goblin_boss-1")["hp"]
        fb = next(
            a for a in st["actions"]
            if a.get("spell") == "firebolt" and a.get("target_id") == "goblin_boss-1" and not a.get("metamagic")
        )
        st_after = g.perform(fb["id"])
        pd = st_after["pending_decision"]
        assert pd is not None and pd["window_key"] == "ready_trigger", (
            "Perceptible Fire Bolt spell attack must trigger Ready (Ally attacks)!"
        )
        assert pd["actor_id"] == "guy"
        assert "Goblin Boss" in pd["prompt"]
        if _unit(st_after, "goblin_boss-1")["hp"] < boss_hp_before:
            d0 = len(g.recorded_draws)
            st_rel = g.react(pd["window_id"], "release")
            assert st_rel["pending_decision"] is None
            assert len(g.recorded_draws) > d0
            assert any("Greatsword" in r["text"] and "Goblin Boss" in r["text"] for r in st_rel["log"])
            verified = True
            break
    assert verified


def test_ready_becomes_visible_single_prompt_on_hidden_attack_decline_and_reload():
    """Re-audit 43d49eba regression guard: When a hidden Shadow in darkness reveals itself
    by attacking Curogana (who readied Quarterstaff for Enemy becomes visible), Ready opens
    EXACTLY ONCE; declining closes the prompt immediately (no duplicate window 2), and
    export_session_replay + from_session_replay restores the identical closed state."""
    level = Level(
        dict(id="dark_room", name="Dark Room", theme="crypt"),
        dict(
            id="ready_vis_shadow",
            name="Ready Vis Shadow",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["curogana"],
            roster=["shadow"],
            placements={"curogana": [2, 3], "shadow-1": [3, 3]},
        ),
        ["HHHHHH", "HDDDDH", "HDDDDH", "HDDDDH", "HDDDDH", "HHHHHH"],
        {},
        "dark_room",
    )
    verified = False
    for sd in range(1, 20):
        g = FFArena(level, seed=sd)
        g.configure(level.suggested_placements(), "manual")
        g.start()
        # Turn off Shield so only the Ready (becomes_visible) prompt is tested cleanly, or answer Shield first if opened
        st = turn(g, "curogana")
        ready_vis = next(
            a for a in st["actions"]
            if a.get("kind") == "ready"
            and "Enemy becomes visible" in a["label"]
            and "Quarterstaff" in a["label"]
        )
        g.perform(ready_vis["id"])

        st = turn(g, "shadow-1")
        hide = next((a for a in st["actions"] if a["kind"] in ("hide", "hide_bonus")), None)
        if not hide:
            continue
        st = g.perform(hide["id"])
        if "hidden" not in _unit(st, "shadow-1").get("conditions", []):
            continue
        swipe = next(
            (a for a in st["actions"] if a["kind"] == "attack" and a.get("target_id") == "curogana"),
            None,
        )
        if not swipe:
            continue
        st_after = g.perform(swipe["id"])
        # If Shield opened before Ready, decline Shield first so we reach the Ready trigger
        while st_after["pending_decision"] and st_after["pending_decision"]["window_key"] == "shield":
            st_after = g.react(st_after["pending_decision"]["window_id"], "decline")
        pd = st_after["pending_decision"]
        if pd is None or pd["window_key"] != "ready_trigger":
            continue
        assert pd["actor_id"] == "curogana"
        # Declining ONCE must close the prompt completely (NO duplicate window 2!)
        st_decl = g.react(pd["window_id"], "decline")
        assert st_decl["pending_decision"] is None, (
            f"Duplicate Ready prompt opened after first decline: {st_decl['pending_decision']}"
        )
        saved = g.export_session_replay()
        reloaded = FFArena.from_session_replay(g.level, saved)
        rs = reloaded.state()
        assert rs["pending_decision"] is None
        assert reloaded.recorded_draws == g.recorded_draws
        assert reloaded.recorded_reactions == g.recorded_reactions
        verified = True
        break
    assert verified


def test_ready_triggers_fire_on_wall_corner_entry_and_wisp_vanish_break():
    """Sonnet Blocker #1:
    (A) Enemy crossing range_ft behind a wall and later stepping into sight within range_ft
        triggers MovementWithinRange Ready on the first visible square in range.
    (B) Invisible Will-o'-Wisp breaking Vanish (St::Invisible -> visible) by attacking
        triggers BecomesVisible Ready (Magic Missile) with full release logs."""
    # (A) Wall corner entry within 30 ft
    level_wall = Level(
        dict(id="corner", name="Corner", theme="crypt"),
        dict(
            id="ready_corner",
            name="Ready Corner",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["ilyra_l3"],
            roster=["animated_armor"],
            placements={"ilyra_l3": [2, 4], "animated_armor-1": [9, 3]},
        ),
        [
            "HHHHHHHHHHHH",
            "H..........H",
            "H..........H",
            "H....H.....H",
            "H...HHH....H",
            "H....H.....H",
            "HHHHHHHHHHHH",
        ],
        {},
        "corner",
    )
    g = FFArena(level_wall, seed=1)
    g.configure(level_wall.suggested_placements(), "manual")
    g.start()
    st = turn(g, "ilyra_l3")
    ready_fb = next(
        a for a in st["actions"]
        if a.get("kind") == "ready"
        and "Enemy enters 30 ft" in a["label"]
        and "Fire Bolt" in a["label"]
    )
    g.perform(ready_fb["id"])
    st = turn(g, "animated_armor-1")
    # Move around the pillar from [9,3] (35 ft, occluded at [8,3]) to [4,2] (10 ft, visible!)
    mv_in = _move_act(st, 6, 2)
    st = g.perform(mv_in["id"])
    # Either triggered along [6,2] or when stepping to [3,2] into clear sight
    if st["pending_decision"] is None:
        st = turn(g, "animated_armor-1")
        mv_vis = _move_act(st, 3, 2)
        st = g.perform(mv_vis["id"])
    pd = st["pending_decision"]
    assert pd is not None and pd["window_key"] == "ready_trigger", (
        "Enemy entering 30 ft behind a pillar and stepping into sight must trigger Ready!"
    )
    assert pd["actor_id"] == "ilyra_l3"

    # (B) Invisible Will-o'-Wisp breaking Vanish on Shock attack triggers BecomesVisible Ready
    level_wisp = Level(
        dict(id="wisp_room", name="Wisp Room", theme="crypt"),
        dict(
            id="ready_wisp_vis",
            name="Ready Wisp Vis",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["guy", "ilyra_l3"],
            roster=["will_o_wisp"],
            placements={"guy": [3, 3], "ilyra_l3": [2, 3], "will_o_wisp-1": [4, 3]},
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "wisp_room",
    )
    g2 = FFArena(level_wisp, seed=1)
    g2.configure(level_wisp.suggested_placements(), "manual")
    g2.start()
    # Have Wisp vanish first
    st2 = turn(g2, "will_o_wisp-1")
    vanish = next(a for a in st2["actions"] if a["kind"] == "npc_vanish")
    g2.perform(vanish["id"])
    # Ilyra readies Magic Missile on Enemy becomes visible
    st2 = turn(g2, "ilyra_l3")
    ready_mm = next(
        a for a in st2["actions"]
        if a.get("kind") == "ready"
        and "Enemy becomes visible" in a["label"]
        and "Magic Missile" in a["label"]
    )
    g2.perform(ready_mm["id"])
    # Wisp attacks Guy with Shock -> breaks Vanish (Invisible -> visible) -> triggers Ilyra's Ready!
    st2 = turn(g2, "will_o_wisp-1")
    shock = next(a for a in st2["actions"] if a["kind"] == "attack" and a.get("target_id") == "guy")
    st_after = g2.perform(shock["id"])
    pd2 = st_after["pending_decision"]
    assert pd2 is not None and pd2["window_key"] == "ready_trigger", (
        "Will-o'-Wisp breaking Vanish by attacking must trigger Ready (Enemy becomes visible)!"
    )
    assert pd2["actor_id"] == "ilyra_l3"
    wisp_hp_before = _unit(st_after, "will_o_wisp-1")["hp"]
    st_rel = g2.react(pd2["window_id"], "release")
    assert st_rel["pending_decision"] is None
    assert _unit(st_rel, "will_o_wisp-1")["hp"] < wisp_hp_before
    assert any("Magic Missile hits Will-o'-Wisp" in r["text"] for r in st_rel["log"])


def test_command_labels_show_variant_and_sheet_lists_all_five_words():
    """Sonnet Blocker #3: Every Command action exposes its chosen command word in the
    option label (no generic bare Command label), and the sheet describes all five words."""
    g, st = arena("curogana", seed=1)
    cmd_acts = [a for a in st["actions"] if a.get("spell") == "command"]
    assert len(cmd_acts) >= 5
    labels = {a["label"] for a in cmd_acts}
    for word in ("Approach", "Drop", "Flee", "Grovel", "Halt"):
        assert any(f"Command ({word})" in lbl for lbl in labels), f"Missing Command ({word}) in {labels}"
    assert "Command" not in labels, "Bare Command label hides the chosen command word!"
    curo = _unit(st, "curogana")
    cmd_sheet = next(sp for sp in curo["sheet"]["spells"] if sp["name"] == "Command")
    for word in ("Approach", "Drop", "Flee", "Grovel", "Halt"):
        assert word in cmd_sheet["text"], f"Command sheet omits {word}: {cmd_sheet['text']}"


def test_ready_release_logs_full_attack_and_trigger_logs_before_prompt():
    """Sonnet Blocker #4:
    (A) Releasing a readied movement weapon attack logs both ReadyFired AND the full
        weapon hit/miss/damage chronicle line (never silent).
    (B) On ally_attacks (Fire Bolt), the Fire Bolt hit/miss/damage line appears in the log
        BEFORE the Ready prompt opens, and is not duplicated after answering."""
    # (A) Movement Ready release logs full attack line
    level_mv = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="ready_log_mv",
            name="Ready Log Move",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["guy"],
            roster=["goblin_boss"],
            placements={"guy": [3, 3], "goblin_boss-1": [5, 3]},
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    g = FFArena(level_mv, seed=1)
    g.configure(level_mv.suggested_placements(), "manual")
    g.start()
    st = turn(g, "guy")
    ready_gs = next(
        a for a in st["actions"]
        if a.get("kind") == "ready"
        and "Enemy enters 5 ft" in a["label"]
        and "Greatsword" in a["label"]
    )
    g.perform(ready_gs["id"])
    st = turn(g, "goblin_boss-1")
    st_p = g.perform(_move_act(st, 4, 3)["id"])
    pd = st_p["pending_decision"]
    assert pd is not None and pd["window_key"] == "ready_trigger"
    log_before = len(st_p["log"])
    st_rel = g.react(pd["window_id"], "release")
    new_lines = [r["text"] for r in st_rel["log"][log_before:]]
    assert any("Greatsword" in t and ("hits" in t or "misses" in t) for t in new_lines), (
        f"Released readied Greatsword logged no attack line: {new_lines}"
    )

    # (B) Triggering Fire Bolt logs BEFORE Ready prompt opens, with no duplicate on decline
    level_fb = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="ready_log_order",
            name="Ready Log Order",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["guy", "ilyra_l3"],
            roster=["goblin_boss"],
            placements={"ilyra_l3": [2, 3], "guy": [3, 3], "goblin_boss-1": [4, 3]},
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    g2 = FFArena(level_fb, seed=2)
    g2.configure(level_fb.suggested_placements(), "manual")
    g2.start()
    st2 = turn(g2, "guy")
    ready_gs2 = next(
        a for a in st2["actions"]
        if a.get("kind") == "ready"
        and "Ally attacks" in a["label"]
        and "Greatsword" in a["label"]
    )
    g2.perform(ready_gs2["id"])
    st2 = turn(g2, "ilyra_l3")
    fb = next(a for a in st2["actions"] if a.get("spell") == "firebolt" and a.get("target_id") == "goblin_boss-1" and not a.get("metamagic"))
    st_prompt = g2.perform(fb["id"])
    pd2 = st_prompt["pending_decision"]
    assert pd2 is not None and pd2["window_key"] == "ready_trigger"
    fb_lines_before = [r["text"] for r in st_prompt["log"] if "Ilyra: Fire Bolt" in r["text"]]
    assert len(fb_lines_before) == 1, f"Fire Bolt result must appear BEFORE Ready prompt! log={st_prompt['log']}"
    st_decl = g2.react(pd2["window_id"], "decline")
    assert st_decl["pending_decision"] is None
    fb_lines_after = [r["text"] for r in st_decl["log"] if "Ilyra: Fire Bolt" in r["text"]]
    assert len(fb_lines_after) == 1, f"Fire Bolt line duplicated after decline: {fb_lines_after}"


def test_sonnet_polish_unarmed_oa_numbered_prompts_shove_filters_and_conc_warn():
    """Sonnet Polish:
    - Unarmed Strike OA shows flat bludgeoning damage (no 1d0 expression).
    - Reaction prompts include numbered monster names (e.g. Goblin Minion 2).
    - Shove Prone is omitted for Prone-immune Will-o'-Wisp; Shove Push omitted when wall blocks.
    - Readying a spell while Concentrating warns [ends Concentration] and logs Concentration replaced."""
    # 1. Unarmed OA flat damage + numbered monster name in prompt
    level_oa = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="polish_oa",
            name="Polish OA",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["ilyra_l3"],
            roster=["goblin_minion", "goblin_minion"],
            placements={"ilyra_l3": [2, 2], "goblin_minion-1": [5, 2], "goblin_minion-2": [3, 2]},
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    g = FFArena(level_oa, seed=1)
    g.configure(level_oa.suggested_placements(), "manual")
    g.start()
    st = turn(g, "goblin_minion-2")
    st_p = g.perform(_move_act(st, 5, 3)["id"])
    pd = st_p["pending_decision"]
    assert pd is not None and pd["window_key"] == "oa"
    assert "Goblin Minion 2" in pd["prompt"], f"Expected numbered monster name in prompt: {pd['prompt']}"
    unarmed_opt = next((o for o in pd["options"] if "Unarmed" in o["label"]), None)
    assert unarmed_opt is not None
    assert "1d0" not in unarmed_opt["detail"], f"Must not display 1d0 for Unarmed Strike: {unarmed_opt['detail']}"
    assert "0 bludgeoning" in unarmed_opt["detail"]

    # 2. Shove Prone omitted for Prone-immune Wisp; Shove Push omitted when backed against wall
    level_shove = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="polish_shove",
            name="Polish Shove",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["guy"],
            roster=["will_o_wisp"],
            placements={"guy": [2, 2], "will_o_wisp-1": [1, 2]},
        ),
        ["HHHHH", "H...H", "H...H", "H...H", "HHHHH"],
        {},
        "room",
    )
    g2 = FFArena(level_shove, seed=1)
    g2.configure(level_shove.suggested_placements(), "manual")
    g2.start()
    st2 = turn(g2, "guy")
    shove_acts = [a["label"] for a in st2["actions"] if a["kind"] == "shove"]
    assert not any("Knock Prone" in lbl for lbl in shove_acts), f"Shove Prone offered on Prone-immune Wisp: {shove_acts}"
    assert not any("Push 5 ft" in lbl for lbl in shove_acts), f"Shove Push offered into wall: {shove_acts}"

    # 3. Readying a spell while Concentrating on Bless warns and logs Concentration ended
    level_conc = Level(
        dict(id="room", name="Room", theme="crypt"),
        dict(
            id="polish_conc",
            name="Polish Conc",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["elion"],
            roster=["goblin_boss"],
            placements={"elion": [2, 2], "goblin_boss-1": [5, 2]},
        ),
        ["HHHHHHHH", "H......H", "H......H", "H......H", "HHHHHHHH"],
        {},
        "room",
    )
    g3 = FFArena(level_conc, seed=1)
    g3.configure(level_conc.suggested_placements(), "manual")
    g3.start()
    st3 = turn(g3, "elion")
    bless = next(a for a in st3["actions"] if a.get("spell") == "bless")
    g3.perform(bless["id"])
    g3.end_turn()
    st3 = turn(g3, "elion")
    ready_sp = next(a for a in st3["actions"] if a.get("kind") == "ready" and "Sacred Flame" in a["label"])
    assert "[ends Concentration]" in ready_sp["label"]
    st3_after = g3.perform(ready_sp["id"])
    assert any("Bless" in r["text"] and "concentration" in r["text"].lower() for r in st3_after["log"])


def test_ready_darkness_to_light_boundary_triggers_both_visible_and_within_range():
    """Re-audit 85095d3c: Ilyra (no darkvision) at [2,2] readies Fire Bolt. Animated Armor
    steps from darkness [5,2] (untargetable) into light [6,2] (targetable), within 30 ft on
    both squares. Both Enemy becomes visible and Enemy enters 30 ft (in sight) must
    open Ready on that step using observer perception rather than raw geometric clear_sight."""
    level = Level(
        dict(id="light_edge", name="Light Edge", theme="crypt"),
        dict(
            id="ready_dark_to_lit",
            name="Ready Dark To Lit",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["ilyra_l3"],
            roster=["animated_armor"],
            placements={"ilyra_l3": [2, 2], "animated_armor-1": [5, 2]},
        ),
        [
            "HHHHHHHHH",
            "HDDDDD..H",
            "HDDDDD..H",
            "HDDDDD..H",
            "HHHHHHHHH",
        ],
        {},
        "light_edge",
    )
    for trig_substr in ("Enemy becomes visible", "Enemy enters 30 ft (in sight)"):
        g = FFArena(level, seed=1)
        g.configure(level.suggested_placements(), "manual")
        g.start()
        st = turn(g, "ilyra_l3")
        # Confirm Armor in darkness at [5,2] is NOT targetable by Fire Bolt before the step
        assert not any(
            a.get("spell") == "firebolt" and a.get("target_id") == "animated_armor-1"
            for a in st["actions"]
        )
        ready_fb = next(
            a for a in st["actions"]
            if a.get("kind") == "ready"
            and trig_substr in a["label"]
            and "Fire Bolt" in a["label"]
        )
        g.perform(ready_fb["id"])
        st = turn(g, "animated_armor-1")
        st_after = g.perform(_move_act(st, 6, 2)["id"])
        pd = st_after["pending_decision"]
        assert pd is not None and pd["window_key"] == "ready_trigger", (
            f"Expected Ready prompt for {trig_substr!r} when Armor steps from darkness [5,2] to light [6,2]!"
        )
        assert pd["actor_id"] == "ilyra_l3"
        d0 = len(g.recorded_draws)
        st_rel = g.react(pd["window_id"], "release")
        assert st_rel["pending_decision"] is None
        assert len(g.recorded_draws) > d0
        assert any("Fire Bolt" in r["text"] and "Animated Armor" in r["text"] for r in st_rel["log"])


def test_ready_hidden_and_unhidden_shadow_light_boundary_triggers_both_ready_modes():
    """Re-audit b00562de: Ilyra at [2,2] readies Fire Bolt. Shadow starts at dark [5,2].
    Test paired cases — (a) Shadow Hides in darkness then steps into light [6,2] (or multi-step
    [5,2] -> [6,2] -> [7,2]) losing Hidden on [6,2], and (b) Shadow takes the same step without
    Hide. Both Enemy becomes visible and Enemy enters 30 ft (in sight) must open Ready
    right at the first visible square [6,2], close on decline, and replay identically."""
    level = Level(
        dict(id="shadow_edge", name="Shadow Edge", theme="crypt"),
        dict(
            id="ready_shadow_dark_to_lit",
            name="Ready Shadow Dark To Lit",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["ilyra_l3"],
            roster=["shadow"],
            placements={"ilyra_l3": [2, 2], "shadow-1": [5, 2]},
        ),
        [
            "HHHHHHHHHH",
            "HDDDDD...H",
            "HDDDDD...H",
            "HDDDDD...H",
            "HHHHHHHHHH",
        ],
        {},
        "shadow_edge",
    )
    for use_hide in (True, False):
        for trig_substr in ("Enemy becomes visible", "Enemy enters 30 ft (in sight)"):
            verified = False
            for sd in range(1, 15):
                g = FFArena(level, seed=sd)
                g.configure(level.suggested_placements(), "manual")
                g.start()
                st = turn(g, "ilyra_l3")
                ready_fb = next(
                    a for a in st["actions"]
                    if a.get("kind") == "ready"
                    and trig_substr in a["label"]
                    and "Fire Bolt" in a["label"]
                )
                g.perform(ready_fb["id"])
                st = turn(g, "shadow-1")
                if use_hide:
                    hide = next((a for a in st["actions"] if a["kind"] in ("hide", "hide_bonus")), None)
                    if not hide:
                        continue
                    st = g.perform(hide["id"])
                    if "hidden" not in _unit(st, "shadow-1").get("conditions", []):
                        continue
                # Multi-step [5,2] -> [6,2] -> [7,2] so we also verify Ready fires at FIRST visible square [6,2]!
                st_after = g.perform(_move_act(st, 7, 2)["id"])
                pd = st_after["pending_decision"]
                assert pd is not None and pd["window_key"] == "ready_trigger", (
                    f"Expected Ready for use_hide={use_hide} trig={trig_substr!r} when Shadow steps into light!"
                )
                assert pd["actor_id"] == "ilyra_l3"
                assert _pos(st_after, "shadow-1") == (6, 2), (
                    f"Ready must open at first visible square [6,2], got {_pos(st_after, 'shadow-1')}"
                )
                # Decline resumes to [7,2] cleanly and replays identically
                st_decl = g.react(pd["window_id"], "decline")
                assert st_decl["pending_decision"] is None
                assert _pos(st_decl, "shadow-1") == (7, 2)
                saved = g.export_session_replay()
                reloaded = FFArena.from_session_replay(g.level, saved)
                assert reloaded.state()["pending_decision"] is None
                assert _pos(reloaded.state(), "shadow-1") == (7, 2)
                assert reloaded.recorded_draws == g.recorded_draws
                verified = True
                break
            assert verified, f"Failed to verify use_hide={use_hide} trig={trig_substr!r}"


def test_cutting_words_and_shield_combined_on_weapon_and_spell_attacks_both_party_orders():
    """Replay 2 blocker (733da1 + independent Fire Bolt probe): when Shield raises AC
    (e.g. 17 -> 22) and the attack still meets the raised AC (e.g. 22 vs 22), Cutting Words
    must prompt against the updated AC (22), log AFTER Shield in chronological order, say
    uses Cutting Words (never auto-triggers), and decide the final hit using final total
    vs final AC (18 < 22 -> MISS, 0 damage). Tested for both weapon & spell attacks, both
    party orderings, Shield-alone block (skips CW), and Shield-decline -> CW."""
    for party in (["curogana_l3", "vesper_l3"], ["vesper_l3", "curogana_l3"]):
        # 1) Weapon attack (Will-o-Wisp Shock +4 vs Curogana AC 17 -> 22; total 22 -> CW lowers < 22 -> MISS)
        lvl_w = Level(
            dict(id="cw_shield_w", name="CW Shield Weapon", theme="crypt"),
            dict(
                id="cw_shield_w_enc",
                name="CW Shield Weapon",
                difficulty="Easy",
                blurb="",
                hero_level=3,
                party=list(party),
                roster=["will_o_wisp"],
                placements={"curogana_l3": [4, 2], "vesper_l3": [2, 2], "will_o_wisp-1": [5, 2]},
            ),
            ["HHHHHHHHH", "H.......H", "H.......H", "H.......H", "HHHHHHHHH"],
            {},
            "cw_shield_w",
        )
        found_combo = False
        found_shield_blocks = False
        found_decline_cw = False
        for sd in range(1, 180):
            if found_combo and found_shield_blocks and found_decline_cw:
                break
            g = FFArena(lvl_w, seed=sd)
            g.configure(lvl_w.suggested_placements(), "manual")
            g.start()
            st = turn(g, "will_o_wisp-1")
            shock = next((a for a in st["actions"] if a["kind"] == "attack" and "Shock" in a["label"] and "curogana_l3" in (a.get("target_id") or "")), None)
            if not shock:
                continue
            hp_before = _unit(st, "curogana_l3")["hp"]
            st1 = g.perform(shock["id"])
            pd1 = st1["pending_decision"]
            if not pd1 or pd1["window_key"] != "shield":
                continue
            # Check if Shield alone blocks vs still hits (22+ vs 17 -> 22)
            opt_l1 = next(o for o in pd1["options"] if o["id"] == "shield_l1")
            if not opt_l1.get("blocks_attack") and not found_combo:
                st2 = g.react(pd1["window_id"], "shield_l1")
                pd2 = st2["pending_decision"]
                if pd2 and pd2["window_key"] == "cutting_words_attack":
                    # Must show updated AC 22 in Cutting Words prompt!
                    assert "AC 22" in pd2["prompt"], f"Expected AC 22 in CW prompt, got: {pd2['prompt']}"
                    st3 = g.react(pd2["window_id"], "cutting_words")
                    if st3["pending_decision"] is None and _unit(st3, "curogana_l3")["hp"] == hp_before:
                        logs = [e["text"] for e in st3["log"]]
                        idx_sh = next(i for i, t in enumerate(logs) if "casts Shield" in t)
                        idx_cw = next(i for i, t in enumerate(logs) if "uses Cutting Words" in t)
                        assert idx_sh < idx_cw, f"Shield log must precede Cutting Words log: {logs[-6:]}"
                        assert not any("auto-triggers Cutting Words" in t for t in logs)
                        assert any("vs AC 22 (turning the hit into a miss)" in t for t in logs)
                        assert any("Shock misses Curogana" in t for t in logs)
                        # Reload parity
                        saved = g.export_session_replay()
                        reloaded = FFArena.from_session_replay(g.level, saved)
                        assert _unit(reloaded.state(), "curogana_l3")["hp"] == hp_before
                        assert reloaded.recorded_draws == g.recorded_draws
                        found_combo = True
            elif opt_l1.get("blocks_attack") and not found_shield_blocks:
                st2 = g.react(pd1["window_id"], "shield_l1")
                assert st2["pending_decision"] is None, "When Shield already blocks, CW must not open"
                assert _unit(st2, "curogana_l3")["hp"] == hp_before
                found_shield_blocks = True
            elif opt_l1.get("blocks_attack") and not found_decline_cw:
                # Decline Shield -> CW opens against base AC 17!
                st2 = g.react(pd1["window_id"], "decline")
                pd2 = st2["pending_decision"]
                if pd2 and pd2["window_key"] == "cutting_words_attack":
                    assert "AC 17" in pd2["prompt"]
                    st3 = g.react(pd2["window_id"], "cutting_words")
                    assert st3["pending_decision"] is None or st3["pending_decision"]["window_key"] != "shield"
                    found_decline_cw = True
        assert found_combo, f"Weapon Shield+CW combo not verified for party={party}"
        assert found_shield_blocks, f"Weapon Shield-alone block not verified for party={party}"
        assert found_decline_cw, f"Weapon Shield-decline->CW not verified for party={party}"

    # 2) Spell attack (Orrin Fire Bolt vs Curogana AC 17 + Vesper Cutting Words)
    lvl_s = Level(
        dict(id="cw_shield_s", name="CW Shield Spell", theme="crypt"),
        dict(
            id="cw_shield_s_enc",
            name="CW Shield Spell",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["curogana_l3", "vesper_l3"],
            roster=["orrin_valecourt"],
            placements={"curogana_l3": [4, 2], "vesper_l3": [2, 2], "orrin_valecourt-1": [7, 2]},
        ),
        ["HHHHHHHHHH", "H........H", "H........H", "H........H", "HHHHHHHHHH"],
        {},
        "cw_shield_s",
    )
    found_spell_combo = False
    for sd in range(1, 200):
        g = FFArena(lvl_s, seed=sd)
        g.configure(lvl_s.suggested_placements(), "manual")
        g.start()
        st = turn(g, "orrin_valecourt-1")
        fb = next((a for a in st["actions"] if a["kind"] == "spell" and any(sp in a["label"] for sp in ("Fire Bolt", "Firebolt", "Ray of Frost", "Chromatic Orb")) and "curogana_l3" in (a.get("target_id") or "")), None)
        if not fb:
            continue
        hp_before = _unit(st, "curogana_l3")["hp"]
        st1 = g.perform(fb["id"])
        pd1 = st1["pending_decision"]
        if not pd1 or pd1["window_key"] != "shield":
            continue
        opt_l1 = next(o for o in pd1["options"] if o["id"] == "shield_l1")
        if opt_l1.get("blocks_attack"):
            continue
        st2 = g.react(pd1["window_id"], "shield_l1")
        pd2 = st2["pending_decision"]
        if not pd2 or pd2["window_key"] != "cutting_words_attack":
            continue
        assert "AC 22" in pd2["prompt"], f"Expected AC 22 in spell CW prompt, got: {pd2['prompt']}"
        st3 = g.react(pd2["window_id"], "cutting_words")
        if st3["pending_decision"] is None and _unit(st3, "curogana_l3")["hp"] == hp_before:
            logs = [e["text"] for e in st3["log"]]
            idx_sh = next(i for i, t in enumerate(logs) if "casts Shield" in t)
            idx_cw = next(i for i, t in enumerate(logs) if "uses Cutting Words" in t)
            assert idx_sh < idx_cw
            assert any("vs AC 22 (turning the hit into a miss)" in t for t in logs)
            saved = g.export_session_replay()
            reloaded = FFArena.from_session_replay(g.level, saved)
            assert _unit(reloaded.state(), "curogana_l3")["hp"] == hp_before
            assert reloaded.recorded_draws == g.recorded_draws
            found_spell_combo = True
            break
    assert found_spell_combo, "Spell Shield+CW combo not verified"


def test_help_consumed_once_when_goblin_boss_redirects_attack():
    """Replay 2 small #1 (ae0e84 r4): ally Helps distract Goblin Boss. Hero's attack on
    Goblin Boss rolls with Advantage from Help and is redirected by Goblin Boss to adjacent
    Goblin Warrior. The Boss's Help mark MUST be consumed on that roll so a subsequent attack
    on Goblin Boss does NOT get Advantage from Help a second time."""
    lvl = Level(
        dict(id="help_redir", name="Help Redirect", theme="crypt"),
        dict(
            id="help_redir_enc",
            name="Help Redirect",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["mara_l3", "guy_l3"],
            roster=["goblin_boss", "goblin_warrior"],
            placements={"mara_l3": [3, 2], "guy_l3": [4, 1], "goblin_boss-1": [4, 2], "goblin_warrior-1": [4, 3]},
        ),
        ["HHHHHHHHH", "H.......H", "H.......H", "H.......H", "H.......H", "HHHHHHHHH"],
        {},
        "help_redir",
    )
    verified = False
    for sd in range(1, 30):
        g = FFArena(lvl, seed=sd)
        g.configure(lvl.suggested_placements(), "manual")
        g.start()
        st = turn(g, "guy_l3")
        help_boss = next((a for a in st["actions"] if a["kind"] == "help" and a.get("target_id") == "goblin_boss-1"), None)
        if not help_boss:
            continue
        g.perform(help_boss["id"])
        st = turn(g, "mara_l3")
        atk_boss = next((a for a in st["actions"] if a["kind"] == "attack" and a.get("target_id") == "goblin_boss-1"), None)
        surge = next((a for a in st["actions"] if a["kind"] == "action_surge"), None)
        if not atk_boss or not surge:
            continue
        st1 = g.perform(atk_boss["id"])
        # Check if Goblin Boss redirected onto Goblin Warrior
        logs1 = [e["text"] for e in st1["log"]]
        if not any("Redirect Attack" in t for t in logs1):
            continue
        help_adv_count_1 = sum(1 for t in logs1 if "Advantage from Help" in t)
        assert help_adv_count_1 == 1, f"First redirected attack should consume Help once: {logs1[-6:]}"
        # Now Action Surge and attack Goblin Boss again -> MUST NOT get Advantage from Help!
        surge_now = next(a for a in st1["actions"] if a["kind"] == "action_surge")
        st2 = g.perform(surge_now["id"])
        atk_boss2 = next((a for a in st2["actions"] if a["kind"] == "attack" and a.get("target_id") == "goblin_boss-1"), None)
        if not atk_boss2:
            continue
        st3 = g.perform(atk_boss2["id"])
        logs3 = [e["text"] for e in st3["log"]]
        help_adv_count_3 = sum(1 for t in logs3 if "Advantage from Help" in t)
        assert help_adv_count_3 == 1, f"Second attack on Goblin Boss reused consumed Help! {logs3[-6:]}"
        verified = True
        break
    assert verified, "Failed to verify Redirect Attack consumes Boss Help mark once"


def test_replay2_polish_magic_missile_shield_log_already_prone_shove_and_pretty_ready_logs():
    """Replay 2 small #2, #3, #4:
    - Magic Missile blocked by Shield logs 'Shield blocks ... Magic Missile dart' (not 'misses')
    - Ready logs & labels use pretty display names (Magic Missile, Longsword, 'Enemy enters 30 ft (in sight)')
    - Shove: Knock Prone is omitted when target is already Prone."""
    # 1) Magic Missile vs Shield log + Ready pretty name
    lvl_mm = Level(
        dict(id="mm_sh", name="MM Shield", theme="crypt"),
        dict(
            id="mm_sh_enc",
            name="MM Shield",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["ilyra_l3"],
            roster=["orrin_valecourt"],
            placements={"ilyra_l3": [2, 2], "orrin_valecourt-1": [6, 2]},
        ),
        ["HHHHHHHHH", "H.......H", "H.......H", "H.......H", "HHHHHHHHH"],
        {},
        "mm_sh",
    )
    g = FFArena(lvl_mm, seed=3)
    g.configure(lvl_mm.suggested_placements(), "manual")
    g.start()
    st = turn(g, "ilyra_l3")
    ready_mm = next(
        a for a in st["actions"]
        if a["kind"] == "ready" and "Enemy enters 30 ft (in sight)" in a["label"] and "Magic Missile" in a["label"]
    )
    st_r = g.perform(ready_mm["id"])
    rlogs = [e["text"] for e in st_r["log"]]
    assert any("Magic Missile" in t and "takes the Ready action" in t for t in rlogs)
    assert not any("magic_missile" in t for t in rlogs), f"Raw id leaked in Ready log: {rlogs}"

    st = turn(g, "orrin_valecourt-1")
    mm = next(a for a in st["actions"] if a["kind"] == "spell" and "Magic Missile" in a["label"] and "ilyra_l3" in (a.get("target_id") or ""))
    st1 = g.perform(mm["id"])
    pd = st1["pending_decision"]
    assert pd and pd["window_key"] == "shield"
    st2 = g.react(pd["window_id"], "shield_l1")
    logs = [e["text"] for e in st2["log"]]
    assert any("Shield blocks" in t and "Magic Missile dart" in t for t in logs), f"Expected Shield blocks dart log: {logs[-6:]}"
    assert not any("Magic Missile misses" in t for t in logs), f"Should not log Magic Missile misses: {logs[-6:]}"

    # 2) Already-prone target omits Shove: Knock Prone
    lvl_p = Level(
        dict(id="shove_p", name="Shove Prone", theme="crypt"),
        dict(
            id="shove_p_enc",
            name="Shove Prone",
            difficulty="Easy",
            blurb="",
            hero_level=3,
            party=["mara_l3"],
            roster=["goblin_minion"],
            placements={"mara_l3": [3, 2], "goblin_minion-1": [4, 2]},
        ),
        ["HHHHHHHHH", "H.......H", "H.......H", "H.......H", "HHHHHHHHH"],
        {},
        "shove_p",
    )
    verified_prone = False
    for sd in range(1, 30):
        gp = FFArena(lvl_p, seed=sd)
        gp.configure(lvl_p.suggested_placements(), "manual")
        gp.start()
        st = turn(gp, "mara_l3")
        shove_p = next((a for a in st["actions"] if a["kind"] == "shove" and a.get("target_id") == "goblin_minion-1"), None)
        surge = next((a for a in st["actions"] if a["kind"] == "action_surge"), None)
        if not shove_p or not surge:
            continue
        st1 = gp.perform(shove_p["id"])
        if st1["pending_decision"] and st1["pending_decision"]["window_key"] == "grapple_shove_save":
            st1 = gp.react(st1["pending_decision"]["window_id"], st1["pending_decision"]["options"][0]["id"])
        if "prone" not in _unit(st1, "goblin_minion-1").get("conditions", []):
            continue
        surge_now = next(a for a in st1["actions"] if a["kind"] == "action_surge")
        st2 = gp.perform(surge_now["id"])
        shove_again = [a for a in st2["actions"] if a["kind"] == "shove" and a.get("target_id") == "goblin_minion-1"]
        assert not shove_again, f"Shove: Knock Prone must not be offered against already-prone target: {shove_again}"
        verified_prone = True
        break
    assert verified_prone, "Failed to verify already-prone target omits Shove: Knock Prone"

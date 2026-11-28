"""twin.py: load verified transcriptions -> per-game features -> aggregate twin.json
Run:  python3 -I twin.py        (reads raw/*/*.json + overrides.json, writes twin.json, games_table.json)
Everything here is engine-free: legality + static exchange + material. No evaluations are invented.
"""
import json, glob, os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chesslite import replay, diagnose, Pos, VAL, sqname

HERE = os.path.dirname(os.path.abspath(__file__))
MINOR_START = {"w": {"b1", "g1", "c1", "f1"}, "b": {"b8", "g8", "c8", "f8"}}


def load_raw():
    games = []
    for p in sorted(glob.glob(os.path.join(HERE, "raw", "*", "*.json"))):
        try:
            g = json.load(open(p))
        except Exception as e:
            print("bad json", p, e)
            continue
        g["_path"] = p
        games.append(g)
    return games


def merge(games):
    """merge duplicate/overlapping records of the same game (one san list is a prefix of the other,
    comparing the first 10 plies at least). Keep the longest legal; union metadata."""
    real = [g for g in games if not g.get("not_a_game") and g.get("san")]
    real.sort(key=lambda g: -len(g["san"]))
    out = []
    for g in real:
        placed = False
        for m in out:
            a, b = m["san"], g["san"]
            n = min(len(a), len(b))
            same = n >= 8 and a[:min(n, 16)] == b[:min(n, 16)] and m.get("user_color") == g.get("user_color")
            if same:
                if a[:n] != b[:n]:
                    m.setdefault("transcription_conflicts", []).append(
                        {"other": g["id"], "first_diff_ply": next(i + 1 for i in range(n) if a[i] != b[i])})
                m.setdefault("merged_from", []).append(g["id"])
                m["source_images"] = sorted(set(m.get("source_images", []) + g.get("source_images", [])))
                for k in ("evals_seen", "platform_annotations", "user_marks", "variations_seen", "uncertain"):
                    m[k] = (m.get(k) or []) + [x for x in (g.get(k) or []) if x not in (m.get(k) or [])]
                for k in ("user_color", "user_result", "opening_name", "time_control", "platform"):
                    if m.get(k) in (None, "unknown") and g.get(k) not in (None, "unknown"):
                        m[k] = g[k]
                m["complete"] = bool(m.get("complete")) or bool(g.get("complete"))
                placed = True
                break
        if not placed:
            out.append(dict(g))
    return out


def phase_of(move_no, mat):
    tot = mat[0] + mat[1]
    if move_no <= 10:
        return "opening"
    if tot <= 26:
        return "endgame"
    return "middlegame"


def features(g):
    sans = g["san"]
    r, diag = diagnose(sans)
    f = {"id": g["id"], "plies": len(sans), "legal": r["ok"]}
    if not r["ok"]:
        f["error_ply"] = r["error_ply"]
        return f, []
    uc = g.get("user_color")
    pl = r["plies"]
    f["user_color"] = uc
    f["user_result"] = g.get("user_result", "unknown")
    f["opening_name"] = g.get("opening_name")
    f["first_moves"] = " ".join(sans[:6])
    events = []
    if uc not in ("w", "b"):
        return f, events
    me, you = uc, ("b" if uc == "w" else "w")

    def mat_diff(p):  # user minus opponent, in pawns
        w, b = p["material"]
        return (w - b) if me == "w" else (b - w)

    # --- opening-habit features (user's own moves)
    mine = [p for p in pl if p["side"] == me]
    first10 = mine[:10]
    f["castle_move"] = next((p["move_no"] for p in mine if p["canon"].startswith("O-O")), None)
    f["castled_side"] = next(("short" if p["canon"].startswith("O-O") and not p["canon"].startswith("O-O-O") else "long"
                              for p in mine if p["canon"].startswith("O-O")), None)
    f["king_moved_uncastled_by_move15"] = any(p["piece"] in "Kk" and not p["canon"].startswith("O-O") and p["move_no"] <= 15
                                              and (f["castle_move"] is None or p["move_no"] < f["castle_move"])
                                              for p in mine)
    f["pawn_moves_first10"] = sum(1 for p in first10 if p["piece"] in "Pp")
    f["queen_moves_first6"] = sum(1 for p in mine[:6] if p["piece"] in "Qq")
    starts = set()
    for p in first10:
        if p["frm"] in MINOR_START[me] and p["piece"] in "NBnb":
            starts.add(p["frm"])
    f["minors_developed_by_10"] = len(starts)
    cm = f["castle_move"] or 99
    f["flank_pawn_pushes_before_castle"] = sum(1 for p in mine if p["piece"] in "Pp" and p["frm"][0] in "abgh"
                                              and p["move_no"] < cm and p["move_no"] <= 15)
    # --- material timeline (settled = only plies that are not captures, to avoid mid-exchange noise)
    quiet = {p["n"]: mat_diff(p) for p in pl if p["captured"] is None}
    diffs = [mat_diff(p) for p in pl]
    qd = list(quiet.values()) or [0]
    f["max_lead"] = max([0] + qd)
    f["max_deficit"] = min([0] + qd)
    f["final_material_diff"] = diffs[-1] if diffs else 0
    f["lead3_ply"] = next((n for n, d in quiet.items() if d >= 3), None)

    def settled_before(n):
        ks = [k for k in quiet if k <= n - 1]
        return quiet[max(ks)] if ks else 0

    def settled_after(n):
        ks = [k for k in quiet if k >= n + 1]
        return quiet[min(ks)] if ks else diffs[-1]

    # --- diagnostics events
    mine_events, opp_events = [], []
    for p, d in zip(pl, diag):
        nxt = pl[p["n"]] if p["n"] < len(pl) else None  # ply p["n"] is index of next ply (0-based list)
        mov_side = p["side"]
        ph = phase_of(p["move_no"], p["material"])

        def punished(sq):
            return bool(nxt and nxt["to"] == sq and nxt["captured"])

        for u in d["unresolved"]:
            if u["loss"] >= 3:
                ev = {"game": g["id"], "ply": p["n"], "move_no": p["move_no"], "san": p["canon"], "phase": ph,
                      "kind": "left_attacked_piece", "detail": f"{u['piece']}{u['sq']} (-{u['loss']})",
                      "confirmed": punished(u["sq"]), "side": "user" if mov_side == me else "opp"}
                (mine_events if mov_side == me else opp_events).append(ev)
        for u in d["newly_hanging"]:
            if u["loss"] >= 3:
                ev = {"game": g["id"], "ply": p["n"], "move_no": p["move_no"], "san": p["canon"], "phase": ph,
                      "kind": "moved_into_or_created_en_prise", "detail": f"{u['piece']}{u['sq']} (-{u['loss']})",
                      "confirmed": punished(u["sq"]), "side": "user" if mov_side == me else "opp"}
                (mine_events if mov_side == me else opp_events).append(ev)
        if d["missed_mate"]:
            ev = {"game": g["id"], "ply": p["n"], "move_no": p["move_no"], "san": p["canon"], "phase": ph,
                  "kind": "missed_mate_in_1", "detail": d["missed_mate"], "confirmed": True,
                  "side": "user" if mov_side == me else "opp"}
            (mine_events if mov_side == me else opp_events).append(ev)
        if d["missed_capture"]:
            ev = {"game": g["id"], "ply": p["n"], "move_no": p["move_no"], "san": p["canon"], "phase": ph,
                  "kind": "missed_capture", "detail": f"{d['missed_capture']['san']} (+{d['missed_capture']['gain']})",
                  "confirmed": False, "side": "user" if mov_side == me else "opp"}
            (mine_events if mov_side == me else opp_events).append(ev)
        if d["allows_mate_in_1"]:
            ev = {"game": g["id"], "ply": p["n"], "move_no": p["move_no"], "san": p["canon"], "phase": ph,
                  "kind": "allowed_mate_in_1", "detail": d["allows_mate_in_1"], "confirmed": True,
                  "side": "user" if mov_side == me else "opp"}
            (mine_events if mov_side == me else opp_events).append(ev)
    for e in mine_events + opp_events:
        n = e["ply"]
        swing = settled_after(n) - settled_before(n)
        e["swing_for_user"] = swing
        e["cost_to_mover"] = -swing if e["side"] == "user" else swing
    f["user_events"] = len(mine_events)
    f["opp_events"] = len(opp_events)
    cb = lambda es: [e for e in es if e["confirmed"] and e["kind"] in ("left_attacked_piece", "moved_into_or_created_en_prise", "missed_mate_in_1", "allowed_mate_in_1")]
    # "costly" = punished AND mover's settled material fell >=2 afterwards, or a mate was allowed/missed
    costly = lambda es: [e for e in cb(es) if e["kind"] in ("allowed_mate_in_1", "missed_mate_in_1") or e["cost_to_mover"] >= 2]
    f["user_confirmed_blunders"] = len(cb(mine_events))
    f["opp_confirmed_blunders"] = len(cb(opp_events))
    f["user_costly_blunders"] = len([e for e in costly(mine_events) if e["kind"] != "allowed_mate_in_1"])
    f["opp_costly_blunders"] = len([e for e in costly(opp_events) if e["kind"] != "allowed_mate_in_1"])
    first = next((e for e in costly(mine_events) if e["kind"] != "allowed_mate_in_1"), None)
    f["first_user_costly_blunder_move"] = first["move_no"] if first else None
    first_opp = next((e for e in costly(opp_events) if e["kind"] != "allowed_mate_in_1"), None)
    f["first_opp_costly_blunder_move"] = first_opp["move_no"] if first_opp else None
    f["first_user_costly_blunder"] = first
    events = mine_events + opp_events
    return f, events


def main():
    ov_path = os.path.join(HERE, "overrides.json")
    overrides = json.load(open(ov_path)) if os.path.exists(ov_path) else {}
    raw = load_raw()
    games = merge(raw)
    # apply overrides keyed by merged id or any merged_from id or first-8-plies string
    for g in games:
        keys = [g["id"]] + g.get("merged_from", []) + [" ".join(g["san"][:8])]
        for k in keys:
            if k in overrides:
                for kk, vv in overrides[k].items():
                    g[kk] = vv
    table, all_events, bad = [], [], []
    for g in games:
        f, ev = features(g)
        f["complete"] = g.get("complete")
        f["source_images"] = g.get("source_images", [])
        f["user_marks"] = g.get("user_marks", [])
        f["platform_annotations"] = g.get("platform_annotations", [])
        f["evals_seen"] = g.get("evals_seen", [])
        f["san"] = g["san"]
        f["notes"] = g.get("notes")
        if not f["legal"]:
            bad.append(f["id"])
        table.append(f)
        all_events += ev
    json.dump(table, open(os.path.join(HERE, "games_table.json"), "w"), indent=1)
    json.dump(all_events, open(os.path.join(HERE, "events.json"), "w"), indent=1)
    print(f"raw records {len(raw)}; distinct games {len(games)}; illegal {len(bad)}: {bad}")
    known = [t for t in table if t.get("legal") and t.get("user_color") in ("w", "b")]
    res = collections.Counter(t["user_result"] for t in known)
    print("user results:", dict(res))


if __name__ == "__main__":
    main()

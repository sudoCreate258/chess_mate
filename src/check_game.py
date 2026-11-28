"""check_game.py <game.json> [...]  -- validate transcribed games.
Exit 0 only if every file replays legally. Prints first illegal ply + legal alternatives so the
transcriber can re-read the screenshot, and a compact diagnostics list (material>=3 events only)."""
import sys, json
sys.path.insert(0, __file__.rsplit('/',1)[0])
from chesslite import diagnose
bad = 0
for path in sys.argv[1:]:
    g = json.load(open(path))
    if g.get("not_a_game"):
        print(path, "NOT A GAME (skipped)"); continue
    sans = g["san"]
    r, d = diagnose(sans)
    if not r["ok"]:
        bad += 1
        n = r["error_ply"]
        print(f"{path}: ILLEGAL at ply {n} (move {(n+1)//2}{'.' if n%2 else '...'} '{sans[n-1]}'): {r['error']}")
        print("   context:", " ".join(sans[max(0,n-7):n]))
        print("   FEN:", r["fen_at_error"])
        print("   legal moves there:", " ".join(r["legal_here"]))
        continue
    print(f"{path}: OK  {len(sans)} plies, final FEN {r['final_fen']}")
    for x in d:
        fl = []
        for u in x["unresolved"]:
            if u["loss"] >= 3: fl.append(f"left {u['piece']}{u['sq']} en prise (-{u['loss']})")
        for u in x["newly_hanging"]:
            if u["loss"] >= 3: fl.append(f"hangs {u['piece']}{u['sq']} (-{u['loss']})")
        if x["missed_mate"]: fl.append(f"missed mate {x['missed_mate']}")
        if x["missed_capture"]: fl.append(f"missed capture {x['missed_capture']['san']} (+{x['missed_capture']['gain']})")
        if x["allows_mate_in_1"]: fl.append(f"allows mate {x['allows_mate_in_1']}")
        if fl:
            print(f"   ply {x['n']} {'W' if x['side']=='w' else 'B'} {x['san']}: " + "; ".join(fl))
sys.exit(1 if bad else 0)

#!/usr/bin/env python3
"""analyze_pack.py - joint analysis of YOUR games and the scouting pack(s).

Two datasets are read together and put in ONE structure:
  --me    your analysed games (twin_games.json: san list, user_color, user_result)
  --pack  the opponent pack(s) from fetch_opponents.py (repeat --pack for more)

What it builds
  1. a directed "beat" graph  (ME, layer-1 opponents, layer-2 victims, layer-3 names from bullies/victims lists)
  2. layers by BFS distance from ME, and your three forms by graph pattern:
        peak = beat someone who beat you        mid = beat someone you beat
        out  = lost to someone who beat you or lost to you
  3. Bradley-Terry strengths with a rating prior (gradient ascent with momentum), with uncertainty,
     cross-checked by PageRank on the same graph (rank disagreement = upset-prone node)
  4. opening tries per colour (yours and every opponent's); simulated games walk both tries together until
     one side leaves book, then the result blends the BT probability with what actually happened at that node
  5. a sparring curriculum: lazy greedy selection (heap) of opponents whose expected score is near 50%,
     whose strength is least certain and whose openings overlap yours, with a penalty for repeating an opening

Output: model.json  (standard library only, no numpy)  ->  load it in the app with "Load opponent pack" (it is merged, nothing is overwritten).
"""
import argparse, ast, heapq, json, math, random, sys, time
from collections import Counter, defaultdict, deque

K = math.log(10) / 400.0

def key(n): return str(n).strip().lower()
def sigmoid(x): return 1.0 / (1.0 + math.exp(-max(-40.0, min(40.0, x))))

# ---------------------------------------------------------------- load
def load_me(path):
    """accepts twin_games.json (user_color/user_result/san) OR games.json from fetch_lichess.py / fetch_chesscom.py (my_color/outcome/moves)"""
    g = json.load(open(path)); out = []
    if isinstance(g, dict) and not g.get("games"):
        sys.exit("ERROR: %s is a JSON object with keys %s and no 'games' list. Pass the games.json written by fetch_lichess.py / fetch_chesscom.py (a list of games), not a profile or summary file." % (path, sorted(g)[:8]))
    for x in (g if isinstance(g, list) else g.get("games", [])):
        s = x.get("san") if x.get("san") is not None else x.get("moves")
        s = ast.literal_eval(s) if isinstance(s, str) and s.strip().startswith("[") else (s.split() if isinstance(s, str) else (s or []))
        col = str(x.get("user_color") or x.get("my_color") or "w").lower()[0]
        res = str(x.get("user_result") or x.get("outcome") or x.get("my_result") or "").lower()
        out.append({"c": "b" if col == "b" else "w", "r": {"win": "W", "loss": "L", "draw": "D"}.get(res, "D"), "m": list(s), "rating": x.get("my_rating")})
    return out

def load_packs(paths):
    ops, seen = [], {}
    for p in paths:
        j = json.load(open(p))
        for o in j.get("opponents", []):
            k = (o.get("source"), key(o["name"]))
            if k not in seen: seen[k] = len(ops); ops.append(o)
    return ops

# ---------------------------------------------------------------- graph
class Graph:
    def __init__(self):
        self.id = {}; self.names = []; self.rating = []; self.kind = []
        self.edges = defaultdict(float)          # (winner, loser) -> weight (draw = half each way)
    aliases = ()
    def node(self, name, rating=None, kind="name"):
        k = key(name)
        if self.names and k in self.aliases: k = key(self.names[0])
        if k not in self.id:
            self.id[k] = len(self.names); self.names.append(name); self.rating.append(rating); self.kind.append(kind)
        i = self.id[k]
        if rating and not self.rating[i]: self.rating[i] = rating
        if kind != "name": self.kind[i] = kind
        return i
    def beat(self, a, b, n=1.0): 
        if a != b and n > 0: self.edges[(a, b)] += n
    def draw(self, a, b, n=1.0): self.beat(a, b, n / 2); self.beat(b, a, n / 2)

def build(ops, me_name="ME", aliases=()):
    G = Graph(); G.aliases = tuple(x.lower() for x in aliases); me = G.node(me_name, None, "me")
    for o in ops:
        i = G.node(o["name"], o.get("rating"), "ring2" if o.get("ring") == 2 else "opp")
        v = o.get("vsMe") or {}
        G.beat(me, i, v.get("w", 0)); G.beat(i, me, v.get("l", 0)); G.draw(me, i, v.get("d", 0))
    for o in ops:
        i = G.id[key(o["name"])]
        for b in o.get("bullies") or []: G.beat(G.node(b["name"], b.get("rating")), i, b.get("n", 1))
        for v in o.get("victims") or []: G.beat(i, G.node(v["name"], v.get("rating")), v.get("n", 1))
    return G, me

def layers(G, me):
    adj = defaultdict(set)
    for (a, b) in G.edges: adj[a].add(b); adj[b].add(a)
    d = {me: 0}; q = deque([me])
    while q:
        x = q.popleft()
        for y in adj[x]:
            if y not in d: d[y] = d[x] + 1; q.append(y)
    return d

def forms(G, me):
    beat_me = {a for (a, b) in G.edges if b == me}; lost_to_me = {b for (a, b) in G.edges if a == me}
    out = {}
    for (a, b), w in G.edges.items():
        if a == me or b == me: continue
        if b in beat_me: out[a] = "peak"
        elif b in lost_to_me and out.get(a) != "peak": out[a] = "mid"
        if a in beat_me | lost_to_me and b not in out: out[b] = out.get(b, "out")
    for x in beat_me | lost_to_me: out.setdefault(x, "mid")
    return out

# ---------------------------------------------------------------- strengths: Bradley-Terry + prior, PageRank
def fit_bt(G, me, prior_sd=250.0, iters=3000, me_prior=None):
    n = len(G.names); known = [x for x in G.rating if x]; mean = sum(known) / len(known) if known else 800.0
    pm = [x if x else mean for x in G.rating]; psd = [prior_sd if x else 600.0 for x in G.rating]; psd[me] = 400.0
    if me_prior: pm[me] = me_prior; psd[me] = 300.0
    E = [(a, b, w) for (a, b), w in G.edges.items()]
    s = pm[:]; v = [0.0] * n; lr = 30.0
    for it in range(iters):
        g = [-(s[i] - pm[i]) / psd[i] ** 2 for i in range(n)]
        for a, b, w in E:
            d = w * (1 - sigmoid(K * (s[a] - s[b]))) * K; g[a] += d; g[b] -= d
        gm = 1 + max(abs(x) for x in g)
        for i in range(n): v[i] = 0.9 * v[i] + lr * g[i] / gm * 4; s[i] += v[i]
        if it % 500 == 499: lr *= 0.7
    info = [0.0] * n
    for a, b, w in E:
        p = sigmoid(K * (s[a] - s[b])); f = w * p * (1 - p) * K * K; info[a] += f; info[b] += f
    sd = [1.0 / math.sqrt(info[i] + 1.0 / psd[i] ** 2) for i in range(n)]
    return s, sd

def pagerank(G, damp=0.85, it=100):
    n = len(G.names); out = [0.0] * n
    for (a, b), w in G.edges.items(): out[b] += w            # a loser "votes" for whoever beat him
    pr = [1.0 / n] * n
    for _ in range(it):
        dang = sum(pr[i] for i in range(n) if out[i] == 0); new = [(1 - damp) / n + damp * dang / n] * n
        for (a, b), w in G.edges.items(): new[a] += damp * pr[b] * w / out[b]
        pr = new
    return pr

def ranks(x):
    order = sorted(range(len(x)), key=lambda i: -x[i]); r = [0] * len(x)
    for k, i in enumerate(order): r[i] = k
    return r

# ---------------------------------------------------------------- tries
class Node:
    __slots__ = ("kids", "n", "w", "d", "l")
    def __init__(self): self.kids = {}; self.n = 0; self.w = self.d = self.l = 0

def add_line(root, moves, res, depth=24):
    x = root
    for m in moves[:depth]:
        x = x.kids.setdefault(m, Node()); x.n += 1
        if res == "W": x.w += 1
        elif res == "L": x.l += 1
        else: x.d += 1

def tries_for(lines):
    t = {"w": Node(), "b": Node()}
    for c, res, moves in lines: add_line(t[c], moves, res)
    return t

def sample(node, rng):
    items = list(node.kids.items()); tot = sum(c.n for _, c in items); r = rng.random() * tot
    for m, c in items:
        r -= c.n
        if r <= 0: return m, c
    return items[-1]

def simulate(me_t, x_t, p_me, draw_rate, rng, sims, my_col):
    """one colour assignment: I play my_col. returns counters"""
    res = Counter(); lens = []; lines = Counter(); left = Counter()
    mt, xt = me_t[my_col], x_t["b" if my_col == "w" else "w"]
    for _ in range(sims):
        nm, nx, ply, line = mt, xt, 0, []
        while ply < 24:
            mover_me = (ply % 2 == 0) == (my_col == "w"); src = nm if mover_me else nx
            if not src.kids: left["me" if mover_me else "x"] += 1; break
            m, _c = sample(src, rng); line.append(m)
            nm = nm.kids.get(m); nx = nx.kids.get(m)
            ply += 1
            if nm is None or nx is None:
                left["me" if nm is None else "x"] += 1; nm = nm or Node(); nx = nx or Node(); break
        lens.append(ply); lines[" ".join(line[:8])] += 1
        # result: BT prior blended with what happened at the node where the book ended (from the opponent's side)
        k = nx.n; xs = (nx.w + 0.5 * nx.d) / k if k else 0.5
        pme_ = (6 * p_me + k * (1 - xs)) / (6 + k)
        u = rng.random(); pd = draw_rate
        res["W" if u < pme_ * (1 - pd) else "D" if u < pme_ * (1 - pd) + pd else "L"] += 1
    return res, lens, lines, left

# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--me", action="append", required=True, help="your games file; repeat for several (e.g. one per account); duplicates are dropped"); ap.add_argument("--pack", action="append", required=True)
    ap.add_argument("--out", default="model.json"); ap.add_argument("--sims", type=int, default=1500); ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--curriculum", type=int, default=12)
    ap.add_argument("--alias", action="append", default=[], help="your usernames on every site (exact, case-insensitive); all are merged into ONE node. Defaults: amirdalv13_chess (chess.com), amirdalv13 (lichess)")
    a = ap.parse_args(); rng = random.Random(a.seed); t0 = time.time()
    a.alias = a.alias or ["amirdalv13_chess", "amirdalv13"]; mine, seen_g = [], set()
    for pth in a.me:
        got = load_me(pth); usable = [g for g in got if len(g["m"]) >= 6]
        print("%s: %d games read, %d with moves" % (pth, len(got), len(usable)))
        if not usable: sys.exit("ERROR: no game in %s has a move list (need a 'moves' or 'san' field). Open the file and check its first entry." % pth)
        for g in usable:
            sig = (g["c"], tuple(g["m"]))
            if sig not in seen_g: seen_g.add(sig); mine.append(g)
    ops = load_packs(a.pack)
    G, me = build(ops, aliases=a.alias); L = layers(G, me); F = forms(G, me)
    rts = [g["rating"] for g in mine if g.get("rating")][-60:]; s, sd = fit_bt(G, me, me_prior=(sum(rts) / len(rts) if rts else None)); pr = pagerank(G)
    rk_bt, rk_pr = ranks(s), ranks(pr)
    me_t = tries_for([(g["c"], g["r"], g["m"]) for g in mine])
    my_rep = Counter(" ".join(g["m"][:4]) + "|" + g["c"] for g in mine)
    draw_rate = max(0.03, min(0.2, sum(1 for g in mine if g["r"] == "D") / max(1, len(mine))))
    model = {}
    for o in ops:
        i = G.id[key(o["name"])]; lines = [(g["c"], g["r"], g["m"].split()) for g in (o.get("own") or []) if g.get("m")]
        # o.own entries: c = colour THE OPPONENT had, r = result for the opponent
        xt = tries_for(lines) if lines else None
        p_me = sigmoid(K * (s[me] - s[i])); entry = {"bt": round(s[i], 1), "sd": round(sd[i], 1), "layer": L.get(i), "form": F.get(i, "mid"),
            "pWin": None, "pDraw": None, "pLoss": None, "exp": round(p_me, 3), "rankGap": rk_bt[i] - rk_pr[i]}
        if xt:
            tot = Counter(); lens = []; ln = Counter(); left = Counter()
            for col in ("w", "b"):
                r_, l_, li, lf = simulate(me_t, xt, p_me, draw_rate, rng, a.sims, col); tot += r_; lens += l_; ln += li; left += lf
            n = sum(tot.values()); entry.update(pWin=round(tot["W"] / n, 3), pDraw=round(tot["D"] / n, 3), pLoss=round(tot["L"] / n, 3), exp=round((tot["W"] + .5 * tot["D"]) / n, 3),
                bookLen=round(sum(lens) / len(lens), 1), leaves={"you": left["me"], "them": left["x"]}, lines=[l for l, _ in ln.most_common(3)])
        e = entry["exp"]; entry["depth"] = 4 if e <= .3 else 3 if e <= .6 else 2; entry["rand"] = 6 if e <= .3 else 18 if e <= .6 else 45
        close = 1 - abs(2 * e - 1); unc = min(1.0, entry["sd"] / 120.0); ov = min(1.0, entry.get("bookLen", 0) / 10.0)
        entry["value"] = round(close * (0.5 + 0.5 * unc) * (0.4 + 0.6 * ov), 4); model[key(o["name"])] = entry
    # nodes that only appear in bullies/victims lists: strength and form but no simulation
    for k, i in G.id.items():
        if k not in model and i != me: model[k] = {"bt": round(s[i], 1), "sd": round(sd[i], 1), "layer": L.get(i), "form": F.get(i, "out"), "exp": round(sigmoid(K * (s[me] - s[i])), 3), "nameOnly": True}
    # lazy greedy curriculum: marginal gain halves when the opening is already covered
    def op_of(k): return (model[k].get("lines") or ["?"])[0].split(" ")[:4]
    heap = [(-v["value"], k) for k, v in model.items() if v.get("lines")]; heapq.heapify(heap); cover = Counter(); cur = []
    while heap and len(cur) < a.curriculum:
        negv, k = heapq.heappop(heap); o4 = " ".join(op_of(k)); gain = model[k]["value"] * (0.5 ** cover[o4])
        if heap and gain < -heap[0][0] - 1e-12: heapq.heappush(heap, (-gain, k)); continue
        cover[o4] += 1; cur.append({"name": next(o["name"] for o in ops if key(o["name"]) == k), "exp": model[k]["exp"], "form": model[k]["form"], "opening": o4, "gain": round(gain, 3), "depth": model[k]["depth"], "rand": model[k]["rand"]})
    out = {"kind": "model", "generated": time.strftime("%Y-%m-%d"), "me": {"bt": round(s[me], 1), "sd": round(sd[me], 1), "games": len(mine), "drawRate": round(draw_rate, 3), "repertoire": my_rep.most_common(6)},
           "stats": {"nodes": len(G.names), "edges": len(G.edges), "layers": dict(Counter(L.values())), "forms": dict(Counter(F.values())), "seconds": round(time.time() - t0, 1)},
           "model": model, "curriculum": cur}
    json.dump(out, open(a.out, "w"), indent=1)
    print("nodes %d edges %d layers %s forms %s" % (len(G.names), len(G.edges), out["stats"]["layers"], out["stats"]["forms"]))
    print("accounts merged into one node:", ", ".join(a.alias), "| games:", len(mine))
    print("you: BT %.0f +- %.0f from %d games" % (s[me], sd[me], len(mine)))
    print("\nCurriculum (expected score near 50%, openings spread):")
    for c in cur: print("  %-26s exp %.2f  %-4s depth %d rand %2d  opening %s" % (c["name"][:26], c["exp"], c["form"], c["depth"], c["rand"], c["opening"]))
    odd = sorted((v["rankGap"], k) for k, v in model.items() if "rankGap" in v)
    print("\nBiggest BT-vs-PageRank disagreements (upset-prone):", [(k, g) for g, k in odd[:2] + odd[-2:]])
    print("wrote", a.out, "in", out["stats"]["seconds"], "s")

if __name__ == "__main__": main()

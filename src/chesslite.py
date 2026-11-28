"""chesslite: dependency-free chess rules + diagnostics for replaying transcribed games.

Usage:
    from chesslite import replay
    res = replay(["e4","e5","Nf3"])          # dict: ok, error_ply, plies[...]
Square index: sq = rank*8 + file, a1 = 0, h8 = 63. Pieces: 'PNBRQK' white, 'pnbrqk' black.
"""
import re

FILES = "abcdefgh"
VAL = {"P": 1, "N": 3, "B": 3, "R": 5, "Q": 9, "K": 100}
KN = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]
KG = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)]
BD = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
RD = [(1, 0), (-1, 0), (0, 1), (0, -1)]


def sqname(s):
    return FILES[s % 8] + str(s // 8 + 1)


def sqidx(n):
    return (int(n[1]) - 1) * 8 + FILES.index(n[0])


def color(p):
    return None if p is None else ("w" if p.isupper() else "b")


def opp(c):
    return "b" if c == "w" else "w"


class Pos:
    def __init__(self):
        self.b = [None] * 64
        back = "RNBQKBNR"
        for f in range(8):
            self.b[f] = back[f]
            self.b[8 + f] = "P"
            self.b[48 + f] = "p"
            self.b[56 + f] = back[f].lower()
        self.turn = "w"
        self.castle = {"K", "Q", "k", "q"}
        self.ep = None
        self.half = 0
        self.full = 1

    def copy(self):
        p = Pos.__new__(Pos)
        p.b = self.b[:]
        p.turn = self.turn
        p.castle = set(self.castle)
        p.ep = self.ep
        p.half = self.half
        p.full = self.full
        return p

    # ---------- attacks ----------
    def attackers(self, sq, col, board=None):
        """squares of `col` pieces attacking sq (pins ignored)."""
        b = self.b if board is None else board
        r, f = divmod(sq, 8)
        out = []
        # pawns
        pr = r - 1 if col == "w" else r + 1
        if 0 <= pr < 8:
            for df in (-1, 1):
                pf = f + df
                if 0 <= pf < 8:
                    q = b[pr * 8 + pf]
                    if q == ("P" if col == "w" else "p"):
                        out.append(pr * 8 + pf)
        for dr, df in KN:
            rr, ff = r + dr, f + df
            if 0 <= rr < 8 and 0 <= ff < 8:
                q = b[rr * 8 + ff]
                if q == ("N" if col == "w" else "n"):
                    out.append(rr * 8 + ff)
        for dr, df in KG:
            rr, ff = r + dr, f + df
            if 0 <= rr < 8 and 0 <= ff < 8:
                q = b[rr * 8 + ff]
                if q == ("K" if col == "w" else "k"):
                    out.append(rr * 8 + ff)
        for dirs, kinds in ((BD, "BQ"), (RD, "RQ")):
            for dr, df in dirs:
                rr, ff = r + dr, f + df
                while 0 <= rr < 8 and 0 <= ff < 8:
                    q = b[rr * 8 + ff]
                    if q is not None:
                        if color(q) == col and q.upper() in kinds:
                            out.append(rr * 8 + ff)
                        break
                    rr += dr
                    ff += df
        return out

    def king_sq(self, col):
        k = "K" if col == "w" else "k"
        for i, p in enumerate(self.b):
            if p == k:
                return i
        return None

    def in_check(self, col):
        ks = self.king_sq(col)
        return ks is not None and bool(self.attackers(ks, opp(col)))

    # ---------- move generation ----------
    def pseudo(self):
        """yield (frm, to, promo, flag). flag in {None,'ep','ck','cq','dp'}"""
        c = self.turn
        b = self.b
        for s in range(64):
            p = b[s]
            if p is None or color(p) != c:
                continue
            t = p.upper()
            r, f = divmod(s, 8)
            if t == "P":
                d = 1 if c == "w" else -1
                start = 1 if c == "w" else 6
                last = 7 if c == "w" else 0
                rr = r + d
                if 0 <= rr < 8:
                    if b[rr * 8 + f] is None:
                        if rr == last:
                            for pr in "QRBN":
                                yield (s, rr * 8 + f, pr, None)
                        else:
                            yield (s, rr * 8 + f, None, None)
                            if r == start and b[(r + 2 * d) * 8 + f] is None:
                                yield (s, (r + 2 * d) * 8 + f, None, "dp")
                    for df in (-1, 1):
                        ff = f + df
                        if 0 <= ff < 8:
                            ts = rr * 8 + ff
                            q = b[ts]
                            if q is not None and color(q) != c:
                                if rr == last:
                                    for pr in "QRBN":
                                        yield (s, ts, pr, None)
                                else:
                                    yield (s, ts, None, None)
                            elif q is None and self.ep == ts:
                                yield (s, ts, None, "ep")
            elif t in "NK":
                for dr, df in (KN if t == "N" else KG):
                    rr, ff = r + dr, f + df
                    if 0 <= rr < 8 and 0 <= ff < 8:
                        q = b[rr * 8 + ff]
                        if q is None or color(q) != c:
                            yield (s, rr * 8 + ff, None, None)
                if t == "K":
                    home = 0 if c == "w" else 7
                    if r == home and f == 4 and not self.in_check(c):
                        ks, qs = ("K", "Q") if c == "w" else ("k", "q")
                        if (ks in self.castle and b[home * 8 + 5] is None and b[home * 8 + 6] is None
                                and b[home * 8 + 7] == ("R" if c == "w" else "r")
                                and not self.attackers(home * 8 + 5, opp(c))
                                and not self.attackers(home * 8 + 6, opp(c))):
                            yield (s, home * 8 + 6, None, "ck")
                        if (qs in self.castle and b[home * 8 + 3] is None and b[home * 8 + 2] is None
                                and b[home * 8 + 1] is None
                                and b[home * 8 + 0] == ("R" if c == "w" else "r")
                                and not self.attackers(home * 8 + 3, opp(c))
                                and not self.attackers(home * 8 + 2, opp(c))):
                            yield (s, home * 8 + 2, None, "cq")
            else:
                dirs = BD if t == "B" else RD if t == "R" else BD + RD
                for dr, df in dirs:
                    rr, ff = r + dr, f + df
                    while 0 <= rr < 8 and 0 <= ff < 8:
                        q = b[rr * 8 + ff]
                        if q is None:
                            yield (s, rr * 8 + ff, None, None)
                        else:
                            if color(q) != c:
                                yield (s, rr * 8 + ff, None, None)
                            break
                        rr += dr
                        ff += df

    def make(self, m):
        frm, to, promo, flag = m
        n = self.copy()
        p = n.b[frm]
        c = color(p)
        cap = n.b[to]
        n.b[to] = p
        n.b[frm] = None
        if flag == "ep":
            n.b[to + (-8 if c == "w" else 8)] = None
        if promo:
            n.b[to] = promo if c == "w" else promo.lower()
        if flag == "ck":
            n.b[to - 1] = n.b[to + 1]
            n.b[to + 1] = None
        if flag == "cq":
            n.b[to + 1] = n.b[to - 2]
            n.b[to - 2] = None
        n.ep = (frm + to) // 2 if flag == "dp" else None
        if p == "K":
            n.castle -= {"K", "Q"}
        if p == "k":
            n.castle -= {"k", "q"}
        for sq, ch in ((0, "Q"), (7, "K"), (56, "q"), (63, "k")):
            if frm == sq or to == sq:
                n.castle.discard(ch)
        n.half = 0 if (p.upper() == "P" or cap) else n.half + 1
        if c == "b":
            n.full += 1
        n.turn = opp(c)
        return n

    def legal(self):
        out = []
        c = self.turn
        for m in self.pseudo():
            n = self.make(m)
            if not n.in_check(c):
                out.append(m)
        return out

    def is_mate(self):
        return self.in_check(self.turn) and not self.legal()

    def is_stalemate(self):
        return (not self.in_check(self.turn)) and not self.legal()

    # ---------- SAN ----------
    def parse_san(self, san):
        s = san.strip().replace("0-0-0", "O-O-O").replace("0-0", "O-O")
        s = re.sub(r"[+#!?]+$", "", s).replace("e.p.", "").strip()
        s = s.replace("−", "-")
        legal = self.legal()
        if s in ("O-O", "O-O-O"):
            fl = "ck" if s == "O-O" else "cq"
            for m in legal:
                if m[3] == fl:
                    return m
            raise ValueError("illegal castle " + san)
        mt = re.match(r"^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([NBRQ]))?$", s)
        if not mt:
            raise ValueError("unparseable " + san)
        pc, ff, rr, dest, promo = mt.groups()
        pc = pc or "P"
        to = sqidx(dest)
        cands = []
        for m in legal:
            if m[1] != to:
                continue
            if self.b[m[0]].upper() != pc:
                continue
            if (m[2] or None) != (promo or None):
                continue
            if ff and FILES[m[0] % 8] != ff:
                continue
            if rr and str(m[0] // 8 + 1) != rr:
                continue
            cands.append(m)
        if len(cands) == 1:
            return cands[0]
        if not cands:
            raise ValueError("illegal move " + san)
        raise ValueError("ambiguous move " + san)

    def to_san(self, m):
        frm, to, promo, flag = m
        p = self.b[frm]
        t = p.upper()
        if flag == "ck":
            base = "O-O"
        elif flag == "cq":
            base = "O-O-O"
        else:
            cap = self.b[to] is not None or flag == "ep"
            if t == "P":
                base = (FILES[frm % 8] + "x" if cap else "") + sqname(to)
                if promo:
                    base += "=" + promo
            else:
                dis = ""
                others = [x for x in self.legal() if x[1] == to and x[0] != frm
                          and self.b[x[0]] == p]
                if others:
                    if all(o[0] % 8 != frm % 8 for o in others):
                        dis = FILES[frm % 8]
                    elif all(o[0] // 8 != frm // 8 for o in others):
                        dis = str(frm // 8 + 1)
                    else:
                        dis = sqname(frm)
                base = t + dis + ("x" if cap else "") + sqname(to)
        n = self.make(m)
        if n.is_mate():
            base += "#"
        elif n.in_check(n.turn):
            base += "+"
        return base

    def fen(self):
        rows = []
        for r in range(7, -1, -1):
            row, e = "", 0
            for f in range(8):
                p = self.b[r * 8 + f]
                if p is None:
                    e += 1
                else:
                    row += (str(e) if e else "") + p
                    e = 0
            row += str(e) if e else ""
            rows.append(row)
        cs = "".join(x for x in "KQkq" if x in self.castle) or "-"
        ep = sqname(self.ep) if self.ep is not None else "-"
        return "/".join(rows) + f" {self.turn} {cs} {ep} {self.half} {self.full}"

    # ---------- material / SEE ----------
    def material(self):
        w = sum(VAL[p] for p in self.b if p and p.isupper() and p != "K")
        bl = sum(VAL[p.upper()] for p in self.b if p and p.islower() and p != "k")
        return w, bl

    def see(self, frm, to):
        """static exchange value (in pawns) of capturing on `to` with piece on frm."""
        b = self.b[:]
        mover = b[frm]
        side = color(mover)
        target = b[to]
        gain = [VAL[target.upper()] if target else 0]
        att_val = VAL[mover.upper()]
        b[frm] = None
        # occupant of `to` after first capture is mover; we model by leaving b[to] as mover
        b[to] = mover
        d = 0
        side = opp(side)
        while True:
            d += 1
            gain.append(att_val - gain[d - 1])
            if max(-gain[d - 1], gain[d]) < 0:
                break
            # least valuable attacker for `side`
            best, bs = None, None
            for a in self.attackers(to, side, board=b):
                v = VAL[b[a].upper()]
                if best is None or v < best:
                    best, bs = v, a
            if bs is None:
                break
            att_val = best
            b[bs] = None
            side = opp(side)
        while d > 1:
            d -= 1
            gain[d - 1] = -max(-gain[d - 1], gain[d])
        return gain[0]

    def en_prise(self, col):
        """own (non-king) pieces of `col` that opponent can win material on, per SEE.
        returns list of (square, piece, net_loss)."""
        out = []
        opp_c = opp(col)
        for s in range(64):
            p = self.b[s]
            if p is None or color(p) != col or p == ("K" if col == "w" else "k"):
                continue
            best = 0
            for a in self.attackers(s, opp_c):
                # legality (pins) ignored; use see from attacker square
                g = self.see(a, s)
                best = max(best, g)
            if best > 0:
                out.append((s, p, best))
        return out


def replay(sans, start=None):
    """Replay a SAN list. Returns dict(ok, error_ply, error, plies=[...]).
    Each ply: n (1-based ply), move_no, side, san (as given), canon (normalized SAN),
    fen_before, fen_after, captured, check, mate, material (w,b after)."""
    pos = start or Pos()
    plies = []
    for i, san in enumerate(sans):
        try:
            m = pos.parse_san(san)
        except ValueError as e:
            return {"ok": False, "error_ply": i + 1, "error": str(e), "plies": plies,
                    "fen_at_error": pos.fen(), "legal_here": [pos.to_san(x) for x in pos.legal()]}
        canon = pos.to_san(m)
        cap = pos.b[m[1]]
        if m[3] == "ep":
            cap = "p" if pos.turn == "w" else "P"
        n = pos.make(m)
        plies.append({
            "n": i + 1, "move_no": pos.full, "side": pos.turn, "san": san, "canon": canon,
            "frm": sqname(m[0]), "to": sqname(m[1]), "piece": pos.b[m[0]],
            "fen_before": pos.fen(), "fen_after": n.fen(), "captured": cap,
            "check": n.in_check(n.turn), "mate": n.is_mate(), "material": n.material(),
        })
        pos = n
    return {"ok": True, "plies": plies, "final_fen": pos.fen(), "final_pos": pos}


def diagnose(sans):
    """Per-ply diagnostics for the side that just moved. Returns list of dicts."""
    r = replay(sans)
    if not r["ok"]:
        return r, []
    out = []
    pos = Pos()
    for pl in r["plies"]:
        side = pl["side"]
        before = {(s, p): g for s, p, g in pos.en_prise(side)}
        m = pos.parse_san(pl["san"])
        n = pos.make(m)
        after = {(s, p): g for s, p, g in n.en_prise(side)}
        opp_c = opp(side)
        # pieces that were en prise before and still are (same piece, possibly moved)
        moved_to = m[1]
        unresolved = []
        for (s, p), g in before.items():
            ns = moved_to if s == m[0] else s
            if (ns, p) in after:
                unresolved.append({"piece": p, "sq": sqname(ns), "loss": after[(ns, p)]})
        newly = [{"piece": p, "sq": sqname(s), "loss": g} for (s, p), g in after.items()
                 if not any(((s if s != moved_to else m[0]), p) == k for k in before)
                 and not any(u["sq"] == sqname(s) for u in unresolved)]
        # missed mate-in-1 / big capture
        missed_mate = None
        best_cap = (0, None)
        for lm in pos.legal():
            nn = pos.make(lm)
            if nn.is_mate() and lm != m:
                missed_mate = pos.to_san(lm)
            if pos.b[lm[1]] is not None and lm != m:
                g = pos.see(lm[0], lm[1])
                if g > best_cap[0]:
                    best_cap = (g, pos.to_san(lm))
        played_mate = n.is_mate()
        # can opponent mate in 1 after this move (mover blundered into mate)?
        allows_mate = None
        if not played_mate:
            for om in n.legal():
                if n.make(om).is_mate():
                    allows_mate = n.to_san(om)
                    break
        out.append({"n": pl["n"], "side": side, "san": pl["canon"], "unresolved": unresolved,
                    "newly_hanging": newly, "missed_mate": missed_mate if not played_mate else None,
                    "missed_capture": {"gain": best_cap[0], "san": best_cap[1]} if best_cap[0] >= 3 else None,
                    "allows_mate_in_1": allows_mate})
        pos = n
    return r, out


if __name__ == "__main__":
    # self-tests
    # 1) perft from start position
    def perft(p, d):
        if d == 0:
            return 1
        return sum(perft(p.make(m), d - 1) for m in p.legal())
    p = Pos()
    assert perft(p, 1) == 20 and perft(p, 2) == 400 and perft(p, 3) == 8902, "perft fail"
    print("perft(1..3) ok:", perft(p, 1), perft(p, 2), perft(p, 3))
    print("perft(4) =", perft(p, 4), "(expect 197281)")
    # 2) kiwipete perft(2) = 2039 (castling, ep, pins)
    kp = Pos()
    kp.b = [None] * 64
    rows = "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R".split("/")
    for ri, row in enumerate(rows):
        r = 7 - ri
        f = 0
        for ch in row:
            if ch.isdigit():
                f += int(ch)
            else:
                kp.b[r * 8 + f] = ch
                f += 1
    assert perft(kp, 1) == 48 and perft(kp, 2) == 2039, (perft(kp, 1), perft(kp, 2))
    print("kiwipete perft(1..2) ok: 48, 2039")
    # 3) fool's mate + known game
    r = replay("f3 e5 g4 Qh4#".split())
    assert r["ok"] and r["plies"][-1]["mate"]
    r = replay("e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7".split())
    assert r["ok"], r
    r = replay("e4 e5 Ke3".split())
    assert not r["ok"] and r["error_ply"] == 3
    print("self-tests passed")

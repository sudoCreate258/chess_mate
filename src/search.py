"""search.py: tiny material-only alpha-beta (+capture quiescence). Not an engine: use only to test concrete tactical claims."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chesslite import Pos, VAL, color
MATE = 100000
def mat(pos):
    w, b = pos.material()
    return (w - b) if pos.turn == "w" else (b - w)
def order(pos, ms):
    def key(m):
        cap = pos.b[m[1]]
        v = VAL[cap.upper()] * 10 - VAL[pos.b[m[0]].upper()] if cap else (5 if m[2] else 0)
        return -v
    return sorted(ms, key=key)
def qs(pos, alpha, beta, depth=6):
    stand = mat(pos)
    if depth == 0: return stand
    if stand >= beta: return stand
    alpha = max(alpha, stand)
    for m in order(pos, [m for m in pos.legal() if pos.b[m[1]] is not None or m[3] == "ep"]):
        s = -qs(pos.make(m), -beta, -alpha, depth - 1)
        if s >= beta: return s
        alpha = max(alpha, s)
    return alpha
def nm(pos, depth, alpha, beta, ply=0):
    ms = pos.legal()
    if not ms:
        return -(MATE - ply) if pos.in_check(pos.turn) else 0
    if depth == 0: return qs(pos, alpha, beta)
    best = -MATE
    for m in order(pos, ms):
        s = -nm(pos.make(m), depth - 1, -beta, -alpha, ply + 1)
        if s > best: best = s
        alpha = max(alpha, s)
        if alpha >= beta: break
    return best
def rank(pos, depth=3):
    """all legal moves with value (pawns, side-to-move view), sorted best first"""
    out = []
    for m in pos.legal():
        s = -nm(pos.make(m), depth - 1, -MATE, MATE, 1)
        out.append((s, pos.to_san(m)))
    out.sort(key=lambda x: -x[0])
    return out
def pos_at(sans, ply):
    """position BEFORE the 1-based ply `ply` is played"""
    from chesslite import replay
    p = Pos()
    for s in sans[:ply - 1]:
        p = p.make(p.parse_san(s))
    return p

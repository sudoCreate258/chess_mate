import sys; sys.path.insert(0,'.')
from chesslite import replay, diagnose
games = {
 "petrov_win_white": "e4 e5 Nf3 Nf6 d4 exd4 Nxd4 Nxe4 f3 Ba3 fxe4 Bb4+ c3 Bc5 Be3 Qh4+ g3 Qxe4 Qe2 O-O Nd2 Qg2 O-O-O Qxh1 Bf4 Qxh2 Qxh2 d5 Bd3 Bxd4 Qxh7#",
 "qb1_loss_black?": "e4 e5 Nf3 c5 d4 cxd4 Bc4 Nf6 Bg5 h6 Bh4 g5 Bg3 d5 O-O Nxe4 Qe2 d3 Qxd3 c6 Be5 f6 Bc3 Nxf2 Qe2+ Ne4+ Kh1 O-O Nbd2 Qe7 b4 Bd6 Nxe4 Bc7 Nxf6 Rxf6 Rfe1 Kf7 Nfxg5+ hxg5 Nxg5+ Kg6",
 "lichess_win_black": "d4 d5 e3 Nf6 f4 e6 Bd3 c6 Nf3 Nbd7 O-O Bd6 c3 O-O Qe1 b6 Bxh7+ Nxh7 Ng5 Bxg5 fxg5 Qxg5 e4 Qh5 h3 e5 Nb5 Be7 exd5 cxd4 d6 Bf6 Nc7 Bb7 Nxa8 Bxa8 Qd1 Qh7 Qa4 Qd3 Qxd7 Qc2 Qxa7 Qxg2#",
}
for k,v in games.items():
    s=v.split()
    r,d = diagnose(s)
    print(k, "ok" if r["ok"] else ("FAIL ply %d %s"%(r["error_ply"],r["error"])), len(s))
    if r["ok"]:
        for x in d:
            flags=[]
            if x["unresolved"]: flags.append("UNRESOLVED %s"%x["unresolved"])
            if x["newly_hanging"]: flags.append("HANGS %s"%x["newly_hanging"])
            if x["missed_mate"]: flags.append("MISSED MATE %s"%x["missed_mate"])
            if x["allows_mate_in_1"]: flags.append("ALLOWS MATE %s"%x["allows_mate_in_1"])
            if flags: print("  ply",x["n"],x["side"],x["san"],"|"," ; ".join(flags))
    else:
        print("  at", r["fen_at_error"]); print("  legal:", r["legal_here"][:30])

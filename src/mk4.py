import json
A="/mnt/user-data/attachments/6afe1bd0-763d-53f1-b60f-ada629baa973/"
def S(s):
    import re
    return [t for t in re.sub(r'\d+\.','',s).split()]
g={}
g1="e4 e5 Nf3 d6 d4 Nc6 Bb5 Bd7 O-O Nf6 Re1 Be7 Nbd2 O-O Qe2 a6 Ba4 b5 Bb3 d5 c4 Nb4 a3 Nc6 exd5 Nxd4 Qd3 Qb8 Nxd4 exd4 Bc2 Bc5 Qxh7+ Nxh7 Re5 Re8 Nf3 Rxe5 Nxe5 Qe8 Bxh7+ Kxh7 Nf3 Bg4 Ng5+ Kg8 Bd2 bxc4 Re1 Qb5 b4 Qa4 bxc5 Qc2 Rc1 Qxd2 Rf1 Be2 Ra1 Qxg5 Rb1 d3 d6 d2 dxc7 d1=Q+ Rxd1 Bxd1 g3 c3 h4 Qg4 c6 c2 f3 Qh3 g4 c1=Q h5 Bxf3+ Kf2 Bxg4"
g2="d3 d5 Bf4 Nc6 Nf3 f6 e4 e6 d4 Nge7 Na3 a5 Qd3 Nb4 Qe2 Nec6 Qb5 Bd7 Qxb7 Rb8 Qa6 Nxa6 Bxa6 dxe4 Nh4 g5 Bg3 Nb4 O-O Nxa6 Rfe1 Bc6"
g3="e4 c5 f4 Nf6 Nc3 Qc7 d3 d6 Be3 Bg4 Qc1 Nc6 h3 Nh5 hxg4 Ng3 Nd5 Qa5+ b4 Nxb4 Qd2 O-O-O Rh5 g6 Rh3 e6 c3 Nxa2 Qxa2 b6 d4 exd5 Ba6+ Kb8 Bd2 Nxe4 Ne2 Nxd2 Qxd2 Qxa1+ Qc1 Qxa6 g5 Re8 Qb2 Bg7 Rf3 Rxe4 f5 Rhe8 f6 Rxe2+ Kd1 Rxb2 fxg7 Qa1#"
g4="d4 d5 Nc3 Nf6 Bg5 c6 f4 h6 Bh4 e6 Nf3 Bb4 a3 Bxc3+ bxc3 Rg8 e3 Qc7 g3 c5 Qb1 cxd4 Nxd4 a5 Nb5 Qxc3+ Nxc3 b6 f5 Ba6 Nb5 Ne4 Bd3 Nc3 Qb2 Nxb5 Bxb5+ Bxb5 Qxb5+ Kf8 Rb1 g5 Qxb6 gxh4 Qd8+ Kg7 f6+ Kg6 Qxg8+ Kxf6 Rf1+ Ke7 Rb7+ Nd7 Qxf7+ Kd6 Qxd7+ Kc5 Rb5+ Kc4 Qb7 Rd8 Rxa5 d4 Qb4#"
base=dict(opponent=None,evals_seen=[],platform_annotations=[],user_marks=[],variations_seen=[],overlay_text=None,uncertain=[],not_a_game=False,time_control=None)
def w(i,**k):
    d=dict(base);d.update(k);d["id"]="chunk4_%02d"%i
    json.dump(d,open("chunk4_%02d.json"%i,"w"),indent=1)
w(1,source_images=[A+"da0e9afd-1000019690.jpg",A+"9d360330-1000019692.jpg",A+"0d8b6f6b-1000019694.jpg"],platform="chess.com",opening_name="Ruy López Opening: Berlin, Improved Steinitz Defense",user_color="w",color_evidence="a1 bottom-left, files a..h left-to-right",user_result="unknown",result_evidence="Board shown at 40...Bxf3+ with eval -M1 (engine line 41.Kf2 Qg2#); move list continues 41.Kf2 Bxg4, no result text",san=S(g1),complete=False,
 evals_seen=[{"ply":80,"eval":"-M1","note":"engine line shown: 41.Kf2 Qg2#"}],
 uncertain=[{"ply":36,"reason":"printed Re8 (only Rf8 can legally go there)"},{"ply":81,"reason":"41.Kf2 Bxg4 appear after highlighted 40...Bxf3+; unclear if played or end of visible list"}])
w(2,source_images=[A+"c6033fb6-1000019794.jpg"],platform="chess.com",opening_name="Mieses Opening",user_color="b",color_evidence="board flipped: files read h..a along bottom, rank 1 at top",user_result="unknown",result_evidence="none; eval -4.91 (black better) at 16...Bc6",san=S(g2),complete=False,
 evals_seen=[{"ply":32,"eval":"-4.91","note":"engine line 17.Rxe4 Bxe4 18.Nf3 Rxb2 19.Nc4 ..."},{"ply":32,"eval":"-4.93","note":"engine line 17.N?g6 Bxa3 18.b3 Rb4 19.Rxe4 Bxe4"}],
 uncertain=[{"ply":32,"reason":"list ends at highlighted 16...Bc6; later moves not visible in chunk"}])
w(3,source_images=[A+"b1cb4db1-1000019800.jpg",A+"0fe230eb-1000019802.jpg"],platform="chess.com",opening_name=None,user_color="w",color_evidence="a1 bottom-left, files a..h left-to-right",user_result="loss",result_evidence="last move 28...Qa1# by black",san=S(g3),complete=True,
 platform_annotations=[{"ply":None,"text":"Move text colored on screen (meaning not shown): blue hxg4 (ply 16); orange b4 (19), Nxa2 (28), b6 (30), Kb8 (34), Bd2(35), Nxe4(36); red Qd2 (21), O-O-O (22), Rh5(23), Ne2(37), Qxd2(39); cyan c3 (27)"}])
w(4,source_images=[A+"3ce29b48-1000019863.jpg",A+"77146a04-1000019865.jpg"],platform="chess.com",opening_name=None,user_color="w",color_evidence="a1 bottom-left, files a..h left-to-right",user_result="win",result_evidence="last move 33.Qb4# by white",san=S(g4),complete=True)
json.dump(dict(id="chunk4_05",source_images=[A+x for x in ["4de605b7-1000019729.jpg","f515ffdb-1000019731.jpg","d2b82b2d-1000019733.jpg","07b29eb7-1000019735.jpg","9efa74d1-1000019737.jpg","4f8d4218-1000019739.jpg"]],not_a_game=True,overlay_text="Co-Star astrology app, Oct 01 2026: 'Begin again.' Gemini Mercury conjunct Moon (0 deg); 'Right now the Moon is pushing you to start fresh'; Lesson: demolish routine, rebuild from total destruction."),open("chunk4_05.json","w"),indent=1)

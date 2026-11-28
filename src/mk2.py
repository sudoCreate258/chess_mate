import json
A="/mnt/user-data/attachments/6afe1bd0-763d-53f1-b60f-ada629baa973/"
def s(x): return x.split()
G=[]
def add(**k):
    d=dict(platform="chess.com",time_control=None,opening_name=None,opponent=None,evals_seen=[],platform_annotations=[],user_marks=[],variations_seen=[],overlay_text=None,uncertain=[],not_a_game=False,complete=True)
    d.update(k); G.append(d)
flip="Board labels along bottom read h g f e d c b a (rank 1 at top) => flipped => user is BLACK"
add(source_images=[A+"aa1cef5c-1000002631.jpg"],opening_name="King's Pawn Opening: Napoleon Attack",user_color="b",color_evidence=flip,
 san=s("e4 e5 Qf3 Nc6 Bc4 Nh6 Ne2 f5 exf5 Ne7 g4 c5 g5 d5 Bb5+ Nc6 gxh6 e4 Qf4 Bd6 Qg4 g5 Ng3 Bd7 d3 Ne5 Qh5+ Nf7 a4 Qe7 dxe4 O-O-O h4 Bc7 Bxg5 Rhe8 Bxe7 Rxe7 f6 Rf8 fxe7 Rg8 Qxf7 Be8 Qxg8 Ba5+ Nd2 d4 Qxe8+ Bd8 Qd7+ Kb8 Qxd8#".replace("Ne7 g4","Ne7 g4")),
 user_result="loss",result_evidence="last move 27.Qxd8# by White; user is Black",
 evals_seen=[{"ply":18,"eval":"+4.94","note":"10.Qh5+ g6 11.fxg6 hxg6 ..."},{"ply":18,"eval":"+4.21","note":"10.hxg7 Bxg7 11.Qh5+ ..."}],
 user_marks=[{"from":"e4","to":"f3","color":"red","note":"arrow at ply 18 position (pawn takes queen)"},{"from":"g1","to":"e2","color":"blue","note":"approx, blue hand-drawn line"},{"from":"g1","to":"f2","color":"blue","note":"approx, second blue line"}],
 uncertain=[{"ply":0,"reason":"board shown at 9...e4 (ply 18); blue line squares approximate"}])
add(source_images=[A+"0fdf4ddb-1000002645.jpg",A+"df01202e-1000002647.jpg"],opening_name="King's Pawn Opening: Wayward Queen Attack",user_color="b",color_evidence=flip,
 san=s("e4 e5 Qh5 Nh6 Bc4 d6 d3 Be7 Bxh6 g6 Qf3 Qd7 Qxf7+ Kd8 Nh3 c6 Ng5 d5 Qg7 Re8 exd5 b5 Nf7+ Kc7 Qxe5+ Kb6 dxc6 Bb4+ c3 Rxe5+ Nxe5 Qxd3 Bxd3 Bc5 Nd7+ Bxd7 cxd7 Nxd7 O-O Ne5 Rd1 Ng4 Be3 Nxe3 fxe3 Bxe3+ Kh1 Re8 Re1 g5 Nd2 h5 Nf3 g4 Ng5 g3 Bg6 h4 Bxe8 h3 Nxh3 Bf2 Nxf2 gxf2 Re6+"),
 user_result="unknown",result_evidence="list ends 33.Re6+ with no result shown",
 evals_seen=[{"ply":5,"eval":"+0.18","note":"3...Nc6 4.d3 g6 5.Qg5 ..."},{"ply":5,"eval":"+0.29","note":"3...d6 4.d3 g6 5.Qf3 Qe7 ..."},{"ply":7,"eval":"+0.30","note":"4...Bg4 5.Qg5 Qxg5 ..."},{"ply":7,"eval":"+0.31","note":"4...g6 5.Qf3 Qe7 ..."}],
 user_marks=[{"from":"f7","to":"f6","color":"red","note":"arrow at ply 5 position"},{"from":"g7","to":"g6","color":"red","note":"arrow at ply 7 position"}],
 variations_seen=["4...g6 (empty variation marker)"],
 uncertain=[{"ply":0,"reason":"result not shown; game may continue past 33.Re6+"}])
add(source_images=[A+"59f10339-1000002653.png",A+"000ac24b-1000002654.png"],opening_name="Queen's Pawn Opening: Polish Defense",user_color="w",color_evidence="Board a..h along bottom, white at bottom => White",
 san=s("d4 b5 e4 Nc6 c3 Nf6 f3 b4 c4 g6 Be3 Ba6 b3 Na5 Nd2 c5 dxc5 e5 Ne2 d5 g4 dxc4 bxc4 Nxc4 Qa4+ Qd7 Qd1 Nxe3 Qb3 Bxc5 Bh3 Bd4 Rb1 Rc8 Rg1 Qb5 g5 Qxe2#"),
 user_result="loss",result_evidence="last move 19...Qxe2# by Black; user White",
 evals_seen=[{"ply":28,"eval":"-5.09","note":"14.Qd1 position; lines 14...Nxe3 15.Qc1.. / 14...Nb2 15.Qb3 .."},{"ply":0,"eval":"+0.32","note":"start position lines 1.e4 e6 / 1.d4 Nf6"}],
 uncertain=[])
add(source_images=[A+"3408c4a0-1000002655.png"],opening_name="Starting Position",user_color="b",color_evidence=flip+" (labels h..a at bottom)",
 san=s("e4 e5 Qh5 Nc6 d4 g6 Qg4 Nf6 Qf3 Nxd4 Qg4 Nxg4"),user_result="unknown",result_evidence="none shown; Black wins queen but no result",
 overlay_text="I know what happens here.",
 evals_seen=[{"ply":0,"eval":"+0.32","note":"start lines 1.e4 e6 / 1.d4 Nf6"}])
add(source_images=[A+"f93998e7-1000002674.png"],platform="lichess",time_control="15+10",opening_name="C43 Petrov's Defense: Modern Attack",opponent="lucky326",user_color="w",color_evidence="lichess; amirdalv13 at bottom, white pieces at bottom",
 san=s("e4 e5 Nf3 Nf6 d4 exd4 Nxd4 Nxe4 f3 Ba3 fxe4 Bb4+ c3 Bc5 Be3 Qh4+ g3 Qxe4 Qe2 O-O Nd2 Qg2 O-O-O Qxh1 Bf4 Qxh2 Qxh2 d5 Bd3 Bxd4 Qxh7#"),
 user_result="win",result_evidence="last move 16.Qxh7# by White; user White")
add(source_images=[A+"8ddd36f8-1000019157.jpg",A+"f5c0c900-1000019159.jpg"],opening_name="Englund Gambit Declined: Reversed French Variation",user_color="b",color_evidence=flip,
 san=s("e3 e5 d4 f6 Nf3 d5 Nc3 Ne7 Bb5+ c6 Bd3 g6 dxe5 fxe5 Nxe5 Bg7 f4 Na6 e4 d4 Na4 c5 f5 O-O Bg5 Qa5+ c3 dxc3 Bxe7 cxb2+ Qd2 bxa1=Q+ Kf2 Qxd2+ Kg3 Bxe5+ Kg4 Bxf5+ Kf3 Qxd3+ Kf2 Bg3+ hxg3 Bxe4+ Bf6 Rxf6#"),
 user_result="win",result_evidence="last move 23...Rxf6# by Black, banner 0-1; user Black",
 evals_seen=[{"ply":0,"eval":"0-1","note":"result banner shown instead of eval"}])
add(source_images=[A+"d6f47163-1000019396.jpg",A+"9f04a95e-1000019398.jpg",A+"2c0cae67-1000019400.jpg"],opening_name="King's Pawn Opening: Leonardis Variation",user_color="b",color_evidence=flip,
 san=s("e4 e5 d3 Nf6 Nf3 c6 Nc3 Bd6 Bg5 c5 Be2 O-O O-O Nc6 Qd2 b6 Nb5 Nd4 Nxd6 Ba6 Nf5 Ng4 Nxe5 Nxe5 c3 f6 cxd4 Nc6 dxc5 Qb8 cxb6 g6 Bxf6 Rxf6 Qg5 Rf7 Bg4 Ne5 Nh6+ Kg7 Nxf7 Nxf7 Qa5 axb6 Bxd7 Ra7 Qc3+ Kh6 Qf6 Bxd3 Rfd1 Bxe4 Qxf7 Ra4 f3 Bd5 Qf4+ Rxf4 Rxd5"),
 user_result="unknown",result_evidence="list ends 30.Rxd5, eval -0.18",
 platform_annotations=[{"ply":46,"text":"Ra7 is a miss: You had an opportunity to capture a free queen. (+4.78)"}],
 evals_seen=[{"ply":59,"eval":"-0.18","note":"30... lines (position after 30.Rxd5)"},{"ply":59,"eval":"-0.15","note":"second line"},{"ply":46,"eval":"+4.78","note":"after 23...Ra7 miss"}],
 user_marks=[{"from":"b6","to":"a5","color":"green","note":"engine best-move arrow bxa5 in Game Review at ply 46"}],
 uncertain=[{"ply":0,"reason":"colored move text in analysis (orange/red/blue) are classification marks, ignored"}])
add(source_images=[A+"8304bca3-1000019445.jpg",A+"714f35d5-1000019447.jpg"],opening_name="Queen's Pawn Opening: Chigorin Variation",user_color="w",color_evidence="Board a..h along bottom, rank 1 at bottom => White",
 san=s("d4 d5 Nc3 Be6 e4 Nf6 f3 Nc6 Nge2 b5 Be3 g6 a3 Rb8 h3 Nh5 Qb1 b4 Nf4 bxc3 Bb5 Rxb5 O-O Qb8 exd5 Rxb2 Qc1 Ng3 Rd1 Ne2+ Nxe2 Bxd5 Nxc3 Be6 Qd2 Bg7 d5 Nb4 dxe6 Nxc2 Qd7+ Kf8 Qd8+ Qxd8 Rxd8#"),
 user_result="win",result_evidence="23.Rxd8# by White, banner 1-0; user White")
for i,g in enumerate(G,1):
    g["id"]="chunk2_%02d"%i
    json.dump(g,open("/tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/raw/chunk2/chunk2_%02d.json"%i,"w"),indent=1)

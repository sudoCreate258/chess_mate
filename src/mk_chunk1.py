import json,re
A="/mnt/user-data/attachments/6afe1bd0-763d-53f1-b60f-ada629baa973/"
def toks(s):
    out=[]
    for t in s.split():
        if re.fullmatch(r"\d+\.",t): continue
        out.append(t)
    return out
g1="""1. e4 e5 2. Nf3 Qf6 3. d3 Bc5 4. Nbd2 d6 5. c4 Nc6 6. b3 Bg4 7. Bb2 Nd4 8. h3 Bh5 9. g4 Bg6 10. g5 Qf4 11. Nb1 f6 12. h4 fxg5 13. hxg5 Kd7 14. Bc3 Nxf3+ 15. Ke2 Nxg5 16. Bh3+ Nxh3 17. Rxh3 Bxf2 18. Bd2 Qg4+ 19. Rf3 Bh4 20. Qh1 Rf8 21. Qf1 Nh6 22. Nc3 Rxf6 23. Re1 Rhf8 24. Kd1 Rxf3 25. Qe2 d5 26. Rh1 dxe4 27. dxe4 R8f4 28. c5 Bxe4 29. Qb5+ c6 30. Qxb7+ Ke6 31. Qc8+ Kf6 32. Qxc6+ Bxc6 33. Ne2 Qg2 34. Nxf4 exf4 35. Bc3+ Rxc3 36. Re1 Rxc5 37. b4 Rd5+ 38. Kc1 Rb5 39. a3 Bxe1 40. Kd1 Bc3 41. Kc1 Qa2"""
g2="""1. e4 e5 2. Nf3 d6 3. d4 exd4 4. Nxd4 c5 5. Nb5 a6 6. Bg5 f6 7. N5c3 fxg5 8. g4 h6 9. Nd2 Be6 10. Qe2 Qd7 11. O-O-O Bxg4 12. f3 Be6 13. Nc4 Qd8 14. Re1 Bxc4 15. Qxc4 Nd7 16. Qe6+ Qe7 17. Qd5 Rb8 18. Bc4 Ngf6 19. Qf5 Ne5 20. Nd5 Nxd5 21. exd5 Qf6 22. Qe4 Be7 23. Rhf1 O-O 24. f4 Nxc4 25. Qxc4 Rbe8 26. Rg1 Qxf4+ 27. Qxf4 gxf4 28. Re6 Bg5 29. Rxh6 gxh6 30. h4 f3+ 31. hxg5 hxg5 32. Rxg5+ Kh7 33. Rh5+ Kg6 34. Rh3 f2 35. Rg3+ Kh5 36. Kd1 f1=Q+ 37. Kd2 Rf2+ 38. Kc3 Qe1+ 39. Kb3 Kh4 40. Rc3 Re5 41. Rc4+ Kg5 42. Ka4 Rxd5 43. b3 Qa1 44. Ka3 Rdd2 45. b4 Rxc2 46. bxc5 Rxc4 47. cxd6 Qh8 48. Kb3 Rh4 49. d7 Qd8 50. a4 b5 51. axb5 axb5 52. Kc3 Rh3+ 53. Kd4 Qxd7+ 54. Ke4 Rh4+ 55. Ke3 Qd2#"""
g3="""1. d4 d5 2. e3 Nf6 3. f4 e6 4. Bd3 c6 5. Nf3 Nbd7 6. O-O c5 7. c3 Bd6 8. Na3 O-O 9. Qe1 b6 10. Bxh7+ Nxh7 11. Ng5 Nxg5 12. fxg5 Qxg5 13. e4 Qh5 14. h3 e5 15. Nb5 Be7 16. exd5 cxd4 17. d6 Bf6 18. Nc7 Bb7 19. Nxa8 Bxa8 20. Qd1 Qh7 21. Qa4 Qd3 22. Qxd7 Qc2 23. Qxa7 Qxg2#"""
g4="""1. e4 e5 2. Qf3 Nc6 3. Bc4 Nh6 4. Ne2 f5 5. exf5 Ne7 6. g4 c5 7. g5 d5 8. Bb5+ Nc6 9. gxh6 e4 10. Qf4 Bd6 11. Qg4 g5 12. Ng3 Bd7 13. d3 Nce5 14. Qh5+ Nf7 15. a4 Qe7 16. dxe4 O-O-O 17. h4 Bc7 18. Bxg5 Rhe8 19. Bxe7 Rxe7 20. f6 Rf8 21. fxe7 Rg8 22. Qxf7 Be8 23. Qxg8 Ba5+ 24. Nd2 d4 25. Qxe8+ Bd8 26. Qd7+ Kb8 27. Qxd8#"""
base=dict(platform="chess.com",time_control=None,opponent=None,evals_seen=[],platform_annotations=[],user_marks=[],variations_seen=[],overlay_text=None,uncertain=[],not_a_game=False)
def w(i,**k):
    d=dict(base); d.update(k); d["id"]=f"chunk1_{i:02d}"
    json.dump(d,open(f"raw/chunk1/chunk1_{i:02d}.json","w"),indent=1)
w(1,source_images=[A+"dc1d0053-1000002599.png",A+"f39b76a3-1000002600.png",A+"eb2ea945-1000002601.png"],
 opening_name="King's Pawn Opening: King's Knight, McConnell Defense",user_color="w",
 color_evidence="a1 bottom-left, files a-h left to right along bottom, white at bottom",
 user_result="unknown",result_evidence="Last list move 41...Qa2; engine shows -M1 42.Kd1 Qd2# and -M2; game end not shown",
 san=toks(g1),complete=False,
 evals_seen=[{"ply":19,"eval":"-0.49","note":"after 10.g5; engine line 10...Bxf3+ 11.Nxf3 Qd8 12.Qd2 Bh5 13.Be2 a5 14.O-O-O Bxf3 15.Bxf3 Be7 16.d4 Bxd4; second line +0.07 10...Qe7 11.Nxd4 Bxd4 12.Nxd4 exd4 13.h4 h6 14.Bh3 hxg5 15.hxg5 Bf5 16.Bg2 Rxh1+"},
  {"ply":21,"eval":"-5.73","note":"after 11.Nb1; line 11...Bxf3+ 12.Qxf3 Qxf3 13.Rh2 f5 14.Bc3 fxe4 15.Be2 Qf4 16.Nd5 Qxh2 17.O-O-O; second -4.53 11...Qxf3 12.Qxf3 Bxf3+ 13.Kd1 Bxg5 14.f4 Be6 15.f5 Bh5+ 16.Be2 Bxe2+ 17.Kxe2"},
  {"ply":82,"eval":"-M1","note":"after 41...Qa2; 42.Kd1 Qd2#; other line -M2 42.a4 Qd2+ 43.Kb1 Rxb4#"}],
 variations_seen=["6.(d4)(g4)(g3) alternative white 6th moves shown as sidelines in image 2"],
 uncertain=[{"ply":0,"reason":"game ends after ply 82 shown; actual ending/result not on screen (white may have continued/resigned)"}])
w(2,source_images=[A+"db9c86db-1000002604.png",A+"7d2585db-1000002605.png",A+"bea6dcd1-1000002606.png",A+"f694138a-1000002606.png",A+"80abfb1b-1000002610.jpg",A+"0891590c-1000002612.jpg",A+"a5ddced4-1000002614.jpg",A+"a82644b9-1000002616.jpg",A+"e55961ae-1000002622.jpg"],
 opening_name="Philidor Defense: Exchange Variation",user_color="w",
 color_evidence="analysis boards show a-h left to right along bottom with white at bottom; chess.com live screenshots show ami... (250) at bottom with white at bottom",
 user_result="loss",result_evidence="55...Qd2# last move by black (opponent ripc... 258 per live screenshots, user at bottom is white)",
 opponent="ripc...(258)",
 san=toks(g2),complete=True,
 evals_seen=[{"ply":13,"eval":"-3.31","note":"after 7.N5c3; line 7...fxg5 8.Qd2 Nc6 9.Bc4 Bd7 10.Bxg8 Rxg8 11.Nd5 Be7 12.Nbc3 Rf8 13.O-O-O; other +0.71 7...d5 8.Bf4 d4 9.Nd5 Bd6 10.b4 Bxf4 11.Nxf4 Qd6 12.Qh5+ Kd8 13.g3 cxb4 14.Nd2"},
  {"ply":41,"eval":"-4.18","note":"after 21.exd5; line 21...g6 22.Qh3 Bg7 23.Qg3 Rf8 24.Ref1 Kd8 25.Qe1 Nc6 26.Kb1 Be5 27.Qd2; other -4.50 21...exd5 g6 22.Rxe5 gxf5 23.Rxe7+ Bxe7 24.Re1 g4 25.f4 b5 26.Bf1 Kf7 27.Bd3 Rbe8"}],
 user_marks=[{"from":"e2","to":"g2","color":"red","note":"arrow in live chess.com screenshot, position after 13.Nc4 (ply 25); user said queen to g2 could have been played at move 13"},
  {"from":"f2","to":"f3","color":"red","note":"position after 9...Be6 (ply 18); head approx f3"},
  {"from":"c1","to":"e3","color":"red","note":"position after 4...c5 (ply 8); head approx e3"},
  {"from":"c4","to":"b3","color":"red","note":"position after 15...Nd7 (ply 30); queen c4 to b3"},
  {"from":"e6","to":"d6","color":"red","note":"position after 28...Bg5 (ply 56); rook e6 toward d6 pawn"}],
 variations_seen=["analysis screens with move-1 'Starting Position' eval lines (e4 e6 / d4 Nf6) belong to a different position"],
 overlay_text="Screenshots 80abfb1b.. onward are split-screen with a Claude chat above; chat text not chess data")
w(3,source_images=[A+"2e0d2cd3-1000002623.png"],platform="lichess",time_control="15+10",
 opening_name="D00 Queen's Pawn Game",user_color="b",
 color_evidence="amirdalv13 at bottom; board flipped, files h..a left to right, rank 1 at top, black pieces at bottom",
 user_result="win",result_evidence="last move 23...Qxg2# by black; user is black",opponent="luisgaona",
 san=toks(g3),complete=True,
 evals_seen=[{"ply":0,"eval":"+0.2","note":"shown at game start of lichess list"}],
 platform_annotations=[{"ply":5,"text":"Inaccuracy. Nf3 was best (3.f4?!)"},{"ply":19,"text":"Blunder. b3 was best (10.Bxh7+??)"},{"ply":42,"text":"Blunder. Qe4 was best (21...Qd3??)"},{"ply":44,"text":"Blunder. dxc3 was best (22...Qc2??)"},{"ply":45,"text":"Checkmate is now unavoidable. Qg4 was best (23.Qxa7??)"}],
 variations_seen=["3.Nf3 c5 4.Be2 Nc6 5.O-O Bf5","10.b3 a6 11.Nb1 b5 12.Nbd2 Bb7","21...Qe4 22.Rf3 Kh8 23.Qd1 Qg6 24.cxd4","22...dxc3 23.Qg4 Qxd6 24.bxc3 Be7 25.Bg5","23.Qg4 Qe4 24.Qxe4 Bxe4 25.cxd4 exd4"],
 uncertain=[{"ply":12,"reason":"6...c5 after 4...c6 as printed; double-check glyph reading"}])
w(4,source_images=[A+"058092da-1000002629.png"],
 opening_name=None,user_color="b",
 color_evidence="board flipped: files h..a left to right along bottom, rank 1 at top, black at bottom (chess.com analysis)",
 user_result="loss",result_evidence="27.Qxd8# by white; user black per orientation",
 san=toks(g4),complete=True,overlay_text="black box overlay on board (floating video window), no text",
 uncertain=[{"ply":0,"reason":"user identity not shown on screen; orientation rule used"}],
 evals_seen=[{"ply":0,"eval":"+0.32","note":"Starting Position engine lines only (1.e4 e6 French; 1.d4 Nf6)"}])

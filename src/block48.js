  // ===== block48: the coach can put any game (uploaded ones too) into Spar, and read who is ahead =====
  (function(){
    function gameById(id){ try { window.__newgames.sync(); } catch (e) {}
      var g = (typeof GAMES !== "undefined" ? GAMES : []).filter(function(x){ return x[0] === id; })[0];
      if (!g && window.__newgames) g = window.__newgames.list().filter(function(x){ return x[0] === id; })[0];
      return g || null;
    }
    function lastUpload(){ try { window.__newgames.sync(); } catch (e) {} var L = window.__newgames ? window.__newgames.list() : []; return L[0] || null; }
    function position(a){
      a = a || {}; var t = new Chess();
      if (a.fen) { if (!t.load(a.fen)) return {error:"invalid fen"}; return {chess:t, game:null}; }
      var g = a.gameId === "latest" || (!a.gameId) ? lastUpload() : gameById(a.gameId);
      if (!g) return {error:"unknown gameId. Newest uploaded game ids: " + (window.__newgames ? window.__newgames.list().slice(0, 4).map(function(x){ return x[0] + " (" + x[1] + ")"; }).join(", ") : "none")};
      var mv = g[12].split(" "), n = a.ply == null || a.ply === "end" ? mv.length : Math.max(0, Math.min(mv.length, +a.ply));
      for (var i = 0; i < n; i++) if (!t.move(mv[i], {sloppy:true})) break;
      return {chess:t, game:g, ply:n, total:mv.length};
    }
    // set_board also knows uploaded games
    var sbt = TOOLS.filter(function(t){ return t.name === "set_board"; })[0];
    if (sbt) { var _sb = sbt.execute; sbt.execute = function(a){
      a = a || {}; if (a.gameId && !(GAMES.some(function(x){ return x[0] === a.gameId; }))) { var g = gameById(a.gameId); if (g) { try { loadGame(g, a.ply == null ? 0 : a.ply); } catch (e) {} var b = {}; for (var k in a) if (k !== "gameId" && k !== "ply") b[k] = a[k]; b.fen = B.chess.fen(); B.game = g; var r = _sb.call(this, b); B.game = g; B.idx = a.ply == null ? 0 : a.ply; B.flag = -1; renderBoard(); return r; } }
      return _sb.apply(this, arguments);
    }; }
    TOOLS.push({name:"start_spar", description:"Put a position into Spar so Mike can play it out against the engine. Give gameId (any of his games, including newly uploaded ones; use \"latest\" for the newest upload) and ply (0 = start, or \"end\" for the final position, which is where a resigned game stops), or give fen. Optional side: w or b, the colour Mike plays (default: the side to move). Use it whenever he wants to work through a game, a resigned position or a critical moment.",
      inputSchema:{type:"object",properties:{gameId:{type:"string"},ply:{type:["number","string"]},fen:{type:"string"},side:{type:"string"}}},
      execute:function(a){
        var p = position(a); if (p.error) return p;
        var t = p.chess; if (!t.moves().length) return {error:"That position is already over (" + (t.in_check() ? "checkmate" : "stalemate") + "). Pick an earlier ply."};
        try { window.__goPage(0); setScreen("spar"); } catch (e) {}
        if (B.vs) { try { stopVs(); } catch (e) {} }
        B.chess = t; B.game = null; B.flag = -1; B.last = null; B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; B.caption = "";
        var sd = document.getElementById("vsSide"); if (sd) sd.value = a && /^[wb]$/.test(a.side || "") ? a.side : "auto";
        startVs(true); B.flipped = B.vs ? B.vs.user === "b" : B.flipped; renderBoard();
        return {ok:true, fen:t.fen(), turn:t.turn() === "w" ? "white" : "black", game:p.game ? p.game[0] : null, ply:p.ply == null ? null : p.ply, plies:p.total == null ? null : p.total, you_play:B.vs ? (B.vs.user === "w" ? "white" : "black") : null};
      }});
    TOOLS.push({name:"eval_board", description:"Quick engine read of a position (a shallow search, not Stockfish): score in pawns from White's point of view and the best move found. Give fen, or gameId with ply (\"end\" for the final position). Use it to say who was ahead.",
      inputSchema:{type:"object",properties:{gameId:{type:"string"},ply:{type:["number","string"]},fen:{type:"string"}}},
      execute:function(a){
        var p = position(a || {fen:B.chess.fen()}); if (p.error) return p; var fen = p.chess.fen(), turn = p.chess.turn();
        return engineSearch(fen, 3, 0).then(function(r){ if (!r) return {error:"engine unavailable"}; var cp = r.score * (turn === "w" ? 1 : -1), m = null; try { var tm = new Chess(fen), x = tm.move({from:r.from, to:r.to, promotion:r.promotion || "q"}); m = x && x.san; } catch (e) {} return {fen:fen, turn:turn === "w" ? "white" : "black", score_pawns_white_pov:Math.round(cp) / 100, verdict:Math.abs(cp) < 60 ? "roughly equal" : cp > 0 ? "White is ahead" : "Black is ahead", best_move:m, depth:3, note:"shallow engine, tactics only to a few plies"}; });
      }});
    var _wt = wrapTurn;
    wrapTurn = function(t){ var r = _wt(t), s = "TOOLS FOR HIS GAMES: start_spar puts any game (uploaded ones too, gameId \"latest\" = newest) or a FEN into Spar from a chosen ply; eval_board gives a quick engine read of who is ahead. When he asks to work through, replay or judge a position, call them yourself instead of telling him to do it."; var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r; };
    window.__tools = TOOLS; window.__sparFrom = function(g, ply){ return TOOLS.filter(function(x){ return x.name === "start_spar"; })[0].execute({gameId:g[0], ply:ply == null ? "end" : ply}); };
  })();

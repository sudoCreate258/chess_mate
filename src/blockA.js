  // ---- Puzzle themes (heuristic detection), board colours
  var MVAL = {p:1, n:3, b:3, r:5, q:9, k:0};
  function motifsOf(p){
    var tags = [];
    try {
      var c = new Chess(p.fen), from = p.best.slice(0, 2), to = p.best.slice(2, 4), pc = c.get(from), tgt = c.get(to);
      var m = c.move({from:from, to:to, promotion:p.best[4]}); if (!m) return ["Tactic"];
      var nm = c.moves().length, chk = c.in_check();
      if (m.promotion) tags.push("Promotion");
      if (chk && !nm) {
        var kc = c.turn(), ksq = null; for (var f = 0; f < 8 && !ksq; f++) for (var r = 1; r <= 8; r++) { var q = c.get(FILES[f] + r); if (q && q.type === "k" && q.color === kc) { ksq = FILES[f] + r; break; } }
        if (ksq && (ksq[1] === "8" || ksq[1] === "1") && (m.piece === "r" || m.piece === "q") && to[1] === ksq[1]) tags.push("Back-rank mate"); else tags.push("Mate");
      } else if (chk) tags.push("Check");
      var recap = c.moves({verbose:true}).some(function(x){ return x.to === to && x.captured; });
      if (tgt && MVAL[tgt.type] >= 3 && !recap) tags.push("Hanging piece");
      else if (tgt && MVAL[tgt.type] >= MVAL[pc.type] + 2 && recap) tags.push("Wins the exchange");
      try {
        var f2 = p.fen.split(" "); var c2 = new Chess(c.fen().split(" ").map(function(x, i){ return i === 1 ? (x === "w" ? "b" : "w") : (i === 3 ? "-" : x); }).join(" "));
        var tg = {}; c2.moves({square:to, verbose:true}).forEach(function(x){ if (x.captured && MVAL[x.captured] >= 3) tg[x.to] = 1; });
        var n = Object.keys(tg).length + (chk ? 1 : 0); if (n >= 2 && !m.promotion) tags.push("Fork");
      } catch (e) {}
      if (!tgt && !chk && !m.promotion) tags.push("Quiet move");
      var cnt = 0; for (var i = 0; i < 64; i++) { var q2 = c.get(FILES[i % 8] + (Math.floor(i / 8) + 1)); if (q2 && q2.type !== "p" && q2.type !== "k") cnt++; }
      if (cnt <= 4) tags.push("Endgame");
    } catch (e) {}
    return tags.length ? tags : ["Tactic"];
  }
  PUZZLES.forEach(function(p){ p.tags = motifsOf(p); });
  (function(){
    var seen = {}; PUZZLES.forEach(function(p){ p.tags.forEach(function(t){ seen[t] = (seen[t] || 0) + 1; }); });
    var f = document.getElementById("pzFilter"); Object.keys(seen).sort(function(a, b){ return seen[b] - seen[a]; }).forEach(function(t){ var o = document.createElement("option"); o.value = "m:" + t; o.textContent = t + " (" + seen[t] + ")"; f.appendChild(o); });
  })();
  var _startPuzzle2 = startPuzzle;
  startPuzzle = function(p){ _startPuzzle2(p); if (p && p.tags) { pzTitle.textContent = "Puzzle · " + p.tags.join(" · ") + (p.theme === "your-blunder" ? " · missed in your game, move " + p.move : ""); } };
  var BTHEMES = {
    hud:{n:"Dark HUD", sqL:"#8fa3b8", sqD:"#3a4a5c", hl:"rgba(94,205,185,.55)", flag:"rgba(236,98,98,.75)"},
    classic:{n:"Classic wood", sqL:"#e6dcc4", sqD:"#a98f66", hl:"rgba(168,116,26,.55)", flag:"rgba(179,54,31,.7)"},
    green:{n:"Green", sqL:"#eeeed2", sqD:"#769656", hl:"rgba(255,214,10,.5)", flag:"rgba(220,60,40,.7)"},
    slate:{n:"Slate", sqL:"#dfe6ec", sqD:"#6d8196", hl:"rgba(240,170,40,.55)", flag:"rgba(220,60,40,.7)"}
  };
  var tColour = document.getElementById("tColour");
  Object.keys(BTHEMES).forEach(function(k){ var o = document.createElement("option"); o.value = k; o.textContent = BTHEMES[k].n; tColour.appendChild(o); });
  function applyBoardTheme(k){ var t = BTHEMES[k] || BTHEMES.hud, st = document.documentElement.style; st.setProperty("--sqL", t.sqL); st.setProperty("--sqD", t.sqD); st.setProperty("--hl", t.hl); st.setProperty("--flag", t.flag); try { localStorage.setItem("twincoach-bt", k); } catch (e) {} if (typeof renderBoard === "function") renderBoard(); }
  var btSaved = "hud"; try { btSaved = localStorage.getItem("twincoach-bt") || "hud"; } catch (e) {}
  tColour.value = BTHEMES[btSaved] ? btSaved : "hud"; applyBoardTheme(tColour.value);
  tColour.addEventListener("change", function(){ applyBoardTheme(tColour.value); if (typeof sgBoardEl !== "undefined" && !sgBoardEl.hasAttribute("hidden")) {} });

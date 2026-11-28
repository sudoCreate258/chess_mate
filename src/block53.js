  // ===== block53: the board opens on your latest game's last position; the coach knows how your opponents play =====
  (function(){
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    // ---- 1. the most recent game, last position, on the board at start
    function latest(){ try { var L = window.__newgames && window.__newgames.list(); if (L && L.length) return L[0]; } catch (e) {} var G = typeof GAMES !== "undefined" ? GAMES.slice().sort(function(a, b){ return a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0; }) : []; return G[0] || null; }
    var done = false;
    function showLatest(){
      if (done) return; if (B.vs || (typeof P === "object" && P.cur && !P.solved && screen === "puzzles") || B.game) { done = true; return; }
      var g = latest(); if (!g || !g[12]) return; done = true;
      try { B.game = g; B.flag = -1; B.flipped = g[2] === "B"; B.marks = {}; B.arrows = []; B.caption = ""; loadGame(g, window.__endPly ? window.__endPly(g) : g[12].split(" ").length); B.caption = "Your latest game, " + g[1] + ": the position before the end. Step with the arrows, or tap Finish."; renderBoard(); } catch (e) {}
    }
    setTimeout(showLatest, 2400); setTimeout(showLatest, 5000);
    // ---- 2. opponent profiles for the coach brief
    function find(name){ var n = String(name || "").toLowerCase().replace(/\s*\(.*$/, "").trim(); if (!n) return null; var L = window.__OPPS || []; for (var i = 0; i < L.length; i++) if (String(L[i].name || "").toLowerCase() === n) return L[i]; return null; }
    function profile(name){
      var n = String(name || "").replace(/\s*\(.*$/, "").trim(); if (!n) return ""; var o = find(n), bits = [], mine = lj("twincoach-ingames", []).filter(function(x){ return x && x.opp && String(x.opp).toLowerCase() === n.toLowerCase(); });
      if (o) {
        var we = o.winEnds || {}, best = "", bn = 0; ["mate", "resign", "time"].forEach(function(k){ if ((we[k] || 0) > bn) { bn = we[k]; best = k; } });
        if (best) bits.push("wins mostly by " + ({mate:"checkmate (a mating attacker)", resign:"resignation (a grinder)", time:"the clock (a flagger)"}[best]));
        var ops = []; ["w", "b"].forEach(function(c){ ((o.openings && o.openings[c]) || []).slice(0, 2).forEach(function(x){ ops.push(String(x.o).slice(0, 40) + " as " + (c === "w" ? "White" : "Black")); }); }); if (ops.length) bits.push("favourite openings: " + ops.join("; "));
        if (o.pace && o.pace.fastPct != null) bits.push(Math.round(o.pace.fastPct) + "% of their moves are fast");
        if (o.vsMe) bits.push("record against him " + (o.vsMe.w || 0) + "W-" + (o.vsMe.l || 0) + "L");
      }
      if (mine.length) { var w = mine.filter(function(x){ return x.res === "W"; }).length, l = mine.filter(function(x){ return x.res === "L"; }).length, pl = Math.round(mine.reduce(function(s, x){ return s + (x.plies || 0); }, 0) / mine.length / 2); bits.push("in his uploaded games: " + w + "W-" + l + "L, about " + pl + " moves a game, ended by " + mine.slice(-3).map(function(x){ return x.why || "?"; }).join(" / ")); }
      return bits.length ? n + (o && o.rating ? " (" + o.rating + ")" : "") + ": " + bits.join("; ") : n + ": no style data beyond the game itself";
    }
    var _wt = wrapTurn;
    wrapTurn = function(t){
      var r = _wt(t), names = [];
      try { if (B.vs && B.vs.name) names.push(B.vs.name); if (window.__newgames) window.__newgames.list().slice(0, 3).forEach(function(g){ if (g[13]) names.push(g[13]); }); lj("twincoach-ingames", []).slice(-4).forEach(function(x){ if (x && x.opp) names.push(x.opp); }); } catch (e) {}
      var seen = {}, ps = []; names.forEach(function(n){ var k = String(n).replace(/\s*\(.*$/, "").toLowerCase(); if (k && !seen[k] && ps.length < 4) { seen[k] = 1; var p = profile(n); if (p) ps.push(p); } });
      if (!ps.length) return r;
      var s = "OPPONENT STYLES (when he asks about \"their style\" or how to play someone, answer from these first: name two concrete tendencies and one thing to do against them; if the opponent is not listed, say there is no style data): " + ps.join(" | ") + ".";
      var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r;
    };
    // ---- the two kept suggestions this answers are now built
    setTimeout(function(){ try { var ST = window.__stories && window.__stories.list(); if (!ST) return; var ch = false; ST.forEach(function(s){ if ((/most recent game last position/i.test(s.text) || /better answer to .Based on their style/i.test(s.text)) && s.status !== "built") { s.status = "built"; ch = true; } }); if (ch) localStorage.setItem("twincoach-stories", JSON.stringify(ST)); } catch (e) {} }, 1500);
    window.__latest = {show:showLatest, profile:profile};
  })();

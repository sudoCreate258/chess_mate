  // ===== block38: PGN import (paste into chat), celebration, heat (persistent difficulty), stronger engine levels =====
  (function(){
    var HK = "twincoach-hard", GK = "twincoach-ingames", ALIAS = /amirdalv13/i, CAP = 4;
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    // ---- heat: 0..4, wins raise it, losses lower it
    var H = lj(HK, {lvl:0, w:0, l:0, d:0, last:0});
    function saveH(){ sj(HK, H); }
    window.__hard = {
      bump: function(){ return H.lvl || 0; },
      depth: function(vs){ if (!vs || /^(best|avg|worst)$/.test(vs.book || "")) return vs && vs.depth; return Math.min(6, (vs.depth || 3) + (H.lvl || 0)); },
      rand: function(vs){ if (!vs || /^(best|avg|worst)$/.test(vs.book || "")) return vs && vs.rand; return Math.max(0, (vs.rand || 0) - 15 * (H.lvl || 0)); },
      state: function(){ return JSON.parse(JSON.stringify(H)); },
      reset: function(){ H = {lvl:0, w:0, l:0, d:0, last:0}; saveH(); paint(); }
    };
    // ---- PGN parsing
    function looksPgn(t){ t = String(t || ""); return /\[(Event|White|Black|Result)\s+"/.test(t) || (/^\s*1\.\s*[a-hNBRQKO]/.test(t) && /\b2\.\s*[a-hNBRQKO]/.test(t) && t.length > 20); }
    function splitGames(t){ var parts = t.split(/(?=\[Event\s+")/).filter(function(x){ return /\S/.test(x); }); return parts.length ? parts : [t]; }
    function parseOne(t){
      var hd = {}, re = /\[(\w+)\s+"([^"]*)"\]/g, m;
      while ((m = re.exec(t))) hd[m[1]] = m[2];
      var mt = t.replace(/\[[^\]]*\]/g, " ").replace(/\{[^}]*\}/g, " ").replace(/;[^\n]*/g, " ");
      for (var i = 0; i < 4; i++) mt = mt.replace(/\([^()]*\)/g, " ");
      mt = mt.replace(/\$\d+/g, " ").replace(/\d+\s*\.(\.\.)?/g, " ").replace(/\b(1-0|0-1|1\/2-1\/2|\*)\s*$/, " ");
      var toks = mt.split(/\s+/).filter(function(x){ return x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x); });
      var c = new Chess(), sans = [], bad = null;
      if (hd.FEN) { try { c.load(hd.FEN); } catch (e) {} }
      for (var k = 0; k < toks.length; k++) {
        var tk = toks[k].replace(/[!?]+$/, ""); var mv = c.move(tk); if (!mv) { bad = tk; break; } sans.push(mv.san);
      }
      var mate = false; try { mate = c.in_check() && !c.moves().length; } catch (e) {}
      return {hd:hd, sans:sans, bad:bad, mate:mate, end:c};
    }
    function lastResult(hd, sans){ var r = hd.Result || ""; return /^(1-0|0-1|1\/2-1\/2)$/.test(r) ? r : "*"; }
    // ---- import
    function importOne(t, silent){
      var g = parseOne(t); if (g.sans.length < 4) return {err:"I could not read moves from that. " + (g.bad ? "Stuck at " + g.bad + "." : "")};
      var hd = g.hd, white = hd.White || "White", black = hd.Black || "Black", col = ALIAS.test(white) ? "w" : ALIAS.test(black) ? "b" : "w", guessed = !(ALIAS.test(white) || ALIAS.test(black));
      var r = lastResult(hd, g.sans), res = r === "1/2-1/2" ? "D" : r === "*" ? "*" : ((r === "1-0") === (col === "w") ? "W" : "L");
      var opp = col === "w" ? black : white, oe = +(col === "w" ? hd.BlackElo : hd.WhiteElo) || 0, me = +(col === "w" ? hd.WhiteElo : hd.BlackElo) || 0;
      var why = g.mate ? "Checkmate" : (hd.Termination || (res === "D" ? "Draw" : "Resigned or timed out")).slice(0, 60);
      var arr = lj(GK, []), key = g.sans.join(" ");
      if (arr.some(function(x){ return x.m === key; }) || (typeof GAMES !== "undefined" && GAMES.some(function(g){ return g[12] === key; }))) return {dup:true, opp:opp};
      var entry = {t:(hd.Date ? hd.Date.replace(/\./g, "-") + "T12:00:00.000Z" : new Date().toISOString()), opp:opp, col:col, two:false, res:res, why:why, plies:g.sans.length, secs:0, m:key, src:"upload", oe:oe, me:me, tc:hd.TimeControl || ""};
      arr.push(entry); sj(GK, arr.slice(-200));
      return {entry:entry, mate:g.mate, guessed:guessed, gap:(oe && me) ? oe - me : 0, site:hd.Site || ""};
    }
    function heatWord(n){ return ["warm", "sharper", "tougher", "hard", "fierce"][Math.min(4, n)]; }
    function celebrate(o, batch){
      var e = o.entry, before = H.lvl || 0, xp = 20, line;
      if (e.res === "W") {
        H.w++; H.lvl = Math.min(CAP, before + (batch && batch.n > 1 ? Math.max(0, Math.min(2, batch.w - batch.l)) : 1));
        xp = 50 + (o.gap > 0 ? Math.min(60, o.gap) : 0) + (o.mate ? 15 : 0) + (e.plies <= 40 ? 10 : 0);
        line = "You beat " + e.opp + (e.oe ? " (" + e.oe + ")" : "") + (o.gap > 0 ? ", " + o.gap + " points above you" : "") + (o.mate ? ", finishing with mate on move " + Math.ceil(e.plies / 2) : "") + ".";
      } else if (e.res === "L") { try { window.__onLoss && window.__onLoss({sans:e.m.split(" "), sfen:null, col:e.col === "b" ? "b" : "w", opp:e.opp}); } catch (x) {} H.l++; H.lvl = Math.max(0, before - (batch && batch.n > 1 ? (batch.l > batch.w ? 1 : 0) : 1)); xp = 25; line = "Logged the loss to " + e.opp + ". Losses are where the data is."; }
      else { H.d++; line = "Logged the draw with " + e.opp + "."; xp = 30; }
      H.last = Date.now(); saveH(); paint();
      try { award(xp, "uploaded game vs " + e.opp, false); } catch (x) {}
      if (e.res === "W") { try { confetti(); setTimeout(confetti, 700); } catch (x) {} }
      var heat = e.res === "W" ? (H.lvl > before ? "Heat " + H.lvl + "/" + CAP + ": every engine, challenger and Omega now searches deeper and slips less." : H.lvl >= CAP ? "Heat is at its ceiling (" + CAP + "/" + CAP + ")." : "Heat stays at " + H.lvl + "/" + CAP + (batch && batch.n > 1 ? " because the batch had more losses than wins." : "."))
        : e.res === "L" ? (H.lvl < before ? "Heat eased to " + H.lvl + "/" + CAP + "." : "Heat stays at 0.") : "Heat unchanged at " + H.lvl + "/" + CAP + ".";
      try { add("coach", line + " " + heat + (o.guessed ? " (No name matched amirdalv13, so I assumed you were White.)" : "")); } catch (x) {}
      try { if (window.__avSay) window.__avSay(e.res === "W" ? "A win! The bar goes up." : e.res === "L" ? "Logged. Next." : "Logged.", 4200); } catch (x) {}
      try { if (window.__stories && window.__stories.fromChat) {} } catch (x) {}
      try { if (window.__glRedraw) window.__glRedraw(); } catch (x) {}
    }
    function handle(text){
      var games = splitGames(text), n = 0, dup = 0, last = null, lastWin = null, err = null, bw = 0, bl = 0, bd = 0;
      games.forEach(function(g){ var r = importOne(g); if (r.err) err = r.err; else if (r.dup) dup++; else { n++; last = r; if (r.entry.res === "W") { bw++; lastWin = r; } else if (r.entry.res === "L") bl++; else bd++; } });
      if (n === 0) { try { add("coach", dup ? "Already in the log: " + dup + " game" + (dup > 1 ? "s" : "") + " with the same moves, so nothing changed." : (err || "Nothing imported.")); } catch (x) {} return; }
      if (n > 1) { try { add("coach", "Imported " + n + " games into the log: " + bw + "W " + bl + "L " + bd + "D." + (dup ? " Skipped " + dup + " already in the app." : "")); } catch (x) {} }
      celebrate(lastWin || last, {n:n, w:bw, l:bl});
    }
    function fromInput(e){
      var q = document.getElementById("q"); if (!q || !looksPgn(q.value)) return false;
      var txt = q.value; if (e) { e.stopImmediatePropagation(); e.preventDefault(); }
      q.value = ""; try { q.dispatchEvent(new Event("input")); } catch (x) {}
      try { add("me", "Uploaded a game (" + (txt.match(/\[Black\s+"([^"]*)"/) || [0, "PGN"])[1] + ")."); } catch (x) {}
      handle(txt); return true;
    }
    var q = document.getElementById("q"), send = document.getElementById("send");
    if (send) send.addEventListener("click", function(e){ fromInput(e); }, true);
    if (q) {
      q.addEventListener("keydown", function(e){ if (e.key === "Enter" && !e.shiftKey) fromInput(e); }, true);
      q.addEventListener("paste", function(e){ try { var t = (e.clipboardData || window.clipboardData).getData("text"); if (looksPgn(t) && /\[Event\s+"/.test(t)) { e.preventDefault(); q.value = t; q.dispatchEvent(new Event("input")); } } catch (x) {} }, true);
    }
    // ---- the heat line on the Games card
    function paint(){
      document.querySelectorAll(".ingames").forEach(function(b){
        var r = b.querySelector(".heatrow"); if (!r) { r = el("div", "gl heatrow"); b.appendChild(r); }
        r.textContent = ""; var s = el("span", null, "Opponent heat " + (H.lvl || 0) + "/" + CAP + " (" + heatWord(H.lvl || 0) + "). Raised by uploaded wins."); r.appendChild(s);
        if (H.lvl) { var bt = el("button", null, "Reset"); bt.type = "button"; bt.addEventListener("click", function(){ window.__hard.reset(); }); r.appendChild(bt); }
      });
    }
    setInterval(paint, 2500); setTimeout(paint, 1200);
    window.__applyUpdate = function(j){
      try {
        var sm = j.summary || {}, l7 = sm.last7 || {}, n = j.new_games || 0;
        if (j.pgn && /\S/.test(j.pgn)) handle(j.pgn);
        add("coach", "Update pack from " + String(j.generated || "").slice(0, 10) + ": " + n + " new game" + (n === 1 ? "" : "s") + (l7.games ? ". Last 7 days: " + l7.wins + "W " + l7.losses + "L " + l7.draws + "D (" + l7.score_pct + "%)." : ".") + (j.model ? " Model refreshed." : "") + (j.errors && j.errors.length ? " Problems on the pull: " + j.errors.join("; ") + "." : ""));
        try { if (window.__style && window.__style.recompute) window.__style.recompute(); } catch (e) {}
      } catch (e) {}
    };
    window.__pgn = {parse:parseOne, import:handle, looks:looksPgn};
  })();

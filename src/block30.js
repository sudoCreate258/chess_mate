  // ================= v37: optional reminders, in-app game log =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var NK = "twincoach-nudge", GK2 = "twincoach-ingames";
    function mode(){ try { return localStorage.getItem(NK) || "after"; } catch (e) { return "after"; } }
    window.__nudgeOK = function(){
      var m = mode(); if (m === "off") return false;
      var live = B.vs && !B.vs.over, done = B.vs && B.vs.over;
      if (m === "game") return !!(live || (window.__study && window.__study.active && window.__study.active()));
      return !!done;   // "after": only once a game has ended, never while moves are being made
    };
    // ---- in-app game log
    function gload(){ try { return JSON.parse(localStorage.getItem(GK2) || "[]"); } catch (e) { return []; } }
    function gsave(a){ try { localStorage.setItem(GK2, JSON.stringify(a.slice(-200))); } catch (e) {} }
    var logged = null, t0 = 0, lastVs = null;
    function record(status, unfinished){
      var vs = B.vs; if (!vs) return; var hist = B.chess.history(); if (hist.length < 4) return;
      var two = !!vs.two, me = vs.user || "w", res;
      if (unfinished) res = "*"; else if (/Stalemate|[Dd]raw/.test(status || "")) res = "D"; else if (/wins/.test(status || "")) { var w = /White wins/.test(status) ? "w" : "b"; res = two ? (w === "w" ? "1-0" : "0-1") : (w === me ? "W" : "L"); } else res = "D";
      var a = gload(); a.push({t:new Date().toISOString(), opp:vs.name || "Engine", col:me, two:two, res:res, why:unfinished ? "stopped" : String(status || "").slice(0, 60), plies:hist.length, secs:Math.round((Date.now() - (t0 || Date.now())) / 1000), m:hist.join(" ")}); gsave(a); draw();
    }
    var _rb = renderBoard;
    renderBoard = function(){
      _rb.apply(this, arguments);
      try {
        if (B.vs !== lastVs) { lastVs = B.vs; t0 = Date.now(); }
        if (B.vs && !B.vs.over && mode() !== "game") { var n = document.querySelector(".nudge"); if (n) n.hidden = true; }
        if (B.vs) { var st = gameStatus(); if (st && logged !== B.vs) { logged = B.vs; record(st, false); } }
      } catch (e) {}
    };
    $("vsStop").addEventListener("click", function(){ try { if (B.vs && logged !== B.vs && !gameStatus()) { logged = B.vs; record("", true); } } catch (e) {} }, true);
    // ---- Me page: reminders setting (Coaching profile card), game log (Games card)
    var me = $("pgMe"), tsl = me && me.querySelector(".tsl"), logBox = el("div", "ingames");
    function draw(){
      if (!logBox) return; logBox.textContent = ""; var a = gload(), w = 0, l = 0, d = 0; a.forEach(function(g){ if (g.res === "W") w++; else if (g.res === "L") l++; else if (g.res === "D") d++; });
      logBox.appendChild(el("h4", null, "Played in this app"));
      logBox.appendChild(el("div", "src", a.length ? a.length + " games · " + w + "W " + l + "L " + d + "D · stored on this device only" : "No games yet. Finished and stopped games against the engine, styled AI or a second player are logged here."));
      a.slice(-6).reverse().forEach(function(g){
        var row = el("div", "gl"), dt = new Date(g.t), lab = (dt.getMonth() + 1) + "/" + dt.getDate() + " · " + g.opp + " · " + (g.res === "*" ? "stopped" : g.res) + " · " + g.plies + " plies";
        row.appendChild(el("span", null, lab)); var b = el("button", null, "Review"); b.type = "button";
        b.addEventListener("click", function(){ window.__goPage && window.__goPage(1); ask("Review this game I played in the app against " + g.opp + " as " + (g.col === "w" ? "White" : "Black") + " (" + g.res + ", " + g.why + "). Moves: " + g.m + ". Give me the one moment that decided it and the question I should have asked there."); });
        row.appendChild(b); logBox.appendChild(row);
      });
    }
    if (tsl) {
      var cards = [].slice.call(tsl.children), gc = cards.filter(function(c){ return /^\s*Games played/.test(c.textContent); })[0], pc = cards.filter(function(c){ return /^\s*Coaching profile/.test(c.textContent); })[0];
      if (gc) gc.appendChild(logBox);
      if (pc) {
        var box = el("div", "nudgeset"); box.appendChild(el("h4", null, "Reminders"));
        var sel = el("select"); sel.setAttribute("aria-label", "Reminders"); [["off", "Off"], ["after", "After a game ends (default)"], ["game", "During games too"]].forEach(function(p){ var o = el("option", null, p[1]); o.value = p[0]; sel.appendChild(o); });
        sel.value = mode(); sel.addEventListener("change", function(){ try { localStorage.setItem(NK, sel.value); } catch (e) {} var n = document.querySelector(".nudge"); if (n && sel.value === "off") n.hidden = true; });
        box.appendChild(sel); box.appendChild(el("div", "src", "The 'Puzzle after this?' prompt. It never appears while you are moving unless you pick the last option.")); pc.appendChild(box);
      }
    }
    draw();
    var _wt = wrapTurn; wrapTurn = function(t){ var r = _wt(t), a = gload().slice(-5); if (!a.length) return r; var s = "IN-APP GAMES (vs engine or styled AI, newest last): " + a.map(function(g){ return g.opp + " as " + (g.col === "w" ? "W" : "B") + " " + g.res + " in " + g.plies + " plies (" + g.why + ")"; }).join("; ") + "."; var i = r.indexOf("]\n"); return i < 0 ? r : r.slice(0, i) + " " + s + r.slice(i); };
  })();

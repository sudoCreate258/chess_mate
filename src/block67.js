  // ================= v91: puzzle screen in the style of a coach-led puzzle page: task bubble above the board, result badge on the square, rating / streak / timer row, big Next =================
  (function(){
    var pf = document.querySelector(".pfront"), bw = pf && pf.querySelector(".bwrap"); if (!pf || !bw) return;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var bub = el("div", "pzbub"); bub.hidden = true;
    var av = el("span", "pzbav"); try { var src = document.getElementById("av"); if (src) { var cl = src.cloneNode(true); cl.removeAttribute("id"); cl.setAttribute("class", "av2 mini"); cl.setAttribute("aria-hidden", "true"); av.appendChild(cl); } } catch (e) {}
    var card = el("div", "pzbc"), head = el("div", "pzbh"), sw = el("span", "pzsw"), ht = el("b", "", "White to move"), sub = el("div", "pzbs", "Find the best move.");
    head.appendChild(sw); head.appendChild(ht); card.appendChild(head); card.appendChild(sub); bub.appendChild(av); bub.appendChild(card);
    bw.parentNode.insertBefore(bub, bw);
    var stat = el("div", "pzst2"); stat.hidden = true;
    var rt = el("span", "pzr"), dl = el("span", "pzd"), fl = el("span", "pzf"), pr = el("span", "pzp"), tm = el("span", "pzt", "0:00"), bar = el("div", "pzbar"), fill = el("i"); bar.appendChild(fill);
    [rt, dl, fl, pr, tm].forEach(function(x){ stat.appendChild(x); }); stat.appendChild(bar);
    bw.parentNode.insertBefore(stat, bw.nextSibling);
    var t0 = 0, tEnd = 0, cur = null, r0 = 0, delta = null;
    var _sp = startPuzzle; startPuzzle = function(p){ _sp.apply(this, arguments); t0 = Date.now(); tEnd = 0; cur = p; r0 = P.store.rating; delta = null; };
    var _os = onSolved; onSolved = function(){ _os.apply(this, arguments); tEnd = Date.now(); delta = P.store.rating - r0; };
    function fmt(ms){ var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
    function on(){ try { return screen === "puzzles" && P.cur; } catch (e) { return false; } }
    function tick(){
      var o = on(); bub.hidden = !o; stat.hidden = !o; document.documentElement.classList.toggle("pzs", !!o); if (!o) return;
      var side = P.cur.side === "b" ? "b" : "w"; try { side = B.chess.turn(); } catch (e) {}
      var solved = P.solved, bad = P.failed && !P.solved;
      bub.dataset.s = solved ? "ok" : (bad ? "bad" : "go");
      if (solved && P.failed && !P.tries) { ht.textContent = "Solution shown"; sub.textContent = "It goes into your misses to retry."; sw.className = "pzsw bad"; sw.textContent = "✕"; }
      else if (solved) { ht.textContent = "Puzzle solved"; sub.textContent = (P.store.streak > 1 ? P.store.streak + " in a row. " : "") + (P.failed ? "Got it on a retry." : (P.hints ? "Solved with a hint." : "Solved first try.")); sw.className = "pzsw ok"; sw.textContent = "✓"; }
      else if (bad) { ht.textContent = "Not that one"; sub.textContent = "Try again, or tap Show it."; sw.className = "pzsw bad"; sw.textContent = "✕"; }
      else { var mate = /mate/i.test((P.cur.theme || "") + " " + (P.cur.tags || []).join(" ")); ht.textContent = (side === "w" ? "White" : "Black") + " to move"; var ttl = (document.getElementById("pzTitle") || {}).textContent || ""; ttl = ttl.replace(/^Puzzle\s*·\s*/, "").trim(), pl = "";
        if (P.cur.theme === "your-blunder" && P.cur.played) { try { var t0 = new Chess(P.cur.fen), pm = t0.move({from:P.cur.played.slice(0, 2), to:P.cur.played.slice(2, 4), promotion:"q"}); pl = pm ? pm.san : ""; } catch (e) {} sub.textContent = "From your game" + (P.cur.move ? ", move " + P.cur.move : "") + (pl ? ": you played " + pl + ", which was a mistake" : "") + ". Find the better move for " + (side === "w" ? "White" : "Black") + "."; }
        else sub.textContent = mate ? "Find a way to end the game with a checkmate." : "Find the best move for " + (side === "w" ? "White" : "Black") + (ttl ? " · " + ttl : "") + "."; sw.className = "pzsw " + side; sw.textContent = ""; }
      var st = P.store; rt.textContent = "Your rating " + st.rating; dl.textContent = delta == null ? "" : (delta >= 0 ? "+" : "") + delta; dl.className = "pzd " + (delta > 0 ? "up" : delta < 0 ? "dn" : "");
      fl.textContent = "🔥 " + st.streak; pr.textContent = "Puzzle rated " + P.cur.rating; var rz = window.__pzmulti && window.__pzmulti.state(); tm.textContent = fmt(Math.max(0, rz && rz.t0 ? (rz.tEnd || Date.now()) - rz.t0 : (tEnd || Date.now()) - (t0 || Date.now())));
      fill.style.width = Math.min(100, (st.streak % 5) / 5 * 100 + (solved && st.streak % 5 === 0 && st.streak ? 100 : 0)) + "%";
    }
    setInterval(tick, 400);
    // badge on the destination square
    var _rb = renderBoard; renderBoard = function(){
      _rb.apply(this, arguments);
      try {
        if (!on() || !B.last || !(P.solved || P.failed)) return;
        var ok = P.solved && !P.failed || P.solved; var xy = sqXY(B.last.to), cx = xy[0] + SQ - 9, cy = xy[1] + 9;
        var g = mk("g", {}, boardEl); mk("circle", {cx:cx, cy:cy, r:9, fill: ok && !P.failed ? "#81b64c" : "#d33b2f", stroke:"#fff", "stroke-width":"1.5"}, g);
        var t = mk("text", {x:cx, y:cy + 4.5, "text-anchor":"middle", "font-size":"13", "font-weight":"700", fill:"#fff"}, g); t.textContent = ok && !P.failed ? "✓" : "✕";
      } catch (e) {}
    };
    window.__pzchrome = {tick:tick};
  })();

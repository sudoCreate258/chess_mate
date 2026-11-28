  // ================= v99: puzzle history you can reopen, an Ask-the-coach button that keeps the puzzle on the board, auto-next that never fires while you are away or reviewing =================
  (function(){
    var st2 = document.querySelector(".pzst2"), pf = document.querySelector(".pfront"); if (!st2 || !pf) return;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var KEY = "twincoach-pzlog", LOG = lj(KEY, []), hold = false, open = null;
    function slim(p){ var o = {}; ["id", "fen", "best", "ok", "rating", "theme", "g", "move", "played", "pls", "bs", "san", "side", "tags", "src"].forEach(function(k){ if (p[k] !== undefined) o[k] = p[k]; }); return o; }
    var _sp = startPuzzle; startPuzzle = function(p){
      _sp.apply(this, arguments);
      try { if (p && p.fen) { var e = {t:Date.now(), p:slim(p), res:"open", secs:0}; LOG.unshift(e); LOG.length = Math.min(LOG.length, 60); open = e; sj(KEY, LOG); } } catch (x) {}
    };
    function settle(){
      if (!open || !P.cur || !P.solved) return; var rz = window.__pzmulti && window.__pzmulti.state(); var e = open; open = null;
      e.res = P.failed ? "miss" : (P.hints ? "hint" : "ok"); e.secs = rz && rz.t0 ? Math.round(((rz.tEnd || Date.now()) - rz.t0) / 1000) : 0; sj(KEY, LOG);
    }
    setInterval(settle, 500);
    // ---- controls in the stats row
    var hb = el("button", "pzhb", "History"), ab = el("button", "pzhb", "Ask coach"); hb.type = ab.type = "button";
    st2.insertBefore(hb, st2.querySelector(".pzbar")); st2.insertBefore(ab, st2.querySelector(".pzbar"));
    var panel = el("div", "pzhist"); panel.hidden = true; st2.parentNode.insertBefore(panel, st2.nextSibling);
    var ICON = {ok:["✓", "#81b64c"], hint:["◐", "#e58f2a"], miss:["✕", "#d33b2f"], open:["…", "#999"]};
    function when(t){ var d = new Date(t), n = new Date(); var same = d.toDateString() === n.toDateString(); return same ? d.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}) : (d.getMonth() + 1) + "/" + d.getDate(); }
    function draw(){
      panel.textContent = ""; var head = el("div", "pzhh"); head.appendChild(el("b", "", "Recent puzzles")); var x = el("button", "pzhx", "✕"); x.type = "button"; x.addEventListener("click", function(){ panel.hidden = true; }); head.appendChild(x); panel.appendChild(head);
      var done = LOG.filter(function(e){ return e.res !== "open" || (P.cur && e.p.id === P.cur.id); });
      if (!done.length) { panel.appendChild(el("div", "pzhe", "Nothing yet. Solve a puzzle and it appears here.")); return; }
      done.slice(0, 20).forEach(function(e){
        var r = el("div", "pzhr"), ic = ICON[e.res] || ICON.open, i = el("span", "pzhi", ic[0]); i.style.background = ic[1]; r.appendChild(i);
        var s = null; try { s = window.__pzsrc(e.p); } catch (x2) {}
        var tx = el("div", "pzht"); tx.appendChild(el("b", "", (s ? s[0] : "Puzzle") + " · rated " + e.p.rating)); tx.appendChild(el("small", "", (s ? s[2] + " · " : "") + when(e.t) + (e.secs ? " · " + e.secs + "s" : ""))); r.appendChild(tx);
        var b = el("button", "pzhb go", "Review"); b.type = "button"; b.addEventListener("click", function(){ hold = true; panel.hidden = true; try { if (screen !== "puzzles") setScreen("puzzles"); } catch (e3) {} var q = JSON.parse(JSON.stringify(e.p)); startPuzzle(q); try { toast("Reopened. Auto-next is paused until you tap Next."); } catch (e4) {} }); r.appendChild(b);
        panel.appendChild(r);
      });
    }
    hb.addEventListener("click", function(){ if (panel.hidden) { draw(); panel.hidden = false; } else panel.hidden = true; });
    // ---- ask the coach without losing the puzzle
    function askText(){
      var p = P.cur; if (!p) return ""; var orig = (window.__pzmulti && window.__pzmulti.state().orig) || p, s = null; try { s = window.__pzsrc(orig); } catch (e) {}
      var res = P.solved ? (P.failed ? "I missed it" : (P.hints ? "I solved it with a hint" : "I solved it")) : "I have not solved it yet";
      return "Talk me through this puzzle. Position FEN: " + orig.fen + ". " + (orig.side === "b" ? "Black" : "White") + " to move. Source: " + (s ? s[0] + ", " + s[2] : "pattern puzzle") + ". The best move is " + (orig.san || orig.best) + ". " + res + ". Ask me what I see first, then explain the idea in two short steps.";
    }
    ab.addEventListener("click", function(){ var t = askText(); if (!t) { try { toast("Open a puzzle first."); } catch (e) {} return; } hold = true; try { window.__goPage(1); } catch (e) {} setTimeout(function(){ try { ask(t, "About this puzzle"); } catch (e) {} }, 150); });
    // ---- auto-next must not fire while reviewing, asking, or away from the Play page
    var nb = document.getElementById("pzNext");
    function onPlay(){ try { var pg = document.querySelector(".pager"); return Math.round(pg.scrollLeft / Math.max(1, pg.clientWidth)) === 0; } catch (e) { return true; } }
    if (nb) nb.addEventListener("click", function(e){ if (!e.isTrusted) { if (hold || !onPlay() || !panel.hidden) { e.stopImmediatePropagation(); e.preventDefault(); } } else hold = false; }, true);
    window.__pzlog = {list:function(){ return LOG; }, hold:function(v){ if (v !== undefined) hold = !!v; return hold; }};
  })();

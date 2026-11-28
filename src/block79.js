  // ================= v105: opening Study or a review no longer kills a live spar for good: it is paused and can be resumed =================
  (function(){
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var snap = null, vsStopEl = document.getElementById("vsStop");
    function take(){
      try { if (!B.vs || !boardOK()) return; snap = {sans:B.chess.history(), vs:JSON.parse(JSON.stringify(B.vs)), flipped:!!B.flipped, ck:{on:CK.on, w:CK.w, b:CK.b, inc:CK.inc}, screen:screen, at:Date.now()}; snap.vs.thinking = false; } catch (e) { snap = null; }
    }
    if (vsStopEl) vsStopEl.addEventListener("click", function(e){ if (!e.isTrusted) take(); else snap = null; }, true);   // programmatic stop = Study or a review took the board; a tap on Stop = you ended it
    var _lg = loadGame; loadGame = function(){ if (B.vs && !snap) take(); return _lg.apply(this, arguments); };
    function startClock(){
      CK.last = Date.now(); CK.on = true; CK.msg = "";
      CK.t = setInterval(function(){
        var now = Date.now(), dt = now - CK.last; CK.last = now;
        if (!B.vs || gameStatus()) { ckStop(); ckDraw(); return; }
        var side = B.chess.turn(); CK[side] -= dt;
        if (CK[side] <= 0) { CK[side] = 0; var you = side === B.vs.user; CK.msg = (you ? "You lost on time." : "The engine lost on time. You win.") + " Clocks are real time; the engine thinks quickly."; ckStop(); if (you) snd.bad(); else snd.good(); subShow(CK.msg); vsStop.click(); }
        ckDraw();
      }, 200); ckDraw();
    }
    function resume(){
      var s = snap; if (!s || !boardOK()) return; snap = null;
      try { if (B.vs) { B.vs = null; } try { closeSight && closeSight(); } catch (e) {}
        B.chess = new Chess(); s.sans.forEach(function(m){ B.chess.move(m); });
        B.game = null; B.flag = -1; B.marks = {}; B.arrows = []; B.caption = ""; B.sel = null; B.targets = []; B.last = null;
        B.vs = s.vs; B.flipped = s.flipped; vsStop.hidden = false;
        try { setScreen("spar"); } catch (e) {}
        try { document.body.classList.remove("mt-on"); } catch (e) {}
        if (window.__study && window.__study.close) { try { window.__study.close(); } catch (e) {} }
        renderBoard();
        if (s.ck && s.ck.on) { ckStop(); CK.w = s.ck.w; CK.b = s.ck.b; CK.inc = s.ck.inc; startClock(); }
        maybeEngine();
      } catch (e) { try { toast("Could not resume that spar."); } catch (x) {} }
    }
    var bar = el("div", "sparresume"); bar.hidden = true; var msg = el("span", "", ""), rb = el("button", "", "Resume spar"), db = el("button", "", "Discard"); rb.type = db.type = "button";
    rb.addEventListener("click", resume); db.addEventListener("click", function(){ snap = null; paint(); });
    bar.appendChild(msg); bar.appendChild(rb); bar.appendChild(db);
    var pf = document.querySelector(".pfront"), tgt = pf && (pf.querySelector(".pipbn") || pf.firstChild); if (pf) pf.insertBefore(bar, tgt ? tgt.nextSibling : null);
    function paint(){
      var show = !!snap && !B.vs; bar.hidden = !show;
      if (show) msg.textContent = "Spar paused at move " + (Math.floor(snap.sans.length / 2) + 1) + (snap.ck && snap.ck.on ? " (clock held)" : "") + ". ";
    }
    setInterval(paint, 600);
    window.__sparsnap = {get:function(){ return snap; }, resume:resume};
  })();

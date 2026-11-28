  // ================= v107: Queen scan drill (your own games) and a live drill panel on the Train screen =================
  (function(){
    var opt = document.createElement("option"); opt.value = "queenscan"; opt.textContent = "Queen scan: his checks and captures";
    if (sgMode) sgMode.insertBefore(opt, sgMode.firstChild); SGN.queenscan = "Queen scan";
    var POOL = null;
    function build(){
      POOL = {early:[], any:[]};
      try { (GAMES || []).forEach(function(g){
        var sans = String(g[12] || "").split(/\s+/).filter(Boolean); if (sans.length < 6) return;
        var me = g[2], oppC = me === "B" ? "w" : "b", home = oppC === "w" ? "d1" : "d8", c = new Chess();
        for (var i = 0; i < Math.min(sans.length, 16); i++) {
          var mv = c.move(sans[i]); if (!mv) break;
          var oppPly = (i % 2 === 0) === (me === "B"); if (!oppPly) continue;
          var qs = null; for (var f = 0; f < 8 && !qs; f++) for (var r = 0; r < 8; r++) { var p = c.get(sqN(f, r)); if (p && p.type === "q" && p.color === oppC) { qs = sqN(f, r); break; } }
          if (!qs || qs === home || c.in_check()) continue;
          var e = {fen:c.fen(), me:me, opp:g[13] || "an opponent", date:g[1], ply:i + 1, qs:qs, san:mv.san};
          (i <= 5 ? POOL.early : POOL.any).push(e);
        }
      }); } catch (e) {}
    }
    function targets(fen){
      var pc = new Chess(passFen(fen)), out = [];
      pc.moves({verbose:true}).forEach(function(m){ if (m.piece === "q" && (m.captured || /[+#]/.test(m.san))) out.push(m); });
      return out;
    }
    function pick(){
      if (!POOL) build();
      for (var t = 0; t < 40; t++) {
        var src = (POOL.early.length && Math.random() < .7) ? POOL.early : (POOL.any.length ? POOL.any : POOL.early); if (!src.length) return null;
        var e = src[rnd(src.length)], tg = targets(e.fen);
        if (tg.length > 5) continue; if (!tg.length && Math.random() < .6) continue;
        var set = {}; tg.forEach(function(m){ set[m.to] = (set[m.to] || []).concat(m.san); });
        return {e:e, set:set, sel:{}, done:false};
      }
      return null;
    }
    function hl(q, reveal){
      var h = {}, s;
      if (!reveal) { for (s in q.sel) h[s] = "var(--brass)"; return h; }
      for (s in q.set) h[s] = q.sel[s] ? "var(--good)" : "var(--brass)";
      for (s in q.sel) if (!q.set[s]) h[s] = "var(--signal)";
      return h;
    }
    function draw(q, reveal){ var c = new Chess(q.e.fen); sgDraw({labels:true, chess:c, flipped:q.e.me === "B", hl:hl(q, reveal)}); }
    var cnt = 0;
    var _new = sgNew;
    sgNew = function(){
      if (SG.mode !== "queenscan") return _new.apply(this, arguments);
      sgAns.innerHTML = ""; sgMsg.textContent = ""; sgQ.textContent = ""; SG.t0 = Date.now(); SG.q = null; SG.tempo = false; sgShow(false);
      var q = pick(); if (!q) { sgQ.textContent = "Needs games with an early opposing queen. Add games in Study, Data."; return; }
      SG.q = q; cnt++;
      sgQ.textContent = (q.e.me === "B" ? "You are Black" : "You are White") + " vs " + q.e.opp + ", after move " + Math.ceil(q.e.ply / 2) + ". His queen is on " + q.e.qs + ". Tap every square it could capture on or give check from (if it were his move), then Check. None? Check with nothing marked.";
      draw(q, false);
      sgBtn("Check", function(){ grade(q); }, "go"); sgBtn("Skip", function(){ sgNew(); });
    };
    function grade(q){
      if (q.done) return; q.done = true;
      var want = Object.keys(q.set).sort().join(","), got = Object.keys(q.sel).filter(function(s){ return q.sel[s]; }).sort().join(","), ok = want === got;
      var hit = Object.keys(q.set).filter(function(s){ return q.sel[s]; }).length, total = Object.keys(q.set).length, wrong = Object.keys(q.sel).filter(function(s){ return q.sel[s] && !q.set[s]; }).length;
      sgRec("queenscan", ok, Date.now() - SG.t0); if (ok) { try { award(4, "Queen scan", true); } catch (e) {} }
      draw(q, true); sgAns.innerHTML = "";
      var list = Object.keys(q.set).map(function(s){ return q.set[s].join(" or "); }).join(", ");
      sgSay((ok ? "Clean scan. " : "Found " + hit + " of " + total + (wrong ? ", " + wrong + " that he cannot reach (red)" : "") + ". ") + (total ? "His options: " + list + ". Green = found, amber = missed." : "He has no check or capture here."), ok ? "good" : "bad");
      sgBtn("Next", sgNew, "go");
    }
    var _click = sgClick;
    sgClick = function(s){
      if (SG.mode !== "queenscan") return _click.apply(this, arguments);
      var q = SG.q; if (!q || q.done) return; if (q.sel[s]) delete q.sel[s]; else q.sel[s] = 1; draw(q, false);
    };
    // live panel on the Train screen: drills you can start in one tap, with your own numbers
    function panel(){
      var el = document.getElementById("train"); if (!el || el.querySelector(".tlive")) return;
      var box = document.createElement("div"); box.className = "tcard tlive"; var h = document.createElement("h3"); h.textContent = "Drill now"; box.appendChild(h);
      var d = (SG.store && SG.store.d) || {};
      function stat(m){ var x = d[m]; return x && x.n ? x.ok + " of " + x.n + " right, best streak " + (x.best || 0) : "not started"; }
      [["Queen scan", "his checks and captures, from your own games", "queenscan"], ["Prophylaxis", "what does he want?", "prophy"], ["Find the square", "board in your head", "find"]].forEach(function(r){
        var row = document.createElement("div"); row.className = "it"; var t = document.createElement("div"); t.className = "t"; t.textContent = r[0]; var sm = document.createElement("small"); sm.textContent = r[1] + " · " + stat(r[2] === "prophy" ? "prophy" : r[2]); t.appendChild(sm);
        var go = document.createElement("button"); go.type = "button"; go.textContent = "Start"; go.addEventListener("click", function(){ sightGo(r[2]); }); row.appendChild(t); row.appendChild(go); box.appendChild(row);
      });
      var pr = document.createElement("div"); pr.className = "it"; var t2 = document.createElement("div"); t2.className = "t"; t2.textContent = "Puzzles you missed in games"; var s2 = document.createElement("small"); s2.textContent = "no hints"; t2.appendChild(s2);
      var g2 = document.createElement("button"); g2.type = "button"; g2.textContent = "Start"; g2.addEventListener("click", function(){ puzGo("your-blunder"); }); pr.appendChild(t2); pr.appendChild(g2); box.appendChild(pr);
      el.insertBefore(box, el.firstChild);
    }
    var _rt = renderTrain; renderTrain = function(){ var r = _rt.apply(this, arguments); return r; };
    try { if (screen === "train") renderTrain(); } catch (e) {}
    window.__queenscan = {pool:function(){ if (!POOL) build(); return {early:POOL.early.length, any:POOL.any.length}; }};
  })();

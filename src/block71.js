  // ================= v97: multi-step puzzles (mates play out, conversions need two moves), speed bonuses, and where each puzzle came from =================
  (function(){
    var st2 = document.querySelector(".pzst2"), card = document.querySelector(".pzbub:not(.rvbub) .pzbc"); if (!st2 || !card) return;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var MK = "twincoach-multi", multiOn = lj(MK, 1) !== 0;
    // ---- visible controls: bonus chip and multi-step switch
    var chip = el("span", "pzbon", ""), sw = el("label", "pzmulti"), cb = el("input"); cb.type = "checkbox"; cb.checked = multiOn; sw.appendChild(cb); sw.appendChild(document.createTextNode(" multi-step"));
    cb.addEventListener("change", function(){ multiOn = cb.checked; sj(MK, multiOn ? 1 : 0); });
    st2.insertBefore(chip, st2.querySelector(".pzbar")); st2.insertBefore(sw, st2.querySelector(".pzbar"));
    var src = el("div", "pzsrc"); card.insertBefore(src, card.firstChild);
    // ---- per puzzle state
    var R = {orig:null, step:0, need:1, first:"", t0:0, tEnd:0, paid:false, par:20};
    function mateIn(p){ var t = (p.tags || []).join(" ") + " " + ((document.getElementById("pzTitle") || {}).textContent || ""); var m = t.match(/Mate in (\d)/i); return m ? +m[1] : (p.theme === "mate" ? 2 : 0); }
    function needFor(p){
      if (!multiOn) return 1; var mi = mateIn(p); if (mi >= 2) return Math.min(3, mi);
      if (p.theme === "mate") return 1;
      return (p.theme === "your-blunder" || p.theme === "win-material") && (p.bs || 0) >= 250 ? 2 : 1;
    }
    var _sp = startPuzzle; startPuzzle = function(p){
      _sp.apply(this, arguments);
      if (!p) return; // nothing to start (e.g. "misses" with no misses yet): base startPuzzle already said so
      R.orig = p; R.step = 0; R.first = ""; R.paid = false; R.t0 = Date.now(); R.tEnd = 0; R.need = needFor(p);
      R.par = Math.round((12 + Math.max(0, (p.rating || 800) - 500) / 60) * R.need);
      setTimeout(function(){ if (P.cur === p) label(); }, 50);
    };
    function sourceOf(p){
      var g = null; try { g = GAMES.filter(function(x){ return x[0] === p.g; })[0]; } catch (e) {}
      var when = g ? (g[1] + (g[13] ? " vs " + g[13] : "")) : "";
      if (p.src) return [p.src.e === "Soviet" ? "Soviet school" : (p.src.e === "Modern" ? "Modern master" : "Classic master"), p.src.e === "Soviet" ? "#b4412c" : (p.src.e === "Modern" ? "#3d6b9a" : "#7a5c1e"), p.src.n + ", move " + (p.move || "?") + " · find the winner's move"];
      if (p.theme === "your-blunder") return ["Your blunder", "#d33b2f", when ? "your game " + when + ", move " + (p.move || "?") : "your game, move " + (p.move || "?")];
      if (p.g && g) return ["Turning point", "#e58f2a", "your game " + when + ", move " + (p.move || "?")];
      if (p.g) return ["Turning point", "#e58f2a", "a game from your history, move " + (p.move || "?")];
      return ["Pattern", "#7a7a7a", "a pattern puzzle, not from your games"];
    }
    function label(){
      var p = R.orig || P.cur; if (!p) return; var s = sourceOf(p); src.textContent = ""; var tag = el("b", "pzsrct", s[0]); tag.style.background = s[1]; src.appendChild(tag); src.appendChild(document.createTextNode(" " + s[2] + (R.need > 1 ? " · " + R.need + " moves to find" : "")));
    }
    // ---- multi-step: after a correct move the opponent answers and you continue
    function ucis(m){ return m.from + m.to + (m.promotion || ""); }
    function matingMoves(fen){ var out = []; try { var c = new Chess(fen); c.moves({verbose:true}).forEach(function(m){ var t = new Chess(fen); t.move(m); if (t.in_checkmate()) out.push(ucis(m)); }); } catch (e) {} return out; }
    var _os = onSolved; onSolved = function(played){
      var p = P.cur; if (!p || !R.orig || R.need <= 1) { R.tEnd = Date.now(); var r0 = _os.apply(this, arguments); finish(); return r0; }
      R.step++; if (R.step === 1) R.first = played;
      var done = R.step >= R.need, over = false; try { over = B.chess.game_over ? B.chess.game_over() : !B.chess.moves().length; } catch (e) {}
      if (done || over) { P.cur = R.orig; R.tEnd = Date.now(); var r1 = _os.call(this, R.first || played); finish(); return r1; }
      // opponent replies, then you continue
      P.busy = true; var want = R.need - R.step;
      pzMsg.textContent = "Good. Opponent replies…"; try { msgSet("Good, keep going: move " + (R.step + 1) + " of " + R.need + "."); } catch (e) {}
      engineSearch(B.chess.fen(), 2, 0).then(function(r){
        if (P.cur !== p && P.cur !== R.orig) return;
        if (r) { var m = B.chess.move({from:r.from, to:r.to, promotion:r.promotion}); if (m) B.last = m; }
        B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; renderBoard();
        var fen = B.chess.fen();
        if (!B.chess.moves().length) { P.busy = false; P.cur = R.orig; R.tEnd = Date.now(); _os.call(null, R.first); finish(); return; }
        return engineAll(fen, 3).then(function(all){
          all = all || []; var best = all[0], ok = [];
          if (best) { var bu = best.from + best.to + (best.promotion || ""); all.forEach(function(x){ if (best.score - x.score <= 90) ok.push(x.from + x.to + (x.promotion || "")); }); ok = ok.length ? ok : [bu]; }
          if (R.orig.theme === "mate" || mateIn(R.orig) >= 2) { var mm = matingMoves(fen); if (mm.length) ok = mm; else if (best) ok = [best.from + best.to + (best.promotion || "")]; }
          var bu2 = best ? best.from + best.to + (best.promotion || "") : (ok[0] || "");
          var clone = {}; for (var k in R.orig) clone[k] = R.orig[k]; clone.fen = fen; clone.ok = ok; clone.best = ok.indexOf(bu2) > -1 ? bu2 : ok[0]; P.cur = clone; P.busy = false; P.tries = 0;
          try { msgSet("Move " + (R.step + 1) + " of " + R.need + ". Keep the pressure on."); } catch (e) {}
          renderBoard();
        });
      });
    };
    function msgSet(t){ var m = document.getElementById("pzMsg"); if (m) { m.textContent = ""; var sp = document.createElement("span"); sp.textContent = t; sp.className = "good"; m.appendChild(sp); } }
    // ---- speed bonus
    function limits(){ return {gold:Math.max(6, Math.round(R.par * 0.5)), silver:R.par}; }
    function finish(){
      if (R.paid || !P.cur) return; var p = R.orig || P.cur, clean = !P.failed && !P.hints; R.paid = true; var secs = Math.round(((R.tEnd || Date.now()) - R.t0) / 1000), L = limits();
      var tier = !clean ? "" : (secs <= L.gold ? "gold" : (secs <= L.silver ? "silver" : ""));
      R.result = {secs:secs, tier:tier, clean:clean};
      if (tier) { var n = tier === "gold" ? 15 : 8; try { award(n, (tier === "gold" ? "Lightning" : "Quick") + " solve, " + secs + "s"); } catch (e) {} }
    }
    function tick(){
      var on = false; try { on = screen === "puzzles" && P.cur; } catch (e) {} if (!on) return; if (!R.orig || (R.orig.id !== P.cur.id)) { if (!R.orig) return; }
      var L = limits(), now = Math.round(((R.tEnd || Date.now()) - R.t0) / 1000);
      if (P.solved || R.tEnd) {
        var r = R.result;
        if (!r) { chip.textContent = ""; return; }
        chip.className = "pzbon " + (r.tier || "none");
        chip.textContent = r.tier === "gold" ? "⚡ Lightning +15 XP (" + r.secs + "s)" : r.tier === "silver" ? "⏱ Quick +8 XP (" + r.secs + "s)" : (r.clean ? "No speed bonus (" + r.secs + "s, par " + L.silver + "s)" : "No bonus: hint or retry");
      } else if (P.failed || P.hints) { chip.className = "pzbon none"; chip.textContent = "No bonus: " + (P.hints ? "hint used" : "retry"); }
      else if (now <= L.gold) { chip.className = "pzbon gold"; chip.textContent = "⚡ +15 XP under " + L.gold + "s"; }
      else if (now <= L.silver) { chip.className = "pzbon silver"; chip.textContent = "⏱ +8 XP under " + L.silver + "s"; }
      else { chip.className = "pzbon none"; chip.textContent = "Bonus gone, par was " + L.silver + "s"; }
      var b = document.querySelector(".pzbub:not(.rvbub) .pzbs");
      if (R.need > 1 && !P.solved && b && R.step > 0) { var hh = document.querySelector(".pzbub:not(.rvbub) .pzbh b"); if (hh && /to move/.test(hh.textContent)) hh.textContent = hh.textContent + " · move " + (R.step + 1) + " of " + R.need; }
      label();
    }
    setInterval(tick, 400);
    window.__pzsrc = sourceOf;
    window.__pzmulti = {state:function(){ return R; }, needFor:needFor, cur:function(){ return P.cur; }};
  })();

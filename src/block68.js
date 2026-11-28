  // ================= v92: game review in the style of a coach-led review page: every move graded (best … blunder) by a shallow engine, talk bubble above the board, badge on the square, eval bar, accuracy summary with key moments =================
  (function(){
    var pf = document.querySelector(".pfront"), bw = pf && pf.querySelector(".bwrap"); if (!pf || !bw || !window.__study) return;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var KEY = "twincoach-ga", CL = {best:["★", "#81b64c", "Best move"], excellent:["✓", "#96bc4b", "Excellent"], good:["", "#a3a3a3", "Good"], inaccuracy:["?!", "#f0c63c", "Inaccuracy"], mistake:["?", "#e58f2a", "Mistake"], blunder:["??", "#d33b2f", "Blunder"]};
    // ---- panel pieces
    var bub = el("div", "pzbub rvbub"); bub.hidden = true;
    var av = el("span", "pzbav"); try { var src = document.getElementById("av"); if (src) { var cl = src.cloneNode(true); cl.removeAttribute("id"); cl.setAttribute("class", "av2 mini"); cl.setAttribute("aria-hidden", "true"); av.appendChild(cl); } } catch (e) {}
    var card = el("div", "pzbc"), head = el("div", "pzbh"), ic = el("span", "pzsw"), ht = el("b", "", ""), sub = el("div", "pzbs", ""), acts = el("div", "rvacts");
    head.appendChild(ic); head.appendChild(ht); card.appendChild(head); card.appendChild(sub); card.appendChild(acts); bub.appendChild(av); bub.appendChild(card);
    bw.parentNode.insertBefore(bub, bw);
    var ev = el("div", "rvev"); ev.hidden = true; var evw = el("i"), evl = el("span", "rvel", "0.0"); ev.appendChild(evw); ev.appendChild(evl); bw.parentNode.insertBefore(ev, bw.nextSibling);
    // ---- engine pass
    var CACHE = lj(KEY, {}), run = null;
    function wpov(fen, r){ var c = new Chess(fen); if (!c.moves().length) return {s: c.in_checkmate() ? (c.turn() === "w" ? -1000 : 1000) : 0, b:null}; if (!r) return {s:0, b:null}; var s = Math.max(-1000, Math.min(1000, r.score)) * (c.turn() === "w" ? 1 : -1); return {s:s, b:r.from + r.to + (r.promotion || "")}; }
    function analyse(S, prog){
      var g = S.g, id = g[0]; if (CACHE[id] && CACHE[id].n === S.n) return Promise.resolve(CACHE[id]);
      var out = {n:S.n, ev:[], bm:[]}, k = 0;
      return new Promise(function(res, rej){
        function step(){
          if (!window.__study.state() || window.__study.state() !== S || !S.live) return rej("stopped");
          if (k > S.n) { CACHE[id] = out; var keys = Object.keys(CACHE); if (keys.length > 14) delete CACHE[keys[0]]; sj(KEY, CACHE); return res(out); }
          var fen = S.fens[k]; engineSearch(fen, 3, 0).then(function(r){ var w = wpov(fen, r); out.ev.push(w.s); out.bm.push(w.b); prog(k, S.n); k++; setTimeout(step, 5); }).catch(function(){ out.ev.push(0); out.bm.push(null); k++; setTimeout(step, 5); });
        }
        step();
      });
    }
    function wp(cp){ return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1); }
    function grade(A, S, k){
      var white = k % 2 === 1, b = A.ev[k - 1], a = A.ev[k], loss = white ? b - a : a - b; if (loss < 0) loss = 0;
      var pm = S.vm[k - 1], played = pm.from + pm.to + (pm.promotion || ""), best = A.bm[k - 1], c;
      if (best && played === best) c = "best"; else if (loss <= 25) c = "excellent"; else if (loss <= 70) c = "good"; else if (loss <= 130) c = "inaccuracy"; else if (loss <= 260) c = "mistake"; else c = "blunder";
      var w0 = white ? wp(b) : 100 - wp(b), w1 = white ? wp(a) : 100 - wp(a), acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, w0 - w1)) - 3.1669));
      return {c:c, loss:loss, acc:acc, best:best};
    }
    function bestSan(S, k, A){ var m = A.bm[k - 1]; if (!m) return ""; try { var t = new Chess(S.fens[k - 1]), r = t.move({from:m.slice(0, 2), to:m.slice(2, 4), promotion:m[4]}); return r ? r.san : ""; } catch (e) { return ""; } }
    function summary(S, A){
      var mine = {n:0, a:0, c:{}}, opp = {n:0, a:0, c:{}}, keys = [];
      for (var k = 1; k <= S.n; k++) { var g = grade(A, S, k), isMine = (k % 2 === 1) === (S.mine === "w"), o = isMine ? mine : opp; o.n++; o.a += g.acc; o.c[g.c] = (o.c[g.c] || 0) + 1; if (isMine && (g.c === "mistake" || g.c === "blunder")) keys.push({k:k, g:g}); }
      return {mine:mine, opp:opp, keys:keys};
    }
    // ---- rendering
    var cur = null;
    function evText(cp){ var v = cp / 100; return (v > 0 ? "+" : "") + v.toFixed(1); }
    function rvShow(S, k){
      var A = S.rvA; ev.hidden = false; bub.hidden = false;
      if (!A) { return; }
      var cpv = A.ev[k] || 0, flip = S.mine === "b"; var share = wp(cpv); evw.style.width = (flip ? 100 - share : share) + "%"; evl.textContent = Math.abs(cpv) >= 1000 ? (cpv > 0 ? "White mates" : "Black mates") : evText(cpv);
      acts.textContent = "";
      if (k < 1) {
        var sm = summary(S, A), first = sm.keys[0];
        ic.className = "pzsw gr"; ic.style.background = "#4da3ff"; ic.style.borderColor = "#4da3ff"; ic.textContent = "i";
        ht.textContent = "Game review · accuracy " + Math.round(sm.mine.a / Math.max(1, sm.mine.n)) + " vs " + Math.round(sm.opp.a / Math.max(1, sm.opp.n));
        sub.textContent = (sm.mine.c.blunder || 0) + " blunders, " + (sm.mine.c.mistake || 0) + " mistakes of yours." + (first ? " The first big one is at move " + Math.ceil(first.k / 2) + "." : "");
        if (first) { var jb = el("button", "mtb go", "Go to move " + Math.ceil(first.k / 2)); jb.type = "button"; jb.addEventListener("click", function(){ gotoPly(first.k); }); acts.appendChild(jb); }
        return; }
      var g = grade(A, S, k), pm = S.vm[k - 1], isMine = (k % 2 === 1) === (S.mine === "w"), c = CL[g.c], who = isMine ? "You" : "Opponent", bs = bestSan(S, k, A);
      var num = Math.ceil(k / 2) + (k % 2 ? "." : "…");
      ic.className = "pzsw gr"; ic.style.background = c[1]; ic.style.borderColor = c[1]; ic.textContent = c[0] || "•";
      ht.textContent = num + " " + pm.san + " · " + c[2];
      var txt;
      if (g.c === "best") txt = (isMine ? "That is the engine's first choice." : "He found the best move here.");
      else if (g.c === "excellent" || g.c === "good") txt = isMine ? "A sound move." : "A sound reply from him.";
      else txt = (isMine ? "You gave up about " : "He gave up about ") + (g.loss / 100).toFixed(1) + " pawns." + (bs ? " " + bs + " was better." : "");
      if (k === S.costly) txt += " This is the move your game log marked as costly.";
      sub.textContent = txt;
      if (bs && (g.c === "inaccuracy" || g.c === "mistake" || g.c === "blunder")) { var b = el("button", "mtb", "Show " + bs); b.type = "button"; b.addEventListener("click", function(){ gotoPly(k - 1); var m = g.best; setTimeout(function(){ B.arrows = [[m.slice(0, 2), m.slice(2, 4)]]; B.marks = {}; B.marks[m.slice(0, 2)] = 1; renderBoard(); }, 30); }); acts.appendChild(b); }
      cur = {k:k, c:g.c};
    }
    function showSummary(S){
      var A = S.rvA, ex = document.querySelector(".mtx2"); if (!ex || !A) return; ex.textContent = "";
      var sm = summary(S, A), box = el("div", "rvsum");
      function col(title, o, you){ var d = el("div", "rvcol" + (you ? " you" : "")); d.appendChild(el("b", "", title)); d.appendChild(el("div", "rvacc", Math.round(o.a / Math.max(1, o.n)) + "")); d.appendChild(el("small", "", "accuracy")); ["blunder", "mistake", "inaccuracy"].forEach(function(n){ var r = el("div", "rvn"); var dot = el("i"); dot.style.background = CL[n][1]; r.appendChild(dot); r.appendChild(el("span", "", (o.c[n] || 0) + " " + n + ((o.c[n] || 0) === 1 ? "" : "s"))); d.appendChild(r); }); return d; }
      box.appendChild(col("You", sm.mine, true)); box.appendChild(col("Opponent", sm.opp, false)); ex.appendChild(box);
      if (sm.keys.length) { var kb = el("div", "rvkeys"); kb.appendChild(el("small", "", "Key moments, tap to jump")); sm.keys.slice(0, 6).forEach(function(x){ var b = el("button", "mtb", Math.ceil(x.k / 2) + (x.k % 2 ? "." : "…") + " " + S.vm[x.k - 1].san + " " + CL[x.g.c][0]); b.type = "button"; b.style.borderColor = CL[x.g.c][1]; b.addEventListener("click", function(){ gotoPly(x.k); }); kb.appendChild(b); }); ex.appendChild(kb); }
      ex.appendChild(el("small", "rvnote", "Grades come from a shallow in-page engine (3 plies), so treat close calls loosely."));
    }
    function begin(S){
      S.rvStart = true; bub.hidden = false; ev.hidden = true; ic.className = "pzsw"; ic.style.background = ""; ic.textContent = ""; ht.textContent = "Analysing your game"; sub.textContent = "0 of " + (S.n + 1) + " positions";
      analyse(S, function(k, n){ if (S.live) sub.textContent = (k + 1) + " of " + (n + 1) + " positions"; }).then(function(A){ if (!S.live) return; S.rvA = A; showSummary(S); try { var q = document.querySelector(".mtq"); if (q) q.textContent = ""; } catch (e) {} rvShow(S, B.idx); renderBoard(); }).catch(function(){});
    }
    var _gp = gotoPly; gotoPly = function(n){ _gp.apply(this, arguments); var S = window.__study.state(); if (S && S.live && S.kind === "review" && S.rvA) { rvShow(S, B.idx); } };
    setInterval(function(){
      var S = window.__study.state(), on = S && S.live && S.kind === "review";
      if (!on) { bub.hidden = true; ev.hidden = true; return; }
      if (!S.rvStart) begin(S); else if (S.rvA && bub.hidden) { rvShow(S, B.idx); }
    }, 400);
    // badge on the landing square
    var _rb = renderBoard; renderBoard = function(){
      _rb.apply(this, arguments);
      try { var S = window.__study.state(); if (!S || !S.live || S.kind !== "review" || !S.rvA || !B.last || B.idx < 1) return; var g = grade(S.rvA, S, B.idx), c = CL[g.c]; if (!c[0]) return;
        var xy = sqXY(B.last.to), cx = xy[0] + SQ - 9, cy = xy[1] + 9, grp = mk("g", {}, boardEl); mk("circle", {cx:cx, cy:cy, r:9, fill:c[1], stroke:"#fff", "stroke-width":"1.5"}, grp);
        var t = mk("text", {x:cx, y:cy + 4, "text-anchor":"middle", "font-size": c[0].length > 1 ? "10" : "12", "font-weight":"700", fill:"#fff"}, grp); t.textContent = c[0]; } catch (e) {}
    };
    window.__review = {cache:function(){ return CACHE; }, analyse:analyse, grade:grade, summary:summary};
  })();

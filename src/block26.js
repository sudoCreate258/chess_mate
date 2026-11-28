  // ================= v31: two players, styled AI (mirror / aggressive / aloof), draws =================
  (function(){
    var $ = $id, vsRow2 = $("vs"), lvl = $("vsLevel");
    // ---- controls
    var row = document.createElement("div"); row.className = "aistyle";
    row.innerHTML = '<label>AI style <select id="aiStyle" aria-label="AI style"><option value="plain">Plain (level as chosen)</option><option value="school">By school</option><option value="mirror">Mirror tempo</option><option value="aggressive">Aggressive, foolish</option><option value="aloof">Aloof, unorthodox</option></select></label>'
      + '<label>Level <select id="aiLvl" aria-label="AI level"><option value="auto">Their level (auto)</option><option value="400">about 400</option><option value="700">about 700</option><option value="1000">about 1000</option><option value="1300">about 1300</option><option value="1600">about 1600</option></select></label>'
      + '<label id="twoWrap" hidden>AI plays <select id="twoAI" aria-label="AI side"><option value="none">nobody (two humans)</option><option value="w">White</option><option value="b">Black</option></select></label>'
      + '<label id="flipWrap" hidden><input type="checkbox" id="twoFlip" checked> flip each move</label>';
    var anchor = $("scoutInfo") || vsRow2.lastChild; vsRow2.insertBefore(row, anchor);
    var og = document.createElement("optgroup"); og.label = "Two players"; var o2 = document.createElement("option"); o2.value = "two"; o2.textContent = "Two players on this device"; og.appendChild(o2); lvl.appendChild(og);
    function syncTwo(){ var two = lvl.value === "two"; $("twoWrap").hidden = !two; $("flipWrap").hidden = !(two && $("twoAI").value === "none"); }
    lvl.addEventListener("change", syncTwo); $("twoAI").addEventListener("change", syncTwo); syncTwo();
    // ---- style and level resolved the first time the engine is asked to move
    var BYSCHOOL = {soviet:"mirror", classical:"mirror", romantic:"aggressive", attack:"aggressive", kasparov:"aggressive", hyper:"aloof", fischer:"mirror"}, SN = {mirror:"mirror tempo", aggressive:"aggressive tempo", aloof:"aloof tempo"};
    window.__styleHook = function(vs){
      if (vs.styled) return; vs.styled = true;
      var s = $("aiStyle").value; if (s === "plain" && vs.two) s = "school";
      if (s === "school") s = BYSCHOOL[typeof school === "string" ? school : "soviet"] || "mirror";
      vs.style = s === "plain" ? null : s; if (!vs.style) return;
      var v = $("aiLvl").value, R = 900, m = /^scout:(\d+):/.exec(vs.book || ""), pk = window.__scout && window.__scout.pack();
      if (v !== "auto") R = +v; else if (m && pk && pk.opponents[+m[1]] && pk.opponents[+m[1]].rating) R = pk.opponents[+m[1]].rating;
      vs.lvl = Math.max(300, Math.min(1800, R)); vs.userAvg = 3000; vs.name = (vs.two ? "AI" : vs.name) + " · " + SN[vs.style] + " ~" + vs.lvl;
    };
    var VAL = {p:1, n:3, b:3, r:5, q:9, k:0};
    function heur(style, mv, m, ply, best, score, R){
      var h = Math.random() * (style === "aloof" ? 40 : 20) - (best - score) * (style === "aloof" ? .1 : .15), file = mv.to[0], rank = +mv.to[1], mover = m.color === "w", adv = mover ? rank - 1 : 8 - rank;
      if (style === "aggressive") {
        if (m.captured) h += 60 + 10 * VAL[m.captured]; if (/[+#]/.test(m.san || "")) h += 80; if (m.piece === "q" && ply < 14) h += 25;
        if (m.piece === "p" && /[fgh]/.test(file)) h += 15; h += 12 * adv * .5;
      } else {
        if (m.piece === "n" && /[ah]/.test(file)) h += 60; if (m.piece === "p" && /[ah]/.test(mv.from[0])) h += 45;
        if (m.piece === "r" && mv.from[1] === (mover ? "1" : "8") && Math.abs(+mv.to[1] - +mv.from[1]) > 0 && mv.from[0] === mv.to[0]) h += 50;
        if (m.piece === "p" && /[bg]/.test(mv.from[0])) h += 30; if (m.piece === "b" && /^(b2|g2|b7|g7)$/.test(mv.to)) h += 50;
        if (m.piece === "k" && ply < 20 && !/^O/.test(m.san || "")) h += 35; if (m.piece === "p" && /[de]/.test(mv.from[0])) h -= 20; if (m.captured) h -= 10;
      }
      return h;
    }
    window.__styleMove = function(vs, fen){
      var R = vs.lvl, depth = R < 700 ? 1 : R < 1100 ? 2 : 3, tol = Math.round(Math.max(35, 480 - (R - 300) * .32)), st = vs.style;
      engineAll(fen, depth).then(function(all){
        if (B.vs !== vs || B.chess.fen() !== fen) return;
        if (!all || !all.length) { vs.thinking = false; renderBoard(); return; }
        all = all.slice().sort(function(a, b){ return b.score - a.score; }); var best = all[0].score, widen = st === "aggressive" ? 1.7 : st === "aloof" ? 1.3 : 1;
        var cand = all.filter(function(x){ return best - x.score <= tol * widen; }); if (!cand.length) cand = [all[0]];
        var ply = B.chess.history().length, pick = cand[0];
        if (st === "mirror") { var target = tol * .45 + Math.random() * tol * .3, bd = 1e9; cand.forEach(function(x){ var d = Math.abs((best - x.score) - target); if (d < bd) { bd = d; pick = x; } }); }
        else { var bh = -1e9; cand.forEach(function(x){ var t = new Chess(fen), m = t.move({from:x.from, to:x.to, promotion:x.promotion}); if (!m) return; var h = heur(st, x, m, ply, best, x.score, R); if (h > bh) { bh = h; pick = x; } }); }
        var delay = st === "mirror" ? Math.max(500, Math.min(9000, vs.userAvg || 3000)) : st === "aggressive" ? 350 + Math.random() * 400 : 500 + Math.random() * 3500;
        setTimeout(function(){
          if (B.vs !== vs || B.chess.fen() !== fen) return; var m = B.chess.move({from:pick.from, to:pick.to, promotion:pick.promotion}); if (m) B.last = m;
          vs.thinking = false; vs.tmark = Date.now(); renderBoard();
        }, delay);
      });
    };
    // ---- two humans on one device, or one human against the styled AI
    var _sv9 = startVs;
    startVs = function(fromHere){
      if (lvl.value !== "two") return _sv9(fromHere);
      if (!boardOK()) return; if (typeof exitPuzzle === "function") exitPuzzle();
      if (!fromHere) { B.chess = new Chess(); B.last = null; }
      B.game = null; B.flag = -1; B.marks = {}; B.arrows = []; B.caption = ""; B.sel = null; B.targets = [];
      var ai = $("twoAI").value, vs;
      if (ai === "none") { vs = {two:true, depth:1, rand:0, name:"Two players", book:"two", thinking:false, booked:false, flipEach:$("twoFlip").checked, get user(){ return B.chess.turn(); }}; B.flipped = false; }
      else { vs = {two:true, user:ai === "w" ? "b" : "w", depth:2, rand:20, name:"AI", book:null, thinking:false, booked:false}; B.flipped = vs.user === "b"; }
      B.vs = vs; vsStop.hidden = false; renderBoard(); maybeEngine();
    };
    var _tm9 = tryMove;
    tryMove = function(from, to){
      var vs = B.vs, ok = _tm9(from, to);
      if (ok && vs && vs.tmark) { var dt = Date.now() - vs.tmark; vs.userAvg = (vs.userAvg || 3000) * .6 + Math.min(20000, dt) * .4; vs.tmark = 0; }
      if (ok && vs && vs.two && vs.flipEach) { B.flipped = B.chess.turn() === "b"; renderBoard(); }
      return ok;
    };
    // draws: a mode for how a scouted player's drawn games run, built in the scouting block
  })();

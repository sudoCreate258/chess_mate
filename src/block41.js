  // ===== block41: Blunder rehab curriculum, and Pip comments that lead somewhere =====
  (function(){
    var RK = "twincoach-rehab", VAL = {p:1, n:3, b:3, r:5, q:9, k:0};
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var R = lj(RK, {pos:{}}); function saveR(){ try { localStorage.setItem(RK, JSON.stringify(R)); } catch (e) {} }
    var DAY = 86400000;
    // ---- the blunder bank: your own positions from before each costly move
    var gById = {}; (typeof GAMES !== "undefined" ? GAMES : []).forEach(function(g){ gById[g[0]] = g; });
    var BANK = PUZZLES.filter(function(p){ return p.theme === "your-blunder"; });
    var CLS = {};
    function uci(c, u){ return c.move({from:u.slice(0, 2), to:u.slice(2, 4), promotion:u[4]}); }
    function classify(p){
      if (CLS[p.id]) return CLS[p.id];
      var kind = "slip", c = new Chess();
      try {
        if (c.load(p.fen)) {
          var bm = uci(c, p.best), bestForcing = !!(bm && (bm.captured || /[+#]/.test(bm.san))); if (bm) c.undo();
          var pm = uci(c, p.played);
          if (pm) {
            var hang = 0, mate = false;
            c.moves({verbose:true}).forEach(function(m){
              var mv = c.move({from:m.from, to:m.to, promotion:m.promotion}); if (!mv) return;
              if (c.in_check() && !c.moves().length) mate = true;
              if (m.captured) { var rec = 0; c.moves({verbose:true}).forEach(function(r){ if (r.captured && r.to === m.to) rec = Math.max(rec, VAL[r.captured] || 0); }); hang = Math.max(hang, (VAL[m.captured] || 0) - rec); }
              c.undo();
            });
            kind = mate ? "mate" : hang >= 1 ? "hang" : bestForcing ? "missed" : "slip";
          }
        }
      } catch (e) {}
      return (CLS[p.id] = kind);
    }
    var LESSON = {
      mate:["Walked into mate", "Before every move, list their checks and captures. A king-side shell with one loose move is where this happens.", "What is every check they have after my move?"],
      hang:["Left material hanging", "The move itself was not the problem; the square it left or the piece it abandoned was. Check what your move stops defending.", "What does my move stop protecting?"],
      missed:["Missed a capture or check", "A forcing move was there and a quiet one was played. Forcing moves first: checks, captures, threats, in that order, then decide.", "Do I have a check or capture I have not looked at?"],
      slip:["A quiet slip", "No single tactic: the move gave up ground the position needed. Name the goal before the move, and find your worst piece first.", "What is my worst piece, and did this move improve it?"]
    };
    function st(p){ return R.pos[p.id] || (R.pos[p.id] = {lvl:0, fails:0, due:0, last:0}); }
    function pickToday(skip){
      var now = Date.now(), fx = function(p){ return window.__newgames && window.__newgames.has(p.g) ? 1 : 0; }, L = BANK.slice().sort(function(a, b){ return (fx(b) - fx(a)) || ((a.pls - a.bs) - (b.pls - b.bs)); });
      var due = L.filter(function(p){ var s = R.pos[p.id]; return s && s.due && s.due <= now && s.lvl < 3 && p.id !== skip; });
      if (due.length) return due[0];
      var fresh = L.filter(function(p){ return !R.pos[p.id] && p.id !== skip; }); if (fresh.length) return fresh[0];
      var rest = L.filter(function(p){ var s = R.pos[p.id]; return s && s.lvl < 3 && p.id !== skip; }); if (rest.length) return rest[0];
      return L.filter(function(p){ return p.id !== skip; })[Math.floor(Math.random() * Math.max(1, L.length - 1))] || L[0];
    }
    var cur = null;
    function info(p){
      var g = gById[p.g], k = classify(p), loss = Math.round((p.bs - p.pls) / 100 * 10) / 10;
      return {g:g, kind:k, lesson:LESSON[k], loss:loss, where:g ? g[1] + " vs the " + g[6] + (g[3] === "W" ? " (won)" : " (lost)") : "an earlier game"};
    }
    function cleared(){ return BANK.filter(function(p){ return R.pos[p.id] && R.pos[p.id].lvl >= 3; }).length; }
    // ---- stages
    function toPlay(){ try { window.__goPage(0); } catch (e) {} }
    function runFind(p){ toPlay(); setScreen("puzzles"); startPuzzle(p); var s = st(p); s.last = Date.now(); saveR(); }
    function matFor(fen, side){ var rows = fen.split(" ")[0], m = 0; for (var i = 0; i < rows.length; i++) { var ch = rows[i], lc = ch.toLowerCase(); if (VAL[lc] !== undefined && /[a-z]/i.test(ch)) m += (ch === lc ? -1 : 1) * VAL[lc]; } return side === "w" ? m : -m; }
    function ensureLv(){
      LEVELS.rehab2 = {depth:3, rand:20, name:"Rehab: hold it"}; LEVELS.rehab3 = {depth:5, rand:0, name:"Rehab: hold it hard"};
      var sel = document.getElementById("vsLevel"); if (sel && !sel.querySelector('option[value="rehab2"]')) { var og = el("optgroup"); og.label = "Blunder rehab"; [["rehab2", "Hold it"], ["rehab3", "Hold it hard"]].forEach(function(x){ var o = el("option", null, x[1]); o.value = x[0]; og.appendChild(o); }); sel.appendChild(og); }
    }
    function runHold(p, lvl){
      ensureLv(); toPlay(); setScreen("spar");
      var t = new Chess(); if (!t.load(p.fen)) return; B.chess = t; B.last = null;
      var sel = document.getElementById("vsLevel"), sd = document.getElementById("vsSide"); sel.value = lvl >= 3 ? "rehab3" : "rehab2"; sd.value = p.side;
      startVs(true);
      if (B.vs) { B.vs.__rehab = {id:p.id, lvl:lvl, start:matFor(p.fen, p.side), n0:B.chess.history().length, need:lvl >= 3 ? 12 : 8, done:false, side:p.side}; try { toast("Hold it: make " + B.vs.__rehab.need + " moves without dropping a piece"); } catch (e) {} }
    }
    function finishHold(vs, pass, why){
      var h = vs.__rehab; if (!h || h.done) return; h.done = true; var p = BANK.filter(function(x){ return x.id === h.id; })[0]; if (!p) return; var s = st(p);
      if (pass) { s.lvl = Math.max(s.lvl, h.lvl); s.due = h.lvl >= 3 ? Date.now() + 7 * DAY : 0; try { award(h.lvl >= 3 ? 40 : 25, "held a position you used to lose", true); confetti(); } catch (e) {} }
      else { s.fails++; s.due = Date.now() + DAY; }
      s.last = Date.now(); saveR(); try { toast((pass ? "Held. " : "Not held. ") + why + (pass ? (h.lvl >= 3 ? " Position cleared." : " Next: hold it hard.") : " It comes back tomorrow.")); } catch (e) {} draw();
    }
    var _rb2 = renderBoard;
    renderBoard = function(){
      _rb2.apply(this, arguments);
      try {
        var vs = B.vs, h = vs && vs.__rehab; if (!h || h.done) return;
        var over = gameStatus(); if (over) { var me = vs.user; var lost = /wins/.test(over) && ((/White wins/.test(over) ? "w" : "b") !== me); finishHold(vs, !lost, lost ? "You were mated or lost the game." : "The game ended level or in your favour."); return; }
        if (B.chess.turn() !== vs.user) return;
        var moves = Math.ceil((B.chess.history().length - h.n0 + (vs.user === (h.side) ? 0 : 0)) / 2), mat = matFor(B.chess.fen(), h.side);
        if (mat <= h.start - 2) finishHold(vs, false, "You dropped " + (h.start - mat) + " points of material.");
        else if (moves >= h.need) finishHold(vs, true, "Material level after " + moves + " moves.");
      } catch (e) {}
    };
    function runCause(p){
      var i = info(p); var q = document.getElementById("q"); toCoach(); if (q) { q.value = "Teach me the pattern behind this blunder: " + i.where + ", move " + p.move + ". I played " + p.played + " instead of " + p.best + " (" + i.lesson[0] + "). Give me one rule, then two similar positions to find."; document.getElementById("send").click(); }
    }
    function toCoach(){ try { window.__goPage(1); } catch (e) {} }
    // ---- the card on the Play page training strip
    var card = null;
    function draw(){
      if (!card) return; card.textContent = ""; if (!BANK.length) { card.appendChild(el("h3", null, "Blunder rehab")); card.appendChild(el("div", "q", "No blunder positions found in your games yet.")); return; }
      if (!cur) cur = pickToday(); var p = cur, i = info(p), s = st(p);
      card.appendChild(el("h3", null, "Blunder rehab"));
      var lad = ["Find it", "Hold it", "Hold it hard"], bar = el("div", "it"); bar.textContent = lad.map(function(x, k){ return (s.lvl > k ? "✓ " : "") + x; }).join("  ›  "); card.appendChild(bar);
      var row = el("div", "rehabrow");
      function btn(t, f){ var b = el("button", "rehabbtn", t); b.type = "button"; b.addEventListener("click", f); row.appendChild(b); }
      btn(s.lvl === 0 ? "Find it" : s.lvl === 1 ? "Hold it" : "Hold it hard", function(){ s.lvl === 0 ? runFind(p) : runHold(p, s.lvl === 1 ? 2 : 3); });
      if (s.lvl > 0) btn("Find it again", function(){ runFind(p); });
      btn("Why", function(){ runCause(p); });
      btn("Another", function(){ cur = pickToday(p.id); draw(); });
      card.appendChild(row);
      card.appendChild(el("div", "q", i.where + ", move " + p.move + " as " + (p.side === "w" ? "White" : "Black") + ": " + (i.loss >= 15 ? "this move decided the game." : "it cost about " + i.loss + " pawns.")));
      card.appendChild(el("div", "it", i.lesson[0] + " (rough read from the position, not an engine verdict)."));
      card.appendChild(el("div", "it", "Ask before you move: " + i.lesson[2]));
      card.appendChild(el("div", "it", cleared() + " of " + BANK.length + " blunder positions cleared. Failed ones return the next day; cleared ones return in a week."));
    }
    function mount(){
      var tr = document.getElementById("train"); if (!tr) return; if (!card) card = el("div", "tcard rehabcard");
      if (card.parentNode !== tr) { tr.insertBefore(card, tr.children[1] || null); draw(); }
    }
    var _rt = renderTrain; renderTrain = function(){ _rt.apply(this, arguments); mount(); };
    setTimeout(mount, 400);
    // ---- Pip comments that lead somewhere
    var tray = el("div", "pipacts"); tray.hidden = true; document.body.appendChild(tray); var trayT = 0;
    function showActs(acts, ms){
      tray.textContent = ""; (acts || []).slice(0, 3).forEach(function(a){ var b = el("button", "pipact", a.label); b.type = "button"; b.addEventListener("click", function(){ tray.hidden = true; try { a.run(); } catch (e) {} }); tray.appendChild(b); });
      tray.hidden = !tray.children.length; clearTimeout(trayT); trayT = setTimeout(function(){ tray.hidden = true; }, ms || 14000);
    }
    function weakOpening(){
      var m = {}; (typeof GAMES !== "undefined" ? GAMES : []).forEach(function(g){ if (!g[12] || !g[6]) return; var k = g[6] + "|" + g[2], o = m[k] || (m[k] = {name:g[6], col:g[2], n:0, w:0, g:g}); o.n++; if (g[3] === "W") o.w++; });
      var L = Object.keys(m).map(function(k){ return m[k]; }).filter(function(o){ return o.n >= 4; }).sort(function(a, b){ return (a.w / a.n) - (b.w / b.n) || b.n - a.n; }); return L[0] || null;
    }
    function sparOpening(o){
      if (!o) return; var t = new Chess(), mv = o.g[12].split(" ").slice(0, 8); for (var i = 0; i < mv.length; i++) if (!t.move(mv[i])) break;
      toPlay(); setScreen("spar"); B.chess = t; B.last = null; var sd = document.getElementById("vsSide"); if (sd) sd.value = o.col === "W" ? "w" : "b"; startVs(true);
    }
    function runDaily(){ var T = window.__todayTask && window.__todayTask(); if (T && T.run) { toPlay(); T.run(); } else { toPlay(); setScreen("puzzles"); startPuzzle(pickPuzzle()); } }
    function runReview(){
      // stays on the board: the game opens at the move where it turned, you step through with the arrows, and can play on from there
      var L = []; try { L = (window.__newgames && window.__newgames.list()) || []; } catch (e) {}
      var all = (typeof GAMES !== "undefined" ? GAMES.slice().sort(function(a, b){ return a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0; }) : []);
      var g = L.filter(function(x){ return x[3] === "L"; })[0] || all.filter(function(x){ return x[3] === "L" && x[12]; })[0] || L[0] || all[0];
      if (!g || !g[12]) { toCoach(); return; }
      if (window.__newgames && window.__newgames.open) window.__newgames.open(g); else { try { window.__goPage(0); } catch (e) {} }
      var mv = g[10] ? "Move " + g[10] + " is where it turned." : "Step through it with the arrows.";
      try { window.__pipActs = [{label:"Play from here", run:function(){ setScreen("spar"); setTimeout(function(){ var h = document.getElementById("vsHere"); if (h) h.click(); }, 150); }}, {label:"Explain it", run:function(){ var q = document.getElementById("q"); toCoach(); if (q) { q.value = "Go through my game from " + g[1] + " (" + (g[6] || "") + "). Start with where it turned, move " + (g[10] || "?") + "."; q.focus(); } }}]; if (window.__avSay) window.__avSay(mv + " Use the arrows to walk it, or play on from here.", 12000); } catch (e) {}
    }
    function runPuzzle(){ toPlay(); setScreen("puzzles"); startPuzzle(pickPuzzle()); }
    var ACT = {
      puzzle:{label:"Puzzle", run:runPuzzle}, daily:{label:"Today's lesson", run:runDaily}, review:{label:"Review last game", run:runReview},
      rehab:function(){ var p = pickToday(); return {label:"Blunder rehab", run:function(){ cur = p; toPlay(); setScreen("train"); mount(); draw(); }}; },
      open:function(o){ return {label:"Spar the " + (o.name.length > 22 ? o.name.slice(0, 22) + "…" : o.name), run:function(){ sparOpening(o); }}; }
    };
    function actsFor(text){
      var a = [], t = String(text || "").toLowerCase();
      if (/puzzle|tactic|pattern|fork|pin\b/.test(t)) a.push(ACT.puzzle);
      if (/opening|gambit|italian|sicilian|petrov|e4|d4|line\b/.test(t)) { var o = weakOpening(); if (o) a.push(ACT.open(o)); }
      if (/blunder|hang|hung|resilien|collapse|mistake/.test(t)) a.push(ACT.rehab());
      if (/lesson|daily|today|session/.test(t)) a.push(ACT.daily);
      if (/review|last game|recap/.test(t)) a.push(ACT.review);
      return a;
    }
    var _as = null; window.__showActs = showActs; window.__actsFor = actsFor; window.__acts = ACT;
    // proactive comments, each with a way in
    var lastKind = "";
    function proactive(){
      if (window.__newgames && window.__newgames.on() && window.__newgames.list().length && Math.random() < .6) return;
      if (document.hidden || (B.vs && !B.vs.over) || document.querySelector(".sgb-chal:not([hidden])") || (window.__busy && window.__busy())) return;
      var o = weakOpening(), p = pickToday(), i = BANK.length ? info(p) : null, opts = [];
      if (i) opts.push({k:"rehab", t:"Your " + i.where + " blunder on move " + p.move + " is still open. Want to try holding it?", a:[ACT.rehab(), ACT.puzzle]});
      if (o) opts.push({k:"open", t:"You score " + Math.round(100 * o.w / o.n) + "% in the " + o.name + " (" + o.n + " games). Spar it from move 5?", a:[ACT.open(o), ACT.puzzle]});
      opts.push({k:"puzzle", t:"Two minutes of puzzles keeps the patterns warm.", a:[ACT.puzzle, ACT.daily]});
      opts.push({k:"daily", t:"Today's lesson is waiting. Ten minutes.", a:[ACT.daily, ACT.review]});
      opts.push({k:"review", t:"Review your last game against your locked points?", a:[ACT.review]});
      opts = opts.filter(function(x){ return x.k !== lastKind; }); var pick = opts[Math.floor(Math.random() * opts.length)]; lastKind = pick.k;
      if (window.__avSay) { window.__pipActs = pick.a; window.__avSay(pick.t, 9000); }
    }
    setInterval(proactive, 360000); setTimeout(proactive, 90000);
    window.__rehab = {bank:function(){ return BANK; }, info:info, classify:classify, state:function(){ return R; }, hold:runHold, find:runFind, today:function(){ return pickToday(); }, acts:actsFor, proactive:proactive, weakOpening:weakOpening, sparOpening:sparOpening};
  })();

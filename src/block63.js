
  // ================= v86: Study panel. One screen, no tab switching: step review with blue/amber cards, puzzles from your games, masters trainer (guess / read-and-place), sequence drill (motive / downside / silver lining) =================
  (function(){
    var pf = document.querySelector(".pfront"), bctl = pf && pf.querySelector(".bctl"); if (!pf || !bctl) return;
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var NAMES = {p:"Pawn", n:"Knight", b:"Bishop", r:"Rook", q:"Queen", k:"King"};
    function coord(m){
      var s;
      if (m.flags.indexOf("k") > -1 || m.flags.indexOf("q") > -1) s = "King " + m.from + "→" + m.to + " (castles " + (m.flags.indexOf("k") > -1 ? "short" : "long") + ")";
      else {
        s = NAMES[m.piece] + " " + m.from + "→" + m.to;
        if (m.captured) s += ", takes " + NAMES[m.captured].toLowerCase();
        if (m.flags.indexOf("e") > -1) s += " (en passant)";
        if (m.promotion) s += ", promotes to " + NAMES[m.promotion].toLowerCase();
      }
      if (/#/.test(m.san)) s += ", checkmate"; else if (/\+/.test(m.san)) s += ", check";
      return s;
    }
    function parse(str){
      var c = new Chess(), vm = [], fens = [c.fen()], arr = String(str).split(/\s+/).filter(Boolean);
      for (var i = 0; i < arr.length; i++) { var m = c.move(arr[i], {sloppy:true}); if (!m) return null; vm.push(m); fens.push(c.fen()); }
      return {vm:vm, fens:fens};
    }
    // ---------- famous games: ideal self (who you build toward) and natural enemies (whose squeeze you need to survive) ----------
    var MG = [
      {id:"opera", who:"ideal", name:"Morphy · Opera Game 1858", side:"w", why:"Development lead, then a forcing finish. Every move adds a piece to the attack.",
       m:"e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#"},
      {id:"immortal", who:"ideal", name:"Anderssen · Immortal Game 1851", side:"w", why:"Material is a tool. Time and open lines beat rooks.",
       m:"e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#"},
      {id:"evergreen", who:"ideal", name:"Anderssen · Evergreen 1852", side:"w", why:"The Italian pawn gambit pays off: open the centre, keep the initiative.",
       m:"e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#"},
      {id:"byrne", who:"ideal", name:"Fischer vs Byrne · 1956 (Black)", side:"b", why:"Quiet queen sacrifice: calculation turns a hole in the position into mate.",
       m:"Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5 Na4 Qa3 Nxc3 bxc3 Nxe4 Bxe7 Qb6 Bc4 Nxc3 Bc5 Rfe8+ Kf1 Be6 Bxb6 Bxc4+ Kg1 Ne2+ Kf1 Nxd4+ Kg1 Ne2+ Kf1 Nc3+ Kg1 axb6 Qb4 Ra4 Qxb6 Nxd1 h3 Rxa2 Kh2 Nxf2 Re1 Rxe1 Qd8+ Bf8 Nxe1 Bd5 Nf3 Ne4 Qb8 b5 h4 h5 Ne5 Kg7 Kg1 Bc5+ Kf1 Ng3+ Ke1 Bb4+ Kd1 Bb3+ Kc1 Ne2+ Kb1 Nc3+ Kc1 Rc2#"},
      {id:"kaspatopalov", who:"ideal", name:"Kasparov vs Topalov · 1999", side:"w", why:"Soviet preparation transcended: a long attack built from a king hunt with the pieces still coordinated.",
       m:"e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3 b5 Nge2 Nbd7 Bh6 Bxh6 Qxh6 Bb7 a3 e5 O-O-O Qe7 Kb1 a6 Nc1 O-O-O Nb3 exd4 Rxd4 c5 Rd1 Nb6 g3 Kb8 Na5 Ba8 Bh3 d5 Qf4+ Ka7 Rhe1 d4 Nd5 Nbxd5 exd5 Qd6 Rxd4 cxd4 Re7+ Kb6 Qxd4+ Kxa5 b4+ Ka4 Qc3 Qxd5 Ra7 Bb7 Rxb7 Qc4 Qxf6 Kxa3 Qxa6+ Kxb4 c3+ Kxc3 Qa1+ Kd2 Qb2+ Kd1 Bf1 Rd2 Rd7 Rxd7 Bxc4 bxc4 Qxh8 Rd3 Qa8 c3 Qa4+ Ke1 f4 f5 Kc1 Rd2 Qa7"},
      {id:"karpov", who:"enemy", name:"Karpov vs Westerinen · Nice 1974", side:"w", why:"A Ruy Lopez squeeze: no attack, just every piece slowly improved until the queenside falls. This is the opponent you have to learn to survive.",
       m:"e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 O-O Bd7 d4 Nf6 c3 Be7 Nbd2 O-O Re1 Re8 Nf1 h6 Ng3 Bf8 Bd2 b5 Bc2 Na5 b3 c5 d5 Nh7 h3 Be7 Nf5 Nb7 a4 bxa4 b4 a5 Bxa4 axb4 cxb4 Bf8 Bc6 Qc7 b5 Nf6 Qc2 Reb8 Ne3 Bc8 Nc4 Be7 b6 Qd8 Ra7 Nd7 Qa4 Rxa7 bxa7 Ra8 Qa6 Qc7 Bxd7 Qxd7 Nb6 Nd8 Qa1"}
    ];
    MG = MG.map(function(g){ var p = parse(g.m); if (!p) { try { console.warn("study: illegal game dropped", g.id); } catch (e) {} return null; } g.p = p; g.n = p.vm.length; g.row = ["m:" + g.id, "", g.side === "w" ? "W" : "B", "W", "", "", g.name, 0, 0, 0, 0, 0, g.m]; return g; }).filter(Boolean);
    window.__masters = MG;

    // ---------- puzzles harvested from your own games ----------
    var GPZ = lj("twincoach-gpz", []);
    function addPuzzle(p){ try { if (GPZ.every(function(q){ return q.id !== p.id; })) { GPZ.push(p); sj("twincoach-gpz", GPZ.slice(-60)); } if (PUZZLES.every(function(q){ return q.id !== p.id; })) PUZZLES.push(p); } catch (e) {} }
    try { GPZ.forEach(function(p){ if (PUZZLES.every(function(q){ return q.id !== p.id; })) PUZZLES.push(p); }); } catch (e) {}
    function hash(s){ var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
    function puzzleOf(g, k, S, best, drop){
      var uci = best.from + best.to + (best.promotion || ""), t = new Chess(S.fens[k - 1]), bm = t.move({from:best.from, to:best.to, promotion:best.promotion});
      return {id:"g" + hash(S.fens[k - 1] + uci), fen:S.fens[k - 1], best:uci, ok:[uci], rating:1000, theme:"your-blunder", g:g[0], move:Math.ceil(k / 2), played:S.vm[k - 1].from + S.vm[k - 1].to, pls:0, bs:Math.round(drop), san:bm ? bm.san : "", side:k % 2 ? "w" : "b"};
    }

    // ---------- panel ----------
    var line = pf.querySelector(".mline"), host = line || bctl;
    var P = el("div", "mtr"); P.hidden = true;
    P.innerHTML = '<div class="mth"><b class="mtt">Study</b><span class="mtprog"></span><button type="button" class="mtx" aria-label="Close study">✕</button></div><div class="mtcards"></div><div class="mtq"></div><div class="mtscore"></div><div class="mtbar"></div><div class="mtx2"></div>';
    host.parentNode.insertBefore(P, host.nextSibling);
    var Q = function(c){ return P.querySelector(c); };
    var tT = Q(".mtt"), tProg = Q(".mtprog"), cards = Q(".mtcards"), qq = Q(".mtq"), score = Q(".mtscore"), bar = Q(".mtbar"), ex = Q(".mtx2");
    var openBtn = el("button", "", "Study"); openBtn.type = "button"; openBtn.id = "bStudy"; openBtn.setAttribute("aria-label", "Open the study panel"); bctl.appendChild(openBtn);
    var S = null;

    function clearAll(){ cards.textContent = ""; qq.textContent = ""; score.textContent = ""; bar.textContent = ""; ex.textContent = ""; tProg.textContent = ""; }
    function btn(label, fn, cls){ var b = el("button", "mtb" + (cls ? " " + cls : ""), label); b.type = "button"; b.addEventListener("click", fn); return b; }
    function setBar(list){ bar.textContent = ""; list.forEach(function(x){ if (x) bar.appendChild(btn(x[0], x[1], x[2])); }); }
    function card(side, head, body, extra){
      var c = el("div", "mtc " + side); c.appendChild(el("b", "", head)); if (body) c.appendChild(el("span", "", body)); if (extra) c.appendChild(extra);
      cards.appendChild(c); while (cards.children.length > 4) cards.removeChild(cards.firstChild);
      c.scrollIntoView && 0; return c;
    }
    function close(){
      if (!S) { P.hidden = true; document.body.classList.remove("mt-on"); return; }
      S.live = false; S = null; P.hidden = true; document.body.classList.remove("mt-on"); clearAll();
      try { B.arrows = []; B.marks = {}; B.caption = ""; renderBoard(); } catch (e) {}
    }
    function sideWord(c){ return c === "w" ? "White" : "Black"; }
    function setBoard(fen, last, flip){
      var t = new Chess(fen); B.chess = t; B.game = null; B.flag = -1; B.last = last || null; B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; B.caption = ""; B.flipped = !!flip; renderBoard();
    }
    function prepareBoard(){ try { if (typeof closeSight === "function") closeSight(); } catch (e) {} try { if (B.vs) vsStop.click(); } catch (e) {} try { if (screen !== "train") setScreen("train"); } catch (e) {} try { window.__goPage(0); } catch (e) {} }

    // ---------- menu ----------
    function gamesList(){ try { return GAMES.slice(0, 10); } catch (e) { return []; } }
    function sel(opts, cur){ var s = el("select", "mtsel"); opts.forEach(function(o){ var op = el("option", "", o[1]); op.value = o[0]; if (o[0] === cur) op.selected = true; s.appendChild(op); }); return s; }
    function menu(){
      if (S) S.live = false; S = {kind:"menu", live:true}; P.hidden = false; document.body.classList.add("mt-on"); clearAll(); tT.textContent = "Study"; prepareBoard();
      var gl = gamesList(), rv = lj("twincoach-rv", {});
      function sec(title, sub){ var d = el("div", "mtsec"); d.appendChild(el("b", "", title)); if (sub) d.appendChild(el("small", "", sub)); ex.appendChild(d); return d; }
      var d1 = sec("Review a game, one move at a time", "Blue is your move, amber is theirs. The shallow engine flags a costly move of yours as you step.");
      var gs = sel(gl.map(function(g, i){ return [String(i), g[1] + " · " + (g[2] === "W" ? "W" : "B") + (g[3] === "W" ? " won" : " lost") + " · " + (g[6] || "").slice(0, 28)]; }), "0"); d1.appendChild(gs);
      d1.appendChild(btn("Start / resume", function(){ var g = gl[+gs.value]; if (g) reviewGame(g); }, "go"));
      d1.appendChild(btn("Puzzles from it", function(){ var g = gl[+gs.value]; if (g) gamePuzzles(g); }));
      var d2 = sec("Masters: play through their games", "Ideal self = who you build toward. Natural enemy = the style you must survive.");
      var ms = sel(MG.map(function(g, i){ return [String(i), (g.who === "ideal" ? "Ideal · " : "Enemy · ") + g.name]; }), "0"); d2.appendChild(ms);
      d2.appendChild(btn("Guess the next move", function(){ masters(MG[+ms.value], "guess"); }, "go"));
      d2.appendChild(btn("Read & place pieces", function(){ masters(MG[+ms.value], "read"); }, "go"));
      var d3 = sec("Sequence drill: motive, downside, silver lining", "A few moves are played. You say what each side was after, what it cost, and what survives.");
      d3.appendChild(btn("From my costly moment", function(){ seqMine(gl); }, "go"));
      d3.appendChild(btn("From a master game", function(){ seqMaster(MG[+ms.value]); }));
      var notes = lj("twincoach-seq", []); if (notes.length) d3.appendChild(btn("My notes (" + notes.length + ")", seqNotes));
      setBar([["Close", close]]);
    }

    // ---------- guided review ----------
    function reviewGame(g){
      prepareBoard(); var pr = parse(g[12]); if (!pr) { toast("That game has a move the board cannot read."); return; }
      var rv = lj("twincoach-rv", {}), start = Math.min(pr.vm.length, rv[g[0]] || 0);
      S = {kind:"review", live:true, g:g, vm:pr.vm, fens:pr.fens, n:pr.vm.length, i:-1, notes:{}, tok:0, mine:g[2] === "W" ? "w" : "b", costly: g[10] ? (g[2] === "W" ? 2 * g[10] - 1 : 2 * g[10]) : 0};
      P.hidden = false; document.body.classList.add("mt-on"); clearAll(); tT.textContent = "Review · " + (g[6] || "").slice(0, 26);
      B.game = g; B.flag = -1; loadGame(g, start); B.flipped = g[2] === "B"; B.flag = -1; renderBoard();
      review_sync(B.idx);
      setBar([["◀ Back", function(){ gotoPly(B.idx - 1); }], ["Next ▶", function(){ gotoPly(B.idx + 1); }, "go"], ["Costly move", function(){ if (S.costly) gotoPly(S.costly - 1); else toast("No costly move was logged for this game."); }], ["Puzzle it", function(){ puzzleHere(); }], ["Menu", menu], ["Close", close]]);
    }
    function revCard(k){
      var s = S, vm = k > 0 ? s.vm[k - 1] : null;
      if (!vm) return card("him", "Start position", "Step forward to begin.");
      var mine = (k % 2 === 1) === (s.mine === "w"), n = Math.ceil(k / 2), head = n + (k % 2 ? "." : "…") + " " + vm.san + " · " + (mine ? "you" : "opponent");
      var c = card(mine ? "me" : "him", head, coord(vm));
      if (k === s.costly) c.appendChild(el("em", "", " The logged costly move of this game."));
      var nt = s.notes[k]; if (nt) c.appendChild(el("em", "", " Shallow engine prefers " + nt.san + " (about " + (nt.drop / 100).toFixed(1) + " pawns better)."));
      return c;
    }
    function engineNote(k){
      var s = S; if (!s || s.kind !== "review" || k < 1) return; if ((k % 2 === 1) !== (s.mine === "w")) return; if (s.notes[k] !== undefined) return; s.notes[k] = null;
      var tok = s.tok;
      engineSearch(s.fens[k - 1], 3, 0).then(function(a){
        if (!a || !s.live) return null;
        var pm = s.vm[k - 1]; if (a.from === pm.from && a.to === pm.to) return null;
        return engineSearch(s.fens[k], 3, 0).then(function(b){
          if (!b || !s.live) return null; var drop = Math.min(a.score, 3000) + Math.min(b.score, 3000);
          if (drop >= 150) { var t = new Chess(s.fens[k - 1]), bm = t.move({from:a.from, to:a.to, promotion:a.promotion}); if (bm) { s.notes[k] = {drop:drop, san:bm.san, best:a}; } }
          if (S === s && s.i === k) show(k);
        });
      }).catch(function(){});
    }
    function show(k){
      cards.textContent = ""; for (var j = Math.max(0, k - 2); j <= k; j++) revCard(j);
      var last = cards.lastChild; if (last) last.classList.add("cur");
      tProg.textContent = k + " / " + S.n;
    }
    function review_sync(i){
      if (!S || S.kind !== "review") return; if (S.i === i) return; S.i = i; show(i);
      var rv = lj("twincoach-rv", {}); rv[S.g[0]] = i; sj("twincoach-rv", rv);
      var vm = i > 0 ? S.vm[i - 1] : null; B.arrows = []; B.marks = {}; if (vm) { B.marks[vm.from] = 1; B.marks[vm.to] = 1; } B.caption = ""; try { renderBoard(); } catch (e) {}
      if (i >= S.n) { qq.textContent = "End of the game. " + (S.g[4] || "") + (S.g[3] === "W" ? " You won." : " You lost."); } else qq.textContent = "";
      engineNote(i);
    }
    function puzzleHere(){
      var s = S; if (!s || s.kind !== "review") return; var k = s.i;
      // the costly move or a flagged one at or before this step
      var cand = null; if (s.notes[k]) cand = k; else { for (var j = k; j >= 1; j--) if (s.notes[j]) { cand = j; break; } }
      if (cand) { var nt = s.notes[cand]; var p = puzzleOf(s.g, cand, s, nt.best, nt.drop); addPuzzle(p); runPuzzle(p); return; }
      if (s.costly && s.costly <= s.n) {
        qq.textContent = "Checking your costly move…";
        engineSearch(s.fens[s.costly - 1], 4, 0).then(function(a){ if (!a || !S) { qq.textContent = ""; return; } var p = puzzleOf(s.g, s.costly, s, a, 200); addPuzzle(p); runPuzzle(p); });
      } else toast("Step to one of your moves the engine flags first, or use Puzzles from it in the menu.");
    }
    function runPuzzle(p){ close(); try { setScreen("puzzles"); startPuzzle(p); } catch (e) {} }
    function gamePuzzles(g){
      var have = []; try { have = PUZZLES.filter(function(p){ return p.g === g[0]; }); } catch (e) {}
      if (have.length) { runPuzzle(have[0]); return; }
      var pr = parse(g[12]); if (!pr) { toast("That game has a move the board cannot read."); return; }
      var mine = g[2] === "W" ? "w" : "b", ks = [], costly = g[10] ? (g[2] === "W" ? 2 * g[10] - 1 : 2 * g[10]) : 0;
      if (costly) ks.push(costly); for (var k = 1; k <= pr.vm.length; k++) if (k !== costly && (k % 2 === 1) === (mine === "w") && k > 6) ks.push(k);
      S = {kind:"scan", live:true}; var s = S; clearAll(); P.hidden = false; document.body.classList.add("mt-on"); tT.textContent = "Scanning your moves";
      var found = [], idx = 0, tmp = {fens:pr.fens, vm:pr.vm};
      setBar([["Stop", function(){ s.live = false; menu(); }]]);
      function step(){
        if (!s.live) return;
        if (idx >= ks.length || found.length >= 3) { S = null; if (found.length) { runPuzzle(found[0]); } else { qq.textContent = "No clear mistake found by the shallow engine. Try the costly move from the review."; setBar([["Menu", menu], ["Close", close]]); S = {kind:"menu", live:true}; } return; }
        var k = ks[idx++]; qq.textContent = "Move " + Math.ceil(k / 2) + " (" + idx + " of " + ks.length + ")…"; tProg.textContent = found.length + " found";
        engineSearch(pr.fens[k - 1], 3, 0).then(function(a){
          if (!a || !s.live) return null; var pm = pr.vm[k - 1];
          if (a.from === pm.from && a.to === pm.to) return null;
          return engineSearch(pr.fens[k], 3, 0).then(function(b){
            if (!b) return null; var drop = Math.min(a.score, 3000) + Math.min(b.score, 3000);
            if (drop >= 150 || k === costly) { var p = puzzleOf(g, k, tmp, a, drop); addPuzzle(p); found.push(p); }
          });
        }).catch(function(){}).then(function(){ setTimeout(step, 20); });
      }
      step();
    }

    // ---------- masters trainer ----------
    function masters(mg, mode){
      prepareBoard(); var side = mg.side, userSide = mode === "read" ? null : side;
      S = {kind:mode, live:true, mg:mg, vm:mg.p.vm, fens:mg.p.fens, n:mg.n, k:0, mine:side, ok:0, tot:0, wrong:0, busy:false, hint:0};
      P.hidden = false; document.body.classList.add("mt-on"); clearAll(); tT.textContent = (mode === "guess" ? "Guess · " : "Read & place · ") + mg.name;
      setBoard(S.fens[0], null, side === "b");
      var why = el("div", "mtwhy", (mg.who === "ideal" ? "Ideal self. " : "Natural enemy. ") + mg.why); ex.appendChild(why);
      setBar([["Hint", mHint], ["Show move", mReveal], ["Restart", function(){ masters(mg, mode); }], ["Menu", menu], ["Close", close]]);
      mPrompt(); mSheet();
    }
    function expectedOf(){ return S.vm[S.k]; }
    function turnIsUser(){ var m = expectedOf(); if (!m) return false; if (S.kind === "read") return true; return m.color === S.mine; }
    function mSheet(){
      var out = [], from = Math.max(0, S.k - 8);
      for (var j = from; j < S.k; j++) { out.push((j % 2 === 0 ? (Math.floor(j / 2) + 1) + ". " : "") + S.vm[j].san); }
      score.textContent = out.join(" "); tProg.textContent = S.k + " / " + S.n;
    }
    function mPrompt(){
      var m = expectedOf(); qq.textContent = ""; if (!m) return;
      if (S.kind === "read") { var c = m.color === S.mine; qq.className = "mtq " + (c ? "me" : "him"); qq.textContent = "Place the piece: " + coord(m); }
      else { qq.className = "mtq me"; qq.textContent = "Your move as " + sideWord(S.mine) + ". Name the goal first (worst piece? break? king?), then play it."; }
    }
    function mHint(){
      var s = S; if (!s || s.busy || !expectedOf() || !turnIsUser()) return; var m = expectedOf(); s.hint++;
      if (s.kind === "read") { B.marks = {}; B.marks[m.from] = 1; B.marks[m.to] = 1; B.arrows = [[m.from, m.to]]; renderBoard(); return; }
      qq.textContent = s.hint === 1 ? "A " + NAMES[m.piece].toLowerCase() + " move." : "The " + NAMES[m.piece].toLowerCase() + " on " + m.from + ".";
      B.marks = {}; if (s.hint > 1) B.marks[m.from] = 1; renderBoard();
    }
    function mReveal(){
      var s = S; if (!s || s.busy || !expectedOf() || !turnIsUser()) return; var m = expectedOf(); s.wrong += 1; qq.textContent = "Shown: " + coord(m) + "."; B.arrows = [[m.from, m.to]]; B.marks = {}; renderBoard();
      setTimeout(function(){ if (S === s) mPlay(true); }, 900);
    }
    function mPlay(missed){
      var s = S, m = expectedOf(); if (!m) return;
      var mv = B.chess.move({from:m.from, to:m.to, promotion:m.promotion}); if (!mv) return;
      B.last = mv; B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; s.k++;
      var mine = m.color === s.mine; card(mine ? "me" : "him", Math.ceil(s.k / 2) + (m.color === "w" ? "." : "…") + " " + m.san + (missed ? " (shown)" : ""), coord(m));
      if (s.kind === "guess" && mine) { s.tot++; if (!missed && !s.hint && !s.wrongThis) s.ok++; }
      s.hint = 0; s.wrongThis = 0; renderBoard(); mSheet(); mAfter();
    }
    function mAfter(){
      var s = S; if (!s) return;
      if (s.k >= s.n) return mDone();
      if (!turnIsUser()) { s.busy = true; setTimeout(function(){ if (S !== s) return; s.busy = false; mPlay(false); }, 700); }
      else mPrompt();
    }
    function mDone(){
      var s = S; qq.className = "mtq"; var last = s.vm[s.n - 1], won = last && /#/.test(last.san) && last.color === s.mine;
      if (s.kind === "guess") { var pct = s.tot ? Math.round(100 * s.ok / s.tot) : 0; qq.textContent = "Game complete. " + s.ok + " of " + s.tot + " moves first try (" + pct + "%)."; var h = lj("twincoach-mp", {}); h[s.mg.id + ":guess"] = Math.max(h[s.mg.id + ":guess"] || 0, pct); sj("twincoach-mp", h); }
      else { qq.textContent = "Game complete. You placed every piece of " + s.mg.name + "."; var h2 = lj("twincoach-mp", {}); h2[s.mg.id + ":read"] = (h2[s.mg.id + ":read"] || 0) + 1; sj("twincoach-mp", h2); }
      if (won) { try { confetti(); setTimeout(confetti, 450); setTimeout(confetti, 900); } catch (e) {} }
      setBar([["Again", function(){ masters(s.mg, s.kind); }, "go"], ["Sequence from it", function(){ seqMaster(s.mg); }], ["Menu", menu], ["Close", close]]);
    }
    function masterMove(from, to){
      var s = S; if (s.busy || !turnIsUser()) return false; var m = expectedOf();
      var piece = B.chess.get(from), promo = (piece && piece.type === "p" && (to[1] === "8" || to[1] === "1")) ? (m.promotion || "q") : undefined;
      if (m.from === from && m.to === to && (!m.promotion || !promo || m.promotion === promo)) { mPlay(false); return true; }
      // legal but not the game move?
      var probe = new Chess(B.chess.fen()); var legal = probe.move({from:from, to:to, promotion:promo});
      s.wrong++; s.wrongThis = 1; B.sel = null; B.targets = [];
      if (s.kind === "read") qq.textContent = legal ? "That is a legal move, but not the one to place: " + coord(m) : "Illegal. Place: " + coord(m);
      else qq.textContent = legal ? "Not the master's move. Try again; Hint narrows it down." : "Illegal move.";
      return false;
    }

    // ---------- sequence drill ----------
    function seqStart(src, vm, fens, k0, len, flip, name){
      prepareBoard(); len = Math.min(len, vm.length - k0);
      S = {kind:"seq", live:true, vm:vm, fens:fens, k0:k0, len:len, name:name, src:src, k:k0, playing:false};
      P.hidden = false; document.body.classList.add("mt-on"); clearAll(); tT.textContent = "Sequence · " + name.slice(0, 30);
      setBoard(fens[k0], k0 ? vm[k0 - 1] : null, flip);
      var first = vm[k0].color; S.first = first;
      qq.className = "mtq"; qq.textContent = len + " moves from " + Math.ceil((k0 + 1) / 2) + (first === "w" ? "." : "…") + " " + sideWord(first) + " to move. Watch, then answer for " + sideWord(first) + ".";
      setBar([["Play the sequence", seqPlay, "go"], ["Another", function(){ seqAnother(); }], ["Menu", menu], ["Close", close]]);
    }
    function seqMaster(mg){
      var vm = mg.p.vm, lo = 8, hi = Math.max(lo + 1, vm.length - 6), k0 = lo + Math.floor(Math.random() * (hi - lo));
      var s = {mg:mg}; seqStart(s, vm, mg.p.fens, k0, 4, mg.side === "b", mg.name); S.mgRef = mg;
    }
    function seqMine(gl){
      var g = null; for (var i = 0; i < gl.length; i++) if (gl[i][10]) { g = gl[i]; break; } g = g || gl[0]; if (!g) { toast("No games loaded."); return; }
      var pr = parse(g[12]); if (!pr) { toast("That game has a move the board cannot read."); return; }
      var k0 = g[10] ? (g[2] === "W" ? 2 * g[10] - 2 : 2 * g[10] - 1) : Math.max(0, Math.floor(pr.vm.length / 2) - 2);
      seqStart({g:g}, pr.vm, pr.fens, k0, 4, g[2] === "B", "my game " + g[1]); S.gRef = g;
    }
    function seqAnother(){ var s = S; if (s && s.mgRef) seqMaster(s.mgRef); else if (s && s.gRef) { var pr = parse(s.gRef[12]); var k0 = 6 + Math.floor(Math.random() * Math.max(1, pr.vm.length - 12)); seqStart({g:s.gRef}, pr.vm, pr.fens, k0, 4, s.gRef[2] === "B", "my game " + s.gRef[1]); S.gRef = s.gRef; } else menu(); }
    function seqPlay(){
      var s = S; if (!s || s.playing) return; s.playing = true; s.k = s.k0; cards.textContent = ""; ex.textContent = "";
      setBoard(s.fens[s.k0], s.k0 ? s.vm[s.k0 - 1] : null, B.flipped);
      var t = setInterval(function(){
        if (S !== s) { clearInterval(t); return; }
        var m = s.vm[s.k], mv = B.chess.move({from:m.from, to:m.to, promotion:m.promotion}); if (!mv) { clearInterval(t); return; }
        B.last = mv; B.sel = null; B.targets = []; renderBoard(); s.k++;
        card(m.color === s.first ? "me" : "him", Math.ceil(s.k / 2) + (m.color === "w" ? "." : "…") + " " + m.san, coord(m));
        if (s.k >= s.k0 + s.len) { clearInterval(t); s.playing = false; seqForm(); }
      }, 1100);
    }
    function seqForm(){
      var s = S; qq.className = "mtq"; qq.textContent = "Answer for " + sideWord(s.first) + ", the side that moved first."; ex.textContent = "";
      var fields = [["Motive", "What was the first move trying to do?"], ["Downside", "What did it allow or cost?"], ["Silver lining", "What is still good, or what resource survives?"]], ta = {};
      fields.forEach(function(f){ var w = el("label", "mtf"); w.appendChild(el("span", "", f[0])); var t = el("textarea"); t.rows = 2; t.placeholder = f[1]; ta[f[0]] = t; w.appendChild(t); ex.appendChild(w); });
      var out = el("div", "mtres"); ex.appendChild(out);
      function vals(){ return {motive:ta.Motive.value.trim(), downside:ta.Downside.value.trim(), silver:ta["Silver lining"].value.trim()}; }
      function swing(){
        var a = s.fens[s.k0], b = s.fens[s.k0 + s.len]; return Promise.all([engineSearch(a, 3, 0), engineSearch(b, 3, 0)]).then(function(r){
          if (!r[0] || !r[1]) return ""; var f = s.first, sa = r[0].score / 100, sb = r[1].score / 100, wa = f === "w" ? sa : -sa, wb = (s.fens[s.k0 + s.len].split(" ")[1] === "w") ? sb : -sb;
          var me = function(x){ return (f === "w" ? x : -x); }; return "Shallow engine, from " + sideWord(f) + "'s side: " + (me(wa) >= 0 ? "+" : "") + me(wa).toFixed(1) + " before, " + (me(wb) >= 0 ? "+" : "") + me(wb).toFixed(1) + " after.";
        }).catch(function(){ return ""; });
      }
      function save(){
        var v = vals(); if (!v.motive && !v.downside && !v.silver) { toast("Write at least one line first."); return false; }
        var list = lj("twincoach-seq", []); list.push({t:Date.now(), name:s.name, fen:s.fens[s.k0], sans:s.vm.slice(s.k0, s.k0 + s.len).map(function(m){ return m.san; }), side:s.first, motive:v.motive, downside:v.downside, silver:v.silver}); sj("twincoach-seq", list.slice(-80)); toast("Saved to My notes."); return true;
      }
      setBar([["Check", function(){
        var v = vals(); out.textContent = "Checking…"; var sans = s.vm.slice(s.k0, s.k0 + s.len).map(function(m){ return m.san; }).join(" ");
        swing().then(function(txt){
          out.textContent = txt;
          var mkp = "Position FEN: " + s.fens[s.k0] + ". Moves played: " + sans + ". I judged for " + sideWord(s.first) + ". Motive: " + (v.motive || "(blank)") + ". Downside: " + (v.downside || "(blank)") + ". Silver lining: " + (v.silver || "(blank)") + ". In under 90 words: tell me what I got right, the one thing I missed, and a better one-line version of each of the three.";
          try { var cl = window.claude; if (!cl || !cl.use) return; cl.use("sample").then(function(sm){ if (!sm) return; var tmp = el("div", "mtcoach", "Coach is reading…"); out.appendChild(tmp); return sm(mkp, {cache:false}).then(function(r){ tmp.textContent = (r && r.text) || ""; }); }).catch(function(){}); } catch (e) {}
        });
      }, "go"], ["Save", function(){ save(); }], ["Replay", function(){ seqStart(s.src, s.vm, s.fens, s.k0, s.len, B.flipped, s.name); if (S) { S.mgRef = s.mgRef; S.gRef = s.gRef; } }], ["Another", seqAnother], ["Menu", menu]]);
    }
    function seqNotes(){
      var s = {kind:"notes", live:true}; S = s; clearAll(); tT.textContent = "My sequence notes"; var list = lj("twincoach-seq", []).slice(-3).reverse();
      list.forEach(function(n){ var c = card("me", n.name + " · " + n.sans.join(" "), ""); [["Motive", n.motive], ["Downside", n.downside], ["Silver lining", n.silver]].forEach(function(r){ if (r[1]) { c.appendChild(el("br")); c.appendChild(el("strong", "", r[0] + ": ")); c.appendChild(el("span", "", r[1])); } }); });
      setBar([["Menu", menu], ["Close", close]]);
    }

    // ---------- plumbing ----------
    var _tm = tryMove; tryMove = function(from, to){
      if (S && S.live && (S.kind === "guess" || S.kind === "read")) return masterMove(from, to);
      if (S && S.live && (S.kind === "seq" || S.kind === "review")) return false;
      return _tm.apply(this, arguments);
    };
    var _gp = gotoPly; gotoPly = function(n){ _gp.apply(this, arguments); if (S && S.live && S.kind === "review") review_sync(B.idx); };
    S = null;
    ["bStart", "bPrev", "bNext", "bEnd"].forEach(function(id){
      var b = document.getElementById(id); if (!b) return;
      b.addEventListener("click", function(e){ if (S && S.live && (S.kind === "guess" || S.kind === "read" || S.kind === "seq")) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    });
    var _ss = setScreen; setScreen = function(n){ if (S && S.live && n !== "train") close(); _ss.apply(this, arguments); };
    Q(".mtx").addEventListener("click", close);
    openBtn.addEventListener("click", function(){ if (S && S.live && !P.hidden) { close(); } else menu(); });
    S = null;
    window.__study = {menu:menu, close:close, review:reviewGame, masters:masters, seq:seqMaster, state:function(){ return S; }, games:MG};
  })();

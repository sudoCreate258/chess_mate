  // ---- Sight: mental-board training
  var SG = {mode:"colour", q:null, t0:0, streak:0, reveal:false, bp:null};
  function sgLoad(){ try { var j = JSON.parse(localStorage.getItem("twincoach-sight") || "null"); if (j && j.d) return j; } catch (e) {} return {d:{}, lvl:1}; }
  SG.store = sgLoad();
  function sgSave(){ try { localStorage.setItem("twincoach-sight", JSON.stringify(SG.store)); } catch (e) {} }
  var sg = document.createElement("div"); sg.className = "pz sight"; sg.id = "sight"; sg.hidden = true;
  sg.innerHTML = '<div class="pzhead"><b>Sight · the board in your head</b><span class="pzchip" id="sgStreak"></span></div>' +
    '<div class="pzctl"><select id="sgMode" aria-label="Sight drill">' +
    '<option value="colour">Square colour</option><option value="find">Find the square (no labels)</option><option value="yesno">Diagonal or knight?</option>' +
    '<option value="route">Knight route</option><option value="blindreplay">Blind replay of your games</option><option value="blindplay">Blindfold game vs engine</option></select>' +
    '<label class="sgopt"><input type="checkbox" id="sgFlip"> random side</label><label class="sgopt"><input type="checkbox" id="sgLab" checked> labels</label><button type="button" id="sgExit">Exit</button></div>' +
    '<div class="sgq" id="sgQ" aria-live="polite"></div><svg id="sgBoard" viewBox="0 0 320 320" hidden></svg>' +
    '<div class="pzctl" id="sgAns"></div><div class="pzmsg" id="sgMsg" aria-live="polite"></div><div class="pzstat" id="sgStat"></div>';
  pzEl.parentNode.insertBefore(sg, pzEl.nextSibling);
  var sgMode = document.getElementById("sgMode"), sgQ = document.getElementById("sgQ"), sgBoardEl = document.getElementById("sgBoard"), sgAns = document.getElementById("sgAns"),
      sgMsg = document.getElementById("sgMsg"), sgStat = document.getElementById("sgStat"), sgStreak = document.getElementById("sgStreak"),
      sgFlip = document.getElementById("sgFlip"), sgLab = document.getElementById("sgLab"), bSight = document.getElementById("bSight");
  var SGN = {colour:"Square colour", find:"Find the square", yesno:"Diagonal or knight", route:"Knight route", blindreplay:"Blind replay", blindplay:"Blindfold game"};
  var GL = {wk:"♔", wq:"♕", wr:"♖", wb:"♗", wn:"♘", wp:"♙", bk:"♚", bq:"♛", br:"♜", bb:"♝", bn:"♞", bp:"♟"};
  function rnd(n){ return Math.floor(Math.random() * n); }
  function sqN(f, r){ return FILES[f] + (r + 1); }
  function fr(s){ return [FILES.indexOf(s[0]), parseInt(s[1], 10) - 1]; }
  function isLight(s){ var a = fr(s); return (a[0] + a[1]) % 2 === 1; }
  function randSq(){ return sqN(rnd(8), rnd(8)); }
  function knightDist(a, b){
    var A = fr(a), Bq = fr(b), seen = {}, q = [[A[0], A[1], 0]]; seen[A[0] + "," + A[1]] = 1;
    while (q.length) { var c = q.shift(); if (c[0] === Bq[0] && c[1] === Bq[1]) return c[2];
      for (var i = 0; i < 8; i++) { var x = c[0] + KN[i][0], y = c[1] + KN[i][1], k = x + "," + y; if (x >= 0 && x < 8 && y >= 0 && y < 8 && !seen[k]) { seen[k] = 1; q.push([x, y, c[2] + 1]); } } }
    return 0;
  }
  function isKn(a, b){ var A = fr(a), Bq = fr(b), dx = Math.abs(A[0] - Bq[0]), dy = Math.abs(A[1] - Bq[1]); return (dx === 1 && dy === 2) || (dx === 2 && dy === 1); }
  function isDiag(a, b){ var A = fr(a), Bq = fr(b), dx = Math.abs(A[0] - Bq[0]), dy = Math.abs(A[1] - Bq[1]); return dx === dy && dx > 0; }
  function sgRec(mode, ok, ms){
    var d = SG.store.d[mode] || (SG.store.d[mode] = {n:0, ok:0, best:0, ms:0}); d.n++; if (ok) d.ok++; d.ms += ms || 0;
    if (ok) { SG.streak++; if (SG.streak > d.best) d.best = SG.streak; } else SG.streak = 0; sgSave(); sgStatLine();
  }
  function sgStatLine(){
    var d = SG.store.d[SG.mode]; sgStreak.textContent = "Streak " + SG.streak;
    if (!d || !d.n) { sgStat.textContent = SGN[SG.mode] + ": no attempts yet. Your own numbers will build here (stored on this device only)."; return; }
    var avg = d.ms ? " · avg " + (d.ms / d.n / 1000).toFixed(1) + "s" : "";
    sgStat.textContent = SGN[SG.mode] + ": " + d.ok + "/" + d.n + " (" + Math.round(100 * d.ok / d.n) + "%)" + avg + " · best streak " + d.best;
  }
  function sgDraw(o){
    o = o || {}; while (sgBoardEl.firstChild) sgBoardEl.removeChild(sgBoardEl.firstChild);
    var S = 40, fl = !!o.flipped;
    for (var f = 0; f < 8; f++) for (var r = 0; r < 8; r++) {
      var s = sqN(f, r), x = (fl ? 7 - f : f) * S, y = (fl ? r : 7 - r) * S;
      mk("rect", {x:x, y:y, width:S, height:S, fill:isLight(s) ? "var(--sqL)" : "var(--sqD)", "data-sq":s}, sgBoardEl);
      var h = o.hl && o.hl[s]; if (h) mk("rect", {x:x, y:y, width:S, height:S, fill:h, opacity:".6", "pointer-events":"none"}, sgBoardEl);
      if (o.labels) {
        if ((fl ? f === 7 : f === 0)) { var t = mk("text", {x:x + 2, y:y + 10, "font-size":"9", fill:"var(--fg)", opacity:".75", "pointer-events":"none"}, sgBoardEl); t.textContent = r + 1; }
        if ((fl ? r === 7 : r === 0)) { var t2 = mk("text", {x:x + S - 8, y:y + S - 3, "font-size":"9", fill:"var(--fg)", opacity:".75", "pointer-events":"none"}, sgBoardEl); t2.textContent = FILES[f]; }
      }
      var pc = o.chess && o.chess.get(s);
      if (pc) { var g = mk("text", {x:x + S / 2, y:y + S * .78, "text-anchor":"middle", "font-size":"30", fill:"var(--fg)", "pointer-events":"none"}, sgBoardEl); g.textContent = GL[pc.color + pc.type]; }
    }
    sgBoardEl.hidden = false;
  }
  sgBoardEl.addEventListener("click", function(e){ var s = e.target.getAttribute && e.target.getAttribute("data-sq"); if (s) sgClick(s); });
  function sgBtn(label, fn, cls){ var b = document.createElement("button"); b.type = "button"; b.textContent = label; if (cls) b.className = cls; b.addEventListener("click", fn); sgAns.appendChild(b); return b; }
  function sgSay(t, cls){ sgMsg.textContent = ""; var s = document.createElement("span"); if (cls) s.className = cls; s.textContent = t; sgMsg.appendChild(s); }
  function sgNew(){
    var m = SG.mode; sgAns.innerHTML = ""; sgMsg.textContent = ""; sgQ.textContent = ""; SG.t0 = Date.now(); SG.q = null; sgBoardEl.hidden = true;
    if (m === "colour") {
      var s = randSq(); SG.q = {s:s}; sgQ.textContent = s;
      sgBtn("Light", function(){ sgAnswerColour(true); }); sgBtn("Dark", function(){ sgAnswerColour(false); });
    } else if (m === "find") {
      var s2 = randSq(), fl = sgFlip.checked && Math.random() < .5; SG.q = {s:s2, fl:fl}; sgQ.textContent = "Click " + s2; sgDraw({labels:sgLab.checked, flipped:fl});
    } else if (m === "yesno") {
      var wantTrue = Math.random() < .5, kind = Math.random() < .5 ? "diag" : "kn", a, b, tries = 0;
      do { a = randSq(); b = randSq(); tries++; var ok = kind === "diag" ? isDiag(a, b) : isKn(a, b); } while ((ok !== wantTrue || a === b) && tries < 400);
      SG.q = {a:a, b:b, kind:kind, ans:kind === "diag" ? isDiag(a, b) : isKn(a, b)};
      sgQ.textContent = kind === "diag" ? a + " and " + b + ": same diagonal?" : "Is " + b + " one knight move from " + a + "?";
      sgBtn("Yes", function(){ sgAnswerYN(true); }); sgBtn("No", function(){ sgAnswerYN(false); });
    } else if (m === "route") {
      var a2, b2, d; do { a2 = randSq(); b2 = randSq(); d = knightDist(a2, b2); } while (d < 2 || d > 4);
      var fl2 = sgFlip.checked && Math.random() < .5;
      SG.q = {a:a2, b:b2, cur:a2, path:[a2], opt:d, fl:fl2, done:false}; sgQ.textContent = "Knight " + a2 + " → " + b2 + " in the fewest moves"; sgRouteDraw();
      sgBtn("Restart", function(){ SG.q.cur = SG.q.a; SG.q.path = [SG.q.a]; SG.q.done = false; sgMsg.textContent = ""; sgRouteDraw(); });
    } else if (m === "blindreplay") sgReplayStart();
    else if (m === "blindplay") sgBlindStart();
    sgStatLine();
  }
  function sgAfter(){ sgBtn("Next", sgNew, "go"); }
  function sgAnswerColour(light){
    if (!SG.q || SG.q.done) return; SG.q.done = true; var ms = Date.now() - SG.t0, ok = light === isLight(SG.q.s);
    sgRec("colour", ok, ms); sgSay(ok ? "Right · " + (ms / 1000).toFixed(1) + "s" : SG.q.s + " is " + (isLight(SG.q.s) ? "light" : "dark") + ". Tip: a1, c1, e1, g1 are dark; same file parity rule: a1 dark, then alternate.", ok ? "good" : "bad"); sgAns.innerHTML = ""; sgAfter();
  }
  function sgAnswerYN(v){
    if (!SG.q || SG.q.done) return; SG.q.done = true; var ms = Date.now() - SG.t0, ok = v === SG.q.ans;
    sgRec("yesno", ok, ms); sgSay(ok ? "Right · " + (ms / 1000).toFixed(1) + "s" : "It is " + (SG.q.ans ? "yes" : "no") + ".", ok ? "good" : "bad"); sgAns.innerHTML = ""; sgAfter();
  }
  function sgRouteDraw(){
    var hl = {}; SG.q.path.forEach(function(s){ hl[s] = "var(--brass)"; }); hl[SG.q.b] = "var(--good)"; hl[SG.q.cur] = "var(--signal)";
    if (SG.q.done) hl[SG.q.cur] = "var(--good)"; sgDraw({labels:sgLab.checked, flipped:SG.q.fl, hl:hl});
  }
  function sgClick(s){
    var q = SG.q; if (!q || q.done) return;
    if (SG.mode === "find") {
      q.done = true; var ms = Date.now() - SG.t0, ok = s === q.s; sgRec("find", ok, ms);
      var hl = {}; hl[q.s] = "var(--good)"; if (!ok) hl[s] = "var(--signal)"; sgDraw({labels:true, flipped:q.fl, hl:hl});
      sgSay(ok ? "Right · " + (ms / 1000).toFixed(1) + "s" : "That was " + s + ". The target " + q.s + " is green.", ok ? "good" : "bad"); sgAfter();
    } else if (SG.mode === "route") {
      if (!isKn(q.cur, s)) { sgSay("Not a knight move from " + q.cur + ".", "bad"); return; }
      q.cur = s; q.path.push(s);
      if (s === q.b) { q.done = true; var used = q.path.length - 1, ok2 = used === q.opt; sgRec("route", ok2, Date.now() - SG.t0); sgRouteDraw();
        sgSay(ok2 ? "Shortest route (" + used + " moves)." : used + " moves; the shortest is " + q.opt + ".", ok2 ? "good" : "bad"); sgAns.innerHTML = ""; sgAfter(); }
      else sgRouteDraw();
    }
  }
  // blind replay of his own games
  function sgReplayStart(){
    var lvl = SG.store.lvl || 1, plies = 6 + 4 * lvl, pool = GAMES.filter(function(g){ return g[12] && g[12].split(" ").length >= plies + 2; });
    if (!pool.length) { sgSay("No game long enough yet.", "bad"); return; }
    var g = pool[rnd(pool.length)], mv = g[12].split(" ").slice(0, plies), c = new Chess();
    for (var i = 0; i < mv.length; i++) if (!c.move(mv[i])) { mv = mv.slice(0, i); break; }
    SG.bp = {game:g, mv:mv, i:0, c:c, qs:[], qi:0, right:0, phase:"play"};
    sgQ.textContent = "Game vs " + (g[7]) + " · " + g[5] + " · " + g[6]; sgSay("Keep the board in your head. Moves come one at a time. " + plies + " plies at level " + lvl + ".");
    sgReplayStep();
  }
  function sgReplayStep(){
    var b = SG.bp; sgAns.innerHTML = "";
    if (b.i < b.mv.length) {
      var n = Math.floor(b.i / 2) + 1, label = (b.i % 2 === 0 ? n + ". " : n + "… ") + b.mv[b.i];
      sgQ.textContent = label; b.c.move(b.mv[b.i]); b.i++; sgBtn("Next move", sgReplayStep, "go");
    } else {
      var occ = [], emp = []; for (var f = 0; f < 8; f++) for (var r = 0; r < 8; r++) { var s = sqN(f, r); (b.c.get(s) ? occ : emp).push(s); }
      function pick(a){ return a.splice(rnd(a.length), 1)[0]; }
      b.qs = [pick(occ), pick(occ), pick(emp)].sort(function(){ return Math.random() - .5; }); b.qi = 0; b.phase = "ask"; sgReplayAsk();
    }
  }
  function sgReplayAsk(){
    var b = SG.bp; sgAns.innerHTML = ""; sgQ.textContent = "What is on " + b.qs[b.qi] + "?  (" + (b.qi + 1) + "/3)"; b.t = Date.now();
    sgBtn("Empty", function(){ sgReplayAnswer(""); });
    ["wk", "wq", "wr", "wb", "wn", "wp", "bk", "bq", "br", "bb", "bn", "bp"].forEach(function(k){ sgBtn(GL[k], function(){ sgReplayAnswer(k); }).setAttribute("aria-label", (k[0] === "w" ? "White " : "Black ") + {k:"king", q:"queen", r:"rook", b:"bishop", n:"knight", p:"pawn"}[k[1]]); });
  }
  function sgReplayAnswer(k){
    var b = SG.bp, s = b.qs[b.qi], pc = b.c.get(s), truth = pc ? pc.color + pc.type : "", ok = k === truth; if (ok) b.right++;
    sgRec("blindreplay", ok, Date.now() - b.t);
    sgSay((ok ? "Right. " : "Missed. ") + s + " holds " + (truth ? (truth[0] === "w" ? "White " : "Black ") + {k:"king", q:"queen", r:"rook", b:"bishop", n:"knight", p:"pawn"}[truth[1]] : "nothing") + ".", ok ? "good" : "bad");
    b.qi++;
    if (b.qi < 3) { sgBtn("Next square", sgReplayAsk, "go"); sgAnswerLock(); }
    else {
      sgAns.innerHTML = ""; var lvl = SG.store.lvl || 1; if (b.right === 3) lvl = Math.min(8, lvl + 1); else if (b.right <= 1) lvl = Math.max(1, lvl - 1); SG.store.lvl = lvl; sgSave();
      sgQ.textContent = b.right + "/3 · next level " + lvl; sgBtn("Show the board", function(){ sgDraw({labels:true, chess:b.c}); }); sgAfter();
    }
  }
  function sgAnswerLock(){ var bs = sgAns.querySelectorAll("button"); }
  // blindfold game
  function sgBlindStart(){
    var c = new Chess(); SG.bp = {c:c, log:[], busy:false, peeks:0, illegal:0, over:false};
    sgQ.textContent = "You are White. Type your move (e4, Nf3, O-O). The board stays hidden.";
    sgRenderBlind();
  }
  function sgRenderBlind(){
    var b = SG.bp; sgAns.innerHTML = ""; var inp = document.createElement("input"); inp.type = "text"; inp.id = "sgIn"; inp.autocomplete = "off"; inp.setAttribute("aria-label", "Your move"); inp.placeholder = "your move"; inp.className = "sgin";
    inp.addEventListener("keydown", function(e){ if (e.key === "Enter") sgBlindMove(inp.value); });
    sgAns.appendChild(inp); sgBtn("Play", function(){ sgBlindMove(inp.value); }, "go"); sgBtn("Peek (counts)", sgPeek);
    sgBtn("Resign / new game", sgBlindStart);
    var mv = b.c.history(), out = []; for (var i = 0; i < mv.length; i += 2) out.push((i / 2 + 1) + ". " + mv[i] + (mv[i + 1] ? " " + mv[i + 1] : ""));
    sgMsg.textContent = ""; var sp = document.createElement("span"); sp.textContent = out.join("  ") || "No moves yet."; sgMsg.appendChild(sp);
  }
  function sgPeek(){ var b = SG.bp; b.peeks++; sgDraw({labels:true, chess:b.c}); setTimeout(function(){ if (SG.mode === "blindplay") sgBoardEl.hidden = true; }, 3000); }
  function sgBlindMove(txt){
    var b = SG.bp; if (b.busy || b.over) return; txt = (txt || "").trim().replace(/[+#!?]/g, "").replace(/0-0-0/g, "O-O-O").replace(/0-0/g, "O-O"); if (!txt) return;
    var m = b.c.move(txt); if (!m && /^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(txt)) m = b.c.move({from:txt.slice(0, 2), to:txt.slice(2, 4), promotion:txt[4]});
    if (!m) { b.illegal++; sgRec("blindplay", false, 0); sgRenderBlind(); var sp = document.createElement("div"); sp.className = "bad"; sp.textContent = "Not legal in the position as it really is. Your picture is off (illegal tries: " + b.illegal + ")."; sgMsg.appendChild(sp); document.getElementById("sgIn").focus(); return; }
    sgRec("blindplay", true, 0);
    if (!b.c.moves().length) return sgBlindEnd();
    b.busy = true; sgMsg.textContent = "Engine is thinking…";
    engineSearch(b.c.fen(), 2, 30).then(function(r){
      b.busy = false; if (r) b.c.move({from:r.from, to:r.to, promotion:r.promotion});
      if (!b.c.moves().length) return sgBlindEnd(); sgRenderBlind(); var el = document.getElementById("sgIn"); if (el) el.focus();
    });
  }
  function sgBlindEnd(){
    var b = SG.bp; b.over = true; var res = b.c.in_check() ? (b.c.turn() === "b" ? "Checkmate. You win." : "Checkmate. You lost.") : "Stalemate. Draw.";
    sgDraw({labels:true, chess:b.c}); sgAns.innerHTML = ""; sgQ.textContent = res; sgSay("Illegal tries: " + b.illegal + " · peeks: " + b.peeks + ". The engine is shallow, so a win here shows your picture held, not strength.");
    sgBtn("New blindfold game", sgBlindStart, "go");
  }
  function openSight(){
    if (typeof exitPuzzle === "function") exitPuzzle(); sg.hidden = false; bSight.setAttribute("aria-pressed", "true"); SG.streak = 0; sgNew();
  }
  function closeSight(){ sg.hidden = true; bSight.setAttribute("aria-pressed", "false"); sgBoardEl.hidden = true; }
  bSight.addEventListener("click", function(){ if (sg.hidden) openSight(); else closeSight(); });
  document.getElementById("sgExit").addEventListener("click", closeSight);
  sgMode.addEventListener("change", function(){ SG.mode = sgMode.value; SG.streak = 0; sgNew(); });
  sgLab.addEventListener("change", function(){ if (SG.mode === "find" || SG.mode === "route") sgNew(); });

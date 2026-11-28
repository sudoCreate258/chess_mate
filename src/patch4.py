import json
s=open('coach.html').read()
old=open('search_old.js').read(); new=open('search.js').read()
assert s.count(old)==2, s.count(old)
s=s.replace(old,new)
oldh="onmessage=function(e){postMessage({id:e.data.id,res:rootSearch(e.data.fen,e.data.depth,e.data.rand)});};"
assert oldh in s
s=s.replace(oldh,"onmessage=function(e){var d=e.data;postMessage({id:d.id,res:d.op===\"all\"?rootSearch.all(d.fen,d.depth):rootSearch(d.fen,d.depth,d.rand)});};",1)
pz=open('puzzles.json').read()
s=s.replace('var MIRROR=','var PUZZLES='+pz+';\nvar MIRROR=',1)

css='''.pz{width:100%;max-width:440px;border:1px solid var(--brass);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;font-size:13px}
.pz[hidden]{display:none}
.pzhead{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.pzhead b{font:500 14px var(--font-d)}
.pzchip{font:500 12px var(--font-m);padding:2px 8px;border-radius:999px;border:1px solid var(--line)}
.pzmsg{min-height:3.2em;line-height:1.45}
.pzmsg .bad{color:var(--signal)} .pzmsg .good{color:var(--good)} .pzmsg .rule{display:block;margin-top:4px;color:var(--muted)}
.pzctl{display:flex;gap:6px;flex-wrap:wrap}
.pzctl button,.pzctl select{font:500 12.5px var(--font-b);padding:6px 9px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--fg);cursor:pointer}
.pzctl select{background:var(--bg)}
.pzctl button.go{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.pzctl button[hidden]{display:none}
.pzstat{font-size:12px;color:var(--muted)}
.say{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;color:var(--muted);margin-left:10px;cursor:pointer}
.listen{display:inline-block;margin-top:6px;font:500 11.5px var(--font-b);padding:2px 8px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--muted);cursor:pointer}
.chead{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px}
.chead h2{margin:0}
.btns{display:flex;gap:6px}
'''
s=s.replace('.bcap{',css+'.bcap{',1)

# HTML
s=s.replace('<button type="button" id="bReset">Reset</button>','<button type="button" id="bReset">Reset</button>\n        <button type="button" id="bPuz">Puzzles</button>',1)
pzhtml='''      <div class="pz" id="pz" hidden>
        <div class="pzhead"><b id="pzTitle">Puzzle</b><span class="pzchip" id="pzRate"></span></div>
        <div class="pzmsg" id="pzMsg" aria-live="polite"></div>
        <div class="pzctl">
          <select id="pzFilter" aria-label="Puzzle type"><option value="mix">Mix</option><option value="your-blunder">You missed it</option><option value="win-material">Win material</option><option value="mate">Mates</option><option value="misses">My misses</option></select>
          <button type="button" id="pzHint">Hint</button><button type="button" id="pzShow">Show solution</button>
          <button type="button" class="go" id="pzNext">Next puzzle</button><button type="button" id="pzExit">Exit</button>
        </div>
        <div class="pzstat" id="pzStat"></div>
      </div>
'''
s=s.replace('      <div class="bcap" id="bcap" aria-live="polite"></div>',pzhtml+'      <div class="bcap" id="bcap" aria-live="polite"></div>',1)
s=s.replace('    <div>\n      <h2>Ask your coach</h2>\n      <div class="chips" id="chips"></div>\n    </div>','    <div>\n      <div class="chead"><h2>Ask your coach</h2><label class="say"><input type="checkbox" id="sayOn"> Read replies aloud</label><button type="button" class="alt" id="hush" hidden>Stop voice</button></div>\n      <div class="chips" id="chips"></div>\n    </div>',1)
assert 'id="sayOn"' in s
s=s.replace('<button class="send" id="send" type="submit">Ask</button>','<div class="btns"><button type="button" class="alt" id="talk">Talk</button><button class="send" id="send" type="submit">Ask</button></div>',1)

js=r'''
  /* ---------- puzzles ---------- */
  var THEME_LABEL = {"your-blunder":"You missed this","win-material":"Win material","mate":"Forced mate"};
  var RULE = {"your-blunder":"Rule: before you move, ask what can be taken, then look for what you missed.","win-material":"Rule: look at forcing moves first: checks, captures, threats.","mate":"Rule: check every check before anything quiet."};
  var P = {cur:null, busy:false, solved:false, tries:0, hints:0, failed:false, rated:false, filter:"mix"};
  function loadStore(){ try { var j = JSON.parse(localStorage.getItem("twincoach-pz") || "null"); if (j && j.rating) return j; } catch (e) {} return {rating:800, streak:0, solved:0, tried:0, done:{}, misses:[]}; }
  P.store = loadStore();
  function saveStore(){ try { localStorage.setItem("twincoach-pz", JSON.stringify(P.store)); } catch (e) {} }
  var pzEl = document.getElementById("pz"), pzTitle = document.getElementById("pzTitle"), pzRate = document.getElementById("pzRate"), pzMsg = document.getElementById("pzMsg"),
      pzStat = document.getElementById("pzStat"), pzFilter = document.getElementById("pzFilter"), pzHint = document.getElementById("pzHint"), pzShow = document.getElementById("pzShow"),
      pzNext = document.getElementById("pzNext"), pzExit = document.getElementById("pzExit"), bPuz = document.getElementById("bPuz");

  function engineAll(fen, depth){
    return new Promise(function(resolve){
      var w = getWorker();
      function sync(){ setTimeout(function(){ try { resolve(rootSearch.all(fen, depth)); } catch (e) { resolve([]); } }, 30); }
      if (!w) return sync();
      var id = ++reqId; pending[id] = function(res){ if (res === undefined) sync(); else resolve(res); };
      w.postMessage({id:id, op:"all", fen:fen, depth:depth});
    });
  }
  function msg(parts){            // parts: [[text, cls?], ...] built with textContent
    pzMsg.textContent = "";
    parts.forEach(function(p){ var sp = document.createElement("span"); sp.textContent = p[0]; if (p[1]) sp.className = p[1]; pzMsg.appendChild(sp); });
    if (typeof sayOn !== "undefined" && sayOn.checked) speak(pzMsg.textContent);
  }
  function statLine(){
    var st = P.store;
    pzStat.textContent = "Practice rating " + st.rating + " · streak " + st.streak + " · solved " + st.solved + " of " + st.tried + " · misses " + st.misses.length + ". Ratings here are made up for this page and mean nothing on chess.com.";
  }
  function ratingUpdate(sc){
    if (P.rated) return; P.rated = true;
    var st = P.store, exp = 1 / (1 + Math.pow(10, (P.cur.rating - st.rating) / 400));
    st.rating = Math.max(100, Math.round(st.rating + 32 * (sc - exp))); st.tried++; if (sc >= 0.5) st.solved++;
    st.streak = sc === 1 ? st.streak + 1 : 0; st.done[P.cur.id] = {ok: sc === 1};
    var i = st.misses.indexOf(P.cur.id);
    if (sc === 0 && i < 0) st.misses.push(P.cur.id); if (sc === 1 && i > -1) st.misses.splice(i, 1);
    saveStore(); statLine();
  }
  function pickPuzzle(){
    var st = P.store, list = P.filter === "misses" ? PUZZLES.filter(function(p){ return st.misses.indexOf(p.id) > -1; }) : PUZZLES.filter(function(p){ return P.filter === "mix" || p.theme === P.filter; });
    if (!list.length) return null;
    var fresh = list.filter(function(p){ return !(st.done[p.id] && st.done[p.id].ok) || P.filter === "misses"; }); if (fresh.length) list = fresh;
    var others = list.filter(function(p){ return !P.cur || p.id !== P.cur.id; }); if (others.length) list = others;
    list = list.slice().sort(function(a, b){ return Math.abs(a.rating - st.rating) - Math.abs(b.rating - st.rating); });
    var top = list.slice(0, 4); return top[Math.floor(Math.random() * top.length)];
  }
  function startPuzzle(p){
    if (!p) { pzEl.hidden = false; msg([["No puzzles in this group yet. Pick another type.", ""]]); return; }
    if (B.vs) { B.vs = null; vsStop.hidden = true; }
    var t = new Chess(); t.load(p.fen); B.chess = t; B.game = null; B.flag = -1; B.last = null; B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; B.caption = "";
    B.flipped = p.side === "b"; P.cur = p; P.busy = false; P.solved = false; P.tries = 0; P.hints = 0; P.failed = false; P.rated = false;
    pzEl.hidden = false; bPuz.setAttribute("aria-pressed", "true");
    pzTitle.textContent = "Puzzle · " + THEME_LABEL[p.theme] + (p.theme === "your-blunder" ? " · from your game, move " + p.move : "");
    pzRate.textContent = "Rated " + p.rating;
    msg([[(p.side === "w" ? "White" : "Black") + " to move. Find the best move.", ""]]); statLine(); renderBoard();
  }
  function exitPuzzle(){
    if (!P.cur && pzEl.hidden) return;
    P.cur = null; P.busy = false; pzEl.hidden = true; bPuz.setAttribute("aria-pressed", "false");
  }
  function lineAfter(fen, uci){
    var c = new Chess(fen), m = c.move({from:uci.slice(0, 2), to:uci.slice(2, 4), promotion:uci[4]}); if (!m) return Promise.resolve([]);
    var out = [m.san];
    return engineSearch(c.fen(), 2, 0).then(function(r){
      if (!r) return out; var m2 = c.move({from:r.from, to:r.to, promotion:r.promotion}); if (m2) out.push(m2.san);
      return engineSearch(c.fen(), 3, 0).then(function(r2){ if (r2) { var m3 = c.move({from:r2.from, to:r2.to, promotion:r2.promotion}); if (m3) out.push(m3.san); } return out; });
    });
  }
  function explain(prefix, played){
    var p = P.cur;
    lineAfter(p.fen, played).then(function(line){
      if (P.cur !== p) return;
      var parts = [[prefix + " ", "good"], ["Best line: " + line.join(" ") + ". ", ""]];
      if (p.theme === "your-blunder" && p.played) {
        var cost = p.pls == null ? null : Math.max(0, (p.bs - p.pls) / 100);
        parts.push(["In your game you played " + sanFor(p.fen, p.played) + (cost && cost < 50 ? ", which cost about " + cost.toFixed(1) + " pawns." : ", which was much worse."), ""]);
      } else if (p.theme === "mate") parts.push(["This leads to a forced mate.", ""]);
      else parts.push(["It wins about " + Math.min(9, Math.round(p.bs / 100)) + " pawns.", ""]);
      parts.push([" " + RULE[p.theme], "rule"]);
      msg(parts);
    });
  }
  function onSolved(played){
    P.solved = true; B.sel = null; B.targets = [];
    ratingUpdate(P.failed ? 0 : (P.hints ? 0.5 : 1));
    msg([["Solved. Working out the line…", "good"]]); renderBoard();
    explain(P.failed ? "Got it on a retry." : (P.hints ? "Solved with a hint." : "Solved first try."), played);
  }
  function onWrong(played){
    P.busy = true; P.failed = true; ratingUpdate(0);
    var p = P.cur, after = B.chess.fen(), san = B.last ? B.last.san : played;
    msg([["Checking what " + san + " allows…", "bad"]]); renderBoard();
    Promise.all([engineAll(p.fen, 3), engineSearch(after, 2, 0)]).then(function(r){
      if (P.cur !== p) return;
      var all = r[0] || [], rep = r[1], mine = all.filter(function(x){ return x.from + x.to + (x.promotion || "") === played; })[0], best = all[0];
      var delta = (mine && best) ? Math.max(0, (best.score - mine.score) / 100) : 0, repSan = "";
      if (rep) { var t = new Chess(after), m = t.move({from:rep.from, to:rep.to, promotion:rep.promotion}); if (m) { repSan = m.san; B.arrows = [[rep.from, rep.to]]; } }
      var cost = delta >= 50 ? "a lot" : delta >= 0.5 ? "about " + delta.toFixed(1) + " pawns" : "less than a pawn, but there is better";
      msg([[san + " gives up " + cost + "." + (repSan ? " The reply to fear is " + repSan + ". " : " "), "bad"], ["Look again. Hint if you need it.", ""]]);
      renderBoard();
      setTimeout(function(){
        if (P.cur !== p || P.solved) return;
        B.chess.undo(); var h = B.chess.history({verbose:true}); B.last = h.length ? h[h.length - 1] : null; B.arrows = []; P.busy = false; renderBoard();
      }, 2600);
    });
  }
  var _tm = tryMove;
  tryMove = function(from, to){
    if (!P.cur) return _tm(from, to);
    if (P.solved || P.busy) return false;
    var piece = B.chess.get(from), promo = (piece && piece.type === "p" && (to[1] === "8" || to[1] === "1")) ? "q" : "";
    var uci = from + to + promo, good = P.cur.ok.indexOf(uci) > -1;
    if (!_tm(from, to)) return false;
    P.tries++;
    if (good) onSolved(uci); else onWrong(uci);
    return true;
  };
  var _sel2 = selectSq;
  selectSq = function(sq){ if (P.cur && (P.solved || P.busy)) { B.sel = null; B.targets = []; return; } _sel2(sq); };
  function showSolution(){
    var p = P.cur; if (!p || P.busy) return;
    if (!P.solved) {
      ratingUpdate(0); P.solved = true; P.failed = true;
      var m = B.chess.move({from:p.best.slice(0, 2), to:p.best.slice(2, 4), promotion:p.best[4]}); if (m) B.last = m;
      B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; renderBoard(); explain("Solution.", p.best);
    }
  }
  pzHint.addEventListener("click", function(){
    var p = P.cur; if (!p || P.solved || P.busy) return; P.hints++;
    var b = p.best;
    if (P.hints === 1) { B.marks = {}; B.marks[b.slice(0, 2)] = 1; msg([["Hint 1: move this piece. Ask what it can do that nothing else can.", ""]]); renderBoard(); }
    else if (P.hints === 2) { B.arrows = [[b.slice(0, 2), b.slice(2, 4)]]; msg([["Hint 2: this is the move. Play it, or tap Show solution to see why.", ""]]); renderBoard(); }
    else showSolution();
  });
  pzShow.addEventListener("click", showSolution);
  pzNext.addEventListener("click", function(){ startPuzzle(pickPuzzle()); });
  pzExit.addEventListener("click", function(){ exitPuzzle(); resetFree(); });
  pzFilter.addEventListener("change", function(){ P.filter = pzFilter.value; startPuzzle(pickPuzzle()); });
  bPuz.addEventListener("click", function(){ if (P.cur || !pzEl.hidden) { exitPuzzle(); resetFree(); } else startPuzzle(pickPuzzle()); });
  var _lg3 = loadGame; loadGame = function(g, ply){ exitPuzzle(); _lg3(g, ply); };
  var _rf3 = resetFree; resetFree = function(){ exitPuzzle(); _rf3(); };
  var _sv3 = startVs; startVs = function(h){ exitPuzzle(); _sv3(h); };
  bind("vsNew", function(){}); // keep binding order stable
'''
s=s.replace('\n  var chips = document.getElementById("chips");', js+'\n  var chips = document.getElementById("chips");',1)

# voice
voice=r'''
  /* ---------- voice ---------- */
  var sayOn = document.getElementById("sayOn"), hush = document.getElementById("hush"), talk = document.getElementById("talk");
  try { sayOn.checked = localStorage.getItem("twincoach-say") === "1"; } catch (e) {}
  sayOn.addEventListener("change", function(){ try { localStorage.setItem("twincoach-say", sayOn.checked ? "1" : "0"); } catch (e) {} if (!sayOn.checked) stopSpeaking(); });
  function pickVoice(){
    var vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    return vs.filter(function(v){ return /^en/i.test(v.lang) && /natural|google|samantha|daniel|aria|jenny/i.test(v.name); })[0] || vs.filter(function(v){ return /^en/i.test(v.lang); })[0] || null;
  }
  function stopSpeaking(){ try { speechSynthesis.cancel(); } catch (e) {} hush.hidden = true; if (!busy) state("idle"); }
  function speak(text){
    if (!("speechSynthesis" in window) || !text) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/\s+/g, " ")), v = pickVoice(); if (v) u.voice = v; u.rate = 1.02;
      u.onstart = function(){ state("speaking"); hush.hidden = false; };
      u.onend = u.onerror = function(){ hush.hidden = true; if (!busy) state("idle"); };
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  hush.addEventListener("click", stopSpeaking);
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false, heard = "";
  if (!SR) { talk.hidden = true; }
  else talk.addEventListener("click", function(){
    if (listening && rec) { rec.stop(); return; }
    stopSpeaking(); err.hidden = true; heard = "";
    try {
      rec = new SR(); rec.lang = "en-US"; rec.interimResults = true; rec.continuous = false;
      rec.onstart = function(){ listening = true; talk.textContent = "Listening… tap to stop"; state("thinking"); };
      rec.onresult = function(e){ var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; heard = t; q.value = t; };
      rec.onerror = function(e){
        var c = e && e.error;
        err.textContent = (c === "not-allowed" || c === "service-not-allowed") ? "The microphone is blocked in this view. Use your keyboard's dictation key to talk, or allow microphone access for this page." : c === "no-speech" ? "I didn't hear anything. Tap Talk and try again." : "Voice input didn't work here. Type or use your keyboard's dictation key.";
        err.hidden = false;
      };
      rec.onend = function(){ listening = false; talk.textContent = "Talk"; if (!busy) state("idle"); var t = heard; heard = ""; if (t) ask(t); };
      rec.start();
    } catch (e) { err.textContent = "Voice input isn't available in this view. Use your keyboard's dictation key."; err.hidden = false; listening = false; talk.textContent = "Talk"; }
  });
'''
s=s.replace('\n  add("coach", "I\'m your twin',voice+'\n  add("coach", "I\'m your twin',1)
assert 'function speak(text)' in s
# Listen buttons on coach messages
oldadd='    thread.appendChild(d); thread.scrollTop = thread.scrollHeight; return body;'
assert oldadd in s
s=s.replace(oldadd,'''    if (role !== "me" && "speechSynthesis" in window) { var lb = document.createElement("button"); lb.type = "button"; lb.className = "listen"; lb.textContent = "Listen"; lb.addEventListener("click", function(){ speak(body.textContent); }); d.appendChild(document.createElement("br")); d.appendChild(lb); }
    thread.appendChild(d); thread.scrollTop = thread.scrollHeight; return body;''',1)
# auto speak after reply
oldr='      body.textContent = res.text;\n'
assert oldr in s
s=s.replace(oldr,'      body.textContent = res.text;\n      if (sayOn.checked) speak(res.text);\n',1)
open('coach.html','w').write(s)
open('test_page.html','w').write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>'+s+'</body></html>')

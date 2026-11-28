  // ================= v25: Study games (guess the move on the playable board) =================
  (function(){
    var STUDY_RAW = /*LIB*/[];
    var KEY = "twincoach-study", $ = $id;
    function today(){ return dayKey(); }
    function load(){ var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} if (!s || s.day !== today()) s = {day:today(), picks:null, prog:{}}; return s; }   // anything from an earlier day is dropped here
    function save(s){ try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    // purge: only today's record is ever kept
    save(load());
    // ---- convert every game to verified moves; drop any that fail to replay
    function norm(s){ return s.replace(/[x+#=!?:\-]/g, ""); }
    function clean(t){ return t.replace(/^\d+\.+/, "").replace(/[!?]+$/g, "").replace(/0-0-0/g, "O-O-O").replace(/0-0/g, "O-O"); }
    function resolve(c, tok){
      tok = clean(tok); if (!tok) return null;
      var m = null;
      try { m = c.move(tok); } catch (e) { m = null; }
      if (m) return m;
      var want = norm(tok), legal = c.moves({verbose:true}), hit = [];
      for (var i = 0; i < legal.length; i++) {
        var L = legal[i], mv = c.move({from:L.from, to:L.to, promotion:L.promotion || undefined});
        if (mv) { var s = norm(mv.san || ""); c.undo(); if (s === want) hit.push(L); }
      }
      if (hit.length !== 1) return null;
      return c.move({from:hit[0].from, to:hit[0].to, promotion:hit[0].promotion || undefined});
    }
    var LIB = [], DROPPED = [];
    function addGame(g){
      if (!g || !g.m || byIdTmp[g.id]) return false;
      var c = new Chess(), toks = g.m.replace(/\{[^}]*\}/g, " ").split(/\s+/).filter(function(t){ return t && !/^\d+\.+$/.test(t) && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t); }), mv = [], ok = true;
      for (var i = 0; i < toks.length; i++) {
        var m = resolve(c, toks[i]);
        if (!m) { ok = false; DROPPED.push(g.id + "@" + (i + 1) + ":" + toks[i]); break; }
        mv.push({f:m.from, t:m.to, p:m.promotion || "", s:m.san});
      }
      if (!ok || mv.length < 12) return false;
      var mate = c.in_check() && c.moves().length === 0;
      g.mv = mv; g.mate = mate ? (c.turn() === "w" ? "b" : "w") : null; g.t = g.t || []; g.k = g.k || "attack"; LIB.push(g); byIdTmp[g.id] = g; return true;
    }
    var byIdTmp = {};
    STUDY_RAW.forEach(addGame);
    window.__study = {lib:LIB, dropped:DROPPED};
    var byId = byIdTmp;
    // ---- today's picks: the weekday decides the flavour; same three all day, new ones tomorrow
    function hash(s){ var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    var FLAVOUR = {1:"Mixed, one of each", 2:"Attack: sacrifices and mates", 3:"Tactics: find the blow", 4:"Position: slow plans", 5:"Pick one to annotate", 6:"Attack: sacrifices and mates", 0:"Rest day: one light game"};
    function pickToday(){
      var d = new Date().getDay(), pool = LIB.slice(), att = pool.filter(function(g){ return g.k === "attack"; }), pos = pool.filter(function(g){ return g.k === "position"; });
      function rank(a){ return a.slice().sort(function(x, y){ return hash(today() + x.id) - hash(today() + y.id); }); }
      var out;
      if (d === 2 || d === 6) out = rank(att).slice(0, 3);
      else if (d === 3) out = rank(pool.filter(function(g){ return g.t.length; })).slice(0, 3);
      else if (d === 4) out = rank(pos).slice(0, 3);
      else if (d === 0) out = rank(pool).slice(0, 1);
      else out = rank(att).slice(0, 2).concat(rank(pos).slice(0, 1));
      return out.map(function(g){ return g.id; });
    }
    var S = load(); if (!S.picks) { S.picks = pickToday(); save(S); }
    // ---- the panel (same look as the puzzle panel)
    var panel = document.createElement("div"); panel.className = "pz"; panel.id = "study"; panel.hidden = true;
    panel.innerHTML = '<div class="pzhead"><b id="stTitle">Study</b><span class="pzchip" id="stChip"></span></div><div class="pzmsg" id="stMsg" aria-live="polite"></div><div class="pzctl"><button type="button" id="stHint">Hint</button><button type="button" id="stShow">Show move</button><button type="button" id="stWhy">Why?</button><button type="button" id="stSide">Switch side</button><button type="button" id="stExit">Exit</button></div>';
    pzEl.parentNode.insertBefore(panel, pzEl.nextSibling);
    var ST = {on:false, g:null, side:"w", i:0, hits:0, tries:0, miss:0, hint:0, busy:false, over:false}, T = null;
    window.__study.active = function(){ return ST.on && !ST.over; };
    function msg(t){ $("stMsg").textContent = t; }
    function chip(){ var g = ST.g; $("stChip").textContent = g ? "move " + Math.min(Math.floor(ST.i / 2) + 1, Math.ceil(g.mv.length / 2)) + " of " + Math.ceil(g.mv.length / 2) + " · " + (ST.side === "w" ? "White" : "Black") : ""; }
    function playTo(n){ B.chess = new Chess(); B.last = null; for (var k = 0; k < n; k++) { var m = ST.g.mv[k]; B.last = B.chess.move({from:m.f, to:m.t, promotion:m.p || undefined}); } ST.i = n; }
    function progSave(){ var s = load(); s.picks = S.picks; s.prog[ST.g.id] = {i:ST.i, h:ST.hits, t:ST.tries, side:ST.side, done:ST.over ? 1 : 0}; S = s; save(s); }
    function render(){ B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; B.flag = -1; B.game = null; renderBoard(); chip(); }
    function yourTurn(){ return ST.i < ST.g.mv.length && (ST.i % 2 === 0) === (ST.side === "w"); }
    function replyOpp(){
      if (ST.over) return;
      if (ST.i >= ST.g.mv.length) return finish();
      if (yourTurn()) { ST.busy = false; ST.miss = 0; ST.hint = 0; render(); msg("Name the goal first. Then find the game move. Tap a piece to see where it can go."); return; }
      ST.busy = true; clearTimeout(T);
      T = setTimeout(function(){ if (!ST.on) return; var m = ST.g.mv[ST.i]; B.last = B.chess.move({from:m.f, to:m.t, promotion:m.p || undefined}); ST.i++; render(); replyOpp(); }, ST.i === 0 ? 150 : 520);
    }
    function finish(){
      ST.over = true; ST.busy = true; var g = ST.g, tot = Math.max(1, ST.tries), pct = Math.round(100 * ST.hits / tot);
      var pts = 10 + Math.round(30 * ST.hits / tot);
      if (!(load().prog[g.id] || {}).done) { try { award(pts, "studied " + g.n); } catch (e) {} }
      progSave(); render();
      msg("Game finished. First-try: " + ST.hits + " of " + ST.tries + " (" + pct + "%). " + (g.mate ? (g.mate === "w" ? "White" : "Black") + " mated. " : "") + "Idea: " + g.o);
      try { setMood(pct >= 50 ? "happy" : "neutral", 4000); } catch (e) {}
    }
    function begin(g, side, resume){
      clearTimeout(T); ST.on = true; ST.g = g; ST.side = side; ST.hits = resume ? resume.h : 0; ST.tries = resume ? resume.t : 0; ST.over = false; ST.busy = true;
      B.flipped = side === "b";
      playTo(resume ? resume.i : 0);
      trainEl.hidden = true; panel.hidden = false; try { pzEl.hidden = true; } catch (e) {}
      $("stTitle").textContent = g.n; render();
      msg(g.w + " vs " + g.b + ", " + g.y + ". " + g.o);
      setTimeout(replyOpp, 700);
    }
    function exit(quiet){
      clearTimeout(T); if (ST.g && !ST.over && ST.i) progSave();
      ST.on = false; panel.hidden = true; trainEl.hidden = screen !== "train";
      if (!quiet) { _rf(); } if (screen === "train") renderTrain();
    }
    // ---- move gate: only the game move is accepted; wrong-but-legal gets a nudge, never a silent block
    var _tm3 = tryMove;
    tryMove = function(from, to){
      if (!ST.on) return _tm3(from, to);
      if (ST.busy || ST.over || !yourTurn()) return false;
      var want = ST.g.mv[ST.i], piece = B.chess.get(from);
      var promo = (piece && piece.type === "p" && (to[1] === "8" || to[1] === "1")) ? (want.p || "q") : "";
      if (from === want.f && to === want.t && (!want.p || promo === want.p)) {
        var first = ST.miss === 0 && ST.hint === 0; ST.tries++; if (first) ST.hits++;
        if (!_tm3(from, to)) return false;
        ST.i++; B.sel = null; B.targets = []; progSave(); chip();
        msg(first ? "Yes, " + want.s + ". The game move." : want.s + " was played. Keep going.");
        try { setMood(first ? "happy" : "neutral", 1500); } catch (e) {}
        ST.busy = true; setTimeout(function(){ replyOpp(); }, 350); return true;
      }
      ST.miss++; B.sel = from; B.targets = B.chess.moves({square:from, verbose:true}).map(function(m){ return m.to; });
      msg(ST.miss < 3 ? "Not the game move. Think again: what does the position ask for? (" + ST.miss + " miss" + (ST.miss > 1 ? "es" : "") + ")" : "Still not it. Use Hint or Show move, then ask Why?");
      renderBoard(); return false;
    };
    var _sel3 = selectSq;
    selectSq = function(sq){ if (ST.on && (ST.busy || ST.over || !yourTurn())) { B.sel = null; B.targets = []; return; } _sel3(sq); };
    var _rf = resetFree; resetFree = function(){ if (ST.on) { exit(true); } _rf(); };
    var _ss3 = setScreen; setScreen = function(n){ if (ST.on && n !== "train") exit(true); _ss3(n); };
    $("stHint").addEventListener("click", function(){
      if (!ST.on || ST.busy || ST.over) return; var w = ST.g.mv[ST.i]; ST.hint++;
      if (ST.hint === 1) { B.sel = w.f; B.targets = B.chess.moves({square:w.f, verbose:true}).map(function(m){ return m.to; }); msg("This piece. Its legal squares are marked. Which one does the plan need?"); }
      else { B.arrows = [[w.f, w.t]]; msg("Arrow: the game move. Play it, then ask Why?"); }
      renderBoard();
    });
    $("stShow").addEventListener("click", function(){
      if (!ST.on || ST.busy || ST.over) return; var w = ST.g.mv[ST.i]; ST.miss = 9; ST.tries++;
      B.chess.move({from:w.f, to:w.t, promotion:w.p || undefined}); B.last = B.chess.history({verbose:true}).slice(-1)[0] || B.last; ST.i++; progSave(); render(); msg(w.s + " was played. Ask Why? if the idea is not clear."); ST.busy = true; setTimeout(replyOpp, 450);
    });
    $("stWhy").addEventListener("click", function(){
      if (!ST.on) return; var back = ST.i > 0 ? ST.g.mv[ST.i - 1].s : "the start";
      ask("Study game: " + ST.g.n + " (" + ST.g.w + " vs " + ST.g.b + ", " + ST.g.y + "). Current position FEN: " + B.chess.fen() + ". Last move played: " + back + ". " + (ST.i < ST.g.mv.length ? "The next game move is " + ST.g.mv[ST.i].s + "." : "") + " In 3 sentences: what is the plan here and why does this move serve it? Plan first, calculation second.", "Why? " + back);
    });
    $("stSide").addEventListener("click", function(){ if (ST.on) begin(ST.g, ST.side === "w" ? "b" : "w", null); });
    $("stExit").addEventListener("click", function(){ exit(false); });
    // ---- Train card: today's three
    var _rt = renderTrain;
    renderTrain = function(){
      _rt();
      if (!LIB.length) return;
      S = load(); if (!S.picks) { S.picks = pickToday(); save(S); }
      var card = document.createElement("div"); card.className = "tcard stdy";
      var h = document.createElement("h3"); h.textContent = "Study games · today"; card.appendChild(h);
      var f = document.createElement("div"); f.className = "q"; f.textContent = FLAVOUR[new Date().getDay()] + ". Guess the move on the board; same three all day, fresh ones tomorrow. Old progress is deleted each morning."; card.appendChild(f);
      S.picks.forEach(function(id){
        var g = byId[id]; if (!g) return; var pr = S.prog[id];
        var row = document.createElement("div"); row.className = "it" + (pr && pr.done ? " done" : "");
        var t = document.createElement("div"); t.className = "t"; t.textContent = g.n; var sm = document.createElement("small"); sm.textContent = g.w + " – " + g.b + ", " + g.y + (g.t.length ? " · " + g.t.join(", ") : "") + (pr ? (pr.done ? " · done" : " · in progress") : ""); t.appendChild(sm);
        var go = document.createElement("button"); go.type = "button"; go.textContent = pr && !pr.done ? "Resume" : "Study";
        go.addEventListener("click", function(){ var side = pr ? pr.side : (g.mate || "w"); begin(g, side, pr && !pr.done ? pr : null); });
        row.appendChild(t); row.appendChild(go); card.appendChild(row);
      });
      var src = document.createElement("div"); src.className = "q"; src.textContent = "Library: " + LIB.length + " famous games bundled in the app (move lists from Wikipedia, replay-checked). The app cannot download new ones by itself; a refresh means a new version."; card.appendChild(src);
      trainEl.appendChild(card);
    };
    // ---- daily batch: Claude searches the web off-page and writes one doc; the page validates it, uses it, and the next batch replaces it (old games are trashed)
    var DK = "twincoach-study-daily";
    function useDaily(d){
      if (!d || !d.json) return;
      var arr; try { arr = JSON.parse(d.json); } catch (e) { return; }
      var ids = []; arr.forEach(function(g){ g.daily = 1; if (addGame(g)) ids.push(g.id); });
      LIB.forEach(function(g){ if (g.daily && ids.indexOf(g.id) < 0) { delete byIdTmp[g.id]; } });
      LIB = LIB.filter(function(g){ return !g.daily || ids.indexOf(g.id) > -1; }); window.__study.lib = LIB;
      var s = load(); var have = (s.picks || []).filter(function(id){ return byId[id] && byId[id].daily; });
      if (ids.length && have.length < Math.min(3, ids.length)) { s.picks = ids.slice(0, 3).concat(pickToday().filter(function(id){ return ids.indexOf(id) < 0; })).slice(0, 3); S = s; save(s); }
      window.__study.dailyDay = d.day || ""; if (screen === "train" && !ST.on) renderTrain();
    }
    try { var cc = JSON.parse(localStorage.getItem(DK) || "null"); if (cc) useDaily(cc); } catch (e) {}
    (async function(){
      try {
        if (!window.claude || !claude.use) return; var db = await claude.use("db"); if (!db) return;
        var snap = await db.doc("daily/current").get(); if (!snap.exists) { try { localStorage.removeItem(DK); } catch (e) {} return; }
        var d = snap.data(); try { localStorage.setItem(DK, JSON.stringify({day:d.day, json:d.json})); } catch (e) {}
        useDaily(d);
      } catch (e) {}
    })();
    if (screen === "train") renderTrain();
  })();

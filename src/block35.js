  // ================= v42: persistent parallel spar log, challengers, omega threat =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var SPK = "twincoach-spars", CHK = "twincoach-chal";
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var candCache = null, candAt = 0;
    var SP = lj(SPK, []), CH = lj(CHK, {}), MODEL = lj("twincoach-model", null);
    window.__setModel = function(j){ MODEL = j; sj("twincoach-model", j); candCache = null; try { toast("Model loaded: " + Object.keys(j.model || {}).length + " players, " + ((j.curriculum || []).length) + " in the curriculum."); } catch (e) {} };
    function mod(name){ return MODEL && MODEL.model && MODEL.model[String(name).trim().toLowerCase()] || null; }
    function saveSP(){ if (SP.length > 80) { var open = SP.filter(function(g){ return !g.res; }), done = SP.filter(function(g){ return g.res; }).slice(-(80 - open.length)); SP = SP.filter(function(g){ return open.indexOf(g) > -1 || done.indexOf(g) > -1; }); } sj(SPK, SP); }
    function saveCH(){ sj(CHK, CH); }
    var vsLevelEl = $("vsLevel"), vsSideEl = $("vsSide"), vsStopEl = $("vsStop");
    function opps(){ return window.__OPPS || []; }
    function okey(o){ return o.source + ":" + o.name; }
    function byKey(k){ var a = opps(); for (var i = 0; i < a.length; i++) if (okey(a[i]) === k) return i; return -1; }
    function hash(s){ var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
    function ensureOpt(key, label){ if (vsLevelEl.querySelector('option[value="' + key + '"]')) return; var og = vsLevelEl.querySelector("optgroup.chal"); if (!og) { og = el("optgroup", "chal"); og.label = "Challengers"; vsLevelEl.appendChild(og); } var op = el("option", null, label); op.value = key; og.appendChild(op); }

    // ---------- challengers: who comes back, how strong ----------
    function rec(k){ return CH[k] || (CH[k] = {tier:0, w:0, l:0, d:0, died:0}); }
    function rematch(i){
      var o = opps()[i], r = rec(okey(o)), key = "c:" + i, md = mod(o.name), bd = md && md.depth ? md.depth : 3, br = md && md.rand != null ? md.rand : 24;
      LEVELS[key] = {depth: Math.min(5, bd + (r.tier >= 3 ? 1 : 0) + (window.__hard ? window.__hard.bump() : 0)), rand: Math.max(4, br - 6 * r.tier), name: o.name + (r.tier ? " (returns stronger, tier " + r.tier + ")" : " (rematch)"), book: "scout:" + i + ":own"};
      ensureOpt(key, LEVELS[key].name); return key;
    }
    // omega: the strongest player who has beaten one of your opponents
    function omega(){
      var best = null; opps().forEach(function(o, i){ (o.bullies || []).forEach(function(b){ if (!best || (b.rating || 0) > best.rating) best = {name:b.name, rating:b.rating || 0, via:o.name, i:i, n:b.n}; }); });
      return best;
    }
    function omegaKey(){ var om = omega(); if (!om) return null; var key = "o:" + om.i; var r = rec("omega:" + om.name);
      LEVELS[key] = {depth:4, rand: Math.max(2, 8 - 2 * r.tier), name:"OMEGA " + om.name + " (" + om.rating + ")", book:"scout:" + om.i + ":bully"}; ensureOpt(key, LEVELS[key].name); return key; }

    // ---------- original icons: chibi challenger and Omega (own designs) ----------
    function chibi(name){
      var h = hash(name), hue = h % 360, hat = h % 3;
      var crown = hat === 0 ? '<path d="M10 12 V6 h3 v2 h3 V6 h3 v2 h3 V6 h3 v6z" fill="hsl(' + hue + ',45%,30%)"/>' : hat === 1 ? '<path d="M8 12 L20 2 L32 12z" fill="hsl(' + hue + ',45%,30%)"/>' : '<circle cx="20" cy="6" r="5" fill="hsl(' + hue + ',45%,30%)"/>';
      return '<svg viewBox="0 0 40 46" width="40" height="46" aria-hidden="true">' + crown + '<circle cx="20" cy="22" r="14" fill="hsl(' + hue + ',55%,80%)" stroke="hsl(' + hue + ',40%,30%)" stroke-width="1.5"/><ellipse cx="14.5" cy="22" rx="3" ry="3.6" fill="#222"/><ellipse cx="25.5" cy="22" rx="3" ry="3.6" fill="#222"/><circle cx="15.5" cy="20.6" r="1.1" fill="#fff"/><circle cx="26.5" cy="20.6" r="1.1" fill="#fff"/><path d="M16 29 q4 3 8 0" stroke="#222" stroke-width="1.4" fill="none" stroke-linecap="round"/><rect x="12" y="35" width="16" height="9" rx="4" fill="hsl(' + hue + ',45%,45%)"/></svg>';
    }
    function omegaSvg(){
      return '<svg viewBox="0 0 60 80" width="48" height="64" aria-hidden="true"><path d="M30 6 L22 14 L14 8 L16 20 L8 20 L14 30 L10 78 L50 78 L46 30 L52 20 L44 20 L46 8 L38 14z" fill="#1d1830" stroke="#7a5cff" stroke-width="1.5"/><path d="M18 34 Q30 24 42 34 L42 52 Q30 58 18 52z" fill="#0c0a18"/><rect x="21" y="38" width="7" height="3" rx="1.5" fill="#ffd45c"/><rect x="32" y="38" width="7" height="3" rx="1.5" fill="#ffd45c"/><path d="M26 64 h8 M24 70 h12" stroke="#7a5cff" stroke-width="1.5"/><circle cx="6" cy="40" r="1.6" fill="#7a5cff"/><circle cx="55" cy="52" r="1.3" fill="#7a5cff"/><circle cx="52" cy="14" r="1.2" fill="#ffd45c"/></svg>';
    }

    // ---------- spar log: every game counted, parallel games persist ----------
    var resuming = null, pendingChal = null, lastB = null;
    function curEntry(){ if (!B.vs || !B.vs.__sid) return null; for (var i = 0; i < SP.length; i++) if (SP[i].id === B.vs.__sid) return SP[i]; return null; }
    function result(status, vs){ var me = vs.user || "w"; if (/Stalemate|[Dd]raw/.test(status || "")) return "D"; if (/wins/.test(status || "")) return (/White wins/.test(status) ? "w" : "b") === me ? "W" : "L"; return "D"; }
    function finalize(e, res, why){
      if (!e || e.res) return; e.res = res; e.why = why || ""; e.t2 = Date.now();
      if (res === "L" || res === "R") { try { window.__onLoss && window.__onLoss({sans:e.moves.slice(), sfen:e.sfen || null, col:e.col === "b" ? "b" : "w", opp:String(e.opp || "").split(" (")[0]}); } catch (er) {} }
      if (e.chal) {
        var r = rec(e.chal); if (res === "W") { r.w++; r.tier = Math.min(4, r.tier + 1); r.died = 0; toast("Beaten. " + e.opp.split(" (")[0] + " will come back stronger."); }
        else if (res === "D") { r.d++; toast("Held them. Same strength next time."); }
        else { r.l++; r.died++; toast(r.died > 1 ? "Died again (x" + r.died + "). What did you remember last time?" : "They got you. Review the game, then call the rematch."); }
        saveCH();
      }
      saveSP(); drawAll(); drawHang();
    }
    function tally(){ var t = {W:0, L:0, D:0, R:0, open:0}; SP.forEach(function(g){ if (!g.res) t.open++; else if (g.res === "W") t.W++; else if (g.res === "L") t.L++; else if (g.res === "R") t.R++; else if (g.res === "D") t.D++; }); return t; }
    var members = function(){ return []; };
    var _rb = renderBoard;
    renderBoard = function(){
      _rb.apply(this, arguments);
      try {
        if (!B.vs || B.vs.two) { return; }
        var hist = B.chess.history(); if (resuming && !B.vs.__sid) B.vs.__sid = resuming.id;
        if (B.vs.__h0 === undefined) { var pr = preStart || {sfen:null, h0:0}; B.vs.__sfen = pr.sfen; B.vs.__h0 = pr.h0; }
        if (!B.vs.__sid && hist.length - B.vs.__h0 >= 1) {
          var lk = B.vs.lk || vsLevelEl.value, id = "g" + Date.now().toString(36) + Math.floor(Math.random() * 99);
          B.vs.__sid = id; SP.push({id:id, opp:B.vs.name || "Engine", lk:lk, col:B.vs.user || "w", t:Date.now(), u:Date.now(), moves:hist.slice(B.vs.__h0), sfen:B.vs.__sfen || null, res:null, chal:B.vs.__chal || null});
          saveSP(); drawAll();
        }
        var e = curEntry(); if (e && !e.res) { e.moves = hist.slice(B.vs.__h0 || 0); e.col = B.vs.user || e.col; e.u = Date.now(); e.paused = false; var st = gameStatus(); if (st) finalize(e, result(st, B.vs), String(st).slice(0, 50)); else saveSP(); }
      } catch (er) {}
      toggleHang();
    };
    var _sv = startVs, preStart = null;
    function stdFen(f){ return f.split(" ").slice(0, 4).join(" "); }
    startVs = function(fromHere){
      preStart = {sfen:null, h0:0};
      try { if (resuming) preStart = {sfen:resuming.sfen || null, h0:0}; else if (fromHere) { var hs = B.chess.history(), t = new Chess(), ok = true; hs.forEach(function(m){ if (ok && !t.move(m)) ok = false; }); if (!(ok && stdFen(t.fen()) === stdFen(B.chess.fen()))) preStart = {sfen:B.chess.fen(), h0:hs.length}; } } catch (er) {}
      // a game still in progress is parked, not lost: it stays in the log as an open game
      try { var e = curEntry(); if (e && !e.res && !resuming) { e.paused = true; saveSP(); toast("Game vs " + e.opp.split(" (")[0] + " parked. It stays open under Spar record."); } } catch (er) {}
      var r = _sv.apply(this, arguments);
      try { if (B.vs) { B.vs.lk = resuming ? (resuming.lk) : vsLevelEl.value; if (resuming) B.vs.__sid = resuming.id; else if (pendingChal) { B.vs.__chal = pendingChal; } pendingChal = null; } } catch (er) {}
      drawAll(); return r;
    };
    // stopping an unfinished game is a resignation (counted); Pause keeps it open
    vsStopEl.textContent = "Resign";
    vsStopEl.addEventListener("click", function(){ try { var e = curEntry(); if (e && !e.res && B.chess.history().length >= 4 && !gameStatus()) finalize(e, "R", "resigned"); else if (e && !e.res && B.chess.history().length < 4) { SP = SP.filter(function(x){ return x !== e; }); saveSP(); drawAll(); } } catch (er) {} }, true);
    var pauseB = el("button", null, "Pause"), drawB = el("button", null, "Offer draw"); pauseB.type = drawB.type = "button"; pauseB.hidden = drawB.hidden = true; pauseB.id = "vsPause"; drawB.id = "vsDraw";
    vsStopEl.parentNode.insertBefore(pauseB, vsStopEl.nextSibling); vsStopEl.parentNode.insertBefore(drawB, pauseB.nextSibling);
    pauseB.addEventListener("click", function(){ var e = curEntry(); if (e) { e.moves = B.chess.history().slice(B.vs.__h0 || 0); e.paused = true; saveSP(); } stopVs(); toast("Paused. Resume it from Spar record."); drawAll(); });
    function material(){ var v = {p:1, n:3, b:3, r:5, q:9}, s = 0; B.chess.board().forEach(function(row){ row.forEach(function(c){ if (c && v[c.type]) s += (c.color === "w" ? 1 : -1) * v[c.type]; }); }); return s; }
    drawB.addEventListener("click", function(){
      var e = curEntry(), n = B.chess.history().length; if (!e || e.res) return;
      var d = Math.abs(material());
      if (n >= 24 && d <= 1) { finalize(e, "D", "draw agreed"); stopVs(); toast("Draw agreed."); } else toast(n < 24 ? "Too early. They want a fight." : "Declined. They think they are better.");
    });
    function syncBtns(){ var live = B.vs && !B.vs.two && B.vs.__sid && !B.vs.over; pauseB.hidden = drawB.hidden = !live; }
    setInterval(syncBtns, 600);

    function resume(e){
      if (!boardOK()) return;
      if (!vsLevelEl.querySelector('option[value="' + e.lk + '"]')) { var m = /^c:(\d+)$/.exec(e.lk); if (m && opps()[+m[1]]) rematch(+m[1]); else if (/^o:/.test(e.lk)) omegaKey(); }
      if (!vsLevelEl.querySelector('option[value="' + e.lk + '"]')) { toast("That opponent's pack is not loaded."); return; }
      setScreen("spar"); vsLevelEl.value = e.lk; try { syncMirrorUI(); } catch (er) {}
      vsSideEl.value = e.col; B.chess = new Chess(); if (e.sfen) B.chess.load(e.sfen); e.moves.forEach(function(m){ B.chess.move(m); }); B.last = null; e.paused = false;
      resuming = e; try { startVs(true); } finally { resuming = null; }
    }

    // ---------- Spar record card (Spar screen + Me page) ----------
    var boxes = [];
    function drawBox(b){
      b.textContent = ""; var t = tally(); b.appendChild(el("h4", null, "Spar record"));
      b.appendChild(el("div", "src", (t.W + t.L + t.D + t.R + t.open) ? t.W + "W " + t.L + "L " + t.D + "D " + t.R + " resigned · " + t.open + " open (parallel games stay saved)" : "Every spar game you start is counted here: finished, resigned, drawn, or parked as an open game."));
      SP.filter(function(g){ return !g.res; }).slice(-5).reverse().forEach(function(g){
        var live = B.vs && B.vs.__sid === g.id, row = el("div", "gl"); row.appendChild(el("span", null, (live ? "Live · " : "Open · ") + g.opp.split(" (")[0] + " · " + g.moves.length + " plies"));
        if (!live) { var bt = el("button", null, "Resume"); bt.type = "button"; bt.addEventListener("click", function(){ resume(g); }); row.appendChild(bt); } b.appendChild(row);
      });
      SP.filter(function(g){ return g.res; }).slice(-3).reverse().forEach(function(g){ var row = el("div", "gl"); row.appendChild(el("span", null, g.opp.split(" (")[0] + " · " + ({W:"won", L:"lost", D:"drew", R:"resigned"}[g.res]) + " · " + g.moves.length + " plies")); b.appendChild(row); });
    }
    function drawAll(){ boxes.forEach(drawBox); }
    function mkBox(parent){ if (!parent) return; var b = el("div", "ingames sparrec"); parent.appendChild(b); boxes.push(b); drawBox(b); }
    var me = $("pgMe"), tsl = me && me.querySelector(".tsl");
    if (tsl) { var gc = [].slice.call(tsl.children).filter(function(c){ return /^\s*Games played/.test(c.textContent); })[0]; mkBox(gc); }

    // ---------- arrivals: three forms (peak / mid / out of shape), usage-aware ----------
    var pf = document.querySelector(".pfront"), bw = pf && pf.querySelector(".bwrap"), hang = el("div", "hang"), icons = el("div", "hi"), card = el("div", "hcard"); hang.hidden = true; card.hidden = true;
    hang.appendChild(icons); hang.appendChild(card); if (pf && bw) pf.insertBefore(hang, bw);
    var AK = "twincoach-arrive", arrival = null, arrTimer = 0, ME = /amirdalv13/i;
    var FORM = {peak:"in peak form", mid:"in shape", out:"out of shape"};
    // avatar-style figure, body by exercise form (same palette and head as the coach avatar)
    function formSvg(form, name, omegaOn){
      var h = hash(name) % 360, tor = omegaOn ? "#2a2145" : "hsl(" + h + ",38%,48%)", ln = omegaOn ? "#7a5cff" : "hsl(" + h + ",40%,24%)", body, extra = "", head = 44, hy = 70, brow = "M62 58 Q74 52 86 58 M114 58 Q126 52 138 58", mouth = "M84 96 Q100 104 116 96", eyes = '<circle cx="80" cy="76" r="9" fill="#fff" stroke="' + ln + '" stroke-width="2"/><circle cx="120" cy="76" r="9" fill="#fff" stroke="' + ln + '" stroke-width="2"/><circle cx="82" cy="78" r="4.2" fill="#24331a"/><circle cx="118" cy="78" r="4.2" fill="#24331a"/>';
      if (omegaOn) eyes = '<rect x="68" y="72" width="22" height="8" rx="4" fill="#ffd45c"/><rect x="110" y="72" width="22" height="8" rx="4" fill="#ffd45c"/>';
      if (form === "peak") { body = '<path d="M26 206 L40 150 Q100 134 160 150 L174 206Z" fill="' + tor + '" stroke="' + ln + '" stroke-width="3"/><circle cx="36" cy="160" r="15" fill="' + tor + '" stroke="' + ln + '" stroke-width="3"/><circle cx="164" cy="160" r="15" fill="' + tor + '" stroke="' + ln + '" stroke-width="3"/><path d="M82 160 L100 190 L118 160" fill="none" stroke="' + ln + '" stroke-width="2.5"/>'; extra = omegaOn ? '<path d="M56 34 L68 12 L84 30 L100 6 L116 30 L132 12 L144 34Z" fill="#ffd45c" stroke="#7a5cff" stroke-width="2.5"/>' : '<path d="M56 50 Q100 36 144 50" fill="none" stroke="#d9552a" stroke-width="9" stroke-linecap="round"/>'; brow = "M62 62 L88 70 M138 62 L112 70"; mouth = "M86 98 L114 98"; }
      else if (form === "mid") { body = '<path d="M46 206 Q52 152 100 148 Q148 152 154 206Z" fill="' + tor + '" stroke="' + ln + '" stroke-width="3"/>'; mouth = "M82 94 Q100 108 118 94"; }
      else { body = '<ellipse cx="100" cy="182" rx="62" ry="30" fill="' + tor + '" stroke="' + ln + '" stroke-width="3"/><ellipse cx="100" cy="190" rx="34" ry="20" fill="#eeeed2" opacity=".45"/>'; hy = 78; brow = "M62 66 Q74 74 86 68 M114 68 Q126 74 138 66"; mouth = "M86 102 Q100 94 114 102"; extra = '<path d="M152 56 q6 10 0 16 q-6 -6 0 -16z" fill="#8fc4e8" stroke="#4d8db5" stroke-width="1.5"/><path d="M48 70 q6 10 0 16 q-6 -6 0 -16z" fill="#8fc4e8" stroke="#4d8db5" stroke-width="1.5"/>'; }
      return '<svg viewBox="0 0 200 220" width="46" height="50" aria-hidden="true"><ellipse cx="100" cy="212" rx="64" ry="7" fill="' + ln + '" opacity=".25"/>' + body + '<circle cx="100" cy="' + hy + '" r="' + head + '" fill="#f1efcf" stroke="' + ln + '" stroke-width="3"/>' + eyes + '<path d="' + brow + '" stroke="' + ln + '" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="' + mouth + '" stroke="' + ln + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' + extra + (omegaOn ? '<circle cx="14" cy="100" r="3" fill="#7a5cff"/><circle cx="188" cy="130" r="2.5" fill="#ffd45c"/>' : "") + '</svg>';
    }
    function theme(o){
      var we = o.winEnds || {}, best = "mate", bn = -1; ["mate", "resign", "time"].forEach(function(k){ if ((we[k] || 0) > bn) { bn = we[k] || 0; best = k; } });
      var op = (o.openings && ((o.openings.w || [])[0] || (o.openings.b || [])[0])) || null, fam = op ? String(op.o).split(" ").slice(0, 2).join(" ").replace(/[:,.]+$/, "") : "";
      return {ends:best, tag:{mate:"Mater", resign:"Grinder", time:"Flagger"}[best] + (o.pace && o.pace.fastPct >= 40 ? " · fast" : ""), opening:fam && fam !== "Undefined" ? fam : ""};
    }
    // ---- who is out there: layer 1 (mid), layer 2 victims (out of shape), their rivals' names (peak / mid / out)

    function cands(){
      var now = Date.now(); if (candCache && now - candAt < 30000 && candCache.n === opps().length) return candCache.a; var a = [], seen = {};
      opps().forEach(function(o, i){
        var v = o.vsMe || {};
        a.push({kind:"c", i:i, name:o.name, rating:o.rating, form:o.ring === 2 ? "out" : "mid", base:o.ring === 2 ? 5 : 4});
        if (o.ring === 2) return;
        var form = (v.l || 0) > 0 ? "peak" : (v.w || 0) > 0 ? "mid" : "mid";
        (o.bullies || []).slice().sort(function(x, y){ return (y.rating || 0) - (x.rating || 0); }).slice(0, 3).forEach(function(b){ if (ME.test(b.name) || seen[b.name]) return; seen[b.name] = 1; a.push({kind:"s", i:i, name:b.name, rating:b.rating || 0, form:form, base:form === "peak" ? 2 : 3, book:"bully", via:o.name}); });
        (o.victims || []).slice(0, 2).forEach(function(b){ if (ME.test(b.name) || seen[b.name]) return; seen[b.name] = 1; a.push({kind:"s", i:i, name:b.name, rating:b.rating || 0, form:"out", base:3, book:"victim", via:o.name}); });
      });
      candCache = {n:opps().length, a:a}; candAt = now; return a;
    }
    // ---- position memory: which opponents have reached positions like the one in front of you
    var POS = {}, posQueue = null;
    function plc(f){ return f.split(" ")[0]; }
    function buildPos(i){
      var o = opps()[i], idx = {own:{}, bt:{}}; [["own", o.own || []], ["bt", o.beatThem || []]].forEach(function(p){ p[1].forEach(function(g){ var c = new Chess(), mv = String(g.m || "").split(" "); for (var k = 0; k < Math.min(mv.length, 40); k++) { if (!c.move(mv[k])) break; if (k >= 5) idx[p[0]][plc(c.fen())] = 1; } }); });
      POS[i] = idx;
    }
    function posTick(){ if (!boardOK() || !opps().length) return; if (!posQueue) posQueue = opps().map(function(o, i){ return i; }); var i = posQueue.shift(); if (i != null) { try { buildPos(i); } catch (er) { POS[i] = {own:{}, bt:{}}; } } }
    setInterval(posTick, 450);
    function here(){   // placements to compare: the puzzle on screen, or the game just played
      var out = []; if (window.__probeFen) out.push(plc(window.__probeFen)); try { if (typeof P === "object" && P.cur) out.push(plc(B.chess.fen())); else if (B.chess && B.chess.history().length >= 8) { var c = new Chess(), h = B.chess.history(); for (var k = 0; k < Math.min(h.length, 30); k++) { c.move(h[k]); if (k >= 5) out.push(plc(c.fen())); } } } catch (er) {} return out;
    }
    function similar(m, pl){ var ix = POS[m.i]; if (!ix || !pl.length) return 0; var set = m.kind === "s" ? ix.bt : ix.own, n = 0; pl.forEach(function(p){ if (set[p]) n++; }); return n; }
    function ctx(){   // streaks and heat
      var done = SP.filter(function(g){ return g.res; }).slice(-6).reverse(), up = 0, dn = 0; for (var i = 0; i < done.length && done[i].res === "W"; i++) up++; for (var j = 0; j < done.length && (done[j].res === "L" || done[j].res === "R"); j++) dn++;
      var h = 0.3; try { h = window.__heat.get().h; } catch (er) {} return {up:up, dn:dn, hot:h >= 0.6, h:h};
    }
    function weights(){
      var out = [], now = Date.now(), seen = lj(AK, {}), cx = ctx(), pl = here();
      cands().forEach(function(m){
        var w = m.base, why = [], key = (m.kind === "c" ? "c" : "s:") + (m.kind === "c" ? m.i : m.name);
        if (now - (seen[key] || 0) < 20 * 60000) return;
        if (m.form === "peak") { if (cx.up) { w *= 1 + cx.up; why.push(cx.up + " wins in a row asks for a stronger opponent"); } if (cx.hot) { w *= 1.5; why.push("you are running hot"); } if (cx.dn >= 2) w *= 0.4; }
        if (m.form === "out" && cx.dn) { w *= 1 + cx.dn * 0.7; why.push("a rough patch calls for a reset game"); }
        if (m.form === "mid" && !cx.up && !cx.dn) w *= 1.2;
        var md = mod(m.name); if (md && md.exp != null) { w *= 0.4 + 2.4 * (1 - Math.abs(2 * md.exp - 1)); if (md.value) w *= 1 + 2 * md.value; why.push("the model has you at " + Math.round(md.exp * 100) + "%"); }
        var s = similar(m, pl); if (s) { w *= 1 + 4 * Math.min(3, s); why.push(s + " position" + (s > 1 ? "s" : "") + " like this one in " + (m.kind === "s" ? "their wins" : "their games")); }
        out.push(Object.assign({}, m, {w:w, why:why, key:key}));
      });
      var om = omega(); if (om && now - (seen.omega || 0) > 6 * 3600000) out.push({kind:"o", om:om, name:om.name, form:"peak", w:Math.max(0.3, (cx.up >= 3 ? 3 : 0.4)), why:cx.up >= 3 ? [cx.up + " wins in a row"] : [], key:"omega"});
      return out;
    }
    function pickArrival(){ var ws = weights(), tot = ws.reduce(function(s, x){ return s + x.w; }, 0); if (!tot) return null; var r = Math.random() * tot; for (var i = 0; i < ws.length; i++) { r -= ws[i].w; if (r <= 0) return ws[i]; } return ws[0]; }
    var bar = document.querySelector(".sgb"), chip = null;
    function drawHang(){
      if (chip) { chip.remove(); chip = null; } card.hidden = true; if (!arrival || !bar) return; var m = arrival;
      chip = el("span", "sgb-chal form-" + m.form + (m.kind === "o" ? " omega" : "")); chip.setAttribute("role", "button"); chip.tabIndex = 0; chip.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); chip.click(); } }); chip.innerHTML = formSvg(m.form, m.name, m.kind === "o");
      chip.title = (m.kind === "o" ? "Omega threat" : m.name) + " · " + FORM[m.form];
      chip.setAttribute("aria-label", (m.kind === "o" ? "Omega threat: " : "Challenger: ") + m.name + ", " + FORM[m.form] + ". Tap for the challenge."); chip.addEventListener("click", function(){ card.hidden ? openCard(m) : (card.hidden = true, toggleHang()); }); bar.appendChild(chip);
    }
    function arrive(){
      var scr = typeof screen !== "undefined" ? screen : ""; if (arrival || (scr !== "spar" && scr !== "puzzles") || (B.vs && !B.vs.over) || !opps().length || (window.__busy && window.__busy())) return;
      var m = pickArrival(); if (!m) return; arrival = m; var seen = lj(AK, {}); seen[m.key] = Date.now(); sj(AK, seen);
      drawHang(); toggleHang(); clearTimeout(arrTimer); arrTimer = setTimeout(leave, 45000);
    }
    function leave(){ arrival = null; if (chip) { chip.remove(); chip = null; } card.hidden = true; toggleHang(); }
    function theirPuzzle(o){
      var cand = []; (o.own || []).forEach(function(g){ if (g.r === "W" && /#$/.test(g.m.split(" ").slice(-1)[0])) cand.push(g); });
      if (!cand.length) return null; var g = cand[Math.floor(Math.random() * cand.length)], mv = g.m.split(" "), c = new Chess();
      for (var i = 0; i < mv.length - 1; i++) if (!c.move(mv[i])) return null;
      var fen = c.fen(), side = c.turn(), t = new Chess(); t.load(fen); var r = t.move(mv[mv.length - 1]); if (!r) return null;
      var uci = r.from + r.to + (r.promotion || "");
      return {id:"th" + Date.now(), fen:fen, best:uci, ok:[uci], rating:900, theme:"mate", side:side, san:mv[mv.length - 1], tags:["Mate"], from:o.name};
    }
    function levelFor(m){
      if (m.kind === "o") return omegaKey(); if (m.kind === "c") return rematch(m.i);
      var key = "x:" + m.i + ":" + m.form + ":" + (hash(m.name) % 9999), lv = m.form === "peak" ? {depth:4, rand:6} : m.form === "mid" ? {depth:3, rand:18} : {depth:2, rand:70};
      var mdl = mod(m.name); if (mdl && mdl.depth) lv = {depth:mdl.depth, rand:mdl.rand};
      LEVELS[key] = {depth:lv.depth, rand:lv.rand, name:m.name + " (" + m.rating + ", " + FORM[m.form] + ")", book:"scout:" + m.i + ":" + m.book}; ensureOpt(key, LEVELS[key].name); return key;
    }
    function openCard(m){
      card.textContent = ""; card.hidden = false; hang.hidden = false; var h, sub, pz = null, chalKey;
      if (m.kind === "o") { var r = rec("omega:" + m.om.name); h = "OMEGA: " + m.om.name + " (" + m.om.rating + ")"; sub = "Beat " + m.om.via + ", one of your opponents, " + m.om.n + "x. Record vs you " + r.w + "-" + r.l + "-" + r.d + ". Strongest setting in the app."; chalKey = "omega:" + m.om.name; }
      else if (m.kind === "c") { var o = opps()[m.i], r2 = rec(okey(o)), th = theme(o), v = o.vsMe || {};
        h = o.name + " (" + o.rating + ") · " + FORM[m.form]; sub = th.tag + (th.opening ? " · " + th.opening : "") + ". " + (o.ring === 2 ? "Lost to " + (o.via || "someone you played") + "; layer 2. " : "") + "You vs them " + (v.w || 0) + "-" + (v.l || 0) + "-" + (v.d || 0) + (r2.tier ? ", tier " + r2.tier : "") + (r2.died > 1 ? ", died " + r2.died + "x in a row" : "") + ".";
        chalKey = okey(o); pz = function(){ var p = theirPuzzle(o); if (!p) { toast("No mating finish in their games yet."); return; } leave(); setScreen("puzzles"); startPuzzle(p); toast("Their finish: find the mate they found."); }; }
      else { h = m.name + " (" + m.rating + ") · " + FORM[m.form]; sub = (m.book === "bully" ? "Beat " : "Lost to ") + m.via + (m.form === "peak" ? ", who beat you. Layer 3: plays in the style of the players who beat " + m.via + "." : m.book === "bully" ? ", whom you " + ((opps()[m.i].vsMe || {}).w ? "have beaten" : "have met") + ". Plays like the players who beat " + m.via + "." : ". Plays like the players " + m.via + " beats."); chalKey = "x:" + m.name; }
      var mm = mod(m.name); if (mm && mm.pWin != null) sub += " Simulated: you win " + Math.round(mm.pWin * 100) + "%, draw " + Math.round(mm.pDraw * 100) + "%, lose " + Math.round(mm.pLoss * 100) + "%; book runs about " + mm.bookLen + " plies, usually " + (mm.lines[0] || "") + "."; else if (mm && mm.exp != null) sub += " Model: you score about " + Math.round(mm.exp * 100) + "%.";
      if (m.why && m.why.length) sub += " Here because: " + m.why.join("; ") + ".";
      card.appendChild(el("strong", null, h)); card.appendChild(el("div", "hsub", sub));
      var f = el("button", "hgo", "Fight their style"), x = el("button", null, "Not now"); f.type = x.type = "button"; f.addEventListener("click", function(){ var k = levelFor(m); leave(); fight(k, chalKey); }); x.addEventListener("click", leave);
      var rw = el("div", "hrow"); rw.appendChild(f); if (pz) { var pb = el("button", null, "Their puzzle"); pb.type = "button"; pb.addEventListener("click", pz); rw.appendChild(pb); } rw.appendChild(x); card.appendChild(rw);
    }
    function fight(key, chalKey){ if (!key) return; pendingChal = chalKey; card.hidden = true; setScreen("spar"); vsLevelEl.value = key; try { syncMirrorUI(); } catch (er) {} vsSideEl.value = "auto"; $("vsNew").click(); }
    function toggleHang(){ var scr = typeof screen !== "undefined" ? screen : "", live = B.vs && !B.vs.over; hang.hidden = card.hidden || !arrival; if (chip) chip.hidden = !((scr === "spar" || scr === "puzzles") && !live); }
    var _ss = setScreen; setScreen = function(n){ _ss.apply(this, arguments); toggleHang(); };
    var nextAt = Date.now() + 60000; setInterval(function(){ if (Date.now() < nextAt) return; if (window.__busy && window.__busy()) { nextAt = Date.now() + 30000; return; } nextAt = Date.now() + 240000 + Math.random() * 240000; arrive(); }, 2000);
    members = function(){ return weights(); };

    // ---------- the coach hears the record ----------
    var _wt = wrapTurn; wrapTurn = function(t){ var r = _wt(t), tl = tally(), om = omega(), ck = Object.keys(CH).filter(function(k){ return CH[k].l || CH[k].w; });
      if (!(tl.W + tl.L + tl.D + tl.R + tl.open) && !ck.length) return r; var s = "SPAR RECORD: " + tl.W + "W " + tl.L + "L " + tl.D + "D " + tl.R + " resigned, " + tl.open + " open." + (ck.length ? " Rematches: " + ck.slice(0, 4).map(function(k){ var c = CH[k]; return k.split(":")[1] + " " + c.w + "-" + c.l + "-" + c.d + " tier " + c.tier; }).join("; ") + "." : "") + (om ? " Omega threat: " + om.name + " (" + om.rating + ")." : "");
      var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r; };
    // a game interrupted by a reload or a closed tab comes straight back (paused games stay paused, finished games stay finished)
    var autoTries = 0;
    function autoResume(){
      if (B.vs || autoTries++ > 6) return;
      var c = SP.filter(function(g){ return !g.res && !g.paused && g.moves && g.moves.length >= 1 && Date.now() - (g.u || g.t || 0) < 14 * 86400000; }).sort(function(a, b){ return (b.u || b.t) - (a.u || a.t); })[0];
      if (!c) return;
      var before = vsLevelEl.querySelector('option[value="' + c.lk + '"]');
      if (!before && /^(c:|o:)/.test(c.lk) && autoTries < 6) return setTimeout(autoResume, 1500);   // the opponent pack may still be loading
      try { window.__goPage(0); } catch (er) {} resume(c); if (B.vs) toast("Back where you left off: " + c.opp.split(" (")[0] + ", move " + Math.ceil(c.moves.length / 2) + ". Other open games are under Spar record.");
    }
    setTimeout(autoResume, 1800);
    window.__spars = {fightOpp:function(i){ var o = opps()[i]; if (o) fight(rematch(i), okey(o)); }, oppsList:function(){ return opps(); }, pick:function(){ var m = pickArrival(); return m && (m.kind + ":" + m.form + (m.why && m.why.length ? "*" : "")); }, why:function(){ return weights().filter(function(x){ return x.why.length; }).slice(0, 5).map(function(x){ return x.name + " " + x.why.join("/"); }); }, posReady:function(){ return Object.keys(POS).length; }, formSvg:formSvg, arrive:function(){ arrive(); }, arrival:function(){ return arrival; }, theirPuzzle:function(i){ return theirPuzzle(opps()[i]); }, tally:tally, list:function(){ return SP; }, chal:function(){ return CH; }, resume:resume, omega:omega, members:members};
  })();

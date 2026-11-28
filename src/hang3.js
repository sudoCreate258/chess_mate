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
    var candCache = null, candAt = 0;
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
      var out = []; try { if (typeof P === "object" && P.cur) out.push(plc(B.chess.fen())); else if (B.chess && B.chess.history().length >= 8) { var c = new Chess(), h = B.chess.history(); for (var k = 0; k < Math.min(h.length, 30); k++) { c.move(h[k]); if (k >= 5) out.push(plc(c.fen())); } } } catch (er) {} return out;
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
        var s = similar(m, pl); if (s) { w *= 1 + 4 * Math.min(3, s); why.push(s + " position" + (s > 1 ? "s" : "") + " like this one in " + (m.kind === "s" ? "their wins" : "their games")); }
        out.push(Object.assign({}, m, {w:w, why:why, key:key}));
      });
      var om = omega(); if (om && now - (seen.omega || 0) > 6 * 3600000) out.push({kind:"o", om:om, name:om.name, form:"peak", w:Math.max(0.3, (cx.up >= 3 ? 3 : 0.4)), why:cx.up >= 3 ? [cx.up + " wins in a row"] : [], key:"omega"});
      return out;
    }
    function pickArrival(){ var ws = weights(), tot = ws.reduce(function(s, x){ return s + x.w; }, 0); if (!tot) return null; var r = Math.random() * tot; for (var i = 0; i < ws.length; i++) { r -= ws[i].w; if (r <= 0) return ws[i]; } return ws[0]; }
    function drawHang(){
      icons.textContent = ""; card.hidden = true; if (!arrival) return; var m = arrival;
      var b = el("button", "hico arrive form-" + m.form + (m.kind === "o" ? " omega" : "")); b.type = "button"; b.innerHTML = formSvg(m.form, m.name, m.kind === "o");
      b.appendChild(el("span", "hlab", (m.kind === "o" ? "Omega threat" : m.name.slice(0, 14)) + " · " + FORM[m.form]));
      b.setAttribute("aria-label", (m.kind === "o" ? "Omega threat: " : "Challenger: ") + m.name + ", " + FORM[m.form]); b.addEventListener("click", function(){ openCard(m); }); icons.appendChild(b);
    }
    function arrive(){
      var scr = typeof screen !== "undefined" ? screen : ""; if (arrival || (scr !== "spar" && scr !== "puzzles") || (B.vs && !B.vs.over) || !opps().length) return;
      var m = pickArrival(); if (!m) return; arrival = m; var seen = lj(AK, {}); seen[m.key] = Date.now(); sj(AK, seen);
      drawHang(); toggleHang(); clearTimeout(arrTimer); arrTimer = setTimeout(leave, 30000);
    }
    function leave(){ arrival = null; icons.textContent = ""; card.hidden = true; toggleHang(); }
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
      LEVELS[key] = {depth:lv.depth, rand:lv.rand, name:m.name + " (" + m.rating + ", " + FORM[m.form] + ")", book:"scout:" + m.i + ":" + m.book}; ensureOpt(key, LEVELS[key].name); return key;
    }
    function openCard(m){
      card.textContent = ""; card.hidden = false; var h, sub, pz = null, chalKey;
      if (m.kind === "o") { var r = rec("omega:" + m.om.name); h = "OMEGA: " + m.om.name + " (" + m.om.rating + ")"; sub = "Beat " + m.om.via + ", one of your opponents, " + m.om.n + "x. Record vs you " + r.w + "-" + r.l + "-" + r.d + ". Strongest setting in the app."; chalKey = "omega:" + m.om.name; }
      else if (m.kind === "c") { var o = opps()[m.i], r2 = rec(okey(o)), th = theme(o), v = o.vsMe || {};
        h = o.name + " (" + o.rating + ") · " + FORM[m.form]; sub = th.tag + (th.opening ? " · " + th.opening : "") + ". " + (o.ring === 2 ? "Lost to " + (o.via || "someone you played") + "; layer 2. " : "") + "You vs them " + (v.w || 0) + "-" + (v.l || 0) + "-" + (v.d || 0) + (r2.tier ? ", tier " + r2.tier : "") + (r2.died > 1 ? ", died " + r2.died + "x in a row" : "") + ".";
        chalKey = okey(o); pz = function(){ var p = theirPuzzle(o); if (!p) { toast("No mating finish in their games yet."); return; } leave(); setScreen("puzzles"); startPuzzle(p); toast("Their finish: find the mate they found."); }; }
      else { h = m.name + " (" + m.rating + ") · " + FORM[m.form]; sub = (m.book === "bully" ? "Beat " : "Lost to ") + m.via + (m.form === "peak" ? ", who beat you. Layer 3: plays in the style of the players who beat " + m.via + "." : m.book === "bully" ? ", whom you " + ((opps()[m.i].vsMe || {}).w ? "have beaten" : "have met") + ". Plays like the players who beat " + m.via + "." : ". Plays like the players " + m.via + " beats."); chalKey = "x:" + m.name; }
      if (m.why && m.why.length) sub += " Here because: " + m.why.join("; ") + ".";
      card.appendChild(el("strong", null, h)); card.appendChild(el("div", "hsub", sub));
      var f = el("button", "hgo", "Fight their style"), x = el("button", null, "Not now"); f.type = x.type = "button"; f.addEventListener("click", function(){ var k = levelFor(m); leave(); fight(k, chalKey); }); x.addEventListener("click", leave);
      var rw = el("div", "hrow"); rw.appendChild(f); if (pz) { var pb = el("button", null, "Their puzzle"); pb.type = "button"; pb.addEventListener("click", pz); rw.appendChild(pb); } rw.appendChild(x); card.appendChild(rw);
    }
    function fight(key, chalKey){ if (!key) return; pendingChal = chalKey; card.hidden = true; setScreen("spar"); vsLevelEl.value = key; try { syncMirrorUI(); } catch (er) {} vsSideEl.value = "auto"; $("vsNew").click(); }
    function toggleHang(){ var scr = typeof screen !== "undefined" ? screen : "", live = B.vs && !B.vs.over; hang.hidden = !(arrival && (scr === "spar" || scr === "puzzles") && !live); }
    var _ss = setScreen; setScreen = function(n){ _ss.apply(this, arguments); toggleHang(); };
    var nextAt = Date.now() + 8000; setInterval(function(){ if (Date.now() < nextAt) return; nextAt = Date.now() + 50000 + Math.random() * 50000; arrive(); }, 2000);
    members = function(){ return weights(); };

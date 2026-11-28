    // ---------- arrivals: challengers come and go; Omega is rare ----------
    var pf = document.querySelector(".pfront"), bw = pf && pf.querySelector(".bwrap"), hang = el("div", "hang"), icons = el("div", "hi"), card = el("div", "hcard"); hang.hidden = true; card.hidden = true;
    hang.appendChild(icons); hang.appendChild(card); if (pf && bw) pf.insertBefore(hang, bw);
    var AK = "twincoach-arrive", arrival = null, arrTimer = 0;
    function theme(o){
      var we = o.winEnds || {}, best = "mate", bn = -1; ["mate", "resign", "time"].forEach(function(k){ if ((we[k] || 0) > bn) { bn = we[k] || 0; best = k; } });
      var op = (o.openings && ((o.openings.w || [])[0] || (o.openings.b || [])[0])) || null, fam = op ? String(op.o).split(" ").slice(0, 2).join(" ") : "";
      var tag = {mate:"Mater", resign:"Grinder", time:"Flagger"}[best] + (o.pace && o.pace.fastPct >= 40 ? " · fast" : "");
      return {ends:best, tag:tag, opening:fam && fam !== "Undefined" ? fam : ""};
    }
    function kindOf(o){ var v = o.vsMe || {}, close = (v.d || 0) > 0 || ((o.games || 0) >= 1 && Math.abs((v.w || 0) - (v.l || 0)) <= 1 && (v.w || 0) + (v.l || 0) >= 2) || ((o.draws || []).length > 0); return o.ring === 2 ? "second" : (v.l || 0) > 0 ? "bully" : close ? "close" : "other"; }
    function weights(){ var out = [], a = opps(), now = Date.now(), seen = lj(AK, {});
      a.forEach(function(o, i){ var k = kindOf(o), w = {second:5, close:5, bully:3, other:1}[k]; if (now - (seen["c" + i] || 0) < 20 * 60000) w = 0; if (w) out.push({kind:"c", i:i, k:k, w:w, name:o.name}); });
      var om = omega(); if (om && now - (seen.omega || 0) > 6 * 3600000) out.push({kind:"o", om:om, w:Math.max(1, Math.round(out.length / 12)), name:om.name}); return out; }
    function pickArrival(){ var ws = weights(), tot = ws.reduce(function(s, x){ return s + x.w; }, 0); if (!tot) return null; var r = Math.random() * tot; for (var i = 0; i < ws.length; i++) { r -= ws[i].w; if (r <= 0) return ws[i]; } return ws[0]; }
    function drawHang(){
      icons.textContent = ""; card.hidden = true; if (!arrival) return; var m = arrival;
      var b = el("button", "hico arrive" + (m.kind === "o" ? " omega" : "")); b.type = "button"; b.innerHTML = m.kind === "o" ? omegaSvg() : chibi(m.name);
      var lab = el("span", "hlab", m.kind === "o" ? "Omega threat" : m.name.slice(0, 14) + ({second:" · beat a bully's rival", close:" · close games", bully:" · beat you", other:""}[m.k] || "")); b.appendChild(lab);
      b.setAttribute("aria-label", (m.kind === "o" ? "Omega threat: " : "Challenger: ") + m.name); b.addEventListener("click", function(){ openCard(m); }); icons.appendChild(b);
    }
    function arrive(){
      var scr = typeof screen !== "undefined" ? screen : ""; if (arrival || (scr !== "spar" && scr !== "puzzles") || (B.vs && !B.vs.over) || !opps().length) return;
      var m = pickArrival(); if (!m) return; arrival = m; var seen = lj(AK, {}); seen[m.kind === "o" ? "omega" : "c" + m.i] = Date.now(); sj(AK, seen);
      drawHang(); toggleHang(); clearTimeout(arrTimer); arrTimer = setTimeout(leave, 30000);
    }
    function leave(){ arrival = null; icons.textContent = ""; card.hidden = true; toggleHang(); }
    function ending(o){ var t = theme(o); return t; }
    // a puzzle from their own win: the position before their mating move
    function theirPuzzle(o){
      var cand = []; (o.own || []).forEach(function(g){ if (g.r === "W" && /#$/.test(g.m.split(" ").slice(-1)[0])) cand.push(g); });
      if (!cand.length) return null; var g = cand[Math.floor(Math.random() * cand.length)], mv = g.m.split(" "), c = new Chess();
      for (var i = 0; i < mv.length - 1; i++) if (!c.move(mv[i])) return null;
      var fen = c.fen(), side = c.turn(), t = new Chess(); t.load(fen); var r = t.move(mv[mv.length - 1]); if (!r) return null;
      var uci = r.from + r.to + (r.promotion || "");
      return {id:"th" + Date.now(), fen:fen, best:uci, ok:[uci], rating:900, theme:"mate", side:side, san:mv[mv.length - 1], tags:["Mate"], from:o.name};
    }
    function openCard(m){
      card.textContent = ""; card.hidden = false; var h, sub, go, pz = null;
      if (m.kind === "o") { var r = rec("omega:" + m.om.name); h = "OMEGA: " + m.om.name + " (" + m.om.rating + ")"; sub = "Beat " + m.om.via + ", one of your opponents, " + m.om.n + "x. Record vs you " + r.w + "-" + r.l + "-" + r.d + ". Strongest setting in the app."; go = function(){ var k = omegaKey(); fight(k, "omega:" + m.om.name); }; }
      else { var o = opps()[m.i], r2 = rec(okey(o)), th = theme(o), lost = (o.vsMe && o.vsMe.l) || 0, v = o.vsMe || {};
        h = o.name + " (" + o.rating + ")"; sub = th.tag + (th.opening ? " · " + th.opening : "") + ". " + (o.ring === 2 ? "Beat " + (o.via || "someone") + "'s rival; layer 2. " : "") + "You vs them " + (v.w || 0) + "-" + (v.l || 0) + "-" + (v.d || 0) + (r2.tier ? ", tier " + r2.tier : "") + (r2.died > 1 ? ", died " + r2.died + "x in a row" : "") + ".";
        go = function(){ fight(rematch(m.i), okey(o)); }; pz = function(){ var p = theirPuzzle(o); if (!p) { toast("No mating finish in their games yet."); return; } card.hidden = true; leave(); setScreen("puzzles"); startPuzzle(p); toast("Their finish: find the mate they found."); }; }
      card.appendChild(el("strong", null, h)); card.appendChild(el("div", "hsub", sub));
      var f = el("button", "hgo", "Fight their style"), x = el("button", null, "Not now"); f.type = x.type = "button"; f.addEventListener("click", function(){ leave(); go(); }); x.addEventListener("click", leave);
      var rw = el("div", "hrow"); rw.appendChild(f); if (pz) { var pb = el("button", null, "Their puzzle"); pb.type = "button"; pb.addEventListener("click", pz); rw.appendChild(pb); } rw.appendChild(x); card.appendChild(rw);
    }
    function fight(key, chalKey){ if (!key) return; pendingChal = chalKey; card.hidden = true; setScreen("spar"); vsLevelEl.value = key; try { syncMirrorUI(); } catch (er) {} vsSideEl.value = "auto"; $("vsNew").click(); }
    function toggleHang(){ var scr = typeof screen !== "undefined" ? screen : "", live = B.vs && !B.vs.over; hang.hidden = !(arrival && (scr === "spar" || scr === "puzzles") && !live); }
    var _ss = setScreen; setScreen = function(n){ _ss.apply(this, arguments); toggleHang(); };
    // they come periodically: first visit after ~8 s on a drill/spar screen, then every 50-100 s while idle
    var nextAt = Date.now() + 8000; setInterval(function(){ if (Date.now() < nextAt) return; nextAt = Date.now() + 50000 + Math.random() * 50000; arrive(); }, 2000);
    members = function(){ return weights(); };

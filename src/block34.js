  // ================= v41: coach asks about the board, guessed focus, Pip and Janus take colours =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function store(k, d){ try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
    var VAL = {p:1, n:3, b:3, r:5, q:9, k:0}, NM = {p:"pawn", n:"knight", b:"bishop", r:"rook", q:"queen", k:"king"};
    function cn(c){ return c === "w" ? "White" : "Black"; }
    function flipFen(fen){ var p = fen.split(" "); p[1] = p[1] === "w" ? "b" : "w"; p[3] = "-"; return p.join(" "); }
    // ---------- position facts
    function loose(fen, victim){
      var turn = fen.split(" ")[1], f2 = turn === victim ? flipFen(fen) : fen, out = []; var c; try { c = new Chess(f2); } catch (e) { return out; }
      c.moves({verbose:true}).forEach(function(m){ if (!m.captured || m.captured === "k") return; var c3 = new Chess(f2); if (!c3.move({from:m.from, to:m.to, promotion:m.promotion})) return;
        var re = c3.moves({verbose:true}).some(function(x){ return x.to === m.to && x.captured; }); if (!re || VAL[m.piece] < VAL[m.captured]) { if (out.indexOf(m.to) < 0) out.push(m.to); } });
      return out;
    }
    function forks(fen){
      var c = new Chess(fen), res = [];
      c.moves({verbose:true}).forEach(function(m){
        var c2 = new Chess(fen); var r = c2.move({from:m.from, to:m.to, promotion:m.promotion}); if (!r) return; if (c2.moves({verbose:true}).some(function(x){ return x.to === m.to && x.captured; })) return;
        var cc; try { cc = new Chess(flipFen(c2.fen())); } catch (e) { return; } var tg = [];
        cc.moves({square:m.to, verbose:true}).forEach(function(x){ if (x.captured && (x.captured === "k" || VAL[x.captured] >= 3)) tg.push(x.to); });
        if (c2.in_check() && tg.indexOf("K") < 0) tg.push("+"); if (tg.length >= 2) res.push({from:m.from, to:m.to, san:r.san, targets:tg.filter(function(t){ return t !== "+"; }), check:c2.in_check()});
      });
      return res;
    }
    function facts(c){
      var fen = c.fen(), t = c.turn(), o = t === "w" ? "b" : "w";
      return {fen:fen, t:t, o:o, hangOpp:loose(fen, o), hangMe:loose(fen, t), forks:forks(fen)};
    }
    // ---------- the drill: coach asks about the instance
    var sm = $("sgMode"), opt = el("option", null, "Coach asks about the board"); opt.value = "coachq"; sm.appendChild(opt); SGN.coachq = "Coach asks";
    var QH = []; // recent question types
    function focusKeys(){ return (window.__focus ? window.__focus() : []).map(function(x){ return x.k; }).filter(Boolean); }
    function pickType(f, adv){
      var pool = []; if (f.forks.length) pool.push("fork"); if (f.hangOpp.length) pool.push("ignoring"); if (f.hangMe.length) pool.push("hang"); if (adv) pool.push("advantage");
      pool = pool.filter(function(x){ return QH.slice(-2).indexOf(x) < 0; }); if (!pool.length) return null;
      var fk = focusKeys(), w = []; pool.forEach(function(x){ w.push(x); if (fk.indexOf("coachq:" + ({fork:"fork", ignoring:"ignoring", hang:"hang", advantage:"advantage"})[x]) > -1 || (x === "fork" && fk.some(function(k){ return /fork/.test(k); }))) { w.push(x); w.push(x); } });
      return w[rnd(w.length)];
    }
    function pickPos(){ var a = []; (typeof GAMES !== "undefined" ? GAMES : []).forEach(function(g){ var mv = String(g[g.length - 1]).split(" "); if (mv.length >= 24) a.push(mv); }); return a; }
    var _sgNew = sgNew;
    sgNew = function(){
      if (SG.mode !== "coachq") return _sgNew.apply(this, arguments);
      sgAns.innerHTML = ""; sgMsg.textContent = ""; sgQ.textContent = ""; SG.t0 = Date.now(); SG.q = {done:true, mine:true}; sgShow(false); sgSay("Looking at the position…");
      var games = pickPos(), tries = 0, ov = SG.fenOverride; SG.fenOverride = null;
      (function one(){
        if (tries++ > 16 || (!games.length && !ov)) { sgSay("Could not set a question up. Play or import a game first.", "bad"); sgAfter(); return; }
        var c; if (ov) { try { c = new Chess(ov); } catch (e) { c = null; } if (tries > 1 || !c) { ov = null; c = null; } }
        if (!c) { var g = games[rnd(games.length)], cut = 8 + rnd(g.length - 14); c = new Chess(); for (var i = 0; i < cut; i++) { if (!c.move(g[i])) { c = null; break; } } }
        if (!c || c.in_check() || c.moves().length < 5) { ov = null; return one(); }
        var f = facts(c), turn = c.turn(), fl = turn === "b";
        engineAll(f.fen, 2).then(function(all){
          var top = all && all.length ? Math.max.apply(null, all.map(function(x){ return x.score; })) : null, ws = top == null ? null : (turn === "w" ? top : -top), advOK = ws != null && Math.abs(ws) < 1500 && (Math.abs(ws) >= 130 || Math.abs(ws) <= 60);
          var type = pickType(f, advOK); if (!type) { ov = null; return one(); } QH.push(type); if (QH.length > 6) QH.shift();
          var truth = type === "fork" ? f.forks.map(function(x){ return x.to; }) : type === "ignoring" ? f.hangOpp : type === "hang" ? f.hangMe : [ws >= 130 ? "w" : ws <= -130 ? "b" : "d"];
          var bestSan = ""; if (all && all.length) { var bm = all.slice().sort(function(a, b){ return b.score - a.score; })[0]; try { var cb = new Chess(f.fen), rr = cb.move({from:bm.from, to:bm.to, promotion:bm.promotion}); bestSan = rr ? rr.san : ""; } catch (e) {} }
          var me = cn(turn), opp = cn(f.o), qtxt = type === "fork" ? me + " to move. Where is the fork? Click the square the forking piece should go to." : type === "ignoring" ? me + " to move. " + opp + " is ignoring something. Click the " + opp + " piece that is loose." : type === "hang" ? me + " to move. What can be taken against " + me + "? Click the loose " + me + " piece." : me + " to move. Who has the advantage?";
          SG.q = {done:false, mine:true, cq:true, type:type, truth:truth, fen:f.fen, turn:turn, ws:ws, best:bestSan, fl:fl, c:c, qtxt:qtxt, f:f}; SG.t0 = Date.now(); sgSay("");
          sgDraw({labels:sgLab.checked, chess:c, flipped:fl}); sgQ.textContent = qtxt;
          if (type === "advantage") [["White", "w"], ["Equal", "d"], ["Black", "b"]].forEach(function(p){ sgBtn(p[0], function(){ answer(p[1]); }); });
        });
      })();
      sgStatLine();
    };
    function describe(q){
      var f = q.f, t = q.type;
      if (t === "fork") return "The fork: " + f.forks.slice(0, 2).map(function(x){ return x.san + " attacks " + x.targets.join(" and ") + (x.check ? " with check" : ""); }).join("; ") + ".";
      if (t === "ignoring") return cn(f.o) + " has loose piece" + (f.hangOpp.length > 1 ? "s" : "") + " on " + f.hangOpp.join(", ") + ": attacked, and not defended well enough.";
      if (t === "hang") return cn(f.t) + " has loose piece" + (f.hangMe.length > 1 ? "s" : "") + " on " + f.hangMe.join(", ") + ".";
      return "A shallow engine says " + (q.ws >= 0 ? "+" : "") + (q.ws / 100).toFixed(1) + " for White" + (q.best ? " (best move " + q.best + ")" : "") + ".";
    }
    function answer(a){
      var q = SG.q; if (!q || q.done || !q.cq) return; q.done = true; var ok = Array.isArray(q.truth) && q.type !== "advantage" ? q.truth.indexOf(a) > -1 : a === q.truth[0], ms = Date.now() - SG.t0;
      sgRec("coachq", ok, ms); if (window.__perf) window.__perf("coachq:" + ({fork:"fork", ignoring:"ignoring", hang:"hang", advantage:"advantage"})[q.type], ok);
      if (q.type !== "advantage") { var hl = {}; q.truth.forEach(function(s){ hl[s] = "var(--good)"; }); if (!ok) hl[a] = "var(--signal)"; sgDraw({labels:true, chess:q.c, flipped:q.fl, hl:hl}); }
      sgAns.innerHTML = ""; sgSay((ok ? "Right. " : "Not this time. ") + describe(q), ok ? "good" : "bad");
      var ex = sgBtn("Coach explains", function(){ explain(a, ok, ex); }); sgBtn("Discuss in chat", function(){ ask("Here is a position: FEN " + q.fen + ". Use set_board to show it. The question was: " + q.qtxt + " I answered " + a + " and was " + (ok ? "right" : "wrong") + ". " + describe(q) + " Discuss it with me, then ask me one follow-up question about this exact position.", "Discuss this position"); if (window.__goPage) window.__goPage(1); }); sgAfter();
    }
    async function explain(a, ok, btn){
      var q = SG.q; if (btn) btn.disabled = true; var sample = null; try { sample = await claude.use("sample"); } catch (e) {} if (!sample) { sgSay("The coach is not available in this view.", "bad"); return; }
      var foc = (window.__focus ? window.__focus() : []).map(function(x){ return x.t; }).join("; ");
      try { var res = await sample("You are a chess coach for Mike. Position FEN: " + q.fen + " (" + cn(q.turn) + " to move). Question asked: " + q.qtxt + " His answer: " + a + " (" + (ok ? "correct" : "wrong") + "). Facts from a rules check: " + describe(q) + " His current focus topics: " + (foc || "none") + ". In at most 70 words, plain text: say what to look at first in a position like this, why his answer " + (ok ? "worked" : "missed") + ", and end with one short question about this exact position.", {cache:false, onText:function(t){ sgSay(t.text); }}); sgSay(res.text); } catch (e) { sgSay("The coach could not answer just now.", "bad"); }
    }
    var _sgClick = sgClick; sgClick = function(s){ if (SG.mode === "coachq") { var q = SG.q; if (q && q.cq && !q.done && q.type !== "advantage") answer(s); return; } return _sgClick(s); };
    // quiz the board that is on screen
    var bctl = $("bctl"); if (bctl) { var qb = el("button", null, "Quiz me"); qb.type = "button"; qb.addEventListener("click", function(){ SG.fenOverride = B.chess.fen(); sightGo("coachq"); }); bctl.appendChild(qb); }
    if (window.__addTask) { window.__addTask("coachq", ["Coach asks about the board", "advantage, loose pieces, forks", function(){ sightGo("coachq"); }], [1, 2, 3, 4, 5, 6]); window.__addTask("verdict", ["Jazz verdict", "resign, draw or play on", function(){ sightGo("verdict"); }], []); window.__addTask("tagpuz", ["Puzzles on your focus theme", "short set, track the result", function(tag){ puzGo("m:" + tag); }], []); }
    window.__focusTask = function(){
      var f = (window.__focus ? window.__focus() : []).filter(function(x){ return x.k; })[0]; if (!f) return null; var k = f.k;
      if (/^coachq/.test(k)) return {id:"coachq"}; if (k === "drill:tempo") return {id:"tempo"}; if (k === "drill:opening") return {id:"opening"}; if (k === "drill:verdict") return {id:"verdict"};
      if (/^tag:/.test(k)) { var w = k.slice(4), tag = null; PUZZLES.some(function(p){ return (p.tags || []).some(function(t){ if (String(t).toLowerCase().indexOf(w) > -1) { tag = t; return true; } }); }); if (tag) return {id:"tagpuz", arg:tag}; }
      return null;
    };
    // ---------- opening line: a guess at what he wants to work on, from his own data
    function guess(){
      var foc = (window.__focus ? window.__focus() : [])[0], d = (SG.store && SG.store.d) || {}, names = {critique:"judging who is better", endcall:"reading how games end", best:"choosing the best position", verdict:"resign, draw or play on calls", prophy:"seeing what he wants", tempo:"speed", opening:"your openings", coachq:"loose pieces and forks", blindreplay:"holding the board in your head"};
      var rows = Object.keys(d).filter(function(k){ return d[k].n >= 5 && names[k]; }).map(function(k){ return {k:k, p:d[k].ok / d[k].n, n:d[k].n}; }).sort(function(a, b){ return a.p - b.p; });
      var G = typeof GAMES !== "undefined" ? GAMES : [], tc = {}; G.forEach(function(g){ var t = tc[g[5]] = tc[g[5]] || {n:0, w:0}; t.n++; if (g[3] === "W") t.w++; }); var tks = Object.keys(tc).filter(function(k){ return tc[k].n >= 8; }).sort(function(a, b){ return tc[a].w / tc[a].n - tc[b].w / tc[b].n; });
      var work, strength;
      if (foc) work = foc.t + " (your current focus)"; else if (rows.length && rows[0].p < .7) work = names[rows[0].k] + " (" + Math.round(rows[0].p * 100) + "% in " + rows[0].n + " tries)"; else if (tks.length > 1) work = "the clock at " + tks[0] + " (you win " + Math.round(100 * tc[tks[0]].w / tc[tks[0]].n) + "% there)"; else work = "checking what can be taken before you move";
      if (rows.length > 1 && rows[rows.length - 1].p >= .6) strength = names[rows[rows.length - 1].k] + " (" + Math.round(rows[rows.length - 1].p * 100) + "%)"; else if (tks.length > 1) strength = tks[tks.length - 1] + " games (" + Math.round(100 * tc[tks[tks.length - 1]].w / tc[tks[tks.length - 1]].n) + "% wins)"; else strength = "attacking play, once the pieces are safe";
      var tt = window.__todayTask && window.__todayTask();
      return {text:"My guess: you want to work on " + work + ". Strength to build on: " + strength + "." + (tt ? " Start with: " + tt.name + "." : ""), run:tt && tt.run};
    }
    function paintGuess(){
      var g = guess();
      var m = [].slice.call($("thread").querySelectorAll(".msg.coach")).filter(function(x){ return /^(I.m your twin, built|My guess:)/.test((x.querySelector("span:not(.tag)") || x).textContent); })[0];
      if (m) { var sp = m.querySelector("span:not(.tag)"); if (sp) sp.textContent = g.text; m.dataset.greet = "1"; }
    }
    setTimeout(paintGuess, 700); setInterval(paintGuess, 20 * 60000);
    // ---------- Pip and Janus take colours; they stand up, slump and push each other when it is close
    var K = window.__fanKit; if (!K) return; var S = {vs:null}, lastSay = 0, lastC = 0;
    function other(c){ return c === "w" ? "b" : "w"; }
    function badge(){ K.loyal.el.dataset.side = S.pip; K.face.el.dataset.side = S.jan; }
    function init(){ var vs = B.vs; if (!vs || S.vs === vs) return; S = {vs:vs, pip:vs.two ? "w" : vs.user, jan:null, bad:0, good:0}; S.jan = other(S.pip); badge(); }
    function adv(col, ws){ return ws * (col === "w" ? 1 : -1); }
    function stance(){ [[K.loyal, S.pip], [K.face, S.jan]].forEach(function(p){ var a = S.lastWs == null ? 0 : adv(p[1], S.lastWs); p[0].el.classList.toggle("stand", a >= 120); p[0].el.classList.toggle("slump", a <= -120); }); }
    var BANT = [["White is fine!", "Fine? Look at the king."], ["Black has this.", "Dream on."], ["It is equal and you know it.", "Equal is a draw. I want a winner."], ["My colour is better.", "Your colour is a pawn short."], ["Easy for my side.", "Easy? Watch this."]];
    window.__fans2 = {
      ply:function(who, d, ws, n){
        init(); if (!S.vs) return; S.lastWs = ws; var now = Date.now(), vs = S.vs, mine = !vs.two && who === vs.user;
        // Janus jumps to whichever colour is winning when his own is losing for two evaluations running
        var ja = adv(S.jan, ws); if (ja <= -200) S.bad++; else S.bad = 0; if (S.bad >= 2) { S.jan = other(S.jan); S.bad = 0; badge(); if (now - lastSay > 900) { lastSay = now; K.say(K.face, "I am switching to Team " + cn(S.jan) + ". Winners are my people.", 3400); } }
        stance();
        // close game and opposite sides: they walk together and push
        if (Math.abs(ws) <= 80 && S.pip !== S.jan && now - lastC > 7000 && n > 8) {
          lastC = now; var W = window.innerWidth, x = Math.max(8, Math.min(W - 80, K.loyal.x)); K.place(K.loyal, x); K.place(K.face, x + 34); [K.loyal, K.face].forEach(function(c){ c.hold = now + 4500; }); K.loyal.el.classList.add("shoveR"); K.face.el.classList.add("shoveL"); setTimeout(function(){ K.loyal.el.classList.remove("shoveR"); K.face.el.classList.remove("shoveL"); }, 2000);
          var b = BANT[rnd(BANT.length)], pl = S.pip === "w" ? b : [b[1], b[0]]; setTimeout(function(){ K.say(K.loyal, "Team " + cn(S.pip) + ": " + pl[0], 3000); }, 300); setTimeout(function(){ K.say(K.face, "Team " + cn(S.jan) + ": " + pl[1], 3000); }, 1100); lastSay = now; return;
        }
        if (now - lastSay < 1600) return; var poor = d <= -200, great = d >= 120, who2 = cn(who);
        if (!poor && !great && Math.random() > .1) return; lastSay = now;
        // main avatar: coaching voice
        var me = K.cast[0]; if (mine) K.say(me, poor ? "Check what he threatens before you move." : great ? "That is the move. Name the next goal." : "Quiet move. Fine."); else if (!vs.two) K.say(me, poor ? "He slipped. Take advantage." : great ? "Good move from him. Defend carefully." : "Develop the worst piece."); else K.say(me, poor ? who2 + " slipped there." : great ? who2 + " found something." : "Name the goal.");
        [[K.loyal, S.pip], [K.face, S.jan]].forEach(function(p, i){ var c = p[0], col = p[1], same = col === who; setTimeout(function(){ K.say(c, "Team " + cn(col) + "! " + (poor ? (same ? "Ugh, my own side. Look before you leap." : "They blundered. Take it!") : great ? (same ? "Brilliant!" : "Hm. They can play.") : "Steady."), 3000); }, 450 + i * 650); });
      },
      end:function(st){
        init(); var draw = /Stalemate|[Dd]raw/.test(st), w = /White wins/.test(st) ? "w" : /Black wins/.test(st) ? "b" : null;
        [K.loyal, K.face].forEach(function(c){ c.hold = Date.now() + 5000; });
        setTimeout(function(){ K.say(K.cast[0], draw ? "A draw. Find the move where it turned." : S.vs && S.vs.two ? "Good game, both." : (w === S.vs.user ? "You won. Write down the plan that worked." : "Lost. One moment decided it; find it before the next game."), 5200); }, 500);
        [[K.loyal, S.pip], [K.face, S.jan]].forEach(function(p, i){ var c = p[0], col = p[1]; setTimeout(function(){ c.el.classList.toggle("stand", !draw && col === w); c.el.classList.toggle("slump", !draw && col !== w); K.say(c, draw ? "Handshake time. Nobody wins my loyalty." : col === w ? "Team " + cn(col) + " takes it!" : "Next one is ours.", 3800); }, 900 + i * 700); });
      }
    };
  })();

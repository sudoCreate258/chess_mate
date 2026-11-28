  // ================= v39: timed drills, best-position + verdict drills, three-strikes streak, lessons across games =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function store(k, d){ try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
    function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    // ---------- time limit control + countdown bar
    var TKEY = "twincoach-sgtime", AKEY = "twincoach-sgauto", TIMED = {critique:1, endcall:1, best:1, verdict:1};
    var sm = $("sgMode"), opt = function(v, t){ var o = el("option", null, t); o.value = v; return o; };
    sm.appendChild(opt("best", "Choose the best position (3 boards)")); sm.appendChild(opt("verdict", "Jazz verdict: resign, draw or play on"));
    SGN.best = "Best position"; SGN.verdict = "Jazz verdict";
    var tl = el("label", "sgopt"); tl.innerHTML = 'time <select id="sgTime" aria-label="Time limit"><option value="off">no limit</option><option value="20">20s</option><option value="10">10s</option><option value="6">6s</option><option value="3">3s</option><option value="auto">auto</option></select>';
    sm.parentNode.insertBefore(tl, sm.nextSibling); var tsel = $("sgTime"); try { tsel.value = localStorage.getItem(TKEY) || "off"; } catch (e) {} tsel.addEventListener("change", function(){ try { localStorage.setItem(TKEY, tsel.value); } catch (e) {} if (TIMED[SG.mode]) { timerStop(); if (SG.q && !SG.q.done && sgAns.children.length) timerStart(); } });
    function syncTL(){ tl.hidden = !TIMED[SG.mode]; }
    var bar = el("div", "sgtbar"), fill = el("i"); bar.appendChild(fill); bar.hidden = true; sgAns.parentNode.insertBefore(bar, sgAns);
    var TL = {iv:null, end:0, ms:0};
    function autoLim(){ var a = store(AKEY, 15); return Math.max(4, Math.min(20, a)); }
    function limitMs(){ var v = tsel.value; return v === "off" ? 0 : v === "auto" ? autoLim() * 1000 : (+v) * 1000; }
    function timerStop(){ clearInterval(TL.iv); TL.iv = null; bar.hidden = true; }
    function timerStart(){
      timerStop(); var ms = limitMs(); if (!ms || !SG.q || SG.q.done) return; TL.ms = ms; TL.end = Date.now() + ms; bar.hidden = false; fill.style.width = "100%"; var q = SG.q;
      TL.iv = setInterval(function(){ var f = (TL.end - Date.now()) / ms; fill.style.width = Math.max(0, f * 100) + "%"; bar.classList.toggle("low", f < .3); if (f <= 0) { timerStop(); if (SG.q === q && !q.done) timeout(q); } }, 80);
    }
    var LBL = {w:"White is better", b:"Black is better", d:"about equal"};
    function timeout(q){
      q.done = true; var m = SG.mode, rev = q.reveal || (m === "endcall" ? ({w:"White won", b:"Black won", d:"it was drawn"})[q.truth] : LBL[q.truth]) || "";
      sgRec(m, false, TL.ms); sgAns.innerHTML = ""; sgSay("Time. " + rev + ".", "bad"); if (q.after) q.after(); sgAfter();
    }
    var _sgRec = sgRec;
    sgRec = function(mode, ok, ms){ if (TIMED[mode]) { var wasTimed = !!TL.iv; timerStop(); if (tsel.value === "auto") { var a = autoLim(); if (ok && (SG.streak + 1) % 3 === 0) a -= 2; else if (!ok) a += 3; put(AKEY, Math.max(4, Math.min(20, a))); } } _sgRec(mode, ok, ms); };
    // start the countdown whenever a timed drill puts its answer buttons up
    new MutationObserver(function(){ if (TIMED[SG.mode] && SG.q && SG.q.mine && !SG.q.done && sgAns.children.length && !TL.iv) timerStart(); }).observe(sgAns, {childList:true});
    var _sgNew2 = sgNew; sgNew = function(){ timerStop(); syncTL(); return _sgNew2.apply(this, arguments); };
    sm.addEventListener("change", syncTL); syncTL();
    var _cs = closeSight; closeSight = function(){ timerStop(); _cs.apply(this, arguments); };

    // ---------- shared helpers
    var GLY = {k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟"};
    function mini(ch, flip){
      var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"); s.setAttribute("viewBox", "0 0 80 80"); s.setAttribute("width", "100%"); s.setAttribute("aria-hidden", "true");
      for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
        var fi = flip ? 7 - f : f, ri = flip ? r : 7 - r, sqn = "abcdefgh"[fi] + (ri + 1), rc = document.createElementNS(ns, "rect"); rc.setAttribute("x", f * 10); rc.setAttribute("y", r * 10); rc.setAttribute("width", 10); rc.setAttribute("height", 10); rc.setAttribute("fill", (fi + ri) % 2 === 0 ? "var(--sqD)" : "var(--sqL)"); s.appendChild(rc);
        var pc = ch.get(sqn); if (pc) { var t = document.createElementNS(ns, "text"); t.setAttribute("x", f * 10 + 5); t.setAttribute("y", r * 10 + 8.2); t.setAttribute("text-anchor", "middle"); t.setAttribute("font-size", "9.5"); t.setAttribute("fill", pc.color === "w" ? "#fff" : "#111"); t.setAttribute("stroke", pc.color === "w" ? "#222" : "none"); t.setAttribute("stroke-width", ".35"); t.textContent = GLY[pc.type]; s.appendChild(t); }
      }
      return s;
    }
    function pool(){ var a = []; (typeof GAMES !== "undefined" ? GAMES : []).forEach(function(g){ var mv = String(g[g.length - 1]).split(" "); if (mv.length >= 20) a.push({moves:mv, col:String(g[2]).toLowerCase()}); }); return a; }
    function at(g, cut){ var c = new Chess(); for (var i = 0; i < cut; i++) { if (!c.move(g.moves[i])) return null; } return c; }
    function bestScore(all){ var s = -1e9; all.forEach(function(x){ if (x.score > s) s = x.score; }); return s; }
    var _sgNew3 = sgNew;
    sgNew = function(){
      var m = SG.mode; if (m !== "best" && m !== "verdict") return _sgNew3.apply(this, arguments);
      timerStop(); sgAns.innerHTML = ""; sgMsg.textContent = ""; sgQ.textContent = ""; SG.t0 = Date.now(); SG.q = {done:true, mine:true}; sgShow(false); sgSay("Setting up a position…"); var P0 = pool(), tries = 0;
      (function one(){
        if (tries++ > 14 || !P0.length) { sgSay("Could not set one up (need some games first).", "bad"); sgAfter(); return; }
        var g = P0[rnd(P0.length)], n = g.moves.length, cut = m === "best" ? 6 + rnd(Math.min(34, n - 8)) : 8 + rnd(Math.max(1, n - 9)), c = at(g, cut); if (!c || c.in_check() || c.moves().length < 6) return one();
        var fen = c.fen(), turn = c.turn(), fl = turn === "b";
        engineAll(fen, 2).then(function(all){
          if (!all || all.length < 4) return one(); all = all.slice().sort(function(a, b){ return b.score - a.score; }); var top = all[0].score;
          if (m === "verdict") {
            if (Math.abs(top) > 20000) return one(); var truth = top <= -250 ? "r" : Math.abs(top) <= 70 ? "d" : top >= 130 ? "p" : null; if (!truth) return one();
            SG.q = {done:false, mine:true, truth:truth, reveal:({r:"Resign", d:"Take the draw", p:"Play on"})[truth] + " (shallow engine " + (top >= 0 ? "+" : "") + (top / 100).toFixed(1) + " for the side to move)"}; SG.t0 = Date.now(); sgSay("");
            sgDraw({labels:sgLab.checked, chess:c, flipped:fl}); sgQ.textContent = (turn === "w" ? "White" : "Black") + " to move, move " + Math.ceil((cut + 1) / 2) + ". Resign, take a draw, or play on?";
            [["Resign", "r"], ["Draw", "d"], ["Play on", "p"]].forEach(function(p){ sgBtn(p[0], function(){ if (SG.q.done) return; SG.q.done = true; var ok = p[1] === truth; sgRec("verdict", ok, Date.now() - SG.t0); sgAns.innerHTML = ""; sgSay((ok ? "Right. " : "No. ") + SG.q.reveal + ". " + (truth === "p" ? "Most positions are playable: resigning early is the common error." : truth === "d" ? "Level and quiet: a draw is a result, not a failure." : "Down this much, save time for the next game."), ok ? "good" : "bad"); sgAfter(); }); });
            return;
          }
          // best position: the best move, a clearly worse one, and a much worse one, shown as resulting positions
          var B1 = all[0], B2 = null, B3 = null; for (var i = 1; i < all.length; i++) { if (!B2 && all[i].score <= top - 80 && all[i].score >= top - 260) B2 = all[i]; if (!B3 && all[i].score <= top - 320) B3 = all[i]; }
          if (!B2 || !B3 || Math.abs(top) > 3000) return one();
          var opts = [B1, B2, B3].map(function(mv, k){ var c2 = new Chess(fen), r = c2.move({from:mv.from, to:mv.to, promotion:mv.promotion || "q"}); return {mv:mv, c:c2, san:r ? r.san : "?", good:k === 0}; }).filter(function(o){ return o.san !== "?"; }); if (opts.length < 3) return one();
          for (var s = opts.length - 1; s > 0; s--) { var j = rnd(s + 1), t = opts[s]; opts[s] = opts[j]; opts[j] = t; }
          var L3 = "ABC"; var corr = L3[opts.findIndex(function(o){ return o.good; })];
          SG.q = {done:false, mine:true, truth:corr, reveal:"Best was " + corr + ": " + opts.filter(function(o){ return o.good; })[0].san}; SG.t0 = Date.now(); sgSay("");
          sgDraw({labels:sgLab.checked, chess:c, flipped:fl}); sgQ.textContent = (turn === "w" ? "White" : "Black") + " to move. Which resulting position is best for " + (turn === "w" ? "White" : "Black") + "?";
          sgAns.className = "pzctl sgboards";
          opts.forEach(function(o, k){ var b = sgBtn("", function(){ if (SG.q.done) return; SG.q.done = true; var ok = L3[k] === corr; sgRec("best", ok, Date.now() - SG.t0); sgAns.className = "pzctl"; sgAns.innerHTML = ""; sgSay((ok ? "Right. " : "No. ") + SG.q.reveal + ". Others: " + opts.map(function(x, q2){ return L3[q2] + " " + x.san + " (" + ((x.mv.score - top) / 100).toFixed(1) + ")"; }).join(", ") + ". Shallow engine; look at what the best one keeps safe.", ok ? "good" : "bad"); sgAfter(); }); b.appendChild(mini(o.c, fl)); var lb = el("span", null, L3[k]); b.appendChild(lb); });
        });
      })();
      sgStatLine();
    };
    var _sgClick2 = sgClick; sgClick = function(s){ if (SG.mode === "best" || SG.mode === "verdict") return; return _sgClick2(s); };

    // ---------- Gamebreaker practice is reachable any time; three-strikes streak run
    var pzW = $("pz"), SK = "twincoach-streaks", SS = "twincoach-streakstats", SV = {on:false, strikes:0, n:0, rec:[], prevAuto:true, t:0};
    var svm = el("div", "svm"); svm.innerHTML = '<button type="button" id="svGo">Streak run: 3 strikes</button><span class="svlb" id="svLb">Keep going until three misses. Tracks time, quality and themes.</span><div class="svrep" id="svRep" hidden></div>';
    var gbm = pzW.querySelector(".gbm"); gbm.parentNode.insertBefore(svm, gbm.nextSibling);
    function svPaint(){ var lb = $("svLb"); if (!SV.on) return; var avg = SV.rec.length ? Math.round(SV.rec.reduce(function(a, r){ return a + r.ms; }, 0) / SV.rec.length / 1000) : 0; lb.textContent = "STREAK " + SV.n + " · " + "✕".repeat(SV.strikes) + "○".repeat(3 - SV.strikes) + (avg ? " · avg " + avg + "s" : ""); svm.classList.toggle("on", SV.on); $("svGo").textContent = "Stop run"; }
    function svNext(){ if (SV.on) startPuzzle(pickPuzzle()); }
    $("svGo").addEventListener("click", function(){
      if (SV.on) { svEnd("stopped"); return; } if (typeof GB !== "undefined" && GB.on) return;
      SV = {on:true, strikes:0, n:0, rec:[], prevAuto:$("pzAuto").checked, t:Date.now()}; $("pzAuto").checked = false; $("svRep").hidden = true; P.filter = "mix"; svm.classList.add("on");
      try { toast("Streak run. Three misses end it. Hints and retries work, but each wrong move costs a strike."); } catch (e) {} startPuzzle(pickPuzzle()); svPaint();
    });
    function tagsOf(){ return (P.cur && P.cur.tags && P.cur.tags.length ? P.cur.tags : ["Tactic"]).slice(0, 2); }
    var _os5 = onSolved; onSolved = function(){
      var was = SV.on && P.cur && !P.rated0; _os5.apply(this, arguments);
      if (!SV.on || !P.cur) return; var q = P.miss ? "retry" : P.hints ? "hinted" : "clean"; SV.rec.push({tags:tagsOf(), ms:Date.now() - (P.t0 || Date.now()), q:q, rating:P.cur.rating || 0, ok:true}); SV.n++; svPaint(); setTimeout(svNext, 750);
    };
    var _ow5 = onWrong; onWrong = function(){
      _ow5.apply(this, arguments); if (!SV.on) return; SV.strikes++; if (SV.strikes === 1 || !SV.rec.some(function(r){ return r.cur === P.cur; })) SV.rec.push({tags:tagsOf(), ms:Date.now() - (P.t0 || Date.now()), q:"miss", rating:P.cur && P.cur.rating || 0, ok:false, cur:P.cur}); svPaint(); if (SV.strikes >= 3) setTimeout(function(){ svEnd("three strikes"); }, 900);
    };
    $("pzShow").addEventListener("click", function(){ if (!SV.on) return; SV.strikes++; SV.rec.push({tags:tagsOf(), ms:Date.now() - (P.t0 || Date.now()), q:"gave up", rating:P.cur && P.cur.rating || 0, ok:false}); svPaint(); if (SV.strikes >= 3) setTimeout(function(){ svEnd("three strikes"); }, 900); else setTimeout(svNext, 1800); }, true);
    function svEnd(why){
      if (!SV.on) return; SV.on = false; $("pzAuto").checked = SV.prevAuto; svm.classList.remove("on"); $("svGo").textContent = "Streak run: 3 strikes";
      var r = SV.rec, ok = r.filter(function(x){ return x.ok; }), avg = ok.length ? Math.round(ok.reduce(function(a, x){ return a + x.ms; }, 0) / ok.length / 1000) : 0, clean = r.filter(function(x){ return x.q === "clean"; }).length, hinted = r.filter(function(x){ return x.q === "hinted"; }).length, retry = r.filter(function(x){ return x.q === "retry"; }).length;
      var st = store(SS, {}); r.forEach(function(x){ x.tags.forEach(function(t){ var e = st[t] = st[t] || {n:0, c:0, ms:0}; e.n++; if (x.q === "clean") e.c++; e.ms += x.ms; }); }); put(SS, st);
      var runs = store(SK, []); runs.push({t:Date.now(), n:SV.n, avg:avg, clean:clean, hinted:hinted, retry:retry, strikes:SV.strikes, secs:Math.round((Date.now() - SV.t) / 1000), why:why}); put(SK, runs.slice(-60));
      var tag = {}; r.forEach(function(x){ x.tags.forEach(function(t){ var e = tag[t] = tag[t] || {n:0, c:0, ms:0}; e.n++; if (x.q === "clean") e.c++; e.ms += x.ms; }); });
      var ks = Object.keys(tag), strong = ks.filter(function(k){ return tag[k].c === tag[k].n && tag[k].n >= 1; }).slice(0, 2), weak = ks.filter(function(k){ return tag[k].c < tag[k].n; }).sort(function(a, b){ return tag[a].c / tag[a].n - tag[b].c / tag[b].n; }).slice(0, 2), slow = ks.filter(function(k){ return tag[k].n >= 1; }).sort(function(a, b){ return tag[b].ms / tag[b].n - tag[a].ms / tag[a].n; })[0];
      var best = Math.max.apply(null, runs.map(function(x){ return x.n; }));
      var rep = $("svRep"); rep.hidden = false; rep.textContent = "";
      [["Run over (" + why + "): " + SV.n + " solved" + (SV.n >= best && SV.n ? ", a new best" : ", best " + best), 1], [avg ? "Time: " + avg + "s per solve on average" + (slow ? ", slowest on " + slow + " (" + Math.round(tag[slow].ms / tag[slow].n / 1000) + "s)" : "") : "Time: no solves to time", 0], ["Quality: " + clean + " clean, " + hinted + " with hints, " + retry + " on a retry, " + (r.length - ok.length) + " missed", 0], [strong.length ? "Strong: " + strong.join(", ") : "Strong: nothing clean this run", 0], [weak.length ? "Weak: " + weak.join(", ") + " (small samples, treat as a pointer)" : "Weak: nothing flagged", 0]].forEach(function(p){ var d = el("div", p[1] ? "b" : null, p[0]); rep.appendChild(d); });
      $("svLb").textContent = "Last run: " + SV.n + " solved."; try { award(Math.min(60, SV.n * 4), "Streak run"); } catch (e) {} try { drawSV(); } catch (e) {}
      SV.rec = [];
    }
    // ---------- Me page: streak runs and timed drills in the "This system" card
    var sysBox = el("div", "svstats");
    function drawSV(){
      sysBox.textContent = ""; var runs = store(SK, []), st = store(SS, {}), d = (SG.store && SG.store.d) || {}; sysBox.appendChild(el("h4", null, "Streak runs and timed drills"));
      if (runs.length) { var b = runs.reduce(function(a, x){ return x.n > a.n ? x : a; }, runs[0]), l = runs[runs.length - 1]; sysBox.appendChild(el("div", "src", runs.length + " runs · best " + b.n + " · last " + l.n + " (" + l.avg + "s avg, " + l.clean + " clean)")); } else sysBox.appendChild(el("div", "src", "No streak runs yet. Puzzles screen, Streak run."));
      var ks = Object.keys(st).filter(function(k){ return st[k].n >= 3; }).sort(function(a, b){ return st[b].c / st[b].n - st[a].c / st[a].n; });
      if (ks.length >= 2) sysBox.appendChild(el("div", "src", "Cleanest: " + ks[0] + " " + Math.round(100 * st[ks[0]].c / st[ks[0]].n) + "% · Weakest: " + ks[ks.length - 1] + " " + Math.round(100 * st[ks[ks.length - 1]].c / st[ks[ks.length - 1]].n) + "%"));
      ["critique", "endcall", "best", "verdict"].forEach(function(m){ var x = d[m]; if (x && x.n) sysBox.appendChild(el("div", "src", SGN[m] + ": " + x.ok + "/" + x.n + " (" + Math.round(100 * x.ok / x.n) + "%), avg " + (x.ms / x.n / 1000).toFixed(1) + "s")); });
    }
    var tsl = $("pgMe") && $("pgMe").querySelector(".tsl");
    if (tsl) { var sc = [].slice.call(tsl.children).filter(function(c){ return /^\s*This system/.test(c.textContent); })[0]; if (sc) sc.appendChild(sysBox); }
    drawSV(); setInterval(drawSV, 15000);
    // Gamebreaker timed chain: also tracked when the practice start is used (see button)
    // ---------- coach: lessons from several games, drills, runs
    function lessonBank(){
      var G = typeof GAMES !== "undefined" ? GAMES : [], rec = G.slice(0, 12).map(function(g){ return g[0] + " " + g[1] + " " + g[2] + " " + g[3] + " " + g[4] + " " + g[5] + " " + g[6].slice(0, 22) + " blunders " + g[9] + (g[10] ? " first at move " + g[10] : ""); });
      var by = {}; G.forEach(function(g){ var k = g[6].replace(/\s+\d.*$/, "").slice(0, 24), o = by[k] = by[k] || {n:0, l:0}; o.n++; if (g[3] === "L") o.l++; });
      var wo = Object.keys(by).filter(function(k){ return by[k].n >= 4; }).sort(function(a, b){ return by[b].l / by[b].n - by[a].l / by[a].n; }).slice(0, 3).map(function(k){ return k + " " + by[k].l + "L of " + by[k].n; });
      var tm = G.filter(function(g){ return g[4] === "time"; }).length, d = (SG.store && SG.store.d) || {}, dr = ["critique", "endcall", "best", "verdict", "prophy", "tempo"].filter(function(m){ return d[m] && d[m].n; }).map(function(m){ return SGN[m] + " " + Math.round(100 * d[m].ok / d[m].n) + "% in " + d[m].n + (d[m].ms ? ", " + (d[m].ms / d[m].n / 1000).toFixed(1) + "s" : ""); });
      var st = store(SS, {}), ks = Object.keys(st).filter(function(k){ return st[k].n >= 3; }).sort(function(a, b){ return st[a].c / st[a].n - st[b].c / st[b].n; }).slice(0, 2).map(function(k){ return k + " " + Math.round(100 * st[k].c / st[k].n) + "% clean"; });
      return "LESSON BANK (use it): newest 12 games as id date colour result ended clock opening blunders: " + rec.join(" | ") + ". Weakest openings: " + (wo.join("; ") || "n/a") + ". Lost on time " + tm + " of " + G.length + ". Drills: " + (dr.join("; ") || "none yet") + ". Weak puzzle themes in streak runs: " + (ks.join("; ") || "no data") + ". RULE: when he asks what to learn or review, draw lessons from at least three different games from this list (cite their ids and a move number, use get_game to verify), covering opening, middlegame and ending phases, not just the most recent game.";
    }
    var _wt = wrapTurn; wrapTurn = function(t){ var r = _wt(t), s = lessonBank(), i = r.indexOf("]\n"); return i < 0 ? r : r.slice(0, i) + " " + s + r.slice(i); };
    var chipBox = $("chips"); if (chipBox) { var cb = el("button", null, "Lessons across games"); cb.type = "button"; cb.addEventListener("click", function(){ ask("Look across my last 10 games and my in-app games. Give me the three lessons that recur, each with two game ids and a move number, one from the opening, one from the middlegame, one from the ending or the clock. Then the one drill that fits each."); }); chipBox.appendChild(cb); }
    // Train task pool: the streak run joins the Wednesday and Saturday rotation
    var tk = window.__addTask; if (tk) tk("streak", ["Streak run: 3 strikes", "time, quality, themes", function(){ setScreen("puzzles"); setTimeout(function(){ var b = $("svGo"); if (b && !SV.on) b.click(); }, 400); }], [3, 6]);
  })();

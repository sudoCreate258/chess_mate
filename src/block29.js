  // ================= v36: critique + end-call drills, chess holidays, daily task, greats, peer groups =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    // Exit used to call the bare closeSight, skipping the wrapper that restores the board and panels
    $("sgExit").addEventListener("click", function(){ closeSight(); }, true);
    // ---- two new sight modes (multiple choice on real positions)
    var sm = $("sgMode");
    [["critique", "Critique: who is better? (multiple choice)"], ["endcall", "How did it end? (win, draw, loss)"]].forEach(function(p){ var o = el("option", null, p[1]); o.value = p[0]; sm.appendChild(o); });
    SGN.critique = "Critique"; SGN.endcall = "How did it end";
    function replay(moves, cut){ var c = new Chess(); for (var i = 0; i < cut; i++) { if (!c.move(moves[i])) return null; } return c; }
    function minePool(){ var a = []; (typeof GAMES !== "undefined" ? GAMES : []).forEach(function(g){ var mv = String(g[g.length - 1]).split(" "); if (mv.length >= 26) a.push({moves:mv, col:String(g[2]).toLowerCase(), res:g[3], term:g[4], open:g[6]}); }); return a; }
    function drawPool(){ var a = [], pk = window.__scout && window.__scout.pack(); if (pk && pk.opponents) pk.opponents.forEach(function(o){ (o.draws || []).forEach(function(d){ var mv = String(d.m || "").split(" "); if (mv.length >= 30) a.push({moves:mv, col:null, res:"D", pl:d.pl, open:""}); }); }); return a; }
    function whiteEval(fen, turn){ return engineAll(fen, 2).then(function(all){ if (!all || !all.length) return null; return turn === "w" ? all[0].score : -all[0].score; }); }
    function fmtEv(ws){ return (ws >= 0 ? "+" : "") + (ws / 100).toFixed(1); }
    function pre(){ sgAns.innerHTML = ""; sgMsg.textContent = ""; sgQ.textContent = ""; SG.t0 = Date.now(); SG.q = {done:true, mine:true}; sgShow(false); }
    var _sgNew = sgNew;
    sgNew = function(){
      var m = SG.mode; if (m !== "critique" && m !== "endcall") return _sgNew();
      pre(); sgSay("Setting up a position…"); var mp = minePool(), dp = drawPool(), tries = 0;
      (function one(){
        if (tries++ > 14) { sgSay("Could not set one up (need some games first).", "bad"); sgAfter(); return; }
        var useDraw = m === "endcall" && dp.length && (!mp.length || Math.random() < .4), g = (useDraw ? dp : mp)[rnd((useDraw ? dp : mp).length)];
        if (!g) { sgSay("No games to draw from yet.", "bad"); sgAfter(); return; }
        var n = g.moves.length, cut = useDraw ? n : (m === "critique" ? 14 + rnd(Math.max(1, n - 22)) : Math.max(16, Math.min(n - 1, Math.floor(n * (.55 + .3 * Math.random())))));
        var c = replay(g.moves, cut); if (!c || c.in_check() || !c.moves().length) return one();
        var turn = c.turn(), fl = g.col === "b", t0 = Date.now();
        if (m === "endcall") {
          var win = g.res === "D" ? "d" : (g.res === "W" ? g.col : (g.col === "w" ? "b" : "w"));
          SG.q = {done:false, mine:true}; SG.t0 = t0; sgDraw({labels:sgLab.checked, chess:c, flipped:fl});
          sgQ.textContent = (turn === "w" ? "White" : "Black") + " to move, ply " + cut + ". How did this game end?" + (g.col ? " You played " + (g.col === "w" ? "White" : "Black") + "." : "");
          [["White wins", "w"], ["Draw", "d"], ["Black wins", "b"]].forEach(function(p){ sgBtn(p[0], function(){
            if (SG.q.done) return; SG.q.done = true; var ok = p[1] === win, ms = Date.now() - t0; sgRec("endcall", ok, ms);
            var what = win === "d" ? "It was drawn" + (g.pl ? " (after " + g.pl + " plies in all)" : "") : (win === "w" ? "White" : "Black") + " won" + (g.term ? " by " + g.term : "");
            sgAns.innerHTML = ""; sgSay((ok ? "Right. " : "No. ") + what + ". Checking the board…", ok ? "good" : "bad");
            whiteEval(c.fen(), turn).then(function(ws){ sgSay((ok ? "Right. " : "No. ") + what + ". A shallow engine had it at " + (ws == null ? "?" : fmtEv(ws)) + " for White. " + (win === "d" ? "Draws tend to look level, simplified or repeating." : "Look for the side with the safer king and the more active pieces."), ok ? "good" : "bad"); sgAfter(); });
          }); });
        } else {
          sgSay("Thinking about the position…");
          whiteEval(c.fen(), turn).then(function(ws){
            if (ws == null || Math.abs(ws) > 1500 || (Math.abs(ws) >= 70 && Math.abs(ws) < 120)) return one();
            var truth = ws >= 120 ? "w" : ws <= -120 ? "b" : "d"; SG.q = {done:false, mine:true}; SG.t0 = Date.now(); sgMsg.textContent = "";
            sgDraw({labels:sgLab.checked, chess:c, flipped:fl}); sgQ.textContent = (turn === "w" ? "White" : "Black") + " to move. Who stands better? Name the reason before you click.";
            [["White is better", "w"], ["About equal", "d"], ["Black is better", "b"]].forEach(function(p){ sgBtn(p[0], function(){
              if (SG.q.done) return; SG.q.done = true; var ok = p[1] === truth; sgRec("critique", ok, Date.now() - SG.t0); sgAns.innerHTML = "";
              sgSay((ok ? "Right. " : "Not quite. ") + "Shallow engine (depth 2): " + fmtEv(ws) + " for White. Check material, king safety, then piece activity, in that order.", ok ? "good" : "bad"); sgAfter();
            }); });
          });
        }
      })();
      sgStatLine();
    };
    var _sgClick = sgClick; sgClick = function(s){ if (SG.mode === "critique" || SG.mode === "endcall") return; return _sgClick(s); };

    // ---- chess holidays: dates I am confident of; each one sets the day's theme
    var HOL = {
      "1-30":["Spassky's birthday (1937)", "Universal play: spar a Spassky-style game", "great", "spassky"],
      "3-9":["Fischer's birthday (1943)", "Opening precision: walk your repertoire", "opening"],
      "3-24":["Smyslov's birthday (1921)", "Harmony and technique: critique who is better", "critique"],
      "4-13":["Kasparov's birthday (1963)", "Initiative and preparation: spar Kasparov's style", "great", "kasparov"],
      "5-11":["Deep Blue beat Kasparov (1997)", "Calculation versus the machine: puzzles under the clock", "puzzle"],
      "5-17":["Steinitz's birthday (1836)", "Accumulate small advantages: critique who is better", "critique"],
      "5-23":["Karpov's birthday (1951)", "Prophylaxis: take away what he wants", "prophy"],
      "6-17":["Petrosian's birthday (1929)", "Prophylaxis: take away what he wants", "prophy"],
      "6-22":["Morphy's birthday (1837)", "Development and open lines: spar Morphy's style", "great", "morphy"],
      "7-20":["International Chess Day", "Play: a full spar game", "spar"],
      "8-17":["Botvinnik's birthday (1911)", "One specific question, then work: spar Botvinnik's style", "great", "botvinnik"],
      "10-31":["Alekhine's birthday (1892)", "Attack with purpose: puzzles from your weak themes", "puzzle"],
      "11-9":["Tal's birthday (1936)", "Sacrifice with structure underneath: spar Tal's style", "great", "tal"],
      "11-19":["Capablanca's birthday (1888)", "Simplicity and endings: how did it end?", "endcall"],
      "11-30":["Carlsen's birthday (1990)", "Squeeze equal positions: tempo ladder", "tempo"],
      "12-11":["Anand's birthday (1969)", "Speed with accuracy: tempo ladder", "tempo"],
      "12-24":["Lasker's birthday (1868)", "Practical chances: how did it end?", "endcall"]
    };
    function holToday(){ var d = new Date(); return HOL[(d.getMonth() + 1) + "-" + d.getDate()] || null; }
    // ---- greats: books from the bundled study games, played in their style
    var GREAT = {tal:{n:"Mikhail Tal", rx:/Tal$/, style:"aggressive"}, kasparov:{n:"Garry Kasparov", rx:/Kasparov/, style:"aggressive"}, morphy:{n:"Paul Morphy", rx:/Morphy/, style:"aggressive"}, anderssen:{n:"Adolf Anderssen", rx:/Anderssen/, style:"aggressive"},
      botvinnik:{n:"Mikhail Botvinnik", rx:/Botvinnik/, style:"mirror"}, fischer:{n:"Bobby Fischer", rx:/Fischer/, style:"mirror"}, spassky:{n:"Boris Spassky", rx:/Spassky/, style:"mirror"}};
    var SCHOOLG = {attack:"tal", kasparov:"kasparov", romantic:"morphy", soviet:"botvinnik", classical:"botvinnik", fischer:"fischer", hyper:"spassky"};
    function bkeyOf(fen){ return fen.split(" ").slice(0, 3).join(" "); }
    function buildGreat(id){
      var G = GREAT[id], tab = {}, games = 0;
      (window.__study || []).forEach(function(g){
        var cols = []; if (G.rx.test(g.w || "")) cols.push("w"); if (G.rx.test(g.b || "")) cols.push("b"); if (!cols.length) return; games++;
        var toks = String(g.m || "").replace(/\d+\.(\.\.)?/g, " ").replace(/1-0|0-1|1\/2-1\/2|\*/g, " ").split(/\s+/).filter(Boolean), c = new Chess();
        for (var i = 0; i < toks.length; i++) { var col = c.turn(), key = bkeyOf(c.fen()), mv = c.move(toks[i]); if (!mv) break; if (cols.indexOf(col) > -1) { var u = mv.from + mv.to + (mv.promotion || ""), a = tab[key] = tab[key] || []; var h = null; a.forEach(function(x){ if (x[0] === u) h = x; }); if (h) h[1]++; else a.push([u, 1]); } }
      });
      return {tab:tab, games:games};
    }
    window.__SCOUT = window.__SCOUT || {};
    var gSel = $("vsLevel"), gg = el("optgroup"); gg.label = "Greats: their games, then their style";
    var order = Object.keys(GREAT), rec = SCHOOLG[typeof school === "string" ? school : "soviet"];
    order.sort(function(a, b){ return (b === rec) - (a === rec); });
    order.forEach(function(id){
      var G = GREAT[id], bk = "scout:g-" + id + ":own"; Object.defineProperty(window.__SCOUT, bk, {configurable:true, enumerable:true, get:function(){ var r = buildGreat(id); Object.defineProperty(window.__SCOUT, bk, {value:r.tab, configurable:true, enumerable:true}); return r.tab; }});
      LEVELS["g:" + id] = {depth:3, rand:25, name:G.n + " (style)", book:bk, greatStyle:G.style};
      var o = el("option", null, (id === rec ? "★ " : "") + "Plays like " + G.n + (id === rec ? " (your school)" : "")); o.value = "g:" + id; gg.appendChild(o);
    });
    gSel.appendChild(gg);
    var _sh = window.__styleHook;
    window.__styleHook = function(vs){
      var L = vs && vs.book && /^scout:g-(\w+):/.exec(vs.book), st = $("aiStyle"), prev = null;
      if (L && !vs.styled && st && st.value === "plain") { prev = st.value; st.value = GREAT[L[1]].style; }
      try { return _sh.apply(this, arguments); } finally { if (prev !== null) st.value = prev; }
    };

    // ---- spar menu regrouped: victory lap, hardest battles, grey mirror, peers (closest style first)
    var overlap = window.__peer = window.__peer || {};
    function mineAt(key){ var e = typeof MIRROR === "object" && MIRROR[key]; return e ? e.map(function(x){ return [x[0], (x[1] || 0) + (x[2] || 0)]; }) : null; }
    function sim(book){
      var num = 0, den = 0, n = 0; Object.keys(book).forEach(function(k){ var me = mineAt(k); if (!me) return; var tm = 0, tt = 0; me.forEach(function(x){ tm += x[1]; }); book[k].forEach(function(x){ tt += x[1]; }); if (!tm || !tt) return;
        var o = 0; me.forEach(function(x){ book[k].forEach(function(y){ if (x[0] === y[0]) o += Math.min(x[1] / tm, y[1] / tt); }); }); num += tm * o; den += tm; n++; });
      return n >= 3 ? {pct:Math.round(100 * num / den), n:n} : null;
    }
    var sig = "", obs = null;
    function opt(v, t){ var o = el("option", null, t); o.value = v; return o; }
    function regroup(){
      var pk = window.__scout && window.__scout.pack(); if (!pk || !pk.opponents || !pk.opponents.length) return; var ops = pk.opponents, s2 = ops.length + ":" + Object.keys(overlap).length; if (s2 === sig) return; sig = s2;
      if (obs) obs.disconnect();
      [].slice.call(gSel.querySelectorAll("optgroup.scout,optgroup.scoutg")).forEach(function(g){ g.parentNode.removeChild(g); });
      var rs = ops.map(function(o){ return o.rating || 0; }).sort(function(a, b){ return a - b; });
      function layer(r){ var k = 0; while (k < rs.length && rs[k] < r) k++; return 1 + Math.min(3, Math.floor(4 * k / Math.max(1, rs.length))); }
      function grp(label){ var g = el("optgroup", "scoutg"); g.label = label; gSel.appendChild(g); return g; }
      var idx = ops.map(function(o, i){ return i; });
      var vic = grp("Victory lap: victims of your opponents, by layer"), hard = grp("Hardest battles: those who beat your opponents"), grey = grp("Grey mirror: how drawn games level out"), peer = grp("Peers: plays like (closest to your style first)");
      idx.slice().sort(function(a, b){ return (ops[a].rating || 0) - (ops[b].rating || 0); }).forEach(function(i){ var o = ops[i]; vic.appendChild(opt("s:" + i + ":victim", "L" + layer(o.rating || 0) + " · victim of " + o.name + " (" + (o.rating || "?") + ")")); });
      idx.slice().sort(function(a, b){ return (ops[b].rating || 0) - (ops[a].rating || 0); }).forEach(function(i){ var o = ops[i]; hard.appendChild(opt("s:" + i + ":bully", "L" + layer(o.rating || 0) + " · beat " + o.name + " (" + (o.rating || "?") + ")")); });
      idx.forEach(function(i){ var o = ops[i]; if ((o.draws || []).length) grey.appendChild(opt("s:" + i + ":draw", "Draw with " + o.name + " (" + o.draws.length + " drawn game" + (o.draws.length === 1 ? "" : "s") + ")")); });
      idx.slice().sort(function(a, b){ return ((overlap[b] || {pct:-1}).pct) - ((overlap[a] || {pct:-1}).pct); }).forEach(function(i){ var o = ops[i], m = overlap[i]; peer.appendChild(opt("s:" + i + ":own", o.name + " (" + (o.rating || "?") + ")" + (m ? " · " + m.pct + "% opening overlap with you" : ""))); });
      if (obs) obs.observe(gSel, {childList:true});
    }
    // overlap is computed one opponent at a time in the background so nothing freezes
    var qi = 0;
    function step(){
      var pk = window.__scout && window.__scout.pack(); if (!pk || !pk.opponents) return setTimeout(step, 1500);
      if (qi >= pk.opponents.length) return; var i = qi++; try { var b = window.__scout.sc["scout:" + i + ":own"]; if (b) { var r = sim(b); if (r) overlap[i] = r; } } catch (e) {}
      if (qi % 6 === 0 || qi >= pk.opponents.length) regroup(); setTimeout(step, 40);
    }
    var tmr = null; obs = new MutationObserver(function(){ clearTimeout(tmr); tmr = setTimeout(function(){ qi = 0; sig = ""; regroup(); setTimeout(step, 1200); }, 700); });
    obs.observe(gSel, {childList:true});
    window.__peerSummary = function(){ var pk = window.__scout && window.__scout.pack(); if (!pk || !pk.opponents) return ""; var a = Object.keys(overlap).map(function(i){ return {n:pk.opponents[i].name, r:pk.opponents[i].rating, p:overlap[i].pct, k:overlap[i].n}; }).sort(function(x, y){ return y.p - x.p; }).slice(0, 4);
      return a.length ? "CLOSEST PEER STYLES (opening overlap with his repertoire, shared positions in brackets; openings only, not full style): " + a.map(function(x){ return x.n + " " + x.r + " " + x.p + "% (" + x.k + ")"; }).join("; ") + ". Say what a peer at this level does that he does not, rather than quoting grandmasters." : ""; };

    // ---- today's task, holiday, auto-open on Train
    var TASKS = {
      opening:["Place the pieces: opening drill", "walk your repertoire", function(){ sightGo("opening"); }],
      coord:["Name the square", "coordinates without labels", function(){ sightGo("find"); }],
      colour:["Square colour", "light or dark, fast", function(){ sightGo("colour"); }],
      critique:["Critique the position", "who is better, multiple choice", function(){ sightGo("critique"); }],
      endcall:["Spot the ending", "win, draw or loss", function(){ sightGo("endcall"); }],
      tempo:["Tempo ladder: do, re, mi", "keep up with the beat", function(){ sightGo("tempo"); }],
      prophy:["Prophylaxis", "what does he want?", function(){ sightGo("prophy"); }],
      puzzle:["Puzzles, misses first", "retry with partial credit", function(){ puzGo("misses"); }],
      spar:["Spar a peer", "closest style first", function(){ var o = gSel.querySelector("optgroup.scoutg:last-of-type option"); sparGo(o ? o.value : "5"); $("vsNew").click(); }],
      great:["Spar a great", "their moves, then their style", function(id){ sparGo("g:" + (id || rec)); $("vsNew").click(); }]
    };
    var POOL = {1:["opening", "critique", "great"], 2:["tempo", "great", "endcall"], 3:["puzzle", "coord", "critique"], 4:["prophy", "critique", "endcall"], 5:["endcall", "critique", "coord"], 6:["tempo", "spar", "endcall"], 0:["colour"]};
    function hash(s){ var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
    var TK = "twincoach-task", skip = 0;
    function lastKey(){ try { return localStorage.getItem(TK) || ""; } catch (e) { return ""; } }
    function pick(){
      var d = new Date(), hol = holToday(), key = dayKey();
      if (hol && !skip) return {id:hol[2], arg:hol[3], hol:hol};
      var pool = POOL[d.getDay()].slice(), last = lastKey().split("|")[0]; var cand = pool.filter(function(x){ return x !== last; }); if (!cand.length) cand = pool;
      return {id:cand[(hash(key) + skip) % cand.length], hol:hol};
    }
    function runTask(t){ var T = TASKS[t.id]; try { localStorage.setItem(TK, t.id + "|" + dayKey()); } catch (e) {} T[2](t.arg); }
    var _rt = renderTrain;
    renderTrain = function(){
      _rt();
      var t = pick(), T = TASKS[t.id], card = el("div", "tcard tday"); card.appendChild(el("b", null, "Today: " + (t.id === "great" ? "Spar " + GREAT[t.arg || rec].n : T[0])));
      if (t.hol) card.appendChild(el("div", "hol", t.hol[0] + ". " + t.hol[1] + "."));
      else card.appendChild(el("div", "hol", T[1]));
      var r2 = el("div", "row2"), go = el("button", "go", "Start"), nx = el("button", null, "Different task"); go.type = nx.type = "button";
      go.addEventListener("click", function(){ runTask(t); }); nx.addEventListener("click", function(){ skip++; var t2 = pick(); runTask(t2); renderTrain(); });
      r2.appendChild(go); r2.appendChild(nx); card.appendChild(r2); trainEl.insertBefore(card, trainEl.firstChild);
    };
    var auto = false;
    function autoOpen(){ if (new Date().getDay() === 0 && !holToday()) return; if (screen !== "train" || !sg.hidden || B.vs) return; runTask(pick()); }
    var _ss = setScreen;
    setScreen = function(n){ var was = screen; _ss(n); if (n === "train" && was !== "train" && auto) setTimeout(autoOpen, 80); };
    setTimeout(function(){ auto = true; renderTrain(); autoOpen(); }, 900);
    // coach knows the holiday, the task and the closest peers
    var _wt = wrapTurn; wrapTurn = function(t){ var r = _wt(t), h = holToday(), extra = (h ? "TODAY IS " + h[0].toUpperCase() + ": " + h[1] + ". " : "") + (window.__peerSummary ? window.__peerSummary() : ""); if (!extra) return r; var i = r.indexOf("]\n"); return i < 0 ? r : r.slice(0, i) + " " + extra + r.slice(i); };
  })();

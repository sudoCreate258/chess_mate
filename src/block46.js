  // ===== block46: focus games — recently uploaded games stay on top (card, coach brief, puzzles, rehab, Pip) until he says stop =====
  (function(){
    var FK = "twincoach-focus", IK = "twincoach-ingames";
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var F = lj(FK, {on:true, items:[], maxDate:"", stopped:0}); if (!F.items) F.items = [];
    function save(){ sj(FK, F); }
    function hash(s){ var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return "u" + (h >>> 0).toString(36); }
    function upRow(x){ var d = String(x.t || "").slice(0, 10).replace(/-/g, "."); return [hash(x.m), d, x.col === "b" ? "B" : "W", x.res === "W" ? "W" : x.res === "L" ? "L" : "D", x.why || "", x.tc || "", "", x.oe || 0, x.me || 0, 0, 0, 0, x.m, x.opp || "opponent"]; }
    function uploads(){ return lj(IK, []).filter(function(x){ return x && x.m && x.src === "upload"; }).map(upRow); }
    function rowFor(it){ if (it.s === "G") { return (typeof GAMES !== "undefined" ? GAMES : []).filter(function(g){ return g[0] === it.id; })[0] || null; } return uploads().filter(function(g){ return g[0] === it.id; })[0] || null; }
    // ---- which games count as new: uploads, and baked games newer than anything already seen
    function sync(){
      var added = 0, have = {}; F.items.forEach(function(i){ have[i.id] = 1; });
      uploads().forEach(function(g){ if (!have[g[0]]) { F.items.push({s:"U", id:g[0], at:Date.now()}); have[g[0]] = 1; added++; } });
      var G = (typeof GAMES !== "undefined" ? GAMES : []), newest = G.reduce(function(m, g){ return g[1] > m ? g[1] : m; }, "");
      if (newest) {
        if (!F.maxDate) { G.slice().sort(function(a, b){ return a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0; }).slice(0, 3).forEach(function(g){ if (g[12] && !have[g[0]]) { F.items.push({s:"G", id:g[0], at:Date.now()}); have[g[0]] = 1; } }); }
        else G.forEach(function(g){ if (g[1] > F.maxDate && g[12] && !have[g[0]]) { F.items.push({s:"G", id:g[0], at:Date.now()}); have[g[0]] = 1; added++; } });
        if (newest > (F.maxDate || "")) F.maxDate = newest;
      }
      F.items = F.items.filter(function(i){ return rowFor(i); }).slice(-12);
      if (added && !F.on) { F.on = true; toast("New game in: focus review is back on."); }
      if (added || !F.seen) { F.seen = 1; save(); draw(); }
    }
    function rows(){ return F.items.map(rowFor).filter(Boolean).sort(function(a, b){ return a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0; }); }
    function has(id){ return F.on && F.items.some(function(i){ return i.id === id; }); }
    function lab(g){ return g[1] + " vs " + (g[13] || (g[6] ? "the " + g[6] : "opponent")) + " (" + (g[3] === "W" ? "won" : g[3] === "L" ? "lost" : "drew") + ")"; }
    function numbered(m, cap){ var a = m.split(" "), out = []; for (var i = 0; i < a.length && i < cap; i++) out.push((i % 2 === 0 ? (i / 2 + 1) + "." : "") + a[i]); return out.join(" ") + (a.length > cap ? " … (" + a.length + " plies)" : ""); }
    function openG(g, ply){ try { window.__goPage(0); } catch (e) {} B.game = g; B.flag = -1; B.flipped = g[2] === "B"; B.marks = {}; B.arrows = []; B.caption = ""; var n = g[12].split(" ").length; try { loadGame(g, ply == null ? Math.min(n, g[10] ? (g[2] === "W" ? 2 * g[10] - 1 : 2 * g[10]) : 0) : ply); } catch (e) {} }
    function discuss(g){ try { window.__goPage(1); } catch (e) {} var q = document.getElementById("q"); if (q) { q.value = "Let's go through my " + lab(g) + " game, move by move. Start with where it turned."; q.focus(); } }
    // ---- card in the training strip
    var card = null;
    function draw(){
      if (!card) return; card.textContent = ""; var R = rows();
      card.appendChild(el("h3", null, "Focus: new games"));
      if (!R.length) { card.appendChild(el("div", "q", "Upload or paste a game and it lands here first.")); return; }
      if (!F.on) { card.appendChild(el("div", "q", "Focus review is closed. Your new games are still in Spar record and the game list.")); var rb = el("button", "rehabbtn", "Resume focus"); rb.type = "button"; rb.addEventListener("click", function(){ F.on = true; save(); draw(); }); card.appendChild(rb); return; }
      card.appendChild(el("div", "it", "These stay on top of the coach, puzzles and Pip until you close them."));
      R.slice(0, 5).forEach(function(g){ var row = el("div", "rehabrow"); row.appendChild(el("span", "it", lab(g)));
        [["Open", function(){ openG(g); }], ["Discuss", function(){ discuss(g); }], ["Spar it", function(){ var r = window.__sparFrom && window.__sparFrom(g, "end"); if (r && r.error) toast(r.error); }]].forEach(function(d){ var b = el("button", "rehabbtn", d[0]); b.type = "button"; b.addEventListener("click", d[1]); row.appendChild(b); }); card.appendChild(row); });
      var done = el("button", "rehabbtn", "Done with these games"); done.type = "button"; done.addEventListener("click", function(){ stop(); }); card.appendChild(done);
    }
    function stop(){ F.on = false; F.stopped = Date.now(); save(); draw(); try { toast("Focus review closed. Say \"review my new games\" to reopen."); } catch (e) {} }
    function mount(){ var tr = document.getElementById("train"); if (!tr) return; if (!card) { card = el("div", "tcard rehabcard focuscard"); draw(); } if (card.parentNode !== tr) tr.insertBefore(card, tr.children[1] || null); }
    var _rt = renderTrain; renderTrain = function(){ _rt.apply(this, arguments); mount(); };
    // ---- the coach brief
    var STOP = /\b(stop|done|finished|enough|no more|move on|close|drop)\b[^.?!]{0,40}\b(review(ing)?|focus(ing)?|these games|those games|the games|them)\b|\b(review|focus)\b[^.?!]{0,20}\b(is )?(done|over|finished)\b/i, RESUME = /\b(review|go over|discuss|look at)\b[^.?!]{0,25}\b(new|recent|latest|uploaded)\b[^.?!]{0,15}\bgames?\b/i;
    var _wt = wrapTurn;
    wrapTurn = function(t){
      var r = _wt(t), note = "";
      if (STOP.test(String(t || "")) && F.on) { stop(); note = "He just closed the focus review on his new games; acknowledge in one line and move on to what he asks. "; }
      else if (RESUME.test(String(t || "")) && !F.on) { F.on = true; save(); draw(); }
      if (!F.on && !note) return r;
      var R = rows(); if (!R.length && !note) return r;
      var cur = (typeof B !== "undefined" && B.game) ? B.game[0] : null, s = note;
      if (F.on && R.length) {
        s += "FOCUS GAMES (his most recently uploaded games; they are the top priority until he says otherwise, so keep returning to them, never call them finished, cite move numbers, and end by naming the next move or question to examine): ";
        s += R.slice(0, 4).map(function(g, i){ return (i + 1) + ") " + lab(g) + ", he was " + (g[2] === "W" ? "White" : "Black") + (g[4] ? ", " + String(g[4]).slice(0, 40) : "") + (cur === g[0] ? " [ON THE BOARD NOW]" : "") + ": " + numbered(g[12], i === 0 || cur === g[0] ? 100 : 60); }).join(" | ") + ". ";
      }
      var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s.trim() + r.slice(i) : r;
    };
    // ---- puzzles from the focus games come up more often
    var _pk = pickPuzzle; pickPuzzle = function(){
      var r = _pk.apply(this, arguments);
      try { if (F.on && Math.random() < .5) { var c = PUZZLES.filter(function(p){ return has(p.g) && !(P.cur && P.cur.id === p.id); }); if (c.length) return c[Math.floor(Math.random() * c.length)]; } } catch (e) {}
      return r;
    };
    // ---- Pip brings them up
    function nudge(){
      if (!F.on || document.hidden || (B.vs && !B.vs.over) || document.querySelector(".sgb-chal:not([hidden])") || (window.__busy && window.__busy())) return;
      var R = rows(); if (!R.length) return; F.n = ((F.n || 0) + 1); var g = R[F.n % Math.min(R.length, 3)]; save();
      var q = [["Still on " + lab(g) + ". Want to walk through where it turned?", "turn"], ["One more look at " + lab(g) + "? The second pass is where it sticks.", "look"]][F.n % 2];
      if (window.__avSay) { window.__pipActs = [{label:"Open it", run:function(){ openG(g); }}, {label:"Discuss", run:function(){ discuss(g); }}]; window.__avSay(q[0], 9000); try { window.__showActs && window.__showActs(window.__pipActs, 12000); } catch (e) {} }
    }
    setInterval(nudge, 240000); setTimeout(nudge, 50000);
    window.__newgames = {open:openG, brief:function(t){ return wrapTurn(t); }, on:function(){ return F.on; }, has:has, list:rows, sync:sync, stop:stop, state:function(){ return F; }};
    setTimeout(function(){ sync(); mount(); }, 700); setInterval(sync, 4000);
    var th = document.getElementById("train"); if (th) new MutationObserver(function(){ if (card && card.parentNode !== th) mount(); }).observe(th, {childList:true});
    var pb = document.querySelector(".pcoach .bd"); if (pb) new MutationObserver(function(){ pb.scrollTop = pb.scrollHeight; }).observe(pb, {childList:true});
  })();

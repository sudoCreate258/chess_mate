  // ================= v35: retry credit, usage-driven attitude, periodized cycle coach =================
  (function(){
    var $ = $id, CRED = [1, .5, .25, .1], cyc = window.__cyc;
    function dayK(d){ d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
    // ---- retries on puzzles: credit shrinks each try, a clear hint arrives after every miss
    function credit(){ return CRED[Math.min(P.miss || 0, 3)]; }
    function pctTxt(c){ return Math.round(c * 100) + "%"; }
    var chipEl = $("pzRate");
    function chip(){ if (!P.cur || !chipEl) return; chipEl.textContent = "Rated " + P.cur.rating + " · worth " + pctTxt(Math.min(credit(), P.hints ? .5 : 1)); }
    window.__credit = function(){ return Math.min(credit(), P.hints ? .5 : 1); };
    var _sp11 = startPuzzle; startPuzzle = function(p){ P.miss = 0; P.inWrong = false; _sp11(p); chip(); };
    var _ow = onWrong;
    onWrong = function(played){
      var p = P.cur; P.miss = (P.miss || 0) + 1; P.inWrong = true; try { _ow.apply(this, arguments); } finally { P.inWrong = false; }
      chip(); att.event("miss", {think:(Date.now() - (P.t0 || Date.now())) / 1000, rating:p && p.rating});
      setTimeout(function(){
        if (!p || P.cur !== p || P.solved || P.busy) return; var b = p.best, c = Math.min(credit(), P.hints ? .5 : 1);
        if (P.miss === 1) { B.marks = {}; B.marks[b.slice(0, 2)] = 1; B.sel = null; B.targets = []; toast("Hint: this piece. Next try is worth " + pctTxt(c) + "."); }
        else { B.arrows = [[b.slice(0, 2), b.slice(2, 4)]]; toast("Hint: this move. Next try is worth " + pctTxt(c) + "."); }
        renderBoard();
      }, 2900);
    };
    var _ru11 = ratingUpdate;
    ratingUpdate = function(sc){
      if (P.inWrong) return;                                   // a miss is not final any more: credit is settled when it is solved or given up
      var p = P.cur, c = sc;
      if (P.solved && sc > 0) c = Math.min(credit(), P.hints ? .5 : 1);
      var fresh = !P.rated && p; _ru11.call(this, c);
      if (fresh) { cyclog(c, p); att.event(c >= 1 ? "solve" : c > 0 ? "retrysolve" : "giveup", {}); }
    };
    // ---- study games: credit by try
    // (patched in the study block itself)
    // ---- attitude from usage data
    var att = (function(){
      var ev = [], last = 0, tone = "warm";
      function recent(ms){ var t = Date.now() - ms; return ev.filter(function(e){ return e.t > t; }); }
      function calc(){
        var h = new Date().getHours() + new Date().getMinutes() / 60, r10 = recent(10 * 60000), miss = r10.filter(function(e){ return e.k === "miss"; }).length,
            fast = r10.filter(function(e){ return e.k === "miss" && e.think < 8; }).length, st = P.store ? P.store.streak : 0, H = window.__heat && window.__heat.get();
        if (h >= 23.5 || h < 5) return "late";
        if (fast >= 2) return "stern";
        if (miss >= 3) return "encourage";
        if (st >= 5 || (H && H.trend > .04)) return "proud";
        return "warm";
      }
      var LINES = {late:"It is late. Your sleep scores best with lights out by 11. One more rep, then rest.", stern:"Two fast misses. Slow down: name the goal, then move.", encourage:"Misses are the training. Use the hint, take the partial credit, keep going.", proud:"Streak is real. The heat is climbing with it.", warm:""};
      var MOOD = {late:"neutral", stern:"wow", encourage:"happy", proud:"happy", warm:"neutral"};
      return {
        event: function(k, d){ ev.push({t:Date.now(), k:k, think:d && d.think || 99}); if (ev.length > 60) ev.shift(); tone = calc(); window.__attitude = tone;
          try { setMood(MOOD[tone], 2500); } catch (e) {} if (LINES[tone] && Date.now() - last > 60000) { last = Date.now(); setTimeout(function(){ toast(LINES[tone]); }, 1300); } },
        get: function(){ tone = calc(); return tone; }
      };
    })();
    window.__att = att;
    // ---- tone and cycle reach the coach's brief
    function toneBrief(){ var t = att.get(); return {late:"TONE: it is late, be brief and nudge toward sleep.", stern:"TONE: firm; he has been rushing and missing fast.", encourage:"TONE: warm and encouraging; he has been missing several in a row.", proud:"TONE: acknowledge the streak and growth, briefly.", warm:""}[t]; }
    function cycBrief(){ var i = cyc.info(); return "TRAINING CYCLE (periodized like muscle training): week " + (i.w + 1) + " of 6, " + i.name + ", target " + i.base + " reps on a normal day, " + i.daysLeft + " days left in this week; cycle " + (i.cycles + 1) + ". Auto-balance " + (i.auto ? "on: voice follows the phase" : "off") + "."; }
    var _wt11 = wrapTurn; wrapTurn = function(text){ var r = _wt11(text), s = (toneBrief() || "") + " " + cycBrief(), i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r; };
    // ---- cycle log: results by day, for plateau detection
    var LK = "twincoach-cyclelog";
    function lload(){ try { return JSON.parse(localStorage.getItem(LK) || "{}"); } catch (e) { return {}; } }
    function cyclog(c, p){ var L = lload(), k = dayK(), d = L[k] || [0, 0, 0]; d[0]++; d[1] += c; d[2] += p ? p.rating : 0; L[k] = d;
      Object.keys(L).sort().slice(0, -45).forEach(function(x){ delete L[x]; }); try { localStorage.setItem(LK, JSON.stringify(L)); } catch (e) {} check(); drawCycle(); }
    function span(from, to){ var L = lload(), n = 0, s = 0; for (var i = from; i < to; i++) { var d = L[dayKOf(i)]; if (d) { n += d[0]; s += d[1]; } } return {n:n, avg:n ? s / n : null}; }
    function dayKOf(back){ var d = new Date(Date.now() - back * 864e5); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
    function check(){          // autoregulation: if the last 3 days run clearly below the 7 before while load is high, deload early
      var i = cyc.info(); if (i.w < 1 || i.w > 4) return; var a = span(0, 3), b = span(3, 10);
      if (a.n >= 8 && b.n >= 12 && a.avg < b.avg - .15) { cyc.deloadNow("Performance dropped " + Math.round(100 * (b.avg - a.avg)) + " points over 3 days: deload early."); toast("Plateau or overload: deload week starts now."); balance(true); drawCycle(); }
    }
    function status(){
      var a = span(0, 7), b = span(7, 14), i = cyc.info();
      if (a.n < 6) return "Not enough puzzles this week to judge progress (" + a.n + " logged).";
      var t = b.n >= 6 ? (a.avg > b.avg + .05 ? "progressing: credit up " + Math.round(100 * (a.avg - b.avg)) + " points on last week" : a.avg < b.avg - .05 ? "slipping: credit down " + Math.round(100 * (b.avg - a.avg)) + " points" : "holding steady vs last week") : "first full week logged";
      return "Last 7 days: " + a.n + " puzzles, average credit " + Math.round(100 * a.avg) + "% · " + t + ".";
    }
    // ---- self-balancing voice: Twin, Coach and Shadow follow the phase
    function balance(announce){
      var i = cyc.info(); if (!i.auto) return; var want = i.mode;
      try { if (typeof setMode === "function" && mode !== want) { setMode(want); if (announce) toast("Coach voice: " + want + " (" + i.short.toLowerCase() + " phase)"); } } catch (e) {}
    }
    document.querySelectorAll(".modes button").forEach(function(b){ b.addEventListener("click", function(){ if (cyc.cur().auto && b.dataset.mode !== cyc.info().mode) { cyc.cur().auto = false; cyc.save(); toast("Auto-balance off: you picked the voice"); drawCycle(); } }); });
    // ---- Me page card
    var tsl = $("pgMe") && $("pgMe").querySelector(".tsl"), card = null;
    function drawCycle(){
      if (!card) return; var i = cyc.info(), w = cyc.weeks(), reps = (window.__reps.load()[dayK()] || 0), box = card.querySelector(".cybox"); box.textContent = "";
      box.appendChild(ce("div", "rwl", "Week " + (i.w + 1) + " of 6 · " + i.name));
      var bars = ce("div", "cybars"); w.forEach(function(x, k){ var b = ce("i"); b.style.height = (14 + x.n * 5) + "px"; if (x.now) b.className = "now"; b.title = x.name + " · " + x.n + " reps"; bars.appendChild(b); }); box.appendChild(bars);
      box.appendChild(ce("div", "", "Today: " + reps + " of " + cyc.daily() + " reps · " + i.daysLeft + " days left this week" + (i.cycles ? " · cycle " + (i.cycles + 1) : "")));
      box.appendChild(ce("p", "src", status() + (cyc.cur().note ? " " + cyc.cur().note : "")));
      box.appendChild(ce("p", "src", {Accumulate:"Volume climbs each week from a low start; puzzles aim a little above you. Misses early on are normal.", Overreach:"One hard week near your limit: harder puzzles, the Shadow voice names the gaps. Deload follows.", Deload:"Low volume, easier puzzles, the Twin voice reviews the data. Adaptation happens here."}[i.short] + " Volume steps and heat shifts are my defaults, borrowed from strength-training periodization; they are not validated for chess."));
      var row = ce("div", "cyrow"), lab = ce("label"), cb = ce("input"); cb.type = "checkbox"; cb.checked = !!i.auto; cb.addEventListener("change", function(){ cyc.cur().auto = cb.checked; cyc.save(); balance(true); drawCycle(); });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(" Auto-balance voice and load")); row.appendChild(lab);
      var d = ce("button", "", "Deload now"); d.type = "button"; d.addEventListener("click", function(){ cyc.deloadNow("Deload started by you."); balance(true); drawCycle(); toast("Deload week started"); }); row.appendChild(d);
      var r = ce("button", "", "Restart cycle"); r.type = "button"; r.addEventListener("click", function(){ cyc.restart(); balance(true); drawCycle(); toast("New cycle, week 1"); }); row.appendChild(r);
      box.appendChild(row);
    }
    if (tsl) {
      card = ce("div", "ts"); var sp = ce("div", "sp"); sp.appendChild(ce("h3", "", "Training cycle")); sp.appendChild(ce("div", "cybox")); card.appendChild(sp);
      var kids = [].slice.call(tsl.children); tsl.insertBefore(card, kids[2] || null);
      var old = $("pgMe").querySelector(".mgroups"), g = ce("div", "mgroups"), n = tsl.children.length;
      [["You", 0], ["School", 1], ["Cycle", 2], ["Rewards", 3], ["Level", 4], ["Themes", 6], ["Games", 7], ["Time", n - 2]].forEach(function(d){ var b = ce("button", "", d[0]); b.type = "button"; b.addEventListener("click", function(){ var t = tsl.children[Math.min(d[1], tsl.children.length - 1)]; if (t) tsl.scrollTo({top:t.offsetTop - tsl.offsetTop, behavior:"smooth"}); }); g.appendChild(b); });
      if (old) old.parentNode.replaceChild(g, old);
      var want = [0, 1, 2, 3, 4, 6, 7, n - 2];
      tsl.addEventListener("scroll", function(){ var y = tsl.scrollTop + tsl.offsetTop + 8, k = 0, ts = [].slice.call(tsl.children); want.forEach(function(wi, j){ if (ts[wi] && ts[wi].offsetTop <= y) k = j; }); [].slice.call(g.children).forEach(function(b, j){ b.setAttribute("aria-current", j === k ? "true" : "false"); }); });
      g.firstChild.setAttribute("aria-current", "true");
    }
    drawCycle(); balance(true); setInterval(drawCycle, 20000);
    // ---- Gamebreaker: clean solves fill a meter; when full, a timed chain of puzzles with double XP, each solve buys time
    var GK = "twincoach-gb", GB = {fill:0, on:false, end:0, n:0, cap:0};
    try { GB.fill = Math.min(1, +(localStorage.getItem(GK) || 0)) || 0; } catch (e) {}
    var pzhead = document.querySelector("#pz .pzhead"), gbw = ce("div", "gbm");
    gbw.innerHTML = '<div class="gbbar"><i id="gbFill"></i></div><span class="gblb" id="gbLb">Gamebreaker</span><button type="button" id="gbGo" hidden>Go!</button>';
    pzhead.parentNode.insertBefore(gbw, ($("pz").querySelector(".spec") || pzhead).nextSibling);
    function gbSave(){ try { localStorage.setItem(GK, String(GB.fill)); } catch (e) {} }
    function gbPaint(){
      var f = $("gbFill"), lb = $("gbLb"), go = $("gbGo"); if (!f) return; f.style.width = Math.round(100 * (GB.on ? Math.max(0, (GB.end - Date.now()) / (GB.cap || 90000)) : GB.fill)) + "%";
      gbw.className = "gbm" + (GB.on ? " on" : GB.fill >= 1 ? " ready" : "");
      lb.textContent = GB.on ? "GAMEBREAKER " + Math.max(0, Math.ceil((GB.end - Date.now()) / 1000)) + "s · " + GB.n + " solved" : GB.fill >= 1 ? "Gamebreaker ready" : "Gamebreaker " + Math.round(GB.fill * 100) + "%";
      go.hidden = GB.on || GB.fill < 1;
    }
    function gbStart(){
      if (GB.on || GB.fill < 1) return; GB.on = true; GB.n = 0; GB.cap = 90000; GB.end = Date.now() + GB.cap; GB.fill = 1;
      try { fxSet("hot", .9, 95000); setMood("hot", 4000); } catch (e) {} toast("GAMEBREAKER! 90 seconds. Each solve adds time, each miss costs 5s. Double XP.");
      P.filter = "mix"; if (!P.cur || P.solved) startPuzzle(pickPuzzle()); gbPaint();
    }
    function gbEnd(){
      if (!GB.on) return; GB.on = false; var n = GB.n, bonus = 5 * n; GB.fill = 0; gbSave();
      if (n) { try { award(bonus, "Gamebreaker finish"); } catch (e) {} } try { fxSet("hot", 0, 100); setMood(n >= 5 ? "happy" : "neutral", 3000); if (n >= 5) confetti && confetti(); } catch (e) {}
      toast("Gamebreaker over: " + n + " solved" + (n ? ", +" + bonus + " XP bonus" : "") + "."); att.event(n >= 3 ? "solve" : "miss", {think:99}); gbPaint();
    }
    $("gbGo").addEventListener("click", gbStart);
    setInterval(function(){ if (GB.on && Date.now() >= GB.end) gbEnd(); gbPaint(); }, 250);
    // meter feeds
    var _ru12 = ratingUpdate;
    ratingUpdate = function(sc){
      var fresh = !P.rated && P.cur && !P.inWrong, solved = P.solved, c = sc; _ru12.apply(this, arguments);
      if (!fresh || P.inWrong) return; var cc = (solved && sc > 0) ? Math.min(credit(), P.hints ? .5 : 1) : sc;
      if (GB.on) {
        if (cc > 0) { GB.n++; GB.end = Math.min(GB.end + 8000, Date.now() + 120000); GB.cap = Math.max(GB.cap, GB.end - Date.now()); try { award(Math.max(2, Math.round(10 * cc)), "Gamebreaker double"); } catch (e) {}
          setTimeout(function(){ if (GB.on) startPuzzle(pickPuzzle()); }, 600); }
        else setTimeout(function(){ if (GB.on) startPuzzle(pickPuzzle()); }, 900);
      } else if (cc > 0) { GB.fill = Math.min(1, GB.fill + (cc >= 1 ? .34 : cc >= .5 ? .15 : .06)); gbSave(); if (GB.fill >= 1) toast("Gamebreaker ready!"); }
      gbPaint();
    };
    var _ow2 = onWrong; onWrong = function(){
      var first = P.miss === 0 || P.miss == null; _ow2.apply(this, arguments);
      if (GB.on) { GB.end -= 5000; if (P.miss >= 2) setTimeout(function(){ if (GB.on && P.cur && !P.solved) { try { pzShow.click(); } catch (e) {} } }, 700); }
      else if (first || P.miss === 1) { GB.fill = Math.max(0, GB.fill - .2); gbSave(); }
      gbPaint();
    };
    gbPaint();
    window.__cycleUI = {draw:drawCycle, balance:balance};
  })();

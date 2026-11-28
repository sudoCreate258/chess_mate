  // ===== block43: goals with baseline expectations, time spent, and milestones =====
  (function(){
    var TK = "twincoach-time", GK = "twincoach-goals";
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var T = lj(TK, {start:0, days:{}}), G = lj(GK, {base:{}, hit:{}});
    var GOALS = [
      {k:"blind", name:"Blindfold board", base:15, ms:[{t:"min", v:30, l:"Half an hour under the blindfold"}, {t:"ok", v:25, l:"25 correct blind answers"}, {t:"min", v:120, l:"Two hours blind"}, {t:"acc", v:70, n:40, l:"70% blind accuracy over 40+ answers"}, {t:"min", v:300, l:"Five hours blind"}]},
      {k:"sight", name:"Board vision drills", base:20, ms:[{t:"min", v:60, l:"One hour of vision drills"}, {t:"ok", v:100, l:"100 correct drill answers"}, {t:"min", v:240, l:"Four hours of vision drills"}]},
      {k:"puzzles", name:"Puzzles", base:30, ms:[{t:"min", v:120, l:"Two hours of puzzles"}, {t:"min", v:360, l:"Six hours of puzzles"}, {t:"min", v:900, l:"Fifteen hours of puzzles"}]},
      {k:"spar", name:"Spar games", base:45, ms:[{t:"games", v:10, l:"10 finished spar games"}, {t:"games", v:25, l:"25 finished spar games"}, {t:"games", v:50, l:"50 finished spar games"}]},
      {k:"rehab", name:"Blunder rehab", base:15, ms:[{t:"clear", v:5, l:"5 blunder positions cleared"}, {t:"clear", v:15, l:"15 positions cleared"}, {t:"clear", v:30, l:"30 positions cleared"}, {t:"clear", v:51, l:"Every blunder position cleared"}]},
      {k:"coach", name:"Coach and review", base:20, ms:[{t:"min", v:60, l:"One hour of coached review"}, {t:"min", v:180, l:"Three hours of coached review"}]}
    ];
    function dk(d){ d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
    // ---- tracking: seconds only while the page is visible and you have touched it in the last 45 s
    var lastIn = Date.now(); ["pointerdown", "keydown", "touchstart"].forEach(function(e){ document.addEventListener(e, function(){ lastIn = Date.now(); }, true); });
    function activity(){
      try {
        if (!sg.hidden && SG.mode) return (SG.mode === "blindreplay" || SG.mode === "blindplay") ? "blind" : "sight";
        if (P.cur && !P.solved && !pzEl.hidden) return P.cur.theme === "your-blunder" ? "rehab" : "puzzles";
        if (B.vs && !B.vs.over) return B.vs.__rehab ? "rehab" : "spar";
        if (window.__onCoachPage && window.__onCoachPage()) return "coach";
      } catch (e) {}
      return null;
    }
    setInterval(function(){
      if (document.hidden || Date.now() - lastIn > 45000) return; var a = activity(); if (!a) return;
      if (!T.start) T.start = Date.now(); var d = dk(), day = T.days[d] || (T.days[d] = {}); day[a] = (day[a] || 0) + 5; sj(TK, T);
    }, 5000);
    // ---- numbers
    function monday(d){ d = new Date(d || Date.now()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }
    function secIn(k, from, to){ var s = 0; Object.keys(T.days).forEach(function(d){ var t = new Date(d + "T12:00:00"); if (t >= from && t < to && T.days[d][k]) s += T.days[d][k]; }); return s; }
    function weekMin(k, back){ var m = monday(); m.setDate(m.getDate() - 7 * (back || 0)); var e = new Date(m); e.setDate(e.getDate() + 7); return secIn(k, m, e) / 60; }
    function totalMin(k){ var s = 0; Object.keys(T.days).forEach(function(d){ s += T.days[d][k] || 0; }); return s / 60; }
    function baseOf(g){ return G.base[g.k] != null ? G.base[g.k] : g.base; }
    function val(g, m){
      if (m.t === "min") return totalMin(g.k);
      var d = SG.store && SG.store.d || {}, modes = g.k === "blind" ? ["blindreplay", "blindplay"] : ["colour", "find", "yesno", "tempo", "route", "prophy", "opening"], n = 0, ok = 0;
      modes.forEach(function(x){ if (d[x]) { n += d[x].n; ok += d[x].ok; } });
      if (m.t === "ok") return ok; if (m.t === "acc") return n >= m.n ? Math.round(100 * ok / n) : 0;
      if (m.t === "games") return lj("twincoach-spars", []).filter(function(x){ return x.res; }).length;
      if (m.t === "clear") { try { var R = window.__rehab.state(), c = 0; Object.keys(R.pos).forEach(function(i){ if (R.pos[i].lvl >= 3) c++; }); return c; } catch (e) { return 0; } }
      return 0;
    }
    function rate(g){ // minutes per week, from the days actually tracked
      if (!T.start) return 0; var days = Math.max(7, (Date.now() - T.start) / 86400000); return totalMin(g.k) / (days / 7);
    }
    function status(g){
      var b = baseOf(g), w = weekMin(g.k), dayIx = ((new Date().getDay() + 6) % 7) + 1, expect = b * dayIx / 7;
      return {w:w, b:b, expect:expect, pace:w >= expect * .85 ? (w >= b ? "done for the week" : "on pace") : "behind"};
    }
    function nextMs(g){ for (var i = 0; i < g.ms.length; i++) { var m = g.ms[i]; if (!G.hit[g.k] || G.hit[g.k].indexOf(i) < 0) return {i:i, m:m, v:val(g, m)}; } return null; }
    function eta(g, n){
      if (!n || n.m.t !== "min") return ""; var left = n.m.v - n.v, r = rate(g); if (left <= 0) return ""; if (r < 1) return " No pace yet."; var wk = left / r, d = new Date(Date.now() + wk * 7 * 86400000);
      return " At your " + Math.round(r) + " min a week: about " + d.toLocaleDateString(undefined, {month:"short", day:"numeric"}) + ".";
    }
    // ---- milestones reached
    function check(){
      GOALS.forEach(function(g){
        g.ms.forEach(function(m, i){
          var h = G.hit[g.k] || (G.hit[g.k] = []); if (h.indexOf(i) > -1) return; var v = val(g, m);
          if (v >= m.v && (m.t !== "acc" || v > 0)) { h.push(i); sj(GK, G);
            try { toast("Milestone: " + m.l); confetti(); award(30, "milestone: " + m.l, false); add("coach", "Milestone reached: " + m.l + ". " + (nextMs(g) ? "Next: " + nextMs(g).m.l + "." : "That was the last one on this ladder.")); } catch (e) {} draw(); }
        });
      });
    }
    setInterval(check, 20000); setTimeout(check, 4000);
    // ---- the card
    var card = null;
    function draw(){
      if (!card) return; card.textContent = ""; card.appendChild(el("span", "tag", "Goals and milestones"));
      card.appendChild(el("div", "scl", "Baseline = minutes a week you expect of yourself. Time counts only while you are using the page."));
      GOALS.forEach(function(g){
        var s = status(g), n = nextMs(g), row = el("div", "gorow");
        var top = el("div", "gotop"); top.appendChild(el("b", null, g.name)); top.appendChild(el("span", "gost " + (s.pace === "behind" ? "bad" : "ok"), s.pace)); row.appendChild(top);
        var bar = el("div", "gobar"), fill = el("i"); fill.style.width = Math.min(100, Math.round(100 * s.w / Math.max(1, s.b))) + "%"; var mk = el("u"); mk.style.left = Math.min(100, Math.round(100 * s.expect / Math.max(1, s.b))) + "%"; bar.appendChild(fill); bar.appendChild(mk); row.appendChild(bar);
        row.appendChild(el("div", "gotx", Math.round(s.w) + " of " + s.b + " min this week" + (rate(g) >= 1 ? " · " + Math.round(rate(g)) + " min a week so far" : "")));
        if (n) { var mv = n.m.t === "acc" ? n.v + "% now" : Math.round(n.v) + " of " + n.m.v; row.appendChild(el("div", "gotx", "Next: " + n.m.l + " (" + mv + ")." + eta(g, n))); } else row.appendChild(el("div", "gotx", "Ladder complete."));
        var ctl = el("div", "scr"), mi = el("button", "scb", "-5"), pl = el("button", "scb", "+5"); mi.type = pl.type = "button";
        mi.addEventListener("click", function(){ G.base[g.k] = Math.max(5, baseOf(g) - 5); sj(GK, G); draw(); }); pl.addEventListener("click", function(){ G.base[g.k] = baseOf(g) + 5; sj(GK, G); draw(); });
        ctl.appendChild(el("span", "gotx", "Baseline")); ctl.appendChild(mi); ctl.appendChild(pl);
        var prior = [1, 2, 3, 4].map(function(b){ return weekMin(g.k, b); }).filter(function(x){ return x > 0; });
        if (prior.length >= 2) { var med = Math.round(prior.slice().sort(function(a, b){ return a - b; })[Math.floor(prior.length / 2)] / 5) * 5; if (med >= 5 && med !== baseOf(g)) { var um = el("button", "scb", "Use my usual: " + med); um.type = "button"; um.addEventListener("click", function(){ G.base[g.k] = med; sj(GK, G); draw(); }); ctl.appendChild(um); } }
        row.appendChild(ctl); card.appendChild(row);
      });
    }
    function mount(){
      var th = document.getElementById("thread"); if (!th) return; if (!card) card = el("div", "msg coach stylecard gocard");
      if (card.parentNode !== th) { var pc = th.querySelector(".ptcard"), sc = th.querySelector(".stylecard:not(.ptcard):not(.gocard)"), ref = pc || sc; th.insertBefore(card, ref ? ref.nextSibling : (th.children[1] || null)); draw(); }
      if (!document.getElementById("goChip")) { var bs = document.getElementById("ptChip") || document.getElementById("scChip"); if (bs) { var c = bs.cloneNode(false); c.id = "goChip"; c.textContent = "Goals"; c.addEventListener("click", function(ev){ ev.stopImmediatePropagation(); ev.preventDefault(); mount(); draw(); card.scrollIntoView({behavior:"smooth", inline:"center", block:"nearest"}); }, true); bs.parentNode.appendChild(c); } }
    }
    var th = document.getElementById("thread"); if (th) new MutationObserver(function(){ if (card && card.parentNode !== th) mount(); }).observe(th, {childList:true});
    setTimeout(mount, 900); setTimeout(mount, 2500); setInterval(function(){ if (card && card.offsetParent) draw(); }, 15000);
    window.__goals = {time:function(){ return T; }, status:function(k){ return status(GOALS.filter(function(g){ return g.k === k; })[0]); }, activity:activity, check:check, state:function(){ return G; }, totalMin:totalMin};
  })();

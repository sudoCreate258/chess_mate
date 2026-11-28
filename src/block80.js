  // ================= v106: Today targets from the 90-day stats baseline, on the Train screen; clock tripwire in Spar =================
  (function(){
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var BASE = {asof:"2026-11-25", window:"Aug 27 to Nov 25", rapid:208, high:258, games:"94 (48-46)",
      cats:{openings:300, tactics:244, strategy:247, endgames:172},
      note:"Chess.com Advanced Stats screenshots plus his games archive (15+10 only: 4-11 as Black when the opponent's queen is out by move 3; 2-11 in games of 40+ moves; 1-6 once his clock fell below 60s)."};
    sj("twincoach-baseline", BASE);
    PERSONA += "\n\nVERIFIED WEAK SPOTS (his Chess.com stats, 90 days to Nov 25; use them when he asks what to work on, never recite them unprompted): (1) as Black he is 4-11 when the opponent's queen is out by move 3, so the habit to build is to list the queen's checks and captures before each move; (2) active-piece accuracy 28.5% vs peers 30.2% and falling, the worst-piece rule is slipping between moves 8 and 15; (3) endgames are his lowest category (172), 0% saved from worse positions, 2-11 in games over 40 moves; (4) after 60 seconds on the clock he is 1-6. His overall accuracy is above peers, so losses come from a few collapse moves, not general play.";
    var A = ["Opponent's queen out early? List its checks and captures before each move", "as Black you are 4-11 here"],
        B = ["One-line plan before move 13", "your costliest clock moves sit near move 13"],
        C = ["Under 60 seconds: safe moves only, no new ideas", "1-6 once the clock fell below a minute"],
        D = ["Worst piece, moves 8 to 15: improve it before any attack", "active-piece accuracy 28.5%, peers 30.2%"],
        E = ["Hold a worse endgame", "0% saved from worse positions"];
    function auditAsk(){ ask("Take my last game. For each of my moves from 8 to 15, name my worst piece and say whether the move improved it. One move per message, wait for me. TL;DR first."); }
    var T = {
      1:[[D[0], D[1], auditAsk], [E[0], E[1], function(){ ask("Pick an endgame from my games where I was worse and walk me through the defence move by move, one question each."); }]],
      2:[[A[0], A[1], function(){ sightGo("queenscan"); }], [B[0], B[1], null], [C[0], C[1], null]],
      3:[["Say the opponent's checks and captures before each puzzle move", "the scan that prevents one-move collapses", function(){ puzGo("your-blunder"); }], ["Mates, then hanging pieces", "short and forcing", function(){ puzGo("mate"); }]],
      4:[[E[0], E[1], function(){ ask("Pick an endgame from my games where I was worse and walk me through the defence move by move, one question each."); }], [D[0], D[1], auditAsk]],
      5:[["Annotate a loss: mark where I missed the opponent's queen or a check", "4-11 as Black vs early queens", function(){ ask("Pick my most recent loss as Black. Mark each move where the opponent had a check or capture I did not list. One moment per message, wait for me."); }], [D[0], D[1], auditAsk]],
      6:[[A[0], A[1], function(){ sightGo("queenscan"); }], [B[0], B[1], null], [C[0], C[1], null]]
    };
    function dk(){ var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
    var _rt = renderTrain;
    renderTrain = function(){
      _rt.apply(this, arguments);
      try {
        var el = document.getElementById("train"), day = new Date().getDay(), items = T[day]; if (!el || !items) return;
        var key = "twincoach-tgt-" + dk(), done = lj(key, []);
        var card = document.createElement("div"); card.className = "tcard tbase"; var h = document.createElement("h3"); h.textContent = "Targets from your stats"; card.appendChild(h);
        items.forEach(function(it, i){
          var row = document.createElement("div"); row.className = "it" + (done.indexOf(i) > -1 ? " done" : "");
          var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = done.indexOf(i) > -1; cb.setAttribute("aria-label", "Done: " + it[0]);
          cb.addEventListener("change", function(){ var a = lj(key, []), k = a.indexOf(i); if (cb.checked && k < 0) { a.push(i); try { award(10, "stats target done"); } catch (e) {} } if (!cb.checked && k > -1) a.splice(k, 1); sj(key, a); row.className = "it" + (cb.checked ? " done" : ""); });
          var t = document.createElement("div"); t.className = "t"; t.textContent = it[0]; var sm = document.createElement("small"); sm.textContent = it[1]; t.appendChild(sm);
          row.appendChild(cb); row.appendChild(t);
          if (it[2]) { var go = document.createElement("button"); go.type = "button"; go.textContent = "Start"; go.addEventListener("click", it[2]); row.appendChild(go); }
          card.appendChild(row);
        });
        var dt = document.createElement("details"); dt.className = "tbdet"; var sm2 = document.createElement("summary"); sm2.textContent = "Baseline, " + BASE.asof; dt.appendChild(sm2);
        var p = document.createElement("div"); p.className = "q"; p.textContent = "Rapid " + BASE.rapid + " (window high " + BASE.high + "), " + BASE.games + " games. Openings " + BASE.cats.openings + ", tactics " + BASE.cats.tactics + ", strategy " + BASE.cats.strategy + ", endgames " + BASE.cats.endgames + ". " + BASE.note + " Small samples; treat as directions to test."; dt.appendChild(p); card.appendChild(dt);
        el.insertBefore(card, el.children[1] || null);
      } catch (e) {}
    };
    try { if (screen === "train") renderTrain(); } catch (e) {}
    // clock tripwire: once per spar game when your clock first falls under 60 seconds
    var fired = false;
    setInterval(function(){
      try {
        if (!B.vs || !CK.on) { fired = false; return; }
        var ms = CK[B.vs.user]; if (ms > 90000) fired = false;
        if (!fired && ms > 0 && ms < 60000) { fired = true; toast("Under 60 seconds: safe moves only."); try { snd.tickLate(); } catch (e) {} }
      } catch (e) {}
    }, 1000);
    window.__baseline = BASE; window.__tgt = {T:T, dk:dk};
  })();

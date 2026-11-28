
  // ================= v75: training curriculum options, one swipe card each, in the Coach thread =================
  (function(){
    var $ = $id, th = $("thread"); if (!th) return;
    function toPlay(){ try { window.__goPage(0); } catch (e) {} }
    function twin(){ toPlay(); sparGo("mirror"); try { $("mScale").value = "2"; $("mScale").dispatchEvent(new Event("input")); } catch (e) {} $("vsNew").click(); }
    var OPT = [
      {id:"rehab", t:"Blunder rehab", tag:"Repair", why:"Positions from your own lost games, held until you pass them. Targeted debugging, not reflexive engine use.", run:function(){ var p = window.__rehab && window.__rehab.today(); if (p) window.__rehab.find(p); else toPlay(); }, days:[1, 3]},
      {id:"spar", t:"Spar a peer", tag:"Cardio", why:"A rapid game against your closest style. Name the goal before every move; no attack until the worst piece is improved.", run:function(){ toPlay(); var o = document.querySelector("#vsLevel optgroup.scoutg:last-of-type option"); sparGo(o ? o.value : "5"); $("vsNew").click(); }, days:[2, 6]},
      {id:"twin", t:"Spar your Twin at its best", tag:"Cardio", why:"The mirror opponent at full strength: your own habits, played back properly.", run:twin, days:[2, 6]},
      {id:"puzzle", t:"Puzzles, misses first", tag:"Strength", why:"Retry what you missed with partial credit. Keep this near 30% of the week; games carry the rest.", run:function(){ toPlay(); puzGo("misses"); }, days:[3]},
      {id:"critique", t:"Critique the position", tag:"Stretch", why:"Who is better and why. This is the middlegame planning gap, trained directly.", run:function(){ toPlay(); sightGo("critique"); }, days:[4, 1]},
      {id:"prophy", t:"Prophylaxis", tag:"Stretch", why:"What does he want? The Soviet habit: respond to positions, not threats.", run:function(){ toPlay(); sightGo("prophy"); }, days:[4]},
      {id:"endcall", t:"Spot the ending", tag:"Stretch", why:"Win, draw or loss from the position. It builds the evaluation sense that stops early attacks.", run:function(){ toPlay(); sightGo("endcall"); }, days:[4, 5]},
      {id:"opening", t:"Opening drill: the Italian", tag:"Stretch", why:"Walk your repertoire until the first ten moves cost nothing, then the pace clock stops mattering.", run:function(){ toPlay(); sightGo("opening"); }, days:[1]},
      {id:"tempo", t:"Tempo ladder", tag:"Cardio", why:"Keep up with the beat. Trains faster, calmer move selection.", run:function(){ toPlay(); sightGo("tempo"); }, days:[]},
      {id:"coord", t:"Name the square", tag:"Warm-up", why:"Coordinates without labels: the base layer for blindfold and replay work.", run:function(){ toPlay(); sightGo("find"); }, days:[]},
      {id:"review", t:"Review a recent game", tag:"Recovery", why:"Annotate where you attacked too early and which piece was worst. Friday's job.", run:function(){ toPlay(); try { var L = window.__newgames.list(); if (L && L[0]) window.__newgames.open(L[0][0]); } catch (e) {} }, days:[5]}
    ];
    var DAYN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var cards = [];
    function build(){
      cards.forEach(function(c){ if (c.parentNode) c.remove(); }); cards = [];
      var d = new Date().getDay(), list = OPT.slice().sort(function(a, b){ return (b.days.indexOf(d) > -1 ? 1 : 0) - (a.days.indexOf(d) > -1 ? 1 : 0); });
      var cyc = ""; try { var c = window.__cyc && window.__cyc.info(); if (c) cyc = "Week " + (c.w + 1) + " of 6, " + String(c.short || "").toLowerCase() + " phase"; } catch (e) {}
      list.forEach(function(o, i){
        var el = document.createElement("div"); el.className = "msg coach curopt"; el.dataset.greet = "1";
        var top = document.createElement("div"); top.className = "cutop"; top.textContent = (i === 0 ? "Curriculum · swipe for more · " : "Curriculum · ") + (cyc || DAYN[d]); el.appendChild(top);
        var h = document.createElement("div"); h.className = "cuh"; h.textContent = o.t; el.appendChild(h);
        var tg = document.createElement("div"); tg.className = "cutag"; tg.textContent = o.tag + (o.days.indexOf(d) > -1 ? " · fits " + DAYN[d] : ""); el.appendChild(tg);
        var w = document.createElement("div"); w.className = "cuw"; w.textContent = o.why; el.appendChild(w);
        var b = document.createElement("button"); b.type = "button"; b.className = "go cugo"; b.textContent = "Start"; b.addEventListener("click", function(){ try { o.run(); } catch (e) { toast("Could not start that one."); } }); el.appendChild(b);
        cards.push(el);
      });
    }
    function mount(){
      var anchor = th.querySelector(".kincard") || th.children[2] || null;
      if (!cards.length) build();
      var ok = cards.every(function(c){ return c.parentNode === th; }); if (ok) return;
      cards.forEach(function(c){ th.insertBefore(c, anchor); });
    }
    mount(); setInterval(function(){ var day = new Date().getDay(); if (build.day !== day) { build.day = day; build(); mount(); } }, 60000); build.day = new Date().getDay();
    new MutationObserver(function(){ mount(); }).observe(th, {childList:true});
    window.__curriculum = {options:OPT, rebuild:function(){ build(); mount(); }};
  })();

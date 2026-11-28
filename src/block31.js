  // ================= v38: avatar companions (advice on tap, roaming, fans that watch the game) =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var FK = "twincoach-fans", bar = document.querySelector(".sgb"), main = bar && bar.querySelector(".sgb-av"); if (!main) return;
    function mode(){ try { return localStorage.getItem(FK) || "crowd"; } catch (e) { return "crowd"; } }
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function rnd(n){ return Math.floor(Math.random() * n); }
    function pickOf(a){ return a[rnd(a.length)]; }
    // ---- cast: the avatar (advice), a loyal friend, and a two-face fan
    var cast = [{id:"me", el:main, name:"Avatar", x:6, next:0, hold:0}];
    function friend(id, name, hue){ var s = el("span", "sgb-av friend"); s.style.setProperty("--hue", hue + "deg"); s.hidden = true; var svg = main.querySelector("svg"); if (svg) s.appendChild(svg.cloneNode(true)); bar.appendChild(s); var c = {id:id, el:s, name:name, x:Math.random() * 200, next:0, hold:0}; cast.push(c); return c; }
    var loyal = friend("loyal", "Pip", 150), face = friend("face", "Janus", 290);
    cast.forEach(function(c){ var b = el("span", "fb"); b.setAttribute("role", "status"); c.bub = b; c.el.appendChild(b); c.el.setAttribute("tabindex", "0"); c.el.setAttribute("role", "button"); c.el.setAttribute("aria-label", c.id === "me" ? "Avatar: tap for advice" : c.name + ": tap to chat"); });
    function say(c, text, ms){
      if (!c || mode() === "off" || (c !== cast[0] && mode() !== "crowd")) return; var b = c.bub; b.textContent = text; b.classList.add("on"); c.hold = Date.now() + (ms || 3200);
      var W = window.innerWidth, r = c.el.getBoundingClientRect(), w = b.offsetWidth, left = Math.max(4, Math.min(W - 4 - w, r.left + r.width / 2 - w / 2)); b.style.left = (left - r.left) + "px";
      clearTimeout(c.t); c.t = setTimeout(function(){ b.classList.remove("on"); }, ms || 3200);
    }
    // ---- wandering along the bottom bar, never over the game
    function place(c, x){ var W = window.innerWidth; c.x = x; c.el.style.left = x + "px"; c.el.classList.toggle("R", x > W / 2); c.el.classList.add("walk"); setTimeout(function(){ c.el.classList.remove("walk"); }, 700); }
    function roam(){
      var m = mode(), W = window.innerWidth, now = Date.now(), crowd = m === "crowd" && gameOn();
      cast.forEach(function(c, i){
        if (c !== cast[0]) c.el.hidden = !crowd; if (m === "off") { c.el.style.left = ""; c.el.classList.remove("live"); return; } c.el.classList.add("live");
        if (reduce || now < c.next || now < c.hold) return; c.next = now + 2500 + rnd(4500);
        for (var k = 0; k < 8; k++) { var x = 4 + rnd(Math.max(10, W - 38)), ok = true; cast.forEach(function(o){ if (o !== c && !o.el.hidden && Math.abs(o.x - x) < 36) ok = false; }); if (ok) { place(c, x); break; } }
      });
    }
    setInterval(roam, 900);
    // ---- advice, specific to him, from his own data
    function games(){ return typeof GAMES !== "undefined" ? GAMES : []; }
    function advice(){
      var out = [], h = new Date().getHours(), G = games(), c = window.__cyc && window.__cyc.info();
      if (h >= 23 || h < 5) out.push("It is late. Your sleep scores 85 to 91 with lights out by 11, and about 70 after 1:30. One more game at most.");
      if (c) { var left = window.__cyc.daily() - ((window.__reps && window.__reps.load()[window.__reps.dayK()]) || 0); out.push("Week " + (c.w + 1) + " of 6, " + c.short.toLowerCase() + " phase. " + (left > 0 ? left + " puzzle rep" + (left === 1 ? "" : "s") + " left today." : "Today's reps are done; stop there and recover.")); }
      var tc = {}; G.forEach(function(g){ var t = tc[g[5]] = tc[g[5]] || {n:0, w:0}; t.n++; if (g[3] === "W") t.w++; });
      var ks = Object.keys(tc).filter(function(k){ return tc[k].n >= 8; }).sort(function(a, b){ return tc[a].w / tc[a].n - tc[b].w / tc[b].n; });
      if (ks.length > 1) { var lo = ks[0], hi = ks[ks.length - 1]; out.push("You win " + Math.round(100 * tc[lo].w / tc[lo].n) + "% at " + lo + " but " + Math.round(100 * tc[hi].w / tc[hi].n) + "% at " + hi + ". Play " + hi + " until the clock habit is fixed."); }
      var fm = G.filter(function(g){ return g[3] === "L" && g[10] > 0; }).map(function(g){ return g[10]; }).sort(function(a, b){ return a - b; });
      if (fm.length >= 5) out.push("In your losses the first costly slip comes around move " + fm[Math.floor(fm.length / 2)] + ". Before that move, ask what can be taken.");
      var op = {}; G.forEach(function(g){ var o = op[g[6]] = op[g[6]] || {n:0, l:0}; o.n++; if (g[3] === "L") o.l++; }); var ob = Object.keys(op).filter(function(k){ return op[k].n >= 4 && op[k].l / op[k].n >= .65; }).sort(function(a, b){ return op[b].n - op[a].n; })[0];
      if (ob) out.push("You lost " + op[ob].l + " of " + op[ob].n + " in the " + ob.replace(/\s+\d.*$/, "") + ". Worth one session of prep, not more.");
      try { var ig = JSON.parse(localStorage.getItem("twincoach-ingames") || "[]").slice(-1)[0]; if (ig) out.push("Last game here: " + ig.res + " in " + ig.plies + " plies against " + ig.opp + ". " + (ig.res === "L" && ig.plies < 40 ? "Short loss: replay the first ten moves and find the worst piece." : "Name one thing you did on purpose in it.")); } catch (e) {}
      var ps = window.__peerSummary && window.__peerSummary(); if (ps) { var m = /; ?|: /.exec(ps); var first = ps.replace(/^[^:]*: /, "").split("; ")[0]; if (first) out.push("The peer whose openings look most like yours: " + first.replace(/\.$/, "") + ". Spar them, then ask what they do that you do not."); }
      if (window.__att) { var t = window.__att.get(); if (t === "stern") out.push("Two quick misses. Slow down: name the goal, then move."); if (t === "proud") out.push("Clean streak. Raise the difficulty, do not coast."); }
      out.push("Worst-piece rule: no attack until your worst piece has a job.");
      return out;
    }
    var advIdx = 0;
    function tapped(c){
      if (mode() === "off") return;
      if (c.id === "me") { var a = advice(); say(c, a[advIdx++ % a.length], 6500); }
      else if (c.id === "loyal") say(c, pickOf(["I am always on your side. Slow down and win it.", "Name the goal, then move. I will cheer either way.", "You beat people at this level all the time."]), 4200);
      else say(c, pickOf(["Who is winning? Ask me again in two moves.", "I back whoever is ahead. Do not take it personally.", "Loyalty is a slow evaluation function."]), 4200);
    }
    cast.forEach(function(c){ c.el.addEventListener("click", function(e){ e.stopPropagation(); tapped(c); }); c.el.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapped(c); } }); });
    // ---- fans watching the game
    var seen = {vs:null, n:0, w:0, lead:null}, last = 0, endDone = null, endTime = 0, q = Promise.resolve(), queued = 0;
    function gameOn(){ return !!(B.vs && (!B.vs.over || Date.now() - endTime < 20000)); }
    function whiteEval(fen, turn){ return engineAll(fen, 2).then(function(all){ if (!all || !all.length) return null; var s = -1e9; all.forEach(function(x){ if (x.score > s) s = x.score; }); return turn === "w" ? s : -s; }); }
    var L = {
      userBlunder:["Ouch. Check what he threatens first.", "That was loose. Worst piece first.", "Hang on, look again before you move.", "Did you check what can be taken?"],
      userMistake:["Hmm. A shade worse.", "That helps him a little.", "There was something better."],
      userGreat:["That is the move.", "Now that is chess.", "Clean. Keep the initiative.", "Yes. Name the goal again."],
      oppBlunder:["He just gave it away. Take it.", "Oh, that was a gift.", "Punish that."],
      oppGreat:["Good move from him. Respect it.", "He found it. Defend carefully."],
      idle:["Develop the worst piece.", "Breathe. Check the board.", "Quiet move. Fine.", "Name the goal."]
    };
    function react(who, d, st){
      var now = Date.now(); if (now - last < 1600) return; var u = B.vs && !B.vs.two ? (who === B.vs.user ? "user" : "opp") : "two", poor = d <= -200, bad = d <= -90 && !poor, great = d >= 120, mover = who === "w" ? "White" : "Black";
      if (!poor && !bad && !great && Math.random() > .08) return; last = now;
      var me = cast[0], names = u === "two" ? {w:"White", b:"Black"} : {w:B.vs.user === "w" ? "You" : "Engine", b:B.vs.user === "b" ? "You" : "Engine"};
      // avatar: coaching voice
      if (u === "user") say(me, poor ? pickOf(L.userBlunder) : bad ? pickOf(L.userMistake) : great ? pickOf(L.userGreat) : pickOf(L.idle));
      else if (u === "opp") say(me, poor ? pickOf(L.oppBlunder) : great ? pickOf(L.oppGreat) : pickOf(L.idle)); else say(me, poor ? mover + " slipped there." : great ? mover + " found something." : pickOf(L.idle));
      if (mode() !== "crowd") return;
      // loyal friend: always Team You (or Team White in two-player), jeers poor play, cheers good
      var lt = u === "two" ? "w" : B.vs.user, mine = who === lt;
      setTimeout(function(){ say(loyal, "Team " + names[lt] + "! " + (poor ? (mine ? "Ouch, my guy. Look before you leap." : "They blundered. Take it!") : bad ? (mine ? "Careful now." : "A wobble from them.") : great ? (mine ? "Brilliant!" : "Hm. They can play.") : pickOf(L.idle)), 3000); }, 450 + rnd(500));
      // two-face: backs whoever is ahead, jeers whoever is behind, and says so
      setTimeout(function(){
        var lead = seen.lead, side = lead || (who === "w" ? "b" : "w"), jeer = poor || bad;
        var line = lead ? ("Team " + names[lead] + " now! " + (jeer ? (who === lead ? "Even the leader slips." : "And " + names[who] + " just made it worse. Hah!") : great ? (who === lead ? "Called it." : "Fine, " + names[who] + " is back in it. I might switch.") : "I was always on their side.")) : (jeer ? "Both of you? I am undecided. " + names[who] + ", that was bad." : "Level. Nobody has earned my loyalty yet.");
        say(face, line, 3200);
      }, 900 + rnd(600));
    }
    function leadChange(ws){ var lead = ws >= 80 ? "w" : ws <= -80 ? "b" : null; if (lead === seen.lead) return null; var old = seen.lead; seen.lead = lead; return {from:old, to:lead}; }
    function ending(st){
      var vs = B.vs; if (!vs || endDone === vs) return; endDone = vs; endTime = Date.now(); var won = vs.two ? null : (new RegExp((vs.user === "w" ? "White" : "Black") + " wins")).test(st), draw = /Stalemate|[Dd]raw/.test(st);
      setTimeout(function(){
        say(cast[0], draw ? "A draw. Find the move where it turned." : vs.two ? "Good game, both." : won ? "You won. Write down the plan that worked." : "Lost. One moment decided it; find it before the next game.", 5200);
        if (mode() !== "crowd") return;
        setTimeout(function(){ say(loyal, draw ? "Handshake time." : vs.two ? "Rematch?" : won ? "That is my player!" : "Next one is ours.", 3800); }, 500);
        setTimeout(function(){ say(face, draw ? "Boring. I was neutral." : vs.two ? "I backed the winner, obviously." : won ? "I was on your side the whole time." : "Called it. Mostly.", 3800); }, 1100);
      }, 600);
    }
    var _rb = renderBoard;
    renderBoard = function(){
      _rb.apply(this, arguments);
      try {
        var vs = B.vs; if (!vs || mode() === "off") return; var n = B.chess.history().length;
        if (seen.vs !== vs) { seen = {vs:vs, n:n, w:0, lead:null}; }
        var st = gameStatus(); if (st) { if (n > seen.n) { seen.n = n; } ending(st); return; }
        if (n === seen.n + 1 && queued < 3) {
          seen.n = n; var fen = B.chess.fen(), turn = B.chess.turn(), who = turn === "w" ? "b" : "w", vsNow = vs; queued++;
          q = q.then(function(){ return whiteEval(fen, turn); }).then(function(ws){ queued--; if (ws == null || B.vs !== vsNow) return; var d = Math.max(-600, Math.min(600, (ws - seen.w) * (who === "w" ? 1 : -1))); seen.w = ws; var lc = leadChange(ws); react(who, d, lc); }, function(){ queued--; });
        } else if (n !== seen.n) seen.n = n;
      } catch (e) {}
    };
    // ---- settings (Me, Coaching profile card, under Reminders)
    setTimeout(function(){
      var box = document.querySelector(".nudgeset"); if (!box) return; var h = el("h4", null, "Avatar and friends"); var sel = el("select"); sel.setAttribute("aria-label", "Avatar and friends");
      [["off", "Off (avatar stays put)"], ["me", "Avatar only: tap it for advice, it wanders"], ["crowd", "Avatar + friends watch your games"]].forEach(function(p){ var o = el("option", null, p[1]); o.value = p[0]; sel.appendChild(o); });
      sel.value = mode(); sel.addEventListener("change", function(){ try { localStorage.setItem(FK, sel.value); } catch (e) {} cast.forEach(function(c){ c.bub.classList.remove("on"); }); roam(); });
      box.appendChild(h); box.appendChild(sel); box.appendChild(el("div", "src", "Tap the avatar for advice drawn from your own games and training. Friends: Pip backs you; Janus backs whoever is ahead."));
    }, 400);
  })();

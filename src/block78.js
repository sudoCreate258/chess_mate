  // ================= v103: game focus: a game under review stays the subject, and the coach remembers up to ~100 exchanges instead of 6 =================
  (function(){
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var KEY = "twincoach-focus", S = lj(KEY, {id:null, shadow:[], moments:[], k:0}), focus = null, MAXMSG = 200, FULL = 24;
    if (S.id) focus = GAMES.find(function(g){ return g[0] === S.id; }) || null;
    S.moments = S.moments || []; S.k = S.k || 0; var busyM = false;
    function save(){ sj(KEY, {id:focus ? focus[0] : null, shadow:S.shadow.slice(-MAXMSG), moments:S.moments, k:S.k}); }
    function setFocus(g){ if (!g) return; var isNew = !focus || focus[0] !== g[0]; if (isNew) { S.shadow = []; S.moments = []; S.k = 0; } focus = g; S.id = g[0]; save(); paintTag(); if (isNew || !S.moments.length) computeMoments(g); }
    function clearFocus(){ focus = null; S.id = null; S.shadow = []; S.moments = []; S.k = 0; save(); paintTag(); }

    // ---- the moments of a game: found by the shallow engine, kept as a queue the coach must walk through
    function label(i, san){ return (i % 2 === 0 ? (i / 2 + 1) + "." : (Math.floor(i / 2) + 1) + "...") + san; }
    async function computeMoments(g){
      if (busyM || typeof Chess !== "function" || !window.__eng) return; busyM = true;
      try {
        var sans = String(g[12] || "").split(" "), mineW = g[2] === "W", c = new Chess(), cand = [];
        for (var i = 0; i < sans.length; i++) {
          var fen = c.fen(), mover = (i % 2 === 0) ? "W" : "B", mine = (mover === "W") === mineW, all = [];
          try { all = await window.__eng.all(fen, 3); } catch (e) { all = []; }
          var mv = c.move(sans[i], {sloppy:true}); if (!mv) break;
          var pl = mv.from + mv.to + (mv.promotion || ""), ent = null; all.forEach(function(x){ if ((x.from + x.to + (x.promotion || "")) === pl) ent = x; });
          var best = all[0], loss = best && ent ? best.score - ent.score : 0, reason = null, w = 0;
          var mated = c.in_check() && !c.moves().length;
          if (mine && best && best.score > 29000 && ent && ent.score < 29000) { var soon = false; for (var j = i + 2; j <= i + 4 && j < sans.length; j += 2) { if (/#$/.test(sans[j])) soon = true; } reason = soon ? "a faster mate was available" : "a forced mate was available"; w = soon ? 300 : 1000; }
          else if (mine && mated) { reason = "the finish"; w = 900; }
          else if (mine && loss >= 100) { reason = "a costly move (shallow engine)"; w = loss; }
          else if (!mine && loss >= 150) { reason = "an opponent error you could use"; w = loss * 0.8; }
          else if (mine && /\+$/.test(mv.san) && i > 8) { reason = "a check: did it gain anything?"; w = 40; }
          if (reason) cand.push({i:i, san:mv.san, mine:mine, reason:reason, w:w});
          if (mine && i === (mineW ? 6 : 7) && cand.every(function(x){ return x.i !== i; })) cand.push({i:i, san:mv.san, mine:mine, reason:"the opening plan", w:50});
        }
        cand.sort(function(a, b){ return b.w - a.w; }); var keep = cand.slice(0, 14).sort(function(a, b){ return a.i - b.i; });
        S.moments = keep.map(function(x){ return {ply:x.i, label:label(x.i, x.san), reason:x.reason, mine:x.mine}; }); S.k = 0; save(); paintTag();
        if (S.moments[0]) showMoment(0, true);
      } catch (e) {}
      busyM = false;
    }
    function showMoment(k, quiet){ try { var m = S.moments[k]; if (m && focus && typeof boardOK === "function" && boardOK()) loadGame(focus, m.ply); } catch (e) {} }
    function advance(d, doAsk){
      if (!S.moments.length) return false; var nk = Math.max(0, Math.min(S.moments.length - 1, S.k + d)); if (nk === S.k) { try { toast(d > 0 ? "That was the last moment. Say end review when you are done." : "First moment."); } catch (e) {} return false; }
      S.k = nk; save(); paintTag(); showMoment(nk); if (doAsk) { try { ask("Next moment: " + S.moments[nk].label + ".", "Next moment · " + S.moments[nk].label); } catch (e) {} } return true;
    }
    function numbered(m, cap){ var a = String(m || "").split(" "), out = []; for (var i = 0; i < a.length && i < cap; i++) out.push((i % 2 === 0 ? (i / 2 + 1) + "." : "") + a[i]); return out.join(" ") + (a.length > cap ? " … (" + a.length + " plies)" : ""); }
    function brief(g){
      var opp = g[13] || (g[6] ? "the " + g[6] : "opponent");
      var ms = S.moments, cur = ms[S.k], plan = ms.length ? " REVIEW SESSION: " + ms.length + " moments to cover in order: " + ms.map(function(m, j){ return (j + 1) + ") " + m.label + " (" + m.reason + ")"; }).join("; ") + ". CURRENT MOMENT " + (S.k + 1) + " of " + ms.length + ": " + cur.label + ", " + cur.reason + ". Work ONLY on the current moment: ask ONE question about it, wait for his answer, respond to it, then stop; the app moves to the next moment only when he taps Next or says next. Never summarize the game, never conclude, never say the review is finished before moment " + ms.length + " of " + ms.length + " has been discussed. Do not reveal what a later moment contains." : "";
      return "[GAME FOCUS, stays on until Mike says new game or clears the chat: the ONLY subject is this game. Do not bring up other games, puzzles or app topics. Keep going deeper into this one game: there are many moments in it, so work through them one at a time in move order, ask ONE question per turn, and do not wrap up or move on. Cite move numbers. Use set_board to show the position he asks about. Engine flags move " + (g[10] || "unknown") + " as the first costly one (shallow engine, say so). GAME id " + g[0] + ", " + g[1] + ", he was " + (g[2] === "B" ? "Black" : "White") + " vs " + opp + ", result " + (g[3] === "W" ? "won" : g[3] === "L" ? "lost" : "drew") + " (" + (g[4] || "") + "), " + (g[5] || "") + ": " + numbered(g[12], 160) + "." + plan + "]\n";
    }
    var META = /\b(suggest\w*|feature|the app|this app|twin coach|ribbon|carousel|button|screen|layout|interface|bubble|back ?talk|stop (telling|saying|asking)|can you (add|make|change|stop|remember))\b/i;
    var _w = wrapTurn;
    wrapTurn = function(t){ var s = String(t || ""); if (focus && !META.test(s)) return brief(focus) + s; return _w(t); };
    // full memory, with older turns shortened so the request stays small
    function hist(){
      var sh = S.shadow, n = sh.length, out = [];
      for (var i = 0; i < n; i++) { var m = sh[i], old = i < n - FULL, c = String(m.content || ""); if (old) c = c.slice(0, m.role === "user" ? 240 : 360) + (c.length > (m.role === "user" ? 240 : 360) ? "…" : ""); out.push({role:m.role, content:c}); }
      return out;
    }
    var _ask = ask;
    ask = async function(text){
      try {
        var t = String(text || "");
        if (window.__discussing && window.__discussing[0]) setFocus(window.__discussing);
        var mm = t.match(/^Review this game: id (\S+)/); if (mm) { var g = GAMES.find(function(x){ return x[0] === mm[1]; }); if (g) setFocus(g); }
        if (/\b(new game|next game|different game|another game|move on|done with this game)\b/i.test(t) && !/^Review this game/.test(t) && focus) clearFocus();
        if (focus && S.moments.length) { if (/^\s*(next( moment)?|continue|go on|next one)\W*$/i.test(t)) advance(1, false); else if (/^\s*(back|previous( moment)?|go back)\W*$/i.test(t)) advance(-1, false); }
        if (S.shadow.length) history = hist();
      } catch (e) {}
      var before = history, r = await _ask.apply(this, arguments);
      try {
        var h = history, n = h.length;
        if (n >= 2 && h[n - 1].role === "assistant" && h[n - 2].role === "user") { var lastA = S.shadow[S.shadow.length - 1]; if (!lastA || lastA.content !== h[n - 1].content) { S.shadow.push({role:"user", content:h[n - 2].content}, {role:"assistant", content:h[n - 1].content}); S.shadow = S.shadow.slice(-MAXMSG); save(); } }
      } catch (e) {}
      return r;
    };
    // Study panel review sets the focus too
    try { var st = window.__study; if (st && st.review) { var _r = st.review; st.review = function(g){ try { setFocus(g); } catch (e) {} return _r.apply(this, arguments); }; } } catch (e) {}
    // Clear chat ends the focus and the memory
    document.addEventListener("click", function(e){ var b = e.target && e.target.closest && e.target.closest(".convbar button"); if (b && /^Clear chat/.test(b.textContent || "")) clearFocus(); }, true);
    // small tag so it is clear which game the coach is locked to
    var tag = document.createElement("small"); tag.className = "gftag"; tag.hidden = true;
    var tagBtn = document.createElement("button"); tagBtn.type = "button"; tagBtn.textContent = "Leave game"; tagBtn.addEventListener("click", clearFocus);
    var nxB = document.createElement("button"); nxB.type = "button"; nxB.textContent = "Next moment ▶"; nxB.addEventListener("click", function(){ advance(1, true); });
    var pvB = document.createElement("button"); pvB.type = "button"; pvB.textContent = "◀"; pvB.addEventListener("click", function(){ advance(-1, false); });
    function paintTag(){ try { var bar = document.querySelector(".convbar"); if (!bar) return; if (!tag.parentNode) { tag.appendChild(document.createTextNode("")); bar.appendChild(tag); bar.appendChild(pvB); bar.appendChild(nxB); bar.appendChild(tagBtn); } pvB.hidden = nxB.hidden = !(focus && S.moments.length); tag.hidden = tagBtn.hidden = !focus; if (focus) tag.textContent = "Locked to " + focus[1] + " vs " + (focus[13] || "opponent") + (S.moments.length ? " · moment " + (S.k + 1) + " of " + S.moments.length + " (" + S.moments[S.k].label + ")" : " · finding moments…") + " · " + Math.floor(S.shadow.length / 2) + " exchanges "; } catch (e) {} }
    setInterval(paintTag, 1500); setTimeout(paintTag, 800);
    window.__gamefocus = {moments:function(){ return S.moments; }, k:function(){ return S.k; }, advance:advance, compute:computeMoments, get:function(){ return focus; }, set:setFocus, clear:clearFocus, shadow:function(){ return S.shadow; }};
  })();

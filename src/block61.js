
  // ================= v83: an uploaded game goes straight into a conversation with the coach, on the Coach tab =================
  (function(){
    var NG = window.__newgames, armed = 0, before = null;
    function top(){ try { NG.sync(); var L = NG.list(); return L && L[0] ? L[0] : null; } catch (e) { return null; } }
    function arm(){
      if (armed) return; armed = 1;
      var tries = 0;
      (function wait(){
        tries++; var g = top();
        if (g && g[0] !== before) { armed = 0; start(g); return; }
        if (tries < 8) return setTimeout(wait, 400);
        armed = 0;
      })();
    }
    function start(g){
      try { if (window.__showEnd) { window.__showEnd(g, true); } } catch (e) {}
      try { window.__goPage(1); } catch (e) {}
      try { setTimeout(function(){ window.__pipEnd && window.__pipEnd(g); }, 600); } catch (e) {}
      var opp = g[13] || (g[6] ? "the " + g[6] : "my opponent"), res = g[3] === "W" ? "won" : g[3] === "L" ? "lost" : "drew";
      var q = "I just uploaded my game vs " + opp + " (" + res + ", " + g[1] + "). Go through it with me now. Open the position where it turned on the board with set_board, tell me what I should have asked myself there, then ask me one question about what I was thinking before you give the answer.";
      var shown = "Go through my uploaded game vs " + opp + " with me.";
      try { window.__newgames && window.__newgames.on && window.__newgames.on(); } catch (e) {}
      var tryAsk = function(){
        try {
          if (typeof ask !== "function") return;
          // a short, single-subject brief and a fresh context: no old questions, no lesson bank
          var st = history; history = []; window.__discussing = g; setTimeout(function(){ window.__discussing = null; }, 2500);
          var p = ask(q, shown); if (p && p.then) p.then(function(){ history = st.concat(history).slice(-12); }, function(){ history = st; });
        } catch (e) { window.__discussing = null; }
      };
      // the upload's own reply is still being written; wait for the coach to be free
      var n = 0; (function go(){ n++; var b = document.getElementById("send"); if (b && b.disabled && n < 20) return setTimeout(go, 500); tryAsk(); })();
    }
    function numbered(m, cap){ var a = String(m || "").split(" "), out = []; for (var i = 0; i < a.length && i < cap; i++) out.push((i % 2 === 0 ? (i / 2 + 1) + "." : "") + a[i]); return out.join(" ") + (a.length > cap ? " … (" + a.length + " plies)" : ""); }
    var _wt = wrapTurn;
    wrapTurn = function(t){
      var g = window.__discussing; if (!g) return _wt(t);
      var opp = g[13] || (g[6] ? "the " + g[6] : "opponent");
      return "[VOICE: one coach voice, Soviet school: honest self-analysis, one specific question before the answer, prophylaxis, the worst piece. The ONLY subject of this turn is the game below, which he just uploaded. Ignore every other game and any earlier question. Cite move numbers; the engine flags move " + (g[10] || "unknown") + " as the first costly one. Show positions with set_board, ask ONE question about what he was thinking, then wait for his answer. TOOLS: set_board shows a position, eval_board gives a quick engine read of who is ahead, start_spar puts the game into Spar. GAME id " + g[0] + ", " + g[1] + ", he was " + (g[2] === "B" ? "Black" : "White") + " vs " + opp + ", result " + (g[3] === "W" ? "won" : g[3] === "L" ? "lost" : "drew") + " (" + (g[4] || "") + "), " + (g[5] || "") + ": " + numbered(g[12], 160) + "]\n" + t;
    };
    var _add = add;
    add = function(role, text, tag){ try { if (role === "me" && /^Uploaded a game/.test(String(text || ""))) { before = (top() || [])[0] || null; } } catch (e) {} var r = _add.apply(this, arguments); try { if (role === "me" && /^Uploaded a game/.test(String(text || ""))) setTimeout(arm, 200); } catch (e) {} return r; };
    var pg = window.__pgn; if (pg && pg.import) { var _imp = pg.import; pg.import = function(){ try { before = (top() || [])[0] || null; } catch (e) {} var r = _imp.apply(this, arguments); setTimeout(arm, 200); return r; }; }
    window.__discussUpload = {start:start, arm:arm};
  })();

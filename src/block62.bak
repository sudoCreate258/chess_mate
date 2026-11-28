
  // ================= v85: the ending of a game. Last position before the end, rewind and finish with a party for a mating win, Pip sends you back to the board after a resignation or abandonment =================
  (function(){
    function plies(g){ return String(g && g[12] || "").split(" ").filter(Boolean); }
    function kind(g){
      var m = plies(g), last = m[m.length - 1] || "", w = String(g[4] || "");
      if (/#$/.test(last) || /checkmate/i.test(w)) return "mate";
      if (/resign/i.test(w)) return "resign";
      if (/abandon/i.test(w)) return "abandon";
      if (/time|flag/i.test(w)) return "time";
      return "other";
    }
    window.__endKind = kind;
    // the position just before the final move
    window.__endPly = function(g){ var n = plies(g).length; return Math.max(0, n - 1); };
    function mineWon(g){ return g[3] === "W"; }
    function cap(g, n){
      var k = kind(g), who = mineWon(g) ? "You" : "Your opponent";
      if (k === "mate") return "The position before the mate, move " + Math.ceil(n / 2) + ". " + (mineWon(g) ? "Find the finish, or tap Finish to see it." : "Find what you missed, or tap Finish to see how it ended.");
      if (k === "resign") return "The last position before the resignation. Step back with the arrows to find where it was decided.";
      if (k === "abandon") return "The last position before the game was abandoned. Step back to find where it turned.";
      return "The last position before the end. Step back with the arrows.";
    }
    function show(g, quiet){
      if (!g || !g[12]) return false; var n = window.__endPly(g);
      try { window.__goPage(0); } catch (e) {}
      try { B.game = g; B.flag = -1; B.flipped = g[2] === "B"; B.marks = {}; B.arrows = []; B.caption = ""; loadGame(g, n); B.caption = cap(g, n); renderBoard(); } catch (e) { return false; }
      return true;
    }
    var run = null;
    function stop(){ clearInterval(run); run = null; }
    // step back a few plies, then play forward to the end; a mating win ends in a party
    function finish(g){
      g = g || B.game; if (!g || !g[12]) return; stop();
      var tot = plies(g).length, k = kind(g), lo = Math.max(0, tot - 7), pos = tot - 1;
      try { window.__goPage(0); } catch (e) {}
      B.game = g; B.flipped = g[2] === "B"; B.marks = {}; B.arrows = []; B.flag = -1;
      var phase = "back";
      run = setInterval(function(){
        try {
          if (phase === "back") { if (pos > lo) { pos--; gotoPly(pos); B.caption = "Rewinding… move " + Math.ceil(pos / 2); renderBoard(); } else phase = "fwd"; return; }
          if (pos < tot) { pos++; gotoPly(pos); B.caption = pos === tot ? "" : "Move " + Math.ceil(pos / 2); renderBoard(); return; }
          stop();
          if (k === "mate" && mineWon(g)) { B.caption = "Checkmate. You won this one."; renderBoard(); try { confetti(); setTimeout(confetti, 600); setTimeout(confetti, 1300); } catch (e) {} try { toast("Checkmate!"); } catch (e) {} try { window.__avSay && window.__avSay("Checkmate. Now name the move that started it.", 5000); } catch (e) {} }
          else if (k === "mate") { B.caption = "Mated. Step back and find the move you needed."; renderBoard(); try { toast("Mated on move " + Math.ceil(tot / 2) + ". Rewind with the arrows."); } catch (e) {} }
          else { B.caption = (k === "resign" ? "Resigned" : k === "abandon" ? "Abandoned" : "Ended") + " here. Step back with the arrows."; renderBoard(); }
        } catch (e) { stop(); }
      }, 650);
    }
    window.__finish = finish; window.__showEnd = show;
    // an Ending button joins the board controls
    var bctl = document.querySelector(".pfront .bctl");
    if (bctl && !document.getElementById("bEnding")) {
      var be = document.createElement("button"); be.type = "button"; be.id = "bEnding"; be.textContent = "Ending"; be.setAttribute("aria-label", "Last position before the end");
      be.addEventListener("click", function(){ if (!B.game) { try { toast("Load a game first (upload one, or open it from your list)."); } catch (e) {} return; } show(B.game); });
      var nx = document.getElementById("bLast") || document.getElementById("bNext"); if (nx && nx.nextSibling) nx.parentNode.insertBefore(be, nx.nextSibling); else bctl.appendChild(be);
      var bf = document.createElement("button"); bf.type = "button"; bf.id = "bFinish"; bf.textContent = "Finish";
      bf.addEventListener("click", function(){ if (!B.game) { try { toast("Load a game first."); } catch (e) {} return; } finish(B.game); });
      be.parentNode.insertBefore(bf, be.nextSibling);
    }
    // Pip: after a resignation or abandonment, a pill that returns you to the board
    function pipAbout(g){
      var k = kind(g), n = plies(g).length, opp = g[13] || (g[6] ? "the " + g[6] : "your opponent"), acts;
      var txt;
      if (k === "mate") { txt = (mineWon(g) ? "You mated " : "You were mated by ") + opp + " on move " + Math.ceil(n / 2) + ". "; acts = [{label:"Show board", run:function(){ show(g); }}, {label:"Finish", run:function(){ finish(g); }}]; }
      else if (k === "resign" || k === "abandon") { txt = (k === "resign" ? (mineWon(g) ? opp + " resigned" : "You resigned") : "The game was abandoned") + " on move " + Math.ceil(n / 2) + ". The board has the last position. "; acts = [{label:"Show board", run:function(){ show(g); }}, {label:"Rewind", run:function(){ finish(g); }}]; }
      else { txt = "Game loaded. "; acts = [{label:"Show board", run:function(){ show(g); }}]; }
      try { window.__pipActs = acts; if (window.__avSay) window.__avSay(txt + "Tap Show board.", 12000); } catch (e) {}
    }
    window.__pipEnd = pipAbout;
    // reopening a game from the coach: the board shows it and the dialogue carries on
    var _ng = window.__newgames;
    if (_ng && _ng.open) { var _o = _ng.open; _ng.open = function(g, ply){ if (ply == null && g && g[12]) { var r = show(g); pipAbout(g); return r; } return _o.apply(this, arguments); }; }
  })();

  // ===== block45: my last move and their last move get different markers =====
  (function(){
    var _rb = renderBoard;
    renderBoard = function(){
      var r = _rb.apply(this, arguments);
      try {
        if (B.game || !B.chess || typeof mk !== "function") return r;
        var me = B.vs ? (B.vs.user || "w") : "w", h = B.chess.history({verbose:true}), mine = null, theirs = null;
        for (var i = h.length - 1; i >= 0 && !(mine && theirs); i--) { if (h[i].color === me) { if (!mine) mine = h[i]; } else if (!theirs) theirs = h[i]; }
        if (!mine && !theirs) return r;
        [].slice.call(boardEl.querySelectorAll('rect[fill="var(--hl)"]')).forEach(function(n){ n.parentNode.removeChild(n); });
        var first = boardEl.querySelector("text") || null;
        function put(m, col){ if (!m) return; [m.from, m.to].forEach(function(q){ var xy = sqXY(q), e = mk("rect", {x:xy[0], y:xy[1], width:SQ, height:SQ, fill:col, opacity:".5", "pointer-events":"none", "data-mk":"1"}); boardEl.insertBefore(e, first); }); }
        put(theirs, "#f59e0b"); put(mine, "#2f80ed");
      } catch (er) {}
      return r;
    };
    try { renderBoard(); } catch (er) {}
  })();

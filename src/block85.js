  // ================= v113: puzzles open with one line above the board: read the opponent's last move before your own =================
  (function(){
    var pf = document.querySelector(".pfront"), bw = pf && pf.querySelector(".bwrap"); if (!pf || !bw) return;
    var line = document.createElement("div"); line.className = "pzlm"; line.hidden = true; line.textContent = "What did the last move give up?";
    bw.parentNode.insertBefore(line, bw);
    // shown from the start of each puzzle until the first move is played on it (multi-step replies extend the same game)
    function sync(){
      var on = false;
      try { on = screen === "puzzles" && !!P.cur && !P.solved && !P.failed && B.chess.history().length === 0; } catch (e) {}
      if (line.hidden === on) line.hidden = !on;
    }
    var _sp = startPuzzle; startPuzzle = function(){ var r = _sp.apply(this, arguments); sync(); return r; };
    var _rb = renderBoard; renderBoard = function(){ var r = _rb.apply(this, arguments); sync(); return r; };
    var _ss = setScreen; setScreen = function(){ var r = _ss.apply(this, arguments); sync(); return r; };
    setInterval(sync, 400); sync();
  })();

  // ===== block42: hint anywhere, and a way back to the Coach screen whenever Pip speaks =====
  (function(){
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var NAME = {p:"pawn", n:"knight", b:"bishop", r:"rook", q:"queen", k:"king"}, hs = {fen:"", n:0, best:null};
    function hint(){
      if (P.cur && !P.solved) { pzHint.click(); return; }
      if (!boardOK()) return;
      if (B.vs && (B.vs.thinking || B.chess.turn() !== B.vs.user || gameStatus())) { toast("Hint is for your move. Wait for your turn."); return; }
      var fen = B.chess.fen(); if (hs.fen !== fen) hs = {fen:fen, n:0, best:null}; hs.n++;
      function show(r){
        var pc = B.chess.get(r.from), nm = pc ? NAME[pc.type] : "piece", t = new Chess(); t.load(fen); var m = t.move({from:r.from, to:r.to, promotion:r.promotion});
        B.marks = {}; B.arrows = [];
        if (hs.n === 1) { B.marks[r.from] = 1; toast("Hint 1: look at this " + nm + ". What can it do that nothing else can?"); }
        else if (hs.n === 2) { B.marks[r.from] = 1; B.arrows = [[r.from, r.to]]; toast("Hint 2: this " + nm + " goes here. Check what it leaves undefended first."); }
        else { B.marks[r.from] = 1; B.arrows = [[r.from, r.to]]; toast("Hint 3: " + (m ? m.san : r.from + r.to) + ". Shallow engine, not Stockfish: sanity-check it."); }
        if (B.vs) B.vs.hints = (B.vs.hints || 0) + 1;
        renderBoard();
      }
      if (hs.best) { show(hs.best); return; }
      engineSearch(fen, 3, 0).then(function(r){ if (!r || B.chess.fen() !== fen) return; hs.best = r; show(r); });
    }
    function toPlay(){ try { window.__goPage(0); } catch (e) {} }
    // board toolbar button
    var fl = document.getElementById("bFlip");
    if (fl && !document.getElementById("bHintAny")) { var hb = fl.cloneNode(false); hb.id = "bHintAny"; hb.textContent = "Hint"; hb.title = "Nudge, then the move"; hb.addEventListener("click", hint); fl.parentNode.insertBefore(hb, fl.nextSibling); }
    // Coach screen chip: hop to the board and hint
    function chip(){
      if (document.getElementById("hintChip")) return; var ref = document.getElementById("scChip") || document.getElementById("critChip"); if (!ref) return;
      var c = ref.cloneNode(false); c.id = "hintChip"; c.textContent = "Hint"; c.addEventListener("click", function(ev){ ev.stopImmediatePropagation(); ev.preventDefault(); toPlay(); setTimeout(hint, 350); }, true); ref.parentNode.insertBefore(c, ref.parentNode.firstChild);
    }
    setTimeout(chip, 600); setTimeout(chip, 2000);
    // whenever Pip speaks: Coach button, plus Hint when there is a move to find, plus any actions that fit
    window.__pipSaid = function(text){
      try {
        var acts = window.__pipActs || (window.__actsFor ? window.__actsFor(text) : []); window.__pipActs = null; acts = acts.slice(0, 2);
        var onCoach = window.__onCoachPage && window.__onCoachPage();
        if ((P.cur && !P.solved) || (B.vs && !B.vs.over && B.chess.turn() === B.vs.user)) acts.unshift({label:"Hint", run:function(){ toPlay(); setTimeout(hint, 300); }});
        if (!onCoach) acts.push({label:"Coach", run:function(){ window.__goPage(1); var q = document.getElementById("q"); if (q) q.focus(); }});
        if (window.__showActs) window.__showActs(acts, 12000);
      } catch (e) {}
    };
    window.__hint = hint;
    // ---- one shared "leave me alone" test: something is under way, so nothing interrupts it
    var lastBoard = 0; ["pointerdown", "keydown"].forEach(function(ev){ boardEl.addEventListener(ev, function(){ lastBoard = Date.now(); }, true); });
    window.__busy = function(){
      if (Date.now() - lastBoard < 75000) return true;
      if (P.cur && !P.solved) return true;
      if (B.vs && !B.vs.over) return true;
      var sg = document.querySelector("#sight:not([hidden]),.sight.on"); if (sg && Date.now() - lastBoard < 180000) return true;
      return false;
    };
  })();

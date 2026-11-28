s=open('coach.html').read()

css='''
/* board */
:root{--sqL:#e6dcc4;--sqD:#a98f66;--hl:rgba(168,116,26,.55);--flag:rgba(179,54,31,.7)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--sqL:#b9ad92;--sqD:#6d5a3d;--hl:rgba(210,155,58,.6);--flag:rgba(224,103,79,.75)}}
:root[data-theme="dark"]{--sqL:#b9ad92;--sqD:#6d5a3d;--hl:rgba(210,155,58,.6);--flag:rgba(224,103,79,.75)}
.bcard{display:flex;flex-direction:column;gap:10px;align-items:center;padding-bottom:14px;border-bottom:1px solid var(--line)}
.bwrap{width:min(100%,440px);touch-action:none;user-select:none}
svg.board{width:100%;height:auto;display:block;border-radius:6px;border:1px solid var(--line);cursor:pointer}
.bctl{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.bctl button{font:500 13px var(--font-b);padding:7px 10px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--fg);cursor:pointer}
.bctl button[aria-pressed="true"]{background:var(--brass);border-color:var(--brass);color:#fff}
.bcap{font-size:13px;color:var(--muted);text-align:center;min-height:2.8em;max-width:440px}
.bcap b{color:var(--signal);font-weight:500}
'''
s=s.replace('/* avatar animation */',css+'/* avatar animation */',1)

html='''    <div class="bcard">
      <div class="bwrap"><svg class="board" id="board" viewBox="0 0 400 400" role="img" aria-label="Chess board. Click or drag pieces to move them."></svg></div>
      <div class="bctl" id="bctl">
        <button type="button" id="bStart" aria-label="First move">|◀</button>
        <button type="button" id="bPrev" aria-label="Previous move">◀</button>
        <button type="button" id="bNext" aria-label="Next move">▶</button>
        <button type="button" id="bEnd" aria-label="Last move">▶|</button>
        <button type="button" id="bFlip">Flip</button>
        <button type="button" id="bMark" aria-pressed="false">Mark ideas</button>
        <button type="button" id="bClear">Clear marks</button>
        <button type="button" id="bReset">Reset</button>
        <button type="button" id="bAsk">Ask about this position</button>
      </div>
      <div class="bcap" id="bcap" aria-live="polite"></div>
    </div>
'''
s=s.replace('    <div>\n      <h2>Ask your coach</h2>',html+'    <div>\n      <h2>Ask your coach</h2>',1)

lib='<script src="https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.2/chess.min.js"></script>\n'
s=s.replace('<script>\nvar GAMES=',lib+'<script>\nvar GAMES=',1)

js=r'''
  /* ---------- board ---------- */
  var boardEl = document.getElementById("board"), bcap = document.getElementById("bcap");
  var B = {chess: null, flipped:false, sel:null, targets:[], marks:{}, arrows:[], last:null, game:null, idx:0, flag:-1, markMode:false, drag:null, caption:""};
  var GLYPH = {k:"♚︎",q:"♛︎",r:"♜︎",b:"♝︎",n:"♞︎",p:"♟︎"};
  var FILES = "abcdefgh", SQ = 50;
  var SQRE = /^[a-h][1-8]$/;
  function boardOK(){ return typeof Chess === "function"; }
  function sqXY(sq){ var f = FILES.indexOf(sq[0]), r = parseInt(sq[1],10)-1; return B.flipped ? [(7-f)*SQ, r*SQ] : [f*SQ, (7-r)*SQ]; }
  function xyToSq(x, y){ var f = Math.floor(x/SQ), r = Math.floor(y/SQ); if (f<0||f>7||r<0||r>7) return null; return B.flipped ? FILES[7-f]+(r+1) : FILES[f]+(8-r); }
  function mk(tag, attrs, parent){ var e = document.createElementNS(ns, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  function renderBoard(){
    if (!boardOK()) return;
    boardEl.textContent = "";
    var defs = mk("defs", {}, boardEl);
    var mkr = mk("marker", {id:"ah", viewBox:"0 0 10 10", refX:"7", refY:"5", markerWidth:"4", markerHeight:"4", orient:"auto-start-reverse"}, defs);
    mk("path", {d:"M0 0L10 5L0 10z", fill:"var(--brass)"}, mkr);
    var c = B.chess, inChk = c.in_check(), turn = c.turn(), kingSq = null;
    for (var i = 0; i < 64; i++) {
      var f = i % 8, r = Math.floor(i/8), sq = FILES[f] + (r+1);
      var xy = sqXY(sq), light = (f + r) % 2 === 1;
      mk("rect", {x:xy[0], y:xy[1], width:SQ, height:SQ, fill: light ? "var(--sqL)" : "var(--sqD)"}, boardEl);
      var p = c.get(sq);
      if (p && p.type === "k" && p.color === turn) kingSq = sq;
    }
    if (B.last) [B.last.from, B.last.to].forEach(function(q){ var xy=sqXY(q); mk("rect",{x:xy[0],y:xy[1],width:SQ,height:SQ,fill:"var(--hl)",opacity:".45"},boardEl); });
    if (inChk && kingSq) { var kx = sqXY(kingSq); mk("rect",{x:kx[0],y:kx[1],width:SQ,height:SQ,fill:"var(--flag)",opacity:".55"},boardEl); }
    Object.keys(B.marks).forEach(function(q){ var xy=sqXY(q); mk("rect",{x:xy[0]+2,y:xy[1]+2,width:SQ-4,height:SQ-4,fill:"none",stroke:"var(--brass)","stroke-width":"4",rx:"4"},boardEl); });
    if (B.flag >= 0 && B.idx === B.flag && B.last) { var fx = sqXY(B.last.to); mk("rect",{x:fx[0]+1,y:fx[1]+1,width:SQ-2,height:SQ-2,fill:"none",stroke:"var(--signal)","stroke-width":"4"},boardEl); }
    // coordinates
    for (var k = 0; k < 8; k++) {
      var fl = B.flipped ? 7-k : k;
      var t1 = mk("text",{x:k*SQ+SQ-4,y:396,"text-anchor":"end","font-size":"10",fill:"var(--pitch)",opacity:".7","font-family":"var(--font-m)"},boardEl); t1.textContent = FILES[fl];
      var t2 = mk("text",{x:3,y:k*SQ+11,"font-size":"10",fill:"var(--pitch)",opacity:".7","font-family":"var(--font-m)"},boardEl); t2.textContent = B.flipped ? (k+1) : (8-k);
    }
    B.targets.forEach(function(q){ var xy=sqXY(q), occ=c.get(q);
      if (occ) mk("circle",{cx:xy[0]+SQ/2,cy:xy[1]+SQ/2,r:SQ/2-4,fill:"none",stroke:"var(--pitch)","stroke-width":"3",opacity:".45"},boardEl);
      else mk("circle",{cx:xy[0]+SQ/2,cy:xy[1]+SQ/2,r:7,fill:"var(--pitch)",opacity:".35"},boardEl); });
    if (B.sel) { var sx = sqXY(B.sel); mk("rect",{x:sx[0],y:sx[1],width:SQ,height:SQ,fill:"var(--hl)"},boardEl); }
    // pieces
    for (var j = 0; j < 64; j++) {
      var sq2 = FILES[j%8] + (Math.floor(j/8)+1), pc = c.get(sq2);
      if (!pc || (B.drag && B.drag.moved && B.drag.from === sq2)) continue;
      var pxy = sqXY(sq2), white = pc.color === "w";
      var t = mk("text",{x:pxy[0]+SQ/2,y:pxy[1]+SQ-9,"text-anchor":"middle","font-size":"42","font-family":"'Segoe UI Symbol','Noto Sans Symbols 2','DejaVu Sans','Arial Unicode MS',serif",
        fill: white ? "var(--bone)" : "var(--pitch)", stroke: white ? "var(--pitch)" : "var(--bone)", "stroke-width":"1.2","paint-order":"stroke","pointer-events":"none"}, boardEl);
      t.textContent = GLYPH[pc.type];
    }
    // arrows
    B.arrows.forEach(function(a){ var p1=sqXY(a[0]), p2=sqXY(a[1]);
      mk("line",{x1:p1[0]+SQ/2,y1:p1[1]+SQ/2,x2:p2[0]+SQ/2,y2:p2[1]+SQ/2,stroke:"var(--brass)","stroke-width":"7","stroke-linecap":"round",opacity:".85","marker-end":"url(#ah)"},boardEl); });
    if (B.drag && B.drag.moved) {
      var pcd = c.get(B.drag.from);
      if (pcd) { var gt = mk("text",{x:B.drag.x,y:B.drag.y+14,"text-anchor":"middle","font-size":"52","font-family":"'Segoe UI Symbol','Noto Sans Symbols 2','DejaVu Sans',serif",
        fill: pcd.color==="w" ? "var(--bone)" : "var(--pitch)", stroke: pcd.color==="w" ? "var(--pitch)" : "var(--bone)","stroke-width":"1.2","paint-order":"stroke","pointer-events":"none"}, boardEl); gt.textContent = GLYPH[pcd.type]; }
    }
    updateCaption();
  }

  function updateCaption(){
    var g = B.game, txt = "";
    if (g) {
      var mv = Math.ceil(B.idx/2);
      txt = gameLabel(g) + (B.idx ? "  ·  move " + mv + (B.idx%2 ? " (White)" : " (Black)") : "  ·  start");
      if (B.flag >= 0 && B.idx === B.flag) txt += "  ·  your first costly blunder";
      else if (B.flag >= 0) txt += "  ·  costly move is #" + Math.ceil(B.flag/2) + (B.flag%2 ? " (White)" : " (Black)");
    } else txt = "Free play: legal moves only. Drag or click a piece.";
    bcap.textContent = "";
    var main = document.createElement("span"); main.textContent = txt; bcap.appendChild(main);
    if (B.caption) { bcap.appendChild(document.createElement("br")); var cp = document.createElement("span"); cp.textContent = B.caption; cp.style.color = "var(--fg)"; bcap.appendChild(cp); }
  }

  function gotoPly(n){
    if (!B.game) return;
    var moves = B.game[12].split(" "); n = Math.max(0, Math.min(moves.length, n));
    B.chess = new Chess(); B.last = null;
    for (var i = 0; i < n; i++) { var m = B.chess.move(moves[i], {sloppy:true}); if (!m) break; B.last = m; }
    B.idx = n; B.sel = null; B.targets = []; renderBoard();
  }
  function loadGame(g, ply){
    B.game = g; B.flag = g[10] ? (g[2]==="W" ? 2*g[10]-1 : 2*g[10]) : -1;
    B.flipped = g[2] === "B"; B.marks = {}; B.arrows = []; B.caption = "";
    gotoPly(ply == null ? 0 : ply);
  }
  function resetFree(){ B.game = null; B.chess = new Chess(); B.last = null; B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; B.caption = ""; B.flag = -1; renderBoard(); }

  function tryMove(from, to){
    var piece = B.chess.get(from), promo = (piece && piece.type === "p" && (to[1] === "8" || to[1] === "1")) ? "q" : undefined;
    var m = B.chess.move({from:from, to:to, promotion:promo});
    if (!m) return false;
    B.last = m; B.sel = null; B.targets = [];
    if (B.game) { B.game = null; B.flag = -1; }   // left the game: now analysing a branch
    return true;
  }
  function selectSq(sq){
    var p = B.chess.get(sq);
    if (p && p.color === B.chess.turn()) { B.sel = sq; B.targets = B.chess.moves({square:sq, verbose:true}).map(function(m){ return m.to; }); }
    else { B.sel = null; B.targets = []; }
  }
  function svgPt(e){ var r = boardEl.getBoundingClientRect(); return [(e.clientX - r.left) * 400 / r.width, (e.clientY - r.top) * 400 / r.height]; }

  boardEl.addEventListener("pointerdown", function(e){
    if (!boardOK()) return;
    var pt = svgPt(e), sq = xyToSq(pt[0], pt[1]); if (!sq) return;
    try { boardEl.setPointerCapture(e.pointerId); } catch(x){}
    if (B.markMode) { B.drag = {mark:true, from:sq}; return; }
    if (B.sel && B.targets.indexOf(sq) > -1) { tryMove(B.sel, sq); renderBoard(); B.drag = null; return; }
    selectSq(sq);
    B.drag = B.sel ? {from:sq, x:pt[0], y:pt[1], moved:false, sx:pt[0], sy:pt[1]} : null;
    renderBoard();
  });
  boardEl.addEventListener("pointermove", function(e){
    if (!B.drag || B.drag.mark) return;
    var pt = svgPt(e); B.drag.x = pt[0]; B.drag.y = pt[1];
    if (!B.drag.moved && Math.hypot(pt[0]-B.drag.sx, pt[1]-B.drag.sy) > 6) B.drag.moved = true;
    if (B.drag.moved) renderBoard();
  });
  boardEl.addEventListener("pointerup", function(e){
    var d = B.drag; B.drag = null; if (!d) return;
    var pt = svgPt(e), sq = xyToSq(pt[0], pt[1]);
    if (d.mark) {
      if (!sq) return;
      if (sq === d.from) { if (B.marks[sq]) delete B.marks[sq]; else B.marks[sq] = 1; }
      else {
        var idx = -1; B.arrows.forEach(function(a, i){ if (a[0] === d.from && a[1] === sq) idx = i; });
        if (idx > -1) B.arrows.splice(idx, 1); else B.arrows.push([d.from, sq]);
      }
      renderBoard(); return;
    }
    if (d.moved && sq && sq !== d.from && B.targets.indexOf(sq) > -1) tryMove(d.from, sq);
    renderBoard();
  });
  boardEl.addEventListener("pointercancel", function(){ B.drag = null; renderBoard(); });

  function bind(id, fn){ document.getElementById(id).addEventListener("click", fn); }
  bind("bStart", function(){ if (B.game) gotoPly(0); });
  bind("bPrev", function(){ if (B.game) gotoPly(B.idx - 1); else { B.chess.undo(); var h = B.chess.history({verbose:true}); B.last = h.length ? h[h.length-1] : null; B.sel=null; B.targets=[]; renderBoard(); } });
  bind("bNext", function(){ if (B.game) gotoPly(B.idx + 1); });
  bind("bEnd", function(){ if (B.game) gotoPly(9999); });
  bind("bFlip", function(){ B.flipped = !B.flipped; renderBoard(); });
  bind("bClear", function(){ B.marks = {}; B.arrows = []; B.caption = ""; renderBoard(); });
  bind("bReset", resetFree);
  bind("bMark", function(){ B.markMode = !B.markMode; this.setAttribute("aria-pressed", String(B.markMode)); B.sel = null; B.targets = []; renderBoard(); });
  bind("bAsk", function(){
    if (!boardOK()) return;
    var marks = Object.keys(B.marks).join(", "), arrows = B.arrows.map(function(a){ return a[0] + "-" + a[1]; }).join(", ");
    var gm = B.game ? " This is from my game " + B.game[0] + " (" + gameLabel(B.game) + "), after ply " + B.idx + "." : "";
    ask("Look at the position on my board. FEN: " + B.chess.fen() + "." + gm + (marks ? " I marked squares: " + marks + "." : "") + (arrows ? " My arrows: " + arrows + "." : "") + " Tell me the idea here for the side to move, then show it on the board with set_board.");
  });
  document.addEventListener("keydown", function(e){
    if (!B.game || /^(TEXTAREA|SELECT|INPUT)$/.test(document.activeElement && document.activeElement.tagName)) return;
    if (e.key === "ArrowRight") { gotoPly(B.idx + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { gotoPly(B.idx - 1); e.preventDefault(); }
  });

  TOOLS.push({name:"set_board", description:"Show an idea on Mike's chess board. Give gameId and ply to jump to a position in one of his games (ply 0 is the start, ply 1 is after White's first move), or fen for any position. Add highlights (squares to ring) and arrows ([from, to] pairs) to point at the idea, and a caption of at most 20 words. Squares are like e4.",
    inputSchema:{type:"object",properties:{gameId:{type:"string"},ply:{type:"number"},fen:{type:"string"},highlights:{type:"array",items:{type:"string"}},arrows:{type:"array",items:{type:"array",items:{type:"string"}}},caption:{type:"string"}}},
    execute:function(a){
      a = a || {}; if (!boardOK()) return {error:"board unavailable"};
      if (a.gameId) { var g = GAMES.find(function(x){ return x[0] === a.gameId; }); if (!g) return {error:"unknown gameId"}; loadGame(g, a.ply || 0); }
      else if (a.fen) { var t = new Chess(); if (!t.load(a.fen)) return {error:"invalid fen"}; B.game = null; B.flag = -1; B.chess = t; B.last = null; B.sel = null; B.targets = []; }
      B.marks = {}; B.arrows = [];
      (a.highlights || []).forEach(function(q){ if (SQRE.test(q)) B.marks[q] = 1; });
      (a.arrows || []).forEach(function(p){ if (p && SQRE.test(p[0]) && SQRE.test(p[1])) B.arrows.push([p[0], p[1]]); });
      B.caption = String(a.caption || "").slice(0, 160);
      renderBoard(); return {ok:true, fen:B.chess.fen()};
    }});
  TOOLS.push({name:"get_board", description:"Read what is on Mike's board now: FEN, side to move, marked squares and arrows.",
    inputSchema:{type:"object",properties:{}}, execute:function(){ return boardOK() ? {fen:B.chess.fen(), turn:B.chess.turn()==="w"?"white":"black", highlights:Object.keys(B.marks), arrows:B.arrows, gameId:B.game?B.game[0]:null, ply:B.game?B.idx:null} : {error:"board unavailable"}; }});

  if (boardOK()) { B.chess = new Chess(); renderBoard(); } else { document.querySelector(".bcard").hidden = true; }
'''
# insert board js after gameLabel definition... after the mode setup: before "var chips = document.getElementById"
s=s.replace('  var chips = document.getElementById("chips");', js+'\n  var chips = document.getElementById("chips");',1)
# review button should also load the game onto the board
s=s.replace('''    var g = GAMES.find(function(x){ return x[0]===pick.value; }); if(!g) return;
    ask(''','''    var g = GAMES.find(function(x){ return x[0]===pick.value; }); if(!g) return;
    if (boardOK()) { loadGame(g, g[10] ? (g[2]==="W" ? 2*g[10]-1 : 2*g[10]) : 0); }
    ask(''',1)
# picking a game in the dropdown loads it on the board
s=s.replace('  document.getElementById("reviewBtn")','  pick.addEventListener("change", function(){ var g = GAMES.find(function(x){ return x[0]===pick.value; }); if (g && boardOK()) loadGame(g, 0); });\n  document.getElementById("reviewBtn")',1)
# persona: tell the model about the board
s=s.replace('TOOLS: you can look up','BOARD: Mike has a live board next to this chat. After you explain an idea, call set_board to show it: ring the key squares, draw arrows for the plan, and add a short caption. Use get_board to see what is on his board. TOOLS: you can look up',1)
s=s.replace('Built from 138 of your games, with every move','Built from 138 of your games, with a live board',1)
open('coach.html','w').write(s)

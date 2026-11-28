import re
s=open('coach.html').read()
eng=open('mini_chess.js').read(); sea=open('search.js').read()

# 1. search in main script right after engine
marker='\nvar GAMES='
i=s.index(marker)
s=s[:i]+'\n'+sea+s[i:]
# 2. worker source tag (engine + search + handler)
worker='<script type="text/plain" id="engworker">'+eng+'\n'+sea+'\nonmessage=function(e){postMessage({id:e.data.id,res:rootSearch(e.data.fen,e.data.depth,e.data.rand)});};\n</script>\n'
s=s.replace('<script>\n'+eng,worker+'<script>\n'+eng,1) if ('<script>\n'+eng) in s else s
assert 'id="engworker"' in s

# 3. CSS
css='''.tray{display:flex;align-items:center;gap:6px;min-height:26px;font-size:20px;line-height:1;width:100%;font-family:'Segoe UI Symbol','Noto Sans Symbols 2','DejaVu Sans',serif}
.tray .pc{letter-spacing:-5px;margin-right:2px}
.tray .pc.w{color:var(--bone);-webkit-text-stroke:.7px var(--pitch)}
.tray .pc.b{color:var(--pitch);-webkit-text-stroke:.7px var(--bone)}
.tray .adv{font:500 12px var(--font-m);color:var(--muted);margin-left:auto}
.vs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}
.vs select{padding:7px 8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:13px var(--font-b)}
.vs button{font:500 13px var(--font-b);padding:7px 10px;border-radius:8px;border:1px solid var(--fg);background:transparent;color:var(--fg);cursor:pointer}
.vs button.go{background:var(--fg);color:var(--bg)}
'''
s=s.replace('.bcap{',css+'.bcap{',1)

# 4. HTML: trays + engine controls
s=s.replace('<div class="bwrap"><svg class="board"','<div class="bwrap"><div class="tray" id="trayTop"></div><svg class="board"',1)
s=s.replace('aria-label="Chess board. Click or drag pieces to move them."></svg></div>','aria-label="Chess board. Click or drag pieces to move them."></svg><div class="tray" id="trayBot"></div></div>',1)
s=s.replace('      <div class="bcap" id="bcap" aria-live="polite"></div>','''      <div class="vs" id="vs">
        <select id="vsLevel" aria-label="Engine strength"><option value="1">Easy</option><option value="2" selected>Medium</option><option value="3">Hard</option><option value="4">Max</option></select>
        <select id="vsSide" aria-label="Your side"><option value="auto">I play: side to move</option><option value="w">I play White</option><option value="b">I play Black</option></select>
        <button type="button" class="go" id="vsNew">New game vs engine</button>
        <button type="button" id="vsHere">Play from here</button>
        <button type="button" id="vsStop" hidden>Stop engine game</button>
      </div>
      <div class="bcap" id="bcap" aria-live="polite"></div>''',1)

# 5. JS
js=r'''
  /* ---------- captures + engine ---------- */
  var START_COUNT = {p:8,n:2,b:2,r:2,q:1}, PVAL = {p:1,n:3,b:3,r:5,q:9};
  var LEVELS = {1:{depth:1,rand:140,name:"Easy"},2:{depth:2,rand:30,name:"Medium"},3:{depth:3,rand:0,name:"Hard"},4:{depth:4,rand:0,name:"Max"}};
  var trayTop = document.getElementById("trayTop"), trayBot = document.getElementById("trayBot");
  B.vs = null;
  function capturedBy(side){            // pieces of the other colour that `side` has taken
    var other = side === "w" ? "b" : "w", cnt = {p:0,n:0,b:0,r:0,q:0}, i;
    for (i = 0; i < 64; i++) { var p = B.chess.get(FILES[i%8] + (Math.floor(i/8)+1)); if (p && p.color === other && cnt[p.type] !== undefined) cnt[p.type]++; }
    var out = [], score = 0;
    "qrbnp".split("").forEach(function(t){ var miss = Math.max(0, START_COUNT[t] - cnt[t]); for (var k = 0; k < miss; k++) { out.push(t); score += PVAL[t]; } });
    return {list: out, score: score};
  }
  function drawTray(el, side, adv){
    el.textContent = "";
    var cb = capturedBy(side), other = side === "w" ? "b" : "w";
    var sp = document.createElement("span"); sp.className = "pc " + other; sp.textContent = cb.list.map(function(t){ return GLYPH[t]; }).join("");
    sp.setAttribute("aria-label", (side === "w" ? "White" : "Black") + " has captured " + (cb.list.length || "no") + " pieces");
    el.appendChild(sp);
    if (adv > 0) { var a = document.createElement("span"); a.className = "adv"; a.textContent = "+" + adv; el.appendChild(a); }
  }
  var _render = renderBoard;
  renderBoard = function(){
    _render();
    if (!boardOK()) return;
    var wc = capturedBy("w"), bc = capturedBy("b"), diff = wc.score - bc.score;
    var bottom = B.flipped ? "b" : "w", top = B.flipped ? "w" : "b";
    drawTray(trayBot, bottom, bottom === "w" ? Math.max(0, diff) : Math.max(0, -diff));
    drawTray(trayTop, top, top === "w" ? Math.max(0, diff) : Math.max(0, -diff));
    if (B.last && B.last.captured) { var xy = sqXY(B.last.to); mk("rect",{x:xy[0]+2,y:xy[1]+2,width:SQ-4,height:SQ-4,fill:"none",stroke:"var(--signal)","stroke-width":"3","stroke-dasharray":"6 4",rx:"4","pointer-events":"none"},boardEl); }
  };

  var worker = null, workerFailed = false, reqId = 0, pending = {};
  function getWorker(){
    if (worker || workerFailed) return worker;
    try {
      var src = document.getElementById("engworker").textContent;
      worker = new Worker(URL.createObjectURL(new Blob([src], {type:"text/javascript"})));
      worker.onmessage = function(e){ var f = pending[e.data.id]; if (f) { delete pending[e.data.id]; f(e.data.res); } };
      worker.onerror = function(){ workerFailed = true; worker = null; Object.keys(pending).forEach(function(k){ var f = pending[k]; delete pending[k]; f(undefined); }); };
    } catch (e) { workerFailed = true; worker = null; }
    return worker;
  }
  function engineSearch(fen, depth, rand){
    return new Promise(function(resolve){
      var w = getWorker();
      function sync(){ setTimeout(function(){ try { resolve(rootSearch(fen, depth, rand)); } catch (e) { resolve(null); } }, 30); }
      if (!w) return sync();
      var id = ++reqId;
      pending[id] = function(res){ if (res === undefined) sync(); else resolve(res); };
      w.postMessage({id:id, fen:fen, depth:depth, rand:rand});
    });
  }
  function gameStatus(){
    if (B.chess.moves().length) return null;
    if (B.chess.in_check()) return "Checkmate. " + (B.chess.turn() === "w" ? "Black" : "White") + " wins.";
    return "Stalemate. Draw.";
  }
  function vsText(){
    if (!B.vs) return "";
    var st = gameStatus(); if (st) return st;
    return B.vs.thinking ? "Engine (" + B.vs.name + ") is thinking…" : "Your move vs " + B.vs.name + " engine.";
  }
  var _caption = updateCaption;
  updateCaption = function(){
    _caption();
    if (B.vs) { var m = vsText(); bcap.insertBefore(document.createElement("br"), bcap.firstChild.nextSibling); var sp = document.createElement("b"); sp.style.color = "var(--fg)"; sp.textContent = m; bcap.insertBefore(sp, bcap.firstChild.nextSibling.nextSibling); }
  };
  function maybeEngine(){
    if (!B.vs || B.vs.thinking) return;
    if (gameStatus()) { B.vs.over = true; renderBoard(); return; }
    if (B.chess.turn() === B.vs.user) { renderBoard(); return; }
    B.vs.thinking = true; B.sel = null; B.targets = []; renderBoard();
    var vs = B.vs, fen = B.chess.fen();
    engineSearch(fen, vs.depth, vs.rand).then(function(r){
      if (B.vs !== vs) return;
      vs.thinking = false;
      if (r && B.chess.fen() === fen) { var m = B.chess.move({from:r.from, to:r.to, promotion:r.promotion}); if (m) B.last = m; }
      renderBoard();
    });
  }
  var _tryMove = tryMove;
  tryMove = function(from, to){ var ok = _tryMove(from, to); if (ok && B.vs) setTimeout(maybeEngine, 40); return ok; };
  var _selectSq = selectSq;
  selectSq = function(sq){ if (B.vs && (B.vs.thinking || B.chess.turn() !== B.vs.user || gameStatus())) { B.sel = null; B.targets = []; return; } _selectSq(sq); };

  var vsLevel = document.getElementById("vsLevel"), vsSide = document.getElementById("vsSide"), vsStop = document.getElementById("vsStop");
  function startVs(fromHere){
    if (!boardOK()) return;
    if (!fromHere) { B.chess = new Chess(); B.last = null; }
    B.game = null; B.flag = -1; B.marks = {}; B.arrows = []; B.caption = ""; B.sel = null; B.targets = [];
    var lv = LEVELS[vsLevel.value] || LEVELS[2], user = vsSide.value === "auto" ? B.chess.turn() : vsSide.value;
    B.vs = {user:user, depth:lv.depth, rand:lv.rand, name:lv.name, thinking:false};
    B.flipped = user === "b"; vsStop.hidden = false; renderBoard(); maybeEngine();
  }
  function stopVs(){ if (B.vs) B.vs.thinking = false; B.vs = null; vsStop.hidden = true; renderBoard(); }
  bind("vsNew", function(){ startVs(false); });
  bind("vsHere", function(){ startVs(true); });
  bind("vsStop", stopVs);
  // take back: in an engine game undo your move and the engine's reply
  bind("bPrev", function(){
    if (!B.vs) return;
    if (B.vs.thinking) return;
    B.chess.undo(); if (B.chess.turn() !== B.vs.user) B.chess.undo();
    var h = B.chess.history({verbose:true}); B.last = h.length ? h[h.length-1] : null; B.sel = null; B.targets = []; renderBoard(); maybeEngine();
  });
  var _resetFree = resetFree;
  resetFree = function(){ if (B.vs) { B.vs = null; vsStop.hidden = true; } _resetFree(); };
  var _loadGame = loadGame;
  loadGame = function(g, ply){ if (B.vs) { B.vs = null; vsStop.hidden = true; } _loadGame(g, ply); };

  TOOLS.push({name:"analyze_position", description:"Run Mike's built-in shallow engine on a position (default: the board now). It is a depth-limited material engine, NOT Stockfish: use it to check tactics a few moves deep and say so. Returns the best move in SAN, a score in pawns for the side to move (large values mean a forced mate), and two alternatives.",
    inputSchema:{type:"object",properties:{fen:{type:"string"},depth:{type:"number",description:"1 to 4, default 3"}}},
    execute:function(a){ a = a || {}; if (!boardOK()) return Promise.resolve({error:"board unavailable"});
      var fen = a.fen || B.chess.fen(), t = new Chess(); if (!t.load(fen)) return Promise.resolve({error:"invalid fen"});
      var d = Math.max(1, Math.min(4, Math.round(a.depth || 3)));
      return engineSearch(fen, d, 0).then(function(r){
        if (!r) return {result:"no legal moves", inCheck:t.in_check()};
        function san(x){ var c = new Chess(fen), m = c.move({from:x.from, to:x.to, promotion:x.promotion}); return m ? m.san : x.from + x.to; }
        var mate = Math.abs(r.score) > 90000;
        return {depth:d, bestMove:san(r.best), scorePawns: mate ? null : Math.round(r.score) / 100, forcedMate: mate ? (r.score > 0 ? "side to move mates" : "side to move gets mated") : null, alternatives:r.top.slice(1).map(function(x){ return {move:san(x), scorePawns:Math.abs(x.score) > 90000 ? null : Math.round(x.score) / 100}; }), note:"shallow material engine, not Stockfish"};
      }); }});
'''
s=s.replace('\n  var chips = document.getElementById("chips");', js+'\n  var chips = document.getElementById("chips");',1)
s=s.replace('Use get_board to see what is on his board.','Use get_board to see what is on his board, and analyze_position to check tactics: it is a shallow home-made material engine (not Stockfish), so call its output "shallow engine" and do not present it as a full evaluation.',1)
open('coach.html','w').write(s)
open('test_page.html','w').write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style></head><body>'+s+'</body></html>')

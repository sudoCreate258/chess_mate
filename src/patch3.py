import re
s=open('coach.html').read()
M=open('mirror.json').read(); L=open('lap.json').read()
s=s.replace('var BOOK=','var MIRROR='+M+';\nvar LAP='+L+';\nvar BOOK=',1)
s=s.replace('<option value="5">Rival: your top opponents</option>','<option value="5">Rival: your top opponents</option><option value="6">Victory lap: players you beat</option><option value="7">Mirror: your best</option><option value="8">Mirror: your average</option><option value="9">Mirror: your worst</option>',1)
s=s.replace('5:{depth:3,rand:25,name:"Rival",book:true}};','5:{depth:3,rand:25,name:"Rival",book:"rival"},6:{depth:2,rand:90,name:"Victory lap",book:"lap"},7:{depth:3,rand:15,name:"Mirror: best you",book:"best"},8:{depth:2,rand:50,name:"Mirror: average you",book:"avg"},9:{depth:1,rand:220,name:"Mirror: worst you",book:"worst"}};',1)
s=s.replace('book:!!lv.book, thinking:false, booked:false};','book:lv.book||null, thinking:false, booked:false};',1)
# note text
s=s.replace('(B.vs.booked ? " Opponent played a move from your strongest opponents\' games." : "")','(B.vs.booked ? (B.vs.book === "rival" ? " Move from your strongest opponents\' games." : B.vs.book === "lap" ? " Move from a player you beat." : " Move from your own games.") : "")',1)
# generalized book lookup
a=s.index('    if (vs.book) {\n      var ent = BOOK[')
b=s.index('      vs.booked = false;\n    }\n',a)+len('      vs.booked = false;\n    }\n')
new='''    if (vs.book) {
      var bkey = fen.split(" ").slice(0, 3).join(" "), ent = null;
      if (vs.book === "rival") ent = BOOK[bkey];
      else if (vs.book === "lap") ent = LAP[bkey];
      else if (MIRROR[bkey]) ent = MIRROR[bkey].map(function(e){ var w = vs.book === "best" ? e[1] : vs.book === "worst" ? e[2] : e[1] + e[2]; return [e[0], w]; }).filter(function(e){ return e[1] > 0; });
      if (ent && ent.length) {
        var tot = ent.reduce(function(a, e){ return a + e[1]; }, 0), pick = Math.random() * tot, chosen = ent[0][0];
        for (var bi = 0; bi < ent.length; bi++) { pick -= ent[bi][1]; if (pick <= 0) { chosen = ent[bi][0]; break; } }
        var bm = B.chess.move({from:chosen.slice(0, 2), to:chosen.slice(2, 4), promotion:chosen.length > 4 ? chosen[4] : undefined});
        if (bm) { B.last = bm; vs.thinking = false; vs.booked = true; setTimeout(function(){ renderBoard(); }, 350); return; }
      }
      vs.booked = false;
    }
'''
s=s[:a]+new+s[b:]
# mirror study panel markup
s=s.replace('      <div class="bcap" id="bcap" aria-live="polite"></div>','      <div class="bcap" id="bcap" aria-live="polite"></div>\n      <div class="mirror" id="mirror" aria-live="polite"></div>',1)
css='''.mirror{width:100%;max-width:440px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:13px}
.mirror h3{font:500 12px var(--font-d);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 6px}
.mirror .row{display:flex;gap:8px;align-items:center;padding:4px 0;border-top:1px solid var(--line)}
.mirror .row:first-of-type{border-top:0}
.mirror .mv{font:500 13px var(--font-m);min-width:3.4em}
.mirror .rec{color:var(--muted);flex:1}
.mirror .rec b.w{color:var(--good);font-weight:500}.mirror .rec b.l{color:var(--signal);font-weight:500}
.mirror button{font:500 12px var(--font-b);padding:4px 8px;border-radius:6px;border:1px solid var(--line);background:transparent;color:var(--fg);cursor:pointer}
'''
s=s.replace('.bcap{',css+'.bcap{',1)
js=r'''
  /* ---------- mirror study panel ---------- */
  var mirrorEl = document.getElementById("mirror");
  function posKey(){ return B.chess.fen().split(" ").slice(0, 3).join(" "); }
  function sanFor(fen, u){ try { var c = new Chess(fen), m = c.move({from:u.slice(0, 2), to:u.slice(2, 4), promotion:u.length > 4 ? u[4] : undefined}); return m ? m.san : u; } catch (e) { return u; } }
  function openMirrorGame(id, key){
    var g = GAMES.find(function(x){ return x[0] === id; }); if (!g) return;
    var c = new Chess(), sans = g[12].split(" "), at = 0;
    for (var i = 0; i < sans.length; i++) { if (c.fen().split(" ").slice(0, 3).join(" ") === key) { at = i; break; } if (!c.move(sans[i])) break; }
    if (B.vs) { B.vs = null; vsStop.hidden = true; }
    loadGame(g, at);
  }
  function renderMirror(){
    if (!boardOK() || !mirrorEl) return;
    mirrorEl.textContent = "";
    var h = document.createElement("h3"); h.textContent = "Mirror: what you played here"; mirrorEl.appendChild(h);
    var key = posKey(), ent = MIRROR[key], fen = B.chess.fen();
    if (!ent) { var n = document.createElement("div"); n.className = "rec"; n.style.color = "var(--muted)"; n.textContent = "No game of yours has reached this position yet. Step through a game or play from the start."; mirrorEl.appendChild(n); return; }
    ent.slice().sort(function(a, b){ return (b[1] + b[2]) - (a[1] + a[2]); }).slice(0, 5).forEach(function(e){
      var row = document.createElement("div"); row.className = "row";
      var mv = document.createElement("span"); mv.className = "mv"; mv.textContent = sanFor(fen, e[0]);
      var rec = document.createElement("span"); rec.className = "rec";
      rec.appendChild(document.createTextNode((e[1] + e[2]) + (e[1] + e[2] === 1 ? " game · " : " games · ")));
      var w = document.createElement("b"); w.className = "w"; w.textContent = e[1] + "W"; var l = document.createElement("b"); l.className = "l"; l.textContent = e[2] + "L";
      rec.appendChild(w); rec.appendChild(document.createTextNode(" ")); rec.appendChild(l);
      var btn = document.createElement("button"); btn.type = "button"; btn.textContent = "Open game"; btn.addEventListener("click", function(){ openMirrorGame(e[3][0], key); });
      row.appendChild(mv); row.appendChild(rec); row.appendChild(btn); mirrorEl.appendChild(row);
    });
  }
  var _render2 = renderBoard;
  renderBoard = function(){ _render2(); renderMirror(); };
  renderBoard();
'''
s=s.replace('\n  var chips = document.getElementById("chips");', js+'\n  var chips = document.getElementById("chips");',1)
s=s.replace('Use get_board to see what is on his board,','Use get_board to see what is on his board (the page also shows, for any position, which moves he has played there in his own games and how they scored),',1)
open('coach.html','w').write(s)
open('test_page.html','w').write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style></head><body>'+s+'</body></html>')

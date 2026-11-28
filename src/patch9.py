import json
p='coach.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
# TL;DR persona
rep('Keep replies under 140 words unless he asks for more."','DEFAULT FORMAT: TL;DR only. At most 2 short lines, under 45 words, answer or next action first, no preamble and no recap. Give context, data and reasoning only when he asks for it (the page has a More button that asks you for it, and then you may use up to 160 words). When a board picture helps, still use set_board and keep the caption short."')
# More button
rep('''d.appendChild(document.createElement("br")); d.appendChild(lb); }''','''d.appendChild(document.createElement("br")); d.appendChild(lb); }
    if (role !== "me" && text && text.length > 20) { var mb = document.createElement("button"); mb.type = "button"; mb.className = "listen"; mb.textContent = "More"; mb.addEventListener("click", function(){ mb.disabled = true; ask("More: give the context, the data and the reasoning behind that.", "More"); }); d.appendChild(mb); }''')
# opening mode
rep('<option value="prophy">','<option value="opening">Opening drill: your repertoire</option><option value="prophy">')
rep('var SGN = {tempo:','var SGN = {opening:"Opening drill", tempo:')
rep('if (SG.mode === "prophy") { sgProphyStart();','if (SG.mode === "opening") { sgOpenStart(); sgStatLine(); return; }\n    if (SG.mode === "prophy") { sgProphyStart();')
rep('''    if (SG.mode === "prophy") return sgProphyClick(s);''','''    if (SG.mode === "prophy") return sgProphyClick(s);
    if (SG.mode === "opening") return sgOpenClick(s);''')
rep('sgMode.value; SG.streak = 0; sgNew();','sgMode.value; SG.streak = 0; sgNew();')
rep('(SG.mode === "blindplay" || SG.mode === "prophy" ? sgMsg.textContent : "")','(SG.mode === "blindplay" || SG.mode === "prophy" || SG.mode === "opening" ? sgMsg.textContent : "")')
rep('var q = SG.q; if (!q || (q.done && SG.mode !== "prophy")) return;','var q = SG.q; if (!q || (q.done && SG.mode !== "prophy" && SG.mode !== "opening")) return;')
rep('var q = SG.q; if (!q || q.done) return;\n    if (q.stage === 1) {','var q = SG.q; if (!q || q.done) return;\n    if (q.stage === 1) {') if False else None
code = r'''
  // Opening drill: play your own repertoire; opponents answer as they have in your games
  var REP = __REP__;
  function repKey(c){ return c.fen().split(" ").slice(0, 3).join(" "); }
  function sgOpenStart(){
    SG.q = null; sgAns.innerHTML = ""; sgQ.textContent = "Which side?"; sgSay("You play your usual lines. Opponents reply from your own games (138 of them). This trains consistency with your repertoire, not theory.");
    sgBtn("White", function(){ sgOpenGo("w"); }); sgBtn("Black", function(){ sgOpenGo("b"); }); sgBtn("Surprise me", function(){ sgOpenGo(Math.random() < .5 ? "w" : "b"); });
  }
  function sgOpenGo(col){
    sgAns.innerHTML = ""; var c = new Chess(); SG.q = {col:col, c:c, sel:null, done:false, usual:0, other:0, moves:0, over:false}; sgOpenTurn();
  }
  function sgOpenDraw(hl){ var q = SG.q; sgDraw({labels:sgLab.checked, chess:q.c, flipped:q.col === "b", hl:hl || null}); }
  function sgOpenTurn(){
    var q = SG.q; if (q.over) return; sgOpenDraw(q.lastHl);
    if (q.c.turn() !== q.col) {
      var ent = REP[q.col][repKey(q.c)];
      if (!ent) return sgOpenEnd("The game has left your records. You are on your own from here.");
      var tot = 0; ent.forEach(function(e){ tot += e[2]; }); var r = Math.random() * tot, pick = ent[0]; for (var i = 0; i < ent.length; i++) { r -= ent[i][2]; if (r <= 0) { pick = ent[i]; break; } }
      var m = q.c.move({from:pick[0].slice(0, 2), to:pick[0].slice(2, 4), promotion:pick[0][4]}); q.lastHl = {}; q.lastHl[pick[0].slice(0, 2)] = "var(--hl)"; q.lastHl[pick[0].slice(2, 4)] = "var(--hl)";
      sgOpenDraw(q.lastHl); sgQ.textContent = "Opponent: " + (m ? m.san : "?") + "  (" + pick[2] + "× in your games)";
      if (!q.c.moves().length) return sgOpenEnd("Game over."); q.t0 = Date.now(); return;
    }
    q.t0 = Date.now(); sgQ.textContent = "Your move as " + (q.col === "w" ? "White" : "Black") + ". Click a piece, then its square.";
  }
  function sgOpenClick(s){
    var q = SG.q; if (!q || q.over || q.c.turn() !== q.col) return;
    if (!q.sel) { var pc = q.c.get(s); if (pc && pc.color === q.col) { q.sel = s; var h = {}; h[s] = "var(--brass)"; sgOpenDraw(h); } return; }
    var key = repKey(q.c), ent = REP[q.col][key] || [], from = q.sel; q.sel = null;
    var m = q.c.move({from:from, to:s, promotion:"q"}); if (!m) { sgOpenDraw(q.lastHl); sgSay("Not legal.", "bad"); return; }
    var uci = from + s + (m.promotion || ""), mine = null; ent.forEach(function(e){ if (e[0] === uci) mine = e; });
    var top = null; ent.forEach(function(e){ if (top === null && e[2] >= 1) top = e; });
    q.moves++; var ms = Date.now() - q.t0;
    if (!ent.length) { sgSay(m.san + ": you have never been in this position. No record to compare.", ""); return sgOpenEnd("New territory."); }
    var line;
    if (mine && top && mine[0] === top[0]) { q.usual++; sgRec("opening", true, ms); line = m.san + ": your usual here (" + mine[2] + "×, " + mine[3] + " wins)."; }
    else if (mine) { q.other++; sgRec("opening", true, ms); line = m.san + ": played before (" + mine[2] + "×, " + mine[3] + " wins). Your most played is " + top[1] + " (" + top[2] + "×, " + top[3] + " wins)."; }
    else { q.other++; sgRec("opening", false, ms); line = m.san + ": not in your games. Your usual is " + top[1] + " (" + top[2] + "×, " + top[3] + " wins)."; }
    sgSay(line, mine ? "good" : "bad"); q.lastHl = {}; q.lastHl[from] = "var(--hl)"; q.lastHl[s] = "var(--hl)";
    if (!q.c.moves().length) return sgOpenEnd("Game over."); setTimeout(sgOpenTurn, 450);
  }
  function sgOpenEnd(why){
    var q = SG.q; q.over = true; sgOpenDraw(q.lastHl); sgAns.innerHTML = "";
    sgQ.textContent = why + " Your moves: " + q.usual + " usual, " + q.other + " other."; sgBtn("Another line", sgOpenStart, "go"); sgBtn("Ask the coach about this", function(){ ask("I just drilled my opening as " + (q.col === "w" ? "White" : "Black") + ". Position: " + q.c.fen() + ". What should I take from this line? TL;DR."); }); 
  }
'''
rep('  function openSight(){', code.replace('__REP__',open('rep.json').read())+'\n  function openSight(){')
open(p,'w').write(s)

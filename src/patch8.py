p='coach.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# modes
rep('<option value="route">Knight route</option>','<option value="tempo">Tempo ladder (timed)</option><option value="route">Knight route</option><option value="prophy">Prophylaxis: what does he want?</option>')
rep('<label class="sgopt"><input type="checkbox" id="sgLab" checked> labels</label>','<label class="sgopt"><input type="checkbox" id="sgLab" checked> labels</label><label class="sgopt"><input type="checkbox" id="sgVoice"> hear me</label>')
rep('var SGN = {colour:"Square colour",','var SGN = {tempo:"Tempo ladder", prophy:"Prophylaxis", colour:"Square colour",')
rep('sgFlip = document.getElementById("sgFlip"),','sgFlip = document.getElementById("sgFlip"), sgVoice = document.getElementById("sgVoice"),')
# sgNew: tempo
rep('''    var m = SG.mode; sgAns.innerHTML = ""; sgMsg.textContent = ""; sgQ.textContent = ""; SG.t0 = Date.now(); SG.q = null; sgBoardEl.hidden = true;''',
'''    var m = SG.mode; sgAns.innerHTML = ""; sgMsg.textContent = ""; sgQ.textContent = ""; SG.t0 = Date.now(); SG.q = null; sgBoardEl.hidden = true;
    if (m === "tempo") { m = Math.random() < .5 ? "colour" : "yesno"; SG.tempo = true; sgSay("Target " + (sgTarget() / 1000).toFixed(1) + "s · level " + (SG.store.tl || 1)); } else SG.tempo = false;
    if (SG.mode === "prophy") { sgProphyStart(); sgStatLine(); return; }''')
rep('''    if (m === "colour") {
      var s = randSq(); SG.q''','''    if (m === "colour") {
      var s = randSq(); SG.q''')
# answers
rep('''var ms = Date.now() - SG.t0, ok = light === isLight(SG.q.s);
    sgRec("colour", ok, ms);''','''var ms = Date.now() - SG.t0, ok = light === isLight(SG.q.s), fast = !SG.tempo || ms <= sgTarget();
    sgRec(SG.tempo ? "tempo" : "colour", ok && fast, ms); sgTempoLevel(ok && fast);''')
rep('''ok ? "Right · " + (ms / 1000).toFixed(1) + "s" : SG.q.s + " is "''','''ok ? (fast ? "Right · " : "Right but over target · ") + (ms / 1000).toFixed(1) + "s" : SG.q.s + " is "''')
rep('''var ms = Date.now() - SG.t0, ok = v === SG.q.ans;
    sgRec("yesno", ok, ms); sgSay(ok ? "Right · " + (ms / 1000).toFixed(1) + "s"''','''var ms = Date.now() - SG.t0, ok = v === SG.q.ans, fast = !SG.tempo || ms <= sgTarget();
    sgRec(SG.tempo ? "tempo" : "yesno", ok && fast, ms); sgTempoLevel(ok && fast); sgSay(ok ? (fast ? "Right · " : "Right but over target · ") + (ms / 1000).toFixed(1) + "s"''')
# engine reply announced
rep('''b.busy = false; if (r) b.c.move({from:r.from, to:r.to, promotion:r.promotion});
      if (!b.c.moves().length) return sgBlindEnd(); sgRenderBlind();''','''b.busy = false; var em = r ? b.c.move({from:r.from, to:r.to, promotion:r.promotion}) : null; b.last = em ? em.san : "";
      if (!b.c.moves().length) return sgBlindEnd(); sgRenderBlind(); sgQ.textContent = "Engine plays " + b.last + ". Your move.";''')
rep('''    var mv = b.c.history(), out = [];''','''    var mv = b.c.history(), out = [];''')
extra = r'''
  function sgTarget(){ return [4000, 4000, 3000, 2500, 2000, 1500, 1200, 1000][Math.min(7, SG.store.tl || 1)]; }
  var tHit = 0, tMiss = 0;
  function sgTempoLevel(good){
    if (!SG.tempo) return; var l = SG.store.tl || 1;
    if (good) { tHit++; tMiss = 0; if (tHit >= 5 && l < 7) { SG.store.tl = l + 1; tHit = 0; } } else { tMiss++; tHit = 0; if (tMiss >= 2 && l > 1) { SG.store.tl = l - 1; tMiss = 0; } }
    sgSave();
  }
  // Prophylaxis: pass the move, ask what the opponent wants, then find a move that reduces it
  function passFen(fen){ var f = fen.split(" "); f[1] = f[1] === "w" ? "b" : "w"; f[3] = "-"; return f.join(" "); }
  function sgProphyStart(){
    var lvl = SG.store.pl || 1, gap = [0, 200, 100, 40][lvl], tries = 0; sgQ.textContent = "Setting up a position…";
    (function tryOne(){
      if (tries++ > 12) { sgSay("Could not find a position at this level; try again.", "bad"); sgAns.innerHTML = ""; sgAfter(); return; }
      var pz = PUZZLES[rnd(PUZZLES.length)], c = new Chess(pz.fen); if (c.in_check()) return tryOne();
      var pf = passFen(pz.fen), pc = new Chess(pf); if (!pc.moves().length) return tryOne();
      engineAll(pf, 2).then(function(all){
        if (!all || !all.length) return tryOne();
        var top = all[0], second = all[1] ? all[1].score : top.score - 999;
        if (Math.abs(top.score) > 5000 || top.score - second < gap || (lvl === 1 && top.score < 150) || (lvl > 1 && top.score < 40)) return tryOne();
        SG.q = {fen:pz.fen, pf:pf, top:top, side:pz.side, stage:1, c:c, lvl:lvl}; SG.t0 = Date.now();
        sgQ.textContent = (pz.side === "w" ? "White" : "Black") + " to move. If you could pass, where would the opponent go? Click the destination square.";
        sgAns.innerHTML = ""; sgDraw({labels:sgLab.checked, chess:c, flipped:pz.side === "b"});
      });
    })();
  }
  function sgProphyClick(s){
    var q = SG.q; if (!q || q.done) return;
    if (q.stage === 1) {
      var ok = s === q.top.to, hl = {}; hl[q.top.from] = "var(--brass)"; hl[q.top.to] = ok ? "var(--good)" : "var(--signal)"; if (!ok) hl[s] = "var(--signal)";
      sgRec("prophy", ok, Date.now() - SG.t0); sgDraw({labels:true, chess:q.c, flipped:q.side === "b", hl:hl});
      var pc2 = new Chess(q.pf), mv = pc2.move({from:q.top.from, to:q.top.to, promotion:q.top.promotion});
      sgSay((ok ? "Yes. " : "The engine's choice was ") + (mv ? mv.san : "") + " (" + q.top.from + "→" + q.top.to + ", shallow engine). Now play a move that takes it away: click your piece, then its square.", ok ? "good" : "bad");
      q.stage = 2; q.sel = null; q.base = q.top.score;
    } else if (q.stage === 2) {
      if (!q.sel) { var pcs = q.c.get(s); if (pcs && pcs.color === q.side) { q.sel = s; var h = {}; h[s] = "var(--brass)"; sgDraw({labels:true, chess:q.c, flipped:q.side === "b", hl:h}); } return; }
      var m = q.c.move({from:q.sel, to:s, promotion:"q"});
      if (!m) { q.sel = null; sgDraw({labels:true, chess:q.c, flipped:q.side === "b"}); sgSay("Not legal. Pick the piece again.", "bad"); return; }
      q.done = true; var after = q.c.fen(); sgSay("Checking " + m.san + "…");
      engineAll(after, 2).then(function(all2){
        var t2 = all2 && all2.length ? all2[0].score : -99999, drop = q.base - t2, ok2 = drop >= 50;
        sgRec("prophy2", ok2, 0);
        if (ok2) { var l = SG.store.pl || 1; sgPro = (sgPro || 0) + 1; if (sgPro >= 3 && l < 3) { SG.store.pl = l + 1; sgPro = 0; sgSave(); } }
        else { sgPro = 0; }
        sgDraw({labels:true, chess:q.c, flipped:q.side === "b"});
        sgSay(m.san + (ok2 ? " cuts his best option by about " + (drop / 100).toFixed(1) + " pawns. Prophylaxis." : " leaves his best option within " + (Math.max(0, drop) / 100).toFixed(1) + " pawns of before. Look again at what he wants.") + " (depth-2 engine; a rough check, not a verdict.)", ok2 ? "good" : "bad");
        sgAns.innerHTML = ""; sgAfter();
      });
    }
  }
  var sgPro = 0;
  // hear the drills
  var sgLast = "";
  function sgHear(){
    if (!sgVoice.checked || sg.hidden) return; var t = (sgQ.textContent + ". " + (SG.mode === "blindplay" || SG.mode === "prophy" ? sgMsg.textContent : "")).trim();
    if (t === sgLast) return; sgLast = t; speak(t.replace(/\.\s*\.$/, "."));
  }
  new MutationObserver(function(){ setTimeout(sgHear, 50); }).observe(sgQ, {childList:true, characterData:true, subtree:true});
  new MutationObserver(function(){ setTimeout(sgHear, 50); }).observe(sgMsg, {childList:true, characterData:true, subtree:true});
  sgVoice.addEventListener("change", function(){ try { localStorage.setItem("twincoach-sgvoice", sgVoice.checked ? "1" : "0"); } catch (e) {} sgLast = ""; if (sgVoice.checked) sgHear(); else stopSpeaking(); });
  try { sgVoice.checked = localStorage.getItem("twincoach-sgvoice") === "1"; } catch (e) {}
'''
rep('  function openSight(){', extra+'  function openSight(){')
rep('''  function sgClick(s){
    var q = SG.q; if (!q || q.done) return;''','''  function sgClick(s){
    var q = SG.q; if (!q || (q.done && SG.mode !== "prophy")) return;
    if (SG.mode === "prophy") return sgProphyClick(s);''')
open(p,'w').write(s)

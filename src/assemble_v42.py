h=open('coach_v39.html').read()
def rep(a,b,cnt=1):
    global h
    assert h.count(a)==cnt,(h.count(a),a[:70])
    h=h.replace(a,b)
rep('if (window.__goPage) window.__goPage(0); q.focus();','if (window.__goPage) window.__goPage(1); q.focus();')
rep('setTimeout(function(){ window.__goPage(0); }, 250); } return r; }; }','setTimeout(function(){ if (window.__onCoachPage && window.__onCoachPage()) window.__boardHint(); else window.__goPage(0); }, 250); } return r; }; }')
rep('    // ---- wandering along the bottom bar, never over the game\n','    window.__avSay = function(t, ms){ say(cast[0], t, ms); };\n    window.__fanKit = {cast:cast, say:say, place:place, loyal:loyal, face:face};\n    // ---- wandering along the bottom bar, never over the game\n')
rep('      out.push("Worst-piece rule: no attack until your worst piece has a job.");','      var fo = window.__focus && window.__focus()[0]; if (fo) out.push("Current focus: " + fo.t + (fo.k ? " (" + fo.h.slice(-10).reduce(function(s, v){ return s + v; }, 0) + " of the last " + Math.min(10, fo.h.length) + " right; 8 of 10 retires it)." : ". Tell me when it is mastered."));\n      out.push("Worst-piece rule: no attack until your worst piece has a job.");')
# fans: delegate to the new colour-based logic
rep('var lc = leadChange(ws); react(who, d, lc);','var lc = leadChange(ws); if (window.__fans2) window.__fans2.ply(who, d, ws, n); else react(who, d, lc);')
rep('      var vs = B.vs; if (!vs || endDone === vs) return; endDone = vs; endTime = Date.now();','      var vs = B.vs; if (!vs || endDone === vs) return; endDone = vs; endTime = Date.now(); if (window.__fans2) { window.__fans2.end(st); return; }')
# block29: today's task export and focus-first pick
rep('      if (hol && !skip) return {id:hol[2], arg:hol[3], hol:hol};','      if (hol && !skip) return {id:hol[2], arg:hol[3], hol:hol};\n      var ft = !skip && window.__focusTask && window.__focusTask(); if (ft) return ft;')
rep('    function runTask(t){','    window.__todayTask = function(){ var t = pick(), T = TASKS[t.id]; return T ? {id:t.id, name:T[0], run:function(){ runTask(t); }} : null; };\n    function runTask(t){')
# blind replay: the forward button was appended to the end of a long scrolling row
rep('if (b.qi < 3) { sgBtn("Next square", sgReplayAsk, "go"); sgAnswerLock(); }','if (b.qi < 3) { sgAns.innerHTML = ""; sgBtn("Next square", sgReplayAsk, "go"); }')
# the greeting is replaced by a guess
tail='\n})();\n</script>'; assert h.count(tail)==1
blocks=''.join('\n'+open(f).read() for f in ['block29.js'])  # placeholder (block29..32 already in v39)
h=h.replace(tail,'\n'+open('block33.js').read()+'\n'+open('block34.js').read()+open('block35.js').read()+open('block36.js').read()+open('block37.js').read()+tail)
k=h.index('</style>\n'); h=h[:k]+open('css33.css').read()+open('css34.css').read()+open('css35.css').read()+open('css36.css').read()+open('css37.css').read()+h[k:]
h=h.replace('      j.opponents.forEach(function(o, i){','      window.__OPPS = j.opponents;\n      j.opponents.forEach(function(o, i){',1)
h=h.replace('var j = JSON.parse(rd.result); if (!j.opponents || !j.opponents.length) throw 0;','var j = JSON.parse(rd.result); if (j.model && window.__setModel) window.__setModel(j); if (j.model && !(j.opponents && j.opponents.length)) return; if (!j.opponents || !j.opponents.length) throw 0;',1)
open('coach.html','w').write(h)
print('ok')

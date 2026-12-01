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
h=h.replace(tail,'\n'+open('block33.js').read()+'\n'+open('block34.js').read()+open('block35.js').read()+open('block36.js').read()+open('block37.js').read()+open('block38.js').read()+open('block39.js').read()+open('block40.js').read()+open('block41.js').read()+open('block42.js').read()+open('block43.js').read()+open('block44.js').read()+open('block45.js').read()+open('block46.js').read()+open('block47.js').read()+open('block48.js').read()+open('block49.js').read()+open('block50.js').read()+open('block51.js').read()+open('block52.js').read()+open("block53.js").read()+open("block54.js").read()+open("block55.js").read()+open("block56.js").read()+open("block57.js").read()+open("block58.js").read()+open("block59.js").read()+open("block60.js").read()+open("block61.js").read()+open("block62.js").read()+open("block63.js").read()+open("block64.js").read()+open("block65.js").read()+open("block66.js").read()+open("block67.js").read()+open("block68.js").read()+open("block69.js").read()+open("block70.js").read()+open("block71.js").read()+open("block72.js").read()+open("block73.js").read()+open("block74.js").read()+open("block75.js").read()+open("block76.js").read()+open("block77.js").read()+open("block78.js").read()+open("block79.js").read()+open("block80.js").read()+open("block81.js").read()+open("block82.js").read()+open("block83.js").read()+open("block84.js").read()+open("block85.js").read()+open("block86.js").read()+tail)
k=h.index('</style>\n'); h=h[:k]+open('css33.css').read()+open('css34.css').read()+open('css35.css').read()+open('css36.css').read()+open('css37.css').read()+open('css38.css').read()+open('css39.css').read()+open('css40.css').read()+open('css41.css').read()+open('css42.css').read()+h[k:]
h=h.replace('      j.opponents.forEach(function(o, i){','      window.__OPPS = j.opponents;\n      j.opponents.forEach(function(o, i){',1)
h=h.replace('var j = JSON.parse(rd.result); if (!j.opponents || !j.opponents.length) throw 0;','var j = JSON.parse(rd.result); if (j.update && window.__applyUpdate) { window.__applyUpdate(j); if (!(j.opponents && j.opponents.length) && !j.model) return; } if (j.model && window.__setModel) window.__setModel(j); if (j.model && !(j.opponents && j.opponents.length)) return; if (!j.opponents || !j.opponents.length) throw 0;',1)
open('coach.html','w').write(h)
print('ok')
# ---- v50 patches
import re
eng=open('engine2.js').read()
h2=open('coach.html').read()
pat=re.compile(r"/\* Small alpha-beta engine on top of MiniChess.*?\nvar rootSearch = \(function\(\)\{.*?\n\}\)\(\);\n",re.S)
assert len(pat.findall(h2))==2,len(pat.findall(h2))
h2=pat.sub(lambda m:"/* v50 engine: 0x88 board, iterative deepening, TT, PVS, null-move, LMR, killer/history ordering, tapered eval. */\n"+eng+"\n",h2)
a="engineSearch(fen, vs.depth, vs.rand).then(function(r){"
assert h2.count(a)==1
h2=h2.replace(a,"engineSearch(fen, window.__hard ? window.__hard.depth(vs) : vs.depth, window.__hard ? window.__hard.rand(vs) : vs.rand).then(function(r){")
a="    function gsave(a){ try {"
assert h2.count(a)==1
h2=h2.replace(a,"    window.__glRedraw = function(){ try { draw(); } catch (e) {} };\n"+a)
open('coach.html','w').write(h2)
print('v50 ok')

a="b.classList.add(\"on\"); c.hold = Date.now() + (ms || 3200);"
h3=open('coach.html').read()
assert h3.count(a)==1,h3.count(a)
h3=h3.replace(a,a+" if (c === cast[0] && window.__pipSaid) window.__pipSaid(text);")
open('coach.html','w').write(h3)
print('v51 hook ok')
h4=open('coach.html').read()
r1="c.next = now + 2500 + rnd(4500);"
assert h4.count(r1)==1
h4=h4.replace(r1,"c.next = now + 12000 + rnd(14000);")
r2="for (var k = 0; k < 8; k++) { var x = 4 + rnd(Math.max(10, W - 38)), ok = true;"
assert h4.count(r2)==1
h4=h4.replace(r2,"for (var k = 0; k < 8; k++) { var dir = c.dir || (rnd(2) ? 1 : -1); if (c.run >= 3 || (c.x || 0) + dir * 40 < 4 || (c.x || 0) + dir * 40 > W - 38) { dir = -dir; c.run = 0; } c.dir = dir; c.run = (c.run || 0) + 1; var x = Math.max(4, Math.min(W - 34, (c.x || 6) + dir * (28 + rnd(70)))), ok = true;")
r3=".sgb-av{position:absolute;top:0;left:6px;width:30px;height:33px;transition:left .55s cubic-bezier(.5,-.35,.3,1.35);pointer-events:none}"
assert h4.count(r3)==1
h4=h4.replace(r3,".sgb-av{position:absolute;top:0;left:6px;width:30px;height:33px;transition:left 1.6s ease-in-out;pointer-events:none}")
h4=h4.replace("c.el.classList.add(\"walk\"); setTimeout(function(){ c.el.classList.remove(\"walk\"); }, 700);","c.el.classList.add(\"walk\"); setTimeout(function(){ c.el.classList.remove(\"walk\"); }, 1700);")
h4=h4.replace(".sgb-av.walk svg{animation:sgbw .22s ease-in-out 3}",".sgb-av.walk svg{animation:sgbw .45s ease-in-out 4}")
open('coach.html','w').write(h4)
print('v52 ok')

# ---- v53: Pip walks to the side that matches the topic (patched into the roam loop)
h5=open('coach.html').read()
r5="if (reduce || now < c.next || now < c.hold) return; c.next = now + 12000 + rnd(14000);"
assert h5.count(r5)==1, h5.count(r5)
h5=h5.replace(r5,"if (reduce || now < c.next || now < c.hold) return; if (c === cast[0] && window.__pipZone) { var zx = window.__pipZone(W); if (zx != null) { c.next = now + 2500; if (Math.abs((c.x || 0) - zx) > 8) place(c, zx); return; } } c.next = now + 12000 + rnd(14000);")
open('coach.html','w').write(h5)
print('v53 roam ok')
exec(open('patch56.py').read())

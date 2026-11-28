p='coach.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
# bubbles in backdrop
rep('p = e("p", m.classList.contains("me") ? "me" : "co")','p = e("p", "bub " + (m.classList.contains("me") ? "me" : "co"))')
rep('.slice(-3); bd.textContent = "";','.slice(-4); bd.textContent = "";')
# drills on the main board
rep('<svg id="sgBoard" viewBox="0 0 320 320" hidden></svg>','')
rep('sgBoardEl = document.getElementById("sgBoard")','sgBoardEl = document.getElementById("board")')
rep('var S = 40, fl = !!o.flipped;','var S = 50, fl = !!o.flipped; SG.flip = fl;')
rep('"font-size":"9", fill:"var(--fg)", opacity:".75", "pointer-events":"none"}, sgBoardEl); t.textContent','"font-size":"11", fill:"var(--fg)", opacity:".75", "pointer-events":"none"}, sgBoardEl); t.textContent')
rep('"font-size":"9", fill:"var(--fg)", opacity:".75", "pointer-events":"none"}, sgBoardEl); t2.textContent','"font-size":"11", fill:"var(--fg)", opacity:".75", "pointer-events":"none"}, sgBoardEl); t2.textContent')
rep('y:y + S * .78, "text-anchor":"middle", "font-size":"30", fill:"var(--fg)"','y:y + S * .78, "text-anchor":"middle", "font-size":"38", fill:"var(--fg)"')
rep('y:y + 10, "font-size":"11"','y:y + 12, "font-size":"11"') if False else None
a=s.index('  function sgShow(on){'); b=s.index('\n',a)
s=s[:a]+'  function sgShow(on){ if (on || !SG.onMain) return; while (sgBoardEl.firstChild) sgBoardEl.removeChild(sgBoardEl.firstChild); mk("rect", {x:0, y:0, width:400, height:400, fill:"var(--sqD)", "fill-opacity":".85"}, sgBoardEl); var vt = mk("text", {x:200, y:210, "text-anchor":"middle", "font-size":"30", fill:"var(--sqL)"}, sgBoardEl); vt.textContent = "Board hidden"; }'+s[b:]
rep('  sgBoardEl.addEventListener("click", function(e){ var s = e.target.getAttribute && e.target.getAttribute("data-sq"); if (s) sgClick(s); });','''  ["pointerdown", "pointermove", "pointerup", "pointercancel", "click"].forEach(function(ev){
    sgBoardEl.addEventListener(ev, function(e){
      if (!SG.onMain || sg.hidden) return; e.stopImmediatePropagation();
      if (ev === "pointerdown") { var r = sgBoardEl.getBoundingClientRect(), x = (e.clientX - r.left) * 400 / r.width, y = (e.clientY - r.top) * 400 / r.height, f = Math.floor(x / 50), rk = Math.floor(y / 50);
        if (f < 0 || f > 7 || rk < 0 || rk > 7) return; sgClick(sqN(SG.flip ? 7 - f : f, SG.flip ? rk : 7 - rk)); }
    }, true);
  });''')
rep('if (Date.now() - t0 > sgTarget()) snd.tickLate(); else snd.tick();','if (Date.now() - t0 > sgTarget()) { snd.tickLate(); fxSet("snow", Math.min(1, .25 + (Date.now() - t0 - sgTarget()) / 6000), 2600); } else snd.tick();')
rep('if (cb.checked && k < 0) a.push(i);','if (cb.checked && k < 0) { a.push(i); award(15, "plan item done"); }')
rep('q.textContent = "Session question: " + pl.q;','q.textContent = "Session question: " + (window.__schoolQ && window.__schoolQ() || pl.q);')
# persona wrap
rep('var turns = history.concat([{role:"user", content:"[" + MODES[mode].brief + "]\\n" + text}]);','var turns = history.concat([{role:"user", content:wrapTurn(text)}]);')
rep('var uo = {role:"user", content:"[" + MODES[mode].brief + "]\\n" + text}','var uo = {role:"user", content:wrapTurn(text)}')
# insert blocks + css
tail='  })();\n})();'
assert s.rstrip().endswith('</script>') or True
k=s.rindex(tail)
s=s[:k]+'  })();\n'+open('block18.js').read()+'\n'+open('block18b.js').read()+'  function wrapTurn(text){ return "[" + MODES[mode].brief + " " + dynBrief() + "]\\n" + text; }\n})();'+s[k+len(tail):]
rep('.pz[hidden]{display:none}',open('css18.css').read()+'.pz[hidden]{display:none}')
open(p,'w').write(s)

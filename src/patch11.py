p='coach.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
rep('<button type="button" role="tab" id="scSpar">Spar</button></div>','<button type="button" role="tab" id="scSpar">Spar</button></div>\n      <div class="tools"><button type="button" id="tSound" aria-pressed="true">Sound on</button><button type="button" id="tFocus" aria-pressed="false">Focus</button><select id="tColour" aria-label="Board colours"></select></div>')
rep('<button type="button" class="go" id="vsNew">New game vs engine</button>','<select id="vsTc" aria-label="Time control"><option value="none">Untimed</option><option value="10+0">10 min</option><option value="10+5">10+5</option><option value="15+10" selected>15+10</option><option value="30+0">30 min</option></select>\n        <button type="button" class="go" id="vsNew">New game vs engine</button>')
rep('<div class="vs" id="vs">','<div class="clocks" id="clocks" hidden></div>\n      <div class="vs" id="vs">')
rep('<div class="bcap" id="bcap" aria-live="polite"></div>','<div class="opn" id="opn" hidden></div>\n      <div class="bcap" id="bcap" aria-live="polite"></div>')
rep('<div class="mirror" id="mirror" aria-live="polite"></div>','''<div class="mirror" id="mirror" aria-live="polite"></div>
      <div class="stats" aria-label="Stats. Swipe sideways."><div class="strip" id="strip" tabindex="0"><section class="sp" id="spGames"></section><section class="sp" id="spSys"></section><section class="sp" id="spStyle"></section></div><div class="dots" id="dots" aria-hidden="true"></div><div class="swhint">Swipe for games, this system, your style</div></div>''')
css='''.bwrap{position:relative}
.sub{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(10,14,20,.78);color:#f3efe6;padding:8px 10px;border-radius:8px;font-size:14px;line-height:1.35;opacity:0;transition:opacity .4s;pointer-events:none;max-height:45%;overflow:hidden;z-index:3}
.sub.on{opacity:1}
@keyframes shk{0%,100%{transform:translate(0,0)}10%{transform:translate(-7px,3px)}20%{transform:translate(6px,-4px)}30%{transform:translate(-8px,-2px)}40%{transform:translate(7px,4px)}55%{transform:translate(-5px,2px)}70%{transform:translate(4px,-2px)}85%{transform:translate(-2px,1px)}}
.shake{animation:shk .7s ease-in-out}
.tools{display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap}
.tools button,.tools select{font:500 12.5px var(--font-b);padding:5px 10px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--fg);cursor:pointer}
.tools button[aria-pressed="true"]{background:var(--brass);border-color:var(--brass);color:#fff}
.tools select{background:var(--bg)}
.clocks{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;font:500 14px var(--font-m)}
.clocks[hidden]{display:none}
.clocks .ck{padding:3px 9px;border-radius:8px;border:1px solid var(--line)}.clocks .ck.run{border-color:var(--fg);background:var(--fg);color:var(--bg)}.clocks .ck.low{color:var(--signal)}.clocks .ck.run.low{color:#fff;background:var(--signal);border-color:var(--signal)}
.clocks .ckmsg{flex:1 1 100%;text-align:center;color:var(--muted);font:13px var(--font-b)}
.opn{width:100%;max-width:440px;border-left:3px solid var(--brass);padding:6px 10px;font-size:13px;line-height:1.4;background:color-mix(in srgb,var(--brass) 8%,transparent);border-radius:0 8px 8px 0}
.opn[hidden]{display:none}.opn .rec{color:var(--muted);margin-top:2px}
.stats{width:100%;max-width:440px}
.strip{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:8px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.strip::-webkit-scrollbar{display:none}
.sp{flex:0 0 100%;scroll-snap-align:start;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:13px;box-sizing:border-box;min-height:210px}
.sp h4{font:500 14px var(--font-d);margin:0 0 6px}
.sp .kv{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-top:1px solid var(--line)}.sp .kv span{color:var(--muted)}.sp .kv b{font-weight:500;text-align:right}
.sp .src{color:var(--muted);font-size:12px;margin:6px 0 0}
.dots{display:flex;justify-content:center;gap:6px;margin-top:6px}.dots i{width:6px;height:6px;border-radius:50%;background:var(--line)}.dots i.on{background:var(--fg)}
.swhint{text-align:center;color:var(--muted);font-size:11.5px;margin-top:2px}
body.focus .rail,body.focus .thread,body.focus .chips,body.focus .picker,body.focus .chead,body.focus .stats{display:none}
body.focus .app{grid-template-columns:minmax(0,1fr)}
'''
rep('.pz[hidden]{display:none}',css+'.pz[hidden]{display:none}')
# sound hooks in sight code
rep('q.moves++; var ms = Date.now() - q.t0;','q.moves++; soundFor(q.c, m); var ms = Date.now() - q.t0;')
rep('sgOpenDraw(q.lastHl); sgQ.textContent = "Opponent: "','soundFor(q.c, m); sgOpenDraw(q.lastHl); sgQ.textContent = "Opponent: "')
rep('    sgRec("blindplay", true, 0);\n    if (!b.c.moves().length) return sgBlindEnd();','    soundFor(b.c, m); sgRec("blindplay", true, 0);\n    if (!b.c.moves().length) return sgBlindEnd();')
rep('b.last = em ? em.san : "";','b.last = em ? em.san : ""; if (em) soundFor(b.c, em);')
rep('q.done = true; var after = q.c.fen(); sgSay("Checking "','q.done = true; soundFor(q.c, m); var after = q.c.fen(); sgSay("Checking "')
blocks=open('blockA.js').read()+'\n'+open('blockB.js').read()+'\n'+open('blockCDE.js').read().replace('__OPN__',open('opn.json').read())
rep('  async function ask(text, shown, images){', blocks+'\n  async function ask(text, shown, images){')
open(p,'w').write(s)

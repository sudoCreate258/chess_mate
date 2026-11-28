p='coach.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
# edit hooks
rep('    add("me", shown || text);','    var meBody = add("me", shown || text), meEl = meBody.parentNode; meEl.dataset.raw = text;')
rep('''      history.push({role:"user", content:"[" + MODES[mode].brief + "]\\n" + text});
      history.push({role:"assistant", content: res.text});''','''      var uo = {role:"user", content:"[" + MODES[mode].brief + "]\\n" + text}, ao = {role:"assistant", content: res.text};
      history.push(uo); history.push(ao); ELOG.push({el:meEl, u:uo, a:ao});''')
rep('    thread.appendChild(d); thread.scrollTop = thread.scrollHeight; return body;','''    if (role === "me") { var eb = document.createElement("button"); eb.type = "button"; eb.className = "listen"; eb.textContent = "Edit"; eb.addEventListener("click", function(){ startEdit(d); }); d.appendChild(document.createElement("br")); d.appendChild(eb); }
    thread.appendChild(d); thread.scrollTop = thread.scrollHeight; return body;''')
# default board theme green, new key
rep('var btSaved = "hud"; try { btSaved = localStorage.getItem("twincoach-bt") || "hud"; } catch (e) {}','var btSaved = "green"; try { btSaved = localStorage.getItem("twincoach-bt2") || "green"; } catch (e) {}')
rep('localStorage.setItem("twincoach-bt", k)','localStorage.setItem("twincoach-bt2", k)')
css='''.editnote{display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:12.5px;padding:6px 10px;border-radius:8px;background:rgba(93,127,58,.14)}
.editnote[hidden]{display:none}.editnote button{font:500 12px var(--font-b);border:1px solid var(--line);background:transparent;color:var(--fg);border-radius:6px;padding:3px 8px;cursor:pointer}
.bsub{display:none!important}
.pager{--bg:#f1f0dc;--panel:#f6f5e4;--fg:#24331a;--muted:#5b6b4a;--line:#c6c9a4;--brass:#5d7f3a;--sqL:#eeeed2;--sqD:#769656;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;scrollbar-width:none;-webkit-overflow-scrolling:touch;background:var(--bg);color:var(--fg);border-radius:12px;font-family:var(--font-b)}
.pager::-webkit-scrollbar{display:none}
.pg{flex:0 0 100%;scroll-snap-align:start;height:clamp(560px,calc(100dvh - 64px),820px);overflow-y:auto;position:relative;box-sizing:border-box;padding:10px;display:flex;flex-direction:column;gap:10px;align-items:center}
@media(min-width:1000px){.pg-coach,.pg-stats,.pg-twin{flex-basis:520px}.pg-play{flex-basis:560px}}
.pnav{display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin:0 auto 8px;max-width:1060px}
.pnav>button{font:500 13px var(--font-b);padding:6px 11px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--fg);cursor:pointer}
.pnav>button[aria-current="page"]{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.pnav .tools{margin-left:auto}
.pg-play{overflow:hidden;background:#eeeed2;--panel:rgba(246,245,228,.92)}
.pg-play .bd{position:absolute;inset:0;padding:14px 18px;overflow:hidden;color:#2f4a22;font:500 21px/1.3 var(--font-d);display:flex;flex-direction:column;justify-content:flex-end;gap:10px;pointer-events:none;opacity:.88;transition:opacity .6s}
.pg-play .bd p{margin:0}.pg-play .bd p.me{color:#8b7a52;font-size:17px;text-align:right}
.pager.playing .bd{opacity:.14}
.pfront{position:relative;z-index:1;display:flex;flex-direction:column;gap:8px;align-items:center;width:100%;height:100%;max-width:520px}
.pfront .screens{flex:none}
.pfront .bwrap{width:min(100%,44dvh,440px);flex:none;margin:0 auto}
.pfront .bctl{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;width:100%;scrollbar-width:none;flex:none}
.pfront .bctl button{flex:none}
.ppanel{flex:1 1 auto;min-height:60px;overflow-y:auto;width:100%;display:flex;flex-direction:column;gap:8px;align-items:center}
.ppanel>*{flex:none}
.pcomp{flex:none;width:100%;display:flex;flex-direction:column;gap:6px}
.pager svg.board rect{transition:fill-opacity .5s}
.pager:not(.playing) svg.board rect{fill-opacity:.55}
.pager.playing svg.board rect{fill-opacity:1}
.pg-coach .thread{max-height:none;width:100%;flex:1 1 auto}
.pg-coach,.pg-stats,.pg-twin{align-items:stretch}
.pg-stats .stats{max-width:none}
'''
rep('.pz[hidden]{display:none}',css+'.pz[hidden]{display:none}')
rep('  setScreen("train");\n','  setScreen("train");\n') if False else None
# insert pager block just before the end of the main IIFE: after the keydown listener line
tail='  q.addEventListener("keydown", function(e){ if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); ask(q.value); } });\n})();'
assert s.count(tail)==1
s=s.replace(tail,'  q.addEventListener("keydown", function(e){ if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); ask(q.value); } });\n'+open('blockPager.js').read()+'})();')
open(p,'w').write(s)

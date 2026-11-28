const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:412,height:860}});
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(2500);
  for (const pg of [0,1,2]) { try { await p.evaluate(n=>window.__goPage(n), pg); } catch(e){} await p.waitForTimeout(500);
  console.log(pg, await p.evaluate(()=>{let e=document.getElementById('train'), out=[]; while(e && e!==document.body){const r=e.getBoundingClientRect(), c=getComputedStyle(e); out.push((e.id||e.className||e.tagName).toString().slice(0,24)+':'+Math.round(r.width)+'x'+Math.round(r.height)+(c.display==='none'?'(none)':'')); e=e.parentElement;} return out.join(' < ')+' | body.cls='+document.body.className}));}
  await b.close();
})();

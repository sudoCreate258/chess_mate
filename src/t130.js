const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:412,height:860}});
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(2500); await p.evaluate(()=>window.__goPage(0)); await p.waitForTimeout(600);
  console.log(await p.evaluate(()=>{const t=document.getElementById('train'), l=t.querySelector('.tlive'); const f=e=>{const c=getComputedStyle(e), r=e.getBoundingClientRect(); return {disp:c.display, vis:c.visibility, h:r.height, w:r.width, hidden:e.hidden, par:e.parentElement.id||e.parentElement.className}}; return {train:f(t), live:f(l), sc:document.getElementById('scTrain').getAttribute('aria-selected')}}));
  await b.close();
})();

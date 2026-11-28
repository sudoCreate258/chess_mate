const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:412,height:860}});
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(3000);
  console.log(await p.evaluate(()=>{const pf=document.querySelector('.pfront'); return [...pf.children].map(c=>(c.id||c.className||c.tagName).toString().slice(0,30)+':'+Math.round(c.getBoundingClientRect().y)+'+'+Math.round(c.getBoundingClientRect().height)).join('\n')}));
  await b.close();
})();

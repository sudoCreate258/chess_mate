const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(1500);
  console.log(await p.evaluate(()=>[...document.querySelectorAll('#vsTc option')].map(o=>o.value).join(',')));
  await p.click('#scSpar'); await p.selectOption('#vsTc', {index:1}); await p.evaluate(()=>{const s=document.getElementById('vsSide'); s.value='w'; s.dispatchEvent(new Event('change'))});
  const opts = await p.evaluate(()=>[...document.querySelectorAll('#vsTc option')].map(o=>o.value));
  const o1 = opts.find(v=>/^1\+/.test(v)||v==='1+0'||/^1$/.test(v)); console.log('picked', o1);
  if (o1) await p.selectOption('#vsTc', o1);
  await p.click('#vsNew'); await p.waitForTimeout(2500);
  const t = await p.evaluate(()=>{const e=document.getElementById('toast'); return e? e.textContent+'|'+e.className : 'none'}); console.log('toast', t, errs.join('|'));
  await b.close();
})();

const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:412,height:860}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(3000);
  await p.screenshot({path:'/tmp/a0.png'});
  const r = await p.evaluate(()=>{const e=document.querySelector('.tdrill'); const bb=e.getBoundingClientRect(); return {hidden:e.hidden, y:bb.y, h:bb.height, btns:[...e.querySelectorAll('.tdb b')].map(x=>x.textContent)}}); console.log(JSON.stringify(r));
  const bt = await p.evaluate(()=>{const r=document.querySelector('.tdb').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]});
  await p.mouse.click(bt[0], bt[1]); await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/a1.png'});
  console.log(await p.evaluate(()=>({mode:document.getElementById('sgMode').value, q:document.getElementById('sgQ').textContent.slice(0,60), bar: document.querySelector('.tdrill').hidden})));
  console.log(errs.join('|')); await b.close();
})();

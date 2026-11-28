const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:412,height:860}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(3000);
  const bt = await p.evaluate(()=>{const r=document.querySelector('.tdb').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]});
  await p.mouse.click(bt[0], bt[1]); await p.waitForTimeout(2000); await p.screenshot({path:'/tmp/b1.png'});
  console.log(await p.evaluate(()=>{const s=document.getElementById('sight'); const r=s.getBoundingClientRect(); return {hidden:s.hidden, y:r.y, h:r.height, par:s.parentElement.className, q:document.getElementById('sgQ').getBoundingClientRect().height, btns:[...document.querySelectorAll('#sgAns button')].map(x=>x.textContent), bar:document.querySelector('.tdrill').hidden}}));
  console.log(errs.join('|')); await b.close();
})();

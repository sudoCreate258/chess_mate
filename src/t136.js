const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:412,height:860}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(3000);
  let bt = await p.evaluate(()=>{const r=document.querySelector('.tdb').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]});
  await p.mouse.click(bt[0], bt[1]); await p.waitForTimeout(1500);
  const bd = await p.evaluate(()=>{const r=document.getElementById('board').getBoundingClientRect(); return [r.x,r.y,r.width]});
  await p.mouse.click(bd[0]+bd[2]*0.56, bd[1]+bd[2]*0.31); await p.waitForTimeout(200);
  console.log('marked', await p.evaluate(()=>document.querySelectorAll('rect[fill="var(--brass)"]').length));
  await p.screenshot({path:'/tmp/c1.png'});
  bt = await p.evaluate(()=>{const r=[...document.querySelectorAll('#sgAns button')].find(x=>x.textContent==='Check').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]});
  await p.mouse.click(bt[0], bt[1]); await p.waitForTimeout(500);
  console.log('msg', await p.evaluate(()=>document.getElementById('sgMsg').textContent));
  bt = await p.evaluate(()=>{const r=[...document.querySelectorAll('#sgAns button')].find(x=>x.textContent==='Next').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]});
  await p.mouse.click(bt[0], bt[1]); await p.waitForTimeout(500);
  console.log('next q', (await p.evaluate(()=>document.getElementById('sgQ').textContent)).slice(0,70));
  // exit
  bt = await p.evaluate(()=>{const r=[...document.querySelectorAll('#sight button')].find(x=>x.textContent==='Exit').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]});
  await p.mouse.click(bt[0], bt[1]); await p.waitForTimeout(1500);
  console.log('after exit', await p.evaluate(()=>({bar:document.querySelector('.tdrill').hidden, sight:document.getElementById('sight').hidden, dock:document.querySelector('.pfront').classList.contains('sightdock'), stat:document.querySelector('.tdb small').textContent})));
  await p.screenshot({path:'/tmp/c2.png'});
  console.log(errs.join('|')); await b.close();
})();

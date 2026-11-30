const { chromium } = require('./lib/pw');
const { boardStill } = require('./lib/board');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:412,height:860}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file://'+process.cwd()+'/coach_t.html'); await p.waitForTimeout(3000);
  // start Queen scan from the drill bar (locator click waits for the bar's 700ms redraw to settle)
  await p.locator('.tdb', {hasText: 'Queen scan'}).click();
  await p.waitForFunction(()=>/queen is on [a-h][1-8]/.test(document.getElementById('sgQ').textContent), null, {timeout: 10000});
  let bt;
  // tap the queen's square named in the prompt (works for either board orientation)
  const qs = await p.evaluate(()=>{const m=document.getElementById('sgQ').textContent.match(/queen is on ([a-h][1-8])/); return m && m[1]});
  if (!qs) throw new Error('FAIL no queen square in prompt: ' + await p.textContent('#sgQ'));
  await boardStill(p);
  bt = await p.evaluate(sq=>{const r=document.querySelector('#board rect[data-sq="'+sq+'"]').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]}, qs);
  await p.mouse.click(bt[0], bt[1]); await p.waitForTimeout(200);
  const marked = await p.evaluate(()=>document.querySelectorAll('#board rect[fill="var(--brass)"]').length);
  console.log('queen on', qs, 'marked', marked);
  if (marked !== 1) throw new Error('FAIL expected 1 marked square after tapping ' + qs + ', got ' + marked);
  await p.screenshot({path:'c1.png'});
  await p.locator('#sgAns button', {hasText: /^Check$/}).click(); await p.waitForFunction(()=>document.getElementById('sgMsg').textContent.length>0, null, {timeout: 10000});
  console.log('msg', await p.evaluate(()=>document.getElementById('sgMsg').textContent));
  await p.locator('#sgAns button', {hasText: /^Next$/}).click(); await p.waitForTimeout(500);
  console.log('next q', (await p.evaluate(()=>document.getElementById('sgQ').textContent)).slice(0,70));
  // exit
  await p.locator('#sight button', {hasText: /^Exit$/}).click(); await p.waitForTimeout(1500);
  console.log('after exit', await p.evaluate(()=>({bar:document.querySelector('.tdrill').hidden, sight:document.getElementById('sight').hidden, dock:document.querySelector('.pfront').classList.contains('sightdock'), stat:document.querySelector('.tdb small').textContent})));
  await p.screenshot({path:'c2.png'});
  console.log(errs.join('|')); await b.close();
})();

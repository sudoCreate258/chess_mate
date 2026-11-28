const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:412,height:860}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(3000);
  await p.screenshot({path:'/tmp/s0.png'});
  // scroll thread to the drill card and screenshot
  await p.evaluate(()=>{const e=document.querySelector('.tlive'); e && e.scrollIntoView({block:'center', inline:'center'});}); await p.waitForTimeout(500); await p.screenshot({path:'/tmp/s1.png'});
  // real tap on its first Start button
  const bb = await p.evaluate(()=>{const r=document.querySelector('.tlive .it button').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2, r.width]});
  console.log('btn', bb);
  await p.mouse.click(bb[0], bb[1]); await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/s2.png'});
  console.log(await p.evaluate(()=>({mode:document.getElementById('sgMode').value, q:document.getElementById('sgQ').textContent.slice(0,80), page: window.__page ? window.__page() : null, sightHidden: document.getElementById('sight').hidden, sightRect: JSON.stringify(document.getElementById('sight').getBoundingClientRect()), boardRect: JSON.stringify(document.getElementById('board').getBoundingClientRect())})));
  console.log(errs.join('|'));
  await b.close();
})();

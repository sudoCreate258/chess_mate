const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); 
  for (const iso of ['2026-11-24T15:00:00','2026-11-25T15:00:00','2026-11-22T15:00:00','2026-11-27T15:00:00']) {
    const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
    await p.clock.setFixedTime(new Date(iso));
    await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(2800);
    const r = await p.evaluate(()=>{const c=document.querySelector('.tbase'); return c? {n:c.querySelectorAll('.it').length, texts:[...c.querySelectorAll('.it .t')].map(x=>x.firstChild.textContent), btns:[...c.querySelectorAll('.it button')].length, det:!!c.querySelector('details'), base: !!window.__baseline}:null});
    console.log(iso.slice(0,10), JSON.stringify(r), errs.join('|'));
    if (iso.startsWith('2026-11-24')) { // click checkbox, then Start
      await p.click('.tbase .it input'); const d = await p.evaluate(()=>localStorage.getItem('twincoach-tgt-2026-11-24')); console.log('stored', d);
      await p.click('.tbase .it button'); await p.waitForTimeout(500); console.log('screen after start', await p.evaluate(()=>document.querySelector('#scSpar').getAttribute('aria-selected')));
    }
    await p.close();
  }
  await b.close();
})();

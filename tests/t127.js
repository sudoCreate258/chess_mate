const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});
  await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
  await p.goto('file:///home/claude/w/twin_export/src/coach_t.html'); await p.waitForTimeout(1500);
  console.log(await p.evaluate(()=>({base:!!window.__baseline, train: !!document.getElementById('train'), hidden: document.getElementById('train') && document.getElementById('train').hidden, kids: document.getElementById('train') ? document.getElementById('train').children.length : -1, html: document.getElementById('train') ? document.getElementById('train').innerHTML.slice(0,300) : '', ls: localStorage.getItem('twincoach-baseline') ? 'set':'unset'})));
  console.log(errs.slice(0,5));
  await b.close();
})();

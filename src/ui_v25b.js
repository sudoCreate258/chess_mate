const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/test_page.html'); await p.waitForTimeout(600);
await (await p.$$('.tcard.stdy .it button'))[0].click(); await p.waitForTimeout(1200);
async function tap(sq){ const r=await p.evaluate((sq)=>{const bd=document.getElementById('board').getBoundingClientRect();const f='abcdefgh'.indexOf(sq[0]),rk=+sq[1];const fl=document.querySelector('#stChip').textContent.includes('Black');const x=fl?7-f:f,y=fl?rk-1:8-rk;return [bd.left+(x+.5)*bd.width/8,bd.top+(y+.5)*bd.height/8]},sq); await p.mouse.click(r[0],r[1]); await p.waitForTimeout(250);}
const first=await p.evaluate(()=>{const s=window.__study.lib; const t=document.getElementById('stTitle').textContent; const g=s.find(x=>x.n===t); return g.mv.slice(0,3)});
console.log(JSON.stringify(first));
const w=first[0]; const bad=w.f==='g1'?['b1','c3']:['g1','f3'];
await tap(bad[0]); await tap(bad[1]); console.log('wrong:',await p.evaluate(()=>document.getElementById('stMsg').textContent));
await tap(w.f); await tap(w.t); await p.waitForTimeout(1500); console.log('right:',await p.evaluate(()=>[document.getElementById('stMsg').textContent,document.getElementById('stChip').textContent]));
console.log(errs.join('|')); await b.close();})();

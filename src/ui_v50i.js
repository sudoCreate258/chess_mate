const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const R=window.__rehab;R.sparOpening(R.weakOpening());const B=window.__B;return JSON.stringify({vs:!!B.vs,user:B.vs&&B.vs.user,hist:B.chess.history().length})}));
await p.waitForTimeout(1500);console.log(await p.evaluate(()=>window.__B.chess.history().length));
await p.evaluate(()=>{document.getElementById('vsStop').click()});
await p.evaluate(()=>{const R=window.__rehab;R.find(R.today())});await p.waitForTimeout(400);
console.log(await p.evaluate(()=>document.getElementById('pzTitle')?.textContent));
// hold: simulate material loss by editing the position
await p.evaluate(()=>{const R=window.__rehab;const t=R.today();R.hold(t,2);const B=window.__B;const vs=B.vs;const f=B.chess.fen().split(' ');B.chess.load(f[0].replace(/Q/,'1')+' '+f.slice(1).join(' '));window.__B.vs.__rehab.start=20;});
await p.evaluate(()=>{window.__B.vs.__rehab.start=40;});await p.waitForTimeout(100);
await p.evaluate(()=>{document.querySelector('#bFlip')&&document.querySelector('#bFlip').click()});await p.waitForTimeout(800);
console.log(JSON.stringify(await p.evaluate(()=>window.__rehab.state())).slice(0,200));
await p.evaluate(()=>window.__goPage(0));await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Train');b&&b.click()});await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelector('.rehabcard').scrollIntoView({inline:'center'}));await p.screenshot({path:'v50_rh.png'});console.log(errs);await b.close()})();

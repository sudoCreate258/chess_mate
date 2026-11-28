const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const R=window.__rehab;const k={};R.bank().forEach(x=>{const c=R.classify(x);k[c]=(k[c]||0)+1});const t=R.today();return {n:R.bank().length,kinds:k,today:t.id,info:JSON.stringify(R.info(t)).slice(0,300),open:R.weakOpening()&&[R.weakOpening().name,R.weakOpening().n,R.weakOpening().w]}}));
await p.evaluate(()=>window.__goPage(0));await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelectorAll('.sgb button,[role=tab]');});
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Train');b&&b.click()});await p.waitForTimeout(600);
console.log('card',await p.evaluate(()=>{const c=document.querySelector('.rehabcard');return c?c.innerText.slice(0,400):'none'}));
await p.screenshot({path:'v50_rh.png'});
// hold
console.log(await p.evaluate(()=>{const R=window.__rehab;const t=R.today();R.hold(t,2);return JSON.stringify({vs:!!window.__B.vs,fen:window.__B.chess.fen().slice(0,40),side:window.__B.vs&&window.__B.vs.user,rh:window.__B.vs&&window.__B.vs.__rehab})}));
await p.waitForTimeout(500);
console.log('acts',await p.evaluate(()=>window.__rehab.acts('your opening line has a puzzle pattern and a blunder').map(a=>a.label)));
await p.evaluate(()=>{document.getElementById('vsStop').click();window.__rehab.proactive()});await p.waitForTimeout(300);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.pipact')].map(x=>x.textContent)));
console.log(errs);await b.close()})();

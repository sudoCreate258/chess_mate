const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
const info=()=>p.evaluate(()=>({idx:window.__B.idx,n:window.__B.game&&window.__B.game[12].split(' ').length,cap:document.getElementById('bcap').textContent.slice(0,80)}));
const ids=await p.evaluate(()=>({mw:GAMES.find(g=>g[3]==='W'&&/checkmate/i.test(g[4])&&g[12])[0],rs:GAMES.find(g=>/resign/i.test(g[4])&&g[12])[0]}));
console.log(ids);
for(const [lab,id] of [['mate',ids.mw],['resign',ids.rs]]){
 await p.evaluate(id=>{const g=GAMES.find(x=>x[0]===id);window.__newgames.open(g,5)},id);await p.waitForTimeout(300);
 await p.click('#bEnding');await p.waitForTimeout(500);console.log(lab,'ending',JSON.stringify(await info()));
 await p.evaluate(()=>window.__pipEnd(window.__B.game));await p.waitForTimeout(700);
 console.log(lab,'pills',await p.evaluate(()=>[...document.querySelectorAll('.pipacts button')].map(b=>b.textContent)));
}
await p.evaluate(id=>{const g=GAMES.find(x=>x[0]===id);window.__newgames.open(g,5)},ids.mw);await p.waitForTimeout(300);
await p.click('#bFinish');await p.waitForTimeout(1500);console.log('mid',JSON.stringify(await info()));
await p.waitForTimeout(2500);await p.screenshot({path:'t81b.png'});await p.waitForTimeout(5500);console.log('after',JSON.stringify(await info()));
console.log('confetti nodes',await p.evaluate(()=>document.querySelectorAll('canvas, .confetti, [class*=confetti]').length));
await p.screenshot({path:'t81.png'});
console.log(errs);await b.close()})();

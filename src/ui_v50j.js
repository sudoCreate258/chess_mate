const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__B.chess.load('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4')});
await p.evaluate(()=>window.__goPage(0));
for(let i=1;i<=3;i++){await p.evaluate(()=>window.__hint());await p.waitForTimeout(900);console.log(i,await p.evaluate(()=>document.getElementById('toast').textContent+' '+JSON.stringify(window.__B.marks)+JSON.stringify(window.__B.arrows)));}
console.log('btn',await p.evaluate(()=>!!document.getElementById('bHintAny')),await p.evaluate(()=>[...document.querySelectorAll('#hintChip')].length));
await p.evaluate(()=>window.__avSay('Two minutes of puzzles keeps patterns warm.',4000));await p.waitForTimeout(400);
console.log('tray',await p.evaluate(()=>[...document.querySelectorAll('.pipact')].map(x=>x.textContent)));
await p.screenshot({path:'v50_hi.png'});
await p.evaluate(()=>[...document.querySelectorAll('.pipact')].find(x=>x.textContent==='Coach').click());await p.waitForTimeout(700);
console.log('onCoach',await p.evaluate(()=>window.__onCoachPage()));
console.log(await p.evaluate(()=>[...document.querySelectorAll('#hintChip,#critChip,#scChip,#ptChip')].map(x=>x.textContent)));
console.log(errs);await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async()=>({text:'ok'});s.limits=async()=>({});return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.__goPage(0));await p.waitForTimeout(400);
await p.evaluate(()=>{const s=document.getElementById('vsLevel');s.value='11';s.dispatchEvent(new Event('change'));const d=document.getElementById('vsSide');d.value='b';d.dispatchEvent(new Event('change'))});
const t=Date.now();await p.evaluate(()=>document.getElementById('vsNew').click());
let n=0;for(let i=0;i<40;i++){await p.waitForTimeout(250);n=await p.evaluate(()=>document.querySelector('#vs')?document.querySelector('#vs').textContent.length:0);}
console.log('elapsed',Date.now()-t);
console.log(await p.evaluate(()=>{const c=window.__spars; try{return JSON.stringify((window.__lastMoves&&window.__lastMoves())||'')}catch(e){return 'x'}}));
// responsiveness probe
console.log('ui responsive',await p.evaluate(()=>new Promise(r=>{const s=performance.now();setTimeout(()=>r(Math.round(performance.now()-s)),10)})));
await p.screenshot({path:'v50_b.png'});console.log('errs',errs);await b.close()})();

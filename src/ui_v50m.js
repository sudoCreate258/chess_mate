const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
const pack=JSON.parse(fs.readFileSync('../pkg/update_pack_catchup.json','utf8'));
console.log(await p.evaluate((pk)=>{window.__applyUpdate(pk);const g=JSON.parse(localStorage.getItem('twincoach-ingames'));return JSON.stringify({n:g.length,res:g.map(x=>x.res).join(''),heat:window.__hard.state().lvl,msgs:[...document.querySelectorAll('.msg')].slice(-3).map(m=>m.textContent.slice(0,150))})},pack));
await p.evaluate((pk)=>window.__applyUpdate(pk),pack);console.log('again',await p.evaluate(()=>JSON.parse(localStorage.getItem('twincoach-ingames')).length));
console.log(errs);await b.close()})();

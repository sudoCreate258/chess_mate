const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const d=fs.readFileSync('daily.json','utf8');
await p.addInitScript(d=>{const D=JSON.parse(d);window.claude={use:async n=>n==='db'?{doc:()=>({get:async()=>({exists:true,data:()=>D})})}:null};},d);
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(1200);
console.log(await p.evaluate(()=>[window.__study.lib.length,window.__study.dailyDay,[...document.querySelectorAll('.tcard.stdy .it .t')].map(e=>e.textContent)]),errs.join('|'));
await b.close();})();

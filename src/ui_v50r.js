const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{window.__goPage(0);[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Train').click()});await p.waitForTimeout(400);
await p.evaluate(()=>{const s=document.getElementById('sgMode');if(s){s.value='tempo';s.dispatchEvent(new Event('change'))}});await p.waitForTimeout(800);
console.log(await p.evaluate(()=>({mode:document.getElementById('sgMode')&&document.getElementById('sgMode').value,rects:document.querySelectorAll('#sgBoard rect').length,txt:document.getElementById('sgBoard')&&document.getElementById('sgBoard').textContent.slice(0,40),q:(document.getElementById('sgQ')||{}).textContent})));
await p.screenshot({path:'v50_tp.png'});console.log(errs);await b.close()})();

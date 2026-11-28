const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>[!!document.getElementById('bd'),document.getElementById('bd')&&document.getElementById('bd').innerHTML.slice(0,200),[...document.querySelectorAll('.msg.coach')].map(m=>m.textContent.slice(0,60)).join('|'),typeof window.__fans2,typeof window.__focusTask]),errs.join('|'));
await b.close();})();

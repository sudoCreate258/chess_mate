const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const s=document.querySelector('.nudgeset select');const r=[];for(const v of ['off','after','game']){s.value=v;s.dispatchEvent(new Event('change'));r.push(v+':'+window.__nudgeOK())}return r.join(' ')}),errs.join('|'));
await b.close();})();

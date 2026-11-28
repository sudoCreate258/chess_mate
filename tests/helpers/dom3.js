const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[...document.querySelector('#pgMe .tsl').children].map((c,i)=>i+':'+c.className+':'+((c.querySelector('h3,h2')||{}).textContent||c.textContent.slice(0,30))).join('\n')));
await b.close();})();

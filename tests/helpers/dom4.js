const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>[!!document.querySelector('.ingames'),!!document.querySelector('.nudgeset'),document.querySelector('.ingames')&&document.querySelector('.ingames').isConnected, [...document.querySelector('#pgMe .tsl').children].map(c=>(c.querySelector('h3')||{}).textContent).join('|')]),errs.join('|'));
await b.close();})();

const {chromium}=require('../lib/pw');
(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:390,height:780}});await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(2000);
console.log(await p.evaluate(()=>document.querySelector('.sgb-av svg').outerHTML));
console.log(await p.evaluate(()=>JSON.stringify(window.__heat.get())));await b.close()})();

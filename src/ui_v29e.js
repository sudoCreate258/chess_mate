const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(600);
await p.click('#scSpar');await p.waitForTimeout(300);
await p.setInputFiles('#vs input[type=file]','pack_fixture2.json');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>({opts:[...document.querySelectorAll('#vsLevel optgroup.scout option')].map(o=>o.value),keys:Object.keys(window.__SCOUT).map(k=>k+':'+Object.keys(window.__SCOUT[k]).length)})));
await p.selectOption('#vsLevel','s:0:bully');await p.waitForTimeout(200);
console.log(await p.evaluate(()=>document.getElementById('scoutInfo').textContent));
await p.screenshot({path:'v29_a.png'});
await p.click('#vsNew');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>document.querySelector('#vs')?document.getElementById('vsStop').hidden:'?'));
// puzzle play-out
await p.click('#scPuz');await p.waitForTimeout(500);
const ok=await p.evaluate(()=>{const c=PZ=null;return 1});
console.log(errs.join('|'));await b.close();})();

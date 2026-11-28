const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(600);
await p.click('#scSpar');
for(const f of ['real_pack.json','real_pack2.json','real_pack.json']){await p.setInputFiles('#vs input[type=file]',f);await p.waitForTimeout(1500);
console.log(f,await p.evaluate(()=>[document.querySelectorAll('#vsLevel optgroup.scout').length,document.getElementById('toast').textContent]));}
await p.selectOption('#vsLevel','s:8:bully');await p.click('#vsNew');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[document.getElementById('scoutInfo').textContent.slice(0,120),B&&0]).catch(()=>0),errs.join('|'));await b.close();})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(600);
const n=await p.evaluate(()=>window.__study.lib.length);
for(let i=0;i<3;i++){await p.click('#scTrain');await p.waitForTimeout(200);await (await p.$$('.tcard.stdy .it button'))[i].click();await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[document.getElementById('stTitle').textContent,document.getElementById('stChip').textContent,document.getElementById('stMsg').textContent.slice(0,90)]));}
await p.click('#stStart');await p.waitForTimeout(1200);console.log(await p.evaluate(()=>document.getElementById('stChip').textContent));
console.log(n,errs.join('|'));await b.close();})();

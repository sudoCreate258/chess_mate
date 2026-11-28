const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(2000);
await p.selectOption('#sgMode','best');await p.waitForTimeout(4500);await p.screenshot({path:'v39_a.png'});
await p.click('#sgAns button:nth-child(1)',{force:true});await p.waitForTimeout(600);console.log(await p.evaluate(()=>document.getElementById('sgMsg').textContent));
await p.click('#sgExit');await p.click('#scPuz');await p.waitForTimeout(800);
await p.click('#svGo');await p.waitForTimeout(500);
for(let i=0;i<3;i++){await p.evaluate(()=>document.getElementById('pzShow').click());await p.waitForTimeout(2300);console.log('svLb',await p.evaluate(()=>document.getElementById('svLb').textContent));}
await p.waitForTimeout(1500);
console.log('report',await p.evaluate(()=>document.getElementById('svRep').innerText),errs.join('|'));
await p.screenshot({path:'v39_b.png'});
await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>document.querySelector('.svstats').innerText));
await b.close();})();

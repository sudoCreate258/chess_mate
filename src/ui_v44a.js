const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript((pk)=>{window.claude={use:async()=>null};localStorage.setItem('twincoach-scout',pk)},fs.readFileSync('pack41.json','utf8'));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(3000);
await p.evaluate(()=>window.__goPage(1));await p.waitForTimeout(500);
for(const q of ['How do I spot a fork earlier in the middlegame?','Why do I keep missing a fork on move 12','what is wrong with my Italian opening f6 lines']){await p.fill('#q',q);await p.click('#send');await p.waitForTimeout(700);}
console.log('asked',await p.evaluate(()=>JSON.stringify(window.__suggest.asked().map(a=>a.k))));
console.log('suggestions',await p.evaluate(()=>JSON.stringify(window.__suggest.build().map(s=>[s.cmd,s.why]))));
await p.screenshot({path:'v44_a.png'});
await p.evaluate(()=>window.__goPage(2));await p.waitForTimeout(400);
await p.setInputFiles('.upl input[type=file]','fake_up.json');await p.waitForTimeout(800);
console.log('cele',await p.evaluate(()=>document.querySelector('.cele')&&document.querySelector('.cele').innerText));
await p.screenshot({path:'v44_b.png'});
await p.setInputFiles('.upl input[type=file]','fake_up.json');await p.waitForTimeout(500);
console.log('re-upload ->',await p.evaluate(()=>document.querySelector('#toast')&&document.querySelector('#toast').textContent));
await p.click('.cele .sugdo').catch(()=>{});await p.waitForTimeout(500);
console.log('errs',errs);await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript((pk)=>{window.claude={use:async()=>null};if(!localStorage.getItem('twincoach-scout'))localStorage.setItem('twincoach-scout',pk)},fs.readFileSync('pack41.json','utf8'));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(3000);
const freq=()=>p.evaluate(()=>{const k={};for(let i=0;i<500;i++){const a=window.__spars.pick();k[a]=(k[a]||0)+1}return k});
console.log('before',await freq());
await p.click('#scSpar');
await p.setInputFiles('#scoutLoad ~ input[type=file]','model.json');await p.waitForTimeout(800);
console.log('model stored',await p.evaluate(()=>!!localStorage.getItem('twincoach-model')),'pack still',await p.evaluate(()=>window.__OPPS.length));
console.log('after',await freq());
await p.evaluate(()=>{localStorage.removeItem('twincoach-arrive')});
for(let t=0;t<30;t++){await p.evaluate(()=>window.__spars.arrive());const c=await p.evaluate(()=>{const a=window.__spars.arrival();return a&&a.kind==='c'&&a.name});if(c)break;await p.evaluate(()=>{localStorage.removeItem('twincoach-arrive');document.querySelector('.hang .hrow button:last-child')&&document.querySelector('.hang .hico').click()});await p.evaluate(()=>{const x=[...document.querySelectorAll('.hang .hrow button')].pop();x&&x.click()});}
await p.click('.hang .hico');await p.waitForTimeout(300);console.log((await p.textContent('.hcard')).slice(0,400));
console.log('errs',errs);await b.close()})();

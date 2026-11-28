const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const pack=fs.readFileSync('pack41.json','utf8');
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript((pk)=>{window.claude={use:async()=>null};localStorage.setItem('twincoach-scout',pk)},pack);
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(3000);
await p.click('#scSpar');await p.waitForTimeout(500);
const kinds={};for(let i=0;i<40;i++){await p.evaluate(()=>{localStorage.removeItem('twincoach-arrive')});await p.evaluate(()=>window.__spars.arrive());const a=await p.evaluate(()=>{const x=window.__spars.arrival();return x&&(x.kind+':'+(x.k||''))});kinds[a]=(kinds[a]||0)+1;await p.evaluate(()=>document.querySelector('.hcard')&&0);await p.evaluate(()=>{const b=document.querySelector('.hang .hrow button:last-child');b&&b.click()});}
console.log('kinds over 40 arrivals',kinds);
await p.evaluate(()=>{localStorage.removeItem('twincoach-arrive')});await p.evaluate(()=>window.__spars.arrive());await p.waitForTimeout(800);
await p.screenshot({path:'v42_d1.png'});
await p.click('.hang .hico');await p.waitForTimeout(300);await p.screenshot({path:'v42_d2.png'});
console.log(await p.evaluate(()=>{let n=0,ok=0;for(let i=0;i<41;i++){const q=window.__spars.theirPuzzle(i);n++;if(q)ok++}return [ok,n]}));
const pz=await p.evaluate(()=>{for(let i=0;i<41;i++){const q=window.__spars.theirPuzzle(i);if(q)return [i,q.fen,q.best,q.san]}});console.log(pz);
const btn=await p.$('.hang .hrow button:nth-child(2)');if(btn&&/puzzle/i.test(await btn.textContent())){await btn.click();await p.waitForTimeout(800);await p.screenshot({path:'v42_d3.png'});console.log('screen puzzles?',await p.evaluate(()=>document.querySelector('#pzTitle')&&document.querySelector('#pzTitle').textContent))}
console.log('errs',errs);await b.close()})();

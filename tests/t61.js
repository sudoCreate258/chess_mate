const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const c=document.querySelector('.sdcard');const q=s=>{const n=document.querySelector(s);return n?!!n.closest('.sdcard'):'none'};
return {card:!!c,parent:c&&c.parentNode.id,scout:q('#scoutLoad'),ai:q('.aistyle'),mirror:q('#mirror'),notes:q('.pnotes'),rec:q('.sparrec'),vsKids:[...document.getElementById('vs').children].map(x=>x.id||x.className).join(',')}});
console.log(JSON.stringify(r));
await p.evaluate(()=>window.__sparDetails.open());await p.waitForTimeout(120);
await p.screenshot({path:'t61.png'});
// start spar still works
await p.evaluate(()=>{window.__goPage(0)});await p.waitForTimeout(400);
await p.evaluate(()=>{const t=[...document.querySelectorAll('button')].find(x=>/^Spar$/.test(x.textContent.trim()));if(t)t.click()});await p.waitForTimeout(500);await p.click('#vsNew').catch(e=>console.log('click',e.message));await p.waitForTimeout(1500);
console.log('moves-ok',await p.evaluate(()=>document.getElementById('vsStop').hidden===false));
console.log('errs',errs);await b.close()})();

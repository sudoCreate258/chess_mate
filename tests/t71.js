const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>[...document.getElementById('thread').children].map(c=>c.className.replace('msg coach ','')+':'+c.textContent.trim().slice(0,22)).join(' | ')));
console.log('train kids',await p.evaluate(()=>[...document.getElementById('train').children].map(c=>c.className)));
await p.evaluate(()=>window.__goPage(1));await p.waitForTimeout(500);
await p.evaluate(()=>{const c=document.querySelector('.trcard');const t=c.parentNode;t.scrollTo({left:t.scrollLeft+c.getBoundingClientRect().left-t.getBoundingClientRect().left-10})});await p.waitForTimeout(700);
await p.screenshot({path:'t71a.png'});
// start from a card
await p.evaluate(()=>{const b=[...document.querySelectorAll('.trcard .it button')][0];b&&b.click()});await p.waitForTimeout(900);
console.log('page after start',await p.evaluate(()=>Math.round(document.querySelector('.pager').scrollLeft/document.querySelector('.pager').clientWidth)));
await p.evaluate(()=>{[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Train').click()});await p.waitForTimeout(500);
await p.screenshot({path:'t71b.png'});
console.log(errs);await b.close()})();

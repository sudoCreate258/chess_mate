const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
await p.evaluate(()=>window.__goPage(1));await p.waitForTimeout(500);
console.log(await p.evaluate(()=>[...document.getElementById('thread').children].map(c=>c.className.replace('msg coach ','')).join(',')));
await p.evaluate(()=>{const c=document.querySelector('.curopt');const t=c.parentNode;t.scrollTo({left:t.scrollLeft+c.getBoundingClientRect().left-t.getBoundingClientRect().left-10})});await p.waitForTimeout(700);
await p.screenshot({path:'t69.png'});
for(const id of ['puzzle','critique','spar','twin','review','rehab']){
 await p.evaluate(()=>window.__goPage(1));
 const r=await p.evaluate(id=>{try{window.__curriculum.options.find(o=>o.id===id).run();return 'ok'}catch(e){return 'ERR '+e.message}},id);console.log(id,r);await p.waitForTimeout(700);
 await p.evaluate(()=>{const s=document.getElementById('vsStop');if(s&&!s.hidden)s.click()});}
console.log(errs);await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(700);
const fills=()=>p.evaluate(()=>{const r=[...document.querySelectorAll('#board rect')].slice(0,3).map(e=>getComputedStyle(e).fill+'|'+e.getAttribute('fill'));return r.join(' ; ')+' | vars '+getComputedStyle(document.documentElement).getPropertyValue('--sqD')});
console.log('start',await fills());
for(const v of ['classic','sage','green']){await p.selectOption('#tColour',v);await p.waitForTimeout(300);console.log(v,await fills());}
// sound toggle
console.log(await p.evaluate(()=>{const t=document.getElementById('tSound');return t.getAttribute('aria-pressed')+' '+t.textContent+' '+getComputedStyle(t).backgroundColor}));
await p.click('#tSound');await p.waitForTimeout(200);
console.log(await p.evaluate(()=>{const t=document.getElementById('tSound');return t.getAttribute('aria-pressed')+' '+t.textContent+' '+getComputedStyle(t).backgroundColor}));
// me page mode toggle
await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(400);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.modes button')].map(b=>b.textContent+':'+b.getAttribute('aria-pressed')+':'+getComputedStyle(b).backgroundColor).join(' | ')));
await p.click('.modes button:nth-child(1)');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.modes button')].map(b=>b.textContent+':'+b.getAttribute('aria-pressed')+':'+getComputedStyle(b).backgroundColor).join(' | ')));
await b.close();})();

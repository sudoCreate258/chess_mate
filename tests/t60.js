const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
await p.click('#scSpar');await p.waitForTimeout(600);
console.log(await p.evaluate(()=>{const pp=document.querySelector('.ppanel');return [...pp.children].map(c=>{const r=c.getBoundingClientRect();return (c.className||c.id)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' vis='+(c.offsetParent!==null)+' :: '+c.textContent.replace(/\s+/g,' ').slice(0,110)}).join('\n')}));
console.log(await p.evaluate(()=>[...document.querySelectorAll('.vs>*')].map(c=>(c.id||c.className)+':'+Math.round(c.getBoundingClientRect().height)).join(' ')));
await p.screenshot({path:'t60.png'});await b.close()})();

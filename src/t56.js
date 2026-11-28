const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
await p.evaluate(()=>{window.__pace.set(5);window.__goPage(0);[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Spar').click();document.getElementById('vsLevel').selectedIndex=1;const d=document.getElementById('vsSide');d.value='w';d.dispatchEvent(new Event('change'));document.getElementById('vsNew').click()});
await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const e=document.querySelector('.pacepill');const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return JSON.stringify({hidden:e.hidden,top:r.top,h:r.height,w:r.width,disp:cs.display,txt:e.textContent})}));
await p.screenshot({path:'t56.png',clip:{x:0,y:40,width:390,height:200}});await b.close()})();

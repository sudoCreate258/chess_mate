const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
await p.evaluate(()=>{window.__pace.set(5);window.__goPage(0);[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Spar').click();document.getElementById('vsLevel').selectedIndex=1;const d=document.getElementById('vsSide');d.value='w';d.dispatchEvent(new Event('change'));document.getElementById('vsNew').click()});
await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const o=[];document.querySelectorAll('.pg-play *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.right>395&&!e.closest('.ppanel,.pbtrack,.pbnt,svg,.pipsheet'))o.push((typeof e.className==='string'?e.className:e.tagName)+':'+Math.round(r.left)+'-'+Math.round(r.right))});return o.slice(0,10).join(' ; ')+' || pg '+document.querySelector('.pg-play').scrollWidth});
console.log(r);await b.close()})();

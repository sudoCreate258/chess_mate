const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async()=>({text:'ok'});s.limits=async()=>({});return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>({pgs:[...document.querySelectorAll('.pg')].map(g=>g.id+':'+g.className),panels:[...document.querySelectorAll('.ppanel')].map(pp=>pp.id+' '+[...pp.children].map(c=>c.id||c.className).join('|')),train:[...document.querySelectorAll('.train>*')].map(c=>c.id||c.className).join('|')})));
for(const i of [0,1,2,3]){await p.evaluate(i=>window.__goPage&&window.__goPage(i),i);await p.waitForTimeout(500);await p.screenshot({path:`v50_p${i}.png`});}
await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.__goPage(2));await p.waitForTimeout(800);
console.log(await p.evaluate(()=>[...document.querySelectorAll('#pgMe .tsl>.ts')].slice(2,6).map(t=>Math.round(t.offsetLeft)+','+Math.round(t.offsetTop)+' '+Math.round(t.offsetWidth)+'x'+Math.round(t.offsetHeight)).join(' | ')),errs);
await p.evaluate(()=>document.querySelectorAll('#pgMe .tsl>.ts')[3].scrollIntoView());await p.waitForTimeout(400);await p.screenshot({path:'me.png'});await b.close()})();

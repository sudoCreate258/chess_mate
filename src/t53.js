const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:360,height:640}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(2200);
for (const id of ['scPuz','scSpar','scTrain']) { await p.click('#'+id); await p.waitForTimeout(500); console.log(id, await p.evaluate(()=>{const t=document.querySelector('.toprow').getBoundingClientRect();return 'toprow '+Math.round(t.top)+' pressed='+[...document.querySelectorAll('.screens button')].filter(b=>b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-pressed')==='true').map(b=>b.id).join(',')+' pz='+(document.getElementById('pz')&&!document.getElementById('pz').hidden)}));}
await p.click('#scPuz');await p.waitForTimeout(600);await p.screenshot({path:'t53.png'});console.log(errs);await b.close()})();

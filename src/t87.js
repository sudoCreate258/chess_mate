const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');
for(const t of [1000,2000,3500,6000]){await p.waitForTimeout(t===1000?1000:t-[1000,2000,3500,6000][[1000,2000,3500,6000].indexOf(t)-1]);console.log(t,await p.evaluate(()=>document.getElementById('board').children.length+' sightHidden='+document.getElementById('sight').hidden+' sel='+document.querySelector('[aria-selected=true]').textContent));}
await b.close()})();

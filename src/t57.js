const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{const o=window.__OPPS||[];return o.length+' '+(o[0]?JSON.stringify(Object.keys(o[0])):'')+' '+(o[0]?JSON.stringify(o[0]).slice(0,600):'')}));
console.log(await p.evaluate(()=>JSON.stringify(window.__style&&window.__style.read&&window.__style.read()).slice(0,500)));
await b.close()})();

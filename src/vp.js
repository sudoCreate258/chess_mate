const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
for (const [w,h] of [[390,780],[375,667],[360,640],[412,915],[430,932]]) {
const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(2200);
const r=await p.evaluate(()=>{const g=s=>{const e=document.querySelector(s);if(!e)return s+':none';const r=e.getBoundingClientRect();return s+':'+Math.round(r.top)+'-'+Math.round(r.bottom)+(e.offsetParent===null?' HIDDEN':'')};return [g('.toprow'),g('#scTrain'),g('#scPuz'),g('#scSpar'),g('.bwrap'),g('.pwrap'),g('.sgb')].join('  ')});
console.log(w+'x'+h,r,errs.join(';'));
await p.close();}
await b.close()})();

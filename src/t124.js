const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
const r=await p.evaluate(async()=>{const g=GAMES[0];window.__gamefocus.set(g);const f=window.__gamefocus.get();let out={focus:f&&f[0],eng:typeof window.__eng};const t0=Date.now();while(window.__gamefocus.moments().length===0&&Date.now()-t0<60000){await new Promise(r=>setTimeout(r,500))}out.n=window.__gamefocus.moments().length;out.ms=Date.now()-t0;out.m=window.__gamefocus.moments().map(m=>m.label+'|'+m.reason);return out});
console.log(JSON.stringify(r),errs);await b.close()})();

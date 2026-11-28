const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__calls=[];const s=async(turns,opts)=>{window.__calls.push(turns);if(opts&&opts.onText)opts.onText({text:'ok'});return {text:'ok reply',truncated:false}};s.limits=async()=>({images:true});window.claude={use:async n=>n==='sample'?s:null};});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(600);
await p.click('#scSpar');await p.setInputFiles('#vs input[type=file]','real_pack.json');await p.setInputFiles('#vs input[type=file]','real_pack2.json');await p.waitForTimeout(1500);
for(let i=0;i<3;i++){await p.fill('#q','question number '+i);await p.keyboard.press('Control+Enter');await p.waitForTimeout(500);}
const r=await p.evaluate(()=>{const c=window.__calls;const last=c[c.length-1];return {n:c.length,turns:last.length,sizes:last.map(t=>t.content.length),hasHeat:/Heat meter/.test(last[last.length-1].content),hasScout:/Scouted rivals/.test(last[last.length-1].content),histHasBrief:last.slice(0,-1).some(t=>/Heat meter/.test(t.content))}});
console.log(JSON.stringify(r),errs.join('|'));await b.close();})();

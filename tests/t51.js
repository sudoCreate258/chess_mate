const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(2500);
await p.evaluate(()=>{window.__pace.set(0);const t=window.__tools.find(t=>t.name==='start_spar');console.log(JSON.stringify(t.execute({fen:'r1bq1rk1/ppp2ppp/2n5/3p4/8/2P2N2/PP3PPP/R1BQ1RK1 w - - 0 10',side:'w'})))});
await p.waitForTimeout(800);
await p.screenshot({path:'t51.png'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('.tray')].map(t=>t.textContent).join(' | ')),errs);await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(2500);
const sans='e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Ncb4 Qe4 c6 a3 Na6 d4 Nf4 Bxf4 exf4 Qxf4 Nxf4'.split(' ');
console.log('crit',await p.evaluate(async(s)=>JSON.stringify(await window.__banners.critical(s,'w',null)),sans));
await p.evaluate((s)=>window.__onLoss({sans:s,sfen:null,col:'w',opp:'Bob'}),sans);await p.waitForTimeout(6000);
console.log('thread',await p.evaluate(()=>[...document.querySelectorAll('.msg.coach')].slice(-1)[0].textContent.slice(0,160)));
console.log('banner',await p.evaluate(()=>window.__banners.build().map(b=>b.text).join(' | ')));
// captures
await p.evaluate(()=>{window.__pace.set(0);window.__tools.find(t=>t.name==='start_spar').execute({fen:'r1bq1rk1/ppp2ppp/2n5/3p4/8/2P2N2/PP3PPP/R1BQ1RK1 w - - 0 10',side:'w'})});await p.waitForTimeout(600);
await p.screenshot({path:'t52.png',clip:{x:0,y:90,width:390,height:520}});
console.log(errs);await b.close()})();

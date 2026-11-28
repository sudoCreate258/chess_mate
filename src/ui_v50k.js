const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
// seed time: 3 weeks of data
await p.evaluate(()=>{const T=window.__goals.time();const now=new Date();T.start=Date.now()-21*86400000;for(let i=0;i<20;i++){const d=new Date(now-i*86400000);const k=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);T.days[k]={blind:i%3?240:600,puzzles:900,coach:300};}localStorage.setItem('twincoach-time',JSON.stringify(T));});
await p.evaluate(()=>window.__goPage(1));await p.waitForTimeout(3500);
await p.click('#goChip');await p.waitForTimeout(1500);await p.click('#goChip');await p.waitForTimeout(1200);await p.screenshot({path:'v50_go.png'});
console.log(await p.evaluate(()=>JSON.stringify([window.__goals.status('blind'),window.__goals.state()])));
// update pack import
const pack={update:true,generated:'2026-10-24T12:00:00',new_games:1,summary:{last7:{games:6,wins:3,draws:0,losses:3,score_pct:50}},pgn:'[Event "x"]\n[White "amirdalv13"]\n[Black "zed"]\n[Result "0-1"]\n[WhiteElo "700"]\n[BlackElo "720"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 8. Nc3 Ncb4 9. a3 Nxc3 10. dxc3 Nc6 0-1',errors:[]};
console.log(await p.evaluate((pk)=>{window.__applyUpdate(pk);return JSON.stringify(JSON.parse(localStorage.getItem('twincoach-ingames')).slice(-1).map(g=>[g.opp,g.res,g.plies]))+' '+[...document.querySelectorAll('.msg')].slice(-2).map(m=>m.textContent.slice(0,140)).join(' | ')},pack));
console.log(errs);await b.close()})();

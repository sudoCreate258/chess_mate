const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const ctx=await b.newContext({viewport:{width:390,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
const url='file://'+process.cwd()+'/coach.html';
await p.goto(url);await p.waitForTimeout(1500);
// start a standard game, make moves
await p.evaluate(()=>{window.__goPage(0);[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Spar').click();const s=document.getElementById('vsLevel');s.value='5';s.dispatchEvent(new Event('change'));const d=document.getElementById('vsSide');d.value='w';d.dispatchEvent(new Event('change'));document.getElementById('vsNew').click()});await p.waitForTimeout(500);
async function mv(f,t){await p.evaluate(([f,t])=>{const B=window.__B;B.chess.move({from:f,to:t});B.last=B.chess.history({verbose:true}).slice(-1)[0];},[f,t]);}
await p.evaluate(()=>{const B=window.__B;B.chess.move({from:'e2',to:'e4'});document.getElementById('bFlip').click();document.getElementById('bFlip').click();});
await p.waitForTimeout(3500);
console.log('before',await p.evaluate(()=>JSON.stringify({hist:window.__B.chess.history(),sp:JSON.parse(localStorage.getItem('twincoach-spars')).map(g=>[g.moves.length,g.res,g.sfen])})));
await p.reload();await p.waitForTimeout(3500);
console.log('after',await p.evaluate(()=>JSON.stringify({vs:!!window.__B.vs,hist:window.__B.chess.history(),toast:document.getElementById('toast')&&document.getElementById('toast').textContent})));
// from FEN
await p.evaluate(()=>{window.__rehab.hold(window.__rehab.today(),2)});await p.waitForTimeout(2500);
console.log('fen game',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('twincoach-spars')).map(g=>[g.moves.length,!!g.sfen,g.paused,g.res]))));
await p.reload();await p.waitForTimeout(3500);
console.log('after2',await p.evaluate(()=>JSON.stringify({vs:!!window.__B.vs,fen:window.__B.chess.fen().slice(0,30),h:window.__B.chess.history().length,toast:document.getElementById('toast').textContent})));
console.log(errs);await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__goPage(0);[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Spar').click();document.getElementById('vsLevel').selectedIndex=1;document.getElementById('vsNew').click()});await p.waitForTimeout(400);
await p.evaluate(()=>{window.__B.chess.move({from:'e2',to:'e4'});window.__B.last=window.__B.chess.history({verbose:true}).slice(-1)[0];window.__B.vs.thinking=true;window.__B.chess.move({from:'e7',to:'e5'});document.getElementById('bFlip').click();document.getElementById('bFlip').click()});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>window.__B.chess.history().join(" "))),console.log(await p.evaluate(()=>[...document.querySelectorAll('#board rect[data-mk]')].map(r=>r.getAttribute('fill')).join(',')),errs);
await p.screenshot({path:'s45.png'});await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1200);await p.evaluate(()=>{[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Spar').click()});await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{window.__B.chess.load('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4');window.__goPage(0);const s=document.getElementById('board');const k=[...s.querySelectorAll('text,g,use,path')].filter(e=>!(e.tagName==='text'&&e.getAttribute('font-size')==='11')).slice(0,3).map(e=>e.outerHTML.slice(0,260));return k}));
await b.close()})();

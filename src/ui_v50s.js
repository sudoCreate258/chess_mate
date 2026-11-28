const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{window.__B.chess.load('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4');window.__goPage(0);[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Spar').click()});
const c=()=>p.evaluate(()=>document.getElementById('tCinema').click());
await c();await c();await p.waitForTimeout(600);
console.log(await p.evaluate(()=>[document.documentElement.getAttribute('data-cinema'),document.getElementById('tCinema').textContent,localStorage.getItem('twincoach-cinema-style')]));
await p.screenshot({path:'v50_neon.png'});await c();console.log(await p.evaluate(()=>[document.documentElement.getAttribute('data-cinema'),document.getElementById('tCinema').textContent]));console.log(errs);await b.close()})();

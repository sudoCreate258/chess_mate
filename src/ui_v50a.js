const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const PGN=`[Event "amirdalv13_chess vs gahhamamaja"]
[Site "Chess.com"]
[Date "2026-10-23"]
[White "amirdalv13_chess"]
[Black "gahhamamaja"]
[Result "1-0"]
[WhiteElo "152"]
[BlackElo "183"]
[TimeControl "900+10"]

1. e4 e5 2. Nf3 Nf6 3. d4 Nxe4 4. Nxe5 Qg5 5. Bxg5 Nxg5 6. f4 Ne4 7. Bb5 Bb4+ 8. c3 Bd6 9. Bc4 b5 10. Bxf7+ Ke7 11. O-O g5 12. Nd2 gxf4 13. Nxe4 c5 14. Qf3 cxd4 15. Nxd6 Kxd6 16. Qd5+ Kc7 17. Qxa8 Na6 18. Rac1 d6 19. cxd4+ Kb6 20. Qc6+ Ka5 21. Nc4+ Kb4 22. a3+ Kb3 23. Rf3+ Ka4 24. b3# 1-0`;
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async()=>({text:'ok'});s.limits=async()=>({});return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.__goPage(1));await p.waitForTimeout(500);
await p.fill('#q',PGN);await p.click('#send');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>({log:JSON.parse(localStorage.getItem('twincoach-ingames')).map(g=>[g.opp,g.res,g.why,g.plies,g.oe,g.me,g.col]),hard:window.__hard.state(),msgs:[...document.querySelectorAll('.msg')].slice(-3).map(m=>m.textContent.slice(0,160)),q:document.getElementById('q').value.length})));
await p.fill('#q',PGN);await p.click('#send');await p.waitForTimeout(500);
console.log('dup',await p.evaluate(()=>[...document.querySelectorAll('.msg')].slice(-1)[0].textContent.slice(0,120)), await p.evaluate(()=>window.__hard.state().lvl));
await p.evaluate(()=>window.__goPage(0));await p.waitForTimeout(500);
console.log('levels',await p.evaluate(()=>[...document.querySelectorAll('#vsLevel option')].map(o=>o.value+':'+o.textContent.slice(0,14))));
// engine in worker: play master level
await p.evaluate(()=>{const s=document.getElementById('vsLevel');s.value='11';s.dispatchEvent(new Event('change'))});
console.log('hardDepth',await p.evaluate(()=>[window.__hard.depth({depth:5,rand:0}),window.__hard.depth({depth:3,rand:25,book:'best'}),window.__hard.rand({depth:3,rand:25})]));
console.log('errs',errs);await b.close()})();

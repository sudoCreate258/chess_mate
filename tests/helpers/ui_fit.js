const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 for(const [w,h] of [[390,780],[390,667]]){
 const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(i,o)=>{const t='Develop the worst piece before you attack. That is the whole plan for this position and the data backs it up.';o&&o.onText&&o.onText({text:t});return {text:t}};s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(700);
 const over=async(label)=>console.log(w+'x'+h,label,JSON.stringify(await p.evaluate(()=>{const r=[];document.querySelectorAll('.pg,.pfront,.ppanel>*,#sight,.pg-coach .msg,.sp').forEach(e=>{if(e.offsetParent===null&&getComputedStyle(e).position!=='fixed')return;const cs=getComputedStyle(e);if(e.scrollHeight>e.clientHeight+2&&cs.overflowY!=='visible')r.push((e.id||e.className).toString().slice(0,24)+':'+e.scrollHeight+'>'+e.clientHeight)});return {doc:document.documentElement.scrollHeight+'/'+innerHeight,over:r}})));
 await over('train');
 await p.screenshot({path:`fit_${h}_play.png`});
 await p.click('#scPuz');await p.waitForTimeout(400);await over('puzzles');await p.screenshot({path:`fit_${h}_puz.png`});
 await p.click('#scSpar');await p.waitForTimeout(300);await over('spar');
 await p.click('#scTrain');await p.click('.train .it button >> nth=0');await p.waitForTimeout(800);await over('sight');await p.screenshot({path:`fit_${h}_sight.png`});
 await p.click('#sgExit');
 await p.fill('#q','what now');await p.click('#send');await p.waitForTimeout(500);
 await p.click('.pnav button:nth-child(2)');await p.waitForTimeout(600);await over('coach');await p.screenshot({path:`fit_${h}_coach.png`});
 await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(600);await over('stats');await p.screenshot({path:`fit_${h}_stats.png`});
 await p.click('.pnav button:nth-child(4)');await p.waitForTimeout(600);await over('twin');
 console.log(errs);await p.close()}
 await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 for(const H of [780,667]){const p=await b.newPage({viewport:{width:390,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.AudioContext=undefined});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(800);
 await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(600);
 for(let i=0;i<4;i++){await p.evaluate(i=>{const t=document.querySelector('#pgMe .tsl');t.scrollTo({left:t.clientWidth*i+ (i?10*i:0)})},i);await p.waitForTimeout(400);
  console.log(H,i,await p.evaluate(()=>[...document.querySelectorAll('#pgMe .ts')].map(s=>{const c=s.firstElementChild;return c.scrollHeight-c.clientHeight})));
  if(H==780)await p.screenshot({path:`me2_${i}.png`});}
 console.log('errs',errs);await p.close()}await b.close()})();

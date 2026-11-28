const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 for(const H of [780,667]){
 const p=await b.newPage({viewport:{width:390,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.AudioContext=undefined;window.__s=[];window.claude={use:async()=>{const s=async(i,o)=>{window.__s.push(JSON.stringify(i));const t='ok';o&&o.onText&&o.onText({text:t});return {text:t}};s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(900);
 console.log(H,'filter',await p.evaluate(()=>document.getElementById('pzFilter').value),'themes',await p.evaluate(()=>document.querySelectorAll('.throw').length));
 // nudge
 await p.evaluate(()=>window.__nudgeNow());await p.waitForTimeout(500);if(H==780)await p.screenshot({path:'v23_nudge.png'});
 await p.click('.nudge .go');await p.waitForTimeout(1200);
 console.log('screen after nudge',await p.evaluate(()=>[document.querySelector('.pager').scrollLeft,document.getElementById('pz').hidden,document.getElementById('pzTitle').textContent,document.getElementById('pzIdea').textContent.slice(0,90)]));
 await p.screenshot({path:`v23_puz_${H}.png`});
 console.log('pz overflow',await p.evaluate(()=>{const e=document.getElementById('pz');return [e.scrollHeight-e.clientHeight,e.getBoundingClientRect().height|0]}));
 // solve via hint x3 (show solution) to record a miss, then a themes check
 await p.click('#pzShow');await p.waitForTimeout(2500);
 console.log('after show',await p.evaluate(()=>[document.getElementById('pzIdea').textContent.slice(0,120),JSON.parse(localStorage.getItem('twincoach-themes')||'{}')]));
 // selection switching: free board
 await p.click('#bReset').catch(()=>{});await p.evaluate(()=>{});
 await p.evaluate(()=>{const e=[...document.querySelectorAll('.screens button')].find(x=>/Train/.test(x.textContent));e&&e.click()});await p.waitForTimeout(400);
 const bx=await p.locator('#board').boundingBox();const pos=sq=>({x:bx.x+bx.width*("abcdefgh".indexOf(sq[0])+.5)/8,y:bx.y+bx.height*(8-parseInt(sq[1])+.5)/8});
 await p.mouse.click(pos('e2').x,pos('e2').y);const t1=await p.evaluate(()=>document.querySelectorAll('#board [data-t],#board circle').length);
 await p.mouse.click(pos('g1').x,pos('g1').y);const dots=await p.evaluate(()=>[...document.querySelectorAll('#board circle')].length);
 console.log('dots after e2',t1,'after g1',dots);
 await p.screenshot({path:`v23_sel_${H}.png`});
 // Me
 await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(500);
 for(let i=0;i<5;i++){await p.evaluate(i=>{const t=document.querySelector('#pgMe .tsl');t.scrollTo({left:(t.clientWidth+10)*i})},i);await p.waitForTimeout(400);
  if(H==780)await p.screenshot({path:`v23_me${i}.png`});
  console.log('me page',i,await p.evaluate(()=>[...document.querySelectorAll('#pgMe .ts')].map(s=>{const c=s.firstElementChild;return c.scrollHeight-c.clientHeight}).join(',')));}
 // coach brief
 await p.click('.pnav button:nth-child(1)');await p.waitForTimeout(300);await p.fill('#q','what should I work on?').catch(()=>{});await p.click('#send').catch(()=>{});await p.waitForTimeout(900);
 console.log('brief has tracker',await p.evaluate(()=>/THEME TRACKER/.test(window.__s.join('')) && /1.5 years/.test(window.__s.join(''))));
 console.log('overflow',await p.evaluate(()=>[...document.querySelectorAll('.pg')].map(g=>g.scrollHeight-g.clientHeight)));
 console.log('errs',errs);await p.close();}
 await b.close()})();

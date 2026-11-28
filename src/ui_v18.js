const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__sent=[];window.AudioContext=undefined;window.claude={use:async()=>{const s=async(i,o)=>{window.__sent.push(typeof i==='string'?i:i[i.length-1].content);const t='Short coach reply.';o&&o.onText&&o.onText({text:t});return {text:t}};s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(700);
 console.log('avatar attrs',await p.evaluate(()=>[document.getElementById('av').getAttribute('data-mood'),document.getElementById('av').getAttribute('data-tier'),document.querySelectorAll('svg.av2').length]));
 await p.screenshot({path:'v18_play.png'});
 // start prophylaxis from plan (Thursday first item) on main board
 await p.click('.train .it button >> nth=0');await p.waitForTimeout(6000);
 console.log('sight open',await p.evaluate(()=>[!document.getElementById('sight').hidden,document.querySelectorAll('#board rect[data-sq]').length,document.getElementById('sgQ').textContent.slice(0,50)]));
 await p.screenshot({path:'v18_drill.png'});
 const box=await p.locator('#board').boundingBox();const pos=(sq,fl)=>({x:box.x+box.width*(("abcdefgh".indexOf(sq[0]))+.5)/8,y:box.y+box.height*(8-parseInt(sq[1])+.5)/8});
 await p.mouse.click(pos('e4').x,pos('e4').y);await p.waitForTimeout(500);console.log('msg',(await p.textContent('#sgMsg')).slice(0,80));
 console.log('xp',await p.evaluate(()=>JSON.parse(localStorage.getItem('twincoach-xp'))&&JSON.parse(localStorage.getItem('twincoach-xp')).xp));
 // tempo + snow
 await p.selectOption('#sgMode','tempo');await p.waitForTimeout(6500);
 console.log('after 6.5s tempo: mood',await p.evaluate(()=>document.getElementById('av').getAttribute('data-mood')));
 await p.screenshot({path:'v18_snow.png'});
 // answer fast x4 for hot
 for(let i=0;i<4;i++){const q=await p.textContent('#sgQ');let ans;if(/:\s*same diagonal/.test(q)||/knight move/.test(q)){const m=q.match(/[a-h][1-8]/g);const f=x=>[x.charCodeAt(0)-97,+x[1]-1];const [a,c]=[f(m[0]),f(m[1])];const dx=Math.abs(a[0]-c[0]),dy=Math.abs(a[1]-c[1]);ans=/diagonal/.test(q)?(dx===dy&&dx>0):((dx===1&&dy===2)||(dx===2&&dy===1));await p.click('#sgAns button:'+(ans?'first-child':'nth-child(2)'));}else{const light=(q.charCodeAt(0)-97+parseInt(q[1])-1)%2===1;await p.click('#sgAns button:'+(light?'first-child':'nth-child(2)'));}
  await p.waitForTimeout(250);await p.click('#sgAns button.go').catch(()=>{});await p.waitForTimeout(250);}
 await p.waitForTimeout(800);console.log('mood after streak',await p.evaluate(()=>[document.getElementById('av').getAttribute('data-mood'),JSON.parse(localStorage.getItem('twincoach-xp')).xp]));
 await p.screenshot({path:'v18_hot.png'});
 await p.click('#sgExit');await p.waitForTimeout(300);
 console.log('board restored',await p.evaluate(()=>document.querySelectorAll('#board rect[data-sq]').length));
 // school + tier into prompt
 await p.click('.pnav button:nth-child(4)');await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelector('.tsl').scrollTo({left:390}));await p.waitForTimeout(400);await p.screenshot({path:'v18_profile.png'});
 await p.selectOption('#schoolSel','attack');await p.selectOption('#tierSel','4');
 await p.click('.pnav button:nth-child(1)');await p.waitForTimeout(400);
 await p.fill('#q','plan?');await p.click('#send');await p.waitForTimeout(600);
 console.log('sent has school/tier',await p.evaluate(()=>{const t=window.__sent.slice(-1)[0];return [/COACHING SCHOOL: Attacking/.test(t),/TIER 4/.test(t),/LAST GAME/.test(t)]}));
 console.log('tier attr',await p.evaluate(()=>document.getElementById('av').getAttribute('data-tier')));
 await p.evaluate(()=>document.querySelector('.tsl').scrollTo({left:780}));await p.click('.pnav button:nth-child(4)');await p.waitForTimeout(500);await p.screenshot({path:'v18_rewards.png'});
 console.log(errs);await b.close()})();

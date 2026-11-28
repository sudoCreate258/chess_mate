const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 for(const H of [780,667]){
 const p=await b.newPage({viewport:{width:390,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__s=[];window.AudioContext=undefined;window.claude={use:async()=>{const s=async(i,o)=>{window.__s.push([JSON.stringify(i).slice(0,160),!!(o&&o.images)]);const t='Change: bigger board on Spar. Which screen size?';o&&o.onText&&o.onText({text:t});return {text:t}};s.limits=async()=>({images:{mediaTypes:['image/jpeg']}});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(900);
 console.log(H,'overflow',await p.evaluate(()=>[...document.querySelectorAll('.pg')].map(g=>g.scrollHeight-g.clientHeight)),'docH',await p.evaluate(()=>document.documentElement.scrollHeight),'board',await p.evaluate(()=>document.getElementById('board').getBoundingClientRect().width|0));
 await p.screenshot({path:`v20_bar_${H}.png`});
 await p.click('.sgb-btn');await p.waitForTimeout(300);const s1=await p.evaluate(()=>document.querySelector('.sgb-av').className);await p.waitForTimeout(900);
 console.log('avatar side after 1st',await p.evaluate(()=>document.querySelector('.sgb-av').className),'during',s1);
 await p.screenshot({path:`v20_sheet_${H}.png`});
 await p.fill('#sqText','Make the board bigger on Spar');await p.click('#sqSnap');await p.waitForTimeout(1500);
 console.log('img set via snap; track at',await p.evaluate(()=>document.getElementById('sstrack').scrollLeft));
 const r=await p.locator('#sqCv').boundingBox();
 await p.mouse.move(r.x+r.width*.3,r.y+r.height*.3);await p.mouse.down();await p.mouse.move(r.x+r.width*.5,r.y+r.height*.5,{steps:4});await p.mouse.up();
 await p.click('#mkArrow');await p.mouse.move(r.x+r.width*.6,r.y+r.height*.7);await p.mouse.down();await p.mouse.move(r.x+r.width*.8,r.y+r.height*.4,{steps:4});await p.mouse.up();
 await p.screenshot({path:`v20_mark_${H}.png`});
 await p.click('#mkBack');await p.waitForTimeout(500);await p.click('#sqSave');await p.waitForTimeout(1500);
 console.log('reply',await p.textContent('#sqReply'),'sent',await p.evaluate(()=>window.__s));
 await p.screenshot({path:`v20_saved_${H}.png`});
 await p.evaluate(()=>document.getElementById('sstrack').scrollTo({left:2*390}));await p.waitForTimeout(500);await p.screenshot({path:`v20_queue_${H}.png`});
 console.log('queue',await p.evaluate(()=>JSON.parse(localStorage.getItem('twincoach-ideas')).map(x=>[x.text,x.marks,x.marksText.slice(0,80),!!x.img])));
 await p.click('.sgb-btn');await p.waitForTimeout(700);console.log('2nd side',await p.evaluate(()=>document.querySelector('.sgb-av').className));
 await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(500);await p.evaluate(()=>{const t=document.querySelector('#pgMe .tsl');t.scrollTo({left:t.clientWidth*2})});await p.waitForTimeout(400);if(H==780)await p.screenshot({path:`v20_now.png`});
 console.log('errs',errs);await p.close();}
 await b.close()})();

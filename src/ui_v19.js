const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 for(const H of [780,667]){
 const p=await b.newPage({viewport:{width:390,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.AudioContext=undefined;window.claude={use:async()=>{const s=async(i,o)=>{const t='Short coach reply about loose pieces.';o&&o.onText&&o.onText(t);return {text:t}};return {sample:s,limits:()=>({}),tools:{}}}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(900);
 console.log(H,'tabs',await p.evaluate(()=>[...document.querySelectorAll('.pnav>button')].map(x=>x.textContent)),'baked',await p.evaluate(()=>window.__baked),'pages',await p.evaluate(()=>document.querySelectorAll('.pg').length));
 console.log('overflow',await p.evaluate(()=>[...document.querySelectorAll('.pg')].map(g=>[g.id,g.scrollHeight-g.clientHeight])), 'panelkids',await p.evaluate(()=>[...document.querySelector('.ppanel').children].filter(k=>k.offsetParent).map(k=>k.id||k.className.slice(0,12))));
 await p.screenshot({path:`v19_play_${H}.png`});
 await p.evaluate(()=>{const pn=document.querySelector('.ppanel');pn.scrollTo({left:pn.clientWidth+8})});await p.waitForTimeout(500);await p.screenshot({path:`v19_train_${H}.png`});
 await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(600);
 const n=await p.evaluate(()=>document.querySelector('#pgMe .tsl').children.length);console.log('me slides',n);
 for(let i=0;i<n;i++){await p.evaluate(i=>{const t=document.querySelector('#pgMe .tsl');t.scrollTo({left:t.clientWidth*i})},i);await p.waitForTimeout(350);
  const ov=await p.evaluate(i=>{const s=document.querySelector('#pgMe .tsl').children[i].firstElementChild;return [s.scrollHeight-s.clientHeight,s.getBoundingClientRect().height|0]},i);console.log('slide',i,'over',ov);
  if(H==780)await p.screenshot({path:`v19_me${i}.png`});}
 // chat in
 await p.click('.pnav button:nth-child(1)');await p.waitForTimeout(500);
 await p.fill('#form textarea, #q','how do I stop hanging pieces?').catch(()=>{});await p.click('#send').catch(()=>{});await p.waitForTimeout(1200);
 await p.screenshot({path:`v19_chat_${H}.png`});
 console.log('errs',errs);await p.close();}
 await b.close()})();

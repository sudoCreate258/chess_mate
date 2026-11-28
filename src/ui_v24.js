const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 for(const [W,H] of [[384,720],[390,667],[390,780],[480,950]]){
 const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.AudioContext=undefined;window.claude={use:async()=>{const s=async()=>({text:'ok'});s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(1500);
 const m=await p.evaluate(()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.top),Math.round(b.height)]};return {board:r('#board'),comp:r('.pcomp'),ta:r('.pcomp textarea'),pwrap:r('.pwrap'),tall:!!document.querySelector('.pwrap.tall'),docH:document.documentElement.scrollHeight,pgO:[...document.querySelectorAll('.pg')].map(g=>g.scrollHeight-g.clientHeight)}});
 console.log(W,H,JSON.stringify(m));
 await p.screenshot({path:`v24_play_${W}x${H}.png`});
 await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(600);
 const res=[];for(let i=0;i<6;i++){await p.evaluate(i=>{const t=document.querySelector('#pgMe .tsl');t.scrollTo({left:(t.clientWidth+10)*i})},i);await p.waitForTimeout(350);
  res.push(await p.evaluate(()=>[...document.querySelectorAll('#pgMe .ts>.card,#pgMe .ts>.sp')].map(c=>(c.scrollHeight-c.clientHeight)+'@'+(c.style.zoom||1)).join(' ')));
  if(W==384)await p.screenshot({path:`v24_me${i}.png`});}
 console.log('me cards over@zoom',res[0]);
 console.log('errs',errs);await p.close();}
 await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:1000,height:1700}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
 await p.addInitScript(()=>{window.__spoken=[];window.claude={use:async()=>{const s=async()=>({text:'x'});s.limits=async()=>({});return s}};
  const ss=window.speechSynthesis; if(ss){const o=ss.speak.bind(ss);ss.speak=u=>{window.__spoken.push(u.text);}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');
 await p.waitForTimeout(500);
 await p.click('#bSight'); await p.waitForTimeout(200);
 // colour
 for(let i=0;i<3;i++){const q=await p.textContent('#sgQ'); const light=(q.charCodeAt(0)-97+parseInt(q[1])-1)%2===1; await p.click('#sgAns button:'+(light?'first-child':'nth-child(2)')); console.log('colour',q,(await p.textContent('#sgMsg')).slice(0,40)); await p.click('#sgAns button'); }
 // find
 await p.selectOption('#sgMode','find'); await p.waitForTimeout(100);
 let q=(await p.textContent('#sgQ')).replace('Click ',''); await p.click('#sgBoard rect[data-sq="'+q+'"]'); console.log('find',q,await p.textContent('#sgMsg'));
 // yesno
 await p.selectOption('#sgMode','yesno'); console.log('yn',await p.textContent('#sgQ')); await p.click('#sgAns button:first-child'); console.log(await p.textContent('#sgMsg'));
 // tempo
 await p.selectOption('#sgMode','tempo'); console.log('tempo',await p.textContent('#sgQ'),'|',await p.textContent('#sgMsg')); 
 // route
 await p.selectOption('#sgMode','route'); console.log('route',await p.textContent('#sgQ'));
 // blind replay
 await p.selectOption('#sgMode','blindreplay'); for(let i=0;i<14;i++){const t=await p.textContent('#sgQ'); if(/^What is on/.test(t))break; await p.click('#sgAns button.go');} console.log('ask',await p.textContent('#sgQ'));
 await p.click('#sgAns button:first-child'); console.log(await p.textContent('#sgMsg'));
 // blindplay
 await p.selectOption('#sgMode','blindplay'); await p.fill('#sgIn','e4'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500); console.log('bp',await p.textContent('#sgQ'),'|',(await p.textContent('#sgMsg')).slice(0,60));
 await p.fill('#sgIn','Qh5'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); console.log('illegal',(await p.textContent('#sgMsg')).slice(0,120));
 // prophy
 await p.selectOption('#sgMode','prophy'); await p.waitForTimeout(6000); console.log('prophy',await p.textContent('#sgQ'));
 const sq=await p.evaluate(()=>1); 
 await p.click('#sgBoard rect[data-sq="e4"]'); await p.waitForTimeout(300); console.log(await p.textContent('#sgMsg'));
 // voice
 await p.check('#sgVoice'); await p.selectOption('#sgMode','colour'); await p.waitForTimeout(400); console.log('spoken',JSON.stringify(await p.evaluate(()=>window.__spoken)));
 console.log('errs',errs);
 await b.close();
})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async n=>{if(n!=='sample')return null;return async(input,opts)=>{const t='Look at the loose piece first. Which of his pieces is undefended?';opts&&opts.onText&&opts.onText({text:t,delta:t});return {text:t}}}}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(2500);
console.log('errs0',errs.join('|'));
console.log('guess:',await p.evaluate(()=>document.querySelector('#bd .bub.guess')?.textContent));
await p.screenshot({path:'v41_a.png'});
// coachq

await p.selectOption('#sgMode','coachq');await p.waitForTimeout(5000);
const types=[];
for(let i=0;i<6;i++){
 const q=await p.evaluate(()=>document.getElementById('sgQ').textContent);types.push(q.slice(0,60));
 // click a square (any) or advantage button
 const hasBtn=await p.evaluate(()=>document.querySelectorAll('#sgAns button').length>0&&!/Next/.test(document.querySelector('#sgAns button').textContent));
 if(hasBtn) await p.click('#sgAns button:nth-child(2)',{force:true});
 else {const bb=await p.evaluate(()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.x,r.y,r.width]});await p.mouse.click(bb[0]+bb[2]*.5,bb[1]+bb[2]*.5);}
 await p.waitForTimeout(500);
 console.log(i,q.slice(0,70),'=>',await p.evaluate(()=>document.getElementById('sgMsg').textContent.slice(0,110)),'|',await p.evaluate(()=>[...document.querySelectorAll('#sgAns button')].map(b=>b.textContent).join('/')));
 if(i===0){await p.click('#sgAns button:nth-child(1)',{force:true});await p.waitForTimeout(800);console.log(' explain:',await p.evaluate(()=>document.getElementById('sgMsg').textContent.slice(0,100)));await p.screenshot({path:'v41_b.png'});}
 await p.evaluate(()=>{const n=[...document.querySelectorAll('#sgAns button')].find(b=>b.textContent==='Next');n&&n.click()});await p.waitForTimeout(4500);
}
console.log('errs1',errs.join('|'));
// blind replay forward button
await p.selectOption('#sgMode','blindreplay');await p.waitForTimeout(800);
for(let i=0;i<14;i++){const ok=await p.evaluate(()=>{const n=[...document.querySelectorAll('#sgAns button')].find(b=>/Next move/.test(b.textContent));if(n){n.click();return 1}return 0});if(!ok)break;await p.waitForTimeout(100);}
console.log('ask phase:',await p.evaluate(()=>document.getElementById('sgQ').textContent));
await p.click('#sgAns button:nth-child(1)',{force:true});await p.waitForTimeout(300);
console.log('after answer buttons:',await p.evaluate(()=>[...document.querySelectorAll('#sgAns button')].map(b=>b.textContent).join('/')));
await b.close();})();

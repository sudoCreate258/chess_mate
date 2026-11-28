const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
await p.evaluate(()=>{[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Puzzles').click()});await p.waitForTimeout(900);
console.log(await p.evaluate(()=>{const z=document.getElementById('pz');return [...z.children].map(c=>c.className+'#'+c.id+' w'+Math.round(c.getBoundingClientRect().width)+' h'+Math.round(c.getBoundingClientRect().height)+' "'+c.textContent.trim().slice(0,60)+'"').join('\n')}));
console.log(await p.evaluate(()=>[...document.querySelector('.ppanel').children].map(c=>(c.id||c.className)+':'+(c.hidden?'h':'v')).join(' ')));
await p.screenshot({path:'t73.png'});await b.close()})();

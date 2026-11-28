const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
await p.evaluate(()=>{window.__avSay("Your loss turned on move 14: Nxf7. A long message that keeps going so it has to scroll across the banner by itself.",9000);window.__pipActs=[{label:'Coach',run(){}},{label:'Hint',run(){}}];window.__showActs(window.__pipActs,9000)});
await p.waitForTimeout(1800);await p.screenshot({path:'t54a.png'});
console.log(await p.evaluate(()=>{const b=document.querySelector('.pipbn');const r=b.getBoundingClientRect();return 'banner '+Math.round(r.top)+' h'+Math.round(r.height)+' hidden='+b.hidden+' acts='+b.querySelectorAll('.pipact').length}));
await p.click('.pbnm');await p.waitForTimeout(400);
await p.evaluate(()=>{const sb=document.querySelector('.psbody');for(let i=0;i<6;i++){const d=document.createElement('div');d.className='psm';d.textContent='x '.repeat(300);sb.insertBefore(d,sb.firstChild)}});
console.log('scrollable',await p.evaluate(()=>{const s=document.querySelector('.psbody');s.scrollTop=300;return s.scrollHeight>s.clientHeight&&s.scrollTop>0}));
await p.screenshot({path:'t54b.png'});
// decay
await p.evaluate(()=>{document.querySelector('.pipsheet .pshead button').click();window.__pace.set(5);window.__goPage(0);[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Spar').click();document.getElementById('vsLevel').selectedIndex=1;const d=document.getElementById('vsSide');d.value='w';d.dispatchEvent(new Event('change'));document.getElementById('vsNew').click()});
await p.waitForTimeout(7500);
console.log('decay',await p.evaluate(()=>{const d=document.querySelector('.decayveil');return d.style.display+' d='+d.style.getPropertyValue('--d')+' | '+document.querySelector('.pacepill .pt').textContent+' | hist '+window.__B.chess.history().join(' ')}),errs);
await p.screenshot({path:'t54c.png'});await b.close()})();

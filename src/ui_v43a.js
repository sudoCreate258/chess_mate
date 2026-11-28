const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null};localStorage.setItem('twincoach-pznudge',JSON.stringify({every:1,cap:2,sound:true,shake:true,voice:true,quiet:false}))});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.__pznudge.fire());await p.waitForTimeout(200);
console.log('shake class',await p.evaluate(()=>document.body.classList.contains('pzshake')),'card',await p.evaluate(()=>!document.querySelector('.pznudge').hidden));
await p.screenshot({path:'v43_a.png'});

await p.evaluate(()=>{document.querySelector('.pznudge').hidden=true});
await p.waitForTimeout(70000);
console.log('auto after ~70s: state',await p.evaluate(()=>JSON.stringify(window.__pznudge.state())),'card',await p.evaluate(()=>!document.querySelector('.pznudge').hidden));
await p.evaluate(()=>window.__goPage(2));await p.waitForTimeout(500);
console.log('settings rows',await p.evaluate(()=>document.querySelectorAll('.pzset .pzrow').length));
console.log('errs',errs);await b.close()})();

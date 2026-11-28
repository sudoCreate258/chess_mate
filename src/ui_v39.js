const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(2000);
console.log('errs0',errs.join('|'));
await p.selectOption('#sgTime','3');
for(const m of ['best','verdict','critique','endcall']){
 await p.selectOption('#sgMode',m);await p.waitForTimeout(4500);
 const s=await p.evaluate(()=>({q:document.getElementById('sgQ').textContent.slice(0,70),btns:[...document.querySelectorAll('#sgAns button')].map(b=>b.textContent||'board').join('/'),bar:!document.querySelector('.sgtbar').hidden,tl:!document.querySelector('#sgTime').parentElement.hidden}));
 console.log(m,JSON.stringify(s));
 if(m==='best') await p.screenshot({path:'v39_a.png'});
 await p.waitForTimeout(3300);
 console.log(' after timeout:',await p.evaluate(()=>document.getElementById('sgMsg').textContent.slice(0,120)));
}
await p.selectOption('#sgTime','off');
await p.selectOption('#sgMode','verdict');await p.waitForTimeout(4000);await p.click('#sgAns button:nth-child(3)',{force:true});await p.waitForTimeout(500);console.log('answer:',await p.evaluate(()=>document.getElementById('sgMsg').textContent.slice(0,140)));
await p.click('#sgExit');
// streak
await p.click('#scPuz');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>[document.getElementById('svGo').textContent,document.getElementById('gbGo').textContent,document.getElementById('gbGo').hidden]));
await p.click('#svGo');await p.waitForTimeout(500);
for(let i=0;i<3;i++){await p.click('#pzShow');await p.waitForTimeout(2300);console.log('svLb',await p.evaluate(()=>document.getElementById('svLb').textContent));}
await p.waitForTimeout(1500);
console.log('report',await p.evaluate(()=>document.getElementById('svRep').innerText),errs.join('|'));
await p.screenshot({path:'v39_b.png'});
await b.close();})();

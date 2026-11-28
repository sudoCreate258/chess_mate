const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const docs=fs.readdirSync('scoutdocs2').map(f=>JSON.parse(fs.readFileSync('scoutdocs2/'+f)));
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(d=>{window.claude={use:async n=>n==='db'?{collection:()=>({get:async()=>({docs:d.map(x=>({data:()=>x}))})}),doc:()=>({get:async()=>({exists:false})})}:null};},docs);
await p.goto('file://'+process.cwd()+'/test_page.html');
await p.waitForFunction(()=>window.__scout&&window.__scout.pack()&&window.__scout.pack().opponents.length>=41,null,{timeout:20000}).catch(()=>{});
await p.waitForTimeout(2500);
console.log('errs',errs.join('|'));
console.log('auto sight open:',await p.evaluate(()=>[!document.getElementById('sight').hidden,document.getElementById('sgMode').value,document.getElementById('sgQ').textContent]));
await p.screenshot({path:'v36_a.png'});
for(const m of ['critique','endcall']){
 await p.selectOption('#sgMode',m);await p.waitForTimeout(3500);
 console.log(m,await p.evaluate(()=>[document.getElementById('sgQ').textContent,[...document.querySelectorAll('#sgAns button')].map(b=>b.textContent).join('/'),document.getElementById('sgMsg').textContent]));
 await p.click('#sgAns button:nth-child(2)',{force:true}).catch(()=>{});await p.waitForTimeout(2500);
 console.log(' ans',await p.evaluate(()=>document.getElementById('sgMsg').textContent));
}
await p.screenshot({path:'v36_b.png'});
await p.click('#sgExit');await p.waitForTimeout(400);await p.screenshot({path:'v36_c.png'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('#vsLevel optgroup')].map(g=>g.label+' ('+g.children.length+')')));
console.log(await p.evaluate(()=>Object.keys(window.__peer).length+' overlaps; top: '+JSON.stringify(Object.entries(window.__peer).sort((a,b)=>b[1].pct-a[1].pct).slice(0,3))));
// great spar
await p.click('#scSpar');await p.selectOption('#vsLevel','g:tal');await p.click('#vsNew');await p.waitForTimeout(3000);
console.log('great',await p.evaluate(()=>[document.getElementById('vsLevel').value,Object.keys(window.__SCOUT['scout:g-tal:own']).length,document.querySelector('.bcap')&&document.querySelector('.bcap').textContent.slice(0,100)]),errs.join('|'));
await p.screenshot({path:'v36_d.png'});
const q=await b.newPage({viewport:{width:1280,height:800}});await q.addInitScript(()=>{window.claude={use:async()=>null}});await q.goto('file://'+process.cwd()+'/test_page.html');await q.waitForTimeout(2500);await q.screenshot({path:'v36_w1.png'});await q.click('.pnav button:nth-child(2)');await q.waitForTimeout(500);await q.screenshot({path:'v36_w2.png'});
await b.close();})();

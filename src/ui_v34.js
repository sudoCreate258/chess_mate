const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const docs=fs.readdirSync('scoutdocs').map(f=>JSON.parse(fs.readFileSync('scoutdocs/'+f)));
for(const [w,h] of [[390,780],[600,900]]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(d=>{window.claude={use:async n=>n==='db'?{collection:()=>({get:async()=>({docs:d.map(x=>({data:()=>x}))})})}:null};},docs);
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(1500);
console.log(w,await p.evaluate(()=>({opps:window.__scout.pack()&&window.__scout.pack().opponents.length,groups:document.querySelectorAll('#pgMe .mgroups button').length,secs:document.querySelectorAll('#pgMe .tsl>.ts').length})));
await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(600);await p.screenshot({path:'v34_a'+w+'.png'});
await p.click('#pgMe .mgroups button:nth-child(5)');await p.waitForTimeout(900);await p.screenshot({path:'v34_b'+w+'.png'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('#pgMe .mgroups button')].map(b=>b.getAttribute('aria-current')).join(',')),errs.join('|'));
await p.close();}
await b.close();})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const docs=fs.readdirSync('scoutdocs2').map(f=>JSON.parse(fs.readFileSync('scoutdocs2/'+f)));
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(d=>{window.claude={use:async n=>n==='db'?{collection:()=>({get:async()=>({docs:d.map(x=>({data:()=>x}))})}),doc:()=>({get:async()=>({exists:false})})}:null};},docs);
const t0=Date.now();await p.goto('file://'+process.cwd()+'/test_page.html');
await p.waitForFunction(()=>window.__scout&&window.__scout.pack()&&window.__scout.pack().opponents.length>=41,null,{timeout:20000}).catch(()=>{});
console.log('opps',await p.evaluate(()=>window.__scout.pack()&&window.__scout.pack().opponents.length),'ms',Date.now()-t0);console.log('errs',errs.join('|'));console.log(await p.evaluate(()=>['pzRate','gbLb','specLb','gbGo'].map(i=>i+':'+!!document.getElementById(i)).join(' ')));
await p.click('#scPuz');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>({rate:document.getElementById('pzRate').textContent,gb:document.getElementById('gbLb').textContent,spec:document.getElementById('specLb').textContent})));
await p.screenshot({path:'v35_a.png'});
// fill the meter via storage then reload, activate
await p.evaluate(()=>localStorage.setItem('twincoach-gb','1'));await p.reload();await p.waitForTimeout(900);await p.click('#scPuz');await p.waitForTimeout(700);
console.log('ready',await p.evaluate(()=>[document.getElementById('gbLb').textContent,document.getElementById('gbGo').hidden]));
await p.click('#gbGo',{force:true});await p.waitForTimeout(600);
console.log('on',await p.evaluate(()=>document.getElementById('gbLb').textContent));
await p.click('#pzShow');await p.waitForTimeout(1500);
console.log('after giveup',await p.evaluate(()=>[document.getElementById('gbLb').textContent,document.getElementById('pzTitle').textContent.slice(0,30)]));
// cycle card
await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(500);await p.click('#pgMe .mgroups button:nth-child(3)');await p.waitForTimeout(900);await p.screenshot({path:'v35_b.png'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('#pgMe .cybox > *')].map(e=>e.textContent.slice(0,60)).join(' | ')),errs.join('|'));
await b.close();})();

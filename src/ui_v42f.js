const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript((pk)=>{window.claude={use:async()=>null};localStorage.setItem('twincoach-scout',pk)},fs.readFileSync('pack41.json','utf8'));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(3000);
const freq=()=>p.evaluate(()=>{const k={};for(let i=0;i<500;i++){const a=window.__spars.pick();k[a]=(k[a]||0)+1}return k});
console.log('neutral',await freq());
// win streak
await p.evaluate(()=>{const sp=[1,2,3].map(i=>({id:'t'+i,opp:'X',lk:'5',col:'w',t:Date.now(),moves:['e4','e5'],res:'W'}));localStorage.setItem('twincoach-spars',JSON.stringify(sp))});await p.reload();await p.waitForTimeout(3000);
console.log('3 wins',await freq());
await p.evaluate(()=>{const sp=[1,2,3].map(i=>({id:'t'+i,opp:'X',lk:'5',col:'w',t:Date.now(),moves:['e4','e5'],res:'L'}));localStorage.setItem('twincoach-spars',JSON.stringify(sp))});await p.reload();await p.waitForTimeout(3000);
console.log('3 losses',await freq());
// position similarity: wait for index, start a puzzle from their puzzle
await p.waitForTimeout(22000);console.log('pos built',await p.evaluate(()=>window.__spars.posReady()));
await p.click('#scPuz');await p.evaluate(()=>{window.__spars.arrive});
// forged: use opponent 0's own game position as a puzzle
const fen=await p.evaluate(()=>{const o=window.__OPPS[0],g=o.own.find(g=>g.m.split(' ').length>14);const c=new Chess();g.m.split(' ').slice(0,10).forEach(m=>c.move(m));return c.fen()});
await p.evaluate((f)=>{startPuzzle&&0},fen).catch(()=>{});
console.log(fen);
await p.evaluate((f)=>{window.__probeFen=f},fen);console.log('why',await p.evaluate(()=>window.__spars.why()));
for(const f of ['peak','mid','out'])await p.evaluate(([f])=>{document.body.insertAdjacentHTML('beforeend','<div id="t'+f+'" style="position:fixed;top:'+({peak:0,mid:60,out:120}[f])+'px;left:10px;background:#fff;z-index:99">'+window.__spars.formSvg(f,'Test '+f,false)+'</div>');},[f]);
await p.evaluate(()=>{document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;top:0;left:80px;background:#fff;z-index:99">'+window.__spars.formSvg('peak','O',true)+'</div>')});
await p.screenshot({path:'v42_f1.png',clip:{x:0,y:0,width:200,height:200}});
console.log('errs',errs);await b.close()})();

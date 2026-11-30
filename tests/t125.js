const {chromium}=require('./lib/pw');const {boardStill}=require('./lib/board');
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async()=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
await p.evaluate(()=>{document.getElementById('vsTc').value='15+10';document.getElementById('vsTc').dispatchEvent(new Event('change'));document.getElementById('scSpar')&&document.getElementById('scSpar').click();document.getElementById('vsNew').click()});await p.waitForTimeout(800);
// play e4 as white
async function sq(s){await boardStill(p);const r=await p.evaluate(s=>{const B=window.__B,F='abcdefgh',f=F.indexOf(s[0]),rk=+s[1]-1,x=B.flipped?(7-f)*50:f*50,y=B.flipped?rk*50:(7-rk)*50,bb=document.getElementById('board').getBoundingClientRect();return [bb.left+(x+25)*bb.width/400,bb.top+(y+25)*bb.height/400]},s);await p.mouse.click(r[0],r[1]);}
const live0=await p.evaluate(()=>!!window.__B.vs);
await sq('e2');await sq('e4');await p.waitForTimeout(2500);
console.log('live',live0,'moves',await p.evaluate(()=>window.__B.chess.history().join(' ')));
await p.evaluate(()=>window.__study.menu());await p.waitForTimeout(800);
console.log('after study: vs',await p.evaluate(()=>!!window.__B.vs),'snap',await p.evaluate(()=>window.__sparsnap.get()&&window.__sparsnap.get().sans.join(' ')),'bar visible',await p.evaluate(()=>!document.querySelector('.sparresume').hidden));
await p.waitForTimeout(800);
await p.evaluate(()=>[...document.querySelectorAll('.sparresume button')][0].click());await p.waitForTimeout(800);
console.log('resumed vs',await p.evaluate(()=>!!window.__B.vs),'moves',await p.evaluate(()=>window.__B.chess.history().join(' ')),'screen',await p.evaluate(()=>document.documentElement.className),'clock',await p.evaluate(()=>document.getElementById('clocks').textContent));
console.log(errs);await b.close()})();

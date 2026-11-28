const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const pack=fs.readFileSync('real_pack2.json','utf8');
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript((pk)=>{window.claude={use:async()=>null};localStorage.setItem('twincoach-scout',pk)},pack);
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(2500);
await p.click('#scSpar');await p.waitForTimeout(1800);
console.log('members',await p.evaluate(()=>window.__spars.members().length),'omega',JSON.stringify(await p.evaluate(()=>window.__spars.omega())));
console.log('hang visible',await p.evaluate(()=>{const h=document.querySelector('.hang');return [h.hidden,h.querySelectorAll('.hico').length,h.getBoundingClientRect().height]}));
await p.screenshot({path:'v42_c1.png'});
await p.click('.hang .hico');await p.waitForTimeout(300);await p.screenshot({path:'v42_c2.png'});
await p.click('.hang .hgo');await p.waitForTimeout(1500);
// play a few moves as white via geometry
const bb=await p.evaluate(()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.x,r.y,r.width]});
async function mv(f,t){const s=bb[2]/8;const flip=await p.evaluate(()=>document.querySelector('#board').innerHTML.length&&0);
 const sq=(x)=>{const c='abcdefgh'.indexOf(x[0]),r=+x[1];return [bb[0]+(c+.5)*s,bb[1]+(8-r+.5)*s]};
 const a=sq(f),c=sq(t);await p.mouse.click(a[0],a[1]);await p.waitForTimeout(150);await p.mouse.click(c[0],c[1]);await p.waitForTimeout(2500);}
await mv('e2','e4');await mv('g1','f3');await mv('f1','c4');
console.log('after moves',JSON.stringify(await p.evaluate(()=>window.__spars.list().map(g=>[g.opp,g.lk,g.moves.length,g.res,g.chal]))));
await p.screenshot({path:'v42_c3.png'});
// start a new game: first one should park
await p.click('#vsNew').catch(()=>{});await p.waitForTimeout(800);
console.log('tally',JSON.stringify(await p.evaluate(()=>window.__spars.tally())));
// reload: persistence
await p.reload();await p.waitForTimeout(2500);
console.log('after reload',JSON.stringify(await p.evaluate(()=>window.__spars.tally())));
await p.click('#scSpar');await p.waitForTimeout(500);
await p.evaluate(()=>{const e=window.__spars.list().find(g=>!g.res);window.__spars.resume(e)});await p.waitForTimeout(2500);
console.log('resumed plies',await p.evaluate(()=>B&&0).catch(()=>''),await p.evaluate(()=>document.querySelector('.sparrec')?document.querySelectorAll('.sparrec')[0].textContent.slice(0,150):'nobox'));
await p.screenshot({path:'v42_c4.png'});
// resign
await p.click('#vsStop');await p.waitForTimeout(500);
console.log('after resign',JSON.stringify(await p.evaluate(()=>window.__spars.tally())),JSON.stringify(await p.evaluate(()=>window.__spars.chal())));
console.log('errs',errs);await b.close()})();

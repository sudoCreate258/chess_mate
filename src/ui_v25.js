const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
for (const [w,h] of [[390,667],[390,780],[384,720]]) {
const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/test_page.html'); await p.waitForTimeout(800);
const info=await p.evaluate(()=>({n:window.__study.lib.length,d:window.__study.dropped}));
console.log(w,h,JSON.stringify(info),errs.join('|'));
if(w===390&&h===667){
 await p.screenshot({path:'v25_a.png'});
 const btns=await p.$$('.tcard.stdy .it button'); console.log('study rows',btns.length);
 await btns[0].click(); await p.waitForTimeout(1200);
 const st=await p.evaluate(()=>({msg:document.getElementById('stMsg').textContent,chip:document.getElementById('stChip').textContent,panelHidden:document.getElementById('study').hidden}));
 console.log(JSON.stringify(st)); await p.screenshot({path:'v25_b.png'});
 // click a piece of the side to move and read dots
 const g=await p.evaluate(()=>{const c=window.__study.lib; return null});
 await p.click('#stHint'); await p.waitForTimeout(200);
 const dots=await p.evaluate(()=>document.querySelectorAll('#board circle').length);
 console.log('dots/circles',dots);
 // play whole game via Show move
 for(let i=0;i<80;i++){ const ov=await p.evaluate(()=>/Game finished/.test(document.getElementById('stMsg').textContent)); if(ov)break; await p.click('#stShow').catch(()=>{}); await p.waitForTimeout(1000);}
 console.log((await p.evaluate(()=>document.getElementById('stMsg').textContent)).slice(0,160));
 await p.screenshot({path:'v25_c.png'});
 await p.click('#stExit'); await p.waitForTimeout(300);
 console.log('after exit train hidden:',await p.evaluate(()=>document.getElementById('train').hidden), errs.join('|'));
}
const over=await p.evaluate(()=>{const e=document.querySelector('.pfront');return [document.documentElement.scrollHeight,innerHeight]});
console.log('scroll',over);
await p.close();}
await b.close();})();

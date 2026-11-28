const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
for(const [w,h] of [[390,667],[384,720]]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(700);
await p.click('#scPuz');await p.waitForTimeout(800);
console.log(w,h,await p.evaluate(()=>({lb:document.getElementById('specLb').textContent,pw:document.querySelector('.pwrap').scrollHeight+'/'+document.querySelector('.pwrap').clientHeight,doc:document.documentElement.scrollHeight})));
await p.screenshot({path:'v27_a'+w+'.png'});
// difficulty follows heat
const r=await p.evaluate(()=>{const out={};for(const h of [0,1]){window.__heat.get().h=h;const a=[];for(let i=0;i<30;i++)a.push(window.__heat.pick().rating);out[h]=Math.round(a.reduce((x,y)=>x+y,0)/a.length);}return out;});
console.log(JSON.stringify(r));
const ev=await p.evaluate(()=>{const H=window.__heat,P0={id:'x',rating:600};const o=[];H.get().h=.5;H.upd(1,{id:'a',rating:1500},false,10);o.push(H.get().h.toFixed(2));H.upd(0,{id:'b',rating:300},false,30);o.push(H.get().h.toFixed(2));H.upd(0,{id:'c',rating:2200},false,30);o.push(H.get().h.toFixed(2));H.upd(0,{id:'d',rating:900},true,30);o.push(H.get().h.toFixed(2));return o});console.log(ev.join(' '),errs.join('|'));
await p.close();}
await b.close();})();

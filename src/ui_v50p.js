const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1200);
await p.evaluate(()=>window.__cinema.set(true));await p.waitForTimeout(300);
console.log(JSON.stringify(await p.evaluate(()=>{const out={};document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<150||r.height<60)return;const bg=getComputedStyle(e).backgroundColor;if(/rgba?\((2[0-9]{2}|1[5-9][0-9])/.test(bg)){const k=(e.id?'#'+e.id:'')+'.'+String(e.className).split(' ')[0]+' '+e.tagName+' '+bg;out[k]=(out[k]||0)+1}});return out}),null,1));
await b.close()})();

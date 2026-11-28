const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:1100,height:800}})).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(2000);
console.log(await p.evaluate(()=>{const r=e=>{const x=document.querySelector(e);if(!x)return e+':none';const b=x.getBoundingClientRect();return e+':'+Math.round(b.width)+'x'+Math.round(b.height)+'@'+Math.round(b.top)};return ['#board','.pwrap','.pcoach','#train','.pnav','.sgb','#pgPlay'].map(r).join('\n')}));
await p.screenshot({path:'pl.png'});await b.close()})();

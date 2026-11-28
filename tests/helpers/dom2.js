const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(2200);
await p.evaluate(()=>{window.__avSay('Hello this is Pip speaking about your game',4000)});
console.log(await p.evaluate(()=>{const w=document.querySelector('.pwrap');const d=(e)=>(e.className||e.id||e.tagName).toString().split(' ').slice(0,2).join('.')+'['+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)+']';return d(w)+'\n'+[...w.children].map(c=>d(c)+' > '+[...c.children].map(d).join(' ; ')).join('\n')}));
await p.screenshot({path:'dom2.png'});await b.close()})();

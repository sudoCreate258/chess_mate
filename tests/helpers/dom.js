const {chromium}=require('../lib/pw');
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1800);
console.log(await p.evaluate(()=>{const f=document.querySelector('.pfront');const d=(e,n)=>e.className?.toString().split(' ')[0]+'#'+e.id;return [...f.children].map(c=>d(c)+'['+Math.round(c.getBoundingClientRect().top)+'-'+Math.round(c.getBoundingClientRect().bottom)+'] > '+[...c.children].map(x=>d(x)+'['+Math.round(x.getBoundingClientRect().top)+']').join(', ')).join('\n')}));
await b.close()})();

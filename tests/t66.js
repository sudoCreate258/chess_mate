const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const m=document.getElementById('pgMe');const d=(n,k)=>(n.tagName+'.'+n.className.toString().slice(0,30)+'#'+n.id);return [...m.children].map(c=>d(c)+' ['+[...c.children].slice(0,12).map(x=>d(x)).join(' | ')+']').join('\n')}));
await b.close()})();

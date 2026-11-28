const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>[...document.querySelector('.pfront').children].map(c=>{const r=c.getBoundingClientRect();return (c.id||c.className)+' '+Math.round(r.top)+'-'+Math.round(r.bottom)+' "'+c.textContent.trim().slice(0,40)+'"'}).join('\n')));
await b.close()})();

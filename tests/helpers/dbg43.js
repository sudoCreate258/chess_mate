const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript(()=>{window.claude={use:async()=>null};localStorage.setItem('twincoach-pznudge',JSON.stringify({every:1,cap:2,sound:true,shake:true,voice:true,quiet:false}))});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(2000);
console.log(await p.evaluate(()=>[window.__pznudge.parts(),window.__pznudge.quiet(),JSON.stringify(window.__pznudge.cfg())]));await b.close()})();

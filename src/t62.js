const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const c=document.querySelector('.sdcard'),t=c.parentNode;return [...t.children].indexOf(c)+' '+JSON.stringify(c.getBoundingClientRect())+' sw'+t.scrollWidth+' cw'+t.clientWidth+' '+getComputedStyle(t).overflowX}));
await p.evaluate(()=>{window.__goPage(1);const c=document.querySelector('.sdcard');c.parentNode.scrollTo({left:c.offsetLeft-c.parentNode.offsetLeft})});await p.waitForTimeout(700);
await p.screenshot({path:'t62.png'});await b.close()})();

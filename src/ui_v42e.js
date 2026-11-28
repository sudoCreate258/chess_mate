const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript((pk)=>{window.claude={use:async()=>null};localStorage.setItem('twincoach-scout',pk)},fs.readFileSync('pack41.json','utf8'));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{const k={};for(let i=0;i<400;i++){const a=window.__spars.pick();k[a]=(k[a]||0)+1}return k}));await b.close()})();

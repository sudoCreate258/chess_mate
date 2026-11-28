const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1200);
await p.evaluate(()=>window.__cinema.set(true));await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{const cs=getComputedStyle(document.documentElement);return {attr:document.documentElement.getAttribute('data-cinema'),bg:cs.getPropertyValue('--bg'),fg:cs.getPropertyValue('--fg'),bodyBg:getComputedStyle(document.body).backgroundColor,pgBg:getComputedStyle(document.querySelector('.pg')).backgroundColor,pager:getComputedStyle(document.querySelector('.pager')).backgroundColor}}));
await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(2500);
console.log('mode',await p.evaluate(()=>document.querySelector('#av').getAttribute('data-mode')+' modesHidden='+document.querySelector('.modes').hidden));
console.log('brief',await p.evaluate(()=>{const b=window.__newgames?1:0;return window.__concepts.next().list.map(x=>x[1]).join(', ')}));
console.log(await p.evaluate(()=>{const f=document.querySelector('.pfront');return [...f.children].map(c=>(c.className||c.id).toString().split(' ')[0]+'['+Math.round(c.getBoundingClientRect().top)+'-'+Math.round(c.getBoundingClientRect().bottom)+']').join(' ')}));
await p.screenshot({path:'t50a.png'});
// spar game w/ captures & banners
console.log('banners',await p.evaluate(()=>window.__banners.build().map(b=>b.text).join(' | ')));
await p.evaluate(()=>{window.__avSay("Your loss turned on move 14. A long message that keeps going and going so that it has to scroll inside the bubble and not run off the edge of the screen at all.",9000)});await p.waitForTimeout(2500);
console.log('zone',await p.evaluate(()=>window.__banners.topic()+' x='+document.querySelector('.sgb-av').style.left));
await p.screenshot({path:'t50b.png'});console.log(errs);await b.close()})();

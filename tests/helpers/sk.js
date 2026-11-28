const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1800);
console.log('opts',await p.evaluate(()=>[...document.querySelectorAll('#tColour option')].map(o=>o.value).join(',')));
async function shot(n){await p.waitForTimeout(400);await p.screenshot({path:n+'.png'});}
await p.evaluate(()=>{const s=document.getElementById('tColour');s.value='dark:green';s.dispatchEvent(new Event('change'))});await shot('k_dark');
await p.evaluate(()=>{const s=document.getElementById('tColour');s.value='dark:classic';s.dispatchEvent(new Event('change'))});await shot('k_dark_classic');
await p.evaluate(()=>{const s=document.getElementById('tColour');s.value='br';s.dispatchEvent(new Event('change'))});await shot('k_br');
console.log(await p.evaluate(()=>document.documentElement.outerHTML.slice(0,120)));
await p.evaluate(()=>{const s=document.getElementById('tColour');s.value='green';s.dispatchEvent(new Event('change'));s.value='cinema';s.dispatchEvent(new Event('change'))});
console.log('cin',await p.evaluate(()=>document.documentElement.getAttribute('data-skin')+' '+document.documentElement.getAttribute('data-quiet')+' '+document.getElementById('tColour').value));
await p.evaluate(()=>{const s=document.getElementById('tColour');s.value='sage';s.dispatchEvent(new Event('change'))});
console.log('off',await p.evaluate(()=>document.documentElement.getAttribute('data-skin')+' '+document.documentElement.getAttribute('data-quiet')+' '+document.getElementById('tColour').value));
await p.evaluate(()=>{const s=document.getElementById('tColour');s.value='cinema';s.dispatchEvent(new Event('change'))});await p.reload();await p.waitForTimeout(1800);
console.log('reload',await p.evaluate(()=>document.documentElement.getAttribute('data-skin')+' '+document.documentElement.getAttribute('data-quiet')));
console.log(errs);await b.close()})();

const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:600,height:900}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(700);
await p.click('.pnav button:nth-child(3)');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const me=document.querySelector('#pgMe');const d=n=>n.className+'#'+n.id;return [...me.children].map(c=>d(c)+' > '+[...c.children].map(x=>d(x)+'['+(x.hidden?'H':'')+']').join(', ')).join('\n')}));
console.log(await p.evaluate(()=>document.querySelector('#tColour')? [...document.querySelector('#tColour').options].map(o=>o.value+':'+o.textContent).join(' | '):'none'));
await b.close();})();

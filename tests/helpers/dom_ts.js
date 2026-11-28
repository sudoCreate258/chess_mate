const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:600,height:900}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(700);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.tsl > .ts')].map((t,i)=>i+': '+(t.querySelector('h3,.h,b,strong')?.textContent||t.textContent.slice(0,30)).slice(0,40)+' | sel:'+(t.querySelector('select')?t.querySelector('select').id:'')).join('\n')));
await b.close();})();

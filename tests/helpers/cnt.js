const {chromium}=require('../lib/pw');
(async()=>{const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:390,height:780}});
 await p.addInitScript(()=>{window.AudioContext=undefined});
 await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(800);
 console.log(await p.evaluate(()=>[...document.querySelectorAll('#pzFilter option')].map(o=>o.textContent).join(' | ')));
 await b.close()})();

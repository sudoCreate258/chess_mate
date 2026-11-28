const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:390,height:780}});
 await p.addInitScript(()=>{window.AudioContext=undefined});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(800);
 console.log(await p.evaluate(()=>[...document.querySelectorAll('#pzFilter option')].map(o=>o.textContent).join(' | ')));
 await b.close()})();

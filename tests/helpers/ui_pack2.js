const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.claude={use:async()=>{const s=async()=>({text:'x'});s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(600);
 await p.click('#scPuz');await p.waitForTimeout(300);
 for(const f of ['p_batch.json','p_cc.json','puzzle_pack.json']){await p.setInputFiles('#pz input[type=file]','/tmp/pt/'+f);await p.waitForTimeout(400);console.log(f,await p.textContent('#pzMsg'));}
 console.log(await p.evaluate(()=>JSON.parse(localStorage.getItem('twincoach-pack')).length));
 const opts=await p.locator('#pzFilter option').allTextContents();console.log(opts.filter(t=>/Fork|Mate|Opening/.test(t)));
 console.log(errs);await b.close()})();

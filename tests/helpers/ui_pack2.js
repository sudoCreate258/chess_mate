const {chromium}=require('../lib/pw');
(async()=>{const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.claude={use:async()=>{const s=async()=>({text:'x'});s.limits=async()=>({});return s}}});
 await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(600);
 await p.click('#scPuz');await p.waitForTimeout(300);
 for(const f of ['p_batch.json','p_cc.json','puzzle_pack.json']){await p.setInputFiles('#pz input[type=file]','/tmp/pt/'+f);await p.waitForTimeout(400);console.log(f,await p.textContent('#pzMsg'));}
 console.log(await p.evaluate(()=>JSON.parse(localStorage.getItem('twincoach-pack')).length));
 const opts=await p.locator('#pzFilter option').allTextContents();console.log(opts.filter(t=>/Fork|Mate|Opening/.test(t)));
 console.log(errs);await b.close()})();

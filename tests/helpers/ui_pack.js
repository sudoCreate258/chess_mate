const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.claude={use:async()=>{const s=async()=>({text:'x'});s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(600);
 await p.click('#scPuz');await p.waitForTimeout(300);
 await p.setInputFiles('#pz input[type=file]','/tmp/pt/puzzle_pack.json');await p.waitForTimeout(500);
 console.log(await p.textContent('#pzMsg'));
 console.log((await p.locator('#pzFilter option').allTextContents()).filter(t=>/Fork|Opening/.test(t)));
 await p.selectOption('#pzFilter','m:Fork');await p.click('#pzNext');await p.waitForTimeout(300);
 console.log(await p.textContent('#pzTitle'),await p.textContent('#pzRate'));
 // solve: b2b4 on board
 const box=await p.locator('#board').boundingBox();const pos=(sq,fl)=>({x:box.x+box.width*((fl?7-"abcdefgh".indexOf(sq[0]):"abcdefgh".indexOf(sq[0]))+.5)/8,y:box.y+box.height*((fl?parseInt(sq[1])-1:8-parseInt(sq[1]))+.5)/8});
 const fl=await p.evaluate(()=>document.getElementById('board').outerHTML.length>0);
 console.log('stored',await p.evaluate(()=>localStorage.getItem('twincoach-pack').length));
 console.log(errs);await b.close()})();

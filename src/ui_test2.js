const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:1000,height:1500}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/TUNNEL/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');
 const box=await p.locator('#board').boundingBox();
 const sq=(f,r)=>({x:box.x+(f+0.5)*box.width/8,y:box.y+(7-r+0.5)*box.height/8});
 await p.selectOption('#vsLevel','3'); 
 await p.click('#vsNew');
 console.log('after new:',(await p.locator('#bcap').innerText()).replace(/\n/g,' | '));
 // play e4
 let a=sq(4,1),c=sq(4,3);await p.mouse.click(a.x,a.y);await p.mouse.click(c.x,c.y);
 await p.waitForFunction(()=>/Your move/.test(document.getElementById('bcap').innerText),null,{timeout:20000});
 console.log('after e4 and engine reply:',(await p.locator('#bcap').innerText()).replace(/\n/g,' | '));
 // play a quick scholar-ish sequence to provoke captures: just play legal moves by clicking Nf3, then take-back
 a=sq(6,0);c=sq(5,2);await p.mouse.click(a.x,a.y);await p.mouse.click(c.x,c.y);
 await p.waitForFunction(()=>/Your move/.test(document.getElementById('bcap').innerText),null,{timeout:20000});
 console.log('worker used:',await p.evaluate(()=>typeof Worker));
 await p.click('#bPrev');
 await p.waitForTimeout(300);
 console.log('after takeback:',(await p.locator('#bcap').innerText()).replace(/\n/g,' | '));
 // set up capture scenario via set... use engine game vs Easy and play until a capture? simpler: free-play capture with Play from here after stop
 await p.click('#vsStop'); await p.click('#bReset');
 const seq=[[4,1,4,3],[3,6,3,4],[4,3,3,4]];  // e4 d5 exd5
 for(const [f1,r1,f2,r2] of seq){a=sq(f1,r1);c=sq(f2,r2);await p.mouse.click(a.x,a.y);await p.mouse.click(c.x,c.y);}
 console.log('trays:',await p.locator('#trayBot').innerText(),'|',await p.locator('#trayTop').innerText());
 await p.screenshot({path:'ui3.png',fullPage:true});
 console.log('errors',errs);
 await b.close();
})();

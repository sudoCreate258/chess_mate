const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:1000,height:1500}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');
 console.log('mirror at start:',(await p.locator('#mirror').innerText()).replace(/\n/g,' | '));
 const box=await p.locator('#board').boundingBox();
 const sq=(f,r)=>({x:box.x+(f+0.5)*box.width/8,y:box.y+(7-r+0.5)*box.height/8});
 for(const lv of ['6','7','8','9']){
   await p.selectOption('#vsLevel',lv);await p.selectOption('#vsSide','b');await p.click('#vsNew');await p.waitForTimeout(1200);
   let a=sq(4,6),c=sq(4,4);await p.mouse.click(a.x,a.y);await p.mouse.click(c.x,c.y);await p.waitForTimeout(2000);
   console.log('level',lv,(await p.locator('#bcap').innerText()).replace(/\n/g,' | '));
 }
 await p.click('#vsStop');await p.click('#bReset');
 const open=p.locator('#mirror button').first();await open.click();
 console.log('after open game:',(await p.locator('#bcap').innerText()).replace(/\n/g,' | '));
 await p.screenshot({path:'ui5.png',clip:{x:0,y:0,width:1000,height:1100}});
 console.log('errs',errs);await b.close();
})();

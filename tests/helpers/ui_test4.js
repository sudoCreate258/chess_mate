const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:1000,height:1300}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');
 const box=await p.locator('#board').boundingBox();
 const sq=(f,r)=>({x:box.x+(f+0.5)*box.width/8,y:box.y+(7-r+0.5)*box.height/8});
 const mv=async(f1,r1,f2,r2)=>{let a=sq(f1,r1),c=sq(f2,r2);await p.mouse.click(a.x,a.y);await p.mouse.click(c.x,c.y);await p.waitForTimeout(1800);};
 await p.selectOption('#vsLevel','5');await p.selectOption('#vsSide','b');await p.click('#vsNew');await p.waitForTimeout(1500);
 console.log('1:',(await p.locator('#bcap').innerText()).replace(/\n/g,' | '));
 // black: e7-e5
 let a=sq(4,6),c=sq(4,4);await p.mouse.click(a.x,a.y);await p.mouse.click(c.x,c.y);await p.waitForTimeout(2500);
 console.log('2:',(await p.locator('#bcap').innerText()).replace(/\n/g,' | '));
 console.log('errs',errs);await b.close();
})();

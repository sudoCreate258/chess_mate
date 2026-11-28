const {chromium}=require('../lib/pw');
(async()=>{
 const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:1000,height:1500}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await p.goto('file://'+process.cwd()+'/test_page.html');
 console.log('slider hidden at start:',await p.locator('#mslide').isHidden());
 await p.selectOption('#vsLevel','mirror');
 console.log('slider visible after mirror:',await p.locator('#mslide').isVisible());
 const box=await p.locator('#board').boundingBox();
 const sq=(f,r)=>({x:box.x+(f+0.5)*box.width/8,y:box.y+(7-r+0.5)*box.height/8});
 await p.selectOption('#vsSide','b');await p.click('#vsNew');await p.waitForTimeout(1200);
 for(const v of ['0','2','1']){ await p.locator('#mScale').fill(v); console.log('slider',v,(await p.locator('#mName').innerText()),'|',(await p.locator('#bcap').innerText()).replace(/\n/g,' | ')); }
 await p.screenshot({path:'ui6.png',clip:{x:0,y:480,width:1000,height:520}});
 console.log('errs',errs);await b.close();
})();

const {chromium}=require('../lib/pw');
(async()=>{
 const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:1000,height:1700}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await p.goto('file://'+process.cwd()+'/test_page.html');
 await p.fill('#q','Um I think the knight on f3 is hanging maybe, my plan is to develop the bishop to c4 and castle, and he threatens Qxf3 so I should probably play Nd5 like to fork the king');
 await p.click('#think'); await p.waitForTimeout(600);
 const msgs=await p.locator('.msg.me').allInnerTexts(); console.log(msgs[msgs.length-1]);
 console.log('err:',await p.locator('#err').innerText());
 await p.fill('#q','hello'); await p.click('#think'); console.log('short text err:',await p.locator('#err').innerText());
 console.log('errs',errs);await b.close();
})();

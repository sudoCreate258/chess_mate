const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:1000,height:1700}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');
 await p.fill('#q','Um I think the knight on f3 is hanging maybe, my plan is to develop the bishop to c4 and castle, and he threatens Qxf3 so I should probably play Nd5 like to fork the king');
 await p.click('#think'); await p.waitForTimeout(600);
 const msgs=await p.locator('.msg.me').allInnerTexts(); console.log(msgs[msgs.length-1]);
 console.log('err:',await p.locator('#err').innerText());
 await p.fill('#q','hello'); await p.click('#think'); console.log('short text err:',await p.locator('#err').innerText());
 console.log('errs',errs);await b.close();
})();

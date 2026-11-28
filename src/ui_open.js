const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:420,height:1700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(i,o)=>{o&&o.onText&&o.onText({text:'Short reply here for testing the more button.'});return {text:'Short reply here for testing the more button.'}};s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(500);
 await p.click('#bSight');await p.selectOption('#sgMode','opening');await p.click('#sgAns button:first-child');await p.waitForTimeout(200);
 console.log(await p.textContent('#sgQ'));
 await p.click('#sgBoard rect[data-sq="e2"]');await p.click('#sgBoard rect[data-sq="e4"]');await p.waitForTimeout(1200);
 console.log(await p.textContent('#sgMsg'));console.log(await p.textContent('#sgQ'));
 await p.click('#sgBoard rect[data-sq="g1"]');await p.click('#sgBoard rect[data-sq="f3"]');await p.waitForTimeout(1200);
 console.log(await p.textContent('#sgMsg'));console.log(await p.textContent('#sgQ'));
 await p.screenshot({path:'open.png'});
 // More button
 await p.fill('#q','hi');await p.click('#send');await p.waitForTimeout(800);
 const mb=p.locator('.msg.coach button:text("More")');console.log('more buttons',await mb.count());
 await mb.last().click();await p.waitForTimeout(800);console.log('msgs',await p.locator('.msg').count(), (await p.locator('.msg.me').last().innerText()).slice(0,70));
 console.log(errs);await b.close()})();

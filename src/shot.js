const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
for(const [w,h] of [[1280,800],[390,780]]){
const p=await b.newPage({viewport:{width:w,height:h}});
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(1500);
await p.screenshot({path:'s_play_'+w+'.png'});
await p.click('.pnav button:nth-child(2)').catch(()=>{});await p.waitForTimeout(600);await p.screenshot({path:'s_coach_'+w+'.png'});
}
await b.close();})();

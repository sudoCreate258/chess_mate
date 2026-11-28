const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(1500);
await p.click('#sgExit').catch(()=>{});
// tap avatar for advice
await p.click('.sgb-av:not(.friend)',{force:true});await p.waitForTimeout(400);
console.log('advice:',await p.evaluate(()=>document.querySelector('.sgb-av .fb.on')?.textContent));
await p.screenshot({path:'v38_a.png'});
await p.click('#scSpar');await p.selectOption('#vsLevel','two');await p.evaluate(()=>{const e=document.getElementById('twoAI');e.value='none';e.dispatchEvent(new Event('change'))});await p.click('#vsNew');await p.waitForTimeout(500);
const bb=await p.evaluate(()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.x,r.y,r.width]});let fl=false;
const sq=async s=>{let f=s.charCodeAt(0)-97,r=+s[1]-1;if(fl){f=7-f;r=7-r}await p.mouse.click(bb[0]+(f+.5)*bb[2]/8,bb[1]+(7-r+.5)*bb[2]/8);await p.waitForTimeout(250)};
for(const m of [['e2','e4'],['e7','e5'],['d1','h5'],['b8','c6'],['h5','f7']]){await sq(m[0]);await sq(m[1]);await p.waitForTimeout(1800);fl=!fl;
 console.log(m.join('-'),await p.evaluate(()=>[...document.querySelectorAll('.sgb-av .fb.on')].map(b=>b.textContent).join(' || ')));}
await p.screenshot({path:'v38_b.png'});
console.log('friends visible:',await p.evaluate(()=>[...document.querySelectorAll('.sgb-av')].map(e=>(e.hidden?'h':'v')+Math.round(parseFloat(e.style.left)||0)).join(',')),errs.join('|'));
await b.close();})();

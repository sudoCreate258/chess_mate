const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(2000);
// topics lifecycle
await p.evaluate(()=>{const i=document.querySelector('.topicbox .tpadd input');i.value='Spot the fork earlier';document.querySelector('.topicbox .tpadd button').click();});
await p.evaluate(()=>{const i=document.querySelector('.topicbox .tpadd input');i.value='spot the fork earlier';document.querySelector('.topicbox .tpadd button').click();});
console.log('topics after 2 mentions:',await p.evaluate(()=>localStorage.getItem('twincoach-topics')));
for(let i=0;i<10;i++) await p.evaluate(()=>window.__perf('coachq:fork',true));
console.log('after 10 right:',await p.evaluate(()=>[localStorage.getItem('twincoach-topics'),localStorage.getItem('twincoach-mastered')]));
// fans in two-player
await p.click('#scSpar');await p.selectOption('#vsLevel','two');await p.evaluate(()=>{const e=document.getElementById('twoAI');e.value='none';e.dispatchEvent(new Event('change'))});await p.click('#vsNew');await p.waitForTimeout(500);
const bb=await p.evaluate(()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.x,r.y,r.width]});let fl=false;
const sq=async s=>{let f=s.charCodeAt(0)-97,r=+s[1]-1;if(fl){f=7-f;r=7-r}await p.mouse.click(bb[0]+(f+.5)*bb[2]/8,bb[1]+(7-r+.5)*bb[2]/8);await p.waitForTimeout(220)};
for(const m of [['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6'],['f1','c4'],['g8','f6'],['d2','d3'],['f8','c5'],['c1','g5'],['h7','h6'],['g5','f6'],['d8','f6'],['b1','c3'],['f6','f2']]){await sq(m[0]);await sq(m[1]);await p.waitForTimeout(1600);fl=!fl;
 const s=await p.evaluate(()=>[...document.querySelectorAll('.sgb-av.friend')].map(e=>(e.hidden?'hid':'')+e.dataset.side+(e.classList.contains('stand')?'^':'')+(e.classList.contains('slump')?'v':'')+(e.classList.contains('shoveR')||e.classList.contains('shoveL')?'!':'')).join(' ')+' :: '+[...document.querySelectorAll('.sgb-av .fb.on')].map(b=>b.textContent.slice(0,50)).join(' || '));
 console.log(m.join('-'),s);}
await p.screenshot({path:'v41_c.png'});
console.log(errs.join('|'));
await b.close();})();

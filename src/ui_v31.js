const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/test_page.html');await p.waitForTimeout(600);
await p.click('#scSpar');await p.waitForTimeout(300);
async function tap(sq){const r=await p.evaluate((sq)=>{const bd=document.getElementById('board').getBoundingClientRect();const f='abcdefgh'.indexOf(sq[0]),rk=+sq[1];const fl=B_flipped();const x=fl?7-f:f,y=fl?rk-1:8-rk;return [bd.left+(x+.5)*bd.width/8,bd.top+(y+.5)*bd.height/8];function B_flipped(){return document.querySelector('#board').dataset.flip==='1'||window.__flip}},sq);await p.mouse.click(r[0],r[1]);await p.waitForTimeout(250);}
// two humans
await p.selectOption('#vsLevel','two');await p.click('#vsNew');await p.waitForTimeout(500);
await tap('e2');await tap('e4');await p.waitForTimeout(400);
console.log('two humans caption:',await p.evaluate(()=>document.getElementById('bcap')?document.getElementById('bcap').textContent.slice(0,80):document.querySelector('.bcap')?.textContent.slice(0,80)));
console.log('fen after e4:',await p.evaluate(()=>document.getElementById('board').getAttribute('aria-label')));
await p.click('#vsStop');
// AI styles as black user, engine opens
for(const st of ['mirror','aggressive','aloof']){
 await p.selectOption('#vsLevel','two');await p.selectOption('#twoAI','w');await p.selectOption('#aiStyle',st);await p.selectOption('#aiLvl','1000');
 await p.click('#vsNew');await p.waitForTimeout(5200);
 const r=await p.evaluate(()=>window.__B.chess.history().join(' ')+' | '+window.__B.vs.name);
 console.log(st,r);await p.click('#vsStop');}
// plain engine as black
await p.selectOption('#vsLevel','5');await p.selectOption('#aiStyle','plain');await p.selectOption('#vsSide','b');await p.click('#vsNew');await p.waitForTimeout(3000);
console.log('plain as black:',await p.evaluate(()=>window.__B.chess.history().join(' ')));
console.log(errs.join('|'));await p.screenshot({path:'v31_a.png'});await b.close();})();

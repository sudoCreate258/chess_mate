const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__turns=[];window.claude={use:async()=>{const s=async(x,o)=>{window.__turns.push({n:x.length,last:String(x[x.length-1].content)});return {text:'Reply '+window.__turns.length+' about the game.'}};s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
await p.evaluate(()=>window.__goPage(1));
const gid=await p.evaluate(()=>GAMES?GAMES[0][0]:null).catch(()=>null);
// start review via the Study-less path: ask text
await p.evaluate(()=>{const sel=document.getElementById('gamePick');sel.selectedIndex=0;document.getElementById('reviewBtn').click()});
await p.waitForTimeout(700);
for(let i=0;i<40;i++){await p.fill('#q','Tell me more about move '+(i+3)+' of this game, what did I miss');await p.click('#send');await p.waitForFunction(n=>window.__turns.length>=n,i+2,{timeout:5000});await p.waitForTimeout(120);}
const r=await p.evaluate(()=>({turns:window.__turns.length,lastN:window.__turns[window.__turns.length-1].n,focus:window.__gamefocus.get()&&window.__gamefocus.get()[0],ex:Math.floor(window.__gamefocus.shadow().length/2),hasBrief:/GAME FOCUS/.test(window.__turns[window.__turns.length-1].last)}));
console.log(JSON.stringify(r));
await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>window.__goPage(1));
console.log('after reload focus',await p.evaluate(()=>window.__gamefocus.get()&&window.__gamefocus.get()[0]),await p.evaluate(()=>window.__gamefocus.shadow().length));
await p.fill('#q','Why does the coach keep moving to another screen? Add a feature for this');await p.click('#send');await p.waitForTimeout(800);
console.log('meta last has focus brief:',await p.evaluate(()=>/GAME FOCUS/.test(window.__turns[window.__turns.length-1].last)));
await p.evaluate(()=>[...document.querySelectorAll('.convbar button')].find(x=>/Clear/.test(x.textContent)).click());await p.waitForTimeout(300);
console.log('cleared',await p.evaluate(()=>window.__gamefocus.get()),errs);await b.close()})();

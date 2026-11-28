const {chromium}=require('./lib/pw');
(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2500);
for(const t of ['Nice move, keep developing.','Review your lost game from Oct 22: the 6th move cost you.']){
await p.evaluate(t=>window.__pipbn.say(t),t);await p.waitForTimeout(200);
console.log(await p.evaluate(()=>{const n=document.querySelector('.pipbn');return n.className+' '+getComputedStyle(n).backgroundColor}))}
await p.screenshot({path:'t63.png'});console.log(errs);await b.close()})();

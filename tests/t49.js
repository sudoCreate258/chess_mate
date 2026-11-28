const {chromium}=require('./lib/pw');
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach.html');await p.waitForTimeout(1800);
console.log(await p.evaluate(async()=>JSON.stringify(await window.__tools.find(t=>t.name==='eval_board').execute({gameId:'latest',ply:'end'}))),errs);await b.close()})();

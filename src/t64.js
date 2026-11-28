const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await b.newPage({viewport:{width:390,height:780}});
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(2000);
console.log(await p.evaluate(()=>{const G=GAMES;const w=G.filter(g=>g[2]==='W');const e4=w.filter(g=>/^e4/.test(g[12])).length;
return JSON.stringify({n:G.length,w:w.length,e4,sample:G.slice(0,3).map(g=>g.slice(0,12)),ops:[...new Set(G.map(g=>g[6]))].slice(0,8),term:[...new Set(G.map(g=>g[4]))],lens:G.slice(0,5).map(g=>g[12].split(' ').length)})}));await b.close()})();

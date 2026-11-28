const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
const r=await p.evaluate(()=>{const mv="e4 e5 Nf3 d6 d4 Nc6 Bc4 Bg4 h3 Bh5 g4 Bg6 Ng5 Bxe4 Nxf7 Qh4 Rg1 Nxd4 Nxh8 Nf3+ Ke2 Nd4+ Ke3 Nf6 Nc3 Qg5+".split(' ');const c=new Chess();mv.forEach(m=>c.move(m));const out=[c.fen()];
c.moves().forEach(m=>{const d=new Chess(c.fen());d.move(m);const mates=d.moves().filter(x=>{const e=new Chess(d.fen());e.move(x);return (e.in_check()&&!e.moves().length)});out.push(m+' -> mate in 1 by '+(mates.join(',')||'none'))});return out});
console.log(r.join('\n'));await b.close()})();

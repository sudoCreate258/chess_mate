const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
await p.addInitScript(()=>{window.claude={use:async()=>null}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
const r=await p.evaluate(async()=>{const mv="e4 e5 Nf3 d6 d4 Nc6 Bc4 Bg4 h3 Bh5 g4 Bg6 Ng5 Bxe4 Nxf7 Qh4 Rg1 Nxd4 Nxh8 Nf3+ Ke2 Nd4+ Ke3 Nf6 Nc3 c6 Nxe4 Nxe4 Kxe4 d5+".split(' ');const c=new Chess(),out=[];
for(let i=0;i<mv.length;i++){const m=mv[i];const fen=c.fen();const all=await window.__eng.all(fen,3);const mm=c.move(m);const pl=mm.from+mm.to+(mm.promotion||'');const ent=all.find(x=>(x.from+x.to+(x.promotion||''))===pl);const top=all.slice(0,3).map(x=>{const t=new Chess(fen).move({from:x.from,to:x.to,promotion:x.promotion});return (t?t.san:'?')+' '+x.score});out.push((i%2?(Math.floor(i/2)+1)+'...':(i/2+1)+'.')+m+' played '+(ent?ent.score:'?')+' | '+top.join(', '))};return out});
console.log(r.join('\n'));await b.close()})();

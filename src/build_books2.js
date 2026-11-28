const fs=require('fs');eval(fs.readFileSync('mini_chess.js','utf8')+';globalThis.Chess=Chess;');
const h=fs.readFileSync('coach.html','utf8');const G=JSON.parse(h.match(/var GAMES=(\[[\s\S]*?\]);\n/)[1]);
const MIRROR={},LAP={}; let nm=0,nl=0;
for(const g of G){
  const me=g[2]==='W'?'w':'b', won=g[3]==='W', sans=g[12].split(' ').filter(Boolean), c=new Chess(); let pi=0;
  for(const s of sans){ pi++; const turn=c.turn(); const key=c.fen().split(' ').slice(0,3).join(' '); const m=c.move(s); if(!m) break;
    const u=m.from+m.to+(m.promotion||'');
    if(turn===me && pi<=60){ const e=(MIRROR[key]=MIRROR[key]||{}); const x=(e[u]=e[u]||[0,0,[]]); x[won?0:1]++; if(x[2].length<3) x[2].push(g[0]); nm++; }
    if(turn!==me && won){ const e=(LAP[key]=LAP[key]||{}); e[u]=(e[u]||0)+1; nl++; }
  }
}
const M={}; for(const k in MIRROR) M[k]=Object.entries(MIRROR[k]).map(([u,x])=>[u,x[0],x[1],x[2]]);
const L={}; for(const k in LAP) L[k]=Object.entries(LAP[k]);
fs.writeFileSync('mirror.json',JSON.stringify(M));fs.writeFileSync('lap.json',JSON.stringify(L));
console.log('mirror positions',Object.keys(M).length,'moves',nm,'bytes',JSON.stringify(M).length,'| lap positions',Object.keys(L).length,'moves',nl,'bytes',JSON.stringify(L).length);

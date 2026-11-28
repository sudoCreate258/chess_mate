const fs=require('fs');eval(fs.readFileSync('mini_chess.js','utf8')+';globalThis.Chess=Chess;');
const h=fs.readFileSync('coach.html','utf8');const G=JSON.parse(h.match(/var GAMES=(\[[\s\S]*?\]);\n/)[1]);
const REP={w:{},b:{}};
for(const g of G){ const me=g[2]==='W'?'w':'b', win=g[3]==='W'?1:0, c=new Chess(); let i=0;
  for(const s of g[12].split(' ').filter(Boolean)){ if(i>=16) break; const key=c.fen().split(' ').slice(0,3).join(' '), m=c.move(s); if(!m) break; i++;
    const u=m.from+m.to+(m.promotion||''); const t=(REP[me][key]=REP[me][key]||{});
    const e=(t[u]=t[u]||[u,m.san,0,0]); e[2]++; e[3]+=win; }
}
const out={w:{},b:{}};for(const k of 'wb') for(const key in REP[k]) out[k][key]=Object.values(REP[k][key]).sort((a,b)=>b[2]-a[2]);
fs.writeFileSync('rep.json',JSON.stringify(out));
console.log(Object.keys(out.w).length,Object.keys(out.b).length,fs.statSync('rep.json').size);

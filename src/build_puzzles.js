const fs=require('fs');eval(fs.readFileSync('mini_chess.js','utf8')+fs.readFileSync('search.js','utf8')+';globalThis.Chess=Chess;globalThis.rootSearch=rootSearch;');
let raw=[].concat(JSON.parse(fs.readFileSync('puz_raw_0.json')),JSON.parse(fs.readFileSync('puz_raw_1.json')));
const seen=new Set(),cand=[];
raw.sort((a,b)=>(a.theme==='your-blunder'?0:1)-(b.theme==='your-blunder'?0:1)||b.bs-a.bs);
for(const r of raw){ const k=r.fen.split(' ').slice(0,3).join(' '); if(seen.has(k)) continue; seen.add(k); cand.push(r); }
const u=m=>m.from+m.to+(m.promotion||'');
function hash(s){let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h);}
const out=[];
for(const r of cand){
  const a4=rootSearch.all(r.fen,4); if(a4.length<2) continue;
  const b4=a4[0], m4=b4.score-a4[1].score, mate=b4.score>90000;
  const a3=rootSearch.all(r.fen,3);
  const ok3=a3.filter(x=>a3[0].score-x.score<=40).map(u);
  if(!ok3.includes(u(b4))) continue;                 // depth 3 and 4 must agree
  if(!(m4>=150 || (mate&&m4>=1000))) continue;
  const ok=a4.filter(x=>b4.score-x.score<=40).map(u).filter(x=>ok3.includes(x));
  if(!ok.length) continue;
  // arbitrary rating: depth ladder + quiet/mate bonus + jitter
  const a1=rootSearch.all(r.fen,1), a2=rootSearch.all(r.fen,2);
  const f1=ok.includes(u(a1[0])), f2=ok.includes(u(a2[0]));
  let rating=f1?600:f2?900:1200; if(!(f1||f2)) { const f3=ok.includes(u(a3[0])); rating=f3?1200:1450; }
  if(r.quiet) rating+=100; if(mate) rating+=100;
  rating+= (hash(r.fen)%121)-60; rating=Math.max(400,Math.min(1700,Math.round(rating/10)*10));
  const c=new Chess(r.fen); const mv=c.move({from:r.best.slice(0,2),to:r.best.slice(2,4),promotion:r.best[4]});
  out.push({id:'p'+out.length,fen:r.fen,best:u(b4),ok,rating,theme:r.theme==='mate'||mate?'mate':r.theme,g:r.g,move:r.move,played:r.played,pls:r.pls,bs:Math.round(b4.score),san:mv?mv.san:r.best,side:r.fen.split(' ')[1]});
}
out.sort((a,b)=>a.rating-b.rating); out.forEach((p,i)=>p.id='p'+(i+1));
fs.writeFileSync('puzzles.json',JSON.stringify(out));
const by={};out.forEach(p=>by[p.theme]=(by[p.theme]||0)+1);
console.log('candidates',cand.length,'kept',out.length,by,'rating range',out[0]&&out[0].rating,out[out.length-1]&&out[out.length-1].rating,'bytes',JSON.stringify(out).length);
console.log(out.slice(0,3).map(p=>[p.id,p.theme,p.rating,p.san,p.fen]));

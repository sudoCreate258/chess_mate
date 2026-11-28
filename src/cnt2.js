const fs=require('fs');const h=fs.readFileSync('coach.html','utf8');
const m=h.match(/var PUZZLES=(\[.*?\]);\n/s);const P=JSON.parse(m[1]);const by={};P.forEach(p=>by[p.theme]=(by[p.theme]||0)+1);console.log(P.length,by);
const yb=P.filter(p=>p.theme==='your-blunder');console.log(yb.length,JSON.stringify(yb[0]));
console.log(yb.map(p=>p.pls-p.bs).slice(0,20).join(','));

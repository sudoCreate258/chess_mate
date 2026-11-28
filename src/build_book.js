const fs=require('fs');eval(fs.readFileSync('mini_chess.js','utf8')+';globalThis.Chess=Chess;');
const csv=fs.readFileSync('/mnt/user-data/attachments/6afe1bd0-763d-53f1-b60f-ada629baa973/48b86ed0-games.csv','utf8');
// csv parse (fields contain no quoted commas? use simple robust parser)
function parse(t){const rows=[];let row=[],cur='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"')q=true;else if(ch===','){row.push(cur);cur=''}else if(ch==='\n'){row.push(cur);rows.push(row);row=[];cur=''}else if(ch!=='\r')cur+=ch}if(cur||row.length){row.push(cur);rows.push(row)}return rows}
const R=parse(csv),H=R[0],ix=n=>H.indexOf(n);
const book={};let used=0,gms=0;
for(const r of R.slice(1)){ if(r.length<H.length) continue;
  const white=r[ix('my_color')]==='white'; const opp=+(white?r[ix('black_rating')]:r[ix('white_rating')]); if(!(opp>=250)) continue;
  const oppSide=white?'b':'w'; const sans=r[ix('moves')].split(' ').filter(Boolean); if(sans.length<4) continue; gms++;
  const c=new Chess();
  let pi=0; for(const s of sans){ pi++; const turn=c.turn(); const key=c.fen().split(' ').slice(0,3).join(' '); const m=c.move(s); if(!m) break;
    if(turn===oppSide && pi<=24){ const k=m.from+m.to+(m.promotion||''); book[key]=book[key]||{}; book[key][k]=(book[key][k]||0)+1; used++; } }
}
const out={}; for(const k in book) out[k]=Object.entries(book[k]);
fs.writeFileSync('book.json',JSON.stringify(out));
console.log('games',gms,'opponent moves',used,'positions',Object.keys(out).length,'bytes',JSON.stringify(out).length);

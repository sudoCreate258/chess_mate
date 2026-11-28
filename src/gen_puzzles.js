const fs=require('fs');eval(fs.readFileSync('mini_chess.js','utf8')+fs.readFileSync('search.js','utf8')+';globalThis.Chess=Chess;globalThis.rootSearch=rootSearch;');
const part=+process.argv[2],parts=+process.argv[3];
const h=fs.readFileSync('coach.html','utf8');const G=JSON.parse(h.match(/var GAMES=(\[[\s\S]*?\]);\n/)[1]);
const out=[];let n=0;
G.forEach((g,gi)=>{ if(gi%parts!==part) return;
  const me=g[2]==='W'?'w':'b', sans=g[12].split(' ').filter(Boolean), c=new Chess(); let pi=0;
  for(const s of sans){ pi++; const fen=c.fen(), turn=c.turn(); const m=c.move(s); if(!m) break;
    if(pi<6||pi>90) continue;
    const played=m.from+m.to+(m.promotion||'');
    // candidate positions: the user's moves (to find his blunders) and the user's turn after opponent moves (punish)
    if(turn!==me) continue;
    n++;
    const all=rootSearch.all(fen,3); if(all.length<2) continue;
    const best=all[0], second=all[1];
    const pl=all.find(x=>x.from+x.to+(x.promotion||'')===played);
    const margin=best.score-second.score, lost=pl?best.score-pl.score:0;
    const mate=best.score>90000;
    if(best.score<-250 && !mate) continue;                    // already lost: not a fair puzzle
    const unique = margin>=150 || (mate && margin>=1000);
    if(!unique) continue;
    // theme
    let theme;
    if(lost>=300 && played!==best.from+best.to+(best.promotion||'')) theme='your-blunder';
    else if(mate) theme='mate';
    else theme='win-material';
    // require he actually missed it for blunder; for win-material also useful practice if best gains material
    if(theme==='win-material' && best.score<250) continue;
    out.push({g:g[0],ply:pi,fen,best:best.from+best.to+(best.promotion||''),bs:best.score,ss:second.score,played,pls:pl?pl.score:null,theme,quiet:!best.cap,move:Math.ceil(pi/2)});
  }
});
fs.writeFileSync(`puz_raw_${part}.json`,JSON.stringify(out));
console.log('part',part,'positions',n,'candidates',out.length);

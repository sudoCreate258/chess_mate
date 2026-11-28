const fs=require('fs');eval(fs.readFileSync(require('path').join(__dirname,'../src/mini_chess.js'),'utf8')+';globalThis.Chess=Chess;');
function perft(c,d){ if(d===0) return 1; let n=0; const ms=c.moves({verbose:true}); if(d===1) return ms.length; for(const m of ms){ c.move({from:m.from,to:m.to,promotion:m.promotion}); n+=perft(c,d-1); c.undo(); } return n; }
let c=new Chess(); console.log('start d1-4',[1,2,3,4].map(d=>perft(c,d)));
c=new Chess('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'); console.log('kiwipete d1-3',[1,2,3].map(d=>perft(c,d)),'expect 48 2039 97862');
c=new Chess('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1'); console.log('pos3 d1-4',[1,2,3,4].map(d=>perft(c,d)),'expect 14 191 2812 43238');
c=new Chess('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1'); console.log('pos4 d1-3',[1,2,3].map(d=>perft(c,d)),'expect 6 264 9467');
c=new Chess(); ['e4','e5','Nf3','Nc6','Bb5','a6','Bxc6','dxc6','O-O'].forEach(m=>{ if(!c.move(m)) console.log('FAIL SAN',m); }); console.log(c.fen(), c.in_check(), c.get('g1'));
console.log(c.load('bad'), c.load('4k3/8/8/8/8/8/8/4K2R w K - 0 1'), c.moves({square:'e1'}));

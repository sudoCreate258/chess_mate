const fs=require('fs'),vm=require('vm');const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../src/engine2.js'),'utf8')+';this.rs=rootSearch;',ctx);const E=ctx.rs;
const S="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",K="r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",P3="8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1",P4="r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1";
for(const [f,d,e] of [[S,4,197281],[K,3,97862],[P3,4,43238],[P4,3,9467]]){const t=Date.now();const r=E.perft(f,d);console.log(r===e?'OK':'FAIL',r,e,Date.now()-t+'ms')}
let t=Date.now();let r=E(K,4,0);console.log(JSON.stringify(r).slice(0,200),Date.now()-t+'ms');
t=Date.now();r=E("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",3,0);console.log(r.from+r.to,r.score,Date.now()-t);

const fs=require('fs');eval(fs.readFileSync(require('path').join(__dirname,'../src/mini_chess.js'),'utf8')+fs.readFileSync(require('path').join(__dirname,'../src/search.js'),'utf8')+';globalThis.Chess=Chess;globalThis.rootSearch=rootSearch;');
function t(name,fen,d,expect){const t0=Date.now();const r=rootSearch(fen,d,0);console.log(name,'d'+d,r&&(r.from+r.to),r&&r.score,Date.now()-t0+'ms','expect',expect);}
t('mate in 1 (Qh5#-style) back rank','6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',2,'Ra8#');
t('mate in 2','r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',3,'Qxf7#');
t('win hanging queen','rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',3,'Nxh4');
t('start','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',3,'any sane');
t('midgame italian','r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',3,'any sane');
t('stalemate none','7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',3,'null');

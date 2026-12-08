// Puzzle data is stored as start positions, never replayed from whole games at load (startup cost: branch startup-paint).
// 1. Every BAKED record is compact ({fen, sanMoves}), and its first move is legal from its fen with the stored SAN.
// 2. A saved twincoach-pack in the old pgn form migrates on the first load: stored compact, same start position,
//    and its puzzle is in the list (its theme appears in the Puzzles filter). A pgn record that gives no puzzle is dropped.
const fs = require('fs'), path = require('path');
const { chromium } = require('./lib/pw');
const fail = m => { throw new Error('FAIL ' + m); };
const h = fs.readFileSync('coach.html', 'utf8');
const mini = fs.readFileSync(path.join(__dirname, '..', 'src', 'mini_chess.js'), 'utf8');
const Chess = new Function(mini + '; return Chess;')();

// 1. baked puzzles
const B = JSON.parse((h.match(/var BAKED = (\[.*?\]);\n/) || fail('BAKED not found'))[1]);
let n = 0;
B.forEach(r => {
  if (r.pgn) fail(r.id + ': pgn record in BAKED (replays a whole game at load)');
  if (!r.fen || !r.sanMoves || !r.sanMoves.length) fail(r.id + ': no fen/sanMoves');
  const c = new Chess(r.fen), m = c.move(r.sanMoves[0]);
  if (!m || m.san !== r.sanMoves[0]) fail(r.id + ': ' + r.sanMoves[0] + ' not legal from ' + r.fen);
  n++;
});
console.log('BAKED: ' + n + ' records, all compact, first moves legal');

// 2. old-form saved pack migrates (OLD is the pre-compaction form of baked puzzle Xw5LC)
const OLD = {id:'probe1', pgn:'d4 Nf6 Bf4 b6 e3 Bb7 Nf3 e6 Bd3 d5 Nbd2 Bd6 c3 Bxf4 exf4 O-O O-O Ne4 Re1 f5 Ne5 Nd7 f3 Nef6 Qe2 Re8 g4 fxg4 fxg4 c5 Qf3 cxd4 cxd4 Rc8 Qh3 Nf8 g5 Ne4 Nxe4 dxe4 Bxe4 Qxd4+ Qe3 Qxe4 Qxe4 Bxe4 Rxe4 Rc2 Rb1 Rd8 Nf3 Kf7 Re3 Ng6 Re4 Ne7 Kf1 Nf5 Re2 Rdc8 Rbe1 Rxe2 Rxe2 Ke7 Kf2 Rc4 Rd2 Rxf4 Ke2 g6 Rc2 Kd7 Ne5+ Kd6 Nf7+ Kd5 Rc7 a5 Nd8 Nd4+ Ke1 Ke4 Rxh7 Rg4 Re7 e5 Nf7 Nf3+ Kf2 Rf4 Kg3 Rf5', initialPly:91, solution:['f7d6', 'e4d5', 'd6f5'], rating:1500, themes:['fork', 'testProbe']};
const BAD = {id:'probe2', pgn:'e4 e5', initialPly:9, solution:['a1a8'], themes:['testProbe']};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  await p.addInitScript(([a, z]) => { window.claude = { use: async () => null }; if (!sessionStorage.getItem('seeded')) { localStorage.setItem('twincoach-pack', JSON.stringify([a, z])); sessionStorage.setItem('seeded', '1'); } }, [OLD, BAD]);
  await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(500);
  const st = await p.evaluate(() => ({ pack: JSON.parse(localStorage.getItem('twincoach-pack') || '[]'), opt: [].map.call(document.querySelectorAll('#pzFilter option'), o => o.textContent).filter(t => /^Test probe/.test(t)) }));
  console.log('migrated pack: ' + JSON.stringify(st.pack) + ' filter: ' + JSON.stringify(st.opt));
  if (st.pack.length !== 1) fail('expected 1 record after migration (bad one dropped), got ' + st.pack.length);
  const r = st.pack[0];
  if (r.pgn || r.id !== 'probe1' || r.fen !== '8/4RN2/1p4p1/p3prP1/4k3/5nK1/PP5P/8 w - - 6 47' || JSON.stringify(r.sanMoves) !== '["Nd6+"]') fail('not migrated to the expected start position');
  if (JSON.stringify(st.opt) !== '["Test probe (1)"]') fail('migrated puzzle not in the list');
  await p.close(); await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

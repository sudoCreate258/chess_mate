// Prophylaxis stage 2: selecting your piece shows exactly its chess.js legal moves (dots for quiet
// moves, rings for captures); tapping another own piece switches; an illegal tap keeps the selection;
// tapping the selected piece deselects; a legal tap plays the move. Seeded random picks the position.
const { chromium } = require('./lib/pw');
const { boardStill } = require('./lib/board');
const fail = m => { throw new Error('FAIL ' + m); };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async () => null }; });
  await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(3000);

  const st = () => p.evaluate(() => window.__prophy && window.__prophy.state());
  const tap = async sq => {
    await boardStill(p);
    const c = await p.evaluate(s => { const r = document.querySelector('#board rect[data-sq="' + s + '"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sq);
    await p.mouse.click(c[0], c[1]); await p.waitForTimeout(150);
  };
  const hints = () => p.evaluate(() => [...document.querySelectorAll('#board [data-hint]')].map(e => e.getAttribute('data-hint') + ':' + e.getAttribute('data-sq')).sort());
  const legal = (fen, sq) => p.evaluate(([f, s]) => new Chess(f).moves({ square: s, verbose: true }).map(m => (m.captured ? 'ring:' : 'dot:') + m.to), [fen, sq]).then(a => [...new Set(a)].sort());

  await p.locator('.tdb', { hasText: 'Prophylaxis' }).click();
  await p.waitForFunction(() => { const s = window.__prophy && window.__prophy.state(); return s && s.stage === 1; }, null, { timeout: 40000 });
  const s1 = await st(); console.log('stage 1', s1.side, s1.fen);
  await tap('e4');                                                     // any answer moves the drill on to stage 2
  await p.waitForFunction(() => window.__prophy.state().stage === 2, null, { timeout: 5000 });
  const fen = (await st()).fen, side = s1.side;

  // two of my pieces that can move, with different move sets
  const mine = await p.evaluate(([f, sd]) => { const c = new Chess(f), out = []; for (const fl of 'abcdefgh') for (let r = 1; r <= 8; r++) { const s = fl + r, pc = c.get(s); if (pc && pc.color === sd && c.moves({ square: s }).length) out.push(s); } return out; }, [fen, side]);
  if (mine.length < 2) fail('need two movable pieces, got ' + mine.join());
  const sets = {}; for (const s of mine) sets[s] = await legal(fen, s);
  const A = mine.find(s => sets[s].some(x => x.startsWith('ring:'))) || mine[0], wantA = sets[A];   // prefer a piece that can capture
  let B = null, wantB = null;
  for (const s of mine) { if (s !== A && sets[s].join() !== wantA.join()) { B = s; wantB = sets[s]; break; } }
  if (!B) fail('no second piece with a different move set');

  await tap(A);
  let got = await hints(); console.log('select', A, got.join(' '));
  if ((await st()).sel !== A) fail('tap on own piece should select it');
  if (got.join() !== wantA.join()) fail(`hints for ${A} ${got.join()} != legal ${wantA.join()}`);

  await tap(B);
  got = await hints(); console.log('switch', B, got.join(' '));
  if ((await st()).sel !== B) fail('tap on another own piece should switch the selection');
  if (got.join() !== wantB.join()) fail(`hints for ${B} ${got.join()} != legal ${wantB.join()}`);

  const dests = new Set(wantB.map(x => x.split(':')[1]));
  const bad = await p.evaluate(([f, sd, ds]) => { const c = new Chess(f); for (const fl of 'abcdefgh') for (let r = 1; r <= 8; r++) { const s = fl + r, pc = c.get(s); if (!ds.includes(s) && !(pc && pc.color === sd)) return s; } }, [fen, side, [...dests]]);
  await tap(bad);
  const afterBad = await st(), msg = await p.textContent('#sgMsg');
  console.log('illegal', bad, 'sel', afterBad.sel, '|', msg);
  if (afterBad.sel !== B || afterBad.fen !== fen) fail('illegal tap should keep the selection and the position');
  if (!/Not a legal move/.test(msg)) fail('illegal tap should explain: ' + msg);
  if ((await hints()).join() !== wantB.join()) fail('hints should stay after an illegal tap');

  await tap(B);
  if ((await st()).sel !== null || (await hints()).length) fail('tapping the selected piece should deselect and clear hints');

  await tap(B); const to = [...dests][0]; await tap(to);
  const fin = await st(); console.log('play', B + '-' + to, 'done', fin.done);
  if (!fin.done || fin.fen === fen) fail('a legal tap should play the move');

  await b.close();
  if (errs.length) fail('page error: ' + errs.join(' | '));
})();

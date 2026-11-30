// Opening drill: selecting your piece shows exactly its chess.js legal moves; tapping another own piece
// switches; an illegal tap keeps the selection; tapping the selected piece deselects; a legal tap plays.
// Also: hint dots are lighter on dark squares than on light squares.
const { chromium } = require('./lib/pw');
const { boardStill } = require('./lib/board');
const fail = m => { throw new Error('FAIL ' + m); };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async () => null }; });
  await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(3000);

  const st = () => p.evaluate(() => window.__opening && window.__opening.state());
  const tap = async sq => {
    await boardStill(p);
    const c = await p.evaluate(s => { const r = document.querySelector('#board rect[data-sq="' + s + '"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sq);
    await p.mouse.click(c[0], c[1]); await p.waitForTimeout(150);
  };
  const hints = () => p.evaluate(() => [...document.querySelectorAll('#board [data-hint]')].map(e => e.getAttribute('data-hint') + ':' + e.getAttribute('data-sq')).sort());
  const legal = (fen, sq) => p.evaluate(([f, s]) => new Chess(f).moves({ square: s, verbose: true }).map(m => (m.captured ? 'ring:' : 'dot:') + m.to), [fen, sq]).then(a => [...new Set(a)].sort());
  // computed fill luminance of every hint dot, read in one go (the board can redraw between calls)
  const dotLum = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#board [data-hint="dot"]')].map(e => { const m = getComputedStyle(e).fill.match(/\d+/g).map(Number); return [e.getAttribute('data-sq'), 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]]; })));

  // open the sight drills, switch to the Opening drill, play White
  await p.locator('.tdb', { hasText: 'Find the square' }).click(); await p.waitForTimeout(500);
  await p.selectOption('#sgMode', 'opening'); await p.waitForTimeout(300);
  await p.locator('#sgAns button', { hasText: /^White$/ }).click(); await p.waitForTimeout(300);
  const s0 = await st(); if (!s0 || s0.col !== 'w') fail('opening drill did not start as White');
  const fen = s0.fen;

  await tap('e2');
  let got = await hints(), want = await legal(fen, 'e2'); console.log('select e2', got.join(' '));
  if ((await st()).sel !== 'e2' || got.join() !== want.join()) fail(`e2 hints ${got.join()} != legal ${want.join()}`);
  // e3 is a dark square, e4 a light one: the dark-square dot must be lighter
  const L = await dotLum(), dDark = L.e3, dLight = L.e4; console.log('dot luminance dark e3', dDark.toFixed(0), 'light e4', dLight.toFixed(0));
  if (!(dDark > dLight)) fail('dot on a dark square should be lighter than on a light square');

  await tap('g1');
  got = await hints(); want = await legal(fen, 'g1'); console.log('switch g1', got.join(' '));
  if ((await st()).sel !== 'g1' || got.join() !== want.join()) fail(`g1 hints ${got.join()} != legal ${want.join()}`);

  await tap('e5');
  const msg = await p.textContent('#sgMsg'), sBad = await st(); console.log('illegal e5 sel', sBad.sel, '|', msg);
  if (sBad.sel !== 'g1' || sBad.fen !== fen || !/Not a legal move/.test(msg)) fail('illegal tap should keep the selection and explain');
  if ((await hints()).join() !== want.join()) fail('hints should stay after an illegal tap');

  await tap('g1');
  if ((await st()).sel !== null || (await hints()).length) fail('tapping the selected piece should deselect and clear hints');

  await tap('g1'); await tap('f3');
  const fin = await st(); console.log('play Nf3, moves', fin.moves);
  if (fin.moves !== 1) fail('a legal tap should play the move');

  await b.close();
  if (errs.length) fail('page error: ' + errs.join(' | '));
})();

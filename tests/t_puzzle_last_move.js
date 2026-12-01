// Puzzle prompt line (block85): at the start of every puzzle one line "What did the last move give up?" shows above
// the board (phone: between the task bubble and the board; 900x700 two-column layout: right column, clear of the
// board). It is one line, at least 12px, hides once the first move is played, and shows again on Next puzzle.
// The puzzle's FEN and solution come from the puzzle log (block74 writes twincoach-pzlog on every start).
const { chromium } = require('./lib/pw');
const { boardStill } = require('./lib/board');
const fail = m => { throw new Error('FAIL ' + m); };
const TEXT = 'What did the last move give up?';

(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[360, 780], [412, 915], [900, 700]]) {
    const tag = `${w}x${h}`;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(() => { window.claude = { use: async () => null }; });
    await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(4200);
    const line = () => p.evaluate(() => {
      const e = document.querySelector('.pzlm'); if (!e || e.hidden) return null;
      const r = e.getBoundingClientRect(), bd = document.getElementById('board').getBoundingClientRect(), cs = getComputedStyle(e);
      return { text: e.textContent, t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height, lh: parseFloat(cs.lineHeight), fs: parseFloat(cs.fontSize), cut: e.scrollWidth > e.clientWidth + 1,
        bt: bd.top, bl: bd.left, br: bd.right, W: innerWidth, H: innerHeight };
    });
    const check = (L, when) => {
      if (!L) fail(`${tag} ${when}: prompt line not shown`);
      if (L.text !== TEXT) fail(`${tag} ${when}: text "${L.text}"`);
      if (L.fs < 12) fail(`${tag} ${when}: font ${L.fs}px`);
      if (L.h > L.lh * 1.5 || L.cut) fail(`${tag} ${when}: not one full line (h ${L.h}, cut ${L.cut})`);
      if (L.t < 0 || L.b > L.H || L.l < 0 || L.r > L.W + 0.5) fail(`${tag} ${when}: outside the viewport ${JSON.stringify(L)}`);
      const above = L.b <= L.bt + 0.5, beside = L.l >= L.br - 0.5;
      if (w < 900 ? !above : !(above || beside)) fail(`${tag} ${when}: line overlaps the board ${JSON.stringify(L)}`);
    };
    const cur = () => p.evaluate(() => { const g = JSON.parse(localStorage.getItem('twincoach-pzlog') || '[]')[0]; return g && g.p; });

    await p.evaluate(() => document.getElementById('scPuz').click()); await p.waitForTimeout(800);
    const L1 = await line(); check(L1, 'start'); const p1 = await cur();
    if (!p1 || !p1.best) fail(`${tag}: no puzzle in the log`);

    // play the solution's first move: the line goes away
    await boardStill(p);
    for (const sq of [p1.best.slice(0, 2), p1.best.slice(2, 4)]) {
      // the main board has no per-square attributes: 8x8 over its box, flipped when Black is to move (sqXY)
      const c = await p.evaluate(([s, flip]) => { const r = document.getElementById('board').getBoundingClientRect(), q = r.width / 8, f = 'abcdefgh'.indexOf(s[0]), k = +s[1] - 1;
        return flip ? [r.x + (7 - f + 0.5) * q, r.y + (k + 0.5) * q] : [r.x + (f + 0.5) * q, r.y + (7 - k + 0.5) * q]; }, [sq, p1.side === 'b']);
      await p.mouse.click(c[0], c[1]); await p.waitForTimeout(150);
    }
    await p.waitForFunction(() => document.querySelector('.pzlm').hidden, null, { timeout: 3000 }).catch(() => fail(`${tag}: line still shown after the first move`));

    // next puzzle: the line is back
    await p.locator('button:visible', { hasText: /^Next puzzle$/ }).first().click(); await p.waitForTimeout(800); // the visible proxy of #pzNext
    const L2 = await line(); check(L2, 'next'); const p2 = await cur();
    if (!p2 || p2.fen === p1.fen) fail(`${tag}: Next did not start another puzzle`);
    console.log(`${tag}: line ${Math.round(L1.t)}..${Math.round(L1.b)} (${L1.fs}px), board top ${Math.round(L1.bt)}; hidden after ${p1.best}; back on Next`);

    // leaving the Puzzles screen hides it
    await p.evaluate(() => document.getElementById('scTrain').click()); await p.waitForTimeout(600);
    if (await line()) fail(`${tag}: line shown on Train`);
    await p.close();
  }
  await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

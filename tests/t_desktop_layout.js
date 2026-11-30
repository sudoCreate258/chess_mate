// Play page on wide screens (css40): at 1280x800 and 1440x900 the page is two columns, board left, and
// the top row, the control row (wrapped, not sideways-scrolling) and the Drill now card are fully inside the
// viewport without scrolling; Prophylaxis docks its panel in the right column and still plays on the main
// board. At 412x860 the Play page stays a single column. (The board caption #bcap lives on the Me page, not
// Play, so it is not checked here.)
const { chromium } = require('./lib/pw');
const { boardStill } = require('./lib/board');
const fail = m => { throw new Error('FAIL ' + m); };

(async () => {
  const b = await chromium.launch();
  const errs = [];
  for (const [w, h] of [[1280, 800], [1440, 900], [412, 860]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(w + ': ' + e.message));
    await p.addInitScript(() => { window.claude = { use: async () => null }; });
    await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(3000);

    const geo = () => p.evaluate(() => {
      const box = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width || r.height ? { t: r.top, b: r.bottom, l: r.left, r: r.right } : null; };
      const bc = document.querySelector('.pfront>.bctl');
      return { W: innerWidth, H: innerHeight, scroll: document.querySelector('.pg-play').scrollTop, display: getComputedStyle(document.querySelector('.pfront')).display,
        board: box('#board'), toprow: box('.pfront>.toprow'), bctl: box('.pfront>.bctl'), tdrill: box('.pfront>.tdrill'), sight: box('#sight'),
        bctlSideways: bc ? bc.scrollWidth > bc.clientWidth + 1 : null };
    });
    const inside = (g, k) => { const r = g[k]; if (!r) fail(`${w}x${h}: ${k} not shown`); if (r.t < 0 || r.l < 0 || r.b > g.H + 0.5 || r.r > g.W + 0.5) fail(`${w}x${h}: ${k} outside the viewport ${JSON.stringify(r)}`); };

    const g = await geo();
    if (w > 900) {
      if (g.scroll !== 0) fail(`${w}x${h}: page should be unscrolled`);
      if (g.display !== 'grid') fail(`${w}x${h}: expected the two-column grid, got ${g.display}`);
      for (const k of ['board', 'toprow', 'bctl', 'tdrill']) inside(g, k);
      if (!(g.board.r <= g.bctl.l && g.board.r <= g.tdrill.l)) fail(`${w}x${h}: controls and Drill card should be right of the board`);
      if (g.bctlSideways) fail(`${w}x${h}: control row should wrap, not scroll sideways`);
      console.log(`${w}x${h} two columns: board ${Math.round(g.board.r - g.board.l)}px, bctl ${Math.round(g.bctl.t)}..${Math.round(g.bctl.b)}, tdrill ${Math.round(g.tdrill.t)}..${Math.round(g.tdrill.b)}`);

      // Prophylaxis: docked panel in the right column, drill plays on the main board
      await p.locator('.tdb', { hasText: 'Prophylaxis' }).click();
      await p.waitForFunction(() => { const s = window.__prophy && window.__prophy.state(); return s && s.stage === 1; }, null, { timeout: 40000 });
      await p.locator('#sight').waitFor({ state: 'visible', timeout: 5000 });
      const g2 = await geo(); inside(g2, 'sight'); inside(g2, 'board');
      if (!(g2.board.r <= g2.sight.l)) fail(`${w}x${h}: sight panel should be right of the board`);
      await boardStill(p);
      const c = await p.evaluate(() => { const r = document.querySelector('#board rect[data-sq="e4"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      await p.mouse.click(c[0], c[1]);
      await p.waitForFunction(() => window.__prophy.state().stage === 2, null, { timeout: 5000 }).catch(() => fail(`${w}x${h}: tap on the main board did not reach the drill`));
      console.log(`${w}x${h} prophylaxis: sight ${Math.round(g2.sight.t)}..${Math.round(g2.sight.b)} right of board, tap reached stage 2`);
    } else {
      if (g.display === 'grid') fail(`${w}x${h}: phone should stay single column`);
      if (!(g.bctl.t >= g.board.b && g.tdrill.t >= g.bctl.b)) fail(`${w}x${h}: phone order should be board, controls, Drill card stacked`);
      console.log(`${w}x${h} single column: ${g.display}, board ..${Math.round(g.board.b)}, bctl ${Math.round(g.bctl.t)}, tdrill ${Math.round(g.tdrill.t)}`);
    }
    await p.close();
  }
  await b.close();
  if (errs.length) fail('page error: ' + errs.join(' | '));
})();

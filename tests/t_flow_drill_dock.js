// Drill now on phone (block82 dock): tapping Queen scan opens the drill panel docked directly under the board, at
// 360x780 and 412x915, as shipped (skeleton [hidden] rule). While docked: #sight is a .pfront child and .pfront has
// .sightdock; the board is fully on screen and full width; the panel starts within 24px below the board (nothing
// between them) and spans the board's width less its margins; the question is visible without scrolling; the
// Drill now bar is hidden. Exit undoes it: panel hidden, no .sightdock, Drill now back, board back at its old top.
const fs = require('fs'), path = require('path');
const { chromium } = require('./lib/pw');
const fail = m => { throw new Error('FAIL ' + m); };
const root = path.resolve(__dirname, '..');
const SKELETON = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'build.js'), 'utf8').match(/const SKELETON = (".*?");\n/)[1]);
fs.writeFileSync('ship.html', SKELETON + '\n' + fs.readFileSync('coach.html', 'utf8') + '</body></html>');

(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[360, 780], [412, 915]]) {
    const tag = `${w}x${h}`;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(() => { window.claude = { use: async () => null }; });
    await p.goto('file://' + process.cwd() + '/ship.html'); await p.waitForTimeout(4000);
    const geo = () => p.evaluate(() => {
      const R = e => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height }; };
      const pf = document.querySelector('.pfront'), sg = document.getElementById('sight'), bd = R(document.getElementById('board')), td = document.querySelector('.tdrill');
      const s = sg.hidden ? null : R(sg);
      // visible .pfront rows drawn between the board's bottom and the panel's top
      const between = s ? [...pf.children].filter(e => e !== sg && !e.contains(document.getElementById('board')) && e.getBoundingClientRect().height > 0)
        .filter(e => { const r = e.getBoundingClientRect(); return r.bottom > bd.b + 0.5 && r.top < s.t - 0.5; }).map(e => e.className || e.id) : [];
      return { bd, s, q: sg.hidden ? null : R(document.getElementById('sgQ')), docked: sg.parentNode === pf, dockCls: pf.classList.contains('sightdock'),
        td: !td.hidden && td.getBoundingClientRect().height > 0, between, W: innerWidth, H: innerHeight };
    });

    const g0 = await geo();
    if (g0.s || g0.dockCls || !g0.td) fail(`${tag}: start state ${JSON.stringify(g0)}`);
    await p.locator('.tdrill .tdb', { hasText: 'Queen scan' }).click(); await p.waitForTimeout(700);
    const g = await geo();
    if (!g.s) fail(`${tag}: drill panel not shown`);
    if (!g.docked || !g.dockCls) fail(`${tag}: panel not docked in .pfront (child ${g.docked}, sightdock ${g.dockCls})`);
    if (g.bd.t < 0 || g.bd.b > g.H || Math.abs(g.bd.r - g.bd.l - g.W) > 0.5) fail(`${tag}: board not fully on screen at full width ${JSON.stringify(g.bd)}`);
    const gap = g.s.t - g.bd.b;
    if (gap < -0.5 || gap > 24) fail(`${tag}: panel top ${g.s.t} is ${gap}px from the board bottom ${g.bd.b}`);
    if (g.between.length) fail(`${tag}: rows between board and panel: ${g.between.join(', ')}`);
    if (g.s.l < g.bd.l - 0.5 || g.s.r > g.bd.r + 0.5 || g.s.r - g.s.l < (g.bd.r - g.bd.l) - 48) fail(`${tag}: panel ${g.s.l}..${g.s.r} vs board ${g.bd.l}..${g.bd.r}`);
    if (!g.q || g.q.h <= 0 || g.q.b > g.H) fail(`${tag}: question not visible without scrolling ${JSON.stringify(g.q)} (viewport ${g.H})`);
    if (g.td) fail(`${tag}: Drill now still shown while the drill is open`);

    await p.locator('#sgExit').click(); await p.waitForTimeout(900);
    const g2 = await geo();
    if (g2.s || g2.dockCls || !g2.td) fail(`${tag}: after Exit ${JSON.stringify({ s: g2.s, dock: g2.dockCls, td: g2.td })}`);
    if (Math.abs(g2.bd.t - g0.bd.t) > 0.5) fail(`${tag}: board top ${g2.bd.t} after Exit, was ${g0.bd.t}`);
    console.log(`${tag}: board ${Math.round(g.bd.t)}..${Math.round(g.bd.b)}, panel from ${Math.round(g.s.t)} (gap ${Math.round(gap)}), question ends ${Math.round(g.q.b)}; Exit restores board top ${Math.round(g2.bd.t)}`);
    await p.close();
  }
  await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

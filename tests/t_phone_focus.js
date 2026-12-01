// Phone focus layout (css41, < 600px). Loads the page as dist ships it (build.js skeleton + coach.html), because the
// skeleton's [hidden] rule decides which rows show. At 360x780, 412x915 and 412x860:
// board full width with its top <= 150; the first Drill now button (.tdrill .tdb:first-child, the green one) fully
// visible without scrolling and >= 48px tall; secondary buttons (controls, Train/Puzzles/Spar, Pip's Start) >= 44px;
// no rendered text under 12px on the Play page (board coordinates scaled by the SVG's CTM); no horizontal scroll;
// the caption is one line and a tap expands it; the rows moved below the fold (banner, last drill button) scroll into view. At 360x780 a docked sight drill keeps the rules and the main board
// still takes the tap; Puzzles and Spar keep the 12px floor. With Resume spar
// showing (360x780, 412x915) the first drill button stays above the fold and no other row changes size. At 900x700 and 768x1024 every .pfront child has the same box with and without css41.
const fs = require('fs'), path = require('path');
const { chromium } = require('./lib/pw');
const { boardStill } = require('./lib/board');
const fail = m => { throw new Error('FAIL ' + m); };

const root = path.resolve(__dirname, '..');
const SKELETON = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'build.js'), 'utf8').match(/const SKELETON = (".*?");\n/)[1]);
const coach = fs.readFileSync('coach.html', 'utf8'), css41 = fs.readFileSync(path.join(root, 'src', 'css41.css'), 'utf8');
if (!coach.includes(css41)) fail('css41.css not found in coach.html (rebuild?)');
fs.writeFileSync('ship.html', SKELETON + '\n' + coach + '</body></html>');
fs.writeFileSync('ship_no41.html', SKELETON + '\n' + coach.replace(css41, '') + '</body></html>');

const geo = p => p.evaluate(() => {
  const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width || r.height ? { t: r.top, b: r.bottom, l: r.left, r: r.right, w: r.width, h: r.height } : null; };
  const pg = document.querySelector('.pg-play'), small = [];
  for (const e of pg.querySelectorAll('*')) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    let fs = parseFloat(cs.fontSize); if (e instanceof SVGElement) { const m = e.getScreenCTM(); fs *= Math.hypot(m.a, m.b); }
    if (fs < 11.95) small.push(fs.toFixed(1) + ' ' + e.tagName + '.' + (e.className.baseVal ?? e.className) + ' "' + e.textContent.trim().slice(0, 20) + '"');
  }
  const vis = s => [...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().height > 0);
  const short = (s, min) => vis(s).filter(e => e.getBoundingClientRect().height < min - 0.5).map(e => s + ' "' + e.textContent.trim().slice(0, 12) + '" ' + e.getBoundingClientRect().height.toFixed(0));
  const sc = [document.documentElement, document.querySelector('.pager'), pg, document.querySelector('.pfront')];
  return { W: innerWidth, H: innerHeight, board: box(document.getElementById('board')), drill: box(document.querySelector('.tdrill .tdb:first-child')),
    mline: box(document.querySelector('.pfront .mline')), sight: box(document.getElementById('sight')), small,
    short: [...short('.pfront .bctl button', 44), ...short('.screens button', 44), ...short('.pipbn .pbnm', 44), ...short('.tdrill .tdb', 48)],
    // the pager is the 3-page swiper (scrolls sideways by design); the Play page and the document must not
    hscroll: document.documentElement.scrollWidth > innerWidth || pg.scrollWidth > pg.clientWidth + 1 || pg.getBoundingClientRect().width > innerWidth + 0.5,
    scrolled: sc.some(e => e && e.scrollTop > 0) };
});

(async () => {
  const b = await chromium.launch();
  const open = async (w, h, file) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(() => { window.claude = { use: async () => null }; });
    await p.goto('file://' + process.cwd() + '/' + file); await p.waitForTimeout(4200); // past the banner at load + 3.5 s
    return p;
  };

  for (const [w, h] of [[360, 780], [412, 915], [412, 860]]) {
    const p = await open(w, h, 'ship.html'), g = await geo(p), tag = `${w}x${h}`;
    if (!g.board || Math.round(g.board.w) !== w) fail(`${tag}: board width ${g.board && g.board.w}, want ${w}`);
    if (g.board.t > 150) fail(`${tag}: board top ${g.board.t} > 150`);
    if (!g.drill || g.drill.b > h || g.drill.t < 0) fail(`${tag}: first drill button not fully visible ${JSON.stringify(g.drill)}`);
    if (g.small.length) fail(`${tag}: text under 12px: ${g.small.slice(0, 5).join(' | ')}`);
    if (g.short.length) fail(`${tag}: buttons too short: ${g.short.join(' | ')}`);
    if (g.hscroll) fail(`${tag}: horizontal scroll`);
    if (g.scrolled) fail(`${tag}: page is scrolled`);
    // caption: one line, tap expands, tap again collapses
    const lh = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.pfront .mline')).lineHeight));
    if (!g.mline || g.mline.h > lh * 1.5) fail(`${tag}: caption should be one line, is ${g.mline && g.mline.h}px (line ${lh})`);
    await p.locator('.pfront .mline').click(); await p.waitForTimeout(100);
    const open1 = await p.evaluate(() => { const e = document.querySelector('.pfront .mline'); return { h: e.getBoundingClientRect().height, x: e.getAttribute('aria-expanded'), cut: e.scrollHeight > e.clientHeight + 1 }; });
    if (open1.x !== 'true' || open1.cut || open1.h <= g.mline.h) fail(`${tag}: caption did not expand ${JSON.stringify(open1)}`);
    await p.locator('.pfront .mline').click(); await p.waitForTimeout(100);
    if (await p.evaluate(() => document.querySelector('.pfront .mline').getAttribute('aria-expanded')) !== 'false') fail(`${tag}: caption did not collapse`);
    // everything below the fold is reachable: scroll the Play page to the end
    await p.mouse.move(w / 2, h - 80); await p.mouse.wheel(0, 3000); await p.waitForTimeout(400);
    const end = await p.evaluate(() => { const v = s => { const e = document.querySelector(s); if (!e || !e.getBoundingClientRect().height) return null; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 0.5; };
      return { banner: v('.pfront>.pbanner'), last: v('.tdrill .tdb:last-child'), top: document.querySelector('.pg-play').scrollTop }; });
    if (end.banner === false || end.last === false) fail(`${tag}: rows below the fold cannot be scrolled into view ${JSON.stringify(end)}`);
    await p.evaluate(() => { document.querySelector('.pg-play').scrollTop = 0; }); await p.waitForTimeout(100);
    console.log(`${tag}: scrolled ${end.top}px to reach the banner and the last drill button`);
    console.log(`${tag}: board ${Math.round(g.board.w)} at ${Math.round(g.board.t)}, drill button ${Math.round(g.drill.t)}..${Math.round(g.drill.b)}, caption ${Math.round(g.mline.h)}px -> ${Math.round(open1.h)}px`);

    if (w === 360) for (const id of ['scPuz', 'scSpar', 'scTrain']) { // the other Play screens keep the 12px floor
      await p.evaluate(i => document.getElementById(i).click(), id); await p.waitForTimeout(1500);
      const s = await geo(p);
      if (s.small.length) fail(`${tag} ${id}: text under 12px: ${s.small.slice(0, 5).join(' | ')}`);
      if (s.hscroll) fail(`${tag} ${id}: horizontal scroll`);
      console.log(`${tag} ${id}: board at ${Math.round(s.board.t)}, no text under 12px`);
    }
    if (w === 360) { // docked sight drill: same rules, the main board still plays
      await p.locator('.tdb', { hasText: 'Prophylaxis' }).click();
      await p.waitForFunction(() => { const s = window.__prophy && window.__prophy.state(); return s && s.stage === 1; }, null, { timeout: 40000 });
      await p.locator('#sight').waitFor({ state: 'visible', timeout: 5000 });
      await boardStill(p);
      const d = await geo(p);
      if (Math.round(d.board.w) !== w || d.board.t > 150) fail(`${tag} docked: board ${JSON.stringify(d.board)}`);
      if (!(d.sight && d.sight.t >= d.board.b)) fail(`${tag} docked: sight panel should sit under the board`);
      if (d.small.length) fail(`${tag} docked: text under 12px: ${d.small.slice(0, 5).join(' | ')}`);
      if (d.hscroll) fail(`${tag} docked: horizontal scroll`);
      const c = await p.evaluate(() => { const r = document.querySelector('#board rect[data-sq="e4"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      await p.mouse.click(c[0], c[1]);
      await p.waitForFunction(() => window.__prophy.state().stage === 2, null, { timeout: 5000 }).catch(() => fail(`${tag} docked: tap on the main board did not reach the drill`));
      console.log(`${tag} docked: board at ${Math.round(d.board.t)}, sight ${Math.round(d.sight.t)}.., tap reached stage 2`);
    }
    await p.close();
  }

  // Resume spar showing (a spar paused by a programmatic Stop, as Study does): one 44-50px row, the first drill
  // button still above the fold, the row inside the screen, and no other row changes size
  for (const [w, h] of [[360, 780], [412, 915]]) {
    const p = await open(w, h, 'ship.html'), tag = `${w}x${h} resume`;
    const sizes = () => p.evaluate(() => Object.fromEntries(['.pfront>.toprow', '#bctl', '.pfront>.bwrap', '.tdrill .tdb:first-child', '.pfront>.sgb'].map(s => [s, Math.round(document.querySelector(s).getBoundingClientRect().height)])));
    const s0 = await sizes();
    await p.evaluate(() => document.getElementById('scSpar').click()); await p.waitForTimeout(500);
    await p.evaluate(() => document.getElementById('vsNew').click()); await p.waitForTimeout(1500);
    await p.evaluate(() => document.getElementById('vsStop').click()); await p.waitForTimeout(300); // untrusted click = paused, not ended
    await p.evaluate(() => document.getElementById('scTrain').click()); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const b = e => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height }; };
      const s = document.querySelector('.sparresume'); return { row: b(s), btns: [...s.querySelectorAll('button')].map(x => x.getBoundingClientRect().height), drill: b(document.querySelector('.tdrill .tdb:first-child')), sw: document.documentElement.scrollWidth }; });
    if (!r.row.h) fail(`${tag}: Resume spar row did not show`);
    if (r.drill.b > h) fail(`${tag}: first drill button bottom ${r.drill.b} > ${h}`);
    if (r.row.h > 50.5) fail(`${tag}: Resume spar row ${r.row.h}px, want one row (<= 50)`);
    if (r.row.l < 0 || r.row.r > w + 0.5 || r.sw > w) fail(`${tag}: Resume spar row outside the screen ${JSON.stringify(r.row)}`);
    if (r.btns.some(x => x < 43.5)) fail(`${tag}: Resume spar buttons ${r.btns}`);
    const s1 = await sizes(), changed = Object.keys(s0).filter(k => s0[k] !== s1[k]);
    if (changed.length) fail(`${tag}: other rows changed size: ${changed.map(k => k + ' ' + s0[k] + '->' + s1[k]).join(', ')}`);
    console.log(`${tag}: row ${Math.round(r.row.h)}px, first drill button bottom ${Math.round(r.drill.b)}`);
    await p.close();
  }

  // 600px and up: css41 changes nothing
  const boxes = p => p.evaluate(() => [...document.querySelector('.pfront').children].map(e => { const r = e.getBoundingClientRect(); return (e.id || e.className) + ' ' + [r.left, r.top, r.width, r.height].map(Math.round).join(','); }));
  for (const [w, h] of [[900, 700], [768, 1024]]) {
    const a = await open(w, h, 'ship.html'), z = await open(w, h, 'ship_no41.html');
    const x = await boxes(a), y = await boxes(z);
    const diff = x.filter((s, i) => s !== y[i]);
    if (x.length !== y.length || diff.length) fail(`${w}x${h}: layout differs without css41: ${diff.slice(0, 3).join(' | ')}`);
    console.log(`${w}x${h}: ${x.length} .pfront children, same boxes with and without css41`);
    await a.close(); await z.close();
  }
  await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

// Wednesday's "Today" task is Puzzles. With no puzzles loaded (t71's stub), Start must not crash
// and the page must stay usable.
process.env.TEST_DATE = '2026-01-14T12:00:00'; // Wed, local noon; read by pw.js at require time
const { chromium } = require('./lib/pw');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async () => null }; });
  await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(3000);

  const today = p.locator('.tday');
  console.log('today:', (await today.locator('b').first().textContent()).trim());
  await today.locator('button', { hasText: /^Start$/ }).click();
  await p.waitForTimeout(1500);
  await p.screenshot({ path: 'wed_after_start.png' });

  // responsive: the main thread answers, a frame renders, and the tab bar still switches screens
  const t0 = Date.now();
  const alive = await Promise.race([
    p.evaluate(() => new Promise(r => requestAnimationFrame(() => r(true)))),
    new Promise(r => setTimeout(() => r(false), 3000)),
  ]);
  console.log('frame within 3s:', alive, (Date.now() - t0) + 'ms');
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Train').click());
  await p.waitForTimeout(500);
  const visible = await p.evaluate(() => [...document.querySelectorAll('button')].some(x => x.offsetWidth && x.offsetHeight));
  console.log('visible buttons after tab switch:', visible);

  await b.close();
  if (errs.length) throw new Error('FAIL page error: ' + errs.join(' | '));
  if (!alive) throw new Error('FAIL page did not render a frame within 3s');
  if (!visible) throw new Error('FAIL no visible buttons after switching tab');
})();

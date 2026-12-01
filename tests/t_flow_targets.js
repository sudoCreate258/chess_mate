// Today's targets (block80 targets, shown in Drill now by block82) for the fixed test date, Sat 2026-01-17 (lib/pw.js).
// Saturday is a rapid-games day: the header says so, and the three targets are the early-queen scan (with a Start
// that opens Queen scan), a plan before move 13, and the under-60-seconds rule. Ticking a target marks it done and
// stores it under that day's key (twincoach-tgt-2026-1-17), and it stays ticked after the bar redraws.
// The expected text is written out here on purpose, so a change to the targets has to change this test too.
const fs = require('fs'), path = require('path');
const { chromium } = require('./lib/pw');
const fail = m => { throw new Error('FAIL ' + m); };
const root = path.resolve(__dirname, '..');
const SKELETON = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'build.js'), 'utf8').match(/const SKELETON = (".*?");\n/)[1]);
fs.writeFileSync('ship.html', SKELETON + '\n' + fs.readFileSync('coach.html', 'utf8') + '</body></html>'); // [hidden] rule as shipped

const WANT = [
  ["Opponent's queen out early? List its checks and captures before each move", 'as Black you are 4-11 here', true],
  ['One-line plan before move 13', 'your costliest clock moves sit near move 13', false],
  ['Under 60 seconds: safe moves only, no new ideas', '1-6 once the clock fell below a minute', false],
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  await p.addInitScript(() => { window.claude = { use: async () => null }; });
  await p.goto('file://' + process.cwd() + '/ship.html'); await p.waitForTimeout(4000);
  const read = () => p.evaluate(() => {
    const t = document.querySelector('.tdrill');
    return { day: new Date().toDateString(), shown: !!t && !t.hidden && t.getBoundingClientRect().height > 0,
      head: t && t.querySelector('.tdh span') && t.querySelector('.tdh span').textContent, label: t && (t.querySelector('.tdl') || {}).textContent,
      rows: t ? [...t.querySelectorAll('.tdr')].map(r => ({ t: r.querySelector('.tdt').firstChild.textContent, s: r.querySelector('.tdt small').textContent,
        start: !!r.querySelector('button'), done: r.classList.contains('done'), cb: r.querySelector('input[type=checkbox]').checked })) : [] };
  });

  const r = await read();
  if (r.day !== 'Sat Jan 17 2026') fail('test date is ' + r.day + ', not Sat Jan 17 2026');
  if (!r.shown) fail('Drill now is not shown on Train');
  if (r.head !== 'Saturday · rapid games') fail('day header "' + r.head + '"');
  if (r.label !== "Today's targets") fail('targets label "' + r.label + '"');
  if (r.rows.length !== WANT.length) fail(`${r.rows.length} targets, want ${WANT.length}: ${r.rows.map(x => x.t).join(' | ')}`);
  WANT.forEach(([t, s, start], i) => {
    const x = r.rows[i];
    if (x.t !== t) fail(`target ${i + 1} "${x.t}", want "${t}"`);
    if (x.s !== s) fail(`target ${i + 1} note "${x.s}", want "${s}"`);
    if (x.start !== start) fail(`target ${i + 1} Start button ${x.start}, want ${start}`);
    if (x.done || x.cb) fail(`target ${i + 1} already done on a fresh profile`);
  });

  // tick the second target: done, stored under today's key, still done after the bar redraws (every ~4.2 s)
  await p.locator('.tdrill .tdr').nth(1).locator('input[type=checkbox]').check();
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  const stored = await p.evaluate(() => localStorage.getItem('twincoach-tgt-2026-1-17'));
  if (stored !== '[1]') fail('stored targets ' + stored + ', want [1]');
  await p.waitForTimeout(5000);
  const r2 = await read();
  if (!r2.rows[1].done || !r2.rows[1].cb || r2.rows[0].done || r2.rows[2].done) fail('after redraw: ' + JSON.stringify(r2.rows.map(x => x.done)));

  // the first target's Start opens Queen scan
  await p.locator('.tdrill .tdr').first().locator('button', { hasText: 'Start' }).click(); await p.waitForTimeout(700);
  const q = await p.evaluate(() => ({ open: !document.getElementById('sight').hidden, mode: (document.getElementById('sgMode') || {}).value, q: document.getElementById('sgQ').textContent }));
  if (!q.open || q.mode !== 'queenscan' || !/His queen is on [a-h][1-8]\./.test(q.q)) fail('Start did not open Queen scan: ' + JSON.stringify(q));
  console.log(`Sat Jan 17 2026: ${WANT.length} targets as expected; tick stored [1] and kept after redraw; Start opens Queen scan`);
  await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

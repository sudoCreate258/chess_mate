// Queen scan (block81) from Drill now: it starts, asks about a real position, grades the answer and records it.
// Two fresh pages with the same seed (lib/pw.js seeds Math.random) get the same first question.
// Page A: Check with nothing marked -> "Found 0 of N. His options: ..." (or a clean scan when he has none), result
// recorded as a miss: the Drill now button reads "0/1" after Exit. Page B: tap exactly the squares page A listed
// -> "Clean scan.", recorded as a hit: "1/1". Page C: those squares plus one he cannot reach -> "Found N of N, 1 that
// he cannot reach (red)", a miss. Squares are tapped on the main board (sgDraw gives it rect[data-sq]).
const fs = require('fs'), path = require('path');
const { chromium } = require('./lib/pw');
const { boardStill } = require('./lib/board');
const fail = m => { throw new Error('FAIL ' + m); };
const root = path.resolve(__dirname, '..');
const SKELETON = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'build.js'), 'utf8').match(/const SKELETON = (".*?");\n/)[1]);
fs.writeFileSync('ship.html', SKELETON + '\n' + fs.readFileSync('coach.html', 'utf8') + '</body></html>');

(async () => {
  const b = await chromium.launch();
  const start = async () => {
    const p = await b.newPage({ viewport: { width: 412, height: 860 } });
    await p.addInitScript(() => { window.claude = { use: async () => null }; });
    await p.goto('file://' + process.cwd() + '/ship.html'); await p.waitForTimeout(4000);
    const before = await p.locator('.tdrill .tdb', { hasText: 'Queen scan' }).textContent();
    if (!/· new$/.test(before)) fail('fresh profile shows ' + before);
    await p.locator('.tdrill .tdb', { hasText: 'Queen scan' }).click(); await p.waitForTimeout(700);
    const s = await p.evaluate(() => ({ open: !document.getElementById('sight').hidden, mode: document.getElementById('sgMode').value,
      q: document.getElementById('sgQ').textContent, btns: [...document.querySelectorAll('#sight button')].filter(x => x.offsetParent).map(x => x.textContent),
      sq: document.querySelectorAll('#board rect[data-sq]').length }));
    if (!s.open) fail('Queen scan did not open the drill panel');
    if (s.mode !== 'queenscan') fail('drill mode ' + s.mode);
    const m = s.q.match(/^You are (White|Black) vs .+, after move \d+\. His queen is on ([a-h][1-8])\./);
    if (!m) fail('question "' + s.q + '"');
    if (!s.btns.includes('Check') || !s.btns.includes('Skip')) fail('buttons ' + s.btns.join(','));
    if (s.sq !== 64) fail('board has ' + s.sq + ' tappable squares');
    return { p, q: s.q };
  };
  const result = p => p.evaluate(() => { const e = document.getElementById('sgMsg'); return { msg: e.textContent, btns: [...document.querySelectorAll('#sight button')].filter(x => x.offsetParent).map(x => x.textContent) }; });
  const exitStat = async p => {
    await p.locator('#sgExit').click(); await p.waitForTimeout(900);
    return p.locator('.tdrill .tdb', { hasText: 'Queen scan' }).textContent();
  };

  // A: nothing marked
  const A = await start();
  await A.p.locator('#sight button:visible', { hasText: /^Check$/ }).click(); await A.p.waitForTimeout(300);
  const ra = await result(A.p);
  let squares = [];
  const miss = ra.msg.match(/^Found 0 of (\d+)\. His options: (.+)\. Green = found, amber = missed\.$/);
  if (miss) {
    // "Qxf7+, Qxe5+, Qd8 or Qxd8+" -> target squares f7, e5, d8
    squares = [...new Set(miss[2].split(/, | or /).map(x => x.replace(/[+#]$/, '').slice(-2)))];
    if (squares.length !== +miss[1] || squares.some(x => !/^[a-h][1-8]$/.test(x))) fail(`options "${miss[2]}" do not give ${miss[1]} squares`);
  } else if (!/^Clean scan\. He has no check or capture here\.$/.test(ra.msg)) fail('result "' + ra.msg + '"');
  if (!ra.btns.includes('Next')) fail('no Next after grading: ' + ra.btns.join(','));
  const sa = await exitStat(A.p);
  if (!sa.endsWith('· ' + (miss ? '0/1' : '1/1'))) fail('page A recorded ' + sa);
  await A.p.close();

  // B: same seed, same question; mark exactly those squares
  const B = await start();
  if (B.q !== A.q) fail('the seeded pages asked different questions');
  await boardStill(B.p);
  for (const sq of squares) await B.p.locator(`#board rect[data-sq="${sq}"]`).click();
  await B.p.locator('#sight button:visible', { hasText: /^Check$/ }).click(); await B.p.waitForTimeout(300);
  const rb = await result(B.p);
  if (!/^Clean scan\. /.test(rb.msg)) fail(`marked ${squares.join(',')}: "${rb.msg}"`);
  const sb = await exitStat(B.p);
  if (!sb.endsWith('· 1/1')) fail('page B recorded ' + sb);
  await B.p.close();

  // C: same question; the right squares plus one he cannot reach is not clean
  const C = await start();
  if (C.q !== A.q) fail('page C got a different question');
  const qsq = A.q.match(/His queen is on ([a-h][1-8])/)[1];
  const extra = [...'abcdefgh'].flatMap(f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r)).find(x => !squares.includes(x) && x !== qsq);
  await boardStill(C.p);
  for (const sq of [...squares, extra]) await C.p.locator(`#board rect[data-sq="${sq}"]`).click();
  await C.p.locator('#sight button:visible', { hasText: /^Check$/ }).click(); await C.p.waitForTimeout(300);
  const rc = await result(C.p);
  if (!rc.msg.startsWith(`Found ${squares.length} of ${squares.length}, 1 that he cannot reach (red). `)) fail(`marked ${squares.join(',')} + ${extra}: "${rc.msg}"`);
  const sc = await exitStat(C.p);
  if (!sc.endsWith('· 0/1')) fail('page C recorded ' + sc);
  console.log(`"${A.q.slice(0, 60)}…": empty -> "${ra.msg.slice(0, 40)}…" (0/1); ${squares.join(',')} -> "${rb.msg.slice(0, 30)}…" (1/1); + ${extra} -> "${rc.msg.slice(0, 44)}…" (0/1)`);
  await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

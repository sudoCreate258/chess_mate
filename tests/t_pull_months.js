// chess.com provider fetches every archive month from the cursor onward (no cap), one at a time.
// Synthetic data only: 7 archive months, the first 2 before the cursor; one made-up game per month.
const { chromium } = require('./lib/pw');
const fail = m => { throw new Error('FAIL ' + m); };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async () => null }; });
  await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(3000);

  const newest = await p.evaluate(() => GAMES[0][1]);             // cursor starts 3 days before this
  const d = newest.split('.'), since = new Date(Date.UTC(+d[0], +d[1] - 1, +d[2]) - 3 * 864e5);
  const months = [];                                              // 2 months before the cursor month, then 5 from it
  for (let k = -2; k < 5; k++) { const t = new Date(Date.UTC(since.getUTCFullYear(), since.getUTCMonth() + k, 1)); months.push([t.getUTCFullYear(), t.getUTCMonth() + 1]); }
  const key = ([y, m]) => y + '/' + String(m).padStart(2, '0');
  const want = months.slice(2).map(key);
  const moves = ['1. d4 d5 2. c4 e6', '1. e4 c5 2. Nf3 d6', '1. Nf3 Nf6 2. g3 g6', '1. c4 e5 2. Nc3 Nf6', '1. e4 e6 2. d4 d5'];
  const gameFor = (ym, i) => {
    const [y, m] = ym, end = Math.max(since.getTime() + 864e5, Date.UTC(y, m - 1, 20, 12)) / 1000, dt = new Date(end * 1000);
    const date = dt.getUTCFullYear() + '.' + String(dt.getUTCMonth() + 1).padStart(2, '0') + '.' + String(dt.getUTCDate()).padStart(2, '0');
    return { uuid: 'c0ffee0' + i + '-0000-0000-0000-000000000000', end_time: end, rules: 'chess', time_control: '600',
      eco: 'https://www.chess.com/openings/Test-Opening-' + i, white: { result: 'win' }, black: { result: 'timeout' },
      pgn: `[Event "Live Chess"]\n[Date "${date}"]\n[White "amirdalv13_chess"]\n[Black "Test Opponent ${i}"]\n[Result "1-0"]\n\n${moves[i % 5]} 1-0\n` };
  };

  const fetched = []; let inFlight = 0, maxInFlight = 0;
  await p.route('https://lichess.org/api/games/user/**', r => r.fulfill({ status: 200, contentType: 'application/x-chess-pgn', body: '' }));
  await p.route('https://api.chess.com/pub/player/amirdalv13_chess/games/archives', r => r.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify({ archives: months.map(ym => 'https://api.chess.com/pub/player/amirdalv13_chess/games/' + key(ym)) }) }));
  await p.route(/api\.chess\.com\/pub\/player\/amirdalv13_chess\/games\/\d{4}\/\d{2}$/, async r => {
    const k = r.request().url().match(/(\d{4}\/\d{2})$/)[1], i = months.map(key).indexOf(k);
    fetched.push(k); inFlight++; maxInFlight = Math.max(maxInFlight, inFlight);
    await new Promise(res => setTimeout(res, 150));               // overlap would show if requests ran in parallel
    inFlight--;
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ games: [gameFor(months[i], i - 2 < 0 ? 9 : i - 2)] }) });
  });

  await p.evaluate(() => window.__study.menu());
  await p.locator('.mtdata .mtnew').click();
  await p.waitForFunction(() => /in your twin\.$/.test(document.querySelector('.mtdata .mtst').textContent), null, { timeout: 20000 });
  const st = await p.textContent('.mtdata .mtst'); console.log(st);
  console.log('fetched', fetched.join(' '), 'max in flight', maxInFlight);
  if (fetched.join() !== want.join()) fail('expected months ' + want.join(' ') + ', got ' + fetched.join(' '));
  if (maxInFlight !== 1) fail('chess.com months must be fetched serially');
  if (!/chess\.com: 5 new/.test(st)) fail('expected 5 new chess.com games: ' + st);
  const ids = await p.evaluate(() => GAMES.filter(g => /^c0ffee0/.test(g[0])).map(g => g[0]).sort());
  if (ids.join() !== 'c0ffee00,c0ffee01,c0ffee02,c0ffee03,c0ffee04') fail('pulled ids: ' + ids.join());
  await b.close();
  if (errs.length) fail('page error: ' + errs.join(' | '));
})();

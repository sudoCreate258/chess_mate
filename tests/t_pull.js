// "Pull new games" (block83): Lichess + chess.com providers, served by page routes with synthetic data
// (made-up opponents; one game rebuilt at runtime from the twin's own GAMES to prove dedup).
// Checks: new games are added once, known games are skipped (by id and by date+moves), the cursor
// advances, pulled games survive a reload, and a blocked network gives a readable message.
const { chromium } = require('./lib/pw');
const fail = m => { throw new Error('FAIL ' + m); };
const pgn = h => Object.entries(h.tags).map(([k, v]) => `[${k} "${v}"]`).join('\n') + '\n\n' + h.moves + ' ' + h.tags.Result + '\n';
const numbered = sans => sans.split(' ').map((m, i) => (i % 2 ? '' : (i / 2 + 1) + '. ') + m).join(' ');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async () => null }; });
  await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(3000);

  const base = await p.evaluate(() => ({ n: GAMES.length, g0: GAMES[0], g1: GAMES[1] }));
  const p3 = base.g0[1].split('.'), sinceExpected = Date.UTC(+p3[0], +p3[1] - 1, +p3[2]) - 3 * 864e5;

  // Lichess: two new games + one that repeats GAMES[1] (same date and moves) under a different id
  const lichessGames = [
    { tags: { Event: 'Rated rapid game', Site: 'https://lichess.org/TstAAAA1', Date: '2026.11.27', White: 'amirdalv13', Black: 'Test Opponent A', Result: '1-0', UTCDate: '2026.11.27', UTCTime: '18:00:00', WhiteElo: '1500', BlackElo: '1480', TimeControl: '600+0', Termination: 'Normal', Opening: 'Italian Game' }, moves: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6' },
    { tags: { Event: 'Rated rapid game', Site: 'https://lichess.org/TstAAAA2', Date: '2026.11.28', White: 'Test Opponent B', Black: 'amirdalv13', Result: '1-0', UTCDate: '2026.11.28', UTCTime: '09:30:00', WhiteElo: '1510', BlackElo: '1495', TimeControl: '600+0', Termination: 'Time forfeit', Opening: 'Scandinavian Defense' }, moves: '1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5' },
    { tags: { Event: 'Rated rapid game', Site: 'https://lichess.org/TstAAAA3', Date: base.g1[1], White: base.g1[2] === 'W' ? 'amirdalv13' : 'Test Opponent C', Black: base.g1[2] === 'W' ? 'Test Opponent C' : 'amirdalv13', Result: '1/2-1/2', UTCDate: base.g1[1], UTCTime: '12:00:00' }, moves: numbered(base.g1[12]) },
  ].map(pgn).join('\n\n');
  // chess.com: GAMES[0] again (same uuid prefix) + one new game
  const ccMonth = { games: [
    { uuid: base.g0[0] + '-0000-0000-0000-000000000000', end_time: Date.UTC(2026, 10, 27, 20) / 1000,
      pgn: pgn({ tags: { Event: 'Live Chess', Date: base.g0[1], White: base.g0[2] === 'W' ? 'amirdalv13_chess' : 'Test Opponent D', Black: base.g0[2] === 'W' ? 'Test Opponent D' : 'amirdalv13_chess', Result: '*' }, moves: numbered(base.g0[12]) }) },
    { uuid: 'feedface-0000-0000-0000-000000000000', end_time: Date.UTC(2026, 10, 27, 21) / 1000, rules: 'chess', time_control: '900+10',
      eco: 'https://www.chess.com/openings/Queens-Gambit-Declined-Normal-Defense-3.Nc3-Nf6',
      white: { username: 'amirdalv13_chess', rating: 1200, result: 'win' }, black: { username: 'Test Opponent E', rating: 1190, result: 'resigned' },
      pgn: pgn({ tags: { Event: 'Live Chess', Date: '2026.11.27', White: 'amirdalv13_chess', Black: 'Test Opponent E', Result: '1-0', WhiteElo: '1200', BlackElo: '1190', TimeControl: '900+10', Termination: 'amirdalv13_chess won by resignation' }, moves: '1. d4 d5 2. c4 e6 3. Nc3 Nf6' }) },
  ] };

  const seen = [];
  await p.route('https://lichess.org/api/games/user/**', (r, req) => { seen.push({ url: req.url(), accept: req.headers()['accept'] }); r.fulfill({ status: 200, contentType: 'application/x-chess-pgn', body: lichessGames }); });
  await p.route('https://api.chess.com/pub/player/amirdalv13_chess/games/archives', r => { seen.push({ url: r.request().url() }); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ archives: ['https://api.chess.com/pub/player/amirdalv13_chess/games/2026/09', 'https://api.chess.com/pub/player/amirdalv13_chess/games/2026/11'] }) }); });
  await p.route('https://api.chess.com/pub/player/amirdalv13_chess/games/20*/*', r => { seen.push({ url: r.request().url() }); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(/2026\/11$/.test(r.request().url()) ? ccMonth : { games: [] }) }); });

  async function pull() {
    await p.evaluate(() => window.__study.menu());
    const btn = p.locator('.mtdata .mtnew');
    await btn.waitFor({ timeout: 5000 });
    await btn.click();
    await p.waitForFunction(() => /in your twin\.$/.test(document.querySelector('.mtdata .mtst').textContent), null, { timeout: 15000 });
    return p.textContent('.mtdata .mtst');
  }

  const s1 = await pull(); console.log('pull 1:', s1);
  if (!/Lichess: 2 new · chess\.com: 1 new\. (\d+) in your twin\./.test(s1)) fail('pull 1 should add 2 + 1: ' + s1);
  if (+s1.match(/(\d+) in your twin/)[1] !== base.n + 3) fail('twin should grow by 3');
  const lq = new URL(seen.find(x => /lichess/.test(x.url)).url);
  console.log('lichess since', lq.searchParams.get('since'), 'accept', seen[0].accept);
  if (+lq.searchParams.get('since') !== sinceExpected) fail('first since should be newest game date minus 3 days');
  if (!/x-chess-pgn/.test(seen[0].accept)) fail('lichess request should ask for PGN');
  if (seen.some(x => /games\/2026\/09$/.test(x.url))) fail('chess.com months before the cursor should not be fetched');
  const ids = await p.evaluate(() => GAMES.filter(g => /^(LTstAAAA|feedface)/.test(g[0])).map(g => g[0]).sort());
  console.log('pulled ids', ids.join(' '));
  if (ids.join() !== 'LTstAAAA1,LTstAAAA2,feedface') fail('expected exactly the 3 synthetic new games');
  // pulled rows must use the built-in games' labels (termination, time control, opening form)
  const rows = await p.evaluate(() => {
    const builtin = GAMES.filter(g => !/^(LTstAAAA|feedface)/.test(g[0]));
    return { terms: [...new Set(builtin.map(g => g[4]))], tcs: [...new Set(builtin.map(g => g[5]))],
      got: GAMES.filter(g => /^(LTstAAAA|feedface)/.test(g[0])).map(g => ({ id: g[0], res: g[3], term: g[4], tc: g[5], op: g[6] })) };
  });
  console.log('labels', JSON.stringify(rows.got));
  for (const r of rows.got) {
    if (!rows.terms.includes(r.term)) fail(r.id + ' termination "' + r.term + '" not in ' + rows.terms.join('/'));
    if (!rows.tcs.includes(r.tc)) fail(r.id + ' time control "' + r.tc + '" not in ' + rows.tcs.join('/'));
    if (!r.op || /['\-:,]/.test(r.op) || r.op.length > 40) fail(r.id + ' opening not in built-in form: "' + r.op + '"');
  }
  const ff = rows.got.find(r => r.id === 'feedface');
  if (ff.op !== 'Queens Gambit Declined Normal Defense 3.' || ff.term !== 'resignation' || ff.tc !== '15+10' || ff.res !== 'W') fail('chess.com row fields: ' + JSON.stringify(ff));

  seen.length = 0;
  const s2 = await pull(); console.log('pull 2:', s2);
  if (!/Lichess: 0 new · chess\.com: 0 new/.test(s2)) fail('pull 2 should add nothing: ' + s2);
  const since2 = +new URL(seen.find(x => /lichess/.test(x.url)).url).searchParams.get('since');
  if (!(since2 > Date.UTC(2026, 10, 28, 9, 30))) fail('lichess cursor should move past the newest pulled game, got ' + since2);

  await p.reload(); await p.waitForTimeout(3000);
  const kept = await p.evaluate(() => GAMES.filter(g => /^(LTstAAAA|feedface)/.test(g[0])).length);
  console.log('after reload:', kept);
  if (kept !== 3) fail('pulled games should survive a reload');

  await p.unrouteAll({ behavior: 'ignoreErrors' });
  const s3 = await pull(); console.log('blocked:', s3);
  if (!/^Lichess can't be reached from this view · chess\.com can't be reached from this view\. Use Pull from coach instead\. \d+ in your twin\.$/.test(s3)) fail('blocked network should say so: ' + s3);

  await b.close();
  if (errs.length) fail('page error: ' + errs.join(' | '));
})();

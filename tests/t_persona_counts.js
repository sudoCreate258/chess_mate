// Coach persona counts are live (coach_v39 personaText): the prompt sent to claude.use("sample") states the number of
// stored games and the win/loss tally from GAMES (bundled rows plus twincoach-added), not a hard-coded 138 / 64 / 74.
// Adds games through window.__data.add (block70) and through a saved twincoach-added row, asks the coach, and reads
// the first user turn the stub sample() received. The block77 and block80 add-ons stay in the same prompt; block77's
// import_pgn reports the same counts. No network: claude.use is stubbed.
const { chromium } = require('./lib/pw');
const fail = m => { throw new Error('FAIL ' + m); };
const SANS = 'e4 e5 Nf3 Nc6 Bc4 Nf6';
const row = (id, res) => [id, '2026.11.30', 'W', res, 'resignation', '15+10', 'Italian Game', 1200, 1210, 0, 0, 0, SANS, 'tester'];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 412, height: 860 } });
  await p.addInitScript(seed => {
    localStorage.setItem('twincoach-added', JSON.stringify([seed]));
    window.__sent = [];
    window.claude = { use: async k => {
      if (k !== 'sample') return null;
      const s = async (turns, o) => { window.__sent.push(turns); window.__tools = o && o.tools; return { text: 'ok' }; };
      s.limits = async () => ({}); s.json = s; return s;
    } };
  }, row('tstored1', 'L'));
  await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(3000);

  const tally = () => p.evaluate(() => { let n = 0, w = 0, l = 0, d = 0; GAMES.forEach(g => { n++; if (g[3] === 'W') w++; else if (g[3] === 'D') d++; else l++; }); return { n, w, l, d }; });
  const ask = async q => {
    const k = await p.evaluate(() => window.__sent.length);
    await p.evaluate(q => { document.getElementById('q').value = q; document.getElementById('form').requestSubmit(); }, q);
    await p.waitForFunction(k => window.__sent.length > k, k, { timeout: 5000 }).catch(() => fail('sample() was not called'));
    return p.evaluate(() => { const t = window.__sent[window.__sent.length - 1]; return t[0].content; });
  };
  const check = (txt, c, when) => {
    const wl = `${c.w} wins and ${c.l} losses` + (c.d ? ` and ${c.d} draw${c.d === 1 ? '' : 's'}` : '');
    if (!txt.includes(`built from ${c.n} of his games`)) fail(`${when}: game count ${c.n} not in the prompt`);
    if (!txt.includes(`TWIN DATA (${c.n} stored games: ${wl}.`)) fail(`${when}: tally "${wl}" not in the prompt`);
    if (/\{\{(N|WL)\}\}/.test(txt)) fail(`${when}: unfilled placeholder`);
    if (txt.includes('64 wins and 74 losses')) fail(`${when}: old hard-coded tally still present`);
    for (const k of ['SELF-IMAGE vs DATA:', 'BOARD:', 'META CONVERSATION', 'VERIFIED WEAK SPOTS']) if (!txt.includes(k)) fail(`${when}: section ${k} missing`);
  };

  const c0 = await tally();
  if (!(await p.evaluate(() => GAMES.some(g => g[0] === 'tstored1')))) fail('the saved twincoach-added row is not in GAMES');
  const t0 = await ask('How am I doing?'); check(t0, c0, 'at load');
  if (JSON.stringify(await p.evaluate(() => window.__persona.counts())) !== JSON.stringify(c0)) fail('window.__persona.counts differs from GAMES');

  // two wins and a draw through window.__data.add: the next prompt has the new count and tally
  const n = await p.evaluate(rows => window.__data.add(rows), [row('tadd1', 'W'), row('tadd2', 'W'), row('tadd3', 'D')]);
  if (n !== 3) fail('__data.add added ' + n);
  const c1 = await tally();
  if (c1.n !== c0.n + 3 || c1.w !== c0.w + 2 || c1.l !== c0.l || c1.d !== c0.d + 1) fail(`tally ${JSON.stringify(c1)} vs ${JSON.stringify(c0)}`);
  const t1 = await ask('And now?'); check(t1, c1, 'after add');

  // block77 import_pgn (from the tools handed to sample()) reports the same counts
  const imp = await p.evaluate(() => { const t = window.__tools.find(x => x.name === 'import_pgn'); return t.execute({ pgn: '[White "amirdalv13"]\n[Black "x"]\n[Result "0-1"]\n[Date "2026.11.29"]\n\n1. f3 e5 2. g4 Qh4# 0-1' }); });
  const c2 = await tally();
  if (imp.newlyAdded !== 1 || imp.totalGames !== c2.n || imp.wins !== c2.w || imp.losses !== c2.l || imp.draws !== c2.d) fail('import_pgn counts ' + JSON.stringify(imp) + ' vs ' + JSON.stringify(c2));
  const t2 = await ask('One more?'); check(t2, c2, 'after import_pgn');

  console.log(`load ${c0.n} (${c0.w}W ${c0.l}L ${c0.d}D) -> add ${c1.n} (${c1.w}W ${c1.l}L ${c1.d}D) -> import_pgn ${c2.n} (${c2.w}W ${c2.l}L ${c2.d}D); prompt matches each time`);
  await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

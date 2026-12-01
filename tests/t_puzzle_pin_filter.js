// Study menu > "Puzzles: by theme" (block86): Pins and Removes the defender filter puzzles by the existing tags
// ("Pin", "Capturing the defender", named by packToPuzzles from Lichess "pin" / "capturingDefender").
// The built-in puzzles already carry these tags. Without a pack: counts N, enabled. With a saved pack
// (twincoach-pack) adding two pins, one capturing-the-defender and a fork: counts N+2 and N+1. A tap closes Study,
// opens Play > Puzzles with filter m:<tag>, and every puzzle served (several, via Next) carries that tag.
// Text in the section is at least 12px.
const { chromium } = require('./lib/pw');
const fail = m => { throw new Error('FAIL ' + m); };
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PACK = [
  { id: 'tpin1', fen: START, sanMoves: ['e4'], themes: 'pin middlegame', rating: 1000 },
  { id: 'tpin2', fen: START, sanMoves: ['d4'], themes: ['pin', 'short'], rating: 1010 },
  { id: 'tdef1', fen: START, sanMoves: ['Nf3'], themes: 'capturingDefender', rating: 1020 },
  { id: 'tfork', fen: START, sanMoves: ['c4'], themes: 'fork', rating: 1030 },
];

(async () => {
  const b = await chromium.launch();
  const page = async pack => {
    const p = await b.newPage({ viewport: { width: 412, height: 860 } });
    await p.addInitScript(pk => { window.claude = { use: async () => null }; if (pk) localStorage.setItem('twincoach-pack', JSON.stringify(pk)); }, pack);
    await p.goto('file://' + process.cwd() + '/coach_t.html'); await p.waitForTimeout(3500);
    return p;
  };
  const openStudy = async p => {
    await p.evaluate(() => window.__study.menu());
    await p.waitForSelector('.mtx2 .mtpz', { timeout: 3000 }).catch(() => fail('Study menu has no Puzzles section'));
    return p.evaluate(() => { const s = document.querySelector('.mtx2 .mtpz');
      const small = [...s.querySelectorAll('*')].filter(e => e.getBoundingClientRect().height && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.tagName + ' ' + getComputedStyle(e).fontSize);
      return { btns: [...s.querySelectorAll('button')].map(x => ({ t: x.textContent, tag: x.dataset.tag, dis: x.disabled })), note: (s.querySelector('small') || {}).textContent || '', small }; });
  };
  // filter null: the dropdown is detached once Study opens from Puzzles (pre-existing on main); P.filter still applies
  const current = p => p.evaluate(() => { const g = JSON.parse(localStorage.getItem('twincoach-pzlog') || '[]')[0];
    return { tags: g && g.p.tags, id: g && g.p.id, filter: (document.getElementById('pzFilter') || {}).value || null, puz: document.getElementById('scPuz').getAttribute('aria-selected'), study: !!(window.__study.state() && window.__study.state().live) }; });

  const label = { 'Pin': 'Pins', 'Capturing the defender': 'Removes the defender' };
  const counts = s => Object.fromEntries(s.btns.map(x => [x.tag, +(x.t.match(/\((\d+)\)$/) || [0, -1])[1]]));

  // without a pack: the built-in puzzles
  const q = await page(null);
  let s = await openStudy(q); const base = counts(s);
  console.log('no pack:', s.btns.map(x => x.t + (x.dis ? ' (off)' : '')).join(', '));
  if (s.btns.length !== 2) fail('want 2 buttons, got ' + s.btns.length);
  for (const x of s.btns) { if (x.t !== `${label[x.tag]} (${base[x.tag]})`) fail('label ' + x.t); if (x.dis !== (base[x.tag] === 0)) fail(`${x.tag}: disabled ${x.dis} with ${base[x.tag]}`); }
  if (s.small.length) fail('text under 12px: ' + s.small.join(', '));
  await q.close();

  // with a pack
  const p = await page(PACK);
  s = await openStudy(p); const got = counts(s);
  console.log('with pack:', s.btns.map(x => x.t + (x.dis ? ' (off)' : '')).join(', '));
  if (got['Pin'] !== base['Pin'] + 2 || got['Capturing the defender'] !== base['Capturing the defender'] + 1) fail(`pack counts ${JSON.stringify(got)} vs base ${JSON.stringify(base)}`);
  if (s.small.length) fail('text under 12px: ' + s.small.join(', '));
  for (const tag of ['Pin', 'Capturing the defender']) {
    if (!(await p.evaluate(() => window.__study.state() && window.__study.state().live))) await openStudy(p);
    await p.locator(`.mtx2 .mtpz button[data-tag="${tag}"]`).click(); await p.waitForTimeout(800);
    const seen = new Set();
    for (let i = 0; i < 4; i++) { // walk a few puzzles: each one must carry the tag
      const c = await current(p);
      if (c.study) fail(`${tag}: Study still open`);
      if (c.puz !== 'true') fail(`${tag}: Puzzles screen not shown`);
      if (c.filter !== null && c.filter !== 'm:' + tag) fail(`${tag}: filter is ${c.filter}`);
      if (!c.tags || !c.tags.includes(tag)) fail(`${tag}: served puzzle ${c.id} has tags ${c.tags}`);
      seen.add(c.id);
      await p.locator('button:visible', { hasText: /^Next puzzle$/ }).first().click(); await p.waitForTimeout(500);
    }
    console.log(`${tag}: served ${[...seen].join(', ')}, all tagged, filter m:${tag}`);
  }
  await p.close();
  await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

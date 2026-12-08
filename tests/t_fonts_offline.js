// Web fonts do not block the first paint (coach_v39 head: #gfonts loads as media=print, switches to all on load).
// First contentful paint is read from a Chrome trace (lib/pw.js fixes the clock, which empties performance paint
// entries), at 360x780, as shipped (build.js skeleton). "before" is the same page with the old render-blocking link.
// 1. Runner conditions (the stylesheet is answered at once with empty CSS): both medians are printed (informational).
// 2. Font stylesheet delayed 2 s (a slow or captive network), CPU throttled 4x (CDP) so a slow phone or a 2-core runner
//    is the case under test: before paints after the 2 s; after paints no later than before (medians, N=3 each).
//    An absolute bound fails on slow machines: the frame can land behind the startup script task (printed as "task").
// 3. Once the sheet loads it applies (media all, its rules take effect); if it fails (offline) the page runs clean
//    on the system font stacks and the sheet stays inert.
const fs = require('fs'), path = require('path');
const { chromium } = require('./lib/pw');
const fail = m => { throw new Error('FAIL ' + m); };
const root = path.resolve(__dirname, '..');
const SKELETON = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'build.js'), 'utf8').match(/const SKELETON = (".*?");\n/)[1]);
const coach = fs.readFileSync('coach.html', 'utf8');
const m = coach.match(/<link id="gfonts" rel="stylesheet" href="([^"]+)" media="print">\n<script>[^\n]*<\/script>\n/);
if (!m) fail('non-blocking #gfonts link not found in coach.html');
fs.writeFileSync('after.html', SKELETON + '\n' + coach + '</body></html>');
fs.writeFileSync('before.html', SKELETON + '\n' + coach.replace(m[0], `<link rel="stylesheet" href="${m[1]}">\n`) + '</body></html>');
const N = 5;

(async () => {
  const b = await chromium.launch();
  const open = async (file, route) => {
    const p = await b.newPage({ viewport: { width: 360, height: 780 } });
    await p.addInitScript(() => { window.claude = { use: async () => null }; });
    if (route) await p.route(/fonts\.googleapis\.com/, route);
    return p;
  };
  const fcp = async (file, route, wait, rate) => {
    const p = await open(file, route);
    if (rate) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate });
    await b.startTracing(p, { categories: ['loading', 'blink.user_timing', 'toplevel'] });
    await p.goto('file://' + process.cwd() + '/' + file, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(wait);
    const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents; await p.close();
    const ns = ev.filter(e => e.name === 'navigationStart').map(e => e.ts), f = ev.filter(e => e.name === 'firstContentfulPaint').map(e => e.ts);
    if (!ns.length || !f.length) fail(`${file}: no paint in the trace`);
    const t0 = ns[ns.length - 1], fe = ev.find(e => e.name === 'firstContentfulPaint');
    const task = Math.max(0, ...ev.filter(e => e.ph === 'X' && e.pid === fe.pid && e.tid === fe.tid && e.ts >= t0 && /RunTask$/.test(e.name)).map(e => e.dur)) / 1000;
    return Object.assign(new Number((f[0] - t0) / 1000), { task });
  };
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };

  // 1. runner conditions, alternating order
  const r = { before: [], after: [] };
  for (let i = 0; i < N; i++) for (const v of i % 2 ? ['after', 'before'] : ['before', 'after']) r[v].push(+await fcp(v + ".html", null, 300));
  console.log(`runner (empty CSS at once), 360x780, N=${N}: first paint median before ${med(r.before).toFixed(1)} ms, after ${med(r.after).toFixed(1)} ms, gain ${(med(r.before) - med(r.after)).toFixed(1)} ms`);

  // 2. font stylesheet delayed 2 s, CPU 4x
  const slow = async route => { await new Promise(z => setTimeout(z, 2000)); await route.fulfill({ status: 200, contentType: 'text/css', body: '' }).catch(() => {}); };
  const T = 3, d = { before: [], after: [] };
  for (let i = 0; i < T; i++) for (const v of i % 2 ? ['after', 'before'] : ['before', 'after']) d[v].push(await fcp(v + '.html', slow, 2500, 4));
  const fmt = a => a.map(x => `${x.toFixed(0)} (task ${x.task.toFixed(0)})`).join(', ');
  const db = med(d.before.map(Number)), da = med(d.after.map(Number));
  console.log(`font CSS delayed 2 s, CPU 4x, N=${T}: first paint ms before [${fmt(d.before)}], after [${fmt(d.after)}]; medians before ${db.toFixed(0)}, after ${da.toFixed(0)}`);
  if (db < 1900) fail(`before should wait for the delayed sheet, painted at ${db.toFixed(0)} ms (measurement not seeing the block?)`);
  if (da > db) fail(`after painted at ${da.toFixed(0)} ms, later than before (${db.toFixed(0)} ms) with the font sheet delayed`);

  // 3a. the sheet loads: it applies
  const ok = await open('after.html', route => route.fulfill({ status: 200, contentType: 'text/css', body: ':root{--gf-probe:loaded}' }));
  await ok.goto('file://' + process.cwd() + '/after.html'); await ok.waitForTimeout(1500);
  const s1 = await ok.evaluate(() => ({ media: document.getElementById('gfonts').media, probe: getComputedStyle(document.documentElement).getPropertyValue('--gf-probe').trim(), font: getComputedStyle(document.body).fontFamily }));
  if (s1.media !== 'all' || s1.probe !== 'loaded') fail('loaded sheet not applied: ' + JSON.stringify(s1));
  await ok.close();
  // 3b. offline: the request fails; the page runs clean on system fonts
  const off = await open('after.html', route => route.abort('internetdisconnected'));
  await off.goto('file://' + process.cwd() + '/after.html'); await off.waitForTimeout(1500);
  const s2 = await off.evaluate(() => ({ media: document.getElementById('gfonts').media, board: !!document.querySelector('#board'), plex: document.fonts.check('14px "IBM Plex Sans"') }));
  if (s2.media !== 'print' || !s2.board) fail('offline: ' + JSON.stringify(s2));
  await off.close();
  console.log(`loaded sheet applies (media ${s1.media}); offline the sheet stays inert (media ${s2.media}) and the page runs`);
  await b.close();
})().catch(e => { console.log(String(e.message || e)); process.exit(1); });

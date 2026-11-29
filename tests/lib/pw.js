// Playwright resolved through node_modules. Wraps chromium.launch so every page:
// - reports uncaught page errors on stderr as "PAGEERROR: ..." (run.js fails a test on them);
// - never touches the network (see blockNetwork);
// - gets Math.random seeded (mulberry32) and Date fixed at FIXED_TIME via clock.setFixedTime, so drills,
//   weekday pools and picks are the same on every run. Timers keep running (no clock.install).
const pw = require('playwright');

const SEED = 0x2b2b2b2b;
// Default: Saturday 2026-01-17 12:00 local (not in the HOL table). A test can override it by setting
// process.env.TEST_DATE before requiring this file, e.g. '2026-01-14T12:00:00' (no Z = local time).
const FIXED_TIME = process.env.TEST_DATE ? new Date(process.env.TEST_DATE) : new Date(2026, 0, 17, 12, 0, 0);
if (isNaN(FIXED_TIME)) throw new Error('bad TEST_DATE: ' + process.env.TEST_DATE);

function seedRandom(seed) {
  let a = seed >>> 0;
  Math.random = function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// No network: file:, data:, blob: and about: load normally (they are not routed); every http(s)
// request is answered locally. Stylesheets get an empty text/css body, the rest is aborted.
// Each one is logged as "BLOCKED: <url>"; run.js counts them per test.
async function blockNetwork(route) {
  const req = route.request();
  process.stderr.write('BLOCKED: ' + req.url() + '\n');
  if (req.resourceType() === 'stylesheet') await route.fulfill({ status: 200, contentType: 'text/css', body: '' });
  else await route.abort('blockedbyclient');
}

async function prepare(target) { // target: BrowserContext (page.context() shares clock, init scripts and routes)
  await target.route(/^https?:/i, blockNetwork);
  await target.addInitScript(seedRandom, SEED);
  await target.clock.setFixedTime(FIXED_TIME);
}

const hook = p => p.on('pageerror', e => process.stderr.write('PAGEERROR: ' + e.message + '\n'));

const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async (opts = {}) => {
  const { executablePath, ...rest } = opts;
  const b = await launch(rest);
  const newPage = b.newPage.bind(b);
  b.newPage = async (...a) => { const p = await newPage(...a); hook(p); await prepare(p.context()); return p; };
  const newContext = b.newContext.bind(b);
  b.newContext = async (...a) => { const c = await newContext(...a); c.on('page', hook); await prepare(c); return c; };
  return b;
};
module.exports = pw;

// Playwright resolved through node_modules. Wraps chromium.launch so every page:
// - reports uncaught page errors on stderr as "PAGEERROR: ..." (run.js fails a test on them);
// - gets Math.random seeded (mulberry32) and Date fixed via clock.setFixedTime, so drills,
//   weekday pools and picks are the same on every run. Timers keep running (no clock.install).
const pw = require('playwright');

const SEED = 0x2b2b2b2b;
const FIXED_TIME = new Date(2026, 0, 14, 12, 0, 0); // Wednesday, local noon, not in the HOL table

function seedRandom(seed) {
  let a = seed >>> 0;
  Math.random = function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function prepare(target) { // target: BrowserContext (page.context() shares clock and init scripts)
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

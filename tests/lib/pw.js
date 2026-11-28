// Playwright resolved through node_modules. Wraps chromium.launch so every page
// reports uncaught page errors on stderr as "PAGEERROR: ..."; run.js fails a test on them.
const pw = require('playwright');
const launch = pw.chromium.launch.bind(pw.chromium);
const hook = p => p.on('pageerror', e => process.stderr.write('PAGEERROR: ' + e.message + '\n'));
pw.chromium.launch = async (opts = {}) => {
  const { executablePath, ...rest } = opts;
  const b = await launch(rest);
  const newPage = b.newPage.bind(b);
  b.newPage = async (...a) => { const p = await newPage(...a); hook(p); return p; };
  const newContext = b.newContext.bind(b);
  b.newContext = async (...a) => { const c = await newContext(...a); c.on('page', hook); return c; };
  return b;
};
module.exports = pw;

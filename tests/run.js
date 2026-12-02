#!/usr/bin/env node
// npm test: runs every top-level tests/t*.js (not tests/stale/ or tests/helpers/) in its own temp dir (screenshots and generated
// files land there, never in src/). Pages: coach.html = src/coach.html as built,
// coach_t.html = the test copy (doctype + charset prepended).
// PASS = exit 0, no timeout, no uncaught page error, no "FAIL" in output. "blocked N" = http(s)
// requests tests/lib/pw.js answered locally (informational, never fails a test).
// Usage: npm test [-- t80 t81]   env: TEST_TIMEOUT ms (default 60000; per-test overrides in TIMEOUTS), JOBS parallel tests (default min(4, CPUs)), KEEP=1 keeps the temp dir (failing tests' folders are always kept).
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');

const root = path.resolve(__dirname, '..');
const page = path.join(root, 'src', 'coach.html');
if (!fs.existsSync(page)) { console.error('missing src/coach.html: run cd src && python3 assemble_v50.py'); process.exit(2); }
const html = fs.readFileSync(page, 'utf8');
const timeout = +process.env.TEST_TIMEOUT || 60000;
// Per-test runner timeouts (ms) for tests that are slow by design; everything else uses `timeout`.
const TIMEOUTS = { 't61.js': 120000, 't_phone_focus.js': 120000, 't_fonts_offline.js': 120000 };

const want = process.argv.slice(2).map(a => a.replace(/\.js$/, ''));
const key = f => { const m = f.match(/^t(\d+)\.js$/); return m ? [0, +m[1], f] : [1, 0, f]; };
const files = fs.readdirSync(__dirname)
  .filter(f => /^t.*\.js$/.test(f) && (!want.length || want.includes(f.slice(0, -3))))
  .sort((a, b) => { const x = key(a), y = key(b); return x[0] - y[0] || x[1] - y[1] || (x[2] < y[2] ? -1 : 1); });

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'chess_mate-tests-'));

function run(file) {
  const dir = path.join(tmp, file.slice(0, -3));
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'coach.html'), html);
  fs.writeFileSync(path.join(dir, 'coach_t.html'), '<!doctype html><meta charset="utf-8">' + html);
  return new Promise(resolve => {
    const t0 = Date.now();
    const ch = spawn(process.execPath, [path.join(__dirname, file)], { cwd: dir });
    let out = '', err = '', timedOut = false;
    ch.stdout.on('data', d => out += d);
    ch.stderr.on('data', d => err += d);
    const timer = setTimeout(() => { timedOut = true; ch.kill('SIGKILL'); }, TIMEOUTS[file] || timeout);
    ch.on('close', code => {
      clearTimeout(timer);
      fs.writeFileSync(path.join(dir, 'output.txt'), out + (err ? '\n--- stderr\n' + err : ''));
      const blocked = (err.match(/^BLOCKED: /gm) || []).length; // network requests pw.js answered locally; informational
      err = err.split('\n').filter(l => !/^BLOCKED: /.test(l)).join('\n');
      const why = timedOut ? 'timeout' :
        code !== 0 ? 'exit ' + code + ': ' + (err.trim().split('\n').find(l => /Error|error/.test(l)) || err.trim().split('\n').pop() || '') :
        /PAGEERROR: /.test(err) ? 'page error: ' + err.match(/PAGEERROR: (.*)/)[1] :
        /\bFAIL\b/.test(out) ? 'FAIL in output: ' + out.split('\n').find(l => /\bFAIL\b/.test(l)) : '';
      resolve({ file, ok: !why, why: why.slice(0, 160), ms: Date.now() - t0, blocked });
    });
  });
}

(async () => {
  const jobs = +process.env.JOBS || +process.env.TEST_JOBS || Math.max(1, Math.min(4, os.cpus().length));
  const results = new Array(files.length); let next = 0;
  await Promise.all(Array.from({ length: jobs }, async () => {
    while (next < files.length) { const i = next++; results[i] = await run(files[i]); }
  }));
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.file.padEnd(16)} ${(r.ms / 1000).toFixed(1).padStart(5)}s  blocked ${String(r.blocked).padStart(2)}${r.ok ? '' : '  ' + r.why}`);
  const pass = results.filter(r => r.ok).length, blocked = results.reduce((s, r) => s + r.blocked, 0);
  console.log(`\n${pass} passed, ${results.length - pass} failed, ${results.length} total, ${blocked} network requests blocked`);
  // a failing test's folder (output.txt, screenshots) is always kept; KEEP=1 keeps the passing ones too
  const failed = results.filter(r => !r.ok);
  for (const r of failed) console.log('kept failing output: ' + path.join(tmp, r.file.slice(0, -3)));
  if (process.env.KEEP) console.log('outputs kept in ' + tmp);
  else {
    for (const r of results) if (r.ok) fs.rmSync(path.join(tmp, r.file.slice(0, -3)), { recursive: true, force: true });
    if (!failed.length) fs.rmSync(tmp, { recursive: true, force: true });
    console.log(failed.length ? 'passing outputs deleted (KEEP=1 to keep)' : 'outputs in ' + tmp + ' (deleted; KEEP=1 to keep)');
  }
  process.exit(pass === results.length ? 0 : 1);
})();

// dist/index.html must be exactly what `npm run build` produces from the committed src/.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const out = path.join(process.cwd(), 'fresh');
execFileSync(process.execPath, [path.join(root, 'scripts', 'build.js'), '--out', out], { stdio: 'inherit' });
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
let bad = 0;
for (const f of ['src/coach.html', 'dist/index.html']) {
  const committed = fs.readFileSync(path.join(root, f)), fresh = fs.readFileSync(path.join(out, f));
  const same = committed.equals(fresh);
  console.log(`${same ? 'ok  ' : 'FAIL'} ${f}  committed ${sha(committed).slice(0, 12)}  fresh ${sha(fresh).slice(0, 12)}`);
  if (!same) bad++;
}
if (bad) { console.error('FAIL rebuild differs: run npm run build and commit src/coach.html and dist/index.html'); process.exit(1); }

#!/usr/bin/env node
// npm run build: src/ -> src/coach.html (assemble_v50.py) -> dist/index.html.
// dist/index.html = SKELETON + "\n" + src/coach.html + "</body></html>" (byte-exact; see CLAUDE.md).
// node scripts/build.js --out DIR   builds a copy of src/ into DIR/src and DIR/dist without touching the repo.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');

const SKELETON = "<!doctype html><html><head><meta charset=utf8><meta name=viewport content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>";

const root = path.resolve(__dirname, '..');
const i = process.argv.indexOf('--out');
const out = i > -1 ? path.resolve(process.argv[i + 1]) : root;
const src = path.join(out, 'src'), dist = path.join(out, 'dist');

if (out !== root) {
  fs.mkdirSync(src, { recursive: true });
  for (const f of fs.readdirSync(path.join(root, 'src'))) {
    const p = path.join(root, 'src', f);
    if (fs.statSync(p).isFile()) fs.copyFileSync(p, path.join(src, f));
  }
}
execFileSync('python3', ['assemble_v50.py'], { cwd: src, stdio: ['ignore', 'ignore', 'inherit'] });
fs.mkdirSync(dist, { recursive: true });
const coach = fs.readFileSync(path.join(src, 'coach.html'));
fs.writeFileSync(path.join(dist, 'index.html'), Buffer.concat([Buffer.from(SKELETON + '\n'), coach, Buffer.from('</body></html>')]));
console.log('built', path.relative(process.cwd(), path.join(src, 'coach.html')) || 'src/coach.html', '+', path.relative(process.cwd(), path.join(dist, 'index.html')));

# Twin Coach (chess_mate)
Single-file HTML app for Mike's chess training (Soviet-school method, cognitive-load gauge). Published as a claude.ai artifact; it uses window.claude (sample, db), so it cannot run as a plain static site.

## Rules
- Not affiliated with Chess.com or Lichess. Use only documented public APIs; no scraping, no undocumented endpoints.
- Source of truth is this repo. Edit src/, never dist/index.html by hand.
- One writer at a time. Small commits, one concern each. Features over glitch-fixing.
- Long-term plan: modular provider registry (Lichess amirdalv13, chess.com amirdalv13_chess, PGN libraries).
- Mike builds from a phone: test at 412x860.
- Be compressed and analytical; push back when he is wrong.
- Always read the artifact first, then republish to the same artifact (cbd3a491-5d52-428a-8b77-2ed29bb53c26). Never create a new one; it holds the user's database. Keep its existing capabilities.

## Build (verified: reproduces dist byte-for-byte from a clean checkout)
    cd src && python3 assemble_v50.py      # writes src/coach.html
    dist/index.html = skeleton + "\n" + src/coach.html + </body></html>
(the newline goes right after <body>; without it the output differs at byte 531)
Skeleton: <!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>
Publishing to the artifact (slug cbd3a491-5d52-428a-8b77-2ed29bb53c26) happens from a claude.ai session, not from here, unless this CLI has the artifact tool.

## Tests
`npm i` then `npm test` (or `npm test -- t80 t81`). tests/run.js runs each tests/t*.js in its own OS temp dir holding coach.html (src/coach.html as built) and coach_t.html (doctype + charset prepended), so screenshots and generated files (t80's brief.txt) never touch the repo; KEEP=1 keeps the dir. PASS = exit 0, no timeout, no uncaught page error, no FAIL in output. Most tests have no assertions, so PASS means "runs clean", not "behaviour verified". Stub: window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}.
Tests require ./lib/pw (Playwright from node_modules, logs page errors). tests/helpers/ = old ad-hoc Playwright scripts (not in npm test; many load a missing test_page.html); tests/fixtures/ = their data. None of the helpers is used by any test. tests/stale/ = t67 t68 t75 t78 t86 t128 t129 t130 t132, excluded from npm test; they time out or look for page elements that no longer exist. Fix or delete; run one with `node tests/stale/t67.js` from a dir holding coach_t.html.

## Architecture
- src/ = ~80 block*.js (IIFEs appended before the final `})();` of the main IIFE) + css*.css chain, joined by assemble_v50.py. Latest: block82.js, css39.css (v108).
- Blocks share scope and wrap earlier functions: `var _x = fn; fn = function(){...; return _x.apply(this, arguments)}`.
- html.nopanel hides the ppanel; Train content is harvested into Coach-tab cards by block58.
- Planned: consolidate blocks into modules now that source is in git.
- src/ holds build inputs (what assemble_v50.py reads) plus engine sources the tests load (mini_chess.js, search.js) and the Python game checker; tests live in tests/. Pruned in #1; pre-prune tag has the older experiments. Personal/scouting data (scoutdocs/, amirdalv13_twin.json, games CSV) was purged from all history; keep such data in data/private/ (gitignored).

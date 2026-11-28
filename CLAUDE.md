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
Playwright, headless Chromium, `npm i playwright`. Stub: window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}. Test files are src/t*.js (some hardcode /opt/node22 paths; fix on first run). Test copy: prepend `<!doctype html><meta charset="utf-8">` to src/coach.html.
Tests have side effects: t80.js rewrites src/brief.txt and many tests write PNG screenshots into the cwd. Run them from a temp copy of src/ (or move the outputs to a temp dir and `git checkout src/brief.txt`) so they never get committed.

## Architecture
- src/ = ~80 block*.js (IIFEs appended before the final `})();` of the main IIFE) + css*.css chain, joined by assemble_v50.py. Latest: block82.js, css39.css (v108).
- Blocks share scope and wrap earlier functions: `var _x = fn; fn = function(){...; return _x.apply(this, arguments)}`.
- html.nopanel hides the ppanel; Train content is harvested into Coach-tab cards by block58.
- Planned: consolidate blocks into modules now that source is in git.
- src/ holds build inputs (what assemble_v50.py reads), the t*.js tests, Playwright helpers and fixtures, plus 60 legacy ui_v*.js screenshot scripts that nothing references (several load test_page.html or missing files). Pruned in #1; pre-prune tag has the older experiments. Personal/scouting data (scoutdocs/, amirdalv13_twin.json, games CSV) was purged from all history; keep such data in data/private/ (gitignored).

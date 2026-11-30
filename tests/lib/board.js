// boardStill(page): resolves once #board's top has stayed the same for `still` ms (default 300).
// Use it before tapping squares right after opening a drill: page timers (the banner at load + 3.5 s, docking)
// can move the board, and a tap computed from the old position lands on the wrong square.
// Fails (rejects) after `timeout` ms (default 10 s) if the board never settles.
async function boardStill(page, { still = 300, timeout = 10000 } = {}) {
  await page.waitForFunction(ms => {
    const e = document.getElementById('board'); if (!e) return false;
    const t = Math.round(e.getBoundingClientRect().top * 10) / 10, now = performance.now(), s = window.__boardStill;
    if (!s || s.t !== t) { window.__boardStill = { t, since: now }; return false; }
    return now - s.since >= ms;
  }, still, { timeout, polling: 20 });
}
module.exports = { boardStill };

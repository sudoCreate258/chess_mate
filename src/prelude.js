/* ---- periodized cycle (global so the goal and nudge code can read it at load) ---- */
window.__cyc = (function(){
  var KEY = "twincoach-cycle", BASE = [3, 4, 5, 6, 8, 2], BIAS = [0, .03, .06, .1, .18, -.2], DAYF = [0, 1, 1, 2, 1, 1, 1];
  var NAMES = ["Accumulate 1 (MEV: start low)", "Accumulate 2", "Accumulate 3", "Accumulate 4 (near MRV)", "Overreach (destroy)", "Deload (rebuild)"];
  var SHORT = ["Accumulate", "Accumulate", "Accumulate", "Accumulate", "Overreach", "Deload"], MODE = ["coach", "coach", "coach", "coach", "shadow", "twin"];
  function mid(d){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
  function load(){ var c = null; try { c = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} if (!c || c.w == null) c = {w:0, wStart:mid(new Date()), cycles:0, auto:true, note:""}; return c; }
  function save(c){ try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function advance(c){ var DAY = 864e5, now = mid(new Date()), moved = false; while (now - c.wStart >= 7 * DAY) { c.wStart += 7 * DAY; c.w++; moved = true; if (c.w > 5) { c.w = 0; c.cycles++; } } if (moved) { c.note = ""; save(c); } return c; }
  var C = advance(load());
  function scale(){ return 1 + .12 * C.cycles; }     // each completed cycle raises the base: return stronger
  return {
    cur: function(){ return C; }, save: function(){ save(C); },
    info: function(){ var d = Math.max(0, 7 - Math.floor((mid(new Date()) - C.wStart) / 864e5)); return {w:C.w, name:NAMES[C.w], short:SHORT[C.w], mode:MODE[C.w], daysLeft:d, cycles:C.cycles, base:Math.round(BASE[C.w] * scale()), auto:C.auto}; },
    daily: function(){ return Math.round(BASE[C.w] * scale()) * DAYF[new Date().getDay()]; },
    bias: function(){ return BIAS[C.w] + Math.min(.09, .03 * C.cycles); },
    weeks: function(){ return BASE.map(function(b, i){ return {n:Math.round(b * scale()), name:SHORT[i], now:i === C.w}; }); },
    deloadNow: function(why){ C.w = 5; C.wStart = mid(new Date()); C.note = why || ""; save(C); },
    restart: function(){ C.w = 0; C.wStart = mid(new Date()); C.note = ""; save(C); }
  };
})();

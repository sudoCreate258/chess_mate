  // ================= v18: avatar, weather effects, rewards, schools, coach tiers, drills on the main board =================
  var $id = function(i){ return document.getElementById(i); };
  function ce(tag, cls, txt){ var x = document.createElement(tag); if (cls) x.className = cls; if (txt !== undefined) x.textContent = txt; return x; }
  // ---- Avatar "Pip"
  var AV_SVG = '<svg class="av2" id="av" viewBox="0 0 200 220" data-mode="coach" data-state="idle" data-mood="neutral" data-tier="1" role="img" aria-label="Pip, your chess coach">' +
    '<defs><radialGradient id="pipG" cx="38%" cy="28%"><stop offset="0" stop-color="#fdfcee"/><stop offset="1" stop-color="#e2e0b8"/></radialGradient></defs>' +
    '<ellipse cx="100" cy="208" rx="64" ry="9" fill="#769656" opacity=".3"/>' +
    '<g class="body"><path d="M50 204 Q56 156 100 152 Q144 156 150 204 Z" fill="#769656" stroke="#4d6a35" stroke-width="3"/>' +
    '<rect x="60" y="140" width="80" height="16" rx="8" fill="#eeeed2" stroke="#4d6a35" stroke-width="3"/>' +
    '<circle class="head" cx="100" cy="86" r="58" fill="url(#pipG)" stroke="#4d6a35" stroke-width="3.5"/>' +
    '<path d="M100 28 q-8 -16 4 -22 q-2 12 8 16" fill="#769656" stroke="#4d6a35" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<g class="mx m-cold"><path d="M52 52 Q100 14 148 52 Q132 40 120 50 Q108 36 96 50 Q84 38 72 50 Q62 42 52 52Z" fill="#fff" stroke="#9db8c9" stroke-width="2"/><path d="M70 52v12M100 50v16M130 52v10" stroke="#bfe0f2" stroke-width="4" stroke-linecap="round"/></g>' +
    '<g class="mx m-hot"><path d="M100 20 q-18 22 -2 36 q-2 -12 10 -14 q-6 16 8 20 q14 -14 -2 -34 q-2 8 -8 8 q2 -8 -6 -16z" fill="#f08a24" stroke="#c0481a" stroke-width="2"/></g>' +
    '<g class="eyes"><circle cx="74" cy="86" r="14" fill="#fff" stroke="#4d6a35" stroke-width="2.5"/><circle cx="126" cy="86" r="14" fill="#fff" stroke="#4d6a35" stroke-width="2.5"/>' +
    '<circle class="pupil" cx="77" cy="88" r="6.5" fill="#24331a"/><circle class="pupil" cx="123" cy="88" r="6.5" fill="#24331a"/><circle cx="79" cy="85" r="2" fill="#fff"/><circle cx="125" cy="85" r="2" fill="#fff"/>' +
    '<rect class="lid" x="58" y="70" width="32" height="32" rx="16" fill="#eeeed2"/><rect class="lid" x="110" y="70" width="32" height="32" rx="16" fill="#eeeed2"/></g>' +
    '<g class="brows" stroke="#4d6a35" stroke-width="4" stroke-linecap="round" fill="none"><path class="brow bn" d="M62 66 Q74 60 86 66"/><path class="brow bn" d="M114 66 Q126 60 138 66"/><path class="brow bt" d="M62 70 L86 62"/><path class="brow bt" d="M138 70 L114 62"/></g>' +
    '<circle class="cheek" cx="58" cy="108" r="8" fill="#e9a58a" opacity=".55"/><circle class="cheek" cx="142" cy="108" r="8" fill="#e9a58a" opacity=".55"/>' +
    '<g class="mouths" fill="none" stroke="#4d6a35" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path class="mx m-neutral" d="M82 118 Q100 128 118 118"/><path class="mx m-think" d="M88 122 L114 117"/>' +
    '<path class="mx m-happy" d="M76 112 Q100 146 124 112 Z" fill="#3b2a1a"/><path class="mx m-cold" d="M80 122 q5 -7 10 0 t10 0 t10 0 t10 0"/>' +
    '<ellipse class="mx m-hot" cx="100" cy="122" rx="12" ry="9" fill="#3b2a1a"/><ellipse class="mx m-wow" cx="100" cy="124" rx="8" ry="11" fill="#3b2a1a"/></g>' +
    '<g class="mx m-hot"><path d="M152 70 q6 10 0 16 q-6 -6 0 -16z" fill="#8fc4e8" stroke="#4d8db5" stroke-width="1.5"/><path d="M44 96 q6 10 0 16 q-6 -6 0 -16z" fill="#8fc4e8" stroke="#4d8db5" stroke-width="1.5"/></g>' +
    '<g class="mx m-happy" fill="#e8b92c"><path d="M156 52 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path d="M42 58 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/></g>' +
    '<g class="mx m-think" fill="#5d7f3a" font-family="Georgia,serif" font-weight="700"><text x="146" y="48" font-size="30">?</text></g>' +
    '<g class="acc a2"><path d="M100 150 l-18 -9 v18z M100 150 l18 -9 v18z" fill="#b3361f" stroke="#7a2312" stroke-width="2"/><circle cx="100" cy="150" r="4" fill="#7a2312"/></g>' +
    '<g class="acc a3" fill="none" stroke="#24331a" stroke-width="3"><circle cx="74" cy="86" r="19"/><circle cx="126" cy="86" r="19"/><path d="M93 86h14"/></g>' +
    '<g class="acc a4"><path d="M100 156 l-9 14 9 22 9 -22z" fill="#2f4a22" stroke="#1b2d12" stroke-width="2"/></g>' +
    '<g class="acc a5"><path d="M64 36 l8 -22 14 14 14 -20 14 20 14 -14 8 22z" fill="#e8b92c" stroke="#a37d10" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="14" r="4" fill="#b3361f"/></g>' +
    '</g></svg>';
  var AV_CSS = '.av2{width:min(180px,50%);height:auto;overflow:visible}.av2.mini{width:44px;height:48px;cursor:pointer;flex:none}' +
    '.av2 .mx,.av2 .acc,.av2 .bt{display:none}' +
    '.av2[data-mood="neutral"] .m-neutral,.av2[data-mood="happy"] .m-happy,.av2[data-mood="cold"] .m-cold,.av2[data-mood="hot"] .m-hot,.av2[data-mood="wow"] .m-wow,.av2[data-mood="think"] .m-think{display:inline}' +
    '.av2[data-mood="think"] .bn{display:none}.av2[data-mood="think"] .bt{display:inline}.av2[data-mood="hot"] .cheek{fill:#e5553a;opacity:.75}.av2[data-mood="cold"] .cheek{fill:#9cc7e0;opacity:.8}' +
    '.av2[data-tier="2"] .a2,.av2[data-tier="3"] .a2,.av2[data-tier="4"] .a2,.av2[data-tier="5"] .a2,.av2[data-tier="3"] .a3,.av2[data-tier="4"] .a3,.av2[data-tier="5"] .a3,.av2[data-tier="4"] .a4,.av2[data-tier="5"] .a4,.av2[data-tier="5"] .a5{display:inline}' +
    '.av2[data-mode="shadow"] .head{filter:brightness(.82) saturate(.9)}.av2[data-mode="twin"] .head{filter:brightness(1.04)}' +
    '.av2 .lid{transform-box:fill-box;transform-origin:top;transform:scaleY(0);animation:blink 5s infinite}@keyframes blink{0%,93%,100%{transform:scaleY(0)}96%{transform:scaleY(1)}}' +
    '.av2[data-mood="cold"] .body{animation:shiv .14s infinite}@keyframes shiv{50%{transform:translateX(2px)}}' +
    '.av2[data-mood="happy"] .body{animation:hop .5s 2}@keyframes hop{50%{transform:translateY(-8px)}}' +
    '.av2[data-mood="hot"] .body{animation:throb .5s infinite}@keyframes throb{50%{transform:scale(1.02)}}' +
    '.av2[data-state="speaking"] .m-neutral{transform-box:fill-box;transform-origin:center;animation:talk .28s infinite}@keyframes talk{50%{transform:scaleY(2.2)}}' +
    '@media(prefers-reduced-motion:reduce){.av2 *{animation:none!important}}';
  var stEl = ce("style"); stEl.textContent = AV_CSS; document.head.appendChild(stEl);
  var moodT = null;
  function setMood(m, hold){
    document.querySelectorAll("svg.av2").forEach(function(a){ a.setAttribute("data-mood", m); });
    clearTimeout(moodT); if (hold) moodT = setTimeout(function(){ setMood(FX.mode === "snow" ? "cold" : FX.mode === "hot" ? "hot" : "neutral"); }, hold);
  }
  // ---- Weather effects: snow when slow or idle, heat when hot
  var FX = {mode:null, level:0, target:0, until:0, run:false, parts:[], confetti:[]};
  var fxc = ce("canvas"); fxc.id = "fx"; fxc.setAttribute("aria-hidden", "true"); document.body.appendChild(fxc); var fxx = fxc.getContext("2d");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fxSize(){ fxc.width = innerWidth; fxc.height = innerHeight; } fxSize(); window.addEventListener("resize", fxSize);
  function fxSet(mode, level, hold){
    FX.mode = mode; FX.target = Math.max(0, Math.min(1, level)); FX.until = Date.now() + (hold || 2500);
    setMood(mode === "snow" ? "cold" : mode === "hot" ? "hot" : "neutral"); if (!FX.run) { FX.run = true; requestAnimationFrame(fxLoop); }
  }
  function fxLoop(){
    var now = Date.now(), w = fxc.width, h = fxc.height; if (now > FX.until && !FX.confetti.length) FX.target = 0;
    FX.level += (FX.target - FX.level) * .04; if (FX.target === 0 && FX.level < .01) { FX.level = 0; if (FX.mode) { FX.mode = null; setMood("neutral"); } }
    fxx.clearRect(0, 0, w, h);
    if (FX.mode && FX.level > 0) {
      var n = Math.round((reduce ? 0 : 160) * FX.level), want = FX.mode;
      while (FX.parts.length < n) FX.parts.push(want === "snow" ? {x:Math.random() * w, y:-10, r:1.5 + Math.random() * 3.5, v:1 + Math.random() * 2.5, dr:Math.random() * 2} : {x:Math.random() * w, y:h + 10, r:1 + Math.random() * 3, v:1.2 + Math.random() * 2.6, dr:Math.random() * 2});
      if (FX.parts.length > n) FX.parts.length = n;
      var g;
      if (want === "snow") { g = fxx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .75); g.addColorStop(0, "rgba(220,240,250,0)"); g.addColorStop(1, "rgba(200,228,245," + (.45 * FX.level) + ")"); }
      else { g = fxx.createLinearGradient(0, h, 0, h * .35); g.addColorStop(0, "rgba(235,90,30," + (.5 * FX.level) + ")"); g.addColorStop(1, "rgba(255,170,60,0)"); }
      fxx.fillStyle = g; fxx.fillRect(0, 0, w, h);
      FX.parts.forEach(function(p){
        if (want === "snow") { p.y += p.v; p.x += 2.2 + Math.sin((p.y + p.dr * 50) / 30) * 1.4; if (p.y > h + 10 || p.x > w + 10) { p.y = -10; p.x = Math.random() * w * .8 - w * .1; }
          fxx.beginPath(); fxx.arc(p.x, p.y, p.r, 0, 6.3); fxx.fillStyle = "rgba(255,255,255,.95)"; fxx.fill(); fxx.strokeStyle = "rgba(120,160,185,.55)"; fxx.lineWidth = 1; fxx.stroke(); }
        else { p.y -= p.v; p.x += Math.sin((p.y + p.dr * 40) / 22) * 1.2; if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          fxx.beginPath(); fxx.arc(p.x, p.y, p.r, 0, 6.3); fxx.fillStyle = "rgba(" + (240 + (p.dr * 7 | 0)) + "," + (120 + (p.dr * 60 | 0)) + ",30,.85)"; fxx.fill(); }
      });
    }
    FX.confetti = FX.confetti.filter(function(c){ return c.y < h + 20 && c.life > 0; });
    FX.confetti.forEach(function(c){ c.x += c.vx; c.y += c.vy; c.vy += .18; c.life--; c.a += c.va; fxx.save(); fxx.translate(c.x, c.y); fxx.rotate(c.a); fxx.fillStyle = c.col; fxx.fillRect(-4, -2, 8, 4); fxx.restore(); });
    if (FX.level > 0 || FX.confetti.length || FX.target > 0) requestAnimationFrame(fxLoop); else { FX.run = false; fxx.clearRect(0, 0, w, h); }
  }
  function confetti(){
    if (reduce) return; var cols = ["#769656", "#eeeed2", "#e8b92c", "#5d7f3a", "#b3361f"]; for (var i = 0; i < 90; i++) FX.confetti.push({x:innerWidth / 2, y:innerHeight * .35, vx:(Math.random() - .5) * 11, vy:-4 - Math.random() * 8, a:Math.random() * 6, va:(Math.random() - .5) * .4, life:120, col:cols[i % cols.length]});
    if (!FX.run) { FX.run = true; requestAnimationFrame(fxLoop); }
  }
  // ---- Rewards: XP, levels, day streak, badges
  var LV = [["Pawn", 0], ["Knight", 80], ["Bishop", 200], ["Rook", 400], ["Queen", 700], ["King", 1100]];
  function xpLoad(){ try { var j = JSON.parse(localStorage.getItem("twincoach-xp") || "null"); if (j && j.days) return j; } catch (e) {} return {xp:0, days:{}, badges:{}, log:[], counts:{}, cap:{}}; }
  var XP = xpLoad(); function xpSave(){ try { localStorage.setItem("twincoach-xp", JSON.stringify(XP)); } catch (e) {} }
  function dkey(d){ d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function level(){ var l = 0; LV.forEach(function(x, i){ if (XP.xp >= x[1]) l = i; }); return l; }
  function dayStreak(){ var n = 0, d = new Date(); if (!XP.days[dkey(d)]) d.setDate(d.getDate() - 1); while (XP.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
  var BADGES = [
    ["first", "First step", "earn your first XP", function(){ return XP.xp > 0; }],
    ["day3", "3-day streak", "train 3 days in a row", function(){ return dayStreak() >= 3; }],
    ["day7", "7-day streak", "train 7 days in a row", function(){ return dayStreak() >= 7; }],
    ["tempo5", "Tempo: 5 on target", "5 on-target answers in a row", function(){ return SG.mode === "tempo" && SG.streak >= 5; }],
    ["pro1", "Prophylaxis", "find his threat and stop it", function(){ var d = SG.store.d.prophy2; return d && d.ok >= 1; }],
    ["blind3", "Blind 3 of 3", "perfect blind replay", function(){ return (SG.store.lvl || 1) >= 2; }],
    ["loyal", "Loyal to your lines", "20 usual opening moves", function(){ var d = SG.store.d.opening; return d && d.ok >= 20; }],
    ["patient", "Patience", "solve a puzzle after thinking 30s+", function(){ return !!XP.counts.patient; }],
    ["finisher", "Finisher", "complete 3 engine games", function(){ return (XP.counts.games || 0) >= 3; }]
  ];
  function toast(t){ var e = $id("toast"); if (!e) { e = ce("div"); e.id = "toast"; e.setAttribute("aria-live", "polite"); document.body.appendChild(e); } e.textContent = t; e.className = "on"; clearTimeout(toast.t); toast.t = setTimeout(function(){ e.className = ""; }, 2200); }
  function award(n, why, drill){
    var k = dkey(); if (drill) { XP.cap[k] = XP.cap[k] || 0; if (XP.cap[k] >= 150) return; XP.cap[k] += n; }
    var before = level(); XP.xp += n; XP.days[k] = (XP.days[k] || 0) + n; XP.log.unshift([Date.now(), n, why]); XP.log.length = Math.min(XP.log.length, 12);
    var msgs = []; BADGES.forEach(function(b){ if (!XP.badges[b[0]] && b[3]()) { XP.badges[b[0]] = Date.now(); msgs.push("Badge: " + b[1]); } });
    xpSave(); setMood("happy", 1600); toast("+" + n + " XP · " + why + (msgs.length ? " · " + msgs[0] : ""));
    if (level() > before) { toast("Level up: " + LV[level()][0] + "!"); confetti(); } else if (msgs.length) confetti();
    renderRewards(); tierUpdate();
  }
  // ---- Coaching schools
  var SCHOOLS = {
    soviet:{n:"Soviet school (Botvinnik, Petrosian, Karpov)", q:"What does he want, and which move takes it away?", brief:"COACHING SCHOOL: Soviet. Coach the way the Soviet school trained: honest self-analysis, a specific question before each session, prophylaxis (ask what the opponent wants before acting), improving the worst piece, converting small advantages, endgame technique. Judge a decision by the plan and the type of position, not by tricks."},
    classical:{n:"Classical (Steinitz, Lasker, Capablanca)", q:"Which plan fits this pawn structure?", brief:"COACHING SCHOOL: Classical. Emphasise accumulating small advantages, the centre, healthy structure, simple clear plans and endgame technique (Capablanca's clarity). Prefer principled moves explained by structure."},
    romantic:{n:"Romantic (Morphy, Anderssen)", q:"Who is ahead in development, and are the lines open?", brief:"COACHING SCHOOL: Romantic. Emphasise rapid development, open lines, the opponent's king and attacking combinations. Always tie an attack to a lead in development, because the leak in his games is attacking before the pieces are ready."},
    hyper:{n:"Hypermodern (Nimzowitsch, Reti)", q:"Which key square can I control or blockade?", brief:"COACHING SCHOOL: Hypermodern. Emphasise controlling the centre with pieces from a distance, restraint, blockade of passed or isolated pawns, overprotection and flexible pawn structures."},
    attack:{n:"Attacking (Tal)", q:"What does the initiative need: which piece joins next?", brief:"COACHING SCHOOL: Attacking, in Tal's spirit. Emphasise the initiative, calculated complications and sacrifices that are backed by structure. Always check the sacrifice works without the opponent's cooperation, and teach him to count forcing lines before committing."},
    fischer:{n:"Fischer (practical clarity)", q:"What is the most concrete line, and what does it lose to?", brief:"COACHING SCHOOL: Fischer-style practical clarity. Emphasise concrete calculation, simple healthy positions, solid opening preparation and clean technique; test every idea against the opponent's best reply."},
    kasparov:{n:"Kasparov (dynamic preparation)", q:"Whose pieces are more active, and what is the dynamic cost?", brief:"COACHING SCHOOL: Kasparov-style dynamic play. Emphasise the initiative, piece activity, opening preparation and energy, and the trade-off between material and activity."}
  };
  var school = "soviet"; try { school = localStorage.getItem("twincoach-school") || "soviet"; } catch (e) {} if (!SCHOOLS[school]) school = "soviet";
  window.__schoolQ = function(){ return school === "soviet" ? null : SCHOOLS[school].q; };
  // ---- Coach tiers earned from consistency, activity and games
  var TIERS = [
    ["Pip, the Mentor", "TIER 1, MENTOR. Encouraging and explanatory. Offer a hint when he is stuck and say what he did well before the correction."],
    ["Coach Rook", "TIER 2, CLUB COACH. Direct. Ask him to name his candidate moves before you comment, and keep praise short."],
    ["Coach Vega", "TIER 3, TRAINER. Demanding. Require one specific question and evidence for each claim, no hints unless asked, and point out any gap between what he says and what his games show."],
    ["Master Kovacs", "TIER 4, MASTER COACH. Terse and exacting. Challenge loose moves and loose reasoning, set one piece of homework, and hold back engine lines until he has committed to a move."],
    ["Grandmaster Orlov", "TIER 5, GRANDMASTER COACH. Very demanding and Socratic. Expect calculated lines, treat unsupported explanations as unproven, and never excuse a blunder, while staying respectful."]
  ];
  var tierPref = "auto"; try { tierPref = localStorage.getItem("twincoach-tier") || "auto"; } catch (e) {}
  function tierScore(){
    var d = new Date(), cons = 0, act = 0; for (var i = 0; i < 14; i++) { var k = dkey(d); if (XP.days[k]) { cons++; if (i < 7) act += XP.days[k]; } d.setDate(d.getDate() - 1); }
    var games = Math.min(5, XP.counts.games || 0);
    return {cons:cons, act:act, games:games, score:Math.min(14, cons) * 3 + Math.min(30, Math.round(act / 5)) + games * 4};
  }
  function tierNum(){ if (tierPref !== "auto") return +tierPref; var s = tierScore().score; return s >= 75 ? 5 : s >= 55 ? 4 : s >= 35 ? 3 : s >= 15 ? 2 : 1; }
  function styleNote(){
    try { var g = GAMES[0], s = styleOf(g), r = [];
      if (s.checks / Math.max(1, s.n) >= .15) r.push("forcing"); if (s.queenEarly) r.push("queen out early"); if (!s.castle || s.castle > 10) r.push("king stayed in the centre"); if (s.dev < 3) r.push("slow development"); if (g[9] >= 2) r.push("pieces left hanging");
      return "LAST GAME (" + (g[3] === "W" ? "won" : "lost") + ", " + g[6] + "): " + (r.length ? r.join(", ") : "nothing stands out") + " (rough proxies from one game).";
    } catch (e) { return ""; }
  }
  function dynBrief(){
    var t = tierNum(), ts = tierScore();
    return SCHOOLS[school].brief + " " + TIERS[t - 1][1] + " (earned from his last 14 days: " + ts.cons + " active days, " + ts.act + " XP this week, " + (XP.counts.games || 0) + " engine games" + (tierPref !== "auto" ? "; he locked this tier" : "") + "). " + styleNote();
  }
  function tierUpdate(){ var t = tierNum(); document.querySelectorAll("svg.av2").forEach(function(a){ a.setAttribute("data-tier", String(t)); }); renderProfile(); }

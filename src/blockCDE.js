  // ---- Swipe stats: games played / this system / style in last game
  var spG = document.getElementById("spGames"), spS = document.getElementById("spSys"), spY = document.getElementById("spStyle"), strip = document.getElementById("strip"), dots = document.getElementById("dots");
  function el2(parent, tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent.appendChild(e); return e; }
  function rowKV(parent, k, v){ var r = el2(parent, "div", "kv"); el2(r, "span", "", k); el2(r, "b", "", v); }
  function pct(a, b){ return b ? Math.round(100 * a / b) + "%" : "–"; }
  function renderGamesPage(){
    spG.textContent = ""; el2(spG, "h4", "", "Games played"); var w = 0, l = 0, wW = 0, wL = 0, bW = 0, bL = 0, tc = {};
    GAMES.forEach(function(g){ var win = g[3] === "W"; if (win) w++; else l++; if (g[2] === "W") { win ? wW++ : wL++; } else { win ? bW++ : bL++; } var k = g[5]; tc[k] = tc[k] || [0, 0]; tc[k][win ? 0 : 1]++; });
    rowKV(spG, "Record", w + "W " + l + "L (" + pct(w, w + l) + ")"); rowKV(spG, "As White", wW + "W " + wL + "L (" + pct(wW, wW + wL) + ")"); rowKV(spG, "As Black", bW + "W " + bL + "L (" + pct(bW, bW + bL) + ")");
    Object.keys(tc).sort(function(a, b){ return (tc[b][0] + tc[b][1]) - (tc[a][0] + tc[a][1]); }).slice(0, 3).forEach(function(k){ rowKV(spG, k, tc[k][0] + "W " + tc[k][1] + "L (" + pct(tc[k][0], tc[k][0] + tc[k][1]) + ")"); });
    var form = GAMES.slice(0, 10).map(function(g){ return g[3]; }).join(" "); rowKV(spG, "Last 10, newest first", form);
    el2(spG, "p", "src", GAMES.length + " games from chess.com and screenshots, as of when this page was built.");
  }
  function renderSysPage(){
    spS.textContent = ""; el2(spS, "h4", "", "This system");
    var st = P.store; rowKV(spS, "Puzzle rating (practice scale)", st.rating + " · " + st.solved + "/" + st.tried + " solved · streak " + st.streak);
    var d = SG.store.d, names = {colour:"Colour", find:"Find", yesno:"Diag/knight", tempo:"Tempo", route:"Route", blindreplay:"Blind replay", blindplay:"Blind game", opening:"Opening", prophy:"Prophylaxis", prophy2:"Prophy move"};
    var any = false; Object.keys(names).forEach(function(k){ if (d[k] && d[k].n) { any = true; rowKV(spS, names[k], d[k].ok + "/" + d[k].n + " (" + pct(d[k].ok, d[k].n) + ")" + (d[k].ms ? " · " + (d[k].ms / d[k].n / 1000).toFixed(1) + "s" : "")); } });
    if (!any) el2(spS, "p", "src", "No drills yet. Numbers build here as you train.");
    rowKV(spS, "Levels", "tempo " + (SG.store.tl || 1) + " · prophylaxis " + (SG.store.pl || 1) + " · blind replay " + (SG.store.lvl || 1));
    var pl = PLAN[new Date().getDay()], dn = trainDone().length; rowKV(spS, "Today's plan", dn + "/" + pl.it.length + " done");
  }
  function styleOf(g){
    var me = g[2] === "W" ? "w" : "b", c = new Chess(), mv = g[12].split(" "), mine = {n:0, caps:0, checks:0, pawn:0, castle:0, queenEarly:0, minors:{}};
    for (var i = 0; i < mv.length; i++) {
      var side = c.turn(), m = c.move(mv[i]); if (!m) break;
      if (side !== me) continue; mine.n++; var fm = mine.n;
      if (m.captured) mine.caps++; if (/\+|#/.test(m.san)) mine.checks++; if (m.piece === "p") mine.pawn++;
      if (/^O-O/.test(m.san) && !mine.castle) mine.castle = fm;
      if (m.piece === "q" && fm <= 7) mine.queenEarly++;
      if ((m.piece === "n" || m.piece === "b") && fm <= 10) mine.minors[m.from] = 1;
    }
    mine.dev = Object.keys(mine.minors).length; return mine;
  }
  function renderStylePage(){
    spY.textContent = ""; el2(spY, "h4", "", "Style in your last game"); var g = GAMES[0]; if (!g) return;
    var s = styleOf(g); rowKV(spY, "Game", (g[2] === "W" ? "White" : "Black") + ", " + (g[3] === "W" ? "won" : "lost") + ", " + g[5] + ", " + g[1]); rowKV(spY, "Opening", g[6]);
    rowKV(spY, "Your moves", s.n + " · " + s.caps + " captures · " + s.checks + " checks"); rowKV(spY, "Pawn moves", s.pawn + " of " + s.n);
    rowKV(spY, "Castled", s.castle ? "move " + s.castle : "no");
    rowKV(spY, "Minor pieces moved by move 10", s.dev + " of 4"); rowKV(spY, "Early queen moves (by 7)", String(s.queenEarly));
    rowKV(spY, "Costly moves flagged", g[9] + (g[10] ? " · first at move " + g[10] : ""));
    var read = []; if (s.checks / Math.max(1, s.n) >= .15) read.push("forcing"); if (s.queenEarly) read.push("queen out early"); if (!s.castle || s.castle > 10) read.push("king stayed in the centre"); if (s.dev < 3) read.push("slow development"); if (g[9] >= 2) read.push("pieces left hanging");
    el2(spY, "p", "src", "Read from this one game only (rough proxies, not engine judgement): " + (read.length ? read.join(", ") : "nothing stands out") + ".");
  }
  function renderStats(){ renderGamesPage(); renderSysPage(); renderStylePage(); }
  renderStats(); setInterval(renderSysPage, 4000);
  for (var di = 0; di < 3; di++) { var dt = el2(dots, "i", ""); }
  function drawDots(){ var i = Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth)); [].forEach.call(dots.children, function(d, k){ d.className = k === i ? "on" : ""; }); }
  strip.addEventListener("scroll", drawDots); drawDots();
  // ---- Subtitles over the board, Focus view
  var bwrapEl = document.querySelector(".bwrap"), subEl = document.createElement("div"); subEl.className = "sub"; subEl.setAttribute("aria-live", "polite"); bwrapEl.appendChild(subEl);
  var subT = null;
  function subShow(t){ if (!t) return; subEl.textContent = t.length > 260 ? t.slice(0, 257) + "…" : t; subEl.classList.add("on"); clearTimeout(subT); subT = setTimeout(function(){ subEl.classList.remove("on"); }, 16000); }
  new MutationObserver(function(){ var last = thread.querySelector(".msg.coach:last-child"); if (last) { var sp = last.querySelector("span:not(.tag)"); if (sp && sp.textContent.length > 2) subShow(sp.textContent); } }).observe(thread, {childList:true, subtree:true, characterData:true});
  var tFocus = document.getElementById("tFocus");
  tFocus.addEventListener("click", function(){ var on = document.body.classList.toggle("focus"); tFocus.setAttribute("aria-pressed", on ? "true" : "false"); try { localStorage.setItem("twincoach-focus", on ? "1" : "0"); } catch (e) {} });
  try { if (localStorage.getItem("twincoach-focus") === "1") { document.body.classList.add("focus"); tFocus.setAttribute("aria-pressed", "true"); } } catch (e) {}
  // ---- Opening side commentary
  var OPN = __OPN__;
  OPN.forEach(function(o){ o.mv = o[1].split(" "); });
  var opnEl = document.getElementById("opn"), sgOpn = document.createElement("div"); sgOpn.className = "opn"; sgOpn.hidden = true; sg.insertBefore(sgOpn, document.getElementById("sgQ"));
  function strip2(s){ return s.replace(/[+#!?]/g, ""); }
  function opnFind(ch){
    var h = ch.history().map(strip2), best = null; if (h.length > 26 || !h.length) return null;
    OPN.forEach(function(o){ if (o.mv.length <= h.length && o.mv.every(function(m, i){ return h[i] === m; }) && (!best || o.mv.length > best.mv.length)) best = o; });
    return best;
  }
  function opnRecord(o){
    var n = 0, w = 0; GAMES.forEach(function(g){ var t = g[12].split(" ").map(strip2); if (o.mv.every(function(m, i){ return t[i] === m; })) { n++; if (g[3] === "W") w++; } });
    return n ? "In your games: " + n + "× (" + w + " wins)." : "Not in your games yet.";
  }
  var opnLast = {main:null, sg:null};
  function opnPaint(box, key, ch){
    var o = opnFind(ch); if (!o) { box.hidden = true; opnLast[key] = null; return; }
    if (opnLast[key] === o) return; opnLast[key] = o; box.textContent = ""; box.hidden = false;
    el2(box, "b", "", o[0]); el2(box, "span", "", " · " + o[1]); el2(box, "div", "", o[2]); el2(box, "div", "rec", opnRecord(o));
  }
  function opnUpdate(ch){ opnPaint(opnEl, "main", ch); }
  var _sgOpenDraw = sgOpenDraw; sgOpenDraw = function(hl){ _sgOpenDraw(hl); if (SG.q && SG.q.c) opnPaint(sgOpn, "sg", SG.q.c); };
  var _sgNew3 = sgNew; sgNew = function(){ sgOpn.hidden = true; opnLast.sg = null; _sgNew3.apply(this, arguments); };

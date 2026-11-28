  // ================= v23: theme school, spaced puzzles, nudges, Me groups =================
  (function(){
    var $ = $id, DAILY = 5, DAY = 864e5;
    var CORE = ["Back-rank mate", "Fork", "Discovered attack", "Pin", "Skewer", "Hanging piece", "Mate in 1", "Mate in 2", "Deflection", "Double check", "Trapped piece", "Attraction", "Sacrifice", "Quiet move", "Capturing defender", "Smothered mate"];
    var IDEAS = {
      "Back-rank mate": "A king boxed in by its own pawns. Look for a rook or queen that can reach the back rank with check, and for defenders doing two jobs.",
      "Fork": "One piece attacks two targets. Check knight and queen forks first, and ask which enemy pieces are loose.",
      "Discovered attack": "Move a front piece that makes its own threat and unmask the line behind it. Two threats at once.",
      "Pin": "A piece can't move without exposing something worth more. Pile on the pinned piece; it can't run.",
      "Skewer": "The valuable piece is in front and must move, so you win what stands behind it.",
      "Hanging piece": "Count loose pieces, theirs and yours, before any plan. This is also the habit your games need.",
      "Mate in 1": "List every check. One of them leaves no flight square and no block.",
      "Mate in 2": "Find the check or quiet move that leaves every reply losing. Count the king's flight squares.",
      "Deflection": "Lure a defender away from the square or piece it guards, then take what it left.",
      "Double check": "Two pieces give check at once, so the king must move. Look for it when a discovered check is on.",
      "Trapped piece": "A piece with no safe square. Attack it, and take away its last escape first.",
      "Attraction": "Pull a piece onto a square where it can be hit, often by sacrificing something.",
      "Sacrifice": "Give material to open a king or win more back. Count the forced replies before you commit.",
      "Quiet move": "No check, no capture, but it makes a threat that can't be met. Ask what the opponent can't allow.",
      "Capturing defender": "Remove the piece that guards the target, then take the target.",
      "Smothered mate": "A knight checks a king boxed in by its own pieces. The queen sacrifice often forces it."
    };
    var LVL = ["New", "Learning", "Solid", "Mastered"], INT = [0, 1, 3, 7];
    function load(){ try { return JSON.parse(localStorage.getItem("twincoach-themes") || "{}"); } catch (e) { return {}; } }
    var TS = load(); function save(){ try { localStorage.setItem("twincoach-themes", JSON.stringify(TS)); } catch (e) {} }
    var counts = {}; PUZZLES.forEach(function(p){ (p.tags || []).forEach(function(t){ counts[t] = (counts[t] || 0) + 1; }); });
    var THEMES = CORE.filter(function(t){ return (counts[t] || 0) >= 3; });
    function info(t){ var e = TS[t] || {h:[], t:0}, n = e.h.length, avg = n ? e.h.reduce(function(a, b){ return a + b; }, 0) / n : 0, l = n < 4 ? 0 : avg >= .8 ? 3 : avg >= .55 ? 2 : 1;
      return {tag:t, n:n, avg:avg, l:l, last:e.t, due: !e.t || (Date.now() - e.t) > INT[l] * DAY}; }
    function record(p, sc){ (p.tags || []).forEach(function(t){ if (THEMES.indexOf(t) < 0) return; var e = TS[t] || (TS[t] = {h:[], t:0}); e.h.push(sc); if (e.h.length > 10) e.h.shift(); e.t = Date.now(); }); save(); }
    function prio(i){ return (i.due ? [2, 3, 1, .5][i.l] : 0) + Math.random() * .9; }
    function pickTheme(){ if (P.nextTheme) return P.nextTheme; var all = THEMES.map(info); all.forEach(function(i){ i.p = prio(i); }); all.sort(function(a, b){ return b.p - a.p; }); P.nextTheme = all.length ? all[0].tag : null; return P.nextTheme; }
    function coachPick(){
      var th = pickTheme(); P.nextTheme = null; if (!th) return null; var st = P.store, l = info(th).l, tgt = st.rating + [0, -60, 0, 80][l];
      var list = PUZZLES.filter(function(p){ return p.tags && p.tags.indexOf(th) > -1 && (!P.cur || p.id !== P.cur.id); }); if (!list.length) return null;
      var fresh = list.filter(function(p){ return !(st.done[p.id] && st.done[p.id].ok); }); if (fresh.length) list = fresh;
      list = list.slice().sort(function(a, b){ return Math.abs(a.rating - tgt) - Math.abs(b.rating - tgt); }); var top = list.slice(0, 4); return top[Math.floor(Math.random() * top.length)];
    }
    var _pp = pickPuzzle; pickPuzzle = function(){
      if (P.filter === "coach") { var p = coachPick(); if (p) return p; var f = P.filter; P.filter = "mix"; try { return _pp(); } finally { P.filter = f; } }
      return _pp();
    };
    var o = ce("option", "", "Coach's schedule (spaced)"); o.value = "coach"; pzFilter.insertBefore(o, pzFilter.firstChild); pzFilter.value = "coach"; P.filter = "coach";
    // idea line
    var idea = ce("div", "pzidea"); idea.id = "pzIdea"; pzEl.querySelector(".pzhead").parentNode.insertBefore(idea, pzEl.querySelector(".pzhead").nextSibling);
    function primary(p){ var t = (p.tags || []).filter(function(x){ return THEMES.indexOf(x) > -1; }); return t[0] || null; }
    var _sp23 = startPuzzle; startPuzzle = function(p){ _sp23.apply(this, arguments); idea.textContent = ""; if (!p) return; var t = primary(p); if (t) { var b = ce("b", "", t + ". "); idea.appendChild(b); idea.appendChild(document.createTextNode(IDEAS[t])); } };
    var _ru = ratingUpdate; ratingUpdate = function(sc){
      var fresh = !P.rated && P.cur, p = P.cur; _ru.apply(this, arguments);
      if (fresh && p) { record(p, sc); var t = primary(p); if (t) { var i = info(t); idea.textContent = ""; idea.appendChild(ce("b", "", t + ": " + LVL[i.l] + ". ")); idea.appendChild(document.createTextNode(i.n + " tried, " + Math.round(i.avg * 100) + "% clean over the last " + Math.min(10, i.n) + ". Next check in about " + (INT[i.l] || "a few hours") + (INT[i.l] ? (INT[i.l] === 1 ? " day." : " days.") : "."))); } drawThemes(); drawGoals(); }
    };
    // coach brief
    window.themeBrief = function(){
      var all = THEMES.map(info), tried = all.filter(function(i){ return i.n; });
      var s = "THEME TRACKER (puzzle results by pattern; small samples, say so): " + (tried.length ? tried.map(function(i){ return i.tag + " " + LVL[i.l] + " " + Math.round(i.avg * 100) + "% (" + i.n + ")"; }).join("; ") : "no results yet") + ". Not yet tried: " + all.filter(function(i){ return !i.n; }).map(function(i){ return i.tag; }).join(", ") + ". Reps today " + (repsLoad()[dayK()] || 0) + " of " + DAILY + ". He learned back-rank, fork and discovered attacks from puzzle themes. When he asks what to work on, name the weakest due theme, explain its idea in one or two sentences, tie it to his games, and say how many more clean solves would move it up a level (Solid is 55% clean, Mastered 80%, over the last 10). Never invent numbers.";
      return s;
    };
    // UI: slides + groups
    function kv(p, k, v){ var r = ce("div", "kv"); r.appendChild(ce("span", "", k)); r.appendChild(ce("b", "", v)); p.appendChild(r); }
    var me = $("pgMe"), tsl = me.querySelector(".tsl"), kids = [].slice.call(tsl.children);
    var sTh = ce("div", "ts"), tc = ce("div", "card pcard"); tc.id = "thBox"; sTh.appendChild(tc);
    var sGo = ce("div", "ts"), gc = ce("div", "card pcard"); gc.id = "goalBox"; sGo.appendChild(gc);
    function drawThemes(){
      tc.textContent = ""; tc.appendChild(ce("h2", "", "Theme school"));
      var all = THEMES.map(info); all.forEach(function(i){ i.p = (i.due ? 1 : 0) * 10 + [2, 3, 1, .5][i.l]; }); all.sort(function(a, b){ return b.p - a.p; });
      all.forEach(function(i){
        var b = ce("button", "throw" + (i.due ? " due" : "")); b.type = "button"; b.setAttribute("data-l", String(i.l)); b.title = IDEAS[i.tag];
        var n = ce("span", "n"); n.appendChild(ce("span", "", i.tag)); n.appendChild(ce("em", "", LVL[i.l] + (i.n ? " " + Math.round(i.avg * 100) + "%" : ""))); b.appendChild(n);
        var bar = ce("span", "tb"), f = ce("i"); f.style.display = "block"; f.style.width = Math.max(4, Math.round(i.avg * 100)) + "%"; bar.appendChild(f); b.appendChild(bar);
        b.addEventListener("click", function(){ drill(i.tag); }); tc.appendChild(b);
      });
      while (tc.scrollHeight > tc.clientHeight + 1 && tc.children.length > 6) tc.removeChild(tc.lastChild);
    }
    function drill(tag){ P.filter = "m:" + tag; pzFilter.value = "m:" + tag; window.__goPage(0); setTimeout(function(){ if (screen !== "puzzles") setScreen("puzzles"); else startPuzzle(pickPuzzle()); sweep(); }, 350); }
    function drawGoals(){
      gc.textContent = ""; gc.appendChild(ce("h2", "", "Reps and goals"));
      var today = repsLoad()[dayK()] || 0; gc.appendChild(ce("div", "rwl", today >= DAILY ? "Daily reps done" : (DAILY - today) + " more rep" + (DAILY - today === 1 ? "" : "s") + " today"));
      var bar = ce("div", "rwbar"), f = ce("i"); f.style.width = Math.min(100, Math.round(100 * today / DAILY)) + "%"; bar.appendChild(f); gc.appendChild(bar);
      kv(gc, "Today", today + " of " + DAILY); kv(gc, "Last 7 days", String(repsWeek())); kv(gc, "Practice rating", String(P.store.rating)); kv(gc, "Next theme due", (function(){ var d = THEMES.map(info).filter(function(i){ return i.due; }); return d.length ? d.length + " due, e.g. " + d[0].tag : "none due"; })());
      gc.appendChild(ce("p", "src", "Goals are my defaults: 5 reps a day, and each theme Solid at 55% clean, Mastered at 80% over its last 10. The practice rating is this page's own, not chess.com's. Small samples move fast."));
    }
    var sNow = kids[2], rest = kids.slice(3), sPro = kids[3];
    var order = [kids[0], kids[1], sNow, sGo, sTh, sPro].concat(kids.slice(4));
    tsl.textContent = ""; order.forEach(function(s){ tsl.appendChild(s); });
    drawThemes(); drawGoals(); setInterval(function(){ drawGoals(); drawThemes(); }, 8000);
    var grp = ce("div", "mgroups"), gdef = [["Me", 0], ["Level", 1], ["Themes", 2], ["Games", 3]], gb = [];
    function pageW(){ return tsl.clientWidth + 10; }
    gdef.forEach(function(g){ var b = ce("button", "", g[0]); b.type = "button"; b.addEventListener("click", function(){ tsl.scrollTo({left: pageW() * g[1], behavior:"smooth"}); }); grp.appendChild(b); gb.push(b); });
    me.insertBefore(grp, tsl);
    function mark(){ var i = Math.round(tsl.scrollLeft / pageW()), k = Math.min(3, i); gb.forEach(function(b, j){ b.setAttribute("aria-current", j === k ? "true" : "false"); }); var md = me.querySelector(".mdots"); if (md) { var n = Math.ceil(tsl.children.length / 2); while (md.children.length < n) md.appendChild(ce("i")); while (md.children.length > n) md.removeChild(md.lastChild); [].forEach.call(md.children, function(d, j){ d.className = j === i ? "on" : ""; }); } }
    tsl.addEventListener("scroll", mark); mark();
    // ---- nudges: avatar reminds, then moves the slide
    var nd = ce("div", "nudge"); nd.hidden = true; nd.setAttribute("role", "status"); document.body.appendChild(nd);
    var lastNudge = Date.now() - 60000, nudgesToday = 0, snooze = 0, loadT = Date.now();
    function sweep(){ var w = document.querySelector(".pwrap"), r = document.querySelector(".sgb-av.R") ? "R" : "L"; if (!w) return; w.classList.remove("swL", "swR"); void w.offsetWidth; w.classList.add("sw" + r); setTimeout(function(){ w.classList.remove("swL", "swR"); }, 650); }
    function hideNudge(){ nd.hidden = true; }
    function showNudge(){
      var th = pickTheme(), i = th ? info(th) : null, today = repsLoad()[dayK()] || 0, av = document.querySelector(".sgb-av"), side = av.classList.contains("R") ? "R" : "L";
      nd.className = "nudge " + side; nd.textContent = "";
      nd.appendChild(ce("div", "", "Puzzle time? " + (th ? th + " is up" + (i.l === 1 ? " (needs work)" : i.n ? "" : " (new)") + ". " : "") + today + " of " + DAILY + " reps today."));
      var row = ce("div", "nb"), go = ce("button", "go", "Start"), later = ce("button", "", "Later"); go.type = later.type = "button";
      go.addEventListener("click", function(){ hideNudge(); window.__goPage(0); setTimeout(function(){ if (screen !== "puzzles") setScreen("puzzles"); else startPuzzle(pickPuzzle()); sweep(); }, 350); });
      later.addEventListener("click", function(){ hideNudge(); snooze = Date.now() + 20 * 60000; });
      row.appendChild(go); row.appendChild(later); nd.appendChild(row); nd.hidden = false;
      av.classList.remove("hop"); void av.offsetWidth; av.classList.add("hop"); setTimeout(function(){ av.classList.remove("hop"); }, 2000);
      lastNudge = Date.now(); nudgesToday++;
    }
    window.__nudgeNow = showNudge;
    setInterval(function(){
      if (document.visibilityState === "hidden" || !nd.hidden) return;
      var busy = (B.vs && !B.vs.over) || P.cur && !P.solved || !sg.hidden || $("ssheet").classList.contains("on") || (document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName));
      if (busy || Date.now() < snooze) return;
      var today = repsLoad()[dayK()] || 0, gap = Date.now() - lastNudge, first = nudgesToday === 0 ? 4 * 60000 : 15 * 60000;
      if (today < DAILY && nudgesToday < 4 && gap > first && Date.now() - loadT > 90000) showNudge();
    }, 20000);
    document.addEventListener("click", function(e){ if (!nd.hidden && !nd.contains(e.target)) { /* leave it up until chosen */ } });
    // ---- coaching: show the board when the coach sets it
    var sbt = TOOLS.filter(function(t){ return t.name === "set_board"; })[0];
    if (sbt) { var _ex = sbt.execute; sbt.execute = function(a){ var r = _ex.call(this, a); if (!r || !r.error) { try { exitPuzzle(); if (!sg.hidden) closeSight(); } catch (e) {} setTimeout(function(){ window.__goPage(0); }, 250); } return r; }; }
  })();

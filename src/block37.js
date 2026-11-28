  // ================= v49: story board (Suggest): expectations of the coach, detected as you work =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var SK = "twincoach-stories", UK = "twincoach-usage2";
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var ST = lj(SK, []), US = lj(UK, {screens:{}, seen:{}, go:0, later:0, miss:{}, asked:[]});
    function save(){ if (ST.length > 150) ST = ST.filter(function(s){ return s.status !== "dropped"; }).slice(-150); sj(SK, ST); sj(UK, US); drawBadge(); }
    // ---- area map: where a story fits in the app
    var AREAS = [
      ["Coach chat", /coach|reply|repl|answer|explain|ask|chat|message|conversation|remember|memory|guess/i, "Coach page: thread, brief (wrapTurn), topics", "the coach spends its words on what I actually need"],
      ["Puzzles", /puzzle|tactic|fork|pin|mate|combination|streak|heat/i, "Puzzles: picker, heat meter, themed puzzles", "my tactics get trained where I actually miss"],
      ["Spar", /spar|opponent|challenger|omega|rematch|engine|play against|bully|victim|draw|resign|parallel/i, "Spar: challenger bar, levels, spar log, scout model", "I face the right opponent at the right moment"],
      ["Train", /drill|train|sight|coordinate|square|blind|replay|study|opening|curriculum/i, "Train: drills, sight screen, plan", "practice builds the habit the games demand"],
      ["Layout", /layout|space|bigger|smaller|legible|text|button|screen|icon|avatar|art|colour|color|horizontal|fit/i, "Play page layout, avatar bar, panels", "I can read and reach everything on a phone"],
      ["Nudges", /audio|sound|voice|shake|nudge|remind|notification|alert|navi|fairy/i, "Puzzle nudge, reminders, sound", "I am prompted at the right time without being interrupted"],
      ["Data", /data|pack|model|script|fetch|lichess|chess\.com|chesscom|analy|graph|simulat|layer|pgn/i, "analyze_pack.py, fetch scripts, model.json", "the app learns from my real games and opponents"]
    ];
    function areaOf(t){ for (var i = 0; i < AREAS.length; i++) if (AREAS[i][1].test(t)) return AREAS[i]; return ["Other", null, "Decide when reviewing", "the app keeps matching how I work"]; }
    var CUE = /\b(i want|i'd like|i would like|i need|should|could you|can you|allow|introduce|reintroduce|add|make|have the|it would be|wish|expect|please|let me|ability|consider|maybe|instead|rather than|too much|not enough|barely|doesn'?t|don'?t)\b/i;
    function words(s){ return s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(function(w){ return w.length > 3; }); }
    function sim(a, b){ var A = words(a), B2 = words(b); if (!A.length || !B2.length) return 0; var sa = {}; A.forEach(function(w){ sa[w] = 1; }); var inter = 0; B2.forEach(function(w){ if (sa[w]) inter++; }); return inter / Math.min(A.length, B2.length); }
    function clean(s){ return s.replace(/^(also|and|furthermore|maybe|so|but|then|ok|okay|please)[, ]+/i, "").replace(/^(i want|i'd like|i would like|i need|can you|could you|allow( for)?|introduce|consider)\s+(you to |the coach to |it to )?/i, "").replace(/\s+/g, " ").trim(); }
    function addStory(text, src, key, area){
      var a = area || areaOf(text), now = Date.now();
      for (var i = 0; i < ST.length; i++) if ((key && ST[i].key === key) || (!key && sim(ST[i].text, text) >= .6)) { ST[i].n++; ST[i].t = now; if (ST[i].status === "dropped") ST[i].status = "new"; save(); return ST[i]; }
      var s = {id:"s" + now.toString(36) + Math.floor(Math.random() * 99), key:key || null, t:now, text:text.slice(0, 160), area:a[0], fit:a[2], goal:a[3], src:src, n:1, status:"new"}; ST.push(s); save(); return s;
    }
    // ---- 1. what you ask of the coach, read as you type it
    function fromChat(text){
      if (!text || text.length < 12) return; var t0 = Date.now();
      (US.asked = US.asked.filter(function(a){ return t0 - a.t < 10 * 60000; })).forEach(function(a){ if (sim(a.q, text) >= .55 && a.q !== text) addStory("a better answer to \"" + text.slice(0, 70) + "\": I asked again and it did not land", "chat", "re:" + words(text).slice(0, 4).join("-"), AREAS[0]); });
      US.asked.push({q:text, t:t0}); US.asked = US.asked.slice(-8);
      text.split(/[.!?\n]+/).forEach(function(sn){ sn = sn.trim(); if (sn.split(/\s+/).length < 4 || !CUE.test(sn)) return; var c = clean(sn); if (c.length < 10) return; addStory(c, "chat"); });
      save();
    }
    var q = $("q"), send = $("send");
    if (send) send.addEventListener("click", function(){ if (q) fromChat(q.value); }, true);
    if (q) q.addEventListener("keydown", function(e){ if (e.key === "Enter" && !e.shiftKey) fromChat(q.value); }, true);
    // ---- 2. how you actually use the app
    var _ss = setScreen; setScreen = function(n){ _ss.apply(this, arguments); US.screens[n] = (US.screens[n] || 0) + 1; US.seen[n] = Date.now(); save(); };
    var _ow = onWrong; onWrong = function(){ var p = P && P.cur; if (p) { var k = (p.tags && p.tags[0]) || p.theme || "tactic"; US.miss[k] = (US.miss[k] || 0) + 1; } return _ow.apply(this, arguments); };
    document.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest(".pznudge button"); if (!b) return; if (b.classList.contains("pzgo")) US.go++; else US.later++; save(); }, true);
    function infer(){
      var now = Date.now(), A = AREAS;
      Object.keys(US.miss).forEach(function(k){ if (US.miss[k] >= 5) addStory("a targeted drill for " + k + " puzzles: I have missed " + US.miss[k] + " of them", "usage", "miss:" + k, A[1]); });
      if (US.later >= 4 && US.go === 0) addStory("nudges worth acting on, or fewer of them: I have said Later " + US.later + " times and never Try one", "usage", "nudge-ignored", A[5]);
      if (US.go >= 3 && US.later <= 1) addStory("nudges more often or in more forms: I act on them", "usage", "nudge-works", A[5]);
      ["spar", "puzzles", "train"].forEach(function(s){ if (US.screens[s] >= 3 && US.seen[s] && now - US.seen[s] > 3 * 86400000) addStory("a way back into " + s + ": I used it before and have not opened it for " + Math.floor((now - US.seen[s]) / 86400000) + " days", "usage", "gone:" + s, s === "spar" ? A[2] : s === "puzzles" ? A[1] : A[3]); });
      try { var sp = lj("twincoach-spars", []).filter(function(g){ return g.res; }).slice(-3); if (sp.length === 3 && sp.every(function(g){ return g.res === "L" || g.res === "R"; })) addStory("a warm-up or reset opponent after three losses in a row", "usage", "losing-run", A[2]); } catch (e) {}
    }
    setInterval(infer, 60000); setTimeout(infer, 4000);
    // ---- the sheet
    var bar = document.querySelector(".sgb"), pill = el("button", "sgb-sug", "Suggest"), badge = el("span", "sgb-n"); pill.type = "button"; pill.appendChild(badge); if (bar) bar.appendChild(pill);
    var sheet = el("div", "stsheet"); sheet.id = "stsheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "Story board"); sheet.hidden = true; document.body.appendChild(sheet);
    function newCount(){ return ST.filter(function(s){ return s.status === "new"; }).length; }
    function drawBadge(){ var n = newCount(); badge.textContent = n ? String(n) : ""; badge.hidden = !n; }
    function storyText(s){ return s.src === "chat" || s.src === "usage" ? "As a chess learner, I want " + s.text + ", so that " + s.goal + "." : s.text; }
    var BUILT = [/critique me|expect more not less/i, /scroll vertically|able up ?scroll/i, /lock in the points|lock in the point/i, /stack some of these me tabs/i, /hint option/i, /force me to play quicker/i];
    function ideasAll(){ return lj("twincoach-ideas", []); }
    function ideas(){ return ideasAll().map(function(it, i){ return Object.assign({_i:i}, it); }).filter(function(it){ return !it.built && !BUILT.some(function(r){ return r.test(it.text || ""); }); }); }
    function qText(it){ return "CHANGE REQUEST for Twin Coach\nFrom page: " + it.page + "\nSuggestion: " + it.text + (it.marks ? "\nMarked on the picture (percent of picture): " + it.marksText : "") + (it.img ? "\n(Picture saved separately; attach it.)" : "") + (it.reply ? "\nPip's restatement: " + it.reply : ""); }
    function copy(t, n){ try { navigator.clipboard.writeText(t).then(function(){ toast("Copied " + n + "."); }, function(){ toast("Copy blocked by the browser."); }); } catch (e) { toast("Copy blocked by the browser."); } }
    // ---- one deck: swipe sideways through everything saved. Keep / Drop with one tap, no typing.
    function drawSheet(){
      var keepPos = sheet.querySelector(".stdeck") ? Math.round(sheet.querySelector(".stdeck").scrollLeft / Math.max(1, sheet.querySelector(".stdeck").clientWidth)) : 0;
      sheet.textContent = "";
      var cards = ST.filter(function(s){ return s.status === "new"; }).sort(function(a, b){ return b.n - a.n || b.t - a.t; }).map(function(s){ return {k:"st", s:s}; })
        .concat(ideas().map(function(it){ return {k:"q", it:it, i:it._i}; }).reverse())
        .concat(ST.filter(function(s){ return s.status === "kept"; }).sort(function(a, b){ return b.n - a.n; }).map(function(s){ return {k:"st", s:s}; }));
      var hd = el("div", "sthead"), cnt = el("b", null, "Suggestions"), cl = el("button", null, "Close"); cl.type = "button"; cl.addEventListener("click", function(){ sheet.hidden = true; }); hd.appendChild(cnt); hd.appendChild(cl); sheet.appendChild(hd);
      var deck = el("div", "stdeck"); sheet.appendChild(deck); var dots = el("div", "stdots"); sheet.appendChild(dots);
      function go(i){ deck.scrollTo({left: deck.clientWidth * Math.min(i, deck.children.length - 1), behavior:"smooth"}); }
      function slide(){ var d = el("div", "stslide"); deck.appendChild(d); return d; }
      cards.forEach(function(c, idx){
        var d = slide(), card = el("div", "stcard");
        if (c.k === "st") {
          var s = c.s; card.appendChild(el("div", "stt", storyText(s)));
          var m = el("div", "stm"); m.appendChild(el("span", "chip", s.area)); m.appendChild(el("span", null, (s.src === "chat" ? "from chat" : "from usage") + (s.n > 1 ? " · " + s.n + "x" : "") + (s.status === "kept" ? " · kept" : ""))); card.appendChild(m); card.appendChild(el("div", "stfit", "Fits in: " + s.fit));
          var r = el("div", "strow");
          var b1 = el("button", "go", s.status === "kept" ? "Mark built" : "Keep"); b1.type = "button"; b1.addEventListener("click", function(){ s.status = s.status === "kept" ? "built" : "kept"; save(); toast(s.status === "kept" ? "Kept." : "Marked built."); go(idx + 1); });
          var b2 = el("button", null, "Drop"); b2.type = "button"; b2.addEventListener("click", function(){ s.status = "dropped"; save(); toast("Dropped."); go(idx + 1); });
          r.appendChild(b1); r.appendChild(b2); card.appendChild(r);
        } else {
          var it = c.it; card.appendChild(el("div", "stt", it.text)); var m2 = el("div", "stm"); m2.appendChild(el("span", "chip", "You wrote")); m2.appendChild(el("span", null, new Date(it.ts).toLocaleDateString() + " · " + it.page)); card.appendChild(m2);
          if (it.reply) card.appendChild(el("div", "stfit", "Pip: " + it.reply.slice(0, 160)));
          var r2 = el("div", "strow"); var cp = el("button", "go", "Copy for Claude"); cp.type = "button"; cp.addEventListener("click", function(){ copy(qText(it), "1 request"); });
          var del = el("button", null, "Delete"); del.type = "button"; del.addEventListener("click", function(){ var a = ideasAll(); a.splice(c.i, 1); sj("twincoach-ideas", a); drawSheet(); });
          r2.appendChild(cp); r2.appendChild(del); card.appendChild(r2);
        }
        d.appendChild(card);
      });
      var last = slide(), lc = el("div", "stcard");
      var openN = ST.filter(function(s){ return s.status === "new" || s.status === "kept"; }).length, qN = ideas().length, builtN = ST.filter(function(s){ return s.status === "built"; }).length;
      lc.appendChild(el("div", "stt", cards.length ? "That is everything saved." : "Nothing saved yet. Wishes you voice in chat and patterns in how you use the app land here by themselves."));
      lc.appendChild(el("div", "stfit", openN + " detected or kept, " + qN + " written, " + builtN + " built."));
      var ft = el("div", "stfoot"), all = el("button", "go", "Copy everything for Claude"), wr = el("button", null, "Write one"); all.type = wr.type = "button";
      all.addEventListener("click", function(){
        var open = ST.filter(function(s){ return s.status === "new" || s.status === "kept"; }).sort(function(a, b){ return b.n - a.n; }), qs = ideas();
        var md = "Twin Coach: open suggestions (" + new Date().toISOString().slice(0, 10) + ")\n\n" + open.map(function(s, i){ return (i + 1) + ". [" + s.area + "] " + storyText(s) + "\n   Fits in: " + s.fit + ". Seen " + s.n + "x, " + s.src + ", " + s.status + "."; }).join("\n") + (qs.length ? "\n\nWRITTEN REQUESTS\n\n" + qs.map(qText).join("\n\n") : "") + "\n";
        copy(md, (open.length + qs.length) + " suggestions"); });
      wr.addEventListener("click", function(){ sheet.hidden = true; var o = document.querySelector(".sgb-btn"); if (o) o.click(); });
      ft.appendChild(all); ft.appendChild(wr); lc.appendChild(ft); last.appendChild(lc);
      var n = deck.children.length; for (var k = 0; k < n; k++) dots.appendChild(el("i", k === 0 ? "on" : null));
      function pos(){ var i = Math.round(deck.scrollLeft / Math.max(1, deck.clientWidth)); [].forEach.call(dots.children, function(d, k){ d.className = k === i ? "on" : ""; }); cnt.textContent = i < cards.length ? "Suggestion " + (i + 1) + " of " + cards.length : "Send to Claude"; }
      deck.addEventListener("scroll", pos); pos();
      if (keepPos) setTimeout(function(){ deck.scrollLeft = deck.clientWidth * Math.min(keepPos, n - 1); }, 0);
    }
    pill.addEventListener("click", function(){ sheet.hidden = !sheet.hidden; if (!sheet.hidden) drawSheet(); });
    drawBadge();
    // ---- the coach knows what you expect of it
    var _wt = wrapTurn; wrapTurn = function(t){ var r = _wt(t), top = ST.filter(function(s){ return s.status === "new" || s.status === "kept"; }).sort(function(a, b){ return b.n - a.n; }).slice(0, 3); if (!top.length) return r; var s = "WHAT HE EXPECTS OF YOU (open stories, most repeated first): " + top.map(function(x){ return x.text; }).join("; ") + "."; var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r; };
    window.__stories = {add:addStory, list:function(){ return ST; }, fromChat:fromChat, infer:infer, usage:function(){ return US; }};
  })();

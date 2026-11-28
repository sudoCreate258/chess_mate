  // ================= v41: chat on the Coach page, persists until cleared; topics: discussed -> focus -> mastered -> deleted =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function store(k, d){ try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
    function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var CK = "twincoach-convo", TK2 = "twincoach-topics", MK = "twincoach-mastered", pager = document.querySelector(".pager");
    function curPage(){ return pager ? Math.round(pager.scrollLeft / Math.max(1, pager.clientWidth)) : 0; }
    window.__onCoachPage = function(){ return curPage() === 1; };
    var comp = document.querySelector(".pcomp"), coachPg = document.querySelector(".pg-coach"), picker = coachPg && coachPg.querySelector(".picker");
    if (comp && coachPg) coachPg.insertBefore(comp, picker || null);
    var cbar = el("div", "convbar"), lab = el("span", "cvlab", ""), clr = el("button", null, "Clear chat"); clr.type = "button"; cbar.appendChild(lab); cbar.appendChild(clr);
    if (comp) comp.insertBefore(cbar, comp.firstChild);
    function stats(){ var kids = [].slice.call($("thread").querySelectorAll(".msg")); return {n:kids.length}; }
    window.__convoLoad = function(){ var s = stats(); return {n:s.n, level:0}; };
    function paint(){ var s = stats(); lab.textContent = s.n > 1 ? s.n + " messages · kept until you clear" : "Fresh chat"; }
    function save(){
      var out = []; [].slice.call($("thread").querySelectorAll(".msg")).forEach(function(m){ if (m.dataset.greet) return; var tag = m.querySelector(".tag"), body = m.querySelector("span:not(.tag)"); if (!body) return; var t = (body.textContent || "").slice(0, 4000); if (t && !/^(I.m your twin, built from your games|Fresh start\.)/.test(t)) out.push({r:m.classList.contains("me") ? "me" : "coach", t:t, l:tag ? tag.textContent : ""}); });
      put(CK, {m:out.slice(-80), h:history.slice(-12), at:Date.now()}); paint();
    }
    function restore(){ var c = store(CK, null); if (!c || !c.m || !c.m.length) { paint(); return; } c.m.forEach(function(x){ add(x.r, x.t, x.l || undefined); }); history = Array.isArray(c.h) ? c.h : []; paint(); }
    var _ask = ask; ask = async function(){ var r = await _ask.apply(this, arguments); try { save(); } catch (e) {} return r; };

    // ---------- topics: discussed -> focus -> (mastered) deleted
    var KEYS = [[/fork/i, "tag:fork"], [/skewer/i, "tag:skewer"], [/\bpin/i, "tag:pin"], [/back.?rank/i, "tag:back-rank"], [/discover/i, "tag:discovered"], [/hang|loose|unprotect|undefend|what can be taken|blunder|unchecked/i, "coachq:hang"], [/advantage|ahead|evaluat|who is better|assess/i, "coachq:advantage"], [/ignor|threat|prophyl|what does he want/i, "coachq:ignoring"], [/clock|time pressure|tempo|speed|10\+0/i, "drill:tempo"], [/opening|repertoire|develop/i, "drill:opening"], [/draw|resign|verdict|give up|ending|endgame/i, "drill:verdict"]];
    function keyFor(t){ for (var i = 0; i < KEYS.length; i++) if (KEYS[i][0].test(t)) return KEYS[i][1]; return null; }
    function topics(){ var a = store(TK2, []); a.forEach(function(x){ if (!x.st) x.st = "discussed"; if (!x.n) x.n = 1; if (x.k === undefined) x.k = keyFor(x.t); if (!x.h) x.h = []; }); return a; }
    function say(t, ms){ if (window.__avSay) window.__avSay(t, ms || 6000); }
    function focusCount(a){ return a.filter(function(x){ return x.st === "focus"; }).length; }
    function same(a, b){ a = a.toLowerCase(); b = b.toLowerCase(); return a === b || (a.length > 8 && b.indexOf(a) > -1) || (b.length > 8 && a.indexOf(b) > -1); }
    function addTopic(t){
      t = String(t || "").trim().slice(0, 110); if (!t) return; var a = topics(), hit = a.filter(function(x){ return same(x.t, t); })[0];
      if (hit) hit.n++; else a.push({t:t, d:new Date().toISOString().slice(0, 10), st:"discussed", n:1, k:keyFor(t), h:[]});
      // a theme that keeps coming up becomes a focus (two at a time at most)
      a.forEach(function(x){ if (x.st === "discussed" && x.n >= 2 && focusCount(a) < 2) { x.st = "focus"; x.h = []; say("New focus: " + x.t + (x.k ? ". I will track it from your drills." : ". Tell me when you have mastered it."), 7000); } });
      var disc = a.filter(function(x){ return x.st === "discussed"; }); if (disc.length > 10) { var drop = disc[0]; a = a.filter(function(x){ return x !== drop; }); }
      put(TK2, a.slice(-20)); drawTopics();
    }
    function master(t, why){
      var a = topics().filter(function(x){ return x.t !== t.t; }); put(TK2, a); var m = store(MK, []); m.push({t:t.t, d:new Date().toISOString().slice(0, 10)}); put(MK, m.slice(-40));
      say("Mastered: " + t.t + ". Removed to make room. " + (why || ""), 7500); try { award(25, "topic mastered"); fxSet("hot", .8, 5000); confetti && confetti(); } catch (e) {} drawTopics();
    }
    window.__perf = function(key, ok){
      if (!key) return; var a = topics(), changed = false, done = null;
      a.forEach(function(x){ if (x.st !== "focus" || !x.k) return; var kw = x.k.split(":")[1], hit = x.k === key || key.split(":")[1] === kw || (x.k.indexOf("tag:") === 0 && key.indexOf(kw) > -1); if (!hit) return; x.h.push(ok ? 1 : 0); if (x.h.length > 12) x.h.shift(); changed = true; var last = x.h.slice(-10); if (last.length >= 10 && last.reduce(function(s, v){ return s + v; }, 0) >= 8) done = x; });
      if (changed) { put(TK2, a); if (done) master(done, "8 of the last 10 were right."); else drawTopics(); }
    };
    window.__focus = function(){ return topics().filter(function(x){ return x.st === "focus"; }); };
    var _sr = sgRec; sgRec = function(mode, ok, ms){ _sr(mode, ok, ms); try { var km = {tempo:"drill:tempo", opening:"drill:opening", verdict:"drill:verdict", endcall:"drill:verdict", critique:"coachq:advantage", prophy:"coachq:ignoring", prophy2:"coachq:ignoring"}[mode]; if (km) window.__perf(km, !!ok); } catch (e) {} };
    var _os = onSolved; onSolved = function(){ _os.apply(this, arguments); try { var q = P.miss || P.hints ? 0 : 1; (P.cur && P.cur.tags || []).forEach(function(tg){ window.__perf("tag:" + String(tg).toLowerCase(), !!q); }); } catch (e) {} };
    var _ow = onWrong; onWrong = function(){ _ow.apply(this, arguments); try { if (!P.miss || P.miss === 1) (P.cur && P.cur.tags || []).forEach(function(tg){ window.__perf("tag:" + String(tg).toLowerCase(), false); }); } catch (e) {} };
    TOOLS.push({name:"log_topic", description:"Record ONE long-term topic being discussed (a habit, weakness, concept or goal) in under 10 words. Call at most once per reply, only when the theme recurs or he commits to working on it. Topics that recur become his focus; mastered focus topics are deleted.", inputSchema:{type:"object", properties:{topic:{type:"string"}}, required:["topic"]}, execute:function(a){ addTopic(a && a.topic); return {ok:true}; }});
    async function extract(){
      var s = stats(); if (s.n < 4) return "short";
      var text = [].slice.call($("thread").querySelectorAll(".msg")).map(function(m){ return (m.classList.contains("me") ? "ME: " : "COACH: ") + (m.querySelector("span:not(.tag)") || m).textContent; }).join("\n").slice(-7000);
      var sample = null; try { sample = await claude.use("sample"); } catch (e) {} if (!sample) return "nosample";
      try {
        var res = await sample("From this coaching conversation, list up to 4 LONG-TERM topics worth remembering for learning and growth: recurring habits, weaknesses, concepts he is working on, goals. No single-move trivia. Existing topics: " + (topics().map(function(x){ return x.t; }).join("; ") || "none") + ". Reuse the exact wording of an existing topic if it came up again. Reply with ONLY a JSON array of short strings (max 80 characters each), or [] if nothing qualifies.\n\n" + text, {cache:false});
        var m = /\[[\s\S]*\]/.exec(res.text || ""); if (!m) return "none"; var a = JSON.parse(m[0]); if (Array.isArray(a)) a.filter(function(x){ return typeof x === "string"; }).slice(0, 4).forEach(addTopic); return "ok";
      } catch (e) { return "fail"; }
    }
    var armed = false, armT = null;
    clr.addEventListener("click", async function(){
      if (busy) return;
      if (!armed) { armed = true; clr.textContent = "Tap again to clear"; clr.classList.add("arm"); armT = setTimeout(function(){ armed = false; clr.textContent = "Clear chat"; clr.classList.remove("arm"); }, 3500); return; }
      clearTimeout(armT); armed = false; clr.classList.remove("arm"); clr.disabled = true; clr.textContent = "Keeping topics…";
      var r = await extract();
      [].slice.call($("thread").querySelectorAll(".msg")).forEach(function(m){ m.remove(); }); history = []; try { ELOG.length = 0; } catch (e) {}
      try { localStorage.removeItem(CK); } catch (e) {} var f = window.__focus(); var g = add("coach", "Fresh start." + (f.length ? " Current focus: " + f.map(function(x){ return x.t; }).join("; ") + "." : " No focus topic yet.") + " What do you want to work on?", "Twin coach"); if (g && g.parentNode) g.parentNode.dataset.greet = "1";
      clr.disabled = false; clr.textContent = "Clear chat"; save(); try { toast(r === "ok" ? "Cleared. Topics updated." : r === "nosample" || r === "fail" ? "Cleared. Could not update topics this time." : "Cleared."); } catch (e) {}
    });
    // ---------- Me page: topics with their stage
    var topBox = el("div", "topicbox");
    function drawTopics(){
      topBox.textContent = ""; topBox.appendChild(el("h4", null, "Topics: discussed, then focus, then mastered and removed"));
      var a = topics(); if (!a.length) topBox.appendChild(el("div", "src", "Nothing yet. A theme the coach and you return to becomes a focus; a focus measured by your drills is deleted at 8 of 10 right. Add your own below."));
      a.sort(function(x, y){ return (x.st === "focus" ? 0 : 1) - (y.st === "focus" ? 0 : 1); }).forEach(function(x){
        var r = el("div", "tp " + x.st), l = el("div", "tpl"); l.appendChild(el("b", null, x.t)); var prog = x.st === "focus" ? (x.k ? " · " + x.h.slice(-10).reduce(function(s, v){ return s + v; }, 0) + "/" + Math.min(10, x.h.length) + " recent, need 8 of 10" : " · you decide when it is mastered") : " · mentioned " + x.n + "x"; l.appendChild(el("small", null, (x.st === "focus" ? "FOCUS" : "discussed") + prog)); r.appendChild(l);
        var bs = el("div", "tpb");
        if (x.st === "discussed") { var fb = el("button", null, "Focus"); fb.type = "button"; fb.addEventListener("click", function(){ var c = topics(), t = c.filter(function(y){ return y.t === x.t; })[0]; if (t && focusCount(c) < 2) { t.st = "focus"; t.h = []; put(TK2, c); drawTopics(); } else say("Two focus topics at a time. Master or remove one first.", 4500); }); bs.appendChild(fb); }
        if (x.st === "focus") { var mb = el("button", null, "Mastered"); mb.type = "button"; mb.addEventListener("click", function(){ master(x, ""); }); bs.appendChild(mb); }
        var xb = el("button", null, "×"); xb.type = "button"; xb.setAttribute("aria-label", "Remove topic"); xb.addEventListener("click", function(){ put(TK2, topics().filter(function(y){ return y.t !== x.t; })); drawTopics(); }); bs.appendChild(xb); r.appendChild(bs); topBox.appendChild(r);
      });
      var mm = store(MK, []); if (mm.length) topBox.appendChild(el("div", "src", "Mastered and removed so far: " + mm.length));
      var row = el("div", "tpadd"), inp = el("input"); inp.type = "text"; inp.placeholder = "Add a topic to work on"; inp.maxLength = 110; var ab = el("button", null, "Add"); ab.type = "button"; ab.addEventListener("click", function(){ if (inp.value.trim()) { addTopic(inp.value); } }); inp.addEventListener("keydown", function(e){ if (e.key === "Enter") ab.click(); }); row.appendChild(inp); row.appendChild(ab); topBox.appendChild(row);
    }
    setTimeout(function(){ var tsl = $("pgMe") && $("pgMe").querySelector(".tsl"); if (!tsl) return; var pc = [].slice.call(tsl.children).filter(function(c){ return /^\s*Coaching profile/.test(c.textContent); })[0]; if (pc) pc.appendChild(topBox); }, 500);
    drawTopics();
    var _wt = wrapTurn; wrapTurn = function(t){ var r = _wt(t), a = topics(); if (!a.length) return r;
      var f = a.filter(function(x){ return x.st === "focus"; }).map(function(x){ return x.t; }), d = a.filter(function(x){ return x.st === "discussed"; }).map(function(x){ return x.t; });
      var s = "TOPICS (kept across cleared chats). CURRENT FOCUS: " + (f.join("; ") || "none") + (f.length ? ". Steer questions and drills toward the focus, and say when his results show it is improving." : "") + ". DISCUSSED: " + (d.join("; ") || "none") + ". Use log_topic when a long-term theme comes up; mastered focus topics get deleted automatically, so do not keep reviving them."; var i = r.indexOf("]\n"); return i < 0 ? r : r.slice(0, i) + " " + s + r.slice(i); };
    window.__boardHint = function(){ var p = $("seeBoard"); if (!p) { p = el("button", "seeboard", "Board updated · show"); p.id = "seeBoard"; p.type = "button"; p.addEventListener("click", function(){ p.hidden = true; window.__goPage(0); }); document.body.appendChild(p); } p.hidden = false; clearTimeout(p.t); p.t = setTimeout(function(){ p.hidden = true; }, 9000); };
    setTimeout(restore, 300); setInterval(paint, 4000);
  })();

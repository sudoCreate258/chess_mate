  // ================= v89: the Pip ribbon is a carousel of points with back / next. Review: coach notes and the current step. Spar: game notes. Play: today's curriculum =================
  (function(){
    var bn = document.querySelector(".pipbn"), pb = window.__pipbn; if (!bn || !pb) return;
    var txt = bn.querySelector(".pbnt"), inner = bn.querySelector(".pbni"), more = bn.querySelector(".pbnm"); if (!txt || !inner) return;
    function mkb(label, aria){ var b = document.createElement("button"); b.type = "button"; b.className = "pbcar"; b.textContent = label; b.setAttribute("aria-label", aria); return b; }
    var prev = mkb("‹", "Previous point"), next = mkb("›", "Next point");
    bn.insertBefore(prev, txt); bn.insertBefore(next, txt.nextSibling);
    var fresh = null, st = {key:"", sig:"", i:0, pts:[], pause:0, last:0};
    var _say = pb.say; pb.say = function(t){ _say(t); var s = String(t || "").trim(); if (s) fresh = {text:s, t:Date.now()}; st.sig = ""; };
    function sentences(s){
      var a = String(s || "").replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*/g) || []; return a.map(function(x){ return x.trim(); }).filter(function(x){ return x.length > 12; }).slice(0, 8);
    }
    function chunk(t, pre){ var w = String(t).split(/\s+/), out = [], cur = ""; w.forEach(function(x){ if ((cur + " " + x).length > 44 && cur) { out.push(cur); cur = x; } else cur = cur ? cur + " " + x : x; }); if (cur) out.push(cur); return out.map(function(x, i){ return {text:(pre && i === 0 ? pre + " " : "") + x + (out.length > 1 ? " (" + (i + 1) + "/" + out.length + ")" : "")}; }); }
    function lastCoach(){ var all = document.querySelectorAll("#thread .msg.coach"), m = all[all.length - 1]; if (!m || m.dataset.greet) return ""; var sp = m.querySelector("span:not(.tag)"); return sp ? sp.textContent : ""; }
    function ctx(){
      var s = null; try { s = window.__study && window.__study.state(); } catch (e) {}
      if (s && s.live && s.kind && s.kind !== "menu" && s.kind !== "notes") return "study";
      var scr = ""; try { scr = screen; } catch (e) {} if (scr === "puzzles") { try { if (P.cur) return "puzzle"; } catch (e) {} } return scr === "spar" ? "spar" : "play";
    }
    function points(c){
      var out = [];
      if (c === "puzzle") {
        var pb = document.querySelector(".pzbub:not(.rvbub)"), ph = pb && pb.querySelector(".pzbh b"), ps = pb && pb.querySelector(".pzbs");
        if (ph) out.push({text:ph.textContent + ": " + (ps ? ps.textContent : "")});
        var ttl = document.getElementById("pzTitle"), rt = document.getElementById("pzRate"); if (ttl) out.push({text:ttl.textContent.trim() + (rt ? " · " + rt.textContent.trim() : "")});
        var idea = document.getElementById("pzIdea"); if (idea && idea.textContent.trim()) chunk(idea.textContent.trim(), "Idea:").forEach(function(x){ out.push(x); });
      } else if (c === "study") {
        var rb = document.querySelector(".rvbub:not([hidden])"), rh = rb && rb.querySelector(".pzbh b"), rs = rb && rb.querySelector(".pzbs");
        if (rh) out.push({text:rh.textContent + (rs && rs.textContent ? ": " + rs.textContent : "")});
        if (rh && /Game review/.test(rh.textContent)) out.push({text:"Step with the arrows. Red badge = blunder, green star = best move."});
        var q = document.querySelector(".mtq"), cur = document.querySelector(".mtc.cur") || document.querySelector(".mtc:last-child");
        if (q && q.textContent.trim()) out.push({text:q.textContent.trim()});
        if (cur) { var hd = cur.querySelector("b"), sp = cur.querySelector("span"), em = cur.querySelector("em"); if (hd) out.push({text:hd.textContent + (sp ? " · " + sp.textContent : "")}); if (em) chunk(em.textContent.trim()).forEach(function(c){ out.push(c); }); }
        sentences(lastCoach()).forEach(function(x){ chunk(x, "Coach:").forEach(function(c){ out.push(c); }); });
      } else if (c === "spar") {
        var h = []; try { h = pb.hist().slice(-5).reverse(); } catch (e) {} h.forEach(function(x){ chunk(x.text).forEach(function(c){ out.push(c); }); });
        var pn = document.querySelector(".pnotes"); if (pn) pn.innerText.split(/\n+/).map(function(x){ return x.trim(); }).filter(function(x){ return x.length > 12; }).slice(0, 4).forEach(function(x){ chunk(x, "Game:").forEach(function(c){ out.push(c); }); });
        var tip = lastCoach(); if (tip) sentences(tip).slice(0, 3).forEach(function(x){ chunk(x, "Coach:").forEach(function(c){ out.push(c); }); });
      } else {
        var d = new Date().getDay(), O = (window.__curriculum && window.__curriculum.options) || [];
        var fit = O.filter(function(o){ return o.days && o.days.indexOf(d) > -1; }), rest = O.filter(function(o){ return !(o.days && o.days.indexOf(d) > -1); });
        fit.concat(rest).slice(0, 6).forEach(function(o){ out.push({text:o.t + " · " + o.tag, run:o.run}); });
      }
      try { var ST = (window.__stories && window.__stories.list()) || [], nw = ST.filter(function(s){ return s.status === "new"; }).slice(0, 2); if (c !== "study") nw.forEach(function(s){ var t = String(s.text || "").replace(/\s+/g, " "); out.push({text:"Idea for the app: " + (t.length > 70 ? t.slice(0, 67) + "…" : t) + " Tap to review.", run:function(){ var b = document.querySelector(".sgb-sug"); if (b) b.click(); }}); }); } catch (e) {}
      out = out.slice(0, 16);
      if (fresh && Date.now() - fresh.t < 20000 && !out.some(function(o){ return o.text === fresh.text; })) out.unshift({text:fresh.text});
      return out;
    }
    function render(){
      var p = st.pts[st.i]; if (!p) return; var t = p.text.length > 150 ? p.text.slice(0, 147) + "…" : p.text;
      inner.textContent = t; bn.hidden = false; bn.dataset.car = st.pts.length > 1 ? (st.i + 1) + "/" + st.pts.length : "";
      if (more) { more.hidden = false; more.textContent = p.run ? "Start" : "Read"; more.dataset.run = p.run ? "1" : ""; }
      prev.hidden = next.hidden = st.pts.length < 2; st.cur = p;
    }
    function go(d){ if (!st.pts.length) return; st.i = (st.i + d + st.pts.length) % st.pts.length; st.pause = Date.now() + 16000; st.last = Date.now(); render(); }
    prev.addEventListener("click", function(e){ e.stopPropagation(); go(-1); });
    next.addEventListener("click", function(e){ e.stopPropagation(); go(1); });
    if (more) more.addEventListener("click", function(e){ if (more.dataset.run && st.cur && st.cur.run) { e.stopImmediatePropagation(); try { st.cur.run(); } catch (x) {} } }, true);
    function tick(){
      var tray = document.querySelector(".pipacts"); if (tray && !tray.hidden) return;
      var sheet = document.querySelector(".pipsheet"); if (sheet && !sheet.hidden) return;
      var c = ctx(), pts = points(c); if (!pts.length) { prev.hidden = next.hidden = true; return; }
      var sig = c + "|" + pts.map(function(p){ return p.text; }).join("¦");
      if (sig !== st.sig) { var same = st.key === c; var curTxt = st.pts[st.i] && st.pts[st.i].text; st.sig = sig; st.key = c; st.pts = pts; var k = pts.findIndex(function(p){ return p.text === curTxt; });
        st.i = (fresh && Date.now() - fresh.t < 20000 && pts[0].text === fresh.text) ? 0 : (same && k > -1 ? k : 0); st.last = Date.now(); render(); return; }
      if (Date.now() > st.pause && Date.now() - st.last > 7000 && pts.length > 1) { st.i = (st.i + 1) % pts.length; st.last = Date.now(); render(); }
      else if (bn.hidden) render(); else if (inner.textContent !== (st.pts[st.i] || {}).text && Date.now() - st.last > 600) render();
    }
    setInterval(tick, 500); tick();
    window.__pipcar = {go:go, state:function(){ return st; }};
  })();

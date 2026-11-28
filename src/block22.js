  // ================= v24: fitted board, stacked Me pages, time tint, usage, weekly rhythm =================
  (function(){
    var $ = $id, dayK = window.__reps.dayK, repsLoad = window.__reps.load;
    // ---- fit the board to the space: biggest board that still leaves the panel its minimum
    var pf = document.querySelector(".pfront"), bw = pf.querySelector(".bwrap"), pw = pf.querySelector(".pwrap"), PMIN = 140;
    function fit(){
      if (!pf.clientHeight || document.querySelector(".ppanel.sightopen") && false) return;
      var kids = [].filter.call(pf.children, function(k){ return k !== pw && k.offsetParent !== null; }), g = 6;
      var w0 = Math.min(pf.clientWidth, 620); bw.style.width = w0 + "px";
      var total = kids.reduce(function(a, k){ return a + k.offsetHeight; }, 0) + PMIN + g * kids.length;
      var excess = total - pf.clientHeight; var w = Math.max(190, Math.min(w0, w0 - excess)); bw.style.width = Math.round(w) + "px";
      var h = pw.getBoundingClientRect().height; setTall(h >= 292 || (tall && h >= 270));
    }
    var tall = false, cs = document.querySelector(".pcoach"), panel = document.querySelector(".ppanel");
    function setTall(on){ if (on === tall) return; tall = on; if (on) { pw.insertBefore(cs, panel); pw.classList.add("tall"); } else { pw.classList.remove("tall"); panel.insertBefore(cs, $("sight").nextSibling); } }
    window.addEventListener("resize", fit); setInterval(fit, 700); new MutationObserver(fit).observe(pf, {childList:true, subtree:false, attributes:true, attributeFilter:["hidden"]}); setTimeout(fit, 50); fit();
    // ---- time-of-day tint
    var tod = ce("div"); tod.id = "tod"; tod.setAttribute("aria-hidden", "true"); document.body.appendChild(tod);
    function todSet(){ var h = new Date().getHours(); document.body.setAttribute("data-tod", h >= 5 && h < 9 ? "dawn" : h >= 9 && h < 17 ? "day" : h >= 17 && h < 21 ? "dusk" : "night"); }
    todSet(); setInterval(todSet, 60000);
    var tintOff = false; try { tintOff = localStorage.getItem("twincoach-tint") === "off"; } catch (e) {} if (tintOff) document.body.setAttribute("data-tint", "off");
    // ---- usage tracker
    var UK = "twincoach-usage", U = {d:{}, h:{}}; try { U = JSON.parse(localStorage.getItem(UK) || "null") || U; } catch (e) {} U.d = U.d || {}; U.h = U.h || {};
    function saveU(){ try { localStorage.setItem(UK, JSON.stringify(U)); } catch (e) {} }
    var lastIn = Date.now(), tick = 0, SECT = ["play", "coach", "me"], pager = document.querySelector(".pager");
    ["pointerdown", "keydown", "touchstart", "wheel", "pointermove"].forEach(function(ev){ document.addEventListener(ev, function(){ lastIn = Date.now(); }, {passive:true, capture:true}); });
    setInterval(function(){
      if (document.visibilityState !== "visible" || Date.now() - lastIn > 90000) return;
      var idx = Math.max(0, Math.min(2, Math.round(pager.scrollLeft / Math.max(1, pager.clientWidth)))), k = dayK(), d = U.d[k] || (U.d[k] = {s:0, p:{}, m:{}});
      d.s += 5; d.p[SECT[idx]] = (d.p[SECT[idx]] || 0) + 5; if (idx === 0) d.m[screen] = (d.m[screen] || 0) + 5;
      var hr = new Date().getHours(); U.h[hr] = (U.h[hr] || 0) + 5; if (++tick % 3 === 0) { saveU(); drawUsage(); }
    }, 5000);
    document.addEventListener("visibilitychange", function(){ if (document.visibilityState === "hidden") saveU(); });
    function fmt(s){ var m = Math.round(s / 60); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60) + " min"; }
    function lastDays(n){ var out = []; for (var i = n - 1; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); out.push({date:d, rec:U.d[dayK(d)] || {s:0, p:{}, m:{}}}); } return out; }
    window.usageBrief = function(){
      var wk = lastDays(7), tot = wk.reduce(function(a, x){ return a + x.rec.s; }, 0), act = wk.filter(function(x){ return x.rec.s > 0; }).length, today = wk[6].rec.s;
      var hrs = Object.keys(U.h).sort(function(a, b){ return U.h[b] - U.h[a]; })[0];
      return "USAGE (time he has had this page open and active): today " + fmt(today) + ", last 7 days " + fmt(tot) + " over " + act + " days" + (hrs != null ? ", most active around " + hrs + ":00" : "") + ". TODAY per his own weekly schedule: " + RHY[new Date().getDay()][1] + ".";
    };
    var RHY = [["Sun", "full rest day"], ["Mon", "peak chess day, long careful sessions"], ["Tue", "rapid games (10+5 or 15+10)"], ["Wed", "tactical puzzles"], ["Thu", "positional study"], ["Fri", "annotate a game, engine only to repair"], ["Sat", "rapid games (10+5 or 15+10)"]];
    // ---- cards
    var me = $("pgMe"), tsl = me.querySelector(".tsl");
    var sU = ce("div", "ts"), uc = ce("div", "card pcard"); uc.id = "useBox"; sU.appendChild(uc);
    var sW = ce("div", "ts"), wc = ce("div", "card pcard"); wc.id = "wkBox"; sW.appendChild(wc);
    tsl.appendChild(sU); tsl.appendChild(sW);
    function drawUsage(){
      uc.textContent = ""; uc.appendChild(ce("h2", "", "Time on the app"));
      var wk = lastDays(7), tot = wk.reduce(function(a, x){ return a + x.rec.s; }, 0), act = wk.filter(function(x){ return x.rec.s > 0; }).length;
      var r3 = ce("div", "trow3"); [["Today", fmt(wk[6].rec.s)], ["7 days", fmt(tot)], ["Per active day", act ? fmt(tot / act) : "0 min"]].forEach(function(x){ var d = ce("div"); d.appendChild(ce("span", "", x[0])); d.appendChild(ce("b", "", x[1])); r3.appendChild(d); }); uc.appendChild(r3);
      var mx = Math.max(60, Math.max.apply(null, wk.map(function(x){ return x.rec.s; }))), bars = ce("div", "tmini"); wk.forEach(function(x){ var i = ce("i"); i.style.height = Math.max(2, Math.round(44 * x.rec.s / mx)) + "px"; i.title = fmt(x.rec.s); bars.appendChild(i); }); uc.appendChild(bars);
      var lab = ce("div", "tlab d"); wk.forEach(function(x){ lab.appendChild(ce("span", "", RHY[x.date.getDay()][0].charAt(0))); }); uc.appendChild(lab);
      var hm = Math.max(1, Math.max.apply(null, [0].concat(Object.keys(U.h).map(function(k){ return U.h[k]; })))), hb = ce("div", "tmini"), top = -1, topv = 0;
      for (var h = 0; h < 24; h++) { var v = U.h[h] || 0, i2 = ce("i"); i2.style.height = Math.max(2, Math.round(44 * v / hm)) + "px"; if (v > topv) { topv = v; top = h; } hb.appendChild(i2); }
      if (top > -1) hb.children[top].className = "mx"; uc.appendChild(hb); var l2 = ce("div", "tlab"); ["12a", "6a", "12p", "6p", "11p"].forEach(function(t){ l2.appendChild(ce("span", "", t)); }); uc.appendChild(l2);
      var td = wk[6].rec, parts = ["play", "coach", "me"].map(function(k){ return k + " " + fmt(td.p[k] || 0); }).join(" · ");
      uc.appendChild(ce("p", "src", "Top: last 7 days. Bottom: when you use it, by hour" + (top > -1 ? ", busiest around " + (top % 12 || 12) + (top < 12 ? " am" : " pm") : "") + ". Today by section: " + parts + ". Counts only while the page is open and you touch it; stored on this device."));
      fitCards();
    }
    function drawWeek(){
      wc.textContent = ""; wc.appendChild(ce("h2", "", "Weekly rhythm")); var t = new Date().getDay();
      [1, 2, 3, 4, 5, 6, 0].forEach(function(d){ var r = ce("div", "wk" + (d === t ? " today" : "")); r.appendChild(ce("b", "", RHY[d][0])); r.appendChild(ce("span", "", RHY[d][1])); wc.appendChild(r); });
      var b = ce("button", "", (document.body.getAttribute("data-tint") === "off" ? "Turn on" : "Turn off") + " time-of-day tint"); b.type = "button"; b.style.cssText = "margin-top:8px;font:500 12.5px var(--font-b);padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--fg);cursor:pointer";
      b.addEventListener("click", function(){ var off = document.body.getAttribute("data-tint") === "off"; if (off) document.body.removeAttribute("data-tint"); else document.body.setAttribute("data-tint", "off"); try { localStorage.setItem("twincoach-tint", off ? "on" : "off"); } catch (e) {} drawWeek(); });
      wc.appendChild(b); wc.appendChild(ce("p", "src", "From your own weekly schedule. The tint warms the screen at dawn and dusk and dims it at night (9 pm to 5 am)."));
      fitCards();
    }
    function fitCards(){ [].forEach.call(tsl.querySelectorAll(".ts>.card,.ts>.sp"), function(c){ c.style.zoom = 1; for (var z = 1; z > .62 && c.scrollHeight > c.clientHeight + 1; z -= .04) c.style.zoom = z; }); }
    // theme grid: two columns now that cards are wide
    var thBox = $("thBox"); var _dt = null;
    function regroup(){ if (!thBox || thBox.querySelector(".tgrid")) return; var rows = [].slice.call(thBox.querySelectorAll(".throw")); if (!rows.length) return; var g = ce("div", "tgrid"); rows.forEach(function(r){ g.appendChild(r); }); thBox.appendChild(g); }
    new MutationObserver(function(){ regroup(); setTimeout(fitCards, 30); }).observe(thBox, {childList:true}); regroup();
    new MutationObserver(function(){ setTimeout(fitCards, 30); }).observe($("goalBox"), {childList:true});
    // groups chips: add Time, remap games
    var grp = me.querySelector(".mgroups"), tb = ce("button", "", "Time"); tb.type = "button"; grp.appendChild(tb);
    function pageW(){ return tsl.clientWidth + 10; }
    tb.addEventListener("click", function(){ tsl.scrollTo({left: pageW() * 5, behavior:"smooth"}); });
    var btns = [].slice.call(grp.children);
    function mk2(){ var i = Math.round(tsl.scrollLeft / pageW()), k = i >= 5 ? 4 : Math.min(3, i); btns.forEach(function(b, j){ b.setAttribute("aria-current", j === k ? "true" : "false"); }); }
    tsl.addEventListener("scroll", mk2); mk2();
    drawUsage(); drawWeek(); setTimeout(fitCards, 100); setInterval(fitCards, 4000); window.addEventListener("resize", fitCards);
    pager.addEventListener("scroll", function(){ clearTimeout(fitCards.t); fitCards.t = setTimeout(fitCards, 200); });
  })();

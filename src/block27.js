  // ================= v34: one Me page, board colours fixed, packs read from the app's database =================
  (function(){
    var $ = $id, me = $("pgMe"), tsl = me && me.querySelector(".tsl");
    if (tsl) {
      var kids = [].slice.call(tsl.children);
      // order: you, coaching school, rewards, level, goals, theme school, then the stats
      if (kids.length >= 6) { var order = [kids[0], kids[5], kids[1], kids[2], kids[3], kids[4]].concat(kids.slice(6)); order.forEach(function(k){ tsl.appendChild(k); }); }
      var old = me.querySelector(".mgroups"), g = ce("div", "mgroups"), kk = [].slice.call(tsl.children);
      [["You", 0], ["School", 1], ["Rewards", 2], ["Level", 3], ["Themes", 5], ["Games", 6], ["Time", kk.length - 2]].forEach(function(d){
        var b = ce("button", "", d[0]); b.type = "button"; b.addEventListener("click", function(){ var t = tsl.children[Math.min(d[1], tsl.children.length - 1)]; if (t) tsl.scrollTo({top:t.offsetTop - tsl.offsetTop, behavior:"smooth"}); }); g.appendChild(b);
      });
      if (old) old.parentNode.replaceChild(g, old);
      function mark(){ var y = tsl.scrollTop + tsl.offsetTop + 8, k = 0, ts = [].slice.call(tsl.children), want = [0, 1, 2, 3, 5, 6, ts.length - 2], bs = [].slice.call(g.children); want.forEach(function(w, i){ if (ts[w] && ts[w].offsetTop <= y) k = i; }); bs.forEach(function(b, j){ b.setAttribute("aria-current", j === k ? "true" : "false"); }); }
      tsl.addEventListener("scroll", mark); mark();
      var md = me.querySelector(".mdots"); if (md) md.hidden = true;
    }
    // ---- scouting packs stored in the app's database: no manual loading
    (async function(){
      try {
        if (!window.claude || !claude.use || !window.__scout) return; var db = await claude.use("db"); if (!db) return;
        var snap = await db.collection("scout").get(), arr = [];
        snap.docs.forEach(function(d){ try { var x = d.data(); if (x && x.json) arr.push(JSON.parse(x.json)); } catch (e) {} });
        if (!arr.length) return;
        var have = window.__scout.pack(), list = have ? have.opponents.slice() : [], keys = {}; list.forEach(function(x){ keys[x.source + ":" + x.name] = 1; });
        var add = arr.filter(function(x){ return !keys[x.source + ":" + x.name]; }); if (!add.length) return;
        window.__scout.install({generated:"db", opponents:list.concat(add)}, false);
      } catch (e) {}
    })();
  })();

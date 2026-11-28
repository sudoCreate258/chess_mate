  // ================= v101: coach inbox: games the coach session writes to the shared db are pulled into the twin on load and from the Data section =================
  (function(){
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var AK = "twincoach-added";
    function pull(say){
      try { window.claude.use("db").then(function(db){
        if (!db) { say && say("Coach inbox is not available in this view."); return; }
        return db.doc("import/queue").get().then(function(d){
          var v = d && (d.data ? d.data() : d), rows = [];
          try { rows = typeof v.json === "string" ? JSON.parse(v.json) : (v.rows || []); } catch (e) {}
          if (!rows.length) { say && say("Coach inbox is empty."); return; }
          var cur = lj(AK, []), h = {}; cur.forEach(function(g){ h[g[0]] = 1; }); rows.forEach(function(g){ if (!h[g[0]]) { cur.push(g); h[g[0]] = 1; } });
          sj(AK, cur.slice(-3000)); var n = window.__data.add(rows);
          say && say("Coach inbox: " + n + " new game" + (n === 1 ? "" : "s") + " added, " + (rows.length - n) + " already in. " + GAMES.length + " in your twin.");
        });
      }).catch(function(e){ say && say("Coach inbox failed: " + ((e && (e.code || e.message)) || "unknown")); }); } catch (e) {}
    }
    setTimeout(function(){ pull(null); }, 2500);
    setInterval(function(){
      var S = window.__study && window.__study.state(); if (!S || !S.live || S.kind !== "menu") return; var d = document.querySelector(".mtx2 .mtdata"); if (!d || d.querySelector(".mtpull")) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "mtb mtpull"; b.textContent = "Pull from coach"; var s = d.querySelector(".mtst");
      b.addEventListener("click", function(){ pull(function(t){ if (s) s.textContent = t; }); }); d.insertBefore(b, s);
    }, 500);
    window.__inbox = {pull:pull};
  })();

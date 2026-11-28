  // ================= v94: Data tools in the Study menu: export everything as text to copy, sync it so the coach session can read it, add games by pasting PGN =================
  (function(){
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var AK = "twincoach-added";
    function hash(s){ var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
    function legal(sans){ try { var t = new Chess(); return sans.split(" ").every(function(m){ return !!t.move(m, {sloppy:true}); }); } catch (e) { return false; } }
    function addRows(rows){ var have = {}; GAMES.forEach(function(g){ have[g[0]] = 1; }); var n = 0; rows.slice().reverse().forEach(function(r){ if (!have[r[0]]) { GAMES.unshift(r); have[r[0]] = 1; n++; } }); GAMES.sort(function(a, b){ return a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0; }); return n; }
    try { addRows(lj(AK, [])); } catch (e) {}
    function parsePgns(text, me){
      var chunks = String(text).split(/\n\s*\n(?=\s*\[Event|\s*\[Site|\s*\[Date)|(?=\[Event )/).filter(function(c){ return /\[White /.test(c) || /\d\.\s*\S/.test(c); }), out = [], bad = 0;
      if (chunks.length === 1 && (String(text).match(/\[White /g) || []).length > 1) chunks = String(text).split(/(?=\[Event |\[Site )/).filter(function(c){ return /\[White /.test(c); });
      chunks.forEach(function(c){
        function H(n){ var m = c.match(new RegExp("\\[" + n + " \"([^\"]*)\"\\]")); return m ? m[1] : ""; }
        var mt = c.replace(/\[[^\]]*\]/g, " ").replace(/\{[^}]*\}/g, " ").replace(/\([^)]*\)/g, " ").replace(/\$\d+/g, " ").replace(/\b(1-0|0-1|1\/2-1\/2|\*)\s*$/, " ");
        var sans = mt.replace(/\d+\.(\.\.)?/g, " ").replace(/\s+/g, " ").trim(); if (!sans || !legal(sans)) { bad++; return; }
        var w = H("White"), b = H("Black"), res = H("Result"); var rx = new RegExp(String(me || "amirdalv13").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); var mine = rx.test(w) ? "W" : (rx.test(b) ? "B" : "W");
        var won = (res === "1-0" && mine === "W") || (res === "0-1" && mine === "B"), draw = res === "1/2-1/2", out3 = draw ? "D" : (res === "*" || !res ? "L" : (won ? "W" : "L"));
        var term = (H("Termination").match(/by (\w+)|game (\w+)|(checkmate|resign\w*|abandon\w*|time\w*)/i) || [])[0] || (res === "*" ? "unfinished" : "");
        var date = (H("Date") || "2026.01.01").replace(/-/g, "."), opp = mine === "W" ? b : w, oe = parseInt(mine === "W" ? H("BlackElo") : H("WhiteElo"), 10) || 0, me = parseInt(mine === "W" ? H("WhiteElo") : H("BlackElo"), 10) || 0;
        out.push(["a" + hash(date + w + b + sans.length), date, mine, out3, /checkmate/i.test(term) || /#$/.test(sans) ? "checkmate" : term.toLowerCase(), H("TimeControl") === "900+10" ? "15+10" : H("TimeControl"), H("Opening") || "", oe, me, 0, 0, 0, sans, opp]);
      });
      return {rows:out, bad:bad};
    }
    function snapshot(){
      var keys = ["twincoach-ingames", "twincoach-spars", "twincoach-gpz", "twincoach-seq", "twincoach-rv", "twincoach-pz", "twincoach-added", "twincoach-concepts", "twincoach-mp", "twincoach-ga"], o = {t:new Date().toISOString(), v:94, games:GAMES.length};
      keys.forEach(function(k){ var v = lj(k, null); if (v != null) o[k.replace("twincoach-", "")] = v; });
      try { o.pzsum = {rating:P.store.rating, streak:P.store.streak, solved:P.store.solved, tried:P.store.tried, misses:P.store.misses.length}; } catch (e) {}
      o.latest = GAMES.slice(0, 12).map(function(g){ return {id:g[0], date:g[1], col:g[2], res:g[3], term:g[4], opening:g[6], opp:g[7], me:g[8], opp_name:g[13] || "", moves:g[12]}; });
      return o;
    }
    function section(ex){
      var d = el("div", "mtsec mtdata"); d.appendChild(el("b", "", "Data: export, sync, add games")); d.appendChild(el("small", "", "Export gives text you can copy. Sync saves a copy the coach session can read. Add games takes pasted PGN."));
      var ta = el("textarea", "mtta"); ta.rows = 4; ta.placeholder = "Paste one or more PGNs here, then tap Add games. Exported text appears here too."; d.appendChild(ta);
      var st = el("small", "mtst", ""); 
      function btn(l, fn, cls){ var b = el("button", "mtb" + (cls ? " " + cls : ""), l); b.type = "button"; b.addEventListener("click", fn); d.appendChild(b); return b; }
      btn("Export my data", function(){ ta.value = JSON.stringify(snapshot()); ta.select(); st.textContent = Math.round(ta.value.length / 1024) + " KB ready. Tap Copy."; });
      btn("Copy", function(){ var v = ta.value; if (!v) { st.textContent = "Nothing to copy yet."; return; } var done = function(){ st.textContent = "Copied."; }; try { navigator.clipboard.writeText(v).then(done, function(){ ta.select(); document.execCommand("copy"); done(); }); } catch (e) { try { ta.select(); document.execCommand("copy"); done(); } catch (x) { st.textContent = "Select the text and copy it by hand."; } } });
      btn("Sync to coach", function(){
        st.textContent = "Syncing…";
        try { window.claude.use("db").then(function(db){ if (!db) { st.textContent = "Sync is not available in this view. Use Export and Copy."; return; } return db.doc("export/latest").set({t:new Date().toISOString(), json:JSON.stringify(snapshot())}).then(function(){ st.textContent = "Synced " + new Date().toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}) + ". The coach session can read it now."; }); }).catch(function(e){ st.textContent = "Sync failed: " + ((e && (e.code || e.message)) || "unknown") + ". Use Export and Copy."; }); } catch (e) { st.textContent = "Sync is not available here. Use Export and Copy."; }
      }, "go");
      btn("Add games", function(){ var r = parsePgns(ta.value, "amirdalv13"); if (!r.rows.length) { st.textContent = "No readable game found" + (r.bad ? " (" + r.bad + " had an illegal move)." : "."); return; } var list = lj(AK, []), have = {}; list.forEach(function(g){ have[g[0]] = 1; }); r.rows.forEach(function(g){ if (!have[g[0]]) list.push(g); }); sj(AK, list.slice(-200)); var n = addRows(r.rows); st.textContent = "Added " + n + " new game" + (n === 1 ? "" : "s") + (r.bad ? ", skipped " + r.bad : "") + ". Open Review a game to see " + (n === 1 ? "it" : "them") + "."; ta.value = ""; try { window.__study.menu(); } catch (e) {} }, "go");
      d.appendChild(st); ex.appendChild(d);
    }
    setInterval(function(){
      var S = window.__study && window.__study.state(); if (!S || !S.live || S.kind !== "menu") return; var ex = document.querySelector(".mtx2"); if (ex && ex.querySelector(".mtsec") && !ex.querySelector(".mtdata")) section(ex);
    }, 500);
    window.__data = {snapshot:snapshot, parse:parsePgns, add:addRows};
  })();

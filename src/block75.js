  // ================= v100: PGN import: file or paste, preview, add a subset first, then bulk =================
  (function(){
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
    var AK = "twincoach-added", UK = "twincoach-user";
    function guessUser(text){
      var saved = lj(UK, ""); if (saved) return saved; var cnt = {}, m, re = /\[(?:White|Black) "([^"]+)"\]/g;
      while ((m = re.exec(text))) cnt[m[1]] = (cnt[m[1]] || 0) + 1;
      var best = "", n = 0; Object.keys(cnt).forEach(function(k){ if (cnt[k] > n) { n = cnt[k]; best = k; } });
      return n >= 2 ? best : "amirdalv13";
    }
    function build(host){
      var d = el("div", "mtsec mtimp"); d.appendChild(el("b", "", "Import games from PGN"));
      d.appendChild(el("small", "", "Pick a .pgn file or paste text. You see a preview first. Add a few to check they look right, then add the rest."));
      var row = el("div", "mtrow"), fi = el("input"); fi.type = "file"; fi.accept = ".pgn,.txt,text/plain"; fi.multiple = true; row.appendChild(fi); d.appendChild(row);
      var ur = el("div", "mtrow"); ur.appendChild(el("small", "", "Your username in the PGN: ")); var un = el("input", "mtun"); un.type = "text"; un.value = lj(UK, "") || "amirdalv13"; ur.appendChild(un); d.appendChild(ur);
      var ta = el("textarea", "mtta"); ta.rows = 3; ta.placeholder = "…or paste PGN text here"; d.appendChild(ta);
      var go = el("button", "mtb go", "Preview"); go.type = "button"; d.appendChild(go);
      var st = el("small", "mtst", ""), list = el("div", "mtil"), bar = el("div", "mtrow"); d.appendChild(st); d.appendChild(bar); d.appendChild(list);
      var rows = [], sel = [], have = {};
      function bt(l, fn, c){ var b = el("button", "mtb" + (c ? " " + c : ""), l); b.type = "button"; b.addEventListener("click", fn); bar.appendChild(b); return b; }
      function count(){ return sel.filter(Boolean).length; }
      function draw(){
        list.textContent = ""; bar.textContent = ""; if (!rows.length) return;
        var neu = rows.filter(function(r, i){ return !have[r[0]]; }).length;
        function pick(n){ var k = 0; sel = rows.map(function(r){ if (have[r[0]]) return false; if (n === 0 || k < n) { k++; return true; } return false; }); draw(); }
        bt("Newest 5", function(){ pick(5); }); bt("Newest 10", function(){ pick(10); }); bt("All new (" + neu + ")", function(){ pick(0); }); bt("None", function(){ sel = rows.map(function(){ return false; }); draw(); });
        bt("Add " + count() + " selected", add, "go");
        rows.slice(0, 60).forEach(function(r, i){
          var l = el("label", "mtir"), c = el("input"); c.type = "checkbox"; c.checked = !!sel[i]; c.disabled = !!have[r[0]]; c.addEventListener("change", function(){ sel[i] = c.checked; draw(); });
          l.appendChild(c); l.appendChild(el("span", "", r[1] + " · " + ({W:"Won", L:"Lost", D:"Draw"}[r[3]] || r[3]) + " vs " + r[13] + (r[6] ? " · " + r[6] : "") + (have[r[0]] ? " · already in" : ""))); list.appendChild(l);
        });
        if (rows.length > 60) list.appendChild(el("small", "", "Showing the newest 60 of " + rows.length + ". Use All new to add every one."));
      }
      function run(text){
        if (!String(text).trim()) { st.textContent = "Nothing to read yet."; return; }
        var u = un.value.trim() || guessUser(text); if (!un.value.trim()) un.value = u;
        var r; try { r = window.__data.parse(text, u); } catch (e) { st.textContent = "Could not read that: " + e.message; return; }
        have = {}; GAMES.forEach(function(g){ have[g[0]] = 1; }); rows = r.rows.sort(function(a, b){ return a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0; });
        var dup = rows.filter(function(x){ return have[x[0]]; }).length;
        st.textContent = "Read " + rows.length + " game" + (rows.length === 1 ? "" : "s") + ", " + dup + " already in" + (r.bad ? ", " + r.bad + " skipped (illegal or unreadable moves)" : "") + ". Newest 5 are ticked. Check them, then Add.";
        var k = 0; sel = rows.map(function(x){ if (have[x[0]]) return false; return k++ < 5; }); draw();
      }
      function add(){
        var pickd = rows.filter(function(r, i){ return sel[i]; }); if (!pickd.length) { st.textContent = "Tick at least one game."; return; }
        var u = un.value.trim(); if (u) sj(UK, u);
        var cur = lj(AK, []), h = {}; cur.forEach(function(g){ h[g[0]] = 1; }); pickd.forEach(function(g){ if (!h[g[0]]) cur.push(g); });
        var ok = sj(AK, cur.slice(-3000)); var n = window.__data.add(pickd);
        st.textContent = (ok ? "Added " : "Added to this session only (storage full): ") + n + " game" + (n === 1 ? "" : "s") + ". " + GAMES.length + " in your twin now. " + (rows.length > pickd.length ? "Tick more or tap All new to bulk add." : "Open Review a game to use them.");
        have = {}; GAMES.forEach(function(g){ have[g[0]] = 1; }); sel = rows.map(function(){ return false; }); draw();
      }
      go.addEventListener("click", function(){ run(ta.value); });
      fi.addEventListener("change", function(){
        var fs = [].slice.call(fi.files || []); if (!fs.length) return; st.textContent = "Reading " + fs.length + " file" + (fs.length === 1 ? "" : "s") + "…"; var out = [], left = fs.length;
        fs.forEach(function(f, i){ var rd = new FileReader(); rd.onload = function(){ out[i] = String(rd.result); if (!--left) { ta.value = ""; run(out.join("\n\n")); } }; rd.onerror = function(){ out[i] = ""; if (!--left) run(out.join("\n\n")); }; rd.readAsText(f); });
      });
      host.parentNode.insertBefore(d, host.nextSibling);
    }
    setInterval(function(){
      var S = window.__study && window.__study.state(); if (!S || !S.live || S.kind !== "menu") return; var dt = document.querySelector(".mtx2 .mtdata"); if (dt && !document.querySelector(".mtimp")) build(dt);
    }, 500);
  })();

  // ================= v108: Drill now lives on the Play page's Train tab, under the board, with today's targets =================
  (function(){
    var wu = document.querySelector(".wubar"), host = wu && wu.parentNode; if (!host) return;
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var DAYS = ["Sunday · rest", "Monday · peak day", "Tuesday · rapid games", "Wednesday · puzzles", "Thursday · positional", "Friday · annotation", "Saturday · rapid games"];
    var bar = document.createElement("div"); bar.className = "tdrill"; bar.hidden = true; host.insertBefore(bar, wu.nextSibling);
    function stat(m){ var d = (SG.store && SG.store.d && SG.store.d[m]); return d && d.n ? d.ok + "/" + d.n : "new"; }
    function btn(label, sub, fn){ var b = document.createElement("button"); b.type = "button"; b.className = "tdb"; var a = document.createElement("b"); a.textContent = label; var s = document.createElement("small"); s.textContent = sub; b.appendChild(a); b.appendChild(s); b.addEventListener("click", fn); return b; }
    function draw(){
      try {
        bar.innerHTML = ""; var day = new Date().getDay();
        var h = document.createElement("div"); h.className = "tdh"; var t = document.createElement("b"); t.textContent = "Drill now"; var s = document.createElement("span"); s.textContent = DAYS[day]; h.appendChild(t); h.appendChild(s); bar.appendChild(h);
        var g = document.createElement("div"); g.className = "tdg";
        g.appendChild(btn("Queen scan", "his checks and captures · " + stat("queenscan"), function(){ sightGo("queenscan"); }));
        g.appendChild(btn("Prophylaxis", "what does he want? · " + stat("prophy"), function(){ sightGo("prophy"); }));
        g.appendChild(btn("Find the square", "board in your head · " + stat("find"), function(){ sightGo("find"); }));
        g.appendChild(btn("Missed puzzles", "no hints", function(){ puzGo("your-blunder"); }));
        bar.appendChild(g);
        var tg = window.__tgt && window.__tgt.T[day];
        if (tg) {
          var key = "twincoach-tgt-" + window.__tgt.dk(), done = lj(key, []);
          var lab = document.createElement("div"); lab.className = "tdl"; lab.textContent = "Today's targets"; bar.appendChild(lab);
          tg.forEach(function(it, i){
            var row = document.createElement("div"); row.className = "tdr" + (done.indexOf(i) > -1 ? " done" : "");
            var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = done.indexOf(i) > -1; cb.setAttribute("aria-label", "Done: " + it[0]);
            cb.addEventListener("change", function(){ var a = lj(key, []), k = a.indexOf(i); if (cb.checked && k < 0) { a.push(i); try { award(10, "stats target done"); } catch (e) {} } if (!cb.checked && k > -1) a.splice(k, 1); sj(key, a); row.className = "tdr" + (cb.checked ? " done" : ""); });
            var tx = document.createElement("div"); tx.className = "tdt"; tx.textContent = it[0]; var sm = document.createElement("small"); sm.textContent = it[1]; tx.appendChild(sm);
            row.appendChild(cb); row.appendChild(tx);
            if (it[2]) { var go = document.createElement("button"); go.type = "button"; go.textContent = "Start"; go.addEventListener("click", it[2]); row.appendChild(go); }
            bar.appendChild(row);
          });
        }
      } catch (e) {}
    }
    var sgEl = document.getElementById("sight");
    function dock(){ try { if (sgEl && !sgEl.hidden && sgEl.parentNode !== host) host.insertBefore(sgEl, wu.nextSibling); host.classList.toggle("sightdock", !!(sgEl && !sgEl.hidden)); } catch (e) {} }
    function sync(){ dock(); var on = screen === "train" && (!document.getElementById("sight") || document.getElementById("sight").hidden); if (bar.hidden === on) { bar.hidden = !on; if (on) draw(); } }
    var _ss = setScreen; setScreen = function(n){ var r = _ss.apply(this, arguments); sync(); return r; };
    // dock in the same task the drill opens or closes, so the board is where it ends up before the first frame
    // (sightGo calls openSight by name, then scrollIntoView: the dock must already be in place)
    var _os = openSight; openSight = function(){ var r = _os.apply(this, arguments); sync(); return r; };
    var _cs = closeSight; closeSight = function(){ var r = _cs.apply(this, arguments); sync(); return r; };
    // other paths keep the original references (the Exit button's listener): catch them before paint too
    try { if (sgEl) new MutationObserver(sync).observe(sgEl, {attributes:true, attributeFilter:["hidden"]}); } catch (e) {}
    var tk = 0; setInterval(function(){ sync(); tk++; if (tk % 6 === 0 && !bar.hidden && !bar.contains(document.activeElement)) draw(); }, 700);
    sync();
  })();

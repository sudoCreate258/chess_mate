  // ================= v29: opponent scouting pack, bullies and victims, play-it-out =================
  (function(){
    var $ = $id, SK = "twincoach-scout", SC = window.__SCOUT = {}, PACK = null;
    function esc(t){ return String(t == null ? "" : t); }
    // ---- load a pack file produced by fetch_opponents.py
    var vsRowEl = $("vs"), fileIn = document.createElement("input"); fileIn.type = "file"; fileIn.accept = "application/json,.json"; fileIn.hidden = true;
    var loadBtn = document.createElement("button"); loadBtn.type = "button"; loadBtn.id = "scoutLoad"; loadBtn.textContent = "Load opponent pack";
    var clrBtn = document.createElement("button"); clrBtn.type = "button"; clrBtn.id = "scoutClear"; clrBtn.textContent = "Clear scouting"; clrBtn.hidden = true;
    var info = document.createElement("div"); info.className = "scinfo"; info.id = "scoutInfo"; info.hidden = true;
    vsRowEl.appendChild(loadBtn); vsRowEl.appendChild(clrBtn); vsRowEl.appendChild(fileIn); vsRowEl.appendChild(info);
    loadBtn.addEventListener("click", function(){ fileIn.click(); });
    fileIn.addEventListener("change", function(){
      var f = fileIn.files && fileIn.files[0]; if (!f) return;
      var rd = new FileReader(); rd.onload = function(){ try { var j = JSON.parse(rd.result); if (!j.opponents || !j.opponents.length) throw 0; install(j, true); toast("Scouted " + j.opponents.length + " opponents"); } catch (e) { toast("That is not an opponent pack"); } }; rd.readAsText(f); fileIn.value = "";
    });
    clrBtn.addEventListener("click", function(){ try { localStorage.removeItem(SK); } catch (e) {} location.reload(); });
    // ---- books from lines: moves by one colour only, keyed like the other books
    function addLines(table, lines, pickColour){
      lines.forEach(function(L){
        var col = pickColour(L), c = new Chess(), toks = (L.m || "").split(/\s+/).filter(Boolean);
        for (var i = 0; i < toks.length; i++) {
          var key = c.fen().split(" ").slice(0, 3).join(" "), turn = c.turn(), m = null;
          try { m = c.move(toks[i]); } catch (e) { m = null; }
          if (!m) break;
          if (turn === col) { var uci = m.from + m.to + (m.promotion || ""), arr = table[key] = table[key] || [], hit = null; arr.forEach(function(e){ if (e[0] === uci) hit = e; }); if (hit) hit[1]++; else arr.push([uci, 1]); }
        }
      });
    }
    function install(j, persist){
      PACK = j; var sel = $("vsLevel");
      [].slice.call(sel.querySelectorAll("optgroup.scout")).forEach(function(g){ g.remove(); });
      j.opponents.forEach(function(o, i){
        var own = {}, bul = {}, vic = {};
        addLines(own, o.own || [], function(L){ return L.c; });
        addLines(bul, o.beatThem || [], function(L){ return L.c; });          // c = the colour the winner (bully) had
        addLines(vic, o.theyBeat || [], function(L){ return L.c; });           // c = the colour the loser (his victim) had
        SC["scout:" + i + ":own"] = own; SC["scout:" + i + ":bully"] = bul; SC["scout:" + i + ":victim"] = vic;
        LEVELS["s:" + i + ":own"] = {depth:3, rand:25, name:o.name + " (style)", book:"scout:" + i + ":own"};
        LEVELS["s:" + i + ":bully"] = {depth:3, rand:15, name:"A player who beat " + o.name, book:"scout:" + i + ":bully"};
        LEVELS["s:" + i + ":victim"] = {depth:2, rand:90, name:"A victim of " + o.name, book:"scout:" + i + ":victim"};
        var og = document.createElement("optgroup"); og.className = "scout"; og.label = "Scout: " + o.name + " (" + o.rating + ")";
        [["own", "Plays like " + o.name], ["bully", "Bully: beats " + o.name], ["victim", "Victim: loses to " + o.name]].forEach(function(p){ var op = document.createElement("option"); op.value = "s:" + i + ":" + p[0]; op.textContent = p[1]; og.appendChild(op); });
        sel.appendChild(og);
        // victory lap gets greyer: what the strong opponents' victims do wrong joins the "players you beat" book
        if (typeof LAP === "object") Object.keys(vic).forEach(function(k){ var cur = LAP[k] = LAP[k] || []; vic[k].forEach(function(e){ var hit = null; cur.forEach(function(x){ if (x[0] === e[0]) hit = x; }); if (hit) hit[1] += e[1]; else cur.push([e[0], e[1]]); }); });
      });
      clrBtn.hidden = false; updInfo();
      if (persist) { try { localStorage.setItem(SK, JSON.stringify(j)); } catch (e) { toast("Pack too big to keep; use it this session"); } }
    }
    function pct(o){ var r = o.res || {}, n = (r.w || 0) + (r.l || 0) + (r.d || 0); return n ? Math.round(100 * ((r.w || 0) + (r.d || 0) / 2) / n) : 0; }
    function top(a, k){ return (a || []).slice(0, k).map(function(x){ return x.o || x.name; }); }
    function updInfo(){
      var v = $("vsLevel").value, m = /^s:(\d+):/.exec(v);
      if (!m || !PACK) { info.hidden = true; return; }
      var o = PACK.opponents[+m[1]]; if (!o) { info.hidden = true; return; }
      info.hidden = false;
      info.textContent = o.name + " " + o.rating + " · scores " + pct(o) + "% of " + o.games + " · White: " + top(o.openings && o.openings.w, 2).join(", ") + " · Black: " + top(o.openings && o.openings.b, 2).join(", ") + " · beaten by " + top(o.bullies, 3).join(", ") + " · beats " + top(o.victims, 3).join(", ") + ". Play the bully to see what works against him.";
    }
    $("vsLevel").addEventListener("change", updInfo);
    // ---- coach hears the scouting
    function scoutBrief(){
      if (!PACK) return ""; var t = PACK.opponents.slice(0, 4).map(function(o){ return o.name + " " + o.rating + " (he scores " + pct(o) + "%; opens " + top(o.openings && o.openings.w, 1).join("") + "/" + top(o.openings && o.openings.b, 1).join("") + "; beaten by " + top(o.bullies, 2).join(", ") + ")"; }).join("; ");
      return "Scouted rivals, from their public games: " + t + ". Use their bullies' lines as the model for beating them.";
    }
    var _wt10 = wrapTurn; wrapTurn = function(text){ var r = _wt10(text), s = scoutBrief(), i = r.indexOf("]\n"); return s && i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r; };
    try { var saved = JSON.parse(localStorage.getItem(SK) || "null"); if (saved && saved.opponents) install(saved, false); } catch (e) {}
    // ---- play a solved puzzle out against the engine, a few moves
    var pzctl = document.querySelector("#pz .pzctl"), out = document.createElement("button"); out.type = "button"; out.id = "pzOut"; out.textContent = "Play it out"; out.hidden = true; pzctl.appendChild(out);
    function sync(){ out.hidden = !(P.cur && P.solved); }
    var _os = onSolved; onSolved = function(){ _os.apply(this, arguments); setTimeout(sync, 60); };
    var _sp10 = startPuzzle; startPuzzle = function(p){ _sp10(p); sync(); };
    out.addEventListener("click", function(){
      if (!P.cur || !P.solved) return; var fen = B.chess.fen(), side = P.cur.side;
      setScreen("spar"); B.chess = new Chess(fen); B.last = null; B.sel = null; B.targets = []; B.marks = {}; B.arrows = []; B.flipped = side === "b";
      $("vsLevel").value = "2"; $("vsSide").value = side; startVs(true); toast("Play it out: convert the position");
    });
    window.__scout = {sc:SC, pack:function(){ return PACK; }, install:install};
  })();

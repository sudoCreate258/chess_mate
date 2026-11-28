
  // ================= v74: no panel under the board; Pip writes to the Coach tab; style kin and natural enemies =================
  (function(){
    var $ = $id, th = $("thread");
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    // ---- 1. the area under the board is closed until you ask for a mode (tap the tab again to close it)
    var root = document.documentElement, userOpen = false, lastScr = null;
    root.classList.add("nopanel");
    function active(){ try { return !!(B.vs || (typeof P === "object" && P.cur && !P.solved)); } catch (e) { return false; } }
    function sync(){ var on = false; if (root.classList.contains("nopanel") === on) { root.classList.toggle("nopanel", !on); try { window.dispatchEvent(new Event("resize")); } catch (e) {} } }
    var _ss = setScreen;
    setScreen = function(n){ if (userOpen && n === lastScr && !active()) { userOpen = false; } else { userOpen = true; } lastScr = n; _ss(n); sync(); };
    setInterval(sync, 600); sync();
    // ---- 2. Pip's lines are kept as cards on the Coach tab; "Read" goes there
    var cards = 0;
    function noteCard(text){
      if (!th || !text || String(text).length < 25) return;
      var d = document.createElement("div"); d.className = "msg coach pipnote"; d.dataset.greet = "1";
      var tm = new Date(), hh = ("0" + tm.getHours()).slice(-2) + ":" + ("0" + tm.getMinutes()).slice(-2);
      var a = document.createElement("div"); a.className = "pnh"; a.textContent = "Pip · " + hh; var b = document.createElement("div"); b.textContent = String(text);
      d.appendChild(a); d.appendChild(b); th.appendChild(d); cards++;
      var all = th.querySelectorAll(".pipnote"); if (all.length > 20) all[0].remove();
    }
    var _pip = window.__pipSaid; window.__pipSaid = function(t){ if (_pip) _pip(t); try { noteCard(t); } catch (e) {} };
    if (window.__pipbn) { var _bs = window.__pipbn.say; window.__pipbn.say = function(t){ _bs(t); try { noteCard(t); } catch (e) {} }; }
    function goRead(e){ if (e) { e.stopImmediatePropagation(); e.preventDefault(); } try { window.__goPage(1); } catch (er) {} setTimeout(function(){ var last = th && th.lastElementChild; if (last) { var d = last.getBoundingClientRect().left - th.getBoundingClientRect().left; th.scrollTo({left: th.scrollLeft + d}); } }, 260); }
    document.addEventListener("click", function(e){ var t = e.target; if (t && t.closest && t.closest(".pipbn") && t.closest(".pbnm, .pbnt")) goRead(e); }, true);
    // ---- 3. style kin (past masters) and natural enemies, from your own games and the opponent pack
    function analyse(){
      var G = typeof GAMES !== "undefined" ? GAMES : []; if (G.length < 10) return null;
      var n = G.length, w = G.filter(function(g){ return g[2] === "W"; }), e4 = w.filter(function(g){ return /^e4( |$)/.test(g[12] || ""); }).length / Math.max(1, w.length);
      var ital = G.filter(function(g){ return /Italian|Giuoco|Evans|Two Knights|Kings Pawn Opening Kings Knight|Bishops Opening/i.test(g[6] || ""); }).length / n;
      var wins = G.filter(function(g){ return g[3] === "W"; }), mateW = wins.filter(function(g){ return g[4] === "checkmate"; }).length / Math.max(1, wins.length);
      var short = G.filter(function(g){ return (g[12] || "").split(" ").length < 60; }).length / n;
      var costly = G.reduce(function(s, g){ return s + (g[9] || 0); }, 0) / n, early = G.filter(function(g){ return g[10] && g[10] <= 14; }).length / n;
      var lossRes = G.filter(function(g){ return g[3] === "L" && g[4] === "resignation"; }).length / Math.max(1, G.filter(function(g){ return g[3] === "L"; }).length);
      var kin = [
        ["Paul Morphy", 2.2 * e4 + 2.5 * ital + 1.5 * short + 1.2 * mateW, "open e4 games, fast development, the Italian and its attacks"],
        ["Adolf Anderssen", 1.6 * e4 + 2.2 * ital + 1.4 * early + 1.2 * mateW, "Evans/Italian attacks played before the position was ready"],
        ["Mikhail Tal", 2.0 * early + 1.0 * costly / 6 + 1.0 * mateW + 0.6 * short, "initiative first, accuracy second: it matches your early costly moves"],
        ["Boris Spassky", 1.8 * e4 + 1.0 * ital + 0.6 * short, "universal e4 player who attacked only once every piece had a job: the version of you that follows your worst-piece rule"]
      ].sort(function(a, b){ return b[1] - a[1]; }).slice(0, 3);
      var enemies = [], opps = window.__OPPS || [];
      opps.forEach(function(o){ var v = o.vsMe || {}; if ((v.l || 0) > (v.w || 0) && v.l >= 1) { var we = o.winEnds || {}, best = "", bn = 0; ["mate", "resign", "time"].forEach(function(k){ if ((we[k] || 0) > bn) { bn = we[k]; best = k; } }); var op = o.openings && o.openings.w && o.openings.w[0] ? String(o.openings.w[0].o).slice(0, 28) : ""; enemies.push({name:o.name, r:o.rating, w:v.w || 0, l:v.l || 0, how:({mate:"mates", resign:"grinds you to resignation", time:"flags you"}[best] || ""), op:op}); } });
      enemies.sort(function(a, b){ return (b.l - b.w) - (a.l - a.w); });
      var arche = early >= .3 || costly >= 3 ? "Prophylactic grinders (Petrosian, Karpov, Capablanca): they let your attack run out, then win the endgame. Your worst-piece rule is the antidote." : "Solid counterpunchers who wait for the overreach.";
      return {kin:kin, enemies:enemies.slice(0, 4), arche:arche, stats:{e4:Math.round(e4 * 100), ital:Math.round(ital * 100), early:Math.round(early * 100), mateW:Math.round(mateW * 100), costly:Math.round(costly * 10) / 10}};
    }
    var kcard = document.createElement("div"); kcard.className = "msg coach kincard";
    function draw(){
      var a = analyse(); kcard.textContent = "";
      function ln(c, t){ var d = document.createElement("div"); d.className = c; d.textContent = t; kcard.appendChild(d); }
      ln("sdh", "Style kin and natural enemies");
      if (!a) { ln("sdsub", "Needs about 10 games to read your style."); return; }
      ln("sdsub", "From " + a.stats.e4 + "% e4 as White, " + a.stats.ital + "% Italian-family, " + a.stats.early + "% of games with a costly move by move 14, " + a.stats.mateW + "% of wins by mate.");
      ln("sdt", "Past players with your style");
      a.kin.forEach(function(k){ ln("kl", k[0] + ": " + k[2]); });
      ln("sdt", "Natural enemies");
      ln("kl", a.arche);
      if (a.enemies.length) a.enemies.forEach(function(e){ ln("kl", e.name + (e.r ? " (" + e.r + ")" : "") + ": " + e.w + "W-" + e.l + "L" + (e.how ? ", " + e.how : "") + (e.op ? ", plays " + e.op : "")); });
      else ln("sdsub", "Load the opponent pack (Coach, Spar details) to name the individual players who beat you.");
    }
    function mount(){ if (!th) return; if (kcard.parentNode !== th) { th.insertBefore(kcard, th.children[2] || null); draw(); } }
    mount(); setTimeout(draw, 3000);
    if (th) new MutationObserver(function(){ if (kcard.parentNode !== th) mount(); }).observe(th, {childList:true});
    var _wt2 = wrapTurn;
    wrapTurn = function(t){
      var r = _wt2(t); try { var a = analyse(); if (!a) return r;
        var s = "STYLE KIN AND NATURAL ENEMIES (when he asks who he plays like, who to study, or who beats him, answer from this; name the players and one concrete lesson each): kin " + a.kin.map(function(k){ return k[0]; }).join(", ") + "; natural enemy style: " + a.arche + (a.enemies.length ? " Named: " + a.enemies.map(function(e){ return e.name + " " + e.w + "W-" + e.l + "L"; }).join(", ") : "") + ".";
        var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r; } catch (e) { return r; }
    };
    window.__kin = {analyse:analyse, draw:draw};
    // opening the pack or a new upload changes the numbers
    setInterval(function(){ if (window.__OPPS && kcard.dataset.o !== String((window.__OPPS || []).length)) { kcard.dataset.o = String((window.__OPPS || []).length); draw(); } }, 4000);
  })();

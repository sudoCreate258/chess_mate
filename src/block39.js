  // ===== block39: style + level card on the Coach screen, evidence from your games, random sparring =====
  (function(){
    var SK = "twincoach-style";
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var S = lj(SK, {style:"auto", off:0, last:""});
    function save(){ sj(SK, S); }
    // ---- effective opponent adjustment = upload heat + recent spar form + your dial
    function sparForm(){
      var l = lj("twincoach-spars", []).filter(function(g){ return g.res; }).slice(-5); if (l.length < 3) return 0;
      var d = 0; l.forEach(function(g){ if (g.res === "W") d++; else if (g.res === "L" || g.res === "R") d--; });
      return Math.max(-2, Math.min(2, Math.round(d / 2)));
    }
    function parts(){ var h = (window.__hard && window.__hard.state().lvl) || 0; return {heat:h, form:sparForm(), dial:S.off || 0}; }
    function eff(){ var p = parts(); return Math.max(-3, Math.min(5, p.heat + p.form + p.dial)); }
    var fixed = /^(best|avg|worst)$/;
    if (window.__hard) {
      window.__hard.depth = function(vs){ if (!vs || fixed.test(vs.book || "")) return vs && vs.depth; return Math.max(1, Math.min(6, (vs.depth || 3) + eff())); };
      window.__hard.rand = function(vs){ if (!vs || fixed.test(vs.book || "")) return vs && vs.rand; var e = eff(), r = vs.rand || 0; return e >= 0 ? Math.max(0, r - 15 * e) : r + 30 * (-e); };
      window.__hard.eff = eff; window.__hard.parts = parts;
    }
    // ---- review every game: baked games + uploads + in-app games with moves
    var rows = null, summary = null, busy = false;
    function allGames(){
      var out = [], seen = {};
      (typeof GAMES !== "undefined" ? GAMES : []).forEach(function(g){ if (g && g[12]) { seen[g[12]] = 1; out.push(g); } });
      lj("twincoach-ingames", []).forEach(function(x){ if (!x || !x.m || x.two || !/^[WLD]$/.test(x.res || "") || seen[x.m]) return; seen[x.m] = 1;
        out.push([x.t || "", (x.t || "").slice(0, 10).replace(/-/g, "."), x.col === "b" ? "B" : "W", x.res, x.why || "", x.tc || "", x.opp || "", x.oe || 0, x.me || 0, 0, 0, 0, x.m]); });
      return out;
    }
    function median(a){ if (!a.length) return 0; a = a.slice().sort(function(x, y){ return x - y; }); return a[Math.floor(a.length / 2)]; }
    function compute(done){
      if (busy) return; busy = true; var gs = allGames(), i = 0; rows = [];
      (function step(){
        var now = function(){ return window.performance ? performance.now() : Date.now(); }, t0 = now(); // performance.now: keeps the 30 ms slices when Date is frozen (tests fix the clock)
        while (i < gs.length && now() - t0 < 30) {
          var g = gs[i++], st = null; try { st = styleOf(g); } catch (e) {}
          if (st && st.n >= 8) rows.push({g:g, s:st, win:g[3] === "W" ? 1 : g[3] === "D" ? .5 : 0});
        }
        if (i < gs.length) setTimeout(step, 0); else { busy = false; summarize(gs); if (done) done(); }
      })();
    }
    var FEATS = [
      ["castle", "castled by move 10", function(r){ return r.s.castle > 0 && r.s.castle <= 10; }, 1],
      ["dev", "had 3+ minor pieces out by move 10", function(r){ return r.s.dev >= 3; }, 1],
      ["queen", "moved the queen before move 8", function(r){ return r.s.queenEarly > 0; }, -1],
      ["force", "played forcing moves (checks and captures above your median share)", null, 0],
      ["long", "played past 35 moves", function(r){ return r.s.n > 35; }, 0],
      ["costly", "had 2+ costly moves flagged", function(r){ return r.g[9] >= 2; }, -1]
    ];
    function wr(a){ var s = 0; a.forEach(function(r){ s += r.win; }); return a.length ? s / a.length : 0; }
    function summarize(gs){
      var fr = rows.map(function(r){ return (r.s.caps + r.s.checks) / Math.max(1, r.s.n); }), fm = median(fr);
      var ev = [];
      FEATS.forEach(function(F){
        var test = F[2] || function(r){ return (r.s.caps + r.s.checks) / Math.max(1, r.s.n) > fm; };
        var a = [], b = []; rows.forEach(function(r){ if (F[0] === "costly" && !(r.g[9] >= 0 && r.g[0].length === 8)) return; (test(r) ? a : b).push(r); });
        if (a.length < 6 || b.length < 6) return;
        var pa = wr(a), pb = wr(b), p = (pa * a.length + pb * b.length) / (a.length + b.length), se = Math.sqrt(Math.max(.0001, p * (1 - p) * (1 / a.length + 1 / b.length))), z = (pa - pb) / se;
        ev.push({k:F[0], t:F[1], pa:pa, pb:pb, na:a.length, nb:b.length, z:z, sign:F[3]});
      });
      ev.sort(function(x, y){ return Math.abs(y.z) - Math.abs(x.z); });
      var zOf = function(k){ var e = ev.filter(function(x){ return x.k === k; })[0]; return e ? e.z : 0; };
      var disc = zOf("castle") + zOf("dev") - zOf("queen"), force = zOf("force"), rec = rows.slice(0, 20), olderRows = rows.slice(20, 40);
      var tcs = {}; rows.forEach(function(r){ tcs[r.g[5]] = (tcs[r.g[5]] || 0) + 1; }); var tc = Object.keys(tcs).sort(function(a, b){ return tcs[b] - tcs[a]; })[0] || "";
      var inTc = rows.filter(function(r){ return r.g[5] === tc; }); rec = inTc.slice(0, 20); olderRows = inTc.slice(20, 40);
      var rate = median(rec.map(function(r){ return r.g[8]; }).filter(Boolean)), old = median(olderRows.map(function(r){ return r.g[8]; }).filter(Boolean));
      var style, why;
      if (!ev.length || Math.max(Math.abs(disc), Math.abs(force)) < 1.2) { style = "any"; why = "no style is clearly separating your wins from your losses yet, so the evidence does not pick one"; }
      else if (disc >= force) { style = "pos"; why = "your results are better when you develop and castle first and keep the queen home"; }
      else { style = "aggr"; why = "your results are better in games with a high share of checks and captures"; }
      var loose = zOf("costly") <= -1.5, against = loose ? "pos" : style, agWhy = loose ? "games with 2+ costly moves score far lower, and patient players punish loose play" : "it is the style your results favour";
      summary = {n:rows.length, all:gs.length, ev:ev, style:style, why:why, against:against, agWhy:agWhy, rating:rate, rated:old, tc:tc, medForce:fm};
      window.__styleRead = summary; draw();
    }
    // ---- spar pool
    var CLS = {
      aggr:["g:tal", "g:kasparov", "g:morphy", "g:anderssen"], pos:["g:botvinnik", "g:fischer", "g:spassky"]
    };
    function optVals(){ var sel = document.getElementById("vsLevel"); return sel ? [].slice.call(sel.querySelectorAll("option")).map(function(o){ return o.value; }) : []; }
    function pool(kind){
      var have = optVals();
      if (kind === "auto") kind = summary ? summary.against : "any";
      if (kind === "aggr" || kind === "pos") return CLS[kind].filter(function(v){ return have.indexOf(v) > -1; });
      if (kind === "me") return ["mirror"];
      var real = have.filter(function(v){ return v === "5" || v === "6" || /^s:/.test(v) || /^c:|^x:/.test(v); });
      if (kind === "real") return real;
      return have.filter(function(v){ return !/^(two|blind|mirror)$/.test(v); }).concat(["mirror"]);
    }
    function sparRandom(){
      var kind = S.style, p = pool(kind); if (!p.length) p = pool("any"); if (!p.length) return;
      var pick = p[Math.floor(Math.random() * p.length)]; if (p.length > 1 && pick === S.last) pick = p[(p.indexOf(pick) + 1) % p.length];
      S.last = pick; save();
      try { window.__goPage(0); } catch (e) {} try { setScreen("spar"); } catch (e) {}
      var sel = document.getElementById("vsLevel"); if (!sel) return;
      sel.value = pick;
      if (pick === "mirror") { var ms = document.getElementById("mScale"); if (ms) ms.value = String(Math.floor(Math.random() * 3)); }
      sel.dispatchEvent(new Event("change"));
      setTimeout(function(){ var n = document.getElementById("vsNew"); if (n) n.click(); try { var o = sel.options[sel.selectedIndex]; toast("Random: " + (o ? o.textContent : pick) + (eff() ? " · opponent " + (eff() > 0 ? "+" : "") + eff() : "")); } catch (e) {} }, 60);
    }
    // random from the select itself, too
    (function(){
      var sel = document.getElementById("vsLevel"); if (!sel || sel.querySelector('option[value="rand"]')) return;
      var o = el("option", null, "Random: matched to your style"); o.value = "rand"; sel.insertBefore(o, sel.firstChild);
      var nb = document.getElementById("vsNew");
      if (nb) nb.addEventListener("click", function(){ if (sel.value !== "rand") return; var p = pool(S.style === "auto" && !summary ? "any" : S.style); if (!p.length) return; var pick = p[Math.floor(Math.random() * p.length)]; S.last = pick; save(); sel.value = pick; if (pick === "mirror") { var ms = document.getElementById("mScale"); if (ms) ms.value = String(Math.floor(Math.random() * 3)); } sel.dispatchEvent(new Event("change")); }, true);
    })();
    // ---- the card, a swipe page in the coach thread
    var card = null, STY = [["auto", "Auto"], ["aggr", "Aggressive"], ["pos", "Positional"], ["real", "Real opponents"], ["me", "Like me"], ["any", "Any"]], DIAL = [[-2, "Much easier"], [-1, "Easier"], [0, "As is"], [1, "Harder"], [2, "Much harder"]];
    function pct(x){ return Math.round(100 * x) + "%"; }
    function draw(){
      if (!card) return; card.textContent = "";
      var t = el("span", "tag", "Style and level"); card.appendChild(t);
      var body = el("div", "scbody"); card.appendChild(body);
      if (!summary) { body.appendChild(el("p", null, busy ? "Reviewing your games..." : "Reviewing your games...")); if (!busy) compute(); return; }
      var s = summary;
      body.appendChild(el("p", "sch", "From " + s.n + " of your games" + (s.all > s.n ? " (" + (s.all - s.n) + " too short to read)" : "") + ":"));
      if (s.rating) body.appendChild(el("p", null, "Level: about " + s.rating + (s.tc ? " at " + s.tc : "") + (s.rated ? (s.rating > s.rated ? ", up from " : s.rating < s.rated ? ", down from " : ", flat from ") + s.rated + " in the 20 games before" : "") + "."));
      s.ev.slice(0, 3).forEach(function(e){
        var lead = e.pa >= e.pb;
        body.appendChild(el("p", "sce" + (Math.abs(e.z) < 1 ? " weak" : ""), "You " + e.t + ": " + pct(e.pa) + " score over " + e.na + " games, against " + pct(e.pb) + " over " + e.nb + " without." + (Math.abs(e.z) < 1 ? " (Too close to call.)" : "")));
      });
      if (!s.ev.length) body.appendChild(el("p", "weak", "Not enough games yet to compare."));
      var nm = {pos:"Positional: finish development, castle, then attack", aggr:"Initiative: forcing, attacking chess", any:"Universal: no single style stands out yet"};
      body.appendChild(el("p", "scs", "Suggested style: " + nm[s.style] + ". Why: " + s.why + ". Correlation from a small sample, not proof."));
      body.appendChild(el("p", "scs", "Spar against: " + ({pos:"positional players (Botvinnik, Fischer, Spassky)", aggr:"aggressive players (Tal, Kasparov, Morphy, Anderssen)", any:"a mix"}[s.against]) + ". Why: " + s.agWhy + "."));
      var h1 = el("div", "scl", "Opponent style"); card.appendChild(h1);
      var r1 = el("div", "scr"); STY.forEach(function(o){ var b = el("button", "scb" + (S.style === o[0] ? " on" : ""), o[1]); b.type = "button"; b.addEventListener("click", function(){ S.style = o[0]; save(); draw(); }); r1.appendChild(b); }); card.appendChild(r1);
      var p = parts(), e = eff();
      card.appendChild(el("div", "scl", "Opponent strength: " + (e > 0 ? "+" : "") + e + " (upload heat " + p.heat + ", spar form " + (p.form > 0 ? "+" : "") + p.form + ", your dial " + (p.dial > 0 ? "+" : "") + p.dial + ")"));
      var r2 = el("div", "scr"); DIAL.forEach(function(o){ var b = el("button", "scb" + (S.off === o[0] ? " on" : ""), o[1]); b.type = "button"; b.addEventListener("click", function(){ S.off = o[0]; save(); draw(); }); r2.appendChild(b); }); card.appendChild(r2);
      var go = el("button", "scb scgo", "Spar a random opponent"); go.type = "button"; go.addEventListener("click", sparRandom); card.appendChild(go);
      var cm = el("button", "scb" + (S.crit !== false ? " on" : ""), "Critique mode: " + (S.crit !== false ? "on" : "off")); cm.type = "button"; cm.addEventListener("click", function(){ S.crit = S.crit === false; save(); draw(); }); card.appendChild(cm);
      card.appendChild(body);
    }
    function mount(){
      var th = document.getElementById("thread"); if (!th) return;
      if (!card) { card = el("div", "msg coach stylecard"); }
      if (card.parentNode !== th) { th.insertBefore(card, th.children[0] && th.children[0] !== card ? th.children[1] || null : null); draw(); }
      if (!document.getElementById("scChip")) { var bs = [].slice.call(document.querySelectorAll("button")).filter(function(b){ return b.textContent === "Pre-game check"; })[0]; if (bs) { var c = bs.cloneNode(false); c.id = "scChip"; c.textContent = "Style and level"; c.addEventListener("click", function(ev){ ev.stopImmediatePropagation(); ev.preventDefault(); mount(); card.scrollIntoView({behavior:"smooth", inline:"center", block:"nearest"}); }, true); bs.parentNode.appendChild(c); } }
    }
    var th = document.getElementById("thread");
    if (th) { new MutationObserver(function(){ if (card && card.parentNode !== th) mount(); }).observe(th, {childList:true}); }
    mount(); setTimeout(function(){ compute(); }, 2500);
    // a finished spar or upload changes the numbers
    setInterval(function(){ if (card && card.offsetParent) { var p = JSON.stringify(parts()); if (p !== draw._p) { draw._p = p; draw(); } } }, 3000);
    window.__style = {read:function(){ return summary; }, set:S, eff:eff, pool:pool, random:sparRandom, recompute:function(){ summary = null; compute(); }};
  })();
  // ===== block39b: lifting, landing and taking sound different =====
  (function(){
    snd.lift = function(){ tone(430, 0, .06, "sine", .05, 760); noise(0, .02, .07, null, 3200); };
    snd.move = function(){ noise(0, .07, .3, 800); tone(150, 0, .1, "sine", .18, 85); };
    snd.capture = function(){ noise(0, .05, .5, null, 1800); noise(0, .12, .38, 1300); tone(280, 0, .13, "triangle", .2, 75); noise(.08, .035, .28, 3600); tone(520, .08, .05, "square", .03, 380); };
    // check: a bright two-note alarm, short. mate: a slow falling minor chord over a deep gong and a final thud.
    snd.check = function(){ tone(1320, 0, .09, "square", .05); tone(1760, .1, .09, "square", .05); tone(1320, .22, .09, "square", .05); tone(1760, .32, .16, "triangle", .08); };
    snd.mate = function(){
      noise(0, 1.2, .5, 140); tone(55, 0, 1.3, "sawtooth", .22, 30); tone(98, 0, 1.1, "triangle", .12, 49);
      [[440, 0], [349, .35], [262, .7], [196, 1.05]].forEach(function(p){ tone(p[0], p[1], .55, "sine", .11, p[0] * .93); tone(p[0] * 1.19, p[1], .55, "sine", .06); });
      noise(1.05, .25, .55, 400); tone(80, 1.05, .45, "sine", .3, 35);
    };
    var last = null, _rb = renderBoard;
    renderBoard = function(){
      var before = last; _rb.apply(this, arguments);
      try { var now = B.sel || null; if (now && now !== before) snd.lift(); last = now; } catch (e) {}
    };
  })();
  // ===== block39c: critique mode: the coach holds you to a higher standard and says what is wrong =====
  (function(){
    function crit(){ try { return (JSON.parse(localStorage.getItem("twincoach-style")) || {}).crit !== false; } catch (e) { return true; } }
    var _tn = tierNum; tierNum = function(){ var n = _tn(); return crit() ? Math.max(3, n) : n; };
    var _wt = wrapTurn;
    wrapTurn = function(t){
      var r = _wt(t); if (!crit()) return r;
      var sr = window.__styleRead, ev = sr ? sr.ev.filter(function(e){ return Math.abs(e.z) >= 1; }).slice(0, 3).map(function(e){ return "you " + e.t + ": " + Math.round(e.pa * 100) + "% over " + e.na + " games vs " + Math.round(e.pb * 100) + "% over " + e.nb; }).join("; ") : "";
      var s = "CRITIC MODE (standing, set by him): he practises consistently, so hold him to a higher standard and do not pad with encouragement. Open with the single weakest thing in his data, name the exact habit or move pattern, quote the number, then give one demand with a measurable target for his next session. Praise only a result that is clearly above his own baseline, in one clause. Cover, in this order of priority: specific mistakes in his games (costly moves, early attacks, loose pieces), patterns that repeat across games, then habits (pace, consistency, skipped drills). Do not invent numbers; if the data does not show it, say so." + (ev ? " EVIDENCE: " + ev + "." : "");
      var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r;
    };
    var bs = [].slice.call(document.querySelectorAll("button")).filter(function(b){ return b.textContent === "Pre-game check"; })[0];
    if (bs && !document.getElementById("critChip")) { var c = bs.cloneNode(false); c.id = "critChip"; c.textContent = "Critique me"; c.addEventListener("click", function(ev){ ev.stopImmediatePropagation(); ev.preventDefault(); var q = document.getElementById("q"); if (q) { q.value = "Critique my play. Be direct: what is the weakest thing in my games, what repeats, and what do you demand next."; document.getElementById("send").click(); } }, true); bs.parentNode.insertBefore(c, bs); }
  })();

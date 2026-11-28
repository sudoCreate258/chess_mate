  // ===== block50: after a loss the coach finds the turning point and offers board / puzzle / hold; your Twin spars you at your best;
  //                 Pip walks left and right with the topic; long bubbles scroll themselves; banners for rematches and challenges =====
  (function(){
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function hash(s){ var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
    function toPlay(){ try { window.__goPage(0); } catch (e) {} }
    function quiet(){ return document.documentElement.hasAttribute("data-quiet"); }
    function tool(n){ return TOOLS.filter(function(t){ return t.name === n; })[0]; }
    // ---------- the turning point of a game ----------
    var CRK = "twincoach-crit", CR = lj(CRK, {});
    function replay(sans, sfen){
      var c = new Chess(), out = []; if (sfen) { try { c.load(sfen); } catch (e) {} }
      for (var i = 0; i < sans.length; i++) { var f = c.fen(), m = c.move(sans[i], {sloppy:true}); if (!m) break; out.push({ply:i + 1, color:m.color, before:f, after:c.fen(), san:m.san, from:m.from, to:m.to, promotion:m.promotion}); }
      return out;
    }
    function critical(sans, col, sfen){
      var key = hash((sfen || "") + sans.join(" ") + col); if (CR[key] !== undefined) return Promise.resolve(CR[key]);
      var steps = replay(sans, sfen).filter(function(s){ return s.color === col && s.ply >= 6; }), best = null, i = 0;
      function next(){
        if (i >= steps.length) { var res = best && best.drop >= 150 ? best : null; CR[key] = res; var ks = Object.keys(CR); if (ks.length > 120) delete CR[ks[0]]; sj(CRK, CR); return res; }
        var s = steps[i++];
        return engineSearch(s.before, 2, 0).then(function(a){
          if (!a) return next();
          return engineSearch(s.after, 2, 0).then(function(b){
            if (b) { var drop = Math.min(1000, a.score + b.score); if (a.score > -500 && drop > (best ? best.drop : 0)) { var bs = ""; try { var t = new Chess(s.before), x = t.move({from:a.from, to:a.to, promotion:a.promotion || "q"}); bs = x ? x.san : ""; } catch (e) {} best = {ply:s.ply, num:Math.ceil(s.ply / 2), col:col, before:s.before, san:s.san, from:s.from, to:s.to, bestFrom:a.from, bestTo:a.to, bestPro:a.promotion || "", bestSan:bs, drop:drop}; } }
            return next();
          });
        });
      }
      return next();
    }
    // ---------- actions on a turning point ----------
    function show(c){
      toPlay(); try { if (B.vs) stopVs(); setScreen("train"); } catch (e) {}
      B.game = null; B.flag = -1; B.chess = new Chess(c.before); B.last = null; B.sel = null; B.targets = []; B.flipped = c.col === "b"; B.marks = {}; B.arrows = [[c.bestFrom, c.bestTo]]; B.marks[c.from] = 1; B.marks[c.to] = 1;
      B.caption = "Move " + c.num + ": you played " + c.san + ". A shallow engine prefers " + (c.bestSan || "the marked arrow") + " (about " + (Math.round(c.drop) / 100).toFixed(1) + " pawns better).";
      renderBoard();
    }
    function puzzle(c){
      var uci = c.bestFrom + c.bestTo + c.bestPro, p = {id:"x" + hash(c.before + uci), fen:c.before, best:uci, ok:[uci], rating:1000, theme:"your-blunder", g:c.gid || "", move:c.num, played:c.from + c.to, pls:0, bs:Math.round(c.drop), san:c.bestSan, side:c.col};
      toPlay(); try { setScreen("puzzles"); startPuzzle(p); } catch (e) {}
    }
    function hold(c){ var t = tool("start_spar"); if (t) { var r = t.execute({fen:c.before, side:c.col}); if (r && r.error) toast(r.error); } }
    function twinBest(){
      toPlay(); try { setScreen("spar"); } catch (e) {}
      var lv = document.getElementById("vsLevel"), ms = document.getElementById("mScale"), sd = document.getElementById("vsSide");
      if (lv) { lv.value = "mirror"; lv.dispatchEvent(new Event("change")); } if (ms) { ms.value = "2"; ms.dispatchEvent(new Event("input")); ms.dispatchEvent(new Event("change")); } if (sd) sd.value = "auto";
      var nb = document.getElementById("vsNew"); if (nb) nb.click(); try { toast("Your Twin, at its best."); } catch (e) {}
    }
    // the Mirror opponent is the Twin: relabel it and default it to your best
    (function(){ var lv = document.getElementById("vsLevel"), o = lv && lv.querySelector('option[value="mirror"]'), ms = document.getElementById("mScale"); if (o) o.textContent = "Your Twin: spars you at your best"; if (ms) { ms.value = "2"; ms.dispatchEvent(new Event("input")); } })();
    // ---------- after a loss ----------
    var latest = null, lt = 0;
    window.__onLoss = function(g){ latest = g; clearTimeout(lt); lt = setTimeout(function(){ var x = latest; latest = null; if (x) afterLoss(x); }, 2500); };
    function afterLoss(g){
      critical(g.sans, g.col, g.sfen).then(function(c){
        var acts;
        if (c) { c.gid = g.gid || ""; c.opp = g.opp || ""; acts = [{label:"Show it", run:function(){ show(c); }}, {label:"Puzzle it", run:function(){ puzzle(c); }}, {label:"Hold it", run:function(){ hold(c); }}]; }
        else acts = [{label:"Your Twin", run:twinBest}];
        var txt = c ? "That one turned on move " + c.num + ": " + c.san + ". " + (c.bestSan ? c.bestSan + " held more. " : "") + "Want to see it, find it as a puzzle, or hold the position?" : "No single big slip in that game. Want to spar your Twin at its best instead?";
        try { var th = document.getElementById("thread"); if (th && typeof add === "function") add("coach", txt, "Coach"); } catch (e) {}
        if (!quiet() && window.__avSay) { window.__pipActs = acts; window.__avSay(txt, 12000); try { window.__showActs && window.__showActs(acts, 16000); } catch (e) {} }
        topicSet("review"); renderBanners(true);
      });
    }
    // ---------- Pip walks to the side that matches the topic ----------
    var ZONES = {review:.06, puzzle:.24, spar:.72, concept:.90}, topicNow = "review", lastSide = 0;
    function classify(t){ t = String(t || "").toLowerCase();
      if (/new concept|new idea|did you know|prophyl|zwischen|you have not met|haven't met|blind spot|what you don't know/.test(t)) return "concept";
      if (/blunder|lost|loss|slip|mistake|review|rehab|hold the position|turned on|resign/.test(t)) return "review";
      if (/puzzle|tactic|fork|pin\b|mate|combination|find the|streak|solve/.test(t)) return "puzzle";
      if (/spar|opponent|rematch|opening|challenge|clock|pace|twin|play .* from|fight/.test(t)) return "spar";
      return null; }
    function topicSet(t){ if (t && t !== topicNow) { topicNow = t; zoneStamp = 0; } }
    var zoneStamp = 0;
    window.__pipZone = function(W){
      var f = ZONES[topicNow]; if (f == null) { lastSide = lastSide ? 0 : 1; f = lastSide ? .84 : .12; }
      return Math.round(4 + f * (W - 38));
    };
    var _ps2 = window.__pipSaid; window.__pipSaid = function(t){ if (_ps2) _ps2(t); var k = classify(t); if (k) topicSet(k); else { var cur = ZONES[topicNow]; topicNow = cur != null && cur < .5 ? "spar" : "review"; } autoScroll(document.querySelector(".sgb-av .fb.on, .sgb-av .fb")); };
    var _ss3 = setScreen; setScreen = function(n){ _ss3.apply(this, arguments); if (n === "puzzles") topicSet("puzzle"); else if (n === "spar") topicSet("spar"); };
    // ---------- bubbles that run past their box scroll themselves ----------
    function autoScroll(box, fromLast){
      if (!box) return; clearInterval(box.__as);
      var last = fromLast ? box.lastElementChild : null, y0 = last ? last.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 2 : 0;
      box.scrollTop = Math.max(0, y0); var max = box.scrollHeight - box.clientHeight; if (max - box.scrollTop < 6) return;
      var stop = function(){ clearInterval(box.__as); };
      ["pointerdown", "wheel", "touchstart"].forEach(function(ev){ box.addEventListener(ev, stop, {once:true, passive:true}); });
      var wait = 700; box.__as = setInterval(function(){ if (wait > 0) { wait -= 60; return; } box.scrollTop += 1; if (box.scrollTop >= box.scrollHeight - box.clientHeight - 1) clearInterval(box.__as); }, 60);
    }
    var pb = document.querySelector(".pcoach .bd"), pt = 0;
    if (pb) new MutationObserver(function(){ clearTimeout(pt); pt = setTimeout(function(){ autoScroll(pb, true); }, 90); }).observe(pb, {childList:true});
    // ---------- banners ----------
    var bn = el("div", "pbanner"); bn.hidden = true; var bTrack = el("div", "pbtrack"); bn.appendChild(bTrack);
    var host = document.querySelector(".pfront"), tr0 = host && host.querySelector(".toprow"); if (host) host.insertBefore(bn, tr0 ? tr0.nextSibling : host.firstChild);
    var DK = "twincoach-banners", DM = lj(DK, {}); function dismissed(id){ return DM[id] && Date.now() < DM[id]; } function dismiss(id, h){ DM[id] = Date.now() + h * 3600000; sj(DK, DM); }
    function lostGames(){
      var out = [], now = Date.now();
      lj("twincoach-ingames", []).forEach(function(x){ if (x && x.m && x.res === "L" && x.opp && !x.two && now - Date.parse(x.t || 0) < 45 * 86400000) out.push({sans:x.m.split(" "), col:x.col === "b" ? "b" : "w", opp:x.opp, rating:x.oe || 0, date:String(x.t || "").slice(0, 10)}); });
      lj("twincoach-spars", []).forEach(function(g){ if (g && g.moves && g.moves.length > 8 && (g.res === "L" || g.res === "R") && g.opp && now - (g.t2 || g.t || 0) < 45 * 86400000) out.push({sans:g.moves, sfen:g.sfen || null, col:g.col === "b" ? "b" : "w", opp:String(g.opp).split(" (")[0], rating:0, date:new Date(g.t2 || g.t).toISOString().slice(0, 10)}); });
      return out.sort(function(a, b){ return a.date < b.date ? 1 : -1; }).slice(0, 6);
    }
    var scanQ = null;
    function scanTick(){
      if (!scanQ) scanQ = lostGames(); var g = scanQ.shift(); if (!g) { scanQ = null; return; }
      critical(g.sans, g.col, g.sfen).then(function(c){ if (c) renderBanners(); });
    }
    setInterval(scanTick, 6000); setTimeout(scanTick, 5000);
    function build(){
      var list = [];
      lostGames().forEach(function(g){ var key = hash((g.sfen || "") + g.sans.join(" ") + g.col), c = CR[key]; if (!c) return; var id = "blunder:" + key; if (dismissed(id)) return; var cc = Object.assign({}, c, {opp:g.opp});
        list.push({id:id, hrs:72, text:g.opp + (g.rating ? " (" + g.rating + ")" : "") + ": you slipped on move " + c.num + " (" + c.san + ") on " + g.date.slice(5).replace("-", "/") + ". Replay it?", acts:[["Replay", function(){ hold(cc); }], ["See it", function(){ show(cc); }]]}); });
      try { (window.__OPPS || []).forEach(function(o, i){ var v = o.vsMe || {}; if ((v.l || 0) > (v.w || 0) && v.l >= 1) { var id = "rematch:" + o.name; if (!dismissed(id)) list.push({id:id, hrs:48, text:"Rematch: " + o.name + (o.rating ? " (" + o.rating + ")" : "") + " leads you " + v.l + " to " + (v.w || 0) + ".", acts:[["Fight", function(){ toPlay(); window.__spars && window.__spars.fightOpp(i); }]]}); } }); } catch (e) {}
      if (!dismissed("ch:twin")) list.push({id:"ch:twin", hrs:20, text:"Challenge: beat your Twin at its best.", acts:[["Spar", twinBest]]});
      if (!dismissed("ch:pace")) list.push({id:"ch:pace", hrs:20, text:"Challenge: ten opening moves, 5 seconds each.", acts:[["Try it", function(){ try { window.__pace && window.__pace.set(5); } catch (e) {} twinBest(); }]]});
      return list.slice(0, 5);
    }
    var shownKey = "";
    function renderBanners(force){
      var play = true; try { play = Math.round(document.querySelector(".pager").scrollLeft / Math.max(1, document.querySelector(".pager").clientWidth)) === 0; } catch (e) {}
      var list = build(), key = list.map(function(x){ return x.id; }).join("|");
      if (!list.length || !play || quiet() || (B.vs && !B.vs.over && B.chess.history().length > 2)) { bn.hidden = true; return; }
      if (key === shownKey && !bn.hidden && !force) return; shownKey = key; bn.hidden = false; bTrack.textContent = "";
      list.forEach(function(b){
        var s = el("div", "pbs"); s.appendChild(el("span", "pbt", b.text));
        b.acts.forEach(function(a){ var x = el("button", "pbb", a[0]); x.type = "button"; x.addEventListener("click", function(){ bn.hidden = true; shownKey = ""; dismiss(b.id, b.hrs); try { a[1](); } catch (e) {} }); s.appendChild(x); });
        var cl = el("button", "pbx", "×"); cl.type = "button"; cl.setAttribute("aria-label", "Dismiss"); cl.addEventListener("click", function(){ dismiss(b.id, b.hrs); shownKey = ""; renderBanners(true); }); s.appendChild(cl); bTrack.appendChild(s);
      });
      bTrack.scrollLeft = 0;
    }
    setInterval(renderBanners, 4000); setTimeout(renderBanners, 3500);
    var pager = document.querySelector(".pager"); if (pager) pager.addEventListener("scroll", function(){ renderBanners(); });
    window.__banners = {build:build, render:renderBanners, critical:critical, afterLoss:afterLoss, twinBest:twinBest, topic:function(){ return topicNow; }};
  })();

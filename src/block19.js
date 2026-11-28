  // ================= v19: chat below the board, one Me tab, baked-in puzzles, level baseline =================
  var BAKED = __BAKED__;
  var LEVELINFO = "LEVEL: he says he is new to chess, slightly above novice, and wants to improve a little every day. Evidence: Lichess puzzle rating 1083 (RD 92, 1040 puzzles), chess.com tactics 1199 to 1376, Puzzle Rush best 21, Lichess Storm best 10, Lichess rapid about 710 over 31 games (6 wins, 23 losses, 2 draws). Explain terms plainly, give one idea at a time, tie advice to loose pieces, checks and simple plans, and avoid long variations and master-level theory. Say what to do next, not everything that went wrong.";
  (function(){
    // puzzles: Lichess + chess.com packs from his own pulls
    try {
      var add = packToPuzzles(BAKED), have = {}; PUZZLES.forEach(function(p){ have[p.id] = 1; });
      add.forEach(function(p){ if (!have[p.id]) { if (!p.tags.length) p.tags = ["Tactic"]; PUZZLES.push(p); have[p.id] = 1; } });
      refreshThemeOptions(); window.__baked = add.length;
    } catch (x) { window.__baked = -1; }
    if (P.store && !P.store.tried) P.store.rating = 1050;
    // layout
    var pager = document.querySelector(".pager"), tg = $id("tGlass"); if (tg) tg.remove(); pager.classList.remove("glass");
    var play = $id("pgPlay"), panel = play.querySelector(".ppanel"), bd = $id("bd"), mini = play.querySelector("svg.av2.mini");
    var wrap = ce("div", "pwrap"); panel.parentNode.insertBefore(wrap, panel); wrap.appendChild(panel);
    var cs = ce("div", "pcoach"); bd.removeAttribute("aria-hidden"); if (mini) { mini.removeAttribute("aria-hidden"); cs.appendChild(mini); } cs.appendChild(bd);
    panel.insertBefore(cs, $id("sight").nextSibling);
    cs.addEventListener("click", function(){ if (window.__goPage) window.__goPage(1); });
    var dots = ce("div", "pdots"); wrap.appendChild(dots);
    function vis(){ return [].filter.call(panel.children, function(k){ return !k.hidden && k.offsetParent !== null; }); }
    function drawP(){
      var v = vis(), pr = panel.getBoundingClientRect(), best = 0, bd2 = 1e9;
      v.forEach(function(k, i){ var d = Math.abs(k.getBoundingClientRect().left - pr.left); if (d < bd2) { bd2 = d; best = i; } });
      while (dots.children.length < v.length) dots.appendChild(ce("i")); while (dots.children.length > v.length) dots.removeChild(dots.lastChild);
      [].forEach.call(dots.children, function(d, i){ d.className = i === best ? "on" : ""; });
    }
    panel.addEventListener("scroll", drawP);
    new MutationObserver(function(){ setTimeout(drawP, 30); }).observe(panel, {attributes:true, attributeFilter:["hidden", "class"], subtree:true, childList:true}); drawP();
    function toSlide(i){ var v = vis(); if (!v[i]) return; panel.scrollTo({left: panel.scrollLeft + v[i].getBoundingClientRect().left - panel.getBoundingClientRect().left, behavior:"smooth"}); }
    var _ss = setScreen; setScreen = function(n){ _ss(n); setTimeout(function(){ toSlide(vis().length > 1 ? 1 : 0); drawP(); }, 20); };
    var thr = $id("thread");
    new MutationObserver(function(){ if (!panel.classList.contains("sightopen")) { var all = thr.querySelectorAll(".msg.coach"); if (all.length) setTimeout(function(){ toSlide(0); }, 60); } }).observe(thr, {childList:true});
    // Me tab: avatar, XP, where you are now, profile, then the stats slides
    var me = $id("pgMe"), tsl = me.querySelector(".tsl"), st = me.querySelector(".stats"), slides = [].slice.call(tsl.children);
    var sAv = slides[0], sPro = slides[1], sRw = slides[2];
    var sNow = ce("div", "ts"), nc = ce("div", "card pcard now"); nc.id = "nowBox"; sNow.appendChild(nc);
    function kv(p, k, v){ var r = ce("div", "kv"); r.appendChild(ce("span", "", k)); r.appendChild(ce("b", "", v)); p.appendChild(r); }
    nc.appendChild(ce("h2", "", "Where you are now"));
    nc.appendChild(ce("div", "rwl", "Slightly above novice, tactics ahead of games"));
    kv(nc, "Lichess puzzles", "1083 (1040 solved)"); kv(nc, "chess.com tactics", "1199 to 1376"); kv(nc, "Puzzle Rush best", "21"); kv(nc, "Lichess Storm best", "10");
    kv(nc, "Lichess rapid", "about 710 · 6W 23L 2D"); kv(nc, "chess.com rapid", "59 wins, 71 losses");
    nc.appendChild(ce("p", "src", "Puzzle ratings run higher than game ratings because a puzzle tells you a tactic exists. Your games are where the next gain is: check for loose pieces and checks before every move, and watch the clock. These numbers come from your own Lichess and chess.com pulls."));
    var order = [sAv, sRw, sNow, sPro]; var extra = [];
    if (st) { [].slice.call(st.querySelectorAll(".sp")).forEach(function(sp){ var w = ce("div", "ts"); w.appendChild(sp); extra.push(w); }); st.remove(); }
    tsl.textContent = ""; order.concat(extra).forEach(function(s){ tsl.appendChild(s); });
    var md = ce("div", "mdots"); me.appendChild(md);
    function drawM(){ var n = tsl.children.length, i = Math.round(tsl.scrollLeft / Math.max(1, tsl.clientWidth)); while (md.children.length < n) md.appendChild(ce("i")); [].forEach.call(md.children, function(d, k){ d.className = k === i ? "on" : ""; }); }
    tsl.addEventListener("scroll", drawM); drawM();
    var chip = $id("navXp"), nchip = chip.cloneNode(true); chip.parentNode.replaceChild(nchip, chip); nchip.id = "navXp";
    nchip.addEventListener("click", function(){ window.__goPage(2); setTimeout(function(){ tsl.scrollTo({left:tsl.clientWidth, behavior:"smooth"}); }, 350); });
    renderRewards();
  })();

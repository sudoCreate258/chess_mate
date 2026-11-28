
  // ================= v78: puzzle heat glows round the board; heat, modes and quick chat move to Coach swipe cards =================
  (function(){
    var th = $id("thread"), bw = document.querySelector(".pfront .bwrap"); if (!th) return;
    var cards = [];
    function wrap(title, kids, note){
      var w = document.createElement("div"); w.className = "msg coach hcard2"; w.dataset.greet = "1";
      var h = document.createElement("div"); h.className = "sdh"; h.textContent = title; w.appendChild(h);
      if (note) { var n = document.createElement("div"); n.className = "sdsub"; n.textContent = note; w.appendChild(n); }
      kids.forEach(function(k){ if (k) w.appendChild(k); }); return w;
    }
    function build(){
      var spec = document.querySelector("#pz .spec") || document.querySelector(".hcard2 .spec"), gbm = document.querySelector("#pz .gbm") || document.querySelector(".hcard2 .gbm"), svm = document.querySelector("#pz .svm") || document.querySelector(".hcard2 .svm");
      var pc = document.querySelector(".pcoach");
      var anchor = th.querySelector(".trcard") || th.querySelector(".curopt") || null;
      if (spec) { var c1 = wrap("Puzzle heat", [spec], "Red is cold, violet is hot. Puzzles are aimed above your rating as it climbs; misses cool it. The same heat pulses round the board edge."); cards.push(c1); th.insertBefore(c1, anchor); }
      if (gbm || svm) { var c2 = wrap("Puzzle modes", [gbm, svm], "Gamebreaker and the streak run."); cards.push(c2); th.insertBefore(c2, anchor); }
      if (pc) pc.classList.add("pc-off");
    }
    setTimeout(function(){ try { build(); } catch (e) {} }, 1800);
    setInterval(function(){ try { cards.forEach(function(c){ if (c.parentNode !== th) th.insertBefore(c, th.querySelector(".trcard") || th.querySelector(".curopt") || null); }); } catch (e) {} }, 2000);
    // the heat as light around the board edge
    if (bw) {
      var g = document.createElement("i"); g.className = "heatglow"; g.setAttribute("aria-hidden", "true"); bw.appendChild(g);
      function col(h, a){ return "hsla(" + Math.round(270 * h) + ",85%,52%," + a + ")"; }
      function tick(){
        var H = window.__heat && window.__heat.get && window.__heat.get(); if (!H) return; var h = Math.max(0, Math.min(1, H.h)), puz = false; try { puz = screen === "puzzles"; } catch (e) {}
        var a = puz ? .45 + .5 * h : .12 + .22 * h;
        g.style.setProperty("--hc", col(h, a)); g.style.setProperty("--hc2", col(h, a * .55)); g.style.setProperty("--hs", (3.4 - 2.3 * h).toFixed(2) + "s"); g.classList.toggle("on", puz || h > .5);
      }
      setInterval(tick, 800); tick();
    }
    window.__heatCards = {build:build};
  })();

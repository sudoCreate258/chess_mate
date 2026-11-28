  // ================= v87: reset opponent after three losses; review requests open the board review, not chat =================
  (function(){
    var pf = document.querySelector(".pfront"), host = pf && (pf.querySelector(".mline") || pf.querySelector(".bctl")); if (!pf || !host) return;
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    var bar = document.createElement("div"); bar.className = "wubar"; bar.hidden = true; host.parentNode.insertBefore(bar, host.nextSibling);
    var dismissed = "";
    function streak(){ var l = lj("twincoach-spars", []).filter(function(g){ return g.res; }).slice(-3); if (l.length === 3 && l.every(function(g){ return g.res === "L" || g.res === "R"; })) return l.map(function(g){ return g.t2 || g.t || 0; }).join("|"); return ""; }
    function tick(){
      var scr = ""; try { scr = screen; } catch (e) {}
      var k = streak(), live = false; try { live = !!(B.vs && !B.vs.over); } catch (e) {}
      var lv = document.getElementById("vsLevel"), already = lv && lv.value === "6";
      var show = scr === "spar" && !live && k && k !== dismissed && !already;
      if (!show) { bar.hidden = true; bar.textContent = ""; return; }
      if (!bar.hidden) return; bar.hidden = false; bar.textContent = "";
      var t = document.createElement("span"); t.textContent = "Three losses in a row. Reset with a Victory lap opponent (players you beat), then step back up."; bar.appendChild(t);
      var go = document.createElement("button"); go.type = "button"; go.className = "mrb go"; go.textContent = "Victory lap"; go.addEventListener("click", function(){ if (lv) { lv.value = "6"; lv.dispatchEvent(new Event("change")); } try { toast("Opponent set to Victory lap."); } catch (e) {} dismissed = k; bar.hidden = true; });
      var no = document.createElement("button"); no.type = "button"; no.className = "mrb"; no.textContent = "Not now"; no.addEventListener("click", function(){ dismissed = k; bar.hidden = true; });
      bar.appendChild(go); bar.appendChild(no);
    }
    setInterval(tick, 600);
    var _ask = ask;
    ask = function(text, shown, images){
      var t = String(text || "");
      if (!window.__discussing && t.length < 90 && /^(review (the |my )?last game|let'?s talk about the last game|get the curriculum board ready)/i.test(t.trim()) && window.__study && typeof GAMES !== "undefined" && GAMES[0]) {
        try { window.__goPage(0); window.__study.review(GAMES[0]); toast("Step review of your last game. Blue is you, amber is them."); return Promise.resolve(); } catch (e) {}
      }
      return _ask.apply(this, arguments);
    };
  })();

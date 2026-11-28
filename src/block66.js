  // ================= v90: the ribbon owns the row. Suggest appears only after the user goes idle, and never during a review / masters / sequence session =================
  (function(){
    var root = document.documentElement, bar = document.querySelector(".sgb"); if (!bar) return;
    var last = Date.now(), IDLE = 25000;
    function study(){ try { var s = window.__study && window.__study.state(); return !!(s && s.live && s.kind !== "menu" && s.kind !== "notes"); } catch (e) { return false; } }
    function sparLive(){ try { return !!(B.vs && !B.vs.over); } catch (e) { return false; } }
    function onPlay(){ try { var pg = document.querySelector(".pager"); return Math.round(pg.scrollLeft / Math.max(1, pg.clientWidth)) === 0; } catch (e) { return true; } }
    function act(e){ var t = e && e.target; if (t && t.closest && t.closest(".sgb")) return; last = Date.now(); if (root.classList.contains("sugon")) root.classList.remove("sugon"); }
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function(n){ document.addEventListener(n, act, true); });
    setInterval(function(){
      var idle = Date.now() - last >= IDLE, show = idle && !study() && !sparLive() && onPlay();
      if (study() || sparLive()) show = false;
      root.classList.toggle("sugon", show);
    }, 1000);
    window.__sugIdle = {reset:function(){ last = Date.now(); }, ms:IDLE};
  })();

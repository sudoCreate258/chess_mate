  // ---- v41b: a fresh reply gets the whole card; the question returns after two minutes or on "Another"
  (function(){
    var $ = $id, cs = document.querySelector(".pcoach"), thr = $("thread"); if (!cs || !thr) return; var t0 = Date.now(), tmr = null;
    function fresh(on){ cs.classList.toggle("fresh", on); clearTimeout(tmr); if (on) { cs.scrollTop = 0; tmr = setTimeout(function(){ fresh(false); }, 120000); } }
    new MutationObserver(function(){ if (Date.now() - t0 < 2500) return; fresh(true); }).observe(thr, {childList:true, subtree:true, characterData:true});
    $("bqN").addEventListener("click", function(){ fresh(false); });
    cs.addEventListener("click", function(e){ if (cs.classList.contains("fresh") && e.target.closest(".bd")) { /* tapping the reply opens the Coach tab as before */ } });
  })();

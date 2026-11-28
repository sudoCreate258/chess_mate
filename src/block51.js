  // ===== block51: on the Play page the Pip bar sits under the board, above the coach and spar options; captured pieces are silhouettes on the board =====
  (function(){
    var bar = document.querySelector(".sgb"), pw = document.querySelector(".pfront .pwrap"), pager = document.querySelector(".pager"), root = document.documentElement;
    if (!bar || !pw || !pager) return;
    function onPlay(){ return Math.round(pager.scrollLeft / Math.max(1, pager.clientWidth)) === 0; }
    function place(){
      var inl = onPlay();
      if (inl && bar.parentNode !== pw.parentNode) { var trw = pw.parentNode.querySelector(".toprow"); pw.parentNode.insertBefore(bar, trw ? trw.nextSibling : pw); bar.classList.add("sgb-inline"); root.classList.add("barin"); }
      else if (!inl && bar.parentNode !== document.body) { document.body.appendChild(bar); bar.classList.remove("sgb-inline"); root.classList.remove("barin"); }
      else return;
      try { window.dispatchEvent(new Event("resize")); } catch (e) {}
    }
    pager.addEventListener("scroll", place); place(); setTimeout(place, 600);
  })();

  // ================= v112: the caption under the board shows one line on phones; tap it to read the rest =================
  (function(){
    var line = document.querySelector(".pfront .mline"); if (!line) return;
    line.setAttribute("role", "button"); line.tabIndex = 0; line.setAttribute("aria-expanded", "false");
    function set(on){ line.classList.toggle("mopen", on); line.setAttribute("aria-expanded", on ? "true" : "false"); }
    line.addEventListener("click", function(){ set(!line.classList.contains("mopen")); });
    line.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set(!line.classList.contains("mopen")); } });
    // new text (block60 rewrites data-k with it) starts collapsed again
    try { new MutationObserver(function(){ set(false); }).observe(line, {attributes:true, attributeFilter:["data-k"]}); } catch (e) {}
  })();

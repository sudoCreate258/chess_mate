  // ================= v114: Study menu, Puzzles section: drill pins and removing the defender, from the existing theme tags =================
  (function(){
    // tags as packToPuzzles names them (Lichess "pin", "capturingDefender" through tagName); built-in puzzles never carry them
    var THEMES = [["Pin", "Pins"], ["Capturing the defender", "Removes the defender"]];
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function count(tag){ var n = 0; try { PUZZLES.forEach(function(p){ if (p.tags && p.tags.indexOf(tag) > -1) n++; }); } catch (e) {} return n; }
    function go(tag){
      var f = "m:" + tag;
      try { if (![].some.call(pzFilter.options, function(o){ return o.value === f; })) { var o = el("option", "", tag); o.value = f; pzFilter.appendChild(o); } } catch (e) {}
      try { window.__study.close(); } catch (e) {}
      try { window.__goPage(0); } catch (e) {}
      puzGo(f);
    }
    function section(ex){
      var d = el("div", "mtsec mtpz"); d.appendChild(el("b", "", "Puzzles: by theme"));
      var none = true;
      THEMES.forEach(function(t){
        var n = count(t[0]), b = el("button", "mtb" + (n ? " go" : ""), t[1] + " (" + n + ")"); b.type = "button"; b.dataset.tag = t[0];
        if (n) { none = false; b.addEventListener("click", function(){ go(t[0]); }); } else b.disabled = true;
        d.appendChild(b);
      });
      if (none) { var n = el("small", "", "No puzzles with these themes yet. Import a Lichess puzzle pack; its pin and capturing-the-defender tags fill these."); n.style.fontSize = "12px"; d.appendChild(n); } // .mtsec small inherits about 10.4px
      var data = ex.querySelector(".mtdata"); ex.insertBefore(d, data || null);
    }
    setInterval(function(){
      var S = window.__study && window.__study.state(); if (!S || !S.live || S.kind !== "menu") return; var ex = document.querySelector(".mtx2"); if (ex && ex.querySelector(".mtsec") && !ex.querySelector(".mtpz")) section(ex);
    }, 500);
  })();

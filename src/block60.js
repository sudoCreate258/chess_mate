
  // ================= v82: no panel under the board. Puzzle and spar controls ride in a ribbon under the board controls =================
  (function(){
    var $ = $id, pf = document.querySelector(".pfront"), bctl = pf && pf.querySelector(".bctl"); if (!pf || !bctl) return;
    var rib = document.createElement("div"); rib.className = "mribbon"; rib.hidden = true;
    var line = document.createElement("div"); line.className = "mline"; line.hidden = true;
    bctl.parentNode.insertBefore(rib, bctl.nextSibling); bctl.parentNode.insertBefore(line, rib.nextSibling);
    function chip(label, cls, fn){ var b = document.createElement("button"); b.type = "button"; b.className = "mrb" + (cls ? " " + cls : ""); b.textContent = label; b.addEventListener("click", fn); return b; }
    function proxy(id, cls, label){ var o = $(id); if (!o || o.hidden) return null; return chip(label || o.textContent.trim() || id, cls, function(){ o.click(); setTimeout(refresh, 120); }); }
    function txt(id){ var e = $(id); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }
    var lastKey = "";
    function refresh(){
      var scr = ""; try { scr = screen; } catch (e) {}
      var items = [], msg = "", title = "";
      if (scr === "spar") {
        var live = false; try { live = !!(B.vs && !B.vs.over); } catch (e) {}
        if (live) { ["vsStop", "vsPause", "vsDraw"].forEach(function(id){ var c = proxy(id, id === "vsStop" ? "" : ""); if (c) items.push(c); }); }
        else {
          var n = proxy("vsNew", "go"); if (n) items.push(n); var h = proxy("vsHere"); if (h) items.push(h);
          var ptr = document.querySelector(".sdptr"); if (ptr) items.push(chip(ptr.textContent.replace(/\(change in Me\)/, "").trim() + " · Me", "mrme", function(){ try { window.__goPage(2); } catch (e) {} setTimeout(function(){ try { window.__sparDetails.open(); } catch (e) {} }, 300); }));
        }
      } else if (scr === "puzzles") {
        var head = txt("pzTitle"), rate = txt("pzRate");
        if (head) title = head.replace(/^Puzzle\s*·\s*/, "") + (rate ? " · " + rate.replace(/ · worth.*$/, "") : "");
        ["pzNext", "pzShow", "pzHint", "pzExit"].forEach(function(id){ var c = proxy(id, id === "pzNext" ? "go" : ""); if (c) items.push(c); });
        var f = $("pzFilter"); if (f) { f.classList.add("mrsel"); items.push(f); }
        msg = [txt("pzMsg"), txt("pzIdea")].filter(Boolean).join(" ");
      }
      if (!msg && !title) { var cp = txt("bcap"); if (cp && !/^Free play/.test(cp)) msg = cp; }
      var key = items.map(function(i){ return i.textContent; }).join("|") + "#" + scr;
      // keep the filter select out of the ribbon rebuild loop
      if (key !== lastKey || rib.dataset.s !== scr) { lastKey = key; rib.dataset.s = scr; var keep = $("pzFilter"); [].slice.call(rib.children).forEach(function(c){ if (c !== keep) c.remove(); else rib.removeChild(c); }); items.forEach(function(i){ rib.appendChild(i); }); }
      rib.hidden = !items.length;
      var full = (title ? title + "\n" : "") + msg; if (line.dataset.k !== full) { line.dataset.k = full; line.textContent = ""; if (title) { var st = document.createElement("b"); st.textContent = title; line.appendChild(st); line.appendChild(document.createElement("br")); } line.appendChild(document.createTextNode(msg)); } line.hidden = !full;
      if (scr !== "puzzles" && f && f.parentNode === rib) { var z = $("pz"); if (z) { var ctl = z.querySelector(".pzctl"); (ctl || z).insertBefore(f, (ctl || z).firstChild); } }
    }
    setInterval(refresh, 450); refresh();
    var _ss = setScreen; setScreen = function(n){ _ss.apply(this, arguments); setTimeout(refresh, 60); };
    window.__mribbon = {refresh:refresh};
  })();

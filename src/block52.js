  // ===== block52: Pip speaks in a banner, not a bubble: one line that scrolls itself, tap to read everything in a scrollable sheet =====
  (function(){
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var bar = document.querySelector(".sgb"); if (!bar) return;
    var bn = el("div", "pipbn"); bn.hidden = true; bn.setAttribute("role", "status");
    var txt = el("div", "pbnt"), inner = el("span", "pbni"); txt.appendChild(inner); bn.appendChild(txt);
    var more = el("button", "pbnm", "Read"); more.type = "button"; more.setAttribute("aria-label", "Read the whole message"); bn.appendChild(more);
    var sheet = el("div", "pipsheet"); sheet.hidden = true; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "Pip and coach messages");
    var sh = el("div", "pshead"); sh.appendChild(el("b", null, "Messages")); var cl = el("button", null, "Close"); cl.type = "button"; sh.appendChild(cl); var sb = el("div", "psbody"); sheet.appendChild(sh); sheet.appendChild(sb); document.body.appendChild(sheet);
    var HIST = [], hideT = 0, anim = null, held = false;
    function lastCoach(){ var all = document.querySelectorAll("#thread .msg.coach"), m = all[all.length - 1]; if (!m || m.dataset.greet) return ""; var sp = m.querySelector("span:not(.tag)"); return sp ? sp.textContent : ""; }
    function drawSheet(){
      sb.textContent = ""; var lc = lastCoach();
      if (lc) { var c = el("div", "psm coach"); c.appendChild(el("div", "pst", "Coach, latest reply")); c.appendChild(el("div", "psx", lc)); sb.appendChild(c); }
      HIST.slice().reverse().forEach(function(h){ var c = el("div", "psm"); c.appendChild(el("div", "pst", "Pip · " + new Date(h.t).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}))); c.appendChild(el("div", "psx", h.text)); sb.appendChild(c); });
      if (!sb.children.length) sb.appendChild(el("div", "psx", "Nothing yet. Pip and the coach will speak here."));
      var go = el("button", "psgo", "Open the Coach chat"); go.type = "button"; go.addEventListener("click", function(){ sheet.hidden = true; try { window.__goPage(1); } catch (e) {} }); sb.appendChild(go);
    }
    function open(){ drawSheet(); sheet.hidden = false; held = true; sb.scrollTop = 0; }
    function close(){ sheet.hidden = true; held = false; arm(4000); }
    cl.addEventListener("click", close); more.addEventListener("click", open); txt.addEventListener("click", open);
    function ticker(){
      try { if (anim) anim.cancel(); } catch (e) {} anim = null; inner.style.transform = "";
      var ov = inner.scrollWidth - txt.clientWidth; if (false && ov > 4 && inner.animate) { anim = inner.animate([{transform:"translateX(0)"}, {transform:"translateX(-" + ov + "px)"}], {duration:Math.max(2500, ov * 22), delay:900, fill:"forwards", easing:"linear"}); }
    }
    function arm(ms){ clearTimeout(hideT); hideT = setTimeout(function(){ var tray = document.querySelector(".pipacts"); if (held || (tray && !tray.hidden)) return arm(3000); bn.hidden = true; }, ms); }
    function sayBanner(text){
      text = String(text || "").trim(); if (!text) return; HIST.push({t:Date.now(), text:text}); if (HIST.length > 12) HIST.shift();
      inner.textContent = text; bn.classList.toggle("cur", /\b(games?|review|rematch|lost|loss|blunder\w*|rehab|curriculum|uploaded|hold it|old opponents?)\b/i.test(text)); bn.hidden = false; more.hidden = text.length < 40 && !lastCoach(); setTimeout(ticker, 60); arm(Math.max(7000, text.length * 110));
    }
    var _ps = window.__pipSaid; window.__pipSaid = function(t){ if (_ps) _ps(t); sayBanner(t); };
    // a new coach reply gets a banner line too (the full text is one tap away)
    var th = document.getElementById("thread");
    if (th) new MutationObserver(function(muts){ muts.forEach(function(m){ [].forEach.call(m.addedNodes, function(nd){ if (nd.nodeType === 1 && nd.classList.contains("msg") && nd.classList.contains("coach") && !nd.dataset.greet) setTimeout(function(){ var sp = nd.querySelector("span:not(.tag)"); if (sp && sp.textContent.length > 20 && !document.documentElement.hasAttribute("data-quiet") && screenOnPlay()) sayBanner("Coach: " + sp.textContent.replace(/\s+/g, " ")); }, 3200); }); }); }).observe(th, {childList:true});
    function screenOnPlay(){ try { var pg = document.querySelector(".pager"); return Math.round(pg.scrollLeft / Math.max(1, pg.clientWidth)) === 0; } catch (e) { return true; } }
    // the action pills (Coach, Hint, Show it...) live inside the banner
    function adopt(){ var tray = document.querySelector(".pipacts"); if (tray && tray.parentNode !== bn) bn.insertBefore(tray, more); if (tray && !tray.hidden && bn.hidden) bn.hidden = false; }
    // the banner rides with the Pip bar
    function dock(){
      adopt(); var inline = bar.classList.contains("sgb-inline");
      if (inline) { if (bn.parentNode !== bar.parentNode || bn.previousSibling !== bar) bar.parentNode.insertBefore(bn, bar.nextSibling); bn.classList.remove("fixed"); }
      else { if (bn.parentNode !== document.body) document.body.appendChild(bn); bn.classList.add("fixed"); }
    }
    setInterval(dock, 500); dock();
    window.__pipbn = {say:sayBanner, open:open, hist:function(){ return HIST; }};
  })();

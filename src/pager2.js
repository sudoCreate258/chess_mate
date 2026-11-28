  (function buildPager(){
    function e(tag, cls){ var x = document.createElement(tag); if (cls) x.className = cls; return x; }
    function $(id){ return document.getElementById(id); }
    var app = document.querySelector(".app"), pager = e("div", "pager"), nav = e("nav", "pnav"), names = ["Play", "Coach", "Stats", "Twin"], pg = {}, tabs = [];
    names.forEach(function(n, i){ var s = e("section", "pg pg-" + n.toLowerCase()); s.id = "pg" + n; pg[n] = s; pager.appendChild(s);
      var b = e("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", function(){ goPage(i); }); nav.appendChild(b); tabs.push(b); });
    var tools = document.querySelector(".tools"), tf = $("tFocus"); if (tf) tf.remove();
    var glass = e("button"); glass.type = "button"; glass.id = "tGlass"; glass.textContent = "See-through"; tools.insertBefore(glass, tools.firstChild); nav.appendChild(tools);
    var gOn = true; try { gOn = localStorage.getItem("twincoach-glass") !== "0"; } catch (x) {}
    function drawGlass(){ pager.classList.toggle("glass", gOn); glass.setAttribute("aria-pressed", gOn ? "true" : "false"); }
    glass.addEventListener("click", function(){ gOn = !gOn; try { localStorage.setItem("twincoach-glass", gOn ? "1" : "0"); } catch (x) {} drawGlass(); });
    drawGlass();
    // Play: the conversation is the backdrop, the board sits in front, extra panels slide sideways
    var play = pg.Play, bd = e("div", "bd"); bd.id = "bd"; bd.setAttribute("aria-hidden", "true"); play.appendChild(bd);
    var front = e("div", "pfront"); play.appendChild(front);
    front.appendChild(document.querySelector(".screens")); front.appendChild($("clocks")); front.appendChild(document.querySelector(".bwrap")); front.appendChild($("bctl"));
    var panel = e("div", "ppanel"), notes = e("div", "pnotes"); notes.appendChild($("opn")); notes.appendChild($("bcap"));
    [$("train"), $("vs"), $("pz"), notes, $("mirror")].forEach(function(x){ if (x) panel.appendChild(x); }); front.appendChild(panel);
    play.appendChild($("sight"));
    var comp = e("div", "pcomp"); comp.appendChild(editNote); comp.appendChild($("err")); comp.appendChild($("form")); front.appendChild(comp);
    editNote.querySelector("#editCancel").addEventListener("click", cancelEdit);
    // Coach: messages are cards that slide sideways
    var cp = pg.Coach; cp.appendChild(document.querySelector(".chead")); cp.appendChild($("chips")); cp.appendChild($("thread")); cp.appendChild(document.querySelector(".picker"));
    // Stats: four slides (games, system, style, twin synopsis). Twin: the avatar.
    var st = document.querySelector(".stats"), strip = $("strip"), cards = document.querySelectorAll(".rail .card");
    if (cards[1]) { var sec = e("section", "sp spsyn"); while (cards[1].firstChild) sec.appendChild(cards[1].firstChild); strip.appendChild(sec); var dd = e("i"); $("dots").appendChild(dd); }
    pg.Stats.appendChild(st); if (cards[0]) pg.Twin.appendChild(cards[0]);
    app.parentNode.insertBefore(nav, app); app.parentNode.insertBefore(pager, app); app.hidden = true; app.style.display = "none";
    function goPage(i){ pager.scrollTo({left:i * pager.clientWidth, behavior:"smooth"}); }
    window.__goPage = goPage;
    function mark(){ var i = Math.round(pager.scrollLeft / Math.max(1, pager.clientWidth)); tabs.forEach(function(b, k){ b.setAttribute("aria-current", k === i ? "page" : "false"); }); }
    pager.addEventListener("scroll", mark); mark();
    var thr = $("thread");
    function renderBd(){
      var msgs = [].slice.call(thr.querySelectorAll(".msg")).slice(-3); bd.textContent = "";
      msgs.forEach(function(m){ var sp = m.querySelector("span:not(.tag)"), p = e("p", m.classList.contains("me") ? "me" : "co"); p.textContent = sp ? sp.textContent : ""; bd.appendChild(p); });
      thr.scrollLeft = thr.scrollWidth;
    }
    new MutationObserver(renderBd).observe(thr, {childList:true, subtree:true, characterData:true}); renderBd();
    // when the screen changes, show that screen's panel first
    var _setScreen = setScreen; setScreen = function(n){ _setScreen(n); panel.scrollLeft = 0; };
  })();

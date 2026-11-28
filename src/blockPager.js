  // ---- Horizontal pager: Play (board over the conversation), Coach, Stats, Twin. Edit earlier messages.
  var EDIT = null, ELOG = [];
  var editNote = document.createElement("div"); editNote.className = "editnote"; editNote.hidden = true;
  editNote.innerHTML = '<span>Editing an earlier message. Replies after it will be replaced.</span> <button type="button" id="editCancel">Cancel</button>';
  function startEdit(div){
    EDIT = div; q.value = div.dataset.raw || ""; editNote.hidden = false; send.textContent = "Resend"; if (window.__goPage) window.__goPage(0); q.focus();
  }
  function cancelEdit(){ EDIT = null; editNote.hidden = true; send.textContent = "Send"; q.value = ""; }
  function applyEdit(){
    var el = EDIT; EDIT = null; editNote.hidden = true; send.textContent = "Send";
    var k = ELOG.findIndex(function(e){ return e.el === el; });
    if (k > -1) { var dropped = ELOG.splice(k); history = history.filter(function(h){ return !dropped.some(function(d){ return d.u === h || d.a === h; }); }); }
    var n = el; while (n) { var nx = n.nextSibling; n.remove(); n = nx; }
  }
  var _ask4 = ask; ask = function(t, s, i){ if (busy) return; if (EDIT && (t || "").trim()) applyEdit(); return _ask4.call(this, t, s, i); };
  (function buildPager(){
    function e(tag, cls){ var x = document.createElement(tag); if (cls) x.className = cls; return x; }
    function $(id){ return document.getElementById(id); }
    var app = document.querySelector(".app"), pager = e("div", "pager"), nav = e("nav", "pnav"), names = ["Play", "Coach", "Stats", "Twin"], pg = {}, tabs = [];
    names.forEach(function(n, i){ var s = e("section", "pg pg-" + n.toLowerCase()); s.id = "pg" + n; pg[n] = s; pager.appendChild(s);
      var b = e("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", function(){ goPage(i); }); nav.appendChild(b); tabs.push(b); });
    var tools = document.querySelector(".tools"); var tf = $("tFocus"); if (tf) tf.remove(); nav.appendChild(tools);
    // Play: conversation as backdrop, board in front
    var play = pg.Play, bd = e("div", "bd"); bd.id = "bd"; bd.setAttribute("aria-hidden", "true"); play.appendChild(bd);
    var front = e("div", "pfront"); play.appendChild(front);
    front.appendChild(document.querySelector(".screens")); front.appendChild(document.querySelector(".bwrap")); front.appendChild($("bctl"));
    var panel = e("div", "ppanel"); ["train", "clocks", "vs", "pz", "sight", "opn", "bcap", "mirror"].forEach(function(id){ var x = $(id); if (x) panel.appendChild(x); }); front.appendChild(panel);
    var comp = e("div", "pcomp"); comp.appendChild(editNote); comp.appendChild($("err")); comp.appendChild($("form")); front.appendChild(comp);
    $("editCancel").addEventListener("click", cancelEdit);
    // Coach
    var cp = pg.Coach; cp.appendChild(document.querySelector(".chead")); cp.appendChild($("chips")); cp.appendChild($("thread")); cp.appendChild(document.querySelector(".picker"));
    // Stats + Twin
    pg.Stats.appendChild(document.querySelector(".stats")); var cards = document.querySelectorAll(".rail .card"); if (cards[1]) pg.Stats.appendChild(cards[1]); if (cards[0]) pg.Twin.appendChild(cards[0]);
    app.parentNode.insertBefore(nav, app); app.parentNode.insertBefore(pager, app); app.hidden = true; app.style.display = "none";
    function goPage(i){ pager.scrollTo({left:i * pager.clientWidth, behavior:"smooth"}); }
    window.__goPage = goPage;
    function mark(){ var i = Math.round(pager.scrollLeft / Math.max(1, pager.clientWidth)); tabs.forEach(function(b, k){ b.setAttribute("aria-current", k === i ? "page" : "false"); }); }
    pager.addEventListener("scroll", mark); mark();
    // backdrop = the last turns of the conversation
    var thr = $("thread");
    function renderBd(){
      var msgs = [].slice.call(thr.querySelectorAll(".msg")).slice(-3); bd.textContent = "";
      msgs.forEach(function(m){ var sp = m.querySelector("span:not(.tag)"), p = e("p", m.classList.contains("me") ? "me" : "co"); p.textContent = sp ? sp.textContent : ""; bd.appendChild(p); });
      bd.scrollTop = bd.scrollHeight;
    }
    new MutationObserver(renderBd).observe(thr, {childList:true, subtree:true, characterData:true}); renderBd();
    // translucent board and visible text while idle; solid board and faded text while playing
    var lastTouch = 0; document.querySelector(".bwrap").addEventListener("pointerdown", function(){ lastTouch = Date.now(); upd(); });
    function playing(){ return !!(B.vs || (P.cur && !P.solved) || (!sg.hidden && SG.q && !SG.q.done) || Date.now() - lastTouch < 8000); }
    function upd(){ pager.classList.toggle("playing", playing()); }
    setInterval(upd, 1000); upd();
  })();

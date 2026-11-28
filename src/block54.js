
  // ================= v73: Spar details live on the Coach tab =================
  (function(){
    var $ = $id;
    var card = document.createElement("div"); card.className = "sdcard sp";
    var h = document.createElement("div"); h.className = "sdh"; h.textContent = "Spar details"; card.appendChild(h);
    var sub = document.createElement("div"); sub.className = "sdsub"; sub.textContent = "Opponent pack, AI style, game note, Mirror and your record. The Play tab keeps only opponent, side, clock, pace and New game."; card.appendChild(sub);
    function sec(title){ var s = document.createElement("div"); s.className = "sdsec"; var t = document.createElement("div"); t.className = "sdt"; t.textContent = title; s.appendChild(t); card.appendChild(s); return s; }
    var sOpp = sec("Opponent"), sPack = sec("Opponent pack and AI style"), sNote = sec("This game"), sMir = sec("Mirror"), sSet = sec("Game settings"), sRec = sec("Record and open games");
    var moved = false;
    function mv(id, to){ var n = $(id); if (n && n.parentNode !== to) to.appendChild(n); }
    function moveAll(){
      mv("vsSide", sSet); mv("vsTc", sSet); mv("vsPace", sSet);
      mv("vsLevel", sOpp); mv("mslide", sOpp);
      ["scoutLoad", "scoutClear"].forEach(function(i){ mv(i, sPack); });
      var as = document.querySelector(".aistyle"); if (as && as.parentNode !== sPack) sPack.appendChild(as);
      mv("scoutInfo", sPack);
      var pn = document.querySelector(".pnotes"); if (pn && pn.parentNode !== sNote) sNote.appendChild(pn);
      mv("mirror", sMir);
      var rec = [].slice.call(document.querySelectorAll(".sparrec")).filter(function(b){ return !b.closest("#pgMe"); });
      rec.forEach(function(b){ if (b.parentNode !== sRec) sRec.appendChild(b); });
      if (!rec.length && !sRec.children[1]) { var r = document.createElement("div"); r.className = "ingames sparrec"; sRec.appendChild(r); }
      moved = true;
    }
    var me = $("pgMe"), tsl = me && me.querySelector(".tsl"), slide = document.createElement("div"); slide.className = "ts sdslide"; slide.appendChild(card);
    function mount(){ if (tsl && slide.parentNode !== tsl) { var k = [].slice.call(tsl.children); tsl.insertBefore(slide, k.length > 1 ? k[k.length - 1] : null); } }
    moveAll(); mount();
    var grp = me && me.querySelector(".mgroups");
    if (grp) { var gb = document.createElement("button"); gb.type = "button"; gb.textContent = "Spar"; gb.addEventListener("click", function(){ slide.scrollIntoView({inline:"start", block:"start"}); }); grp.appendChild(gb); }
    function show(){ slide.scrollIntoView({inline:"start", block:"start"}); }
    // leave a pointer on the Play spar panel
    var vs = $("vs");
    if (vs) {
      var ptr = document.createElement("button"); ptr.type = "button"; ptr.className = "sdptr"; ptr.textContent = "Opponent: change in Me";
      ptr.addEventListener("click", function(){ try { window.__goPage(2); } catch (e) {} setTimeout(function(){ show(); }, 250); });
      vs.appendChild(ptr);
    }
    function ptrTxt(){ var l = $("vsLevel"); if (l && l.selectedIndex >= 0) var tc = $("vsTc"), sd = $("vsSide"); ptr.textContent = l.options[l.selectedIndex].text.split(":")[0].slice(0, 22) + " · " + (tc ? tc.options[tc.selectedIndex].text : "") + " · " + (sd ? sd.options[sd.selectedIndex].text.replace("I play: ", "").replace("I play ", "") : "") + " (change in Me)"; }
    ptrTxt(); setInterval(ptrTxt, 1500);
    window.__sparDetails = {card: card, open: function(){ try { window.__goPage(2); } catch (e) {} setTimeout(function(){ show(); }, 250); }};
    window.dispatchEvent(new Event("resize"));
  })();

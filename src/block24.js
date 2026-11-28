  // ================= v27: spectrum heat meter (puzzle difficulty follows it) =================
  (function(){
    var $ = $id, HK = "twincoach-heat", BANDS = ["red","orange","yellow","green","blue","violet"];
    function hload(){ var o = null; try { o = JSON.parse(localStorage.getItem(HK) || "null"); } catch (e) {} o = o || {h:.3, day:dayKey(), n:0, trend:0, band:-1, bandDay:""}; if (o.day !== dayKey()) { o.h = Math.max(.1, o.h * .88); o.day = dayKey(); o.trend = 0; } return o; }   // a day away cools you a little: rust
    var H = hload(); function hsave(){ try { localStorage.setItem(HK, JSON.stringify(H)); } catch (e) {} }
    function bandOf(h){ return Math.min(5, Math.floor(h * 6)); }
    function nm(h){ return Math.round(700 - 320 * h); }   // red end 700 nm to violet end 380 nm
    function col(h){ return "hsl(" + Math.round(270 * h) + ",78%,48%)"; }
    // ---- meter in the puzzle header
    var head = document.querySelector("#pz .pzhead");
    var wrap = document.createElement("div"); wrap.className = "spec"; wrap.innerHTML = '<div class="specbar"><i class="specmk" id="specMk"></i></div><span class="speclb" id="specLb"></span>';
    head.parentNode.insertBefore(wrap, head.nextSibling);
    function paint(){
      var mk = $("specMk"); if (!mk) return; mk.style.left = (H.h * 100) + "%"; mk.style.background = col(H.h);
      var word = H.trend > .02 ? "climbing" : H.trend < -.02 ? "cooling" : "holding";
      $("specLb").textContent = BANDS[bandOf(H.h)] + " " + nm(H.h) + " nm · " + word;
    }
    // ---- difficulty follows the heat: aim above or below your rating
    var _pick9 = pickPuzzle;
    pickPuzzle = function(){
      var st = P.store, r0 = st.rating; st.rating = r0 + Math.round((H.h - .35) * 500);
      try { return _pick9.apply(this, arguments); } finally { st.rating = r0; }
    };
    // ---- one event per puzzle: solve, hint or miss
    function heatUpdate(sc, p, prevOk, think){
      if (!p) return; var diff = p.rating - P.store.rating, exp = Math.max(15, Math.min(90, 20 + (p.rating - 600) / 20)), fast = think < exp * .6, d = 0, note = "";
      if (sc === 1) { d = .05 + (fast ? .03 : 0) + (diff >= 100 ? .03 : 0) + (P.store.streak >= 5 ? .02 : 0); note = diff >= 100 ? "Hard one, clean." : fast ? "Fast and clean." : ""; }
      else if (sc === .5) { d = diff <= -150 ? -.03 : 0; note = diff <= -150 ? "A hint on an easy one." : ""; }
      else {
        if (prevOk) { d = -.1; note = "You solved this one before. It should be known."; }
        else if (think < 8) { d = -.06; note = "Too fast. Name the goal first."; }
        else if (diff <= -100) { d = -.12; note = "Silly miss: this was below your level."; }
        else if (diff >= 150) { d = -.01; note = "Above your level. Study it, no penalty."; }
        else d = -.04;
      }
      var before = H.h; H.h = Math.max(0, Math.min(1, H.h + d)); H.trend = H.trend * .6 + d * .4; H.n++; var b = bandOf(H.h);
      if (b > bandOf(before) && H.bandDay !== dayKey() + b) { H.bandDay = dayKey() + b; try { award(5, "reached " + BANDS[b]); } catch (e) {} note = "Into " + BANDS[b] + ". " + note; try { fxSet("hot", .35 + .1 * b, 3500); } catch (e) {} }
      if (d <= -.1) { try { fxSet("snow", .5, 4000); setMood("cold", 3000); } catch (e) {} }
      hsave(); paint(); if (note) toast(note);
    }
    var _ru9 = ratingUpdate;
    ratingUpdate = function(sc){
      var fresh = !P.rated && P.cur, p = P.cur, st = P.store, prevOk = !!(p && st.done[p.id] && st.done[p.id].ok), think = (Date.now() - (P.t0 || Date.now())) / 1000;
      var diffBase = P.store.rating; _ru9.apply(this, arguments);
      if (fresh) { var keep = P.store.rating; P.store.rating = diffBase; try { heatUpdate(sc, p, prevOk, think); } finally { P.store.rating = keep; } }
    };
    var _sp9 = startPuzzle; startPuzzle = function(p){ _sp9(p); paint(); };
    // ---- coach hears it
    function heatBrief(){ return "Heat meter (spectrum, red low to violet high): " + BANDS[bandOf(H.h)] + ", " + (H.trend > .02 ? "climbing" : H.trend < -.02 ? "cooling after misses" : "holding") + ". Puzzles are aimed " + Math.round((H.h - .35) * 500) + " rating points from his level. Acknowledge steady growth; call out misses on puzzles below his level as lapses to fix."; }
    var _wt9 = wrapTurn; wrapTurn = function(text){ var r = _wt9(text); var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + heatBrief() + r.slice(i) : r; };
    window.__heat = {get:function(){ return H; }, upd:heatUpdate, paint:paint};
    paint();
  })();

  // ===== block47: opening pace: a short clock per move for your first ten moves; the board visibly decays as time runs out, nothing is played for you =====
  (function(){
    var PK = "twincoach-pace", pace = 8;
    try { var sv = localStorage.getItem(PK); if (sv !== null) pace = +sv; } catch (e) {}
    var tc = document.getElementById("vsTc"), sel = document.createElement("select"); sel.id = "vsPace"; sel.setAttribute("aria-label", "Opening pace");
    [[0, "Opening pace: off"], [12, "Opening pace: 12s a move"], [8, "Opening pace: 8s a move"], [5, "Opening pace: 5s a move"]].forEach(function(o){ var x = document.createElement("option"); x.value = o[0]; x.textContent = o[1]; sel.appendChild(x); });
    sel.value = String(pace); if (sel.value !== String(pace)) sel.value = "8";
    if (tc && tc.parentNode) tc.parentNode.insertBefore(sel, tc.nextSibling);
    sel.addEventListener("change", function(){ pace = +sel.value; try { localStorage.setItem(PK, String(pace)); } catch (e) {} clear(); try { renderBoard(); } catch (e) {} });
    var pill = document.createElement("div"); pill.className = "pacepill"; pill.hidden = true; pill.innerHTML = '<span class="pt"></span><i><u></u></i>';
    var ck = document.getElementById("clocks"); if (ck && ck.parentNode) ck.parentNode.insertBefore(pill, ck);
    var T = null, key = "", t0 = 0, lost = 0, hidAt = 0, LIMIT = 20;
    function clear(){ clearInterval(T); T = null; pill.hidden = true; key = ""; try { setDecay(0); } catch (e) {} }
    function active(){ return pace > 0 && B.vs && !B.vs.over && !B.vs.thinking && !B.game && B.chess.turn() === B.vs.user && B.chess.history().length < LIMIT && !gameStatus(); }
    var decay = document.createElement("div"); decay.className = "decayveil"; var bw = document.querySelector(".pfront .bwrap"); if (bw) bw.appendChild(decay);
    function setDecay(d){ decay.style.setProperty("--d", String(Math.max(0, Math.min(1, d)))); decay.style.display = d > 0.02 ? "block" : "none"; }
    function tick(){
      if (!active()) { clear(); return; }
      var fen = B.chess.fen(), k = fen; if (k === key) return; clear(); key = k; t0 = Date.now(); lost = 0; pill.hidden = false;
      var lim = pace * 1000, num = Math.ceil((B.chess.history().length + 1) / 2);
      T = setInterval(function(){
        if (document.hidden) { if (!hidAt) hidAt = Date.now(); return; } if (hidAt) { t0 += Date.now() - hidAt; hidAt = 0; }
        var el = Date.now() - t0, left = Math.max(0, lim - el), over = Math.max(0, Math.round((el - lim) / 1000));
        pill.firstChild.textContent = left > 0 ? "Opening, move " + num + " of 10: " + Math.ceil(left / 1000) + "s" : "Late by " + over + "s. Nothing is played for you.";
        pill.querySelector("u").style.width = (100 * left / lim) + "%"; pill.className = "pacepill" + (left < lim * .35 ? " low" : "") + (left <= 0 ? " late" : "");
        setDecay(1 - left / lim + (left <= 0 ? Math.min(.15, over * .03) : 0));
      }, 100);
    }
    var _rb = renderBoard; renderBoard = function(){ var r = _rb.apply(this, arguments); try { tick(); } catch (e) {} return r; };
    window.__pace = {get:function(){ return pace; }, set:function(v){ sel.value = String(v); sel.dispatchEvent(new Event("change")); }};
  })();


  // ================= v76: the Train notes live on the Coach tab as swipe cards =================
  (function(){
    var th = $id("thread"), tr = $id("train"); if (!th || !tr) return;
    var cards = [];
    function hostFor(n){ var w = document.createElement("div"); w.className = "msg coach trcard"; w.dataset.greet = "1"; w.appendChild(n); w.addEventListener("click", function(e){ if (e.target.closest && e.target.closest("button, a, [role=button]")) setTimeout(function(){ try { window.__goPage(0); } catch (er) {} }, 60); }); return w; }
    function pointer(){
      var d = document.createElement("div"); d.className = "trptr"; d.textContent = "Today's plan, rehab, focus games and the study list are on the Coach tab, swipe sideways. ";
      var b = document.createElement("button"); b.type = "button"; b.textContent = "Open Coach"; b.addEventListener("click", function(){ try { window.__goPage(1); } catch (e) {} setTimeout(function(){ if (cards[0] && cards[0].parentNode === th) { var dx = cards[0].getBoundingClientRect().left - th.getBoundingClientRect().left - 10; th.scrollTo({left: th.scrollLeft + dx}); } }, 260); });
      d.appendChild(b); return d;
    }
    function harvest(){
      var kids = [].slice.call(tr.children).filter(function(k){ return !k.classList.contains("trptr") && k.textContent.trim(); }); if (kids.length < 3) { if (!tr.querySelector(".trptr")) tr.appendChild(pointer()); return; }
      cards.forEach(function(c){ if (c.parentNode) c.remove(); }); cards = [];
      var anchor = th.querySelector(".curopt") || th.querySelector(".kincard") || null;
      kids.forEach(function(k){ var c = hostFor(k); cards.push(c); th.insertBefore(c, anchor); });
      if (!tr.querySelector(".trptr")) tr.appendChild(pointer());
    }
    var _rt = renderTrain;
    renderTrain = function(){ var r = _rt.apply(this, arguments); try { harvest(); } catch (e) {} return r; };
    // no forced renderTrain
    function adopt(){ var anchor = th.querySelector(".curopt") || th.querySelector(".kincard") || null; [].slice.call(tr.children).forEach(function(k){ if (k.classList.contains("trptr") || !k.textContent.trim()) return; var c = hostFor(k); cards.push(c); th.insertBefore(c, anchor); }); cards.forEach(function(c){ c.hidden = !c.textContent.trim(); }); }
    setInterval(function(){ try { adopt(); } catch (e) {} }, 1200);
    setInterval(function(){ try { if (cards.some(function(c){ return c.parentNode !== th; })) { var anchor = th.querySelector(".curopt") || null; cards.forEach(function(c){ if (c.parentNode !== th) th.insertBefore(c, anchor); }); } } catch (e) {} }, 1500);
    window.__trainCards = {list:function(){ return cards; }, harvest:harvest};
  })();

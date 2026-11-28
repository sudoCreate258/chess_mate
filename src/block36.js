  // ================= v43: puzzle nudge (sprite chime, screen shake, voice) =================
  (function(){
    var $ = $id;
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var KEY = "twincoach-pznudge", DK = "twincoach-pznudge-day";
    function cfg(){ var d = {every:45, cap:8, sound:true, shake:true, voice:true, quiet:true}; try { var j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j) for (var k in j) d[k] = j[k]; } catch (e) {} return d; }
    function setCfg(c){ try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
    function today(){ var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
    function dayState(){ var s = null; try { s = JSON.parse(localStorage.getItem(DK) || "null"); } catch (e) {} if (!s || s.d !== today()) s = {d:today(), n:0, last:0, pz:0}; return s; }
    function saveDay(s){ try { localStorage.setItem(DK, JSON.stringify(s)); } catch (e) {} }
    var born = Date.now();
    function touchPz(){ var s = dayState(); s.pz = Date.now(); saveDay(s); }
    var _os = onSolved; onSolved = function(){ var r = _os.apply(this, arguments); touchPz(); return r; };
    var _ow = onWrong; onWrong = function(){ var r = _ow.apply(this, arguments); touchPz(); return r; };

    // ---- original sprite sound: a sparkle of three bell tones with a flutter, then a rising shimmer (synthesised, nothing sampled)
    function chime(){
      try {
        var A = ac(); if (!A) return; var t = A.currentTime + 0.02, g = A.createGain(); g.gain.value = 0.0001; g.connect(A.destination);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
        [[1318.5, 0], [1568, 0.13], [1975.5, 0.26], [2637, 0.42]].forEach(function(p){
          var o = A.createOscillator(), lfo = A.createOscillator(), lg = A.createGain(), og = A.createGain();
          o.type = "sine"; o.frequency.value = p[0]; lfo.frequency.value = 22; lg.gain.value = p[0] * 0.012; lfo.connect(lg); lg.connect(o.frequency);
          og.gain.setValueAtTime(0.0001, t + p[1]); og.gain.exponentialRampToValueAtTime(0.9, t + p[1] + 0.02); og.gain.exponentialRampToValueAtTime(0.0001, t + p[1] + 0.34);
          o.connect(og); og.connect(g); o.start(t + p[1]); lfo.start(t + p[1]); o.stop(t + p[1] + 0.4); lfo.stop(t + p[1] + 0.4);
        });
        var sh = A.createOscillator(), sg = A.createGain(); sh.type = "triangle"; sh.frequency.setValueAtTime(2200, t + 0.5); sh.frequency.exponentialRampToValueAtTime(4200, t + 1.0);
        sg.gain.setValueAtTime(0.0001, t + 0.5); sg.gain.exponentialRampToValueAtTime(0.25, t + 0.6); sg.gain.exponentialRampToValueAtTime(0.0001, t + 1.05); sh.connect(sg); sg.connect(g); sh.start(t + 0.5); sh.stop(t + 1.1);
      } catch (e) {}
    }
    function speak(txt){ try { if (!window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(txt); u.pitch = 2; u.rate = 1.15; u.volume = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function shake(){ if (reduce) { document.body.classList.add("pzflash"); setTimeout(function(){ document.body.classList.remove("pzflash"); }, 500); return; } document.body.classList.remove("pzshake"); void document.body.offsetWidth; document.body.classList.add("pzshake"); setTimeout(function(){ document.body.classList.remove("pzshake"); }, 650); try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) {} }

    // ---- the nudge card
    var card = el("div", "pznudge"); card.hidden = true; card.setAttribute("role", "alert");
    var msg = el("span", "pzmsg"), go = el("button", "pzgo", "Try one"), later = el("button", null, "Later"); go.type = later.type = "button"; card.appendChild(msg); card.appendChild(go); card.appendChild(later); document.body.appendChild(card);
    var hideT = 0; function hide(){ card.hidden = true; clearTimeout(hideT); }
    go.addEventListener("click", function(){ hide(); try { window.__goPage && window.__goPage(0); setScreen("puzzles"); startPuzzle(pickPuzzle()); } catch (e) {} });
    later.addEventListener("click", hide);
    var LINES = ["Psst! A puzzle is waiting.", "Got a minute? One puzzle.", "Sparkle sparkle: puzzle time.", "Quick one before you forget the pattern."];
    function fire(test){
      var c = cfg(), s = dayState(); if (!test) { s.n++; s.last = Date.now(); saveDay(s); }
      var line = LINES[Math.floor(Math.random() * LINES.length)]; msg.textContent = line; card.hidden = false; clearTimeout(hideT); hideT = setTimeout(hide, 25000);
      if (c.sound && SND && SND.on) chime(); if (c.voice && SND && SND.on) setTimeout(function(){ speak("Psst! Puzzle time!"); }, 900); if (c.shake) shake();
      try { window.__avSay && window.__avSay(line, 5000); } catch (e) {}
      try { if (document.hidden && window.Notification && Notification.permission === "granted") new Notification("Twin Coach", {body:line}); } catch (e) {}
    }
    function quietNow(c){ if (!c.quiet) return false; var h = new Date().getHours(); return h >= 23 || h < 7; }
    var lastAct = 0; ["pointerdown", "keydown"].forEach(function(ev){ document.addEventListener(ev, function(){ lastAct = Date.now(); }, true); });
    function busy(){ try { return !!((B.vs && !B.vs.over) || (P.cur && !P.solved) || Date.now() - lastAct < 60000 || (window.__busy && window.__busy())); } catch (e) { return false; } }
    setInterval(function(){
      var c = cfg(); if (!c.every || !card.hidden) return; var s = dayState(); if (s.n >= c.cap || quietNow(c) || busy()) return;
      var since = Date.now() - Math.max(s.last || 0, s.pz || 0, born); if (since >= c.every * 60000) fire(false);
    }, 20000);
    window.__chime = chime;
    window.__pznudge = {busy:busy, quiet:function(){ return quietNow(cfg()); }, fire:function(){ fire(true); }, cfg:cfg, state:dayState};

    // ---- settings (Me page, Coaching profile card)
    var me = $("pgMe"), tsl = me && me.querySelector(".tsl"), pc = tsl && [].slice.call(tsl.children).filter(function(c){ return /^\s*Coaching profile/.test(c.textContent); })[0];
    if (pc) {
      var box = el("div", "nudgeset pzset"); box.appendChild(el("h4", null, "Puzzle nudge"));
      function sel(label, opts, key, num){ var w = el("label", "pzrow"); w.appendChild(el("span", null, label)); var s = el("select"); opts.forEach(function(o){ var op = el("option", null, o[1]); op.value = o[0]; s.appendChild(op); }); s.value = String(cfg()[key]); s.addEventListener("change", function(){ var c = cfg(); c[key] = num ? +s.value : s.value; setCfg(c); }); w.appendChild(s); box.appendChild(w); }
      function chk(label, key){ var w = el("label", "pzrow"); var i = el("input"); i.type = "checkbox"; i.checked = !!cfg()[key]; i.addEventListener("change", function(){ var c = cfg(); c[key] = i.checked; setCfg(c); }); w.appendChild(i); w.appendChild(el("span", null, label)); box.appendChild(w); }
      sel("Nudge me every", [[0, "Off"], [15, "15 min"], [30, "30 min"], [45, "45 min"], [60, "1 hour"], [90, "90 min"]], "every", true);
      sel("At most per day", [[3, "3"], [6, "6"], [8, "8"], [12, "12"]], "cap", true);
      chk("Sparkle sound", "sound"); chk("Screen shake (and phone buzz)", "shake"); chk("Little high voice", "voice"); chk("Quiet from 11pm to 7am", "quiet");
      var t = el("button", null, "Test it"), n = el("button", null, "Allow alerts when this tab is in the background"); t.type = n.type = "button";
      t.addEventListener("click", function(){ fire(true); }); n.addEventListener("click", function(){ try { Notification.requestPermission().then(function(p){ toast(p === "granted" ? "Background alerts on." : "Not allowed. You can change this in the browser's site settings."); }); } catch (e) { toast("This browser does not offer alerts here."); } });
      var rw = el("div", "pzbtns"); rw.appendChild(t); rw.appendChild(n); box.appendChild(rw);
      box.appendChild(el("div", "src", "Counts from your last puzzle or last nudge. Runs only while this page is open in a browser tab; it does not run when the tab is closed."));
      pc.appendChild(box);
    }
  })();

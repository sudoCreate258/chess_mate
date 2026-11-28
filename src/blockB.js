  // ---- Sound (synthesised, no files), clocks, idle crickets
  var SND = {on:true}; try { SND.on = localStorage.getItem("twincoach-snd") !== "0"; } catch (e) {}
  var AC = null, NB = null;
  function ac(){ if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === "suspended") { try { AC.resume(); } catch (e) {} } return AC; }
  function tone(f, t, d, type, a, f2){
    var A = SND.on && ac(); if (!A) return; var o = A.createOscillator(), g = A.createGain(), T = A.currentTime + t;
    o.type = type || "sine"; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d);
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(a || .15, T + .006); g.gain.exponentialRampToValueAtTime(0.0001, T + d);
    o.connect(g); g.connect(A.destination); o.start(T); o.stop(T + d + .03);
  }
  function noise(t, d, a, lp, hp){
    var A = SND.on && ac(); if (!A) return; if (!NB) { NB = A.createBuffer(1, A.sampleRate, A.sampleRate); var ch = NB.getChannelData(0); for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    var s = A.createBufferSource(), g = A.createGain(), T = A.currentTime + t; s.buffer = NB; var node = s;
    if (lp) { var f = A.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; node.connect(f); node = f; }
    if (hp) { var h = A.createBiquadFilter(); h.type = "highpass"; h.frequency.value = hp; node.connect(h); node = h; }
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(a || .2, T + .004); g.gain.exponentialRampToValueAtTime(0.0001, T + d);
    node.connect(g); g.connect(A.destination); s.start(T); s.stop(T + d + .03);
  }
  var snd = {
    move:function(){ noise(0, .05, .25, 2200); tone(190, 0, .07, "sine", .12, 120); },
    capture:function(){ noise(0, .09, .4, 1500); tone(120, 0, .12, "sine", .2, 70); },
    check:function(){ tone(880, 0, .16, "triangle", .14); tone(1175, .14, .22, "triangle", .14); },
    castle:function(){ snd.move(); setTimeout(snd.move, 110); },
    promo:function(){ [523, 659, 784, 1047].forEach(function(f, i){ tone(f, i * .07, .16, "triangle", .12); }); },
    mate:function(){ noise(0, .9, .6, 160); tone(60, 0, .9, "sawtooth", .25, 32); tone(110, .02, .6, "square", .06, 55); tone(660, 0, .5, "triangle", .08, 330); },
    draw:function(){ tone(330, 0, .25, "sine", .12); tone(262, .25, .35, "sine", .12); },
    good:function(){ tone(660, 0, .1, "sine", .1); tone(880, .09, .14, "sine", .1); },
    bad:function(){ tone(150, 0, .22, "sawtooth", .08, 110); },
    tick:function(){ noise(0, .015, .05, null, 3500); },
    tickLate:function(){ tone(1500, 0, .03, "square", .035); noise(0, .02, .05, null, 3500); },
    cricket:function(){ [0, 1].forEach(function(k){ var base = 4300 + k * 260, t0 = k * .09 + Math.random() * .15; for (var i = 0; i < 3; i++) tone(base, t0 + i * .07, .045, "sine", .025); }); setTimeout(function(){ [0, 1].forEach(function(k){ for (var i = 0; i < 3; i++) tone(4300 + k * 260, i * .07 + k * .06, .045, "sine", .02); }); }, 700); }
  };
  function shake(){
    [document.querySelector(".bwrap"), sgBoardEl].forEach(function(e){ if (!e) return; e.classList.remove("shake"); void e.offsetWidth; e.classList.add("shake"); setTimeout(function(){ e.classList.remove("shake"); }, 750); });
    try { if (navigator.vibrate) navigator.vibrate([90, 50, 90, 50, 160]); } catch (e) {}
  }
  function soundFor(ch, m){
    if (!m) return; var over = !ch.moves().length;
    if (over && ch.in_check()) { snd.mate(); shake(); }
    else if (over) snd.draw();
    else if (ch.in_check()) { if (m.captured) snd.capture(); snd.check(); }
    else if (m.promotion) snd.promo();
    else if (/^O-O/.test(m.san || "")) snd.castle();
    else if (m.captured) snd.capture();
    else snd.move();
  }
  var snObj = null, snLen = 0;
  var _rb3 = renderBoard;
  renderBoard = function(){
    _rb3.apply(this, arguments);
    try {
      var h = B.chess.history({verbose:true});
      if (B.chess !== snObj) { snObj = B.chess; snLen = h.length; }
      else if (h.length === snLen + 1) { snLen = h.length; soundFor(B.chess, h[h.length - 1]); ckMoved(); opnUpdate(B.chess); }
      else if (h.length !== snLen) { snLen = h.length; opnUpdate(B.chess); }
    } catch (e) {}
  };
  var tmr = null;
  function tempoStop(){ if (tmr) { clearInterval(tmr); tmr = null; } }
  function tempoStart(){ tempoStop(); var t0 = Date.now(); tmr = setInterval(function(){ if (sg.hidden) return tempoStop(); if (Date.now() - t0 > sgTarget()) snd.tickLate(); else snd.tick(); }, 1000); }
  var _sgNew2 = sgNew; sgNew = function(){ _sgNew2.apply(this, arguments); if (SG.tempo && !sg.hidden) tempoStart(); else tempoStop(); };
  var _sgRec2 = sgRec; sgRec = function(mode, ok, ms){ tempoStop(); if (ok) snd.good(); else snd.bad(); _sgRec2(mode, ok, ms); };
  var _closeSight2 = closeSight; closeSight = function(){ tempoStop(); _closeSight2(); };
  // clocks for engine games
  var CK = {t:null, w:0, b:0, inc:0, on:false, msg:"", last:0};
  var clocksEl = document.getElementById("clocks"), vsTc = document.getElementById("vsTc");
  try { var tcs = localStorage.getItem("twincoach-tc"); if (tcs) vsTc.value = tcs; } catch (e) {}
  vsTc.addEventListener("change", function(){ try { localStorage.setItem("twincoach-tc", vsTc.value); } catch (e) {} });
  function fmt(ms){ var s = Math.ceil(Math.max(0, ms) / 1000); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  function ckDraw(){
    if (!CK.on && !CK.msg) { clocksEl.hidden = true; return; } clocksEl.hidden = false; var u = B.vs ? B.vs.user : "w";
    clocksEl.textContent = "";
    ["w", "b"].forEach(function(s){ var sp = document.createElement("span"); sp.className = "ck" + (CK.on && B.chess.turn() === s ? " run" : "") + (CK[s] < 10000 ? " low" : ""); sp.textContent = (s === "w" ? "White" : "Black") + (s === u ? " (you)" : "") + " " + fmt(CK[s]); clocksEl.appendChild(sp); });
    if (CK.msg) { var m = document.createElement("span"); m.className = "ckmsg"; m.textContent = CK.msg; clocksEl.appendChild(m); }
  }
  function ckStop(){ if (CK.t) { clearInterval(CK.t); CK.t = null; } CK.on = false; }
  function ckInit(){
    ckStop(); CK.msg = ""; var v = vsTc.value; if (v === "none" || !B.vs) { ckDraw(); return; }
    var p = v.split("+"); CK.w = CK.b = parseInt(p[0], 10) * 60000; CK.inc = parseInt(p[1] || "0", 10); CK.on = true; CK.last = Date.now();
    CK.t = setInterval(function(){
      var now = Date.now(), dt = now - CK.last; CK.last = now;
      if (!B.vs || gameStatus()) { ckStop(); ckDraw(); return; }
      var side = B.chess.turn(); CK[side] -= dt;
      if (CK[side] <= 0) { CK[side] = 0; var you = side === B.vs.user; CK.msg = (you ? "You lost on time." : "The engine lost on time. You win.") + " Clocks are real time; the engine thinks quickly."; ckStop(); if (you) snd.bad(); else snd.good(); subShow(CK.msg); vsStop.click(); }
      else if (side === B.vs.user && CK[side] < 10000 && Math.floor(CK[side] / 1000) !== Math.floor((CK[side] + dt) / 1000)) snd.tickLate();
      ckDraw();
    }, 200); ckDraw();
  }
  function ckMoved(){ if (!CK.on || !B.vs) return; var mover = B.chess.turn() === "w" ? "b" : "w"; CK[mover] += CK.inc * 1000; ckDraw(); }
  var _startVs3 = startVs; startVs = function(){ _startVs3.apply(this, arguments); ckInit(); };
  vsStop.addEventListener("click", function(){ if (CK.on) { ckStop(); ckDraw(); } });
  // idle crickets
  var lastAct = Date.now();
  ["pointerdown", "keydown", "touchstart"].forEach(function(e){ document.addEventListener(e, function(){ lastAct = Date.now(); }, true); });
  function waitingKind(){
    if (screen === "spar" && B.vs && !gameStatus() && B.chess.turn() === B.vs.user && !B.vs.thinking) return 40000;
    if (screen === "puzzles" && P.cur && !P.solved) return 100000;
    if (!sg.hidden && SG.q && !SG.q.done && SG.mode !== "blindreplay" && SG.mode !== "blindplay") return 40000;
    if (!sg.hidden && SG.mode === "blindplay" && SG.bp && !SG.bp.over && !SG.bp.busy) return 40000;
    return 0;
  }
  setInterval(function(){ if (!SND.on || document.hidden) return; var th = waitingKind(); if (th && Date.now() - lastAct > th) snd.cricket(); }, 4000);
  var tSound = document.getElementById("tSound");
  function drawSound(){ tSound.textContent = SND.on ? "Sound on" : "Sound off"; tSound.setAttribute("aria-pressed", SND.on ? "true" : "false"); }
  drawSound(); tSound.addEventListener("click", function(){ SND.on = !SND.on; try { localStorage.setItem("twincoach-snd", SND.on ? "1" : "0"); } catch (e) {} drawSound(); if (SND.on) snd.good(); });

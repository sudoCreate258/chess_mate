  // ===== block44: skins live in the board-colour dropdown: light themes, Dark versions of each, Blade Runner, Cinema (Blade Runner + quiet) =====
  (function(){
    var SK = "twincoach-skin", prevSound = null, prevVib = navigator.vibrate, cin = false, dark = false, mode = "green";
    var root = document.documentElement, sel = document.getElementById("tColour");
    var _cf = confetti; confetti = function(){ if (!cin) return _cf.apply(this, arguments); };
    var _sh = shake; shake = function(){ if (!cin) return _sh.apply(this, arguments); };
    var _sp = speak; speak = function(){ if (!cin) return _sp.apply(this, arguments); };
    var _busy = window.__busy; window.__busy = function(){ return cin || (_busy ? _busy() : false); };
    var _ps = window.__pipSaid; window.__pipSaid = function(t){ if (!cin && _ps) _ps(t); };
    BTHEMES.br = {n:"Blade Runner (neon)", sqL:"#15153f", sqD:"#07071b", hl:"rgba(255,140,40,.5)", flag:"rgba(255,61,110,.6)"};
    function opt(v, t){ var o = document.createElement("option"); o.value = v; o.textContent = t; return o; }
    function group(l, items){ var g = document.createElement("optgroup"); g.label = l; items.forEach(function(x){ g.appendChild(opt(x[0], x[1])); }); sel.appendChild(g); }
    sel.textContent = "";
    group("Light", [["green", BTHEMES.green.n], ["sage", BTHEMES.sage.n], ["classic", BTHEMES.classic.n]]);
    group("Dark", [["dark:green", "Dark: " + BTHEMES.green.n], ["dark:sage", "Dark: " + BTHEMES.sage.n], ["dark:classic", "Dark: " + BTHEMES.classic.n]]);
    group("Special", [["br", BTHEMES.br.n], ["cinema", "Cinema (Blade Runner, quiet)"]]);
    function mix(hex, k){ var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex); if (!m) return hex; return "#" + [1, 2, 3].map(function(i){ var v = Math.round(parseInt(m[i], 16) * k); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
    function metaColor(){ var mt = document.querySelector('meta[name="theme-color"]'); if (!mt) { mt = document.createElement("meta"); mt.name = "theme-color"; document.head.appendChild(mt); } mt.content = root.getAttribute("data-skin") === "br" ? "#03030a" : dark ? "#14120f" : "#f2efe8"; }
    var _abt = applyBoardTheme;
    function setMode(v, silent){
      if (!/^(green|sage|classic|br|cinema|dark:(green|sage|classic))$/.test(v)) v = "green";
      var wasCin = cin; mode = v; cin = v === "cinema"; dark = v.indexOf("dark:") === 0;
      var base = cin ? "br" : dark ? v.slice(5) : v;
      if (dark) root.setAttribute("data-dark", "1"); else root.removeAttribute("data-dark");
      if (base === "br") root.setAttribute("data-skin", "br"); else root.removeAttribute("data-skin");
      if (cin) root.setAttribute("data-quiet", "1"); else root.removeAttribute("data-quiet");
      sel.value = v; try { localStorage.setItem(SK, v); } catch (e) {}
      _abt(base); var st = root.style;
      if (dark) { var t = BTHEMES[base] || BTHEMES.green; st.setProperty("--sqL", mix(t.sqL, .5)); st.setProperty("--sqD", mix(t.sqD, .42)); st.setProperty("--hl", "rgba(210,170,70,.45)"); try { renderBoard(); } catch (e) {} }
      if (cin && !wasCin) { prevSound = SND.on; SND.on = false; try { navigator.vibrate = function(){ return false; }; } catch (e) {} try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} if (!silent) try { toast("Cinema mode: Blade Runner, dim, silent, no pop-ups."); } catch (e) {} }
      else if (!cin && wasCin) { if (prevSound !== null) SND.on = prevSound; prevSound = null; try { navigator.vibrate = prevVib; } catch (e) {} }
      try { drawSound(); } catch (e) {} metaColor();
    }
    // the base page's change handler calls applyBoardTheme(select value): route it through the modes
    applyBoardTheme = function(k){ setMode(k); };
    var ts = document.getElementById("tSound"); if (ts) ts.addEventListener("click", function(e){ if (cin) { e.stopImmediatePropagation(); try { toast("Sound is off in cinema mode."); } catch (x) {} } }, true);
    // start-up (also carries over the old separate Cinema / Dark switches)
    var v = null; try { v = localStorage.getItem(SK); if (!v) { var bt = localStorage.getItem("twincoach-bt2") || "green"; if (localStorage.getItem("twincoach-cinema") === "1") v = "cinema"; else if (localStorage.getItem("twincoach-dark") === "1") v = "dark:" + (/^(green|sage|classic)$/.test(bt) ? bt : "green"); else v = bt; } } catch (e) { v = "green"; }
    setMode(v, true);
    window.__cinema = {on:function(){ return cin; }, set:function(on){ setMode(on ? "cinema" : "green"); }};
    window.__skin = {mode:function(){ return mode; }, set:setMode, dark:function(){ return dark; }};
  })();
  // ===== block44b: the tempo ladder runs with the board showing =====
  (function(){
    var _ss = sgShow;
    sgShow = function(on){ if (!on && SG.mode === "tempo" && SG.onMain !== false) { try { sgDraw({labels:true}); return; } catch (e) {} } return _ss.apply(this, arguments); };
  })();

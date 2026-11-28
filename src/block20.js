  // ================= v20: level correction, puzzle reps, suggest bar =================
  (function(){
    var $ = $id;
    // ---- puzzle reps counter (puzzles presented per day)
    function repsLoad(){ try { return JSON.parse(localStorage.getItem("twincoach-reps") || "{}"); } catch (e) { return {}; } }
    function dayK(d){ d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
    function repsAdd(){ var r = repsLoad(), k = dayK(); r[k] = (r[k] || 0) + 1; try { localStorage.setItem("twincoach-reps", JSON.stringify(r)); } catch (e) {} drawNow(); }
    function repsWeek(){ var r = repsLoad(), n = 0; for (var i = 0; i < 7; i++) { var d = new Date(); d.setDate(d.getDate() - i); n += r[dayK(d)] || 0; } return n; }
    var _sp20 = startPuzzle; startPuzzle = function(p){ if (p) repsAdd(); return _sp20.apply(this, arguments); };
    // ---- "Where you are now" slide, corrected
    function drawNow(){
      var nc = $("nowBox"); if (!nc) return; nc.textContent = "";
      function kv(k, v){ var r = ce("div", "kv"); r.appendChild(ce("span", "", k)); r.appendChild(ce("b", "", v)); nc.appendChild(r); }
      nc.appendChild(ce("h2", "", "Where you are now"));
      nc.appendChild(ce("div", "rwl", "Strong pattern recall, short on reps, games lag"));
      kv("chess.com tactics", "peak 1376 (Nov 2025), low 1199"); kv("Lichess puzzles", "1083 · 1040 solved"); kv("Puzzle Rush best", "21"); kv("Lichess Storm best", "10");
      kv("Lichess rapid", "about 710 · 6W 23L 2D"); kv("Puzzle reps", "today " + (repsLoad()[dayK()] || 0) + " · 7 days " + repsWeek());
      nc.appendChild(ce("p", "src", "You peaked with unlimited puzzles and fell when the access ended; you put it down to fewer reps. The numbers fit that but don't prove it. Lichess puzzles are free and unlimited, so the reps are available there. Your games are the other gap: check threats and loose pieces, and watch the clock."));
    }
    drawNow(); setInterval(drawNow, 5000);
    // ---- suggest bar + sheet
    var bar = ce("div", "sgb"), btn = ce("button", "sgb-btn", "Suggest an upgrade"); btn.type = "button"; bar.appendChild(btn);
    var av = ce("span", "sgb-av"); var src = $("av"); if (src) { var cl = src.cloneNode(true); cl.removeAttribute("id"); cl.setAttribute("class", "av2 mini"); cl.setAttribute("aria-hidden", "true"); av.appendChild(cl); } bar.appendChild(av);
    document.body.appendChild(bar);
    var sheet = ce("div", "ssheet"); sheet.id = "ssheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "Suggest an upgrade");
    sheet.innerHTML = '<div class="sshead"><b>Suggest an upgrade</b><button type="button" id="sqClose">Close</button></div>' +
      '<div class="sstrack" id="sstrack">' +
      '<section class="sss"><textarea id="sqText" placeholder="What should change? e.g. bigger board on Spar, or a new drill for pins." aria-label="Your suggestion"></textarea>' +
      '<div class="sqrow"><button type="button" id="sqImg">Add screenshot</button><button type="button" id="sqSnap">Snapshot the board</button><input type="file" id="sqFile" accept="image/*" hidden></div>' +
      '<div class="sqnote" id="sqNote">Add a picture if it is a look change. Next slide lets you circle things and draw arrows.</div>' +
      '<div class="sqrow"><button type="button" class="go" id="sqSave">Save and ask Pip</button><button type="button" id="sqNext">Mark up ›</button></div><div class="sqreply" id="sqReply" aria-live="polite"></div></section>' +
      '<section class="sss"><canvas class="sqcv" id="sqCv" aria-label="Mark up the picture. Drag to draw."></canvas>' +
      '<div class="sqtool"><button type="button" id="mkCircle" aria-pressed="true">Circle</button><button type="button" id="mkArrow" aria-pressed="false">Arrow</button><button type="button" id="mkUndo">Undo</button><button type="button" id="mkClear">Clear marks</button><button type="button" id="mkBack">‹ Back</button></div></section>' +
      '<section class="sss"><div class="sqnav"><button type="button" id="qPrev">‹</button><span class="sqmeta" id="qPos"></span><button type="button" id="qNextB">›</button></div>' +
      '<div class="sqitem"><img id="qImg" alt="" hidden><div class="t" id="qText"></div></div><div class="sqmeta" id="qMeta"></div>' +
      '<div class="sqrow"><button type="button" class="go" id="qCopy">Copy for Claude</button><button type="button" id="qSaveImg">Save picture</button><button type="button" id="qDel">Delete</button></div>' +
      '<div class="sqnote">Saved on this device only. I can\'t rebuild this app from inside it. Bring the copied text (and the picture) back to Claude in the chat where this page was built, and it goes into the next version.</div></section></div>' +
      '<div class="ssdots"><i class="on"></i><i></i><i></i></div>';
    document.body.appendChild(sheet);
    var track = $("sstrack"), side = "L", open = false;
    function stateAv(on){ av.classList.toggle("think", on); var s = av.querySelector("svg"); if (s) { s.setAttribute("data-state", on ? "thinking" : "idle"); s.setAttribute("data-mood", on ? "think" : "neutral"); } }
    function slideTo(i){ track.scrollTo({left: track.clientWidth * i, behavior:"smooth"}); }
    track.addEventListener("scroll", function(){ var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); [].forEach.call(sheet.querySelectorAll(".ssdots i"), function(d, k){ d.className = k === i ? "on" : ""; }); });
    function setOpen(on){ open = on; sheet.classList.toggle("on", on); btn.textContent = on ? "Close" : "Suggest an upgrade"; if (on) { renderQ(); } }
    btn.addEventListener("click", function(){
      stateAv(true); setTimeout(function(){ side = side === "L" ? "R" : "L"; av.classList.toggle("R", side === "R"); }, 220); setTimeout(function(){ stateAv(false); }, 1100);
      setOpen(!open);
    });
    $("sqClose").addEventListener("click", function(){ setOpen(false); });
    $("sqNext").addEventListener("click", function(){ slideTo(1); sizeCv(); });
    $("mkBack").addEventListener("click", function(){ slideTo(0); });
    // ---- image + marks
    var cv = $("sqCv"), cx = cv.getContext("2d"), IMG = null, marks = [], tool = "circle", drag = null, box = {x:0, y:0, w:1, h:1};
    function sizeCv(){ setTimeout(function(){ var r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (r.width < 10) return; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); draw(); }, 380); }
    function fit(){ var W = cv.width, H = cv.height; if (!IMG) { box = {x:0, y:0, w:W, h:H}; return; } var s = Math.min(W / IMG.width, H / IMG.height); box = {w:IMG.width * s, h:IMG.height * s}; box.x = (W - box.w) / 2; box.y = (H - box.h) / 2; }
    function shape(c, m, bx, sc){
      c.strokeStyle = "#d1361b"; c.fillStyle = "#d1361b"; c.lineWidth = 4 * sc; c.lineCap = "round";
      var x1 = bx.x + m.x1 * bx.w, y1 = bx.y + m.y1 * bx.h, x2 = bx.x + m.x2 * bx.w, y2 = bx.y + m.y2 * bx.h;
      if (m.t === "circle") { c.beginPath(); c.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.max(4, Math.abs(x2 - x1) / 2), Math.max(4, Math.abs(y2 - y1) / 2), 0, 0, 7); c.stroke(); }
      else { var a = Math.atan2(y2 - y1, x2 - x1), hl = 16 * sc; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - hl * Math.cos(a - .45), y2 - hl * Math.sin(a - .45)); c.lineTo(x2 - hl * Math.cos(a + .45), y2 - hl * Math.sin(a + .45)); c.closePath(); c.fill(); }
    }
    function draw(){
      fit(); cx.clearRect(0, 0, cv.width, cv.height);
      if (IMG) cx.drawImage(IMG, box.x, box.y, box.w, box.h); else { cx.fillStyle = "#5b6b4a"; cx.font = (15 * (window.devicePixelRatio || 1)) + "px sans-serif"; cx.textAlign = "center"; cx.fillText("Add a screenshot or snapshot the board first", cv.width / 2, cv.height / 2); }
      var sc = (window.devicePixelRatio || 1); marks.concat(drag ? [drag] : []).forEach(function(m){ shape(cx, m, box, sc); });
    }
    function pt(ev){ var r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; return {x: Math.min(1, Math.max(0, ((ev.clientX - r.left) * d - box.x) / box.w)), y: Math.min(1, Math.max(0, ((ev.clientY - r.top) * d - box.y) / box.h))}; }
    cv.addEventListener("pointerdown", function(ev){ if (!IMG) return; cv.setPointerCapture(ev.pointerId); var p = pt(ev); drag = {t:tool, x1:p.x, y1:p.y, x2:p.x, y2:p.y}; draw(); });
    cv.addEventListener("pointermove", function(ev){ if (!drag) return; var p = pt(ev); drag.x2 = p.x; drag.y2 = p.y; draw(); });
    function endDrag(){ if (!drag) return; var m = drag; drag = null; if (Math.abs(m.x2 - m.x1) + Math.abs(m.y2 - m.y1) > .03) marks.push(m); draw(); }
    cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", function(){ drag = null; draw(); });
    function setTool(t){ tool = t; $("mkCircle").setAttribute("aria-pressed", t === "circle" ? "true" : "false"); $("mkArrow").setAttribute("aria-pressed", t === "arrow" ? "true" : "false"); }
    $("mkCircle").addEventListener("click", function(){ setTool("circle"); }); $("mkArrow").addEventListener("click", function(){ setTool("arrow"); });
    $("mkUndo").addEventListener("click", function(){ marks.pop(); draw(); }); $("mkClear").addEventListener("click", function(){ marks = []; draw(); });
    function setImage(src, note){ var im = new Image(); im.onload = function(){ IMG = im; marks = []; $("sqNote").textContent = note + " Next slide lets you circle things and draw arrows."; draw(); sizeCv(); slideTo(1); }; im.onerror = function(){ $("sqNote").textContent = "That picture could not be read."; }; im.src = src; }
    $("sqImg").addEventListener("click", function(){ $("sqFile").value = ""; $("sqFile").click(); });
    $("sqFile").addEventListener("change", function(){ var f = $("sqFile").files && $("sqFile").files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function(){ setImage(rd.result, "Picture added."); }; rd.readAsDataURL(f); });
    $("sqSnap").addEventListener("click", function(){
      try {
        var svg = $("board"), r = svg.getBoundingClientRect(), s = new XMLSerializer().serializeToString(svg);
        if (!/xmlns=/.test(s.slice(0, 200))) s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
        var url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s), im = new Image();
        im.onload = function(){ var c = ce("canvas"); c.width = 720; c.height = Math.round(720 * (r.height / Math.max(1, r.width))); var g = c.getContext("2d"); g.fillStyle = "#eeeed2"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); setImage(c.toDataURL("image/jpeg", .85), "Board snapshot added."); };
        im.onerror = function(){ $("sqNote").textContent = "Couldn't snapshot the board here. Use Add screenshot instead."; };
        im.src = url;
      } catch (e) { $("sqNote").textContent = "Couldn't snapshot the board here. Use Add screenshot instead."; }
    });
    function flatten(){
      if (!IMG) return null; var s = Math.min(1, 900 / IMG.width), c = ce("canvas"); c.width = Math.round(IMG.width * s); c.height = Math.round(IMG.height * s);
      var g = c.getContext("2d"); g.drawImage(IMG, 0, 0, c.width, c.height); var bx = {x:0, y:0, w:c.width, h:c.height};
      marks.forEach(function(m){ shape(g, m, bx, c.width / 360); }); return c;
    }
    function marksText(){ return marks.map(function(m, i){ var f = function(v){ return Math.round(v * 100) + "%"; }; return (i + 1) + ". " + m.t + " " + (m.t === "circle" ? "around the box from (" : "from (") + f(m.x1) + " across, " + f(m.y1) + " down) to (" + f(m.x2) + ", " + f(m.y2) + ")"; }).join("; "); }
    // ---- ideas queue
    var Q = []; try { Q = JSON.parse(localStorage.getItem("twincoach-ideas") || "[]"); } catch (e) { Q = []; } var qi = 0;
    function saveQ(){ try { localStorage.setItem("twincoach-ideas", JSON.stringify(Q)); } catch (e) { Q.forEach(function(x, i){ if (i < Q.length - 3) delete x.img; }); try { localStorage.setItem("twincoach-ideas", JSON.stringify(Q)); } catch (e2) {} } }
    function pageName(){ var pg = document.querySelector(".pager"), i = Math.round(pg.scrollLeft / Math.max(1, pg.clientWidth)); return ["Play (" + (typeof screen !== "undefined" ? screen : "") + ")", "Coach", "Me"][i] || "?"; }
    function renderQ(){
      var n = Q.length; if (qi >= n) qi = n - 1; if (qi < 0) qi = 0; $("qPos").textContent = n ? "Idea " + (qi + 1) + " of " + n : "No ideas saved yet";
      var it = Q[qi], im = $("qImg"); $("qText").textContent = it ? it.text : "Save a suggestion on the first slide and it shows here."; $("qMeta").textContent = it ? new Date(it.ts).toLocaleDateString() + " · from " + it.page + " · " + (it.marks ? it.marks + " marks" : "no marks") + (it.reply ? "" : "") : "";
      if (it && it.img) { im.src = it.img; im.hidden = false; } else { im.hidden = true; }
      ["qCopy", "qSaveImg", "qDel"].forEach(function(id){ $(id).disabled = !it; });
    }
    $("qPrev").addEventListener("click", function(){ qi = Math.max(0, qi - 1); renderQ(); }); $("qNextB").addEventListener("click", function(){ qi = Math.min(Q.length - 1, qi + 1); renderQ(); });
    $("qDel").addEventListener("click", function(){ Q.splice(qi, 1); saveQ(); renderQ(); });
    $("qCopy").addEventListener("click", function(){
      var it = Q[qi]; if (!it) return; var t = "CHANGE REQUEST for Twin Coach\nFrom page: " + it.page + "\nSuggestion: " + it.text + (it.marks ? "\nMarked on the picture (percent of picture): " + it.marksText : "") + (it.img ? "\n(Picture saved separately; attach it.)" : "") + (it.reply ? "\nPip's restatement: " + it.reply : "");
      var done = function(){ toast("Copied. Paste it to Claude with the picture."); };
      try { navigator.clipboard.writeText(t).then(done, function(){ fallback(t); }); } catch (e) { fallback(t); }
      function fallback(s){ $("sqText2") || 0; $("qText").textContent = s; toast("Select and copy the text shown."); }
    });
    $("qSaveImg").addEventListener("click", function(){ var it = Q[qi]; if (!it || !it.img) { toast("No picture on this idea."); return; } var a = ce("a"); a.href = it.img; a.download = "twincoach-idea-" + (qi + 1) + ".jpg"; document.body.appendChild(a); a.click(); a.remove(); toast("If nothing downloaded, press and hold the picture to save it."); });
    // ---- save and ask Pip
    var saving = false;
    $("sqSave").addEventListener("click", async function(){
      var text = $("sqText").value.trim(); if (!text && !IMG) { $("sqReply").textContent = "Write what should change first."; return; } if (saving) return; saving = true;
      var c = flatten(), img = c ? c.toDataURL("image/jpeg", .8) : null, it = {ts:Date.now(), page:pageName(), text:text || "(picture only)", img:img, marks:marks.length, marksText:marksText(), reply:""};
      Q.push(it); if (Q.length > 12) Q.shift(); saveQ(); qi = Q.length - 1;
      stateAv(true); var rep = $("sqReply"); rep.textContent = "Saved. Pip is reading it…";
      try {
        var sm = await claude.use("sample"), opts = {};
        if (img && sm.limits) { try { var l = await sm.limits(); if (l && l.images) { var blob = await new Promise(function(res){ c.toBlob(res, "image/jpeg", .8); }); opts.images = [new File([blob], "idea.jpg", {type:"image/jpeg"})]; } } catch (e) {} }
        opts.onText = function(t){ rep.textContent = t.text; };
        var res = await sm([{role:"user", content:"[You are Pip, the coach inside a chess training page. He is suggesting an upgrade to the page itself. Reply in at most 3 short sentences: first 'Change:' and one line restating it precisely, then at most one clarifying question if something essential is missing. If a picture is attached, mention what the red marks point at. Do not promise the page will change by itself: it goes into a queue he brings to Claude, who builds the next version.]\nPage he was on: " + it.page + "\nSuggestion: " + it.text + (it.marks ? "\nRed marks (percent of picture): " + it.marksText : "")}], opts);
        it.reply = res.text; rep.textContent = res.text; saveQ();
      } catch (e) { rep.textContent = "Saved to your queue. Pip couldn't comment right now."; }
      stateAv(false); saving = false; $("sqText").value = ""; IMG = null; marks = []; draw(); renderQ();
      var again = ce("button", "", "See saved ideas ›"); again.type = "button"; again.addEventListener("click", function(){ slideTo(2); again.remove(); }); rep.parentNode.insertBefore(again, rep.nextSibling);
    });
    renderQ();
  })();

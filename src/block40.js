  // ===== block40: locked points: things you say about a game are kept and tied to that game =====
  (function(){
    var PK = "twincoach-points";
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    var PT = lj(PK, []);
    function save(){ try { localStorage.setItem(PK, JSON.stringify(PT.slice(-60))); } catch (e) {} }
    function nd(s){ return String(s || "").replace(/-/g, ".").slice(0, 10); }
    function recents(){
      var out = (typeof GAMES !== "undefined" ? GAMES : []).map(function(g){ return {id:g[0], date:nd(g[1]), label:g[6] || "", res:g[3], col:g[2]}; });
      lj("twincoach-ingames", []).forEach(function(x){ if (x && x.m && !x.two && /^[WLD]$/.test(x.res || "")) out.push({id:"in:" + x.m.length + ":" + (x.t || "").slice(0, 16), date:nd(x.t), label:"vs " + (x.opp || "engine"), res:x.res, col:x.col === "b" ? "B" : "W"}); });
      out.sort(function(a, b){ return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }); return out;
    }
    function idxOf(list){ var g = (typeof B !== "undefined" && B.game) ? B.game[0] : null; if (!g) return 0; for (var i = 0; i < list.length; i++) if (list[i].id === g) return i; return 0; }
    function resolve(text){
      var list = recents(); if (!list.length) return null; var i = idxOf(list);
      if (/\b(game before|one before|previous game|prior game|game prior|before this (game|one)|last time)\b/i.test(text)) i = Math.min(list.length - 1, i + 1);
      return list[i];
    }
    var PIECE = /\b([a-h][- ]?pawn|pawns?|queen|king|rooks?|bishops?|knights?|castl\w*|clock|time|hung|hang\w*|blunder\w*|fork|pin|skewer|trade\w*|attack\w*|tempo|develop\w*|opening|endgame|check)\b/i;
    var SIGNAL = /\b(keep|kept|again|always|never|too (early|late|fast|slow)|should (have|of)|didn'?t|did not|missed|forgot|mistake|lesson|remember|lock|next time|lost|blundered|pushed|moved|left|ignored|rushed)\b/i;
    function extract(text){
      var out = []; String(text || "").replace(/\s+/g, " ").split(/(?<=[.!?])\s+|;\s+/).forEach(function(s){
        s = s.trim(); if (s.length < 12 || s.length > 220 || /\?$/.test(s)) return; if (PIECE.test(s) && SIGNAL.test(s) || /^(lock|remember|note)\b[:,]?\s*/i.test(s)) out.push(s.replace(/^(lock|remember|note)\b[:,]?\s*(that\s*)?/i, "").replace(/^./, function(c){ return c.toUpperCase(); }).slice(0, 160));
      });
      return out.slice(0, 3);
    }
    function norm(s){ return s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " "); }
    function addPoint(text, gm, src){
      var k = norm(text); if (PT.some(function(p){ return norm(p.text) === k && p.gid === (gm && gm.id); })) return null;
      var p = {id:Date.now() + "" + Math.floor(Math.random() * 99), t:Date.now(), text:text, gid:gm ? gm.id : "", gdate:gm ? gm.date : "", glabel:gm ? gm.label : "", gres:gm ? gm.res : "", src:src || "auto", done:false};
      PT.push(p); save(); draw(); return p;
    }
    function gtag(p){ return p.gdate ? p.gdate + (p.glabel ? " · " + p.glabel : "") + (p.gres ? " (" + (p.gres === "W" ? "won" : p.gres === "L" ? "lost" : "drew") + ")" : "") : "no game"; }
    function fromChat(text){
      if (!text || text.length < 14) return;
      var pts = extract(text); if (!pts.length) return; var gm = resolve(text), made = [];
      pts.forEach(function(s){ var p = addPoint(s, gm, "auto"); if (p) made.push(p); });
      if (made.length) { try { toast("Locked " + made.length + " point" + (made.length > 1 ? "s" : "") + ", tied to " + (gm ? gm.date + (gm.label ? " · " + gm.label : "") : "no game") + ". See the Locked points page."); } catch (e) {} }
    }
    var q = document.getElementById("q"), send = document.getElementById("send");
    if (send) send.addEventListener("click", function(){ if (q) fromChat(q.value); }, true);
    if (q) q.addEventListener("keydown", function(e){ if (e.key === "Enter" && !e.shiftKey) fromChat(q.value); }, true);
    // ---- the page in the coach thread
    var card = null, stat = "open";
    function draw(){
      if (!card) return; card.textContent = ""; card.appendChild(el("span", "tag", "Locked points"));
      var open = PT.filter(function(p){ return !p.done; }).length;
      card.appendChild(el("div", "scl", open + " open · saved from what you say, each tied to a game"));
      var form = el("div", "scr"), inp = el("input"); inp.type = "text"; inp.placeholder = "Lock a point (goes to " + (function(){ var g = recents()[idxOf(recents())]; return g ? g.date : "latest game"; })() + ")"; inp.style.cssText = "flex:1 1 150px;font:12.5px var(--font-b);padding:5px 8px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--fg)";
      var add1 = el("button", "scb scgo", "Lock"); add1.type = "button"; add1.addEventListener("click", function(){ if (inp.value.trim().length > 3) { addPoint(inp.value.trim().slice(0, 160), resolve(inp.value), "manual"); } });
      form.appendChild(inp); form.appendChild(add1); card.appendChild(form);
      var body = el("div", "scbody"); card.appendChild(body);
      if (!PT.length) body.appendChild(el("p", "weak", "Nothing locked yet. Say something like: 'I kept pushing the h pawn in the game before this one' and it is saved against that game."));
      PT.slice().reverse().forEach(function(p){
        var row = el("div", "ptrow" + (p.done ? " done" : "")); row.appendChild(el("div", "ptt", p.text)); row.appendChild(el("div", "ptg", gtag(p) + (p.src === "manual" ? " · added by you" : "")));
        var bs = el("div", "scr");
        var a = el("button", "scb", p.done ? "Reopen" : "Fixed"); a.type = "button"; a.addEventListener("click", function(){ p.done = !p.done; save(); draw(); });
        var b2 = el("button", "scb", "Review"); b2.type = "button"; b2.addEventListener("click", function(){ var qq = document.getElementById("q"); if (qq) { qq.value = "Review this point from " + p.gdate + (p.glabel ? " (" + p.glabel + ")" : "") + ": " + p.text + " Did it show up again since?"; document.getElementById("send").click(); } });
        var c = el("button", "scb", "Delete"); c.type = "button"; c.addEventListener("click", function(){ PT = PT.filter(function(x){ return x !== p; }); save(); draw(); });
        bs.appendChild(a); bs.appendChild(b2); bs.appendChild(c); row.appendChild(bs); body.appendChild(row);
      });
    }
    function mount(){
      var th = document.getElementById("thread"); if (!th) return; if (!card) card = el("div", "msg coach stylecard ptcard");
      if (card.parentNode !== th) { var sc = th.querySelector(".stylecard:not(.ptcard)"); var ref = sc ? sc.nextSibling : (th.children[1] || null); th.insertBefore(card, ref === card ? null : ref); draw(); }
      if (!document.getElementById("ptChip")) { var bs = document.getElementById("scChip"); if (bs) { var c = bs.cloneNode(false); c.id = "ptChip"; c.textContent = "Locked points"; c.addEventListener("click", function(ev){ ev.stopImmediatePropagation(); ev.preventDefault(); mount(); card.scrollIntoView({behavior:"smooth", inline:"center", block:"nearest"}); }, true); bs.parentNode.appendChild(c); } }
    }
    var th = document.getElementById("thread"); if (th) new MutationObserver(function(){ if (card && card.parentNode !== th) mount(); }).observe(th, {childList:true});
    setTimeout(mount, 300); setTimeout(mount, 1500);
    // ---- the coach sees them, and the ones tied to the game on the board come first
    var _wt = wrapTurn;
    wrapTurn = function(t){
      var r = _wt(t), open = PT.filter(function(p){ return !p.done; }); if (!open.length) return r;
      var cur = (typeof B !== "undefined" && B.game) ? B.game[0] : null, here = cur ? open.filter(function(p){ return p.gid === cur; }) : [], rest = open.filter(function(p){ return here.indexOf(p) < 0; }).slice(-8);
      var f = function(p){ return "\"" + p.text + "\" (from " + gtag(p) + ")"; };
      var s = "LOCKED POINTS (he set these himself; each belongs to the game named): " + (here.length ? "TIED TO THE GAME ON THE BOARD: " + here.map(f).join("; ") + ". " : "") + (rest.length ? "OTHER OPEN: " + rest.map(f).join("; ") + "." : "") + " When he reviews a game, check each earlier point against it and say plainly whether it repeated; never attribute a point to a different game than the one named.";
      var i = r.indexOf("]\n"); return i > -1 ? r.slice(0, i) + " " + s + r.slice(i) : r;
    };
    window.__points = {list:function(){ return PT; }, add:fromChat, resolve:resolve};
  })();

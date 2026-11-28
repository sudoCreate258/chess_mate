
  // ================= v75: avatars stay at the edges (they cross the middle in transit); they burn white or black, and are doused after a blunder or big swing =================
  (function(){
    var K = window.__fanKit; if (!K) return;
    var bar = document.querySelector(".sgb");
    function idx(c){ return Math.max(0, K.cast.indexOf(c)); }
    // 1. resting places are only at the two ends of the bar
    window.__edgeX = function(c, x, W){
      if (c && c.cross) return x;
      if (x > W * .27 && x < W * .70) { var i = idx(c); return x < W * .485 ? 6 + i * 32 : W - 36 - i * 32; }
      return x;
    };
    // an occasional crossing, the long walk from one end to the other
    function cross(c){ if (!c || c.el.hidden || Date.now() < (c.hold || 0)) return; var W = window.innerWidth, left = (c.x || 0) < W / 2; c.cross = 1; K.place(c, left ? W - 36 - idx(c) * 32 : 6 + idx(c) * 32); setTimeout(function(){ c.cross = 0; }, 2000); }
    setInterval(function(){ var c = K.cast[Math.floor(Math.random() * K.cast.length)]; if (Math.random() < .5) cross(c); }, 38000);
    // anything left standing in the middle walks to an end
    setInterval(function(){ var W = window.innerWidth, now = Date.now(); K.cast.forEach(function(c){ if (c.el.hidden || c.cross || now < (c.hold || 0)) return; var x = c.x || 0; if (x > W * .27 && x < W * .70) K.place(c, x); }); }, 1200);

    // 2. fire and water
    K.cast.forEach(function(c){ if (!c.el.querySelector(".wtr")) { var w = document.createElement("i"); w.className = "wtr"; w.setAttribute("aria-hidden", "true"); c.el.appendChild(w); } });
    var S = {vs:null, ws:null, lead:null, dousing:false, t:0};
    function paint(){
      var on = !!B.vs && !!S.lead && !S.dousing;
      K.cast.forEach(function(c){ c.el.classList.toggle("burn", on); c.el.dataset.flame = S.lead || ""; });
    }
    function douse(){
      clearTimeout(S.t); S.dousing = true; K.cast.forEach(function(c){ c.el.classList.remove("burn"); c.el.classList.remove("douse"); void c.el.offsetWidth; c.el.classList.add("douse"); });
      S.t = setTimeout(function(){ S.dousing = false; K.cast.forEach(function(c){ c.el.classList.remove("douse"); }); paint(); }, 2300);
    }
    function track(who, d, ws){
      if (B.vs !== S.vs) { S = {vs:B.vs, ws:null, lead:null, dousing:false, t:S.t}; }
      var prev = S.ws; S.ws = ws; S.lead = ws >= 120 ? "w" : ws <= -120 ? "b" : null;
      var swing = prev == null ? 0 : Math.abs(ws - prev);
      if ((d != null && d <= -200) || swing >= 250) douse(); else paint();
    }
    var f2 = window.__fans2;
    if (f2 && f2.ply) { var _p = f2.ply; f2.ply = function(who, d, ws, n){ var r = _p.apply(this, arguments); try { track(who, d, ws); } catch (e) {} return r; }; }
    setInterval(function(){ if (!B.vs) { if (S.lead || S.dousing) { S.lead = null; S.dousing = false; paint(); } } }, 1000);
    window.__flame = {track:track, douse:douse, state:function(){ return {lead:S.lead, dousing:S.dousing}; }};
  })();

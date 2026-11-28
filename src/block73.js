  // ================= v98: puzzle difficulty that climbs: the target sits above your rating and rises with your streak, wins against harder puzzles pay more =================
  (function(){
    var _pp = pickPuzzle; pickPuzzle = function(){
      var st = P.store, real = st.rating, streak = st.streak || 0;
      var bump = 130 + 45 * Math.min(streak, 6); if ((st.misses || []).length && P.cur && P.failed) bump = Math.max(40, bump - 90);
      var out = null; st.rating = real + bump; try { out = _pp.apply(this, arguments); } finally { st.rating = real; }
      return out;
    };
    var _ru = ratingUpdate; ratingUpdate = function(sc){
      var was = P.rated, st = P.store, before = st.rating; _ru.apply(this, arguments);
      try { if (!was && sc >= 0.5 && P.cur) { var exp = 1 / (1 + Math.pow(10, (P.cur.rating - before) / 400)); var extra = Math.round((sc === 1 ? 20 : 8) * (1 - exp) + (P.cur.rating > before + 100 ? 6 : 0)); if (extra > 0) { st.rating += extra; saveStore(); statLine(); } } } catch (e) {}
    };
    window.__pzclimb = {target:function(){ var st = P.store; return st.rating + 130 + 45 * Math.min(st.streak || 0, 6); }};
  })();

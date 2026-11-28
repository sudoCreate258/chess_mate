p='coach.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
old_tags='PUZZLES.forEach(function(p){ p.tags = motifsOf(p); });'
old_opts=s[s.index('  (function(){\n    var seen = {}; PUZZLES.forEach'):s.index('  var _startPuzzle2 = startPuzzle;')]
new='''  var TAGNAME = {backRankMate:"Back-rank mate", mateIn1:"Mate in 1", mateIn2:"Mate in 2", mateIn3:"Mate in 3", mateIn4:"Mate in 4", mateIn5:"Mate in 5", hangingPiece:"Hanging piece", discoveredAttack:"Discovered attack", doubleCheck:"Double check", exposedKing:"Exposed king", kingsideAttack:"Kingside attack", queensideAttack:"Queenside attack", advancedPawn:"Advanced pawn", attackingF2F7:"Attack on f2/f7", smotheredMate:"Smothered mate", trappedPiece:"Trapped piece", capturingDefender:"Capturing the defender", xRayAttack:"X-ray", deflection:"Deflection", attraction:"Attraction", interference:"Interference", quietMove:"Quiet move", zugzwang:"Zugzwang", sacrifice:"Sacrifice", skewer:"Skewer", pin:"Pin", fork:"Fork", clearance:"Clearance", intermezzo:"Intermezzo", defensiveMove:"Defensive move", endgame:"Endgame", middlegame:"Middlegame", opening:"Opening", crushing:"Crushing", advantage:"Advantage", equality:"Equality", promotion:"Promotion", underPromotion:"Under-promotion", rookEndgame:"Rook endgame", pawnEndgame:"Pawn endgame", queenEndgame:"Queen endgame", bishopEndgame:"Bishop endgame", knightEndgame:"Knight endgame", short:"Short", long:"Long", veryLong:"Very long", oneMove:"One-move"};
  function tagName(t){ return TAGNAME[t] || (t.charAt(0).toUpperCase() + t.slice(1).replace(/([A-Z])/g, function(m){ return " " + m.toLowerCase(); })); }
  function packToPuzzles(pack){
    var out = [];
    (pack || []).forEach(function(r){
      try {
        var mv = r.moves || (r.Moves || "").split(" "); if (typeof mv === "string") mv = mv.split(" "); if (mv.length < 2) return;
        var c = new Chess(r.fen); if (!c.move({from:mv[0].slice(0, 2), to:mv[0].slice(2, 4), promotion:mv[0][4]})) return;
        var fen2 = c.fen(), best = mv[1], m2 = c.move({from:best.slice(0, 2), to:best.slice(2, 4), promotion:best[4]}); if (!m2) return;
        var themes = r.themes || []; if (typeof themes === "string") themes = themes.split(" ");
        var side = new Chess(fen2).turn(), mate = themes.some(function(t){ return /^mateIn|Mate$/.test(t); });
        out.push({id:"L" + r.id, fen:fen2, best:best, ok:[best], rating:r.rating || 1000, theme:mate ? "mate" : "win-material", side:side, san:m2.san, g:null, move:0, tags:themes.filter(function(t){ return !/^(short|long|veryLong|oneMove|crushing|advantage|equality)$/.test(t); }).map(tagName).slice(0, 4), lichess:true});
      } catch (e) {}
    });
    return out;
  }
  var packSaved = []; try { packSaved = JSON.parse(localStorage.getItem("twincoach-pack") || "[]"); } catch (e) {}
  PUZZLES.forEach(function(p){ p.tags = motifsOf(p); });
  packToPuzzles(packSaved).forEach(function(p){ if (!p.tags.length) p.tags = ["Tactic"]; PUZZLES.push(p); });
  function refreshThemeOptions(){
    var f = document.getElementById("pzFilter"), cur = f.value; [].slice.call(f.querySelectorAll("option")).forEach(function(o){ if (o.value.indexOf("m:") === 0) o.remove(); });
    var seen = {}; PUZZLES.forEach(function(p){ p.tags.forEach(function(t){ seen[t] = (seen[t] || 0) + 1; }); });
    Object.keys(seen).sort(function(a, b){ return seen[b] - seen[a]; }).forEach(function(t){ var o = document.createElement("option"); o.value = "m:" + t; o.textContent = t + " (" + seen[t] + ")"; f.appendChild(o); });
    f.value = cur;
  }
  refreshThemeOptions();
  (function(){
    var ctl = document.querySelector("#pz .pzctl"), fi = document.createElement("input"); fi.type = "file"; fi.accept = ".json,application/json"; fi.hidden = true;
    var b = document.createElement("button"); b.type = "button"; b.textContent = "Import Lichess pack"; b.addEventListener("click", function(){ fi.click(); });
    ctl.appendChild(b); ctl.appendChild(fi);
    fi.addEventListener("change", function(){
      var f = fi.files && fi.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function(){
        try {
          var pack = JSON.parse(rd.result); var add = packToPuzzles(pack); if (!add.length) { pzMsg.textContent = "No usable puzzles in that file."; return; }
          var have = {}; PUZZLES.forEach(function(p){ have[p.id] = 1; }); var fresh = add.filter(function(p){ return !have[p.id]; });
          fresh.forEach(function(p){ PUZZLES.push(p); }); refreshThemeOptions();
          var keep = []; try { keep = JSON.parse(localStorage.getItem("twincoach-pack") || "[]"); } catch (e) {} pack.forEach(function(r){ if (!keep.some(function(k){ return k.id === r.id; })) keep.push(r); });
          try { localStorage.setItem("twincoach-pack", JSON.stringify(keep.slice(-1500))); } catch (e) {}
          pzMsg.textContent = "Imported " + fresh.length + " puzzles (" + (add.length - fresh.length) + " already there). They use only the first move of each Lichess solution.";
        } catch (e) { pzMsg.textContent = "That file is not a puzzle pack."; }
      }; rd.readAsText(f); fi.value = "";
    });
  })();
'''
rep(old_tags+'\n'+old_opts, new) if (old_tags+'\n'+old_opts) in s else None
if new not in s:
    # fall back: replace separately
    rep(old_tags,'/*PACKHOOK*/'); rep(old_opts,''); rep('/*PACKHOOK*/',new)
# motif filter in pickPuzzle
rep('PUZZLES.filter(function(p){ return P.filter === "mix" || p.theme === P.filter; })','PUZZLES.filter(function(p){ return P.filter === "mix" || p.theme === P.filter || (P.filter.indexOf("m:") === 0 && p.tags && p.tags.indexOf(P.filter.slice(2)) > -1); })')
open(p,'w').write(s)

  // ===== block49: Twin, Coach and Shadow become one voice; the Shadow part now exposes concepts he has not met yet =====
  (function(){
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var CK = "twincoach-concepts", C = lj(CK, {seen:{}, shown:[]}); if (!C.seen) C.seen = {}; if (!C.shown) C.shown = [];
    // id, name, how it is recognised in text, what topics it relates to, one-line seed for the coach
    var BANK = [
      ["prophy", "prophylaxis", /prophyla/i, /attack|threat|blunder|plan|defen|lose|lost|hang|safe|check/i, "before moving, ask what the opponent wants to do next and stop that first"],
      ["worst", "the worst piece", /worst piece|worst-placed/i, /plan|middlegame|improve|develop|attack|rush|early|quiet/i, "find the least active piece and bring it into play before attacking"],
      ["break", "pawn breaks", /pawn break|\blever\b/i, /plan|middlegame|centre|center|italian|e4|d4|c3|structure|pawn/i, "the pawn move that opens lines is usually the plan, not another piece move"],
      ["weaksq", "weak squares", /weak square|hole\b/i, /plan|pawn|structure|knight|outpost|bishop/i, "a square a pawn can no longer guard is where a knight wants to live"],
      ["outpost", "outposts", /outpost/i, /knight|plan|pawn|structure|middlegame/i, "a protected piece on a square the enemy pawns can never challenge"],
      ["zwisch", "the in-between move (zwischenzug)", /zwischenzug|in-between move|intermezzo/i, /tactic|puzzle|capture|recapture|trade|exchange|blunder|calculat/i, "before the obvious recapture, ask if a check or threat first changes the deal"],
      ["overload", "overloading", /overload/i, /tactic|puzzle|defen|fork|pin|pinned|hang/i, "one defender guarding two things can be asked to do both"],
      ["deflect", "deflection", /deflect/i, /tactic|puzzle|defen|mate|back.?rank|queen/i, "drag a key defender away from its post with a threat or sacrifice"],
      ["desperado", "the desperado", /desperado/i, /tactic|trade|exchange|sacrifice|hang|lose a piece|lost a piece/i, "a piece that is lost anyway should take something on its way out"],
      ["interfere", "interference", /interference/i, /tactic|puzzle|rook|bishop|defen|line/i, "put a piece on the line between a defender and what it guards"],
      ["xray", "x-ray and skewers", /x-?ray|skewer/i, /tactic|puzzle|rook|queen|bishop|pin|line|file/i, "a piece looks through another to hit what sits behind"],
      ["zugzwang", "zugzwang", /zugzwang/i, /endgame|king|pawn|tempo|opposition|move order/i, "when having to move is the problem"],
      ["opposition", "the opposition", /opposition/i, /endgame|king|pawn|promot/i, "kings facing each other with one square between: the side NOT to move wins the square"],
      ["rook7", "the rook on the seventh", /seventh rank|rook on the 7|7th rank/i, /rook|endgame|file|rank|open/i, "a rook on the seventh pins pawns and boxes in the king"],
      ["badbish", "good bishop, bad bishop", /bad bishop|good bishop/i, /bishop|pawn|structure|plan|trade/i, "your bishop is bad when your own pawns sit on its colour; trade it or free it"],
      ["oppcol", "opposite-coloured bishops", /opposite.colou?red/i, /bishop|endgame|draw|attack/i, "drawish in the ending, deadly for the attacker with queens on"],
      ["isolani", "the isolated pawn", /isolated (queen|pawn)|isolani/i, /d4|d5|pawn|structure|plan|attack|middlegame|queen's gambit|carlsbad/i, "dynamic early, a target late: use it for activity or trade pieces"],
      ["backward", "the backward pawn", /backward pawn/i, /pawn|structure|plan|weak|file/i, "a pawn that cannot advance safely, with a hole in front of it"],
      ["passed", "passed pawns and candidates", /passed pawn|candidate pawn/i, /pawn|endgame|plan|promot|trade/i, "the pawn with a clear road is worth a piece in the ending"],
      ["minority", "the minority attack", /minority attack/i, /pawn|structure|plan|queenside|middlegame|exchange/i, "advance fewer pawns against more to create a weakness"],
      ["tempo", "tempo and initiative", /initiative|tempo\b/i, /attack|early|rush|develop|opening|italian|sacrifice|gambit/i, "an attack without enough pieces gives the tempo back"],
      ["devhead", "development lead", /development lead|lead in development/i, /opening|attack|early|italian|gambit|tal|morphy/i, "open lines only pay off when you have more pieces ready than they do"],
      ["exchsac", "the exchange sacrifice", /exchange sacrifice|sacrifice the exchange/i, /sacrifice|tal|rook|attack|petrosian|positional/i, "give a rook for a minor piece for lasting squares or king safety"],
      ["battery", "batteries", /\bbattery\b/i, /attack|queen|bishop|rook|file|diagonal/i, "two pieces on one line so the rear one adds its force"],
      ["backrank", "back-rank weakness", /back.?rank/i, /mate|rook|castl|luft|blunder|lost/i, "make luft early; a king without an exit loses to one check"],
      ["luft", "luft and king safety", /\bluft\b|pawn shield/i, /king|castl|attack|defen|mate|safe/i, "a flight square for the king is cheap insurance"],
      ["spaceadv", "space", /space advantage|cramp/i, /pawn|middlegame|plan|trade|opening|structure/i, "the side with space avoids trades; the cramped side wants them"],
      ["converting", "converting an advantage", /convert|technique/i, /win|ahead|resign|advantage|up a|simplif|trade/i, "when ahead: trade pieces, not pawns, and remove counterplay before you attack"],
      ["clock", "move-by-move time budgeting", /time budget|time management/i, /clock|time|10\+0|flag|fast|slow|quick|rapid/i, "decide in advance which moves deserve minutes, so the clock is spent on purpose"],
      ["keysq", "key squares in pawn endings", /key square/i, /endgame|king|pawn|promot/i, "the squares the king must reach for a pawn to promote"],
      ["lucena", "Lucena and Philidor", /lucena|philidor/i, /endgame|rook|draw|win/i, "the two rook-ending positions every player should know cold"]
    ];
    var prio = {prophy:6, worst:6, "break":5, weaksq:4, tempo:5, devhead:4, zwisch:4, converting:3, badbish:3, clock:3};
    var topic = "";
    function unseen(){ return BANK.filter(function(b){ return !C.seen[b[0]]; }); }
    function candidates(){
      var u = unseen(), rel = u.filter(function(b){ return topic && b[3].test(topic); }), pick = rel.length ? rel : u;
      pick = pick.slice().sort(function(a, b){ return (prio[b[0]] || 0) - (prio[a[0]] || 0); }).slice(0, 3);
      return {list:pick, related:rel.length > 0};
    }
    function markFrom(text, who){
      var n = 0; BANK.forEach(function(b){ if (!C.seen[b[0]] && b[2].test(text)) { C.seen[b[0]] = {t:Date.now(), by:who}; if (who === "coach") { C.shown.push(b[0]); n++; try { toast("New concept: " + b[1] + " (saved)."); } catch (e) {} } } }); if (n || who === "me") sj(CK, C);
    }
    // what each reply taught, and what he already mentions on his own
    var th = document.getElementById("thread");
    if (th) new MutationObserver(function(muts){
      muts.forEach(function(m){ [].forEach.call(m.addedNodes, function(nd){ if (nd.nodeType !== 1 || !nd.classList.contains("msg") || !nd.classList.contains("coach")) return; setTimeout(function(){ var sp = nd.querySelector("span:not(.tag)"); if (sp && sp.textContent.length > 40) markFrom(sp.textContent, "coach"); }, 3500); }); });
    }).observe(th, {childList:true});
    var BRIEF = "VOICE: ONE VOICE, three jobs, no labels. (1) YOUR RECORD: ground each claim in his data with counts, say plainly when the data is thin, and name the gap between what he says about his play and what the games show. (2) YOUR NEXT STEP: give the single most useful next action and one measurable target. (3) WHAT HE DOES NOT KNOW YET: when it connects to the topic, introduce exactly ONE concept from the list below in at most two sentences, plus one concrete way to see it on the board (use set_board). Skip it for pure logistics. Never repeat a concept he has already met. ";
    function build(){
      var c = candidates(), lbl = c.list.map(function(b){ return b[1] + " (" + b[4] + ")"; }).join("; ");
      return BRIEF + (c.list.length ? "CONCEPTS HE HAS NOT MET YET" + (c.related ? " (related to what he is asking)" : " (nothing fits the topic: only add one if it helps)") + ": " + lbl + ". " : "He has met every concept on the list; go deeper on one he has met instead. ") + (C.shown.length ? "ALREADY INTRODUCED (do not repeat): " + C.shown.slice(-10).map(function(id){ return (BANK.filter(function(b){ return b[0] === id; })[0] || [0, id])[1]; }).join(", ") + ". " : "");
    }
    MODES.one = {label:"Coach", note:"One voice: your record, your next step, and what you do not know yet."};
    Object.defineProperty(MODES.one, "brief", {get:build});
    var _sm = setMode; setMode = function(){ return _sm("one"); }; setMode();
    try { var cy = window.__cyc && window.__cyc.cur && window.__cyc.cur(); if (cy && cy.auto) { cy.auto = false; window.__cyc.save && window.__cyc.save(); } } catch (e) {}
    var mg = document.querySelector(".modes"); if (mg) mg.hidden = true;
    var _wt = wrapTurn; wrapTurn = function(t){ topic = String(t || "") + " " + topic.slice(0, 200); markFrom(String(t || ""), "me"); return _wt(t); };
    window.__concepts = {bank:BANK, seen:function(){ return C.seen; }, next:candidates, topic:function(){ return topic; }};
  })();

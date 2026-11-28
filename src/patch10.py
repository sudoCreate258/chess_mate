p='coach.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
rep('<div class="bcard">','<div class="bcard">\n      <div class="screens" role="tablist" aria-label="Screen"><button type="button" role="tab" id="scTrain">Train</button><button type="button" role="tab" id="scPuz">Puzzles</button><button type="button" role="tab" id="scSpar">Spar</button></div>')
rep('<button type="button" id="bPuz">Puzzles</button>','<button type="button" id="bPuz" hidden>Puzzles</button>')
rep('<button type="button" id="bSight" aria-pressed="false">Sight</button>','<button type="button" id="bSight" aria-pressed="false" hidden>Sight</button>')
rep('<option value="mirror">Mirror: you</option>','<option value="mirror">Mirror: you</option><option value="blind">Blindfold: board hidden</option>')
css='''.screens{display:flex;gap:4px;padding:3px;border:1px solid var(--line);border-radius:10px;align-self:stretch;max-width:440px;width:100%}
.screens button{flex:1;font:500 14px var(--font-b);padding:8px 6px;border-radius:7px;border:0;background:transparent;color:var(--fg);cursor:pointer}
.screens button[aria-selected="true"]{background:var(--fg);color:var(--bg)}
.vs[hidden],.train[hidden]{display:none}
.train{width:100%;max-width:440px;border:1px solid var(--brass);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;font-size:13px}
.train h3{font:500 15px var(--font-d);margin:0}
.train .q{color:var(--muted);line-height:1.4}
.train .it{display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}
.train .it .t{flex:1;line-height:1.35}.train .it .t small{display:block;color:var(--muted)}
.train .it button{font:500 12.5px var(--font-b);padding:6px 10px;border-radius:8px;border:1px solid var(--fg);background:transparent;color:var(--fg);cursor:pointer}
.train .it input{accent-color:var(--brass)}
.train .it.done .t{text-decoration:line-through;color:var(--muted)}
'''
rep('.pz[hidden]{display:none}',css+'.pz[hidden]{display:none}')
code=r'''
  // ---- Three screens: Train (curriculum), Puzzles (endless), Spar (levels)
  var trainEl = document.createElement("div"); trainEl.className = "train"; trainEl.id = "train"; trainEl.hidden = true;
  document.getElementById("vs").parentNode.insertBefore(trainEl, document.getElementById("vs"));
  var scBtn = {train:document.getElementById("scTrain"), puzzles:document.getElementById("scPuz"), spar:document.getElementById("scSpar")}, screen = "train", vsRow = document.getElementById("vs");
  function dayKey(){ var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function trainDone(){ try { return JSON.parse(localStorage.getItem("twincoach-train-" + dayKey()) || "[]"); } catch (e) { return []; } }
  function trainSave(a){ try { localStorage.setItem("twincoach-train-" + dayKey(), JSON.stringify(a)); } catch (e) {} }
  function sightGo(mode){ sgMode.value = mode; SG.mode = mode; SG.streak = 0; closeSight(); openSight(); sg.scrollIntoView({block:"nearest"}); }
  function puzGo(f){ setScreen("puzzles"); pzFilter.value = f; P.filter = f; startPuzzle(pickPuzzle()); }
  function sparGo(l){ setScreen("spar"); vsLevel.value = l; syncMirrorUI(); }
  var PLAN = {
    1:{n:"Monday · peak day", q:"Which of my pieces can be taken, and which is my worst piece?", it:[["Opening drill as your usual colour","consistency before depth",function(){ sightGo("opening"); }],["Prophylaxis: what does he want?","level " + 1 + " up",function(){ sightGo("prophy"); }],["Blind replay of your games","visualise 10+ plies",function(){ sightGo("blindreplay"); }],["Puzzles you missed in games","your own blunders first",function(){ puzGo("your-blunder"); }]]},
    2:{n:"Tuesday · rapid games", q:"What is my goal before each move, and what can be taken?", it:[["Tempo ladder, 3 minutes","warm up the eyes",function(){ sightGo("tempo"); }],["Opening drill","walk the first moves",function(){ sightGo("opening"); }],["Spar vs your top opponents","15+10 rapid, then review",function(){ sparGo("5"); }],["Ask the coach to review last game","TL;DR first",function(){ ask("Review my last game: what was the one thing to fix? TL;DR."); }]]},
    3:{n:"Wednesday · puzzles (strength)", q:"What is the forcing move: check, capture, threat?", it:[["Endless puzzles, misses first","about 10, no hints",function(){ puzGo("misses"); }],["Knight route","coordinates under pressure",function(){ sightGo("route"); }],["Tempo ladder","keep the target honest",function(){ sightGo("tempo"); }]]},
    4:{n:"Thursday · positional study", q:"What does he want, and which move takes it away?", it:[["Prophylaxis, three positions","pass the move, find his threat",function(){ sightGo("prophy"); }],["Blind replay","longer lines",function(){ sightGo("blindreplay"); }],["Find the square, labels off","blank board",function(){ sgLab.checked = false; sightGo("find"); }]]},
    5:{n:"Friday · annotation", q:"Where did I attack early, and what was my worst piece?", it:[["Annotate a game with the coach","pick one in the game list, then Review",function(){ ask("Pick the most instructive of my recent losses and walk me through the turning point. TL;DR first."); }],["Opening drill","find where you leave book",function(){ sightGo("opening"); }],["Square colour","2 minutes",function(){ sightGo("colour"); }]]},
    6:{n:"Saturday · rapid games", q:"What is my goal before each move, and what can be taken?", it:[["Tempo ladder, 3 minutes","warm up the eyes",function(){ sightGo("tempo"); }],["Spar: Mirror, average","play yourself",function(){ sparGo("mirror"); }],["Blindfold game","a short one",function(){ sparGo("blind"); }],["Ask the coach to review last game","TL;DR first",function(){ ask("Review my last game: what was the one thing to fix? TL;DR."); }]]},
    0:{n:"Sunday · rest", q:"Nothing is due. Rest feeds Monday.", it:[["Optional: square colour, 2 minutes","only if you want it",function(){ sightGo("colour"); }]]}
  };
  function renderTrain(){
    var d = new Date().getDay(), pl = PLAN[d], done = trainDone(); trainEl.innerHTML = "";
    var h = document.createElement("h3"); h.textContent = pl.n; trainEl.appendChild(h);
    var q = document.createElement("div"); q.className = "q"; q.textContent = "Session question: " + pl.q; trainEl.appendChild(q);
    pl.it.forEach(function(it, i){
      var row = document.createElement("div"); row.className = "it" + (done.indexOf(i) > -1 ? " done" : "");
      var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = done.indexOf(i) > -1; cb.setAttribute("aria-label", "Done: " + it[0]);
      cb.addEventListener("change", function(){ var a = trainDone(); var k = a.indexOf(i); if (cb.checked && k < 0) a.push(i); if (!cb.checked && k > -1) a.splice(k, 1); trainSave(a); row.className = "it" + (cb.checked ? " done" : ""); });
      var t = document.createElement("div"); t.className = "t"; t.textContent = it[0]; var sm = document.createElement("small"); sm.textContent = it[1]; t.appendChild(sm);
      var go = document.createElement("button"); go.type = "button"; go.textContent = "Start"; go.addEventListener("click", it[2]);
      row.appendChild(cb); row.appendChild(t); row.appendChild(go); trainEl.appendChild(row);
    });
    var note = document.createElement("div"); note.className = "q"; note.textContent = "Plan follows your weekly rhythm (games Tue and Sat, puzzles Wed, positional Thu, annotation Fri). It is a fixed schedule, not an engine verdict on what you should train."; trainEl.appendChild(note);
  }
  function setScreen(n){
    screen = n; Object.keys(scBtn).forEach(function(k){ scBtn[k].setAttribute("aria-selected", k === n ? "true" : "false"); });
    trainEl.hidden = n !== "train"; vsRow.hidden = n !== "spar";
    if (n !== "puzzles" && (P.cur || !pzEl.hidden)) { exitPuzzle(); resetFree(); }
    if (n !== "train") closeSight();
    if (n !== "spar" && B.vs) vsStop.click();
    if (n === "train") renderTrain();
    if (n === "puzzles" && !P.cur) startPuzzle(pickPuzzle());
  }
  scBtn.train.addEventListener("click", function(){ setScreen("train"); }); scBtn.puzzles.addEventListener("click", function(){ setScreen("puzzles"); }); scBtn.spar.addEventListener("click", function(){ setScreen("spar"); });
  // endless puzzles: advance on its own after a solve
  var anLabel = document.createElement("label"); anLabel.className = "sgopt"; anLabel.innerHTML = '<input type="checkbox" id="pzAuto" checked> auto-next'; document.querySelector("#pz .pzctl").appendChild(anLabel);
  var _onSolved2 = onSolved;
  onSolved = function(){ _onSolved2.apply(this, arguments); var cur = P.cur; if (screen === "puzzles" && document.getElementById("pzAuto").checked) setTimeout(function(){ if (P.cur === cur && screen === "puzzles") pzNext.click(); }, 4500); };
  document.getElementById("vsNew").addEventListener("click", function(e){ if (vsLevel.value === "blind") { e.stopImmediatePropagation(); setScreen("train"); sightGo("blindplay"); } }, true);
  setScreen("train");
'''
rep('  async function ask(text, shown, images){', code+'\n  async function ask(text, shown, images){')
open(p,'w').write(s)

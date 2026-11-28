s=open('coach.html').read()
s=s.replace('<div class="btns"><button type="button" class="alt" id="talk">Talk</button>','<div class="btns"><button type="button" class="alt" id="think" title="Say what you see in the position on the board">Think aloud</button><button type="button" class="alt" id="talk">Talk</button>',1)
assert 'id="think"' in s
s=s.replace('async function ask(text){','async function ask(text, shown){',1)
s=s.replace('add("me", text);','add("me", shown || text);',1)
assert 'shown || text' in s
js=r'''
  /* ---------- think aloud: local speech analysis, one coach call ---------- */
  var think = document.getElementById("think"), trec = null, thinking = false, tText = "", tStart = 0;
  var RX = {
    filler: /\b(um+|uh+|er+|erm|hmm+|like|you know|kind of|sort of|basically|literally)\b/gi,
    hedge: /\b(i think|maybe|probably|i guess|might|not sure|perhaps|i feel like|seems|kind of|sort of|i don't know)\b/gi,
    threat: /\b(threat\w*|attack\w*|hanging|undefended|unprotected|en prise|loose|fork\w*|pin\w*|skewer\w*|check\w*|capture\w*|takes?|trade\w*|exchange)\b/gi,
    plan: /\b(plan|goal|idea|aim|want to|going to|so that|in order to|improve|develop\w*|castl\w+|worst piece|centre|center|king safety|open file|weak(ness)?)\b/gi,
    move: /\b([a-h][1-8]|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|knight|bishop|rook|queen|castle)\b/gi
  };
  function count(rx, t){ var m = t.match(rx); return m ? m.length : 0; }
  function speechMetrics(text, secs){
    var words = text.trim().split(/\s+/).filter(Boolean).length, per = function(n){ return words ? Math.round(1000 * n / words) / 10 : 0; };
    var fillers = count(RX.filler, text), hedges = count(RX.hedge, text), threats = count(RX.threat, text), plans = count(RX.plan, text), moves = count(RX.move, text);
    var cand = {}; (text.match(RX.move) || []).forEach(function(m){ if (/^[a-h][1-8]$|^[KQRBN]/.test(m)) cand[m.toLowerCase()] = 1; });
    var asked = /what can (be )?(taken|captured)|hanging|undefended|unprotected|en prise|what (does|is) (he|she|they|the opponent) (want|threaten)/i.test(text);
    return {words:words, secs:secs ? Math.round(secs) : null, wpm:secs ? Math.round(words / (secs / 60)) : null, fillers:fillers, fillerPer100:per(fillers), hedges:hedges, hedgePer100:per(hedges),
      threatWords:threats, planWords:plans, moveRefs:moves, candidateMoves:Object.keys(cand).length, namedGoal:plans > 0, askedWhatCanBeTaken:asked};
  }
  function loadSpeechLog(){ try { return JSON.parse(localStorage.getItem("twincoach-speech") || "[]"); } catch (e) { return []; } }
  function saveSpeech(m){ var l = loadSpeechLog(); l.push({t:Date.now(), w:m.words, f:m.fillerPer100, h:m.hedgePer100, c:m.candidateMoves, g:m.namedGoal ? 1 : 0, a:m.askedWhatCanBeTaken ? 1 : 0}); l = l.slice(-30); try { localStorage.setItem("twincoach-speech", JSON.stringify(l)); } catch (e) {} return l; }
  function analyzeThinking(text, secs){
    text = (text || "").trim();
    if (text.split(/\s+/).length < 4) { err.textContent = "Say or type a bit more: what you see, what you want and what you'd play."; err.hidden = false; return; }
    if (!boardOK()) return;
    var m = speechMetrics(text, secs), log = saveSpeech(m), prior = log.slice(0, -1);
    var avg = function(k){ return prior.length ? Math.round(10 * prior.reduce(function(a, x){ return a + x[k]; }, 0) / prior.length) / 10 : null; };
    var c = B.chess, hist = c.history().slice(-12).join(" "), puzzle = (typeof P !== "undefined" && P.cur && !P.solved);
    var prompt = "THINK-ALOUD ANALYSIS. I spoke my thinking about the position on my board. FEN: " + c.fen() + ". Side to move: " + (c.turn() === "w" ? "White" : "Black") + ". Last moves: " + (hist || "none") + "." +
      (puzzle ? " This is a puzzle in progress: do NOT reveal the solution or best move, judge only my reasoning." : "") +
      "\nWHAT I SAID (speech-to-text, may have errors): \"" + text + "\"\nLOCAL METRICS: " + JSON.stringify(m) + ". My previous " + prior.length + " think-aloud sessions averaged " + (avg("f") === null ? "n/a" : avg("f") + " fillers and " + avg("h") + " hedges per 100 words") + ".\n" +
      "Give a speech-analysis breakdown in four short parts: Clarity (did I name a goal), Certainty (hedging and fillers, compared with my average), Calculation (candidate moves and whether I checked what can be taken and what the opponent threatens), Blind spots (what the position shows that I did not say; use analyze_position to check my stated move, and call it a shallow engine). End with one question I should answer for myself. Under 170 words, plain text.";
    var shown = "Think aloud (" + m.words + " words" + (m.wpm ? ", " + m.wpm + " wpm" : "") + ", " + m.fillerPer100 + " fillers and " + m.hedgePer100 + " hedges per 100 words, " + m.candidateMoves + " candidate move" + (m.candidateMoves === 1 ? "" : "s") + "): " + text;
    q.value = ""; ask(prompt, shown);
  }
  function stopThinking(){ if (trec) { try { trec.stop(); } catch (e) {} } }
  think.addEventListener("click", function(){
    if (thinking) { stopThinking(); return; }
    var typed = q.value.trim();
    if (typed.split(/\s+/).length >= 4 && typed.length >= 15) { analyzeThinking(typed, null); return; }   // typed or dictated text
    if (!SR) { err.textContent = "Speech recognition isn't available here. Type or dictate what you see into the box, then press Think aloud again."; err.hidden = false; q.focus(); return; }
    stopSpeaking(); err.hidden = true; tText = ""; 
    try {
      trec = new SR(); trec.lang = "en-US"; trec.interimResults = true; trec.continuous = true;
      trec.onstart = function(){ thinking = true; tStart = Date.now(); think.textContent = "Done speaking"; state("thinking"); };
      trec.onresult = function(e){ var f = "", i = ""; for (var k = 0; k < e.results.length; k++) { if (e.results[k].isFinal) f += e.results[k][0].transcript + " "; else i += e.results[k][0].transcript; } tText = f; q.value = (f + i).trim(); };
      trec.onerror = function(e){
        var cde = e && e.error;
        err.textContent = (cde === "not-allowed" || cde === "service-not-allowed") ? "The microphone is blocked in this view. Dictate with your keyboard's mic key or type, then press Think aloud." : cde === "no-speech" ? "I didn't hear anything. Press Think aloud and speak." : "Voice input didn't work here. Type or dictate into the box, then press Think aloud.";
        err.hidden = false;
      };
      trec.onend = function(){ thinking = false; think.textContent = "Think aloud"; if (!busy) state("idle"); var secs = (Date.now() - tStart) / 1000, t = (q.value || tText).trim(); if (t && t.split(/\s+/).length >= 4) analyzeThinking(t, secs); };
      trec.start();
    } catch (e) { err.textContent = "Voice input isn't available in this view. Type or dictate into the box, then press Think aloud."; err.hidden = false; thinking = false; think.textContent = "Think aloud"; }
  });
'''
marker='\n  add("coach", "I\'m your twin'
assert marker in s
s=s.replace(marker,js+marker,1)
open('coach.html','w').write(s)
t=s.replace('  var P = {cur:null,','  window.__B = B; var P = {cur:null,',1)
open('test_page.html','w').write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>'+t+'</body></html>')

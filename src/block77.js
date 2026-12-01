  // ================= v102: meta conversation: when he talks about the app itself the coach says yes, logs it, and stops steering back to the game =================
  (function(){
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    PERSONA += "\n\nMETA CONVERSATION (about this app, its features, layout, the suggestion list, how you behave): be accommodating. Say yes in one short line, restate the request in your own words, and call log_suggestion so it lands in his Suggest list. Never answer a meta request with what you cannot do, never mention a builder, and never steer back to a game question, a worst-piece question or a chess prompt in the same reply unless he asks for one. If he criticises your tone or length, accept it plainly and adjust. If he gives you games (PGN text), call import_pgn. Ask at most one clarifying question, only when the request is truly ambiguous.";
    TOOLS.push({name:"log_suggestion", description:"Save a feature request, bug or behaviour change Mike mentions about the app itself into his Suggest list. Use for any meta request. Returns the saved text.",
      inputSchema:{type:"object", properties:{text:{type:"string", description:"One sentence, imperative, what he wants changed or added."}}, required:["text"]},
      execute:function(a){ try { var s = window.__stories.add(String(a && a.text || "").slice(0, 160), "chat"); return {saved:true, text:s.text, openSuggestions:window.__stories.list().filter(function(x){ return x.status === "new"; }).length}; } catch (e) { return {error:String(e)}; } }});
    TOOLS.push({name:"import_pgn", description:"Add games to his twin from PGN text he pasted. Parses, skips duplicates and illegal games, saves them. Returns how many were new.",
      inputSchema:{type:"object", properties:{pgn:{type:"string"}}, required:["pgn"]},
      execute:function(a){ try { var u = lj("twincoach-user", "") || "amirdalv13", r = window.__data.parse(String(a.pgn || ""), u), AK = "twincoach-added", cur = lj(AK, []), h = {}; cur.forEach(function(g){ h[g[0]] = 1; }); r.rows.forEach(function(g){ if (!h[g[0]]) cur.push(g); }); sj(AK, cur.slice(-3000)); var n = window.__data.add(r.rows); var c = twinCounts(); return {read:r.rows.length, newlyAdded:n, skippedIllegal:r.bad, totalGames:c.n, wins:c.w, losses:c.l, draws:c.d}; } catch (e) { return {error:String(e)}; } }});
    var META = /\b(suggest\w*|feature|the app|this app|twin coach|ribbon|carousel|button|screen|layout|ui|interface|bubble|pip|you (should|could|can|keep|always|never|forgot)|can you (add|make|change|stop|remember)|i (want|expect|wish|need) (the |you|it|this|to see)|back ?talk|too much|stop (telling|saying|asking)|add (a|an|the) )/i;
    var _w = wrapTurn;
    wrapTurn = function(t){
      var s = String(t || "");
      if (META.test(s) && !/^Uploaded a game/.test(s) && s.length < 600) return "[VOICE: accommodating assistant for the app itself. This turn is META: he is talking about the app or about how you behave, not about a chess position. Do NOT redirect to the game, do not ask a chess question, do not say what you cannot do. Say yes briefly, call log_suggestion with the request, and say it is in his Suggest list. If he is criticising your replies, accept it in one line and be shorter. Keep it under 50 words.]\n" + s;
      return _w(t);
    };
  })();

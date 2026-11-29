  // ================= v110: provider registry, phase 0: "Pull new games" fetches your own new games from Lichess and chess.com =================
  // Documented public APIs only. Lichess: GET /api/games/user/{name} (PGN, since = epoch ms, CORS *).
  // chess.com PubAPI: /pub/player/{name}/games/archives, then /games/{YYYY}/{MM} JSON (each game has uuid + pgn), fetched serially.
  // Rows go through window.__data.parse (block70) and into the same "twincoach-added" store as pasted PGN, then window.__data.add.
  (function(){
    function lj(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sj(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    var AK = "twincoach-added", CK = "twincoach-pull", DAY = 864e5;
    function newestMs(){ var d = GAMES.length ? GAMES[0][1] : "2024.01.01", p = d.split("."); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
    function seen(){ var h = {}; GAMES.forEach(function(g){ h[g[0]] = 1; h[g[1] + "|" + g[12]] = 1; }); return h; }
    // one fetch, with a reason a person can read when it fails
    function get(url, accept){
      return fetch(url, {headers:{Accept:accept}}).then(function(r){
        if (!r.ok) { var e = new Error("HTTP " + r.status + (r.status === 429 ? " (busy, try again in a minute)" : r.status === 404 ? " (user not found)" : "")); e.http = r.status; throw e; }
        return /json/.test(accept) ? r.json() : r.text();
      }, function(){ var e = new Error("can't be reached from this view"); e.blocked = true; throw e; });
    }
    function parseOne(pgn, me){ var r = window.__data.parse(pgn, me); return r.rows[0] || null; }
    // ---- labels in the built-in games' vocabulary: g[4] resignation|checkmate|time|abandoned (draws: "draw"),
    // g[5] "15+10" | "10+0" | "daily", g[6] chess.com ECO slug words, apostrophes dropped, max 40 chars
    function tcLabel(t){ t = String(t || ""); if (!t || t === "-" || t.indexOf("/") > -1) return "daily"; var m = t.match(/^(\d+)(?:\+(\d+))?$/); return m ? Math.round(+m[1] / 60) + "+" + (m[2] || 0) : t; }
    function opLabel(s){ return String(s || "").replace(/^https?:\/\/[^/]+\/openings\//, "").replace(/['\u2019]/g, "").replace(/[-:,]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40); }
    var CC_TERM = {checkmated:"checkmate", resigned:"resignation", timeout:"time", abandoned:"abandoned"};
    function ccTerm(g){ var w = g.white && g.white.result, b = g.black && g.black.result; if (w === "win") return CC_TERM[b] || b || ""; if (b === "win") return CC_TERM[w] || w || ""; return "draw"; }
    function liTerm(c, row){ var t = (c.match(/\[Termination "([^"]*)"\]/) || [])[1] || ""; if (row[3] === "D") return "draw"; if (/time/i.test(t)) return "time"; if (/abandon/i.test(t)) return "abandoned"; return /#$/.test(row[12]) ? "checkmate" : "resignation"; }
    var PROVIDERS = [
      {id:"lichess", label:"Lichess", user:"amirdalv13",
        pull:function(since){
          var url = "https://lichess.org/api/games/user/" + encodeURIComponent(this.user) + "?since=" + since + "&max=100&opening=true&clocks=false&evals=false&sort=dateAsc";
          var me = this.user;
          return get(url, "application/x-chess-pgn").then(function(text){
            var rows = [], last = since;
            String(text).split(/(?=\[Event )/).forEach(function(c){
              if (!/\[White /.test(c)) return; var row = parseOne(c, me); if (!row) return;
              var site = (c.match(/\[Site "https?:\/\/lichess\.org\/(\w{8})/) || [])[1]; if (site) row[0] = "L" + site;
              if ((c.match(/\[Variant "([^"]*)"\]/) || [])[1] && !/standard/i.test(c.match(/\[Variant "([^"]*)"\]/)[1])) return;
              row[4] = liTerm(c, row); row[5] = tcLabel((c.match(/\[TimeControl "([^"]*)"\]/) || [])[1]); row[6] = opLabel(row[6]);
              var ut = (c.match(/\[UTCDate "([\d.]+)"\]/) || [])[1], tm = (c.match(/\[UTCTime "([\d:]+)"\]/) || [])[1];
              if (ut) { var p = ut.split("."), q = (tm || "0:0:0").split(":"), ms = Date.UTC(+p[0], +p[1] - 1, +p[2], +q[0], +q[1], +q[2]); if (ms + 1 > last) last = ms + 1; }
              rows.push(row);
            });
            return {rows:rows, cursor:last};
          });
        }},
      {id:"chesscom", label:"chess.com", user:"amirdalv13_chess",
        pull:function(since){
          var base = "https://api.chess.com/pub/player/" + encodeURIComponent(this.user.toLowerCase()) + "/games/", me = this.user;
          return get(base + "archives", "application/json").then(function(a){
            var from = new Date(since), key = from.getUTCFullYear() * 100 + from.getUTCMonth() + 1;
            var months = (a && a.archives || []).filter(function(u){ var m = u.match(/(\d{4})\/(\d{2})$/); return m && (+m[1] * 100 + +m[2]) >= key; }).slice(-3);
            var rows = [], last = since;
            // serial on purpose: chess.com never rate-limits serial requests
            return months.reduce(function(p, u){ return p.then(function(){ return get(u, "application/json").then(function(mo){
              (mo && mo.games || []).forEach(function(g){
                var end = (g.end_time || 0) * 1000; if (!g.pgn || end < since) return;
                if (g.rules && g.rules !== "chess") return;
                var row = parseOne(g.pgn, me); if (!row) return; if (g.uuid) row[0] = String(g.uuid).slice(0, 8);
                row[4] = ccTerm(g); row[5] = tcLabel(g.time_control); row[6] = opLabel(g.eco || (g.pgn.match(/\[ECOUrl "([^"]*)"\]/) || [])[1] || row[6]);
                if (end + 1 > last) last = end + 1; rows.push(row);
              });
            }); }); }, Promise.resolve()).then(function(){ return {rows:rows, cursor:last}; });
          });
        }}
    ];
    function pullOne(pv){
      var cur = lj(CK, {}), since = cur[pv.id] || (newestMs() - 3 * DAY);
      return pv.pull(since).then(function(res){
        var h = seen(), fresh = res.rows.filter(function(r){ return !h[r[0]] && !h[r[1] + "|" + r[12]]; });
        if (fresh.length) { var list = lj(AK, []); fresh.forEach(function(r){ list.push(r); }); sj(AK, list.slice(-3000)); }
        var n = fresh.length ? window.__data.add(fresh) : 0;
        cur = lj(CK, {}); cur[pv.id] = res.cursor; sj(CK, cur);
        return {text:pv.label + ": " + n + " new"};
      }, function(e){ return {text:pv.label + " " + (e && e.message || "failed"), blocked:!!(e && e.blocked)}; });
    }
    function pullAll(say){
      say && say("Pulling…");
      var msgs = [], blocked = false;
      return PROVIDERS.reduce(function(p, pv){ return p.then(function(){ return pullOne(pv).then(function(m){ msgs.push(m.text); blocked = blocked || m.blocked; say && say(msgs.join(" · ") + "…"); }); }); }, Promise.resolve())
        .then(function(){ var t = msgs.join(" · ") + "." + (blocked ? " Use Pull from coach instead." : "") + " " + GAMES.length + " in your twin."; say && say(t); return t; });
    }
    setInterval(function(){
      var S = window.__study && window.__study.state(); if (!S || !S.live || S.kind !== "menu") return; var d = document.querySelector(".mtx2 .mtdata"); if (!d || d.querySelector(".mtnew")) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "mtb go mtnew"; b.textContent = "Pull new games"; var s = d.querySelector(".mtst");
      b.addEventListener("click", function(){ if (b.disabled) return; b.disabled = true; pullAll(function(t){ if (s) s.textContent = t; }).then(function(){ b.disabled = false; }); });
      d.insertBefore(b, d.querySelector(".mtpull") || s);
    }, 500);
    window.__providers = {list:PROVIDERS, pull:pullAll};
  })();

  // ---- UI for profile, rewards; wiring
  function renderRewards(){
    var box = $id("rwBox"), chip = $id("navXp"); var l = level(), nxt = LV[l + 1], cur = LV[l][1];
    if (chip) chip.textContent = LV[l][0] + " · " + XP.xp + " XP";
    if (!box) return; box.textContent = "";
    box.appendChild(ce("h2", "", "Rewards"));
    box.appendChild(ce("div", "rwl", LV[l][0] + (nxt ? " · " + (nxt[1] - XP.xp) + " XP to " + nxt[0] : " · top level")));
    var bar = ce("div", "rwbar"), fill = ce("i"); fill.style.width = (nxt ? Math.round(100 * (XP.xp - cur) / (nxt[1] - cur)) : 100) + "%"; bar.appendChild(fill); box.appendChild(bar);
    box.appendChild(ce("div", "rwl", "Day streak: " + dayStreak() + " · XP today: " + (XP.days[dkey()] || 0)));
    var g = ce("div", "rwg"); BADGES.forEach(function(b){ var e = ce("span", "bdg" + (XP.badges[b[0]] ? " on" : ""), b[1]); e.title = b[2]; g.appendChild(e); }); box.appendChild(g);
    var lg = ce("div", "rwlog"); XP.log.slice(0, 4).forEach(function(r){ lg.appendChild(ce("div", "", "+" + r[1] + " " + r[2])); }); box.appendChild(lg);
    box.appendChild(ce("p", "src", "XP comes from correct drills (capped at 150 a day), solved puzzles, finished plan items and finished games. Nothing is lost for a miss."));
  }
  function renderProfile(){
    var info = $id("tierInfo"); if (!info) return; var t = tierNum(), ts = tierScore(); info.textContent = "";
    info.appendChild(ce("div", "rwl", "Your coach: " + TIERS[t - 1][0] + " (tier " + t + " of 5" + (tierPref !== "auto" ? ", locked" : ", earned") + ")"));
    info.appendChild(ce("div", "src", "Earned from your last 14 days: " + ts.cons + " active days, " + ts.act + " XP this week, " + (XP.counts.games || 0) + " engine games. Score " + ts.score + "; tiers start at 15, 35, 55 and 75. Those cut-offs are my own design, not a chess standard."));
    info.appendChild(ce("div", "src", styleNote()));
    var sel = $id("tierSel"); if (sel && sel.value !== tierPref) sel.value = tierPref;
  }
  (function buildPager2(){
    var oldAv = $id("av"), tmp = ce("div"); tmp.innerHTML = AV_SVG; var nav2 = tmp.firstChild; oldAv.parentNode.replaceChild(nav2, oldAv); av = nav2;
    var play = $id("pgPlay"), front = play.querySelector(".pfront"), scr = front.querySelector(".screens"), top = ce("div", "toprow");
    var mini = nav2.cloneNode(true); mini.removeAttribute("id"); mini.setAttribute("class", "av2 mini"); mini.setAttribute("aria-hidden", "true");
    front.insertBefore(top, front.firstChild); top.appendChild(mini); top.appendChild(scr);
    mini.addEventListener("click", function(){ if (window.__goPage) window.__goPage(3); });
    new MutationObserver(function(){ ["data-state", "data-mode"].forEach(function(a){ mini.setAttribute(a, nav2.getAttribute(a)); }); }).observe(nav2, {attributes:true});
    mini.setAttribute("data-mode", nav2.getAttribute("data-mode"));
    var panel = front.querySelector(".ppanel"); panel.insertBefore($id("sight"), panel.firstChild);
    // Twin page: three slides (coach, profile, rewards)
    var tw = $id("pgTwin"), card = tw.firstElementChild, tsl = ce("div", "tsl"), s1 = ce("div", "ts"), s2 = ce("div", "ts"), s3 = ce("div", "ts");
    tw.appendChild(tsl); tsl.appendChild(s1); s1.appendChild(card); tsl.appendChild(s2); tsl.appendChild(s3);
    var pc = ce("div", "card pcard"); pc.appendChild(ce("h2", "", "Coaching profile"));
    var l1 = ce("label", "sel", "Which school shapes the coaching"), sch = ce("select"); sch.id = "schoolSel"; Object.keys(SCHOOLS).forEach(function(k){ var o = ce("option", "", SCHOOLS[k].n); o.value = k; sch.appendChild(o); }); sch.value = school; l1.appendChild(sch); pc.appendChild(l1);
    var l2 = ce("label", "sel", "Coach strictness"), ts2 = ce("select"); ts2.id = "tierSel"; var oa = ce("option", "", "Auto: earned from your play"); oa.value = "auto"; ts2.appendChild(oa);
    TIERS.forEach(function(t, i){ var o = ce("option", "", "Tier " + (i + 1) + ": " + t[0]); o.value = String(i + 1); ts2.appendChild(o); }); ts2.value = tierPref; l2.appendChild(ts2); pc.appendChild(l2);
    var info = ce("div", "tinfo"); info.id = "tierInfo"; pc.appendChild(info); s2.appendChild(pc);
    var rc = ce("div", "card pcard"); rc.id = "rwBox"; s3.appendChild(rc);
    sch.addEventListener("change", function(){ school = sch.value; try { localStorage.setItem("twincoach-school", school); } catch (e) {} if (typeof renderTrain === "function") renderTrain(); toast("Coaching school: " + SCHOOLS[school].n); });
    ts2.addEventListener("change", function(){ tierPref = ts2.value; try { localStorage.setItem("twincoach-tier", tierPref); } catch (e) {} tierUpdate(); toast("Coach: " + TIERS[tierNum() - 1][0]); });
    var nav = document.querySelector(".pnav"), chip = ce("button", "xpchip"); chip.id = "navXp"; chip.type = "button"; chip.addEventListener("click", function(){ window.__goPage(3); setTimeout(function(){ tsl.scrollTo({left:tsl.clientWidth * 2, behavior:"smooth"}); }, 350); });
    nav.insertBefore(chip, nav.querySelector(".tools"));
    renderRewards(); tierUpdate();
  })();
  // sight drills use the main board
  var _openSight3 = openSight; openSight = function(){ SG.onMain = true; document.querySelector(".ppanel").classList.add("sightopen"); _openSight3(); document.querySelector(".ppanel").scrollLeft = 0; };
  var _closeSight3 = closeSight; closeSight = function(){ var was = SG.onMain; SG.onMain = false; document.querySelector(".ppanel").classList.remove("sightopen"); _closeSight3(); if (was) { renderBoard(); } };
  var _rb6 = renderBoard; renderBoard = function(){ if (SG.onMain && !sg.hidden) return; _rb6.apply(this, arguments); };
  // rewards and reactions
  var _sgRec3 = sgRec;
  sgRec = function(mode, ok, ms){
    _sgRec3(mode, ok, ms);
    if (ok) { var pts = {colour:2, find:2, yesno:2, route:3, tempo:3, opening:2, blindreplay:3, blindplay:1, prophy:5, prophy2:8}[mode] || 1; award(pts, SGN[mode] || mode, true);
      var need = mode === "tempo" ? 3 : 4; if (SG.streak >= need) fxSet("hot", (SG.streak - need + 1) / 6, 9000); }
    else setMood("wow", 1100);
  };
  var _startPuzzle5 = startPuzzle; startPuzzle = function(p){ P.t0 = Date.now(); _startPuzzle5(p); };
  var _onSolved5 = onSolved; onSolved = function(){
    var think = (Date.now() - (P.t0 || Date.now())) / 1000, first = !P.failed && !P.hints; _onSolved5.apply(this, arguments);
    award(first ? 10 : P.failed ? 4 : 6, "puzzle solved");
    if (first && think >= 30) { XP.counts.patient = (XP.counts.patient || 0) + 1; award(5, "patience bonus"); }
    if (P.store.streak >= 3) fxSet("hot", (P.store.streak - 2) / 6, 9000);
  };
  var _onWrong5 = onWrong; onWrong = function(){ setMood("wow", 1000); _onWrong5.apply(this, arguments); };
  var gameDone = null, _rb7 = renderBoard;
  renderBoard = function(){
    _rb7.apply(this, arguments);
    try { if (B.vs) { var st = gameStatus(); if (st && gameDone !== B.vs) { gameDone = B.vs; var me = B.vs.user === "w" ? "White" : "Black", won = st.indexOf("Checkmate") === 0 && st.indexOf(me + " wins") > -1, drew = /Stalemate/.test(st);
      XP.counts.games = (XP.counts.games || 0) + 1; award(won ? 30 : drew ? 15 : 10, won ? "game won" : drew ? "game drawn" : "game finished"); if (won) fxSet("hot", .8, 6000); } } } catch (e) {}
  };
  var _sgBlindEnd = sgBlindEnd; sgBlindEnd = function(){ _sgBlindEnd(); var won = /You win/.test(sgQ.textContent); XP.counts.games = (XP.counts.games || 0) + 1; award(won ? 30 : 12, won ? "blindfold win" : "blindfold game finished"); };
  setInterval(function(){ var th = waitingKind(); if (th) { var idle = Date.now() - lastAct; if (idle > th * .5) fxSet("snow", (idle - th * .5) / (th * .8), 2200); } }, 1000);

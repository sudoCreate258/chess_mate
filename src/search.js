/* Small alpha-beta engine on top of MiniChess. Material + simple placement terms. Not Stockfish. */
var rootSearch = (function(){
  var VAL={p:100,n:320,b:330,r:500,q:900,k:0}, MATE=100000, INF=1e9;
  var PST={};
  (function(){ "pnbrqk".split("").forEach(function(t){ PST[t]=[]; for(var i=0;i<64;i++){ var f=i%8, r=Math.floor(i/8), cd=Math.max(Math.abs(f-3.5),Math.abs(r-3.5)), v=0;
    if(t==="p") v=r*6+((f===3||f===4)?6:0)+(r>=5?r*4:0);
    else if(t==="n") v=(3.5-cd)*14; else if(t==="b") v=(3.5-cd)*7; else if(t==="r") v=(r===6?12:0); else if(t==="q") v=(3.5-cd)*2;
    else v=r===0?12:-18*r;
    PST[t].push(v); } }); })();
  function evaluate(c){
    var s=0, b=c.b;
    for(var i=0;i<64;i++){ var p=b[i]; if(!p) continue; var t=p.toLowerCase();
      if(p===p.toUpperCase()) s+=VAL[t]+PST[t][i]; else s-=VAL[t]+PST[t][(7-Math.floor(i/8))*8+i%8]; }
    return c.turn_==="w"?s:-s;
  }
  function order(ms){
    for(var i=0;i<ms.length;i++){ var m=ms[i]; m.s=(m.cap?10*VAL[m.cap]-VAL[m.piece]/10+1000:0)+(m.promo?800:0); }
    ms.sort(function(a,b){ return b.s-a.s; });
  }
  function quiesce(c,alpha,beta,qd){
    var stand=evaluate(c); if(qd===0||stand>=beta) return stand; if(stand>alpha) alpha=stand;
    var me=c.turn_, opp=me==="w"?"b":"w", ms=c.pseudo().filter(function(m){ return m.cap||m.promo; }); order(ms);
    for(var i=0;i<ms.length;i++){ var snap=c.apply(ms[i]);
      if(c.attacked(c.kingSq(me),opp)){ c.restore(snap); continue; }
      var sc=-quiesce(c,-beta,-alpha,qd-1); c.restore(snap);
      if(sc>=beta) return sc; if(sc>alpha) alpha=sc; }
    return alpha;
  }
  function negamax(c,depth,alpha,beta,ply){
    if(depth===0) return quiesce(c,alpha,beta,4);
    var me=c.turn_, opp=me==="w"?"b":"w", ms=c.pseudo(), n=0, best=-INF; order(ms);
    for(var i=0;i<ms.length;i++){ var snap=c.apply(ms[i]);
      if(c.attacked(c.kingSq(me),opp)){ c.restore(snap); continue; } n++;
      var sc=-negamax(c,depth-1,-beta,-alpha,ply+1); c.restore(snap);
      if(sc>best) best=sc; if(sc>alpha) alpha=sc; if(alpha>=beta) break; }
    if(n===0) return c.attacked(c.kingSq(me),opp) ? -(MATE-ply) : 0;
    return best;
  }
  var FILES="abcdefgh";
  function nm(i){ return FILES[i%8]+(Math.floor(i/8)+1); }
  var f=function(fen,depth,rand){
    var c=new Chess(fen), me=c.turn_, opp=me==="w"?"b":"w", ms=c.pseudo(), res=[]; order(ms);
    for(var i=0;i<ms.length;i++){ var snap=c.apply(ms[i]);
      if(c.attacked(c.kingSq(me),opp)){ c.restore(snap); continue; }
      var sc=-negamax(c,depth-1,-INF,INF,1); c.restore(snap); res.push({m:ms[i],score:sc}); }
    if(!res.length) return null;
    res.sort(function(a,b){ return b.score-a.score; });
    var top=res[0].score, pool=res.filter(function(r){ return top-r.score<=(rand||0); }), pick=pool[Math.floor(Math.random()*pool.length)];
    var m=pick.m;
    return {from:nm(m.from),to:nm(m.to),promotion:m.promo||undefined,score:top,best:{from:nm(res[0].m.from),to:nm(res[0].m.to),promotion:res[0].m.promo||undefined},
      top:res.slice(0,3).map(function(r){ return {from:nm(r.m.from),to:nm(r.m.to),promotion:r.m.promo||undefined,score:r.score}; })};
  };
  f.all=function(fen,depth){
    var c=new Chess(fen), me=c.turn_, opp=me==="w"?"b":"w", ms=c.pseudo(), res=[]; order(ms);
    for(var i=0;i<ms.length;i++){ var snap=c.apply(ms[i]);
      if(c.attacked(c.kingSq(me),opp)){ c.restore(snap); continue; }
      var sc=-negamax(c,depth-1,-INF,INF,1); c.restore(snap);
      res.push({from:nm(ms[i].from),to:nm(ms[i].to),promotion:ms[i].promo||undefined,score:sc,cap:!!ms[i].cap,piece:ms[i].piece}); }
    res.sort(function(a,b){ return b.score-a.score; });
    return res;
  };
  return f;
})();

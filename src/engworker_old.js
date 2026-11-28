/* MiniChess: small dependency-free rules engine with a chess.js-like API subset. */
var Chess = (function(){
  var FILES="abcdefgh", KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],
      KG=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]], BD=[[1,1],[1,-1],[-1,1],[-1,-1]], RD=[[1,0],[-1,0],[0,1],[0,-1]];
  var START="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  function sq2i(s){ return (s.charCodeAt(1)-49)*8 + FILES.indexOf(s[0]); }
  function i2sq(i){ return FILES[i%8] + (Math.floor(i/8)+1); }
  function col(p){ return p ? (p===p.toUpperCase() ? "w" : "b") : null; }
  function Chess(fen){
    this.b=new Array(64).fill(null); this.turn_="w"; this.cas={K:1,Q:1,k:1,q:1}; this.ep=-1; this.half=0; this.full=1; this.stack=[];
    this.load(fen||START);
  }
  var P=Chess.prototype;
  P.load=function(fen){
    try{
      var f=fen.trim().split(/\s+/), rows=f[0].split("/"); if(rows.length!==8) return false;
      var b=new Array(64).fill(null), kw=0, kb=0;
      for(var r=0;r<8;r++){ var file=0; for(var k=0;k<rows[r].length;k++){ var ch=rows[r][k];
        if(/[1-8]/.test(ch)) file+=+ch; else { if(!/[prnbqkPRNBQK]/.test(ch)||file>7) return false; b[(7-r)*8+file]=ch; if(ch==="K")kw++; if(ch==="k")kb++; file++; } }
        if(file!==8) return false; }
      if(kw!==1||kb!==1) return false;
      this.b=b; this.turn_=f[1]==="b"?"b":"w"; var c=f[2]||"-";
      this.cas={K:+(c.indexOf("K")>-1),Q:+(c.indexOf("Q")>-1),k:+(c.indexOf("k")>-1),q:+(c.indexOf("q")>-1)};
      this.ep=(f[3]&&f[3]!=="-")?sq2i(f[3]):-1; this.half=+f[4]||0; this.full=+f[5]||1; this.stack=[]; return true;
    }catch(e){ return false; }
  };
  P.reset=function(){ this.load(START); };
  P.turn=function(){ return this.turn_; };
  P.get=function(s){ var p=this.b[sq2i(s)]; return p?{type:p.toLowerCase(),color:col(p)}:null; };
  P.fen=function(){
    var rows=[]; for(var r=7;r>=0;r--){ var s="",e=0; for(var f=0;f<8;f++){ var p=this.b[r*8+f]; if(!p) e++; else { if(e){s+=e;e=0;} s+=p; } } if(e)s+=e; rows.push(s); }
    var c=(this.cas.K?"K":"")+(this.cas.Q?"Q":"")+(this.cas.k?"k":"")+(this.cas.q?"q":"");
    return rows.join("/")+" "+this.turn_+" "+(c||"-")+" "+(this.ep>=0?i2sq(this.ep):"-")+" "+this.half+" "+this.full;
  };
  P.attacked=function(sq,by){
    var b=this.b, f=sq%8, r=Math.floor(sq/8), i, p, nf, nr, d;
    var pr = by==="w" ? r-1 : r+1, pc = by==="w" ? "P" : "p";
    if(pr>=0&&pr<8){ if(f>0&&b[pr*8+f-1]===pc) return true; if(f<7&&b[pr*8+f+1]===pc) return true; }
    var n=by==="w"?"N":"n"; for(i=0;i<8;i++){ nf=f+KN[i][0]; nr=r+KN[i][1]; if(nf>=0&&nf<8&&nr>=0&&nr<8&&b[nr*8+nf]===n) return true; }
    var k=by==="w"?"K":"k"; for(i=0;i<8;i++){ nf=f+KG[i][0]; nr=r+KG[i][1]; if(nf>=0&&nf<8&&nr>=0&&nr<8&&b[nr*8+nf]===k) return true; }
    var bq=by==="w"?"BQ":"bq", rq=by==="w"?"RQ":"rq";
    for(d=0;d<4;d++){ nf=f+BD[d][0]; nr=r+BD[d][1]; while(nf>=0&&nf<8&&nr>=0&&nr<8){ p=b[nr*8+nf]; if(p){ if(bq.indexOf(p)>-1) return true; break; } nf+=BD[d][0]; nr+=BD[d][1]; } }
    for(d=0;d<4;d++){ nf=f+RD[d][0]; nr=r+RD[d][1]; while(nf>=0&&nf<8&&nr>=0&&nr<8){ p=b[nr*8+nf]; if(p){ if(rq.indexOf(p)>-1) return true; break; } nf+=RD[d][0]; nr+=RD[d][1]; } }
    return false;
  };
  P.kingSq=function(c){ var k=c==="w"?"K":"k"; for(var i=0;i<64;i++) if(this.b[i]===k) return i; return -1; };
  P.in_check=function(){ var k=this.kingSq(this.turn_); return k>-1 && this.attacked(k,this.turn_==="w"?"b":"w"); };
  P.pseudo=function(){
    var out=[], b=this.b, t=this.turn_, o=t==="w"?"b":"w", me=this, i, p, f, r, d, nf, nr, q, tg;
    function add(from,to,piece,cap,flag,promo){ out.push({from:from,to:to,piece:piece,cap:cap,flag:flag||"",promo:promo||null}); }
    for(i=0;i<64;i++){ p=b[i]; if(!p||col(p)!==t) continue; f=i%8; r=Math.floor(i/8); var pt=p.toLowerCase();
      if(pt==="p"){ var dir=t==="w"?1:-1, start=t==="w"?1:6, last=t==="w"?7:0;
        nr=r+dir; if(nr>=0&&nr<8&&!b[nr*8+f]){ if(nr===last) "qrbn".split("").forEach(function(x){ add(i,nr*8+f,"p",null,"p",x); }); else { add(i,nr*8+f,"p",null,"n"); if(r===start&&!b[(r+2*dir)*8+f]) add(i,(r+2*dir)*8+f,"p",null,"b"); } }
        [-1,1].forEach(function(df){ var cf=f+df; if(cf<0||cf>7||nr<0||nr>7) return; var tq=nr*8+cf, tp=b[tq];
          if(tp&&col(tp)===o){ if(nr===last) "qrbn".split("").forEach(function(x){ add(i,tq,"p",tp.toLowerCase(),"cp",x); }); else add(i,tq,"p",tp.toLowerCase(),"c"); }
          else if(!tp&&tq===me.ep) add(i,tq,"p","p","e"); });
      } else if(pt==="n"||pt==="k"){ var dl=pt==="n"?KN:KG;
        for(d=0;d<8;d++){ nf=f+dl[d][0]; nr=r+dl[d][1]; if(nf<0||nf>7||nr<0||nr>7) continue; tg=b[nr*8+nf]; if(!tg) add(i,nr*8+nf,pt,null,"n"); else if(col(tg)===o) add(i,nr*8+nf,pt,tg.toLowerCase(),"c"); }
        if(pt==="k"){ var rk=t==="w"?0:7, ks=t==="w"?"K":"k", qs=t==="w"?"Q":"q", rook=t==="w"?"R":"r";
          if(i===rk*8+4 && !this.attacked(i,o)){
            if(this.cas[ks]&&b[rk*8+5]===null&&b[rk*8+6]===null&&b[rk*8+7]===rook&&!this.attacked(rk*8+5,o)&&!this.attacked(rk*8+6,o)) add(i,rk*8+6,"k",null,"k");
            if(this.cas[qs]&&b[rk*8+3]===null&&b[rk*8+2]===null&&b[rk*8+1]===null&&b[rk*8]===rook&&!this.attacked(rk*8+3,o)&&!this.attacked(rk*8+2,o)) add(i,rk*8+2,"k",null,"q"); } }
      } else { var dirs=pt==="b"?BD:pt==="r"?RD:BD.concat(RD);
        for(d=0;d<dirs.length;d++){ nf=f+dirs[d][0]; nr=r+dirs[d][1]; while(nf>=0&&nf<8&&nr>=0&&nr<8){ tg=b[nr*8+nf]; if(!tg) add(i,nr*8+nf,pt,null,"n"); else { if(col(tg)===o) add(i,nr*8+nf,pt,tg.toLowerCase(),"c"); break; } nf+=dirs[d][0]; nr+=dirs[d][1]; } } }
    }
    return out;
  };
  P.apply=function(m){
    var b=this.b, t=this.turn_, p=b[m.from], snap={b:b.slice(),turn:t,cas:{K:this.cas.K,Q:this.cas.Q,k:this.cas.k,q:this.cas.q},ep:this.ep,half:this.half,full:this.full};
    b[m.from]=null; b[m.to]=m.promo?(t==="w"?m.promo.toUpperCase():m.promo):p;
    if(m.flag==="e") b[m.to+(t==="w"?-8:8)]=null;
    if(m.flag==="k"){ b[m.to-1]=b[m.to+1]; b[m.to+1]=null; }
    if(m.flag==="q"){ b[m.to+1]=b[m.to-2]; b[m.to-2]=null; }
    var c=this.cas; if(p==="K"){c.K=0;c.Q=0;} if(p==="k"){c.k=0;c.q=0;}
    [[0,"Q"],[7,"K"],[56,"q"],[63,"k"]].forEach(function(x){ if(m.from===x[0]||m.to===x[0]) c[x[1]]=0; });
    this.ep=(m.flag==="b")?(m.from+m.to)/2:-1;
    this.half=(m.piece==="p"||m.cap)?0:this.half+1; if(t==="b") this.full++; this.turn_=t==="w"?"b":"w";
    return snap;
  };
  P.restore=function(s){ this.b=s.b; this.turn_=s.turn; this.cas=s.cas; this.ep=s.ep; this.half=s.half; this.full=s.full; };
  P.legalRaw=function(){
    var res=[], ps=this.pseudo(), t=this.turn_, o=t==="w"?"b":"w";
    for(var i=0;i<ps.length;i++){ var snap=this.apply(ps[i]); var k=this.kingSq(t); if(!this.attacked(k,o)) res.push(ps[i]); this.restore(snap); }
    return res;
  };
  P.san=function(m, legal){
    if(m.flag==="k") return "O-O"; if(m.flag==="q") return "O-O-O";
    var s="", pt=m.piece;
    if(pt!=="p"){ s+=pt.toUpperCase(); var amb=legal.filter(function(x){ return x!==m&&x.piece===pt&&x.to===m.to; });
      if(amb.length){ var sf=amb.some(function(x){return x.from%8===m.from%8;}), sr=amb.some(function(x){return Math.floor(x.from/8)===Math.floor(m.from/8);});
        if(!sf) s+=FILES[m.from%8]; else if(!sr) s+=(Math.floor(m.from/8)+1); else s+=i2sq(m.from); } }
    else if(m.cap) s+=FILES[m.from%8];
    if(m.cap) s+="x"; s+=i2sq(m.to); if(m.promo) s+="="+m.promo.toUpperCase();
    var snap=this.apply(m), chk=this.in_check(), any=chk?this.legalRaw().length>0:true; this.restore(snap);
    return s+(chk?(any?"+":"#"):"");
  };
  function verbose(self,m,legal){ return {from:i2sq(m.from),to:i2sq(m.to),piece:m.piece,color:self.turn_,captured:m.cap||undefined,promotion:m.promo||undefined,flags:m.flag,san:self.san(m,legal),_m:m}; }
  P.moves=function(opt){
    var legal=this.legalRaw(), self=this, want=opt&&opt.square?sq2i(opt.square):-1;
    var list=legal.filter(function(m){ return want<0||m.from===want; });
    var v=list.map(function(m){ return verbose(self,m,legal); });
    return opt&&opt.verbose ? v : v.map(function(x){ return x.san; });
  };
  P.move=function(mv){
    var legal=this.legalRaw(), self=this, pick=null, i;
    if(typeof mv==="string"){ var want=mv.replace(/[+#!?]/g,"").replace(/=/g,"").replace(/0/g,"O");
      for(i=0;i<legal.length;i++){ var sn=this.san(legal[i],legal).replace(/[+#]/g,"").replace(/=/g,""); if(sn===want){ pick=legal[i]; break; } } }
    else { var f=sq2i(mv.from), t=sq2i(mv.to), pr=mv.promotion||null;
      for(i=0;i<legal.length;i++){ var m=legal[i]; if(m.from===f&&m.to===t&&(!m.promo||m.promo===(pr||"q"))){ pick=m; break; } } }
    if(!pick) return null;
    var out=verbose(this,pick,legal); out.before=this.apply(pick); this.stack.push(out); delete out._m; return out;
  };
  P.undo=function(){ var o=this.stack.pop(); if(!o) return null; this.restore(o.before); return o; };
  P.history=function(opt){ return opt&&opt.verbose ? this.stack.map(function(x){ return {from:x.from,to:x.to,san:x.san,color:x.color,piece:x.piece}; }) : this.stack.map(function(x){return x.san;}); };
  return Chess;
})();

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

onmessage=function(e){var d=e.data;postMessage({id:d.id,res:d.op==="all"?rootSearch.all(d.fen,d.depth):rootSearch(d.fen,d.depth,d.rand)});};

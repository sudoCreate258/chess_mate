/* engine2: fast 0x88 alpha-beta engine. Same interface as the old rootSearch:
   rootSearch(fen, level, rand) -> {from,to,promotion,score,best,top[]}   rootSearch.all(fen, depth) -> [{from,to,promotion,score,cap,piece}] */
var rootSearch = (function(){
  var P=1,N=2,B=3,R=4,Q=5,K=6, MATE=30000, INF=32000;
  var KN=[31,33,14,18,-31,-33,-14,-18], KG=[1,-1,16,-16,15,17,-15,-17], BD=[15,17,-15,-17], RD=[1,-1,16,-16];
  var board=new Int8Array(128), side=0, castle=0, ep=-1, kingSq=[0,0], hash1=0, hash2=0, half=0;
  var ZP1=new Int32Array(16*128), ZP2=new Int32Array(16*128), ZC1=new Int32Array(16), ZC2=new Int32Array(16), ZE1=new Int32Array(128), ZE2=new Int32Array(128), ZS1, ZS2;
  (function(){ var s=88172645, x=function(){ s^=s<<13; s^=s>>>17; s^=s<<5; return s|0; }; for(var i=0;i<ZP1.length;i++){ZP1[i]=x();ZP2[i]=x();} for(i=0;i<16;i++){ZC1[i]=x();ZC2[i]=x();} for(i=0;i<128;i++){ZE1[i]=x();ZE2[i]=x();} ZS1=x(); ZS2=x(); })();
  // ---- tables
  var VALMG=[0,100,320,335,500,950,0], VALEG=[0,120,310,330,540,980,0];
  var PSTMG=[], PSTEG=[]; // [piece][sq64] from white's view, a1=0
  (function(){ for(var t=0;t<=6;t++){ PSTMG[t]=new Int16Array(64); PSTEG[t]=new Int16Array(64); }
    for(var i=0;i<64;i++){ var f=i&7, r=i>>3, cd=Math.max(Math.abs(f-3.5),Math.abs(r-3.5)), cf=Math.abs(f-3.5);
      PSTMG[1][i]=(r>0&&r<7)?Math.round(r*5+(f===3||f===4?(r<5?10:6):0)+(f===2||f===5?3:0)-(f===0||f===7?4:0)):0; PSTEG[1][i]=(r>0&&r<7)?Math.round(r*r*2.2):0;
      PSTMG[2][i]=Math.round((3.5-cd)*15-(r===0?10:0)); PSTEG[2][i]=Math.round((3.5-cd)*9);
      PSTMG[3][i]=Math.round((3.5-cd)*8+(r===0?-6:0)+((f===r||f+r===7)?4:0)); PSTEG[3][i]=Math.round((3.5-cd)*5);
      PSTMG[4][i]=Math.round((r===6?14:0)+(f===3||f===4?4:0)+(r===0&&f>=2&&f<=5?3:0)); PSTEG[4][i]=(r===6?8:0);
      PSTMG[5][i]=Math.round((3.5-cd)*3+(r===0?-4:0)); PSTEG[5][i]=Math.round((3.5-cd)*5);
      PSTMG[6][i]=(r===0?(f===6||f===1?32:(f===2||f===5?6:(f===3||f===4?-12:0))):(-30*r)-(cf<2.5?6:0)); PSTEG[6][i]=Math.round((3.5-cd)*20); } })();
  var PH=[0,0,1,1,2,4,0];
  var CASMASK=new Int8Array(128).fill(15); CASMASK[0]=13; CASMASK[7]=14; CASMASK[4]=12; CASMASK[112]=7; CASMASK[119]=11; CASMASK[116]=3;
  // ---- state
  var undoStack=[], ply0=0;
  function parse(fen){
    var f=fen.split(" "), rows=f[0].split("/"), i,j; board.fill(0); hash1=hash2=0;
    for(i=0;i<8;i++){ var r=7-i, file=0, row=rows[i]; for(j=0;j<row.length;j++){ var ch=row[j]; if(ch>="1"&&ch<="8"){ file+=+ch; } else { var lc=ch.toLowerCase(), t="pnbrqk".indexOf(lc)+1, p=t|(ch===lc?8:0); board[r*16+file]=p; if(t===6) kingSq[ch===lc?1:0]=r*16+file; file++; } } }
    side=f[1]==="b"?1:0; var c=f[2]||"-"; castle=(c.indexOf("K")>-1?1:0)|(c.indexOf("Q")>-1?2:0)|(c.indexOf("k")>-1?4:0)|(c.indexOf("q")>-1?8:0);
    ep=(f[3]&&f[3]!=="-")?((+f[3][1]-1)*16+f[3].charCodeAt(0)-97):-1; half=+f[4]||0;
    for(var s=0;s<128;s++){ if(s&0x88) continue; var p2=board[s]; if(p2){ hash1^=ZP1[p2*128+s]; hash2^=ZP2[p2*128+s]; } }
    hash1^=ZC1[castle]; hash2^=ZC2[castle]; if(ep>=0){ hash1^=ZE1[ep]; hash2^=ZE2[ep]; } if(side){ hash1^=ZS1; hash2^=ZS2; }
  }
  function attacked(sq,by){
    var i,t,s,d, pc=by?8:0;
    var pd=by?-16:16; // pawns of colour 'by' attack from sq-pd direction: white pawn on sq-15/-17 attacks sq
    s=sq-(by?-15:15); if(!(s&0x88)&&board[s]===(P|pc)) return true; s=sq-(by?-17:17); if(!(s&0x88)&&board[s]===(P|pc)) return true;
    for(i=0;i<8;i++){ s=sq+KN[i]; if(!(s&0x88)&&board[s]===(N|pc)) return true; }
    for(i=0;i<8;i++){ s=sq+KG[i]; if(!(s&0x88)&&board[s]===(K|pc)) return true; }
    for(i=0;i<4;i++){ d=BD[i]; s=sq+d; while(!(s&0x88)){ t=board[s]; if(t){ if(t===(B|pc)||t===(Q|pc)) return true; break; } s+=d; } }
    for(i=0;i<4;i++){ d=RD[i]; s=sq+d; while(!(s&0x88)){ t=board[s]; if(t){ if(t===(R|pc)||t===(Q|pc)) return true; break; } s+=d; } }
    return false;
  }
  // move encoding: from | to<<7 | cap<<14 (piece code 0..14, 4 bits) | promo<<18 (type 0..5) | flag<<21 (1 ep, 2 castle K, 3 castle Q, 4 double push)
  function gen(ms, capsOnly){
    var n=0, sq,p,t,i,d,s,c, me=side, enemy=me^1, myc=me?8:0;
    for(sq=0;sq<128;sq++){ if(sq&0x88){ sq+=7; continue; } p=board[sq]; if(!p||(p&8)!==myc) continue; t=p&7;
      if(t===P){ var dir=me?-16:16, start=me?6:1, last=me?0:7, r=sq>>4;
        s=sq+dir; if(!board[s]){ if((s>>4)===last){ for(c=5;c>=2;c--) ms[n++]=sq|(s<<7)|(c<<18); } else if(!capsOnly){ ms[n++]=sq|(s<<7); if(r===start&&!board[s+dir]) ms[n++]=sq|((s+dir)<<7)|(4<<21); } }
        for(i=-1;i<=1;i+=2){ s=sq+dir+i; if(s&0x88) continue; var tp=board[s];
          if(tp&&(tp&8)!==myc){ if((s>>4)===last){ for(c=5;c>=2;c--) ms[n++]=sq|(s<<7)|(tp<<14)|(c<<18); } else ms[n++]=sq|(s<<7)|(tp<<14); }
          else if(!tp&&s===ep) ms[n++]=sq|(s<<7)|((P|(enemy?8:0))<<14)|(1<<21); }
      } else if(t===N||t===K){ var dl=t===N?KN:KG;
        for(i=0;i<8;i++){ s=sq+dl[i]; if(s&0x88) continue; var tg=board[s]; if(!tg){ if(!capsOnly) ms[n++]=sq|(s<<7); } else if((tg&8)!==myc) ms[n++]=sq|(s<<7)|(tg<<14); }
        if(t===K&&!capsOnly){ var home=me?112:0, kb=me?4:1, qb=me?8:2;
          if(sq===home+4){
            if((castle&kb)&&!board[home+5]&&!board[home+6]&&board[home+7]===(R|myc)&&!attacked(home+4,enemy)&&!attacked(home+5,enemy)&&!attacked(home+6,enemy)) ms[n++]=sq|((home+6)<<7)|(2<<21);
            if((castle&qb)&&!board[home+3]&&!board[home+2]&&!board[home+1]&&board[home]===(R|myc)&&!attacked(home+4,enemy)&&!attacked(home+3,enemy)&&!attacked(home+2,enemy)) ms[n++]=sq|((home+2)<<7)|(3<<21); } }
      } else { var dirs=t===B?BD:t===R?RD:null, cnt=t===Q?8:4;
        for(i=0;i<cnt;i++){ d=t===Q?(i<4?BD[i]:RD[i-4]):dirs[i]; s=sq+d; while(!(s&0x88)){ var tg2=board[s]; if(!tg2){ if(!capsOnly) ms[n++]=sq|(s<<7); } else { if((tg2&8)!==myc) ms[n++]=sq|(s<<7)|(tg2<<14); break; } s+=d; } }
      }
    }
    return n;
  }
  var ustack=new Int32Array(1024*4), up=0;
  function make(m){
    var from=m&127, to=(m>>7)&127, cap=(m>>14)&15, promo=(m>>18)&7, flag=(m>>21)&7, p=board[from], t=p&7, myc=p&8;
    ustack[up++]=m; ustack[up++]=castle; ustack[up++]=ep; ustack[up++]=half; // hash restored from separate stacks
    hstack1[hp]=hash1; hstack2[hp]=hash2; hp++;
    hash1^=ZP1[p*128+from]; hash2^=ZP2[p*128+from]; board[from]=0;
    if(cap&&flag!==1){ hash1^=ZP1[cap*128+to]; hash2^=ZP2[cap*128+to]; }
    if(flag===1){ var cs=to+(myc?16:-16); var cp=board[cs]; hash1^=ZP1[cp*128+cs]; hash2^=ZP2[cp*128+cs]; board[cs]=0; }
    var np=promo?(promo|myc):p; board[to]=np; hash1^=ZP1[np*128+to]; hash2^=ZP2[np*128+to];
    if(flag===2){ var rk=board[to+1]; board[to+1]=0; board[to-1]=rk; hash1^=ZP1[rk*128+to+1]^ZP1[rk*128+to-1]; hash2^=ZP2[rk*128+to+1]^ZP2[rk*128+to-1]; }
    else if(flag===3){ var rq=board[to-2]; board[to-2]=0; board[to+1]=rq; hash1^=ZP1[rq*128+to-2]^ZP1[rq*128+to+1]; hash2^=ZP2[rq*128+to-2]^ZP2[rq*128+to+1]; }
    if(t===K) kingSq[myc?1:0]=to;
    hash1^=ZC1[castle]; hash2^=ZC2[castle]; castle&=CASMASK[from]&CASMASK[to]; hash1^=ZC1[castle]; hash2^=ZC2[castle];
    if(ep>=0){ hash1^=ZE1[ep]; hash2^=ZE2[ep]; } ep=-1; if(flag===4){ ep=(from+to)>>1; hash1^=ZE1[ep]; hash2^=ZE2[ep]; }
    half=(t===P||cap)?0:half+1; side^=1; hash1^=ZS1; hash2^=ZS2;
  }
  var hstack1=new Int32Array(1024), hstack2=new Int32Array(1024), hp=0;
  function unmake(){
    up-=4; var m=ustack[up], to=(m>>7)&127, from=m&127, cap=(m>>14)&15, promo=(m>>18)&7, flag=(m>>21)&7; castle=ustack[up+1]; ep=ustack[up+2]; half=ustack[up+3]; hp--; hash1=hstack1[hp]; hash2=hstack2[hp]; side^=1;
    var np=board[to], myc=np&8, p=promo?(P|myc):np; board[from]=p; board[to]=0;
    if(flag===1){ board[to+(myc?16:-16)]=cap; } else if(cap) board[to]=cap;
    if(flag===2){ board[to+1]=board[to-1]; board[to-1]=0; } else if(flag===3){ board[to-2]=board[to+1]; board[to+1]=0; }
    if((p&7)===K) kingSq[myc?1:0]=from;
  }
  // ---- evaluation (white perspective then flipped to side to move)
  function evaluate(){
    var mg=0, eg=0, ph=0, sq, p, t, c, i, wb=0, bb=0, wpf=[0,0,0,0,0,0,0,0,0,0], bpf=[0,0,0,0,0,0,0,0,0,0], wpMin=[7,7,7,7,7,7,7,7,7,7], bpMax=[0,0,0,0,0,0,0,0,0,0], wr=[], br=[];
    for(sq=0;sq<128;sq++){ if(sq&0x88){ sq+=7; continue; } p=board[sq]; if(!p) continue; t=p&7; c=p&8; var f=sq&7, r=sq>>4, idx=c?((7-r)*8+f):(r*8+f), sgn=c?-1:1;
      mg+=sgn*(VALMG[t]+PSTMG[t][idx]); eg+=sgn*(VALEG[t]+PSTEG[t][idx]); ph+=PH[t];
      if(t===P){ if(c){ bpf[f+1]++; if(r>bpMax[f+1]) bpMax[f+1]=r; } else { wpf[f+1]++; if(r<wpMin[f+1]) wpMin[f+1]=r; } }
      else if(t===B){ if(c) bb++; else wb++; } else if(t===R){ (c?br:wr).push(f); } }
    if(wb>1){ mg+=32; eg+=45; } if(bb>1){ mg-=32; eg-=45; }
    for(i=1;i<=8;i++){ // pawn structure
      if(wpf[i]>1){ mg-=12*(wpf[i]-1); eg-=18*(wpf[i]-1); } if(bpf[i]>1){ mg+=12*(bpf[i]-1); eg+=18*(bpf[i]-1); }
      if(wpf[i]&&!wpf[i-1]&&!wpf[i+1]){ mg-=10; eg-=14; } if(bpf[i]&&!bpf[i-1]&&!bpf[i+1]){ mg+=10; eg+=14; }
      if(wpf[i]&&!bpf[i-1]&&!bpf[i]&&!bpf[i+1]||(wpf[i]&&bpMax[i-1]<wpMin[i]&&bpMax[i]<wpMin[i]&&bpMax[i+1]<wpMin[i]&&!(bpf[i-1]||bpf[i]||bpf[i+1]))){ var rr=wpMin[i]; mg+=rr*rr*1.2; eg+=rr*rr*3.2; }
      if(bpf[i]&&!wpf[i-1]&&!wpf[i]&&!wpf[i+1]){ var rb=7-bpMax[i]; mg-=rb*rb*1.2; eg-=rb*rb*3.2; } }
    wr.forEach(function(f){ if(!wpf[f+1]){ mg+=bpf[f+1]?10:22; eg+=8; } }); br.forEach(function(f){ if(!bpf[f+1]){ mg-=wpf[f+1]?10:22; eg-=8; } });
    // king shelter (middlegame): friendly pawns in front of the king
    var wk=kingSq[0], bk=kingSq[1], wf=wk&7, bf=bk&7, ws=0, bs=0;
    for(i=-1;i<=1;i++){ var ff=wf+i; if(ff>=0&&ff<8){ if(board[(wk>>4)*16+16+ff]===P) ws+=10; else if(board[(wk>>4)*16+32+ff]===P) ws+=5; }
      var fb=bf+i; if(fb>=0&&fb<8){ if(board[(bk>>4)*16-16+fb]===(P|8)) bs+=10; else if(board[(bk>>4)*16-32+fb]===(P|8)) bs+=5; } }
    mg+=ws-bs;
    if(ph>24) ph=24; var sc=(mg*ph+eg*(24-ph))/24; sc+=side?-8:8; // tempo
    return Math.round(side?-sc:sc);
  }
  // ---- search
  var TS=1<<19, tk=new Int32Array(TS), tsc=new Int16Array(TS), td=new Int8Array(TS), tf=new Int8Array(TS), tm=new Int32Array(TS);
  var killers=new Int32Array(128*2), hist=new Int32Array(2*128*128), nodes=0, stopAt=0, stopped=false, repKeys=new Int32Array(1024), repN=0;
  var VALS=[0,100,320,335,500,950,20000];
  function score(ms,n,ttm,pl,sc){
    for(var i=0;i<n;i++){ var m=ms[i], s; if(m===ttm) s=2000000; else { var cap=(m>>14)&15, promo=(m>>18)&7;
      if(cap||promo){ s=1000000+(cap?VALS[cap&7]*10-VALS[board[m&127]&7]/10:0)+(promo?VALS[promo]:0); }
      else if(m===killers[pl*2]) s=900000; else if(m===killers[pl*2+1]) s=800000; else s=hist[(side*128+(m&127))*128+((m>>7)&127)]; } sc[i]=s; }
  }
  function pick(ms,sc,n,i){ var b=i; for(var j=i+1;j<n;j++) if(sc[j]>sc[b]) b=j; if(b!==i){ var tm_=ms[i]; ms[i]=ms[b]; ms[b]=tm_; var ts=sc[i]; sc[i]=sc[b]; sc[b]=ts; } }
  var MS=[], SC=[]; for(var _i=0;_i<128;_i++){ MS.push(new Int32Array(256)); SC.push(new Int32Array(256)); }
  function inCheck(){ return attacked(kingSq[side],side^1); }
  function isRep(){ var c=0; for(var i=hp-2;i>=0&&i>=hp-half-1;i-=2) if(hstack1[i]===hash1&&hstack2[i]===hash2) return true; return false; }
  function quiesce(alpha,beta,pl,qd){
    nodes++; if((nodes&2047)===0&&Date.now()>stopAt) stopped=true; if(stopped) return 0;
    var stand=evaluate(); if(pl>=120) return stand; if(stand>=beta) return stand; if(stand>alpha) alpha=stand;
    var ms=MS[pl], sc=SC[pl], n=gen(ms,true), me=side; score(ms,n,0,pl,sc);
    for(var i=0;i<n;i++){ pick(ms,sc,n,i); var m=ms[i], cap=(m>>14)&15;
      if(!((m>>18)&7) && stand+VALS[cap&7]+130<alpha) continue; // delta pruning
      make(m); if(attacked(kingSq[me],me^1)){ unmake(); continue; }
      var s=-quiesce(-beta,-alpha,pl+1,qd-1); unmake(); if(stopped) return 0; if(s>=beta) return s; if(s>alpha) alpha=s; }
    return alpha;
  }
  function search(depth,alpha,beta,pl,nullOk){
    if(stopped) return 0; nodes++; if((nodes&2047)===0&&Date.now()>stopAt){ stopped=true; return 0; }
    var chk=inCheck(); if(chk) depth++; if(pl>=120) return evaluate();
    if(pl>0&&(half>=100||isRep())) return 0;
    if(depth<=0) return quiesce(alpha,beta,pl,6);
    var a0=alpha, idx=hash1&(TS-1), ttm=0, pv=beta-alpha>1;
    if(tk[idx]===hash2&&td[idx]>-100){ ttm=tm[idx]; if(td[idx]>=depth&&!pv&&pl>0){ var ts=tsc[idx]; if(ts>MATE-200) ts-=pl; else if(ts<-MATE+200) ts+=pl; var fl=tf[idx]; if(fl===0) return ts; if(fl===1&&ts>=beta) return ts; if(fl===2&&ts<=alpha) return ts; } }
    var me=side;
    if(!chk&&!pv&&nullOk&&depth>=3&&pl>0){ var big=0; for(var q=0;q<128;q++){ if(q&0x88){ q+=7; continue; } var pp=board[q]; if(pp&&(pp&8)===(me?8:0)){ var tt=pp&7; if(tt>1&&tt<6) big++; } }
      if(big>0&&evaluate()>=beta){ ustack[up++]=0; ustack[up++]=castle; ustack[up++]=ep; ustack[up++]=half; hstack1[hp]=hash1; hstack2[hp]=hash2; hp++; var sv=ep; if(ep>=0){ hash1^=ZE1[ep]; hash2^=ZE2[ep]; } ep=-1; side^=1; hash1^=ZS1; hash2^=ZS2;
        var s0=-search(depth-3,-beta,-beta+1,pl+1,false);
        up-=4; castle=ustack[up+1]; ep=ustack[up+2]; half=ustack[up+3]; hp--; hash1=hstack1[hp]; hash2=hstack2[hp]; side^=1; if(stopped) return 0; if(s0>=beta) return s0; } }
    var ms=MS[pl], sc=SC[pl], n=gen(ms,false), legal=0, best=-INF, bestm=0; score(ms,n,ttm,pl,sc);
    for(var i=0;i<n;i++){ pick(ms,sc,n,i); var m=ms[i]; make(m); if(attacked(kingSq[me],me^1)){ unmake(); continue; } legal++;
      var quiet=!((m>>14)&15)&&!((m>>18)&7), s, gives=0;
      if(legal===1) s=-search(depth-1,-beta,-alpha,pl+1,true);
      else { var red=0; if(depth>=3&&quiet&&legal>4&&!chk) red=1+(legal>10?1:0); 
        s=-search(depth-1-red,-alpha-1,-alpha,pl+1,true); if(s>alpha&&red) s=-search(depth-1,-alpha-1,-alpha,pl+1,true); if(s>alpha&&s<beta) s=-search(depth-1,-beta,-alpha,pl+1,true); }
      unmake(); if(stopped) return 0;
      if(s>best){ best=s; bestm=m; if(s>alpha){ alpha=s; if(alpha>=beta){ if(quiet){ if(killers[pl*2]!==m){ killers[pl*2+1]=killers[pl*2]; killers[pl*2]=m; } hist[(me*128+(m&127))*128+((m>>7)&127)]+=depth*depth; } break; } } } }
    if(!legal) return chk?-(MATE-pl):0;
    var flag=best<=a0?2:best>=beta?1:0, st=best; if(st>MATE-200) st+=pl; else if(st<-MATE+200) st-=pl;
    if(td[idx]<=depth||tk[idx]!==hash2){ tk[idx]=hash2; tsc[idx]=st; td[idx]=depth; tf[idx]=flag; tm[idx]=bestm; }
    return best;
  }
  function name(s){ return "abcdefgh"[s&7]+((s>>4)+1); }
  function toObj(m,sc){ var pr=(m>>18)&7; return {from:name(m&127),to:name((m>>7)&127),promotion:pr?"?nbrq"[pr-1]:undefined,score:sc}; }
  // level -> [max depth, ms]
  function budget(level){ return level<=1?[1,60]:level===2?[2,120]:level===3?[5,300]:level===4?[9,1200]:level===5?[13,3000]:[16,6000]; }
  var f=function(fen,level,rand,hist2){
    parse(fen); up=0; hp=0; killers.fill(0); hist.fill(0); nodes=0; stopped=false;
    var b=budget(level), maxD=b[0]; stopAt=Date.now()+b[1];
    var ms=MS[0], n=gen(ms,false), roots=[]; for(var i=0;i<n;i++){ make(ms[i]); var ok=!attacked(kingSq[side^1],side); unmake(); if(ok) roots.push(ms[i]); }
    if(!roots.length) return null; if(roots.length===1) return Object.assign(toObj(roots[0],0),{best:toObj(roots[0],0),top:[toObj(roots[0],0)]});
    var me=side, bestm=roots[0], bests=0, done=0, scored=null;
    for(var d=1;d<=maxD;d++){
      var alpha=-INF, beta=INF, curBest=0, curS=-INF, res=[];
      // put previous best first
      var bi=roots.indexOf(bestm); if(bi>0){ roots.splice(bi,1); roots.unshift(bestm); }
      for(var r=0;r<roots.length;r++){ var m=roots[r]; make(m); var s;
        if(r===0) s=-search(d-1,-beta,-alpha,1,true); else { s=-search(d-1,-alpha-1,-alpha,1,true); if(s>alpha&&!stopped) s=-search(d-1,-beta,-alpha,1,true); }
        unmake(); if(stopped) break; res.push([m,s]); if(s>curS){ curS=s; curBest=m; if(s>alpha) alpha=s; } }
      if(stopped&&!res.length) break; if(!stopped||res.length){ if(curBest&&(!stopped||curS>=bests-50)){ bestm=curBest; bests=curS; } }
      if(stopped) break; done=d; if(Math.abs(bests)>MATE-100) break; if(Date.now()>stopAt-(b[1]*0.55)&&d>=4) break; }
    var out=toObj(bestm,bests), pool=[{m:bestm,s:bests}];
    if(rand>0){ // score the other root moves against a window around the best to allow weaker choices
      stopped=false; stopAt=Date.now()+Math.max(150,b[1]*0.5); var dd=Math.max(1,done-1);
      for(var j=0;j<roots.length;j++){ var mj=roots[j]; if(mj===bestm) continue; make(mj); var sj=-search(dd,-(bests+1),-(bests-rand-1),1,true); unmake(); if(stopped) break; if(sj>bests-rand) pool.push({m:mj,s:sj}); } }
    var pk=pool[Math.floor(Math.random()*pool.length)], o=toObj(pk.m,bests); o.best=toObj(bestm,bests); o.top=pool.slice(0,3).map(function(x){ return toObj(x.m,x.s); }); o.depth=done; o.nodes=nodes; return o;
  };
  f.all=function(fen,depth){
    parse(fen); up=0; hp=0; killers.fill(0); hist.fill(0); nodes=0; stopped=false; stopAt=Date.now()+6000; var ms=MS[0], n=gen(ms,false), res=[], me=side;
    for(var i=0;i<n;i++){ var m=ms[i]; make(m); if(attacked(kingSq[me],me^1)){ unmake(); continue; } var s=-search(Math.max(1,depth-1),-INF,INF,1,true); unmake();
      var o=toObj(m,s); o.cap=!!((m>>14)&15); o.piece="?pnbrqk"[board[m&127]&7]; res.push(o); }
    res.sort(function(a,b){ return b.score-a.score; }); return res;
  };
  f.perft=function(fen,d){ parse(fen); up=0; hp=0; function pf(d){ if(d===0) return 1; var ms=MS[d], n=gen(ms,false), c=0, me=side; var copy=Array.prototype.slice.call(ms,0,n); for(var i=0;i<n;i++){ make(copy[i]); if(!attacked(kingSq[me],me^1)) c+=pf(d-1); unmake(); } return c; } return pf(d); };
  return f;
})();

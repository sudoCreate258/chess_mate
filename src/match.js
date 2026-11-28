const fs=require('fs'),vm=require('vm');
const oc={};vm.createContext(oc);vm.runInContext(fs.readFileSync('engworker_old.js','utf8').replace(/onmessage=.*$/m,'')+';this.rs=rootSearch;this.Chess=Chess;',oc);
const nc={};vm.createContext(nc);vm.runInContext(fs.readFileSync('engine2.js','utf8')+';this.rs=rootSearch;',nc);
const newLvl=+process.argv[2]||3, oldD=+process.argv[3]||3, G=+process.argv[4]||6;
let W=0,L=0,D=0;
for(let g=0;g<G;g++){const c=new oc.Chess();const newWhite=g%2===0;let ply=0,res=null;
 // random opening
 for(let i=0;i<4;i++){const ms=c.moves();c.move(ms[Math.floor(Math.random()*ms.length)]);ply++}
 const seen={};
 while(ply<300){const ms=c.moves();if(!ms.length){res=c.in_check()?(c.turn()==='w'?'b':'w'):'d';break}
  const fen=c.fen();const k=fen.split(' ').slice(0,4).join(' ');seen[k]=(seen[k]||0)+1;if(seen[k]>=3){res='d';break}
  const w=c.turn()==='w';const useNew=(w===newWhite);
  const r=useNew?nc.rs(fen,newLvl,0):oc.rs(fen,oldD,0);
  if(!r){res='d';break}c.move({from:r.from,to:r.to,promotion:r.promotion});ply++;
  // material adjudication
  if(ply>160){let m=0;const V={p:1,n:3,b:3,r:5,q:9};for(const p of c.b)if(p&&p.toLowerCase()!=='k')m+=(p===p.toUpperCase()?1:-1)*V[p.toLowerCase()];if(Math.abs(m)>=6){res=m>0?'w':'b';break}}}
 res=res||'d';const nw=res==='d'?0:((res==='w')===newWhite?1:-1);if(nw>0)W++;else if(nw<0)L++;else D++;console.log('game',g,res,'newWhite',newWhite,'ply',ply);}
console.log(`new L${newLvl} vs old d${oldD}: +${W} =${D} -${L}`);

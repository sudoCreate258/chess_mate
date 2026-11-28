const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();p.setDefaultTimeout(900000);
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3500);
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean);const games=(await p.evaluate(()=>window.__masters.map(g=>({id:g.id,name:g.name,side:g.side,era:g.era||'',who:g.who,n:g.n,m:g.m})))).filter(g=>!ONLY.length||ONLY.includes(g.id));
console.log(games.map(g=>g.id+':'+g.n).join(' '));
const out=[];
for(const g of games){
 g.relax=process.env.RELAX==='1';const res=await p.evaluate(async(g)=>{
  const ERA={opera:'Classic',immortal:'Classic',evergreen:'Classic',byrne:'Modern',kaspatopalov:'Modern',karpov:'Soviet'};
  const era=g.era||ERA[g.id]||'Classic';
  const sans=g.m.split(/\s+/);const c=new Chess();const rows=[];
  const vm=[],fens=[c.fen()];for(const s of sans){const m=c.move(s,{sloppy:true});vm.push(m);fens.push(c.fen());}
  const n=vm.length,last=vm[n-1],mated=/#/.test(last.san);
  for(let k=1;k<=n;k++){
    const m=vm[k-1];if(m.color!==g.side)continue;if(k<7&&n>14)continue; if(k===n)continue;
    const fen=fens[k-1];const played=m.from+m.to+(m.promotion||'');
    let found=0,gap=0,second=0,best4=null;
    for(const d of [2,3,4]){const all=await window.__eng.all(fen,d);if(!all||all.length<2)break;const b0=all[0],u=b0.from+b0.to+(b0.promotion||'');
      if(u!==played)continue;const g2=Math.min(b0.score,3000)-Math.min(all[1].score,3000);if(g2>=(g.relax?70:150)){found=d;gap=g2;best4=all;break;}}
    if(!found)continue;
    // confirm at depth 4 unless already
    if(found<4){const all=await window.__eng.all(fen,4);const b0=all&&all[0];if(!b0||b0.from+b0.to+(b0.promotion||'')!==played)continue;gap=Math.min(b0.score,3000)-Math.min(all[1].score,3000);if(gap<(g.relax?60:120))continue;}
    const toMate=mated&&(n-k)<=5?Math.ceil((n-k+1)/2):0;
    rows.push({k,fen,played,san:m.san,found,gap,toMate,color:m.color});
  }
  return {era,rows,n};
 },g);
 console.log(g.id,res.rows.length,res.rows.map(r=>r.k+':'+r.found+':'+r.gap).join(' '));
 res.rows.sort((a,b)=>b.gap-a.gap);
 res.rows.slice(0,7).forEach(r=>{
  const mate=r.toMate>0;
  const rating=Math.round((r.found<=2?950:r.found===3?1250:1550)+Math.min(150,r.gap/10)+(mate?60:0)+(r.k%7)*5);
  const tags=['Master game',res.era==='Soviet'?'Soviet school':res.era==='Modern'?'Modern games':'Classic games'].concat(mate&&r.toMate>=1?['Mate in '+Math.min(3,r.toMate)]:[]);
  out.push({id:'mg-'+g.id+'-'+r.k,fen:r.fen,best:r.played,ok:[r.played],rating,theme:mate?'mate':'win-material',g:'master:'+g.id,move:Math.ceil(r.k/2),played:'',pls:0,bs:Math.round(Math.min(r.gap,3000)),san:r.san,side:r.color,tags,src:{n:g.name,e:res.era,w:g.who}});
 });
}
fs.writeFileSync(process.env.OUT||'mpz.json',JSON.stringify(out));console.log('total',out.length);
const rs=out.map(o=>o.rating).sort((a,b)=>a-b);console.log('ratings',rs[0],rs[rs.length>>1],rs[rs.length-1]);
await b.close()})();

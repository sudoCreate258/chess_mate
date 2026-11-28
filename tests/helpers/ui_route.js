const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:420,height:1700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.claude={use:async()=>{const s=async()=>({text:'x'});s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(500);
 await p.click('#bSight');await p.selectOption('#sgMode','route');
 const q=await p.textContent('#sgQ');console.log(q);const [a,bb]=q.match(/[a-h][1-8]/g);
 // BFS path in page
 const path=await p.evaluate(([a,b])=>{const F='abcdefgh',K=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];const A=[F.indexOf(a[0]),+a[1]-1],B=[F.indexOf(b[0]),+b[1]-1];const prev={},q=[A];prev[A]=null;while(q.length){const c=q.shift();if(c+''==B+'')break;for(const k of K){const n=[c[0]+k[0],c[1]+k[1]];if(n[0]<0||n[0]>7||n[1]<0||n[1]>7||(n in prev))continue;prev[n]=c;q.push(n)}}const out=[];let c=B;while(c){out.unshift(F[c[0]]+(c[1]+1));c=prev[c]}return out},[a,bb]);
 for(const s of path.slice(1)) await p.click('#sgBoard rect[data-sq="'+s+'"]');
 console.log(await p.textContent('#sgMsg'));
 await p.screenshot({path:'sight.png'});
 await p.selectOption('#sgMode','prophy');await p.waitForTimeout(5000);await p.screenshot({path:'sight2.png'});console.log(errs);await b.close()})();

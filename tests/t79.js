const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();
await p.addInitScript(()=>{window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push([Math.round(performance.now()),Math.round(e.duration)]))).observe({entryTypes:['longtask']})}catch(e){}window.claude={use:async()=>{const s=async(x,o)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}}});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(6000);
console.log('load',await p.evaluate(()=>JSON.stringify(window.__lt)));await p.evaluate(()=>window.__lt.length=0);
const res=process.argv[2]==='W'?'1-0':'0-1';
const pgn=`[Event "x"]\n[White "amirdalv13"]\n[Black "Zed"]\n[Result "${res}"]\n[Date "2026.10.27"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. d5 Bf6 10. Re1 Ne7 11. Rxe4 d6 12. Bg5 Bxg5 13. Nxg5 h6 ${res}`;
await p.evaluate(()=>window.__goPage(1));await p.fill('#q',pgn);const t0=Date.now();await p.click('#send');
for(let i=0;i<10;i++){await p.waitForTimeout(1000);}
console.log(process.argv[2]||'L','after',await p.evaluate(()=>JSON.stringify(window.__lt)));await b.close()})();

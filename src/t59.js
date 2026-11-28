const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>{const s=async(x)=>({text:'ok'});s.limits=async()=>({});s.json=s;return s}};localStorage.setItem('twincoach-ingames',JSON.stringify([{t:'2026-10-24T12:00:00.000Z',opp:'Zed99',col:'w',res:'L',why:'Checkmate',plies:41,m:'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5 Bf6 Re1 Ne7 Rxe4 d6',src:'upload',oe:1250,me:1200}]))});
await p.goto('file://'+process.cwd()+'/coach_t.html');await p.waitForTimeout(3000);
const br=await p.evaluate(()=>window.__newgames.brief('How do I play against their style?'));
console.log(br.match(/OPPONENT STYLES.{0,400}/)[0],'\n---\nONE VOICE?',br.includes('ONE VOICE'),'| FOCUS?',br.includes('FOCUS GAMES'));
console.log(errs);await b.close()})();

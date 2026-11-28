const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:420,height:1900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__s=[];window.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};const mk=()=>({connect(){return this},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},start(){window.__s.push(1)},stop(){}});this.createOscillator=mk;this.createGain=mk;this.createBiquadFilter=mk;this.createBufferSource=mk;this.createBuffer=(c,l)=>({getChannelData:()=>new Float32Array(l)});this.resume=()=>{}};
  navigator.vibrate=()=>{window.__vib=1;return true};
  window.claude={use:async()=>{const s=async(i,o)=>{o&&o.onText&&o.onText({text:'Stay patient: improve the worst piece first.'});return {text:'Stay patient: improve the worst piece first.'}};s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(600);
 await p.click('#scSpar');
 const box=await p.locator('#board').boundingBox();const pos=(sq)=>({x:box.x+box.width*("abcdefgh".indexOf(sq[0])+.5)/8,y:box.y+box.height*(8-parseInt(sq[1])+.5)/8});
 const mv=async(a,c)=>{await p.mouse.click(pos(a).x,pos(a).y);await p.mouse.click(pos(c).x,pos(c).y);await p.waitForTimeout(150)};
 for(const [a,c] of [['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6'],['f1','c4']]) await mv(a,c);
 console.log('opn',await p.evaluate(()=>document.getElementById('opn').hidden+'|'+document.getElementById('opn').textContent));
 await mv('f8','c5'); console.log('opn2',await p.evaluate(()=>document.getElementById('opn').textContent.slice(0,40)));
 // fool's mate for shake: new reset then f3 e5 g4 Qh4#
 await p.click('#bReset');await p.waitForTimeout(200);
 for(const [a,c] of [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']]) await mv(a,c);
 console.log('shake class',await p.evaluate(()=>document.querySelector('.bwrap').className),'vib',await p.evaluate(()=>window.__vib),'sound nodes',await p.evaluate(()=>window.__s.length));
 await p.fill('#q','hello');await p.click('#send');await p.waitForTimeout(800);console.log('sub',await p.evaluate(()=>document.querySelector('.bsub').className+'|'+document.querySelector('.bsub').textContent));
 await p.screenshot({path:'v15.png'});console.log(errs);await b.close()})();

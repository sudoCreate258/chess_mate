const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:420,height:1900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__osc=0;window.__noise=0;
  const mk=()=>({connect(){return this},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},frequency:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},type:'',start(){},stop(){},buffer:null});
  window.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createOscillator=()=>{window.__osc++;return mk()};this.createGain=()=>mk();this.createBiquadFilter=()=>mk();this.createBufferSource=()=>{window.__noise++;return mk()};this.createBuffer=(c,l)=>({getChannelData:()=>new Float32Array(l)});this.resume=()=>{}};
  window.claude={use:async()=>{const s=async(i,o)=>{o&&o.onText&&o.onText({text:'Stay patient: improve the worst piece first.'});return {text:'Stay patient: improve the worst piece first.'}};s.limits=async()=>({});return s}}});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');await p.waitForTimeout(600);
 console.log('puzzle filter options',(await p.locator('#pzFilter option').allTextContents()).join(' | '));
 console.log('tags sample',await p.evaluate(()=>[...document.querySelectorAll('#pzFilter option')].length));
 // stats strip
 console.log('strip pages',await p.locator('#strip section').count(),(await p.textContent('#spGames')).slice(0,160));
 console.log((await p.textContent('#spStyle')).slice(0,330));
 await p.evaluate(()=>document.getElementById('strip').scrollTo({left:9999}));await p.waitForTimeout(300);console.log('dots',await p.evaluate(()=>[...document.querySelectorAll('#dots i')].map(i=>i.className)));
 // spar clocks + opening commentary
 await p.click('#scSpar');await p.selectOption('#vsTc','10+5');await p.selectOption('#vsLevel','5');await p.click('#vsNew');await p.waitForTimeout(1200);
 console.log('clocks',await p.textContent('#clocks'));
 // play e4 then check commentary
 await p.click('#board',{position:{x:210,y:310}});
 const box=await p.locator('#board').boundingBox();const sq=(f,r)=>({x:box.width*(f+.5)/8,y:box.height*(7-r+.5)/8});
 await p.mouse.click(box.x+sq(4,1).x,box.y+sq(4,1).y);await p.mouse.click(box.x+sq(4,3).x,box.y+sq(4,3).y);await p.waitForTimeout(1500);
 console.log('opn',await p.evaluate(()=>document.getElementById('opn').hidden+'|'+document.getElementById('opn').textContent.slice(0,140)));
 console.log('sounds osc/noise',await p.evaluate(()=>[window.__osc,window.__noise]));
 // coach message -> subtitle
 await p.fill('#q','hello');await p.click('#send');await p.waitForTimeout(800);console.log('sub',await p.evaluate(()=>document.querySelector('.sub').className+'|'+document.querySelector('.sub').textContent));
 // colour + focus
 await p.selectOption('#tColour','green');console.log('sqL',await p.evaluate(()=>document.documentElement.style.getPropertyValue('--sqL')));
 await p.click('#tFocus');console.log('focus rail visible',await p.evaluate(()=>document.querySelector('.rail').offsetParent!==null));
 await p.screenshot({path:'v15.png',fullPage:false});
 // mate shake via sight opening? fool's mate in blindplay
 await p.click('#tFocus');
 console.log(errs);await b.close()})();

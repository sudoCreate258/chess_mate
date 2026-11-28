const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:1000,height:1700}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await p.addInitScript(()=>{
   window.__calls=[];
   const sample=async(input,opts)=>{ opts=opts||{};
     window.__calls.push({turns:typeof input==='string'?1:input.length,hasTools:!!opts.tools,hasImages:!!opts.images,cache:opts.cache});
     if(opts.cache!==undefined&&opts.tools) throw {code:'invalid_request',message:'cache with tools'};
     const t=opts.tools.find(x=>x.name==='set_board');
     const r=t.execute({fen:'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',highlights:['e4'],arrows:[['e2','e4']],caption:'Test'});
     const a=opts.tools.find(x=>x.name==='analyze_position'); const an=await a.execute({depth:2});
     window.__tool={r,an};
     opts.onText&&opts.onText({text:'Mocked reply'}); return {text:'Mocked reply: '+JSON.stringify(an).slice(0,80)}; };
   sample.limits=async()=>({maxPromptBytes:262144,images:{maxCount:1,maxInputBytes:2e7,mediaTypes:['image/jpeg','image/png']}});
   window.claude={use:async(n)=>n==='sample'?sample:null};
 });
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');
 await p.waitForTimeout(400);
 console.log('See my board visible:',await p.locator('#bSee').isVisible(),'accept:',await p.locator('#seeFile').getAttribute('accept'));
 await p.fill('#q','What should I work on?'); await p.click('#send'); await p.waitForTimeout(2500);
 console.log('reply:',(await p.locator('.msg.coach').last().innerText()).slice(0,140).replace(/\n/g,' '));
 console.log('tool results:',JSON.stringify(await p.evaluate(()=>window.__tool)).slice(0,200));
 console.log('calls:',JSON.stringify(await p.evaluate(()=>window.__calls)));
 // photo
 fs.writeFileSync('/tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/fake.jpg',Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=','base64'));
 await p.setInputFiles('#seeFile','/tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/fake.jpg');
 await p.waitForTimeout(2500);
 console.log('calls after photo:',JSON.stringify(await p.evaluate(()=>window.__calls.slice(-1))));
 console.log('user msg:',(await p.locator('.msg.me').last().innerText()));
 console.log('caption:',(await p.locator('#bcap').innerText()).replace(/\n/g,' | '));
 console.log('file input value cleared:',JSON.stringify(await p.evaluate(()=>document.getElementById('seeFile').value)));
 console.log('errs',errs);await b.close();
})();

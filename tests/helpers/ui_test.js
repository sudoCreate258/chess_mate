const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome'});
 const p=await b.newPage({viewport:{width:1000,height:1400}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
 await p.goto('file:///tmp/claude-0/-home-claude/6afe1bd0-763d-53f1-b60f-ada629baa973/scratchpad/twin/test_page.html');
 const box=await p.locator('#board').boundingBox();
 const sq=(f,r)=>({x:box.x+(f+0.5)*box.width/8,y:box.y+(7-r+0.5)*box.height/8});
 const pcs=async()=>p.evaluate(()=>[...document.querySelectorAll('#board text')].filter(t=>t.textContent.length>0&&/[♔-♟]/.test(t.textContent)).length);
 console.log('pieces drawn',await pcs());
 // click e2 then e4
 let a=sq(4,1),c=sq(4,3);
 await p.mouse.click(a.x,a.y); const dots=await p.evaluate(()=>document.querySelectorAll('#board circle').length); console.log('legal dots after selecting e2:',dots);
 await p.mouse.click(c.x,c.y); console.log('caption after e2-e4:',await p.locator('#bcap').innerText());
 // drag d7-d5 (black)
 a=sq(3,6);c=sq(3,4);
 await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(a.x,a.y+20,{steps:4});await p.mouse.move(c.x,c.y,{steps:6});await p.mouse.up();
 const fen=await p.evaluate(()=>{const t=[...document.querySelectorAll('#board text')];return t.length});
 await p.locator('#bAsk').scrollIntoViewIfNeeded();
 // illegal: try e4-e6
 a=sq(4,3);c=sq(4,5);await p.mouse.click(a.x,a.y);await p.mouse.click(c.x,c.y);
 // read fen through get_board tool? not exposed; screenshot instead
 await p.screenshot({path:'ui1.png',fullPage:true});
 // pick game and step
 const opts=await p.locator('#gamePick option').count();console.log('games in picker',opts);
 await p.selectOption('#gamePick',{index:5});
 await p.click('#bNext');await p.click('#bNext');await p.click('#bNext');
 console.log('game caption:',await p.locator('#bcap').innerText());
 await p.click('#bEnd');console.log('end caption:',await p.locator('#bcap').innerText());
 // mark mode
 await p.click('#bMark');a=sq(4,3);c=sq(4,5);
 await p.mouse.click(a.x,a.y);await p.mouse.move(sq(0,0).x,sq(0,0).y);await p.mouse.down();await p.mouse.move(sq(3,3).x,sq(3,3).y,{steps:5});await p.mouse.up();
 const marks=await p.evaluate(()=>({rects:document.querySelectorAll('#board rect[stroke]').length,lines:document.querySelectorAll('#board line').length}));console.log('marks',marks);
 await p.click('#bFlip');
 await p.screenshot({path:'ui2.png',fullPage:true});
 console.log('errors:',errs);
 await b.close();
})();

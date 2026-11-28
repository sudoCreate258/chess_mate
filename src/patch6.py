s=open('coach.html').read()
old='var res = await sample(turns, {cache:false, tools:TOOLS, onText:function(t){ state("speaking"); body.textContent = t.text; thread.scrollTop = thread.scrollHeight; }});'
assert old in s
s=s.replace(old,'''var opts = {tools:TOOLS, onText:function(t){ state("speaking"); body.textContent = t.text; thread.scrollTop = thread.scrollHeight; }};
      if (images) opts.images = images;
      var res = await sample(turns, opts);''',1)
s=s.replace('async function ask(text, shown){','async function ask(text, shown, images){',1)
# 'busy' error handling for image codes
oldE='      else if (e && e.code === "rate_limited")'
assert oldE in s
s=s.replace(oldE,'      else if (e && (e.code === "image_rejected" || e.code === "images_unavailable")) err.textContent = "This view can\'t read that photo. Try a clearer, closer shot in JPEG or PNG.";\n      else if (e && e.code === "rate_limited")',1)
# UI
s=s.replace('<button type="button" id="bPuz">Puzzles</button>','<button type="button" id="bPuz">Puzzles</button>\n        <button type="button" id="bSee" hidden>See my board</button><input type="file" id="seeFile" accept="image/*" capture="environment" hidden>',1)
js=r'''
  /* ---------- see my board: one photo, read once, never stored ---------- */
  var bSee = document.getElementById("bSee"), seeFile = document.getElementById("seeFile");
  try {
    if (typeof claude !== "undefined" && claude.use) claude.use("sample").then(function(sm){
      if (!sm || !sm.limits) return;
      sm.limits().then(function(l){ if (l && l.images) { bSee.hidden = false; if (l.images.mediaTypes && l.images.mediaTypes.length) seeFile.accept = l.images.mediaTypes.join(","); } }).catch(function(){});
    }).catch(function(){});
  } catch (e) {}
  bSee.addEventListener("click", function(){ seeFile.value = ""; seeFile.click(); });
  seeFile.addEventListener("change", function(){
    var f = seeFile.files && seeFile.files[0]; if (!f) return;
    var files = [f];
    seeFile.value = "";                 // drop the picker's reference right away
    f = null;
    var prompt = "PHOTO OF A CHESS BOARD. The attached image shows a chess position: a physical board or a screen. Read it carefully. If you can read the position, call set_board with a full FEN (use w for side to move if I haven't said, and - for castling and en passant when unclear) and put a caption of at most 20 words. Then say how confident you are and name any squares you are unsure of, so I can correct them. If the image is not a chess board, say so. After that, give one observation through my framework (worst piece, what can be taken, what the opponent threatens), checking it with analyze_position and calling that a shallow engine. Under 140 words, plain text.";
    ask(prompt, "Photo of my board (read once, then discarded).", files).then(function(){ files.length = 0; files = null; });
  });
'''
marker='\n  add("coach", "I\'m your twin'
s=s.replace(marker,js+marker,1)
assert 'id="seeFile"' in s and 'opts.images' in s
open('coach.html','w').write(s)
t=s.replace('  var P = {cur:null,','  window.__B = B; var P = {cur:null,',1)
open('test_page.html','w').write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>'+t+'</body></html>')

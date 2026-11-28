h=open('coach.html').read()
a='    function place(c, x){ var W = window.innerWidth; c.x = x;'
assert h.count(a)==1
h=h.replace(a,'    function place(c, x){ var W = window.innerWidth; if (window.__edgeX) x = window.__edgeX(c, x, W); c.x = x;')
b='K.place(K.loyal, x); K.place(K.face, x + 34);'
assert h.count(b)==1,h.count(b)
h=h.replace(b,'K.loyal.cross = K.face.cross = 1; setTimeout(function(){ K.loyal.cross = K.face.cross = 0; }, 4700); '+b)
c='setTimeout(function(){ auto = true; renderTrain(); autoOpen(); }, 900);'
assert h.count(c)==1,h.count(c)
h=h.replace(c,'setTimeout(function(){ auto = true; renderTrain(); }, 900);')
open('coach.html','w').write(h)
print('v56 patch ok')

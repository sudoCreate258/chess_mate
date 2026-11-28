import csv, sys, os, json, collections, statistics as st, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chesslite import replay
A='/mnt/user-data/attachments/6afe1bd0-763d-53f1-b60f-ada629baa973/'
G=list(csv.DictReader(open(A+'48b86ed0-games.csv')))
M=collections.defaultdict(dict)
for r in csv.DictReader(open(A+'4a306bf8-moves.csv')):
    M[r['game_id']][int(r['ply'])]=r['clock']
def secs(c):
    if not c: return None
    p=c.split(':');return int(p[0])*3600+int(p[1])*60+float(p[2])
G.sort(key=lambda r:int(r['end_time']))
rows=[]
for r in G:
    sans=r['moves'].split();rp=replay(sans)
    me='w' if r['my_color']=='white' else 'b'
    pl=rp['plies'];mine=[p for p in pl if p['side']==me]
    clk=[secs(M[r['game_id']].get(p['n'])) for p in pl]
    # my time spent per move
    spent=[]
    prev=None
    for p,c in zip(pl,clk):
        if p['side']==me and c is not None:
            if prev is None: prev=600
            spent.append(prev-c);prev=c
    n=len(mine)
    caps=sum(1 for p in mine if p['captured']);chk=sum(1 for p in mine if p['check'])
    opp=[p for p in pl if p['side']!=me]
    ocaps=sum(1 for p in opp if p['captured'])
    qmoves6=sum(1 for p in mine[:6] if p['piece'] in 'Qq')
    first_cap=next((p['move_no'] for p in pl if p['captured']),None)
    qtrade=any(p['captured'] in('Q','q') for p in pl) 
    rows.append(dict(id=r['game_id'],t=int(r['end_time']),res=r['outcome'],how=r['termination'],n=n,caps=caps,chk=chk,ocaps=ocaps,q6=qmoves6,first_cap=first_cap,
      spent=spent,color=me,mat=[p['material'] for p in pl]))
json.dump(rows,open('style_rows.json','w'))
W=[x for x in rows if x['res']=='win'];L=[x for x in rows if x['res']=='loss']
dec=[x for x in rows if x['n']>=15]
def a(xs):return round(st.mean(xs),2) if xs else None
print('capture share of my moves W/L',a([x['caps']/x['n'] for x in dec if x['res']=='win']),a([x['caps']/x['n'] for x in dec if x['res']=='loss']))
print('check share',a([x['chk']/x['n'] for x in dec if x['res']=='win']),a([x['chk']/x['n'] for x in dec if x['res']=='loss']))
print('first capture move W/L',a([x['first_cap'] for x in W if x['first_cap']]),a([x['first_cap'] for x in L if x['first_cap']]))
print('queen moved in first 6 (share of games)',a([x['q6']>0 for x in rows]))
# time
def tsplit(x,k):
    s=x['spent'];return s[:10] if k=='open' else s[10:25] if k=='mid' else s[25:]
for k in ('open','mid','end'):
    print('avg sec/move',k,a([a(tsplit(x,k)) for x in dec if x['res']=='win' and tsplit(x,k)]),a([a(tsplit(x,k)) for x in dec if x['res']=='loss' and tsplit(x,k)]))
print('time per move first10 vs later overall',a([a(x['spent'][:10]) for x in dec]),a([a(x['spent'][10:]) for x in dec if len(x['spent'])>10]))
fast=[s for x in dec for s in x['spent'] if s<=1.5]; print('share of moves <=1.5s',round(len(fast)/sum(len(x['spent']) for x in dec),2))
# tilt: result after loss streaks
seq=[x['res'] for x in rows]
after_loss=[seq[i] for i in range(1,len(seq)) if seq[i-1]=='loss']; after_win=[seq[i] for i in range(1,len(seq)) if seq[i-1]=='win']
print('P(win|prev loss)',round(after_loss.count('win')/len(after_loss),2),len(after_loss),'P(win|prev win)',round(after_win.count('win')/len(after_win),2),len(after_win))
l2=[seq[i] for i in range(2,len(seq)) if seq[i-1]=='loss' and seq[i-2]=='loss'];print('P(win|2 losses)',round(l2.count('win')/len(l2),2),len(l2))
# sessions: gap>1h new session; position in session
sess=[];cur=[rows[0]]
for x in rows[1:]:
    if x['t']-cur[-1]['t']>3600: sess.append(cur);cur=[x]
    else: cur.append(x)
sess.append(cur)
pos=collections.defaultdict(list)
for s in sess:
    for i,x in enumerate(s): pos[min(i,5)].append(x['res']=='win')
print('sessions',len(sess),'win rate by game# in session',{k:(round(sum(v)/len(v),2),len(v)) for k,v in sorted(pos.items())})
# time of day (NY = UTC-4)
hr=collections.defaultdict(list)
for x in rows:
    h=(dt.datetime.utcfromtimestamp(x['t'])-dt.timedelta(hours=4)).hour
    hr['00-05' if h<6 else '06-11' if h<12 else '12-17' if h<18 else '18-23'].append(x['res']=='win')
print('win rate by NY hour',{k:(round(sum(v)/len(v),2),len(v)) for k,v in sorted(hr.items())})
# material pattern: how often lead>=3 at quiet ply by move 15 -> converted

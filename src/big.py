import csv, json, sys, os, collections, statistics as st, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import twin
A='/mnt/user-data/attachments/6afe1bd0-763d-53f1-b60f-ada629baa973/'
rows=list(csv.DictReader(open(A+'48b86ed0-games.csv')))
out=[];bad=[]
for r in rows:
    sans=r['moves'].split()
    g={'id':r['game_id'][:8],'san':sans,'user_color':'w' if r['my_color']=='white' else 'b','user_result':{'win':'win','loss':'loss','draw':'draw'}[r['outcome']],'complete':True}
    f,ev=twin.features(g)
    if not f['legal']:
        bad.append((r['game_id'],f.get('error_ply'))); continue
    t=r['termination'].lower()
    how='checkmate' if 'checkmate' in t else 'resignation' if 'resign' in t else 'time' if 'time' in t else 'abandoned' if 'abandon' in t else 'draw' if r['outcome']=='draw' else 'other'
    f.update({'game_id':r['game_id'],'date':r['date'],'opening':r['opening'],'eco':r['eco'],'opp_rating':int(r['black_rating'] if r['my_color']=='white' else r['white_rating'] or 0),'my_rating':int(r['white_rating'] if r['my_color']=='white' else r['black_rating'] or 0),'how':how,'time_class':r['time_class']})
    f.pop('san',None);out.append(f)
print('games',len(rows),'legal',len(out),'illegal',bad[:10],len(bad))
json.dump(out,open('amirdalv13_twin.json','w'))
W=[o for o in out if o['user_result']=='win'];L=[o for o in out if o['user_result']=='loss']
a=lambda xs:round(st.mean(xs),2) if xs else None
print('W',len(W),'L',len(L))
for k in ['plies','user_costly_blunders','opp_costly_blunders','max_lead','pawn_moves_first10','flank_pawn_pushes_before_castle','minors_developed_by_10']:
    print(k,a([o[k] for o in W]),a([o[k] for o in L]))
print('how',collections.Counter((o['user_result'],o['how']) for o in out))
for c in 'wb': 
    x=[o for o in out if o['user_color']==c];print(c,sum(o['user_result']=='win' for o in x),len(x))
print('castled',sum(o['castle_move'] is not None for o in W)/len(W),sum(o['castle_move'] is not None for o in L)/len(L))
print('kingwalk',sum(o['king_moved_uncastled_by_move15'] for o in W),sum(o['king_moved_uncastled_by_move15'] for o in L))
print('first costly <=10',sum(1 for o in W if (o['first_user_costly_blunder_move'] or 99)<=10)/len(W),sum(1 for o in L if (o['first_user_costly_blunder_move'] or 99)<=10)/len(L))
print('no costly',sum(o['user_costly_blunders']==0 for o in W)/len(W),sum(o['user_costly_blunders']==0 for o in L)/len(L))
lead=[o for o in L if o['max_lead']>=3];print('losses after lead>=3',len(lead),'of',len(L))
print('by date half', [ (d, sum(o['user_result']=='win' for o in out if o['date'][:7]==d), sum(1 for o in out if o['date'][:7]==d)) for d in sorted({o['date'][:7] for o in out})])
oc=collections.defaultdict(lambda:[0,0])
for o in out: oc[(o['user_color'],o['opening'].split(' ')[0:2].__str__())][0]+=o['user_result']=='win'; oc[(o['user_color'],o['opening'].split(' ')[0:2].__str__())][1]+=1
print(sorted([(v[1],v[0],k) for k,v in oc.items()],reverse=True)[:12])

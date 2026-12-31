from pathlib import Path
import pandas as pd,numpy as np,json,sys
p=Path(__file__).parent
x=json.load(open(p/f'rank133-{sys.argv[1]}.json'));rng=np.random.default_rng(31122026)
g=pd.DataFrame([{**{k:v for k,v in group.items() if k!='rows'},**r} for group in x['grid'] for r in group['rows']])
base=g[g.variant=='base'].drop(columns='variant').rename(columns={'win':'base_win','deck':'base_deck'})
def test(d):
 # Aggregate on seed to avoid treating repeated policy/style uses as independent.
 v=d.groupby('seed').delta.mean().to_numpy();b=rng.choice(v,(4000,len(v)),replace=True).mean(axis=1)
 return pd.Series(dict(n=len(d),n_seeds=len(v),rate=d.win.mean(),base_rate=d.base_win.mean(),diff=v.mean(),lo=np.quantile(b,.025),hi=np.quantile(b,.975),decks=d.deck.nunique(),hero_decks=d[['oppHero','deck']].drop_duplicates().shape[0],rounds=d.rounds.sum()))
d=g.merge(base[['policy','style','seed','base_win','base_deck']],on=['policy','style','seed'],validate='many_to_one');d['delta']=d.win-d.base_win
s=[]
for v,h in d.groupby('variant'):
 for label,groups in [('overall',[((),h)]),('policy',h.groupby('policy')),('style',h.groupby('style')),('policy/style',h.groupby(['policy','style'])),('hero',h.groupby('hero'))]:
  for key,f in groups:s.append({'variant':v,'group':label,'key':str(key),**test(f).to_dict()})
s=pd.DataFrame(s);s.to_csv(p/f'rank133-{sys.argv[1]}-compare.csv',index=False)
print(s[s.group.isin(['overall','policy','style'])].round(4).to_string(index=False))
if x['tracks']:
 rows=[]
 for t in x['tracks']:
  q=t['rows'];long=cur=0
  for r in q:
   cur=cur+1 if r['win']==0 else 0;long=max(long,cur)
  rows.append(dict(variant=t['variant'],policy=t['policy'],initial=t['initial'][0],i=t['i'],rate=np.mean([r['win'] for r in q]),worst=long,last_cups=q[-1]['t2'],last_elo=q[-1]['r2'],master=np.mean([r['style']==4 for r in q]),distinct=len(set(r['deck'] for r in q)),immediate_repeat=np.mean([q[j]['deck']==q[j-1]['deck'] for j in range(1,len(q))]),rounds=sum(r['rounds'] for r in q)))
 tr=pd.DataFrame(rows);tr.to_csv(p/f'rank133-{sys.argv[1]}-tracks.csv',index=False)
 print(tr.groupby(['variant','policy','initial'])[['rate','worst','last_cups','last_elo','master','distinct','immediate_repeat','rounds']].median().round(3).to_string())

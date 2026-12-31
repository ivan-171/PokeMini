import json,math,random,statistics as st
from pathlib import Path
H=['Lucario','Gardevoir','Swampert']
def load(n):return json.loads(Path(n).read_text())
def ci(x,seed=147):
 r=random.Random(seed);n=len(x);t=sorted(st.mean(r.choices(x,k=n)) for _ in range(3000));return [round(st.mean(x)*100,2),round(t[75]*100,2),round(t[2924]*100,2)]
def fixed(n):
 d=load(n);print(n,d['count'])
 for f in ('legacy','middle'):
  print(f)
  for h in d['data']:
   vals=[sum(r['by'][e][f] for r in h['rows'])/sum(r['by'][e]['n'] for r in h['rows']) for e in range(3)]
   # Equal roster weighting; per-roster range and descriptive bootstrap, not independent human trials.
   scores=[sum(x[f] for x in r['by'])/sum(x['n'] for x in r['by']) for r in h['rows']]
   baseline=scores[h['fixed']]
   print(h['h'],[round(100*x,2) for x in vals],ci(scores),'auto',round(100*baseline,2),'median',round(100*st.median(scores),2),'range',round(100*min(scores),2),round(100*max(scores),2))
for n in ('budget147-fixed-147001.json','budget147-symmetric-147219.json','budget147-mirror-147367.json'):fixed(n)
d=load('budget147-duels-147103.json')
print('duels',d['n']*len(d['variants'])*len(d['levels'])*2,'rounds',sum(len(q['rounds']) for block in d['data'] for row in block['rows'] for v in d['variants'] for q in row[v]))
for b in d['data']:
 for h in H:
  rows=[r for r in b['rows'] if r['hero']==h]
  mean=lambda row,v:st.mean(q['w'] for q in row[v])
  print('difficulty',b['level'],h,'n',len(rows)*2,'base',round(100*st.mean(mean(r,'base') for r in rows),2))
  for v in d['variants'][1:]:
   print(v, round(100*st.mean(mean(r,v) for r in rows),2), 'difference',ci([mean(r,v)-mean(r,'base') for r in rows]))
if Path('budget147-candidates-147484.json').exists():
 d=load('budget147-candidates-147484.json')
 print('screen',d['n']*118*9*2*len(d['variants']))
 for x in d['data']:
  a=x['summary'];m=[st.mean(row) for row in a];rms=math.sqrt(st.mean((a[i][j]-.5)**2 for i in range(3) for j in range(3) if i!=j))
  print(x['v'],[round(100*v,2) for v in m],'RMS',round(100*rms,2),'worst',round(100*max(abs(a[i][j]-.5) for i in range(3) for j in range(3) if i!=j),2))
for n in ('budget147-combinations-147598.json','budget147-holdout-147719.json','budget147-holdout-147827.json'):
 d=load(n);print(n,d['n']*118*9*2*len(d['variants']))
 for x in d['data']:
  a=x['summary'];m=[st.mean(row) for row in a];rms=math.sqrt(st.mean((a[i][j]-.5)**2 for i in range(3) for j in range(3) if i!=j))
  print(x['v'],[round(100*v,2) for v in m],'RMS',round(100*rms,2),'worst',round(100*max(abs(a[i][j]-.5) for i in range(3) for j in range(3) if i!=j),2),'diagonal',round(100*max(abs(a[i][i]-.5) for i in range(3)),2))
if Path('budget147-matchholdout-147903.json').exists():
 d=load('budget147-matchholdout-147903.json')
 print('match holdout',d['n']*len(d['variants'])*len(d['data'])*2,'rounds',sum(len(q['rounds']) for b in d['data'] for row in b['rows'] for v in d['variants'] for q in row[v]))
 for b in d['data']:
  for h in ['all',*H]:
   rows=[r for r in b['rows'] if h=='all' or r['hero']==h]
   mean=lambda row,v:st.mean(q['w'] for q in row[v])
   print(b['level'],b['policy'],h,{v:round(100*st.mean(mean(r,v) for r in rows),2) for v in d['variants']},'delta CI',{v:ci([mean(r,v)-mean(r,'base') for r in rows]) for v in d['variants'][1:]})

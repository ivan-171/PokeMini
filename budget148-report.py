import json,sys,statistics as st,math
from pathlib import Path
H=['Lucario','Gardevoir','Swampert']
def load(n):return json.loads(Path(n).read_text())
def fixed(file):
 d=load(file); print(file,'n',d['n']*118*9*2*len(d['variants']))
 for x in d['data']:
  a=x['summary'];rms=math.sqrt(st.mean((a[i][j]-.5)**2 for i in range(3) for j in range(3) if i!=j))*100;worst=max(abs(a[i][j]-.5) for i in range(3) for j in range(3) if i!=j)*100;diag=max(abs(a[i][i]-.5) for i in range(3))*100
  if x['v']=='base':base=rms
  print(x['v'],[round(st.mean(r)*100,2) for r in a],'RMS',round(rms,2),'worst',round(worst,2),'diag',round(diag,2),'gate',rms<=base*.65 and worst<=10 and diag<=3)
def duel(file):
 d=load(file); print(file,'duels',d['n']*len(d['variants'])*len(d['data'])*2,'rounds',sum(len(q['rounds']) for b in d['data'] for row in b['rows'] for v in d['variants'] for q in row[v]));base={}
 def get(b,v):
  return [100*st.mean(q['w'] for r in b['rows'] if r['hero']==h for q in r[v]) for h in H]
 for b in d['data']:base[b['level'],b['policy']]=get(b,'base')
 for v in d['variants']:
  maxagg=0;worstloss=0;maxgap=0;problem=None;agg={}
  for b in d['data']:
   k=b['level'],b['policy'];a=get(b,v);z=base[k];agg[k]=st.mean(a)
   delta=st.mean(a)-st.mean(z);maxagg=max(maxagg,abs(delta));worstloss=min(worstloss,min(x-y for x,y in zip(a,z)));gap=max(a)-min(a)-max(z)+min(z)
   if gap>maxgap:maxgap=gap;problem=(k,[round(i,2) for i in z],[round(i,2) for i in a])
  monotone=all(agg[0,p]>agg[1,p]>agg[2,p] for p in ['beginner','simple','coach']) if all((0,p) in agg for p in ['beginner','simple','coach']) else True
  print(v,'max agg',round(maxagg,2),'worst loss',round(worstloss,2),'gap worsen',round(maxgap,2),problem,'gate',maxagg<=7 and worstloss>=-12 and maxgap<=5 and monotone)
for f in sys.argv[1:]:
 (fixed if 'fixed' in f else duel)(f)

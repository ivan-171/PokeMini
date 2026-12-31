import json,sys,statistics as st,collections as C,random
def met(x):return (x['a']['w']+x['b']['w'])/2
def ci(v):
 rng=random.Random(8265); k=len(v); means=sorted(sum(rng.choices(v,k=k))/k for _ in range(2500));return [round(means[62]*100,2),round(means[2437]*100,2)]
def pp(x):return round(x*100,2)
for path in sys.argv[1:]:
 d=json.load(open(path)); print('\n',path,d['n']); by={(x['mode'],x['policy'],x['level']):x['group'] for x in d['rows']}; rounds=0
 for (m,p,l),g in by.items():
  flat=[x[s] for x in g for s in ('a','b')]; rounds+=sum(len(x['rounds']) for x in flat)
  rate=st.mean(map(met,g)); delta=[met(x)-met(y) for x,y in zip(g,by[m,p,l-1])] if l else None
  first=st.mean(x['rounds'][0][0] for x in flat); last=st.mean(x['rounds'][-1][0] for x in flat)
  counts=C.Counter(x['first'] for x in flat); os=st.mean(x['a']['w']-x['b']['w'] for x in g)
  print(m,p,l,'match',pp(rate),'CI',ci(list(map(met,g))),'first',pp(first),'last',pp(last),'orient',pp(os),'different first',len(counts),'top',counts.most_common(1)[0], 'all rosters', len({r for x in flat for r in x['rosters']}),'rounds',round(st.mean(len(x['rounds']) for x in flat),2),'delta',([pp(st.mean(delta)),ci(delta)] if delta else '-'))
 print('rounds',rounds,'matches',d['n']*len(by)*2)
 for m in ['quick','classic','budget']:
  print('normal coach vs simple',m,pp(st.mean(met(x)-met(y) for x,y in zip(by[m,'coach',1],by[m,'simple',1]))),ci([met(x)-met(y) for x,y in zip(by[m,'coach',1],by[m,'simple',1])]))
  for p in ['beginner','simple','coach']:
   print('normal captain',m,p,{h:pp(st.mean(met(x) for x in by[m,p,1] if x['hero']==h)) for h in ('Lucario','Gardevoir','Swampert')})

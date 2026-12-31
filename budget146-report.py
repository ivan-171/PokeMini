import json,sys,random,collections,math
d=json.load(open(sys.argv[1]));r=random.Random(14619)
print('Seed block',d['start'],'n',d['n'],'variants',d['variants'])
for c in d['out']:
 g=c['group'];n=len(g);print('\n',c['policy'])
 for v in d['variants']:
  a=[z for x in g for z in x[v]]
  ds=[(sum(a['w'] for a in x[v])-sum(a['w'] for a in x['base']))/2 for x in g]
  ci=sorted(sum(r.choices(ds,k=n))/n*100 for _ in range(4000))
  fs=collections.Counter(z['rosters'][0] for z in a);allr=collections.Counter(y for z in a for y in z['rosters'])
  effective=math.exp(-sum(k/len(a)*math.log(k/len(a)) for k in fs.values()))
  repeat=sum(z['rosters'][i]==z['rosters'][i-1] for z in a for i in range(1,len(z['rosters'])))
  rr=sum(len(z['rosters'])-1 for z in a)
  print(v,'playerWin %.2f%%'%(sum(z['w'] for z in a)/len(a)*100),'diff %.2f pp'%(sum(ds)/n*100),'CI [%.2f,%.2f]'%(ci[100],ci[3900]),'initial unique',len(fs),'max',fs.most_common(1)[0][1],'effective %.1f'%effective,'all distinct',len(allr),'repeat %.1f%%'%(100*repeat/max(1,rr)),'rounds',sum(len(z['rounds']) for z in a))
  print('  by captain:',{h:round(sum(z['w'] for x in g if x['hero']==h for z in x[v])/(2*sum(x['hero']==h for x in g))*100,2) for h in sorted(set(x['hero'] for x in g))})

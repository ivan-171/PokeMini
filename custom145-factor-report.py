import json,statistics as s,random
d=json.load(open('custom145-factor.json'));rows={(x['policy'],x['level']):x['rows'] for x in d['out']};print('factor matches',len(d['out'])*d['N']*2,'rounds',sum(len(z[k]['rounds']) for x in d['out'] for z in x['rows'] for k in ('a','b')))
def m(x):return (x['a']['w']+x['b']['w'])/2
for p in ['beginner','capArrange','fullNoArrange','simple','coach']:
 a=rows[p,1];b=rows['beginner',1];diff=[m(x)-m(y) for x,y in zip(a,b)];r=random.Random(8265);ci=sorted(s.mean(r.choices(diff,k=len(diff))) for _ in range(2500));print(p,'win',s.mean(map(m,a)),'delta',s.mean(diff),'CI',ci[62],ci[2437],'final energy',s.mean(x[k]['rounds'][-1][-2] for x in a for k in ('a','b')))

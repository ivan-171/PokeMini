import json, random
s=json.load(open('reinforce145-holdout.json'))
r=random.Random(24145)
for grp in s['rows']:
    g=grp['group'];n=len(g)
    print("Difficulty",grp['level'],"paired seeds",n)
    for k in ('none','first','every'):
        v=[a for x in g for a in x[k]]
        ds=[(sum(a[0] for a in x[k])-sum(a[0] for a in x['none']))/2 for x in g]
        b=sorted(sum(r.choices(ds,k=n))/n for _ in range(5000))
        print(k,"win",sum(a[0] for a in v)/len(v),"difference_pp",sum(ds)/n*100,"CI_pp",[round(b[int(i*5000)]*100,2) for i in (.025,.975)],"extra purchases",sum(a[2] for a in v)/len(v),"assists",sum(a[3] for a in v)/len(v),"final balance",sum(a[4] for a in v)/len(v))

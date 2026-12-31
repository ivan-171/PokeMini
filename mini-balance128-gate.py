from pathlib import Path
import numpy as np,json,sys
d=json.load(open(sys.argv[1]));base=d['variants']['base']['pairs'];n=d['n'];rng=np.random.default_rng(1282026)
def metric(rows,f='diff'):return np.asarray([[x[f] for x in p['rows']] for p in rows])
def rms(matrix):return np.sqrt(np.mean(np.mean(matrix,axis=1)**2))
def boot(a,b,idxs):
 # Seed index is the resampling cluster, same selection across all pairs/variants.
 out=[]
 for ix in idxs:
  out.append(rms(b[:,ix])-rms(a[:,ix]))
 return [float(x) for x in np.quantile(out,[.025,.975])]
def evaluate(v):
 p=v['pairs'];b=[next(q for q in base if q['a']==x['a'] and q['b']==x['b']) for x in p]
 a=metric(b);z=metric(p);f=metric(b,'fixDiff');g=metric(p,'fixDiff')
 idx=rng.integers(0,n,(5000,n));res={'full_rms_base':rms(a),'full_rms_candidate':rms(z),'full_rms_change_ci':boot(a,z,idx),'fixed_rms_base':rms(f),'fixed_rms_candidate':rms(g),'fixed_rms_change_ci':boot(f,g,idx),'max_pair_base':float(np.max(np.abs(a.mean(1)))),'max_pair_candidate':float(np.max(np.abs(z.mean(1))))}
 res['cost']={}
 for cost in sorted(set(x['cost'] for x in p)):
  ii=[i for i,x in enumerate(p) if x['cost']==cost];res['cost'][str(cost)]={'pairs':len(ii),'base_rms':rms(a[ii,:]),'candidate_rms':rms(z[ii,:]),'fixed_base_rms':rms(f[ii,:]),'fixed_candidate_rms':rms(g[ii,:])}
 for level in ['policy','level']:
  res[level]={}
  for label in sorted(set(x[level] for x in p[0]['rows'])):
   ii=[i for i,x in enumerate(p[0]['rows']) if x[level]==label]
   res[level][str(label)]={'n':len(ii),'base_rms':rms(a[:,ii]),'candidate_rms':rms(z[:,ii]),'fixed_base_rms':rms(f[:,ii]),'fixed_candidate_rms':rms(g[:,ii])}
 return res
out={name:evaluate(v) for name,v in d['variants'].items() if name!='base'}
print(json.dumps(out,indent=2));Path(sys.argv[2]).write_text(json.dumps(out,indent=2))

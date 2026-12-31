const assert=require('node:assert/strict'),fs=require('fs'),E=require('./engine'),{pairs,one}=require('./mini-balance127.cjs'),{summarize}=require('./mini-balance127-summary.cjs');
let checked=0;
for(const [a,b] of pairs){assert.equal(E.units[a].cost,E.units[b].cost);const x=one(a,b,17,812400);assert.deepEqual(x,one(a,b,17,812400));checked++;}
for(const start of [812400,918900]){
 let d=JSON.parse(fs.readFileSync('mini-balance127-'+start+'.json','utf8'));assert.equal(d.pairCount,32);assert.equal(d.pairs.length,pairs.length);assert.equal(d.fullMatches,4*pairs.length*d.n);assert.equal(d.fixedBattles,12*pairs.length*d.n);
 for(const p of d.pairs){assert.equal(p.rows.length,d.n);assert.equal(p.cost,E.units[p.a].cost);assert.equal(p.cost,E.units[p.b].cost);
  for(const field of ['hero','level','star','teamN'])assert.equal(Object.values(p.by[field]).reduce((acc,q)=>acc+q.match.n,0),d.n);
  for(const [k,r] of p.rows.entries()){assert.equal(r.k,k);for(const field of ['aScore','bScore','aBuy','bBuy'])assert(Number.isFinite(r[field])&&r[field]>=0&&r[field]<=1);for(const field of ['delta','middle','old','fixed'])assert(Number.isFinite(r[field])&&Math.abs(r[field])<=1);assert.equal(r.delta,r.aScore-r.bScore);checked++;}
  const m=p.rows.reduce((s,r)=>s+r.delta,0)/d.n;assert(Math.abs(m-p.match.delta)<1e-10);
 }
 let s=summarize(d);assert.equal(s.minis.length,13);
 for(let c of [2,3,4])for(let f of ['delta','middle','old','fixed'])assert(Math.abs(s.minis.filter(x=>x.cost===c).reduce((a,x)=>a+x[f].delta,0))<1e-10);
}
console.log('balance127 checks:',checked,'seed-pair contexts plus deterministic, strata, bounds and centered peer aggregates');

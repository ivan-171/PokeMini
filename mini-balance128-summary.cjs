const fs=require('fs'),{stats}=require('./mini-balance127-summary.cjs');
const avg=x=>x.reduce((s,v)=>s+v,0)/x.length;
function result(d){
 let base=d.variants.base;const out={start:d.start,n:d.n,mode:d.mode,variants:{}};
 for(const [name,v] of Object.entries(d.variants)){
 let b=base.pairs.filter(p=>v.pairs.some(q=>p.a===q.a&&p.b===q.b)),units=[...new Set(v.pairs.flatMap(x=>[x.a,x.b]))],byUnit={};
 for(let a of units){let q=v.pairs.filter(p=>p.a===a||p.b===a),bb=b.filter(p=>p.a===a||p.b===a);
  let aggregate=(ps,f)=>Array.from({length:d.n},(_,i)=>avg(ps.map(p=>(p.a===a?1:-1)*p.rows[i][f])));
  let old=aggregate(bb,'diff'),next=aggregate(q,'diff'),fo=aggregate(bb,'fixDiff'),fn=aggregate(q,'fixDiff');
  byUnit[a]={nPeers:q.length,base:stats(old),candidate:stats(next),change:stats(next.map((v,i)=>v-old[i])),fixedBase:stats(fo),fixedCandidate:stats(fn),fixedChange:stats(fn.map((v,i)=>v-fo[i]))}
 }
 let rms=(ps,f)=>Math.sqrt(avg(ps.map(p=>avg(p.rows.map(r=>r[f]))**2))),overall=(ps,field)=>avg(ps.flatMap(p=>p.rows.map(r=>r[field])));
 let r0=rms(b,'diff'),r1=rms(v.pairs,'diff'),f0=rms(b,'fixDiff'),f1=rms(v.pairs,'fixDiff');
 let byPolicy={},byLevel={};for(let f of ['policy','level'])for(let k of [...new Set(v.pairs[0].rows.map(r=>r[f]))]){let pr=(ps)=>ps.flatMap(p=>p.rows.filter(r=>r[f]===k).map(r=>(r.av+r.bv)/2));let o=pr(b),n=pr(v.pairs);(f==='policy'?byPolicy:byLevel)[k]={base:avg(o),candidate:avg(n),difference:avg(n)-avg(o)}}
 out.variants[name]={changes:v.changes,pairs:v.pairs.length,fullMatches:4*d.n*v.pairs.length,fixedBattles:4*d.n*v.pairs.length,baseRMS:r0,candidateRMS:r1,relativeRMS:r0?1-r1/r0:null,baseFixedRMS:f0,candidateFixedRMS:f1,relativeFixedRMS:f0?1-f1/f0:null,baseMean:(overall(b,'av')+overall(b,'bv'))/2,candidateMean:(overall(v.pairs,'av')+overall(v.pairs,'bv'))/2,byUnit,byPolicy,byLevel};
 }
 return out;
}
if(require.main===module){let d=JSON.parse(fs.readFileSync(process.argv[2]));let x=result(d);fs.writeFileSync(process.argv[3],JSON.stringify(x,null,2));for(let [n,v] of Object.entries(x.variants)){console.log(n,'RMS',v.baseRMS.toFixed(3),v.candidateRMS.toFixed(3),'fixed',v.baseFixedRMS.toFixed(3),v.candidateFixedRMS.toFixed(3),'mean',v.baseMean.toFixed(3),v.candidateMean.toFixed(3));for(let a of Object.keys(v.changes)){let u=v.byUnit[a];console.log(a,u.base.delta.toFixed(3),u.candidate.delta.toFixed(3),'change CI',u.change.lo.toFixed(3),u.change.hi.toFixed(3),'fixed',u.fixedBase.delta.toFixed(3),u.fixedCandidate.delta.toFixed(3))}}}
module.exports={result};

const S=require('./stats122'),L=require('./stats136-reference'),E=require('./engine'),a=require('assert/strict'),fs=require('fs');
const d1=E.decks.balanced.slice(),d2=E.decks.elemental.slice();
let id=0;
function sample(win,over={}){const i=++id;return {id:'m'+i,at:i,mode:'ranked',complete:true,purchased:true,hero:'Lucario',deck:d1,win,score:win===0?[2,0]:win===1?[0,2]:[1,1],difficulty:1,matchmaker:'adaptive-v2',balanceVersion:'roster-v3',opponent:1151,rounds:[{r:1,win,team:[['Lucario',0],['Greninja',0]]},{r:2,win,team:[['Lucario',0],['Greninja',1],['Breloom',0]]}],...over}}
const group=(n,w,over={})=>Array.from({length:n},(_,i)=>sample(i<w?0:1,over));
const old=group(20,6),recent=group(20,14),trend=S.compareRecent([...recent,...old].reverse());
a.equal(trend.size,20);a.equal(trend.weight,20);a.equal(trend.previous,.3);a.equal(trend.recent,.7);a(Math.abs(trend.difference-.4)<1e-10);
const mixed=[...group(20,20,{matchmaker:'adaptive-v1'}),...group(20,0,{matchmaker:'adaptive-v2'})];a(!S.compareRecent(mixed).enough);
const diffdeck=[...group(20,20,{deck:d1}),...group(20,0,{deck:d2})];a(!S.compareRecent(diffdeck).enough);
const diffmode=[...group(20,20,{mode:'league'}),...group(20,0,{mode:'ranked'})];a(!S.compareRecent(diffmode).enough);
const difflevel=[...group(20,20,{difficulty:0}),...group(20,0,{difficulty:4})];a(!S.compareRecent(difflevel).enough);
const diffrules=[...group(20,20,{balanceVersion:'legacy'}),...group(20,0,{balanceVersion:'roster-v3'})];a(!S.compareRecent(diffrules).enough);
a(!S.compareRecent(group(19,15)).enough);a(!S.compareRecent(group(30,15,{complete:false})).enough);
const samples=[];
for(const n of [0,5,30,500]){
 const db=S.load(null);for(let i=0;i<n;i++){let mode=['ranked','ranked','league','local','cup','daily','quick'][i%7],deck=i%11===0?null:i%2===0?d1:d2;let r=sample(i%7===0?-1:i%3===0?0:1,{mode,deck,complete:i%13!==0,purchased:mode!=='daily',difficulty:i%5,matchmaker:mode==='ranked'?(i%2===0?'adaptive-v1':'adaptive-v2'):undefined,balanceVersion:['legacy','stars-v2','roster-v3'][i%3]});S.add(db,r)}
 a.equal(S.load(JSON.parse(JSON.stringify(db))).rows.length,n);
 for(const mode of ['all','ranked','league','local','cup','daily','quick'])for(const level of ['all','0','1','2','3','4'])for(const balance of ['all','legacy','stars-v2','roster-v3']){
  const q=S.aggregate(db.rows,mode,level,balance),prev=L.aggregate(db.rows,mode,level,balance);
  for(const key of ['history','full','balanceCounts','win','loss','draw','decks','pairs','units','stars'])a.deepEqual(q[key],prev[key],key);
  a.deepEqual(q.purchases.map(p=>{const {rawWith,rawWithout,...comparison}=p.comparison;a.equal(rawWith+rawWithout,comparison.available);return {...p,comparison}}),prev.purchases);
  for(const scheme of ['all','adaptive-v1','adaptive-v2','classic','other'])for(const deck of ['all',S.deckKey({hero:'Lucario',deck:d1}),S.deckKey({hero:'Lucario',deck:d2}),'unknown']){
   const got=S.aggregate(db.rows,mode,level,balance,scheme,deck),expect=q.history.filter(r=>(scheme==='all'||S.scheme(r)===scheme)&&(deck==='all'||S.deckKey(r)===deck));a.deepEqual(got.history,expect);a.equal(got.win+got.loss+got.draw,expect.length);
   for(const purchase of got.purchases){a(purchase.comparison.weight<=purchase.comparison.withN);a(purchase.comparison.weight<=purchase.comparison.withoutN)}
  }
 }
 samples.push({n,rows:db.rows.length});if(n===500)fs.writeFileSync('stats136-fixture500.json',JSON.stringify(db));
}
// A composition shift alone must not create a matched learning improvement.
const prev=[...group(5,5,{difficulty:0}),...group(15,0,{difficulty:4})],next=[...group(15,15,{difficulty:0}),...group(5,0,{difficulty:4})];const sim=S.compareRecent([...next,...prev]);
a(sim.enough);a.equal(sim.weight,10);a.equal(sim.recent,.5);a.equal(sim.previous,.5);a.equal(sim.difference,0);
console.log('PASS 13,440 filter contexts (four sizes), older aggregation exact, 20-vs-20 equal contexts, no Simpson shift, no cross-scheme/deck/level/rules and insufficient samples',samples)

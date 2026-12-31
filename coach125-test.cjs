const E=require('./engine'),L=require('./engine-v124-reference'),C=require('./coach125.cjs'),S=require('./stats122'),a=require('assert/strict'),fs=require('fs');
let states=0,plans=0,choices=0,reroll=0,legacy=0;
for(let seed=240000;seed<242000;seed++){
 let modern=seed%2===0,g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed),E.decks.balanced);if(modern)E.enableBalance(g);let p=g.teams[0];
 for(let r=1;r<=3;r++){
  let old=JSON.stringify(p),v=E.tacticalAdvice(p);a.equal(JSON.stringify(p),old);states++;
  if(!modern){a.deepEqual(v,L.tacticalAdvice(p));legacy++}
  else if(v.name){
   a.deepEqual(v.plan,C.plan(p,C.variants.tank));a(v.plan.includes(v.name));a.equal(v.name,v.plan[0]);a.equal(new Set(v.plan).size,v.plan.length);
   const other=E.clone(p);other.seed^=0x5aa5aa;other.rerolls=(p.rerolls+1)%3;a.deepEqual(E.tacticalAdvice(other).plan,v.plan);
   let q=E.clone(p);for(let n of v.plan){a(E.canBuy(q,n));a(E.buy(q,n));choices++}
   a.equal(p.energy-q.energy,v.cost);a.equal(q.energy,v.remaining);a(q.team.length<=6);plans++;
  }else a(!p.offers.some(n=>E.canBuy(p,n)));
  if(v.name)a(E.buy(p,v.name));if(seed%7===0&&E.reroll(p))reroll++;
  p.energy=Math.min(12,p.energy+6);p.offers=E.offer(seed+r*137,p.deck);p.rerolls=0;
 }
}
const rows=[{id:'a',mode:'ranked',difficulty:1,complete:true,purchased:true,hero:'Lucario',deck:E.decks.balanced,win:0,rounds:[{team:[['Lucario',0],['Snorlax',1]]}]},{id:'b',mode:'ranked',difficulty:1,complete:true,purchased:true,hero:'Lucario',deck:E.decks.balanced,win:1,balanceVersion:'stars-v2',rounds:[{team:[['Lucario',0],['Snorlax',1]]}]},{id:'c',mode:'ranked',difficulty:2,balanceVersion:'stars-v2',complete:false,win:0,rounds:[]}];
a.equal(S.aggregate(rows,'ranked','all','legacy').history.length,1);a.equal(S.aggregate(rows,'ranked','all','stars-v2').history.length,2);a.equal(S.aggregate(rows,'ranked','1','stars-v2').loss,1);
a.deepEqual(S.aggregate(rows,'all','all','legacy').balanceCounts,{all:3,legacy:1,'stars-v2':2});
a.equal(S.aggregate(rows,'ranked','1','legacy').stars[0].w,1);a.equal(S.aggregate(rows,'ranked','1','stars-v2').stars[0].w,0);
const src=fs.readFileSync('template.html','utf8');a(src.includes('data-stats-balance'));a(src.includes('versionLabel(r)'));a(src.includes('coaching.plan.join'));
console.log({states,plans,choices,reroll,legacy,versionFilters:true,coachExact:true});

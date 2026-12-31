const A=require('node:assert/strict'),R=require('./engine-budget147-reference'),{create}=require('./budget148-specs.cjs');const E=require(process.argv[2]||'./engine'),candidate=process.argv[3]||'first4later4',C=create(candidate);
const strip=x=>JSON.parse(JSON.stringify(x,(k,v)=>k==='balanceVersion'&&v===E.BUDGET_BALANCE?undefined:v));
let tested=0,rounds=0,full=0;
for(let version of [null,E.BUDGET_BALANCE])for(let i=0;i<360;i++)for(let mode of ['local','ai']){
 let seed=(Math.imul(i+149363,0x45d9f3b)>>>0)||1,hero=R.heroes[i%3],enemy=R.heroes[Math.floor(i/3)%3],level=Math.floor(i/9)%3;
 const f=version?C:R,one=f.fresh(hero,enemy,seed),two=E.fresh(hero,enemy,seed);
 for(let g of [one,two]){g.matchType='budget';g.mode=mode;g.difficulty=level}
 f.initBudgetGame(one);E.initBudgetGame(two,version);
 A.deepEqual(strip(two),one);
 let rnd=R.rng(seed^0x7f0123);
 while(two.winner===null){
  for(let side of mode==='local'?[0,1]:[0]){
   const p=one.teams[side],q=two.teams[side];
   if(two.round===1){const roster=R.budgetRosters[Math.floor(rnd()*R.budgetRosters.length)];for(const n of roster.names){A(f.budgetAdd(p,n));A(E.budgetAdd(q,n))}
    f.arrangeTeam(p);E.arrangeTeam(q)}
  }
  if(mode==='ai'){
   f.aiBudget(one.teams[1],one.previousEnemy||null,level,(seed+two.round*191)>>>0||1,'diverse-v1');E.aiBudget(two.teams[1],two.previousEnemy||null,level,(seed+two.round*191)>>>0||1,'diverse-v1');
   one.previousEnemy=f.clone(one.teams[0]);two.previousEnemy=E.clone(two.teams[0]);
  }
  A.deepEqual(strip(two.teams),one.teams);let record=i%12===0;
  let a=f.battle(one.teams,(seed+two.round*1237)>>>0,record),b=E.battle(two.teams,(seed+two.round*1237)>>>0,record);
  A.deepEqual(a,b);A(f.settle(one,a));A(E.settle(two,b));A.deepEqual(strip(two),one);rounds++;if(record)full++;
  const reload=JSON.parse(JSON.stringify(two));A.deepEqual(reload,two);if(!E.nextRound(two)){A(!f.nextRound(one));break}A(f.nextRound(one));A.deepEqual(strip(two),one);
 }
 tested++;
}
console.log('Versioned engine exact equivalence',tested,'duels',rounds,'rounds',full,'recorded frame comparisons');

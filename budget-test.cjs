const base=Number(process.argv[2]||0xa5ee3431)>>>0;
const E=require('./engine.js'),old=require('./engine-v47-reference.js'),assert=require('node:assert/strict');
const valid=p=>{assert(E.budgetReady(p));assert.equal(E.budgetCost(p)+p.energy,E.BUDGET);assert.equal(new Set(p.team.map(u=>u.x+','+u.y)).size,p.team.length);assert.equal(new Set(p.team.map(u=>u.name)).size,p.team.length);assert(p.team.every(u=>u.star===0&&u.x>=0&&u.x<5&&u.y>=0&&u.y<3));}
let total=0;
function build(hero,z,seed){let g=E.fresh(hero,'Lucario',seed);g.matchType='budget';E.initBudgetGame(g);let p=g.teams[0];for(let n of z.names)assert(E.budgetAdd(p,n));E.arrangeTeam(p);valid(p);return p}
for(let z of E.budgetRosters){
 const p=build('Lucario',z,1),before=JSON.stringify(p);assert(!E.budgetAdd(p,z.names[0]));assert.equal(JSON.stringify(p),before);let n=z.names[0],cost=E.units[n].cost;let energy=p.energy;assert(E.budgetRemove(p,n));assert.equal(p.energy,energy+cost);assert(E.budgetAdd(p,n));valid(p);total++;
}
let g=E.fresh('Lucario','Swampert',5);g.matchType='budget';E.initBudgetGame(g);assert(!E.budgetReady(g.teams[0]));assert(E.budgetAdd(g.teams[0],'Magneton'));assert(!E.budgetAdd(g.teams[0],'Magneton'));assert(!E.budgetRemove(g.teams[0],'Lucario'));assert(E.budgetAdd(g.teams[0],'Mamoswine'));assert(!E.budgetReady(g.teams[0]));assert(E.budgetComplete(g.teams[0]));assert(E.budgetReady(g.teams[0]));let energy=g.teams[0].energy;
E.settle(g,{win:0});assert.equal(g.winner,null);assert(E.nextRound(g));assert.equal(g.teams[0].energy,energy);E.settle(g,{win:0});assert.equal(g.winner,0);let profile=E.profile();assert(E.recordMatch(profile,g));assert.equal(profile.budgetMatches,1);assert.equal(profile.matches,0);assert.equal(profile.history[0].format,'budget');
let stats={},samples=0,unsafe=0,mirror=0,swings=0,compWins=[];
const point=(a,b,seed)=>{let r=E.battle([a,b],seed,false);return r.win===0?1:r.win===1?0:.5};
for(let i=0;i<E.budgetRosters.length;i++)for(let hero of E.heroes){let sum=0;for(let k=0;k<24;k++){let seed=(Math.imul(i+1,0x6a764f2d)^Math.imul(k+1,0x9e3779b9))>>>0,r=E.rng(seed),a=build(hero,E.budgetRosters[i],seed),b=build(E.heroes[Math.floor(r()*3)],E.budgetRosters[Math.floor(r()*E.budgetRosters.length)],seed);let x=point(a,b,seed),y=1-point(b,a,seed);sum+=(x+y)/2;mirror+=x-y;swings+=x!==y;samples+=2;}compWins.push({hero,roster:E.budgetRosters[i].names,score:sum/24});}
for(let level=0;level<3;level++){let points=0;for(let k=0;k<600;k++){
 let seed=(Math.imul(k+1,0x7f4a7c15)^base)>>>0,r=E.rng(seed),g=E.fresh(E.heroes[k%3],E.heroes[(k+1)%3],seed);g.matchType='budget';E.initBudgetGame(g);let prior=null;
 while(g.winner===null){
  let a=g.teams[0];if(a.team.length===1){const opts=E.budgetRosters.filter(z=>z.cost>=8);for(let n of opts[Math.floor(r()*opts.length)].names)E.budgetAdd(a,n);E.arrangeTeam(a)}
  E.aiBudget(g.teams[1],prior,level,(seed+g.round*947)>>>0);valid(a);valid(g.teams[1]);let out=E.battle(g.teams,seed+g.round*41,true);if(g.teams.every(p=>p.team.every(u=>old.units[u.name])))assert.deepEqual(out,old.battle(g.teams,seed+g.round*41,true));E.settle(g,out);prior=E.clone(a);if(g.winner===null){let before=a.energy;E.nextRound(g);assert.equal(a.energy,before)}
 }
 points+=g.winner===0?1:g.winner===1?0:.5
 }stats[level]=points/600}
assert(stats[0]>stats[1]&&stats[1]>stats[2]);
console.log(JSON.stringify({base,legalRosters:total,pairedBattles:samples,meanOrientationDifference:mirror/(samples/2),swings,scoreVsAi:stats,top:compWins.sort((a,b)=>b.score-a.score).slice(0,8),bottom:compWins.slice(-8)},null,2))

const E=require('./engine.js'),assert=require('node:assert/strict');
const d='2026-12-30';assert.equal(E.dailyKey(new Date(2026,11,30,23,59)),d);assert.equal(E.dailyKey(new Date(2027,0,1,0,0)),'2027-01-01');for(let bad of ['2026-02-29','2026-13-01','2026-1-1','abc','2026-04-31'])assert.equal(E.dailySpec(bad),null);
let legacy=E.profile(),before=JSON.stringify(legacy),g=E.newDaily(d,1),same=E.newDaily(d,2);
assert.deepEqual(g.teams[1],same.teams[1]);assert.equal(g.seed,same.seed);assert.equal(E.recordDaily(legacy,g),false);assert.equal(JSON.stringify(legacy),before);
let winningDates=0,perfectDates=0,battles=0,rates=[],dailySets=new Set();
for(let i=0;i<120;i++){
 const day=new Date(Date.UTC(2026,10,1+i,12)).toISOString().slice(0,10),s=E.dailySpec(day),op=E.newDaily(day);
 assert.deepEqual(op.teams[1],s.enemy);assert(E.budgetReady(op.teams[1]));dailySets.add(s.hero+'|'+s.rivalHero+'|'+s.enemy.team.map(x=>x.name).join());
 let win=0,best=0;
 for(let z of E.budgetRosters){
  let g=E.newDaily(day,1),p=g.teams[0];for(let n of z.names)assert(E.budgetAdd(p,n));assert(E.budgetReady(p));E.arrangeTeam(p);
  assert.deepEqual(g.teams[1],s.enemy);let out=E.battle(g.teams,(g.seed+1237)>>>0,false);battles++;E.settle(g,out);assert.notEqual(g.winner,null);assert(!E.nextRound(g));let stars=E.dailyStars(g);assert(stars>=0&&stars<=3);
  if(g.winner===0)win++;best=Math.max(best,stars);
 }
 if(win)winningDates++;if(best===3)perfectDates++;rates.push({day,win,rosters:E.budgetRosters.length,best})
}
assert.equal(winningDates,120,'Every tested date should be winnable even using automatic positioning');
assert.equal(perfectDates,120,'All 120 dates have achievable gold with automatic positioning');
let game=E.newDaily(d,1),profile=E.profile();E.budgetComplete(game.teams[0]);E.arrangeTeam(game.teams[0]);E.settle(game,E.battle(game.teams,game.seed+1237,false));assert(E.recordDaily(profile,game));assert(!E.recordDaily(profile,game));assert(!E.recordMatch(profile,game));assert.equal(profile.matches,0);assert.equal(profile.budgetMatches,0);let saved=JSON.parse(JSON.stringify(profile));assert(!E.recordDaily(saved,game));let next=E.newDaily(d,2);E.budgetComplete(next.teams[0]);E.arrangeTeam(next.teams[0]);E.settle(next,E.battle(next.teams,next.seed+1237,false));assert(E.recordDaily(saved,next));assert.equal(E.dailyProgress(saved,d).attempts,2);assert.equal(E.dailyProgress(saved,d).best,E.dailyStars(game));assert.equal(E.dailySummary(saved).days,E.dailyStars(game)>0?1:0);
console.log(JSON.stringify({battles,winningDates,perfectDates,uniqueChallenges:dailySets.size,average:rates.reduce((a,x)=>a+x.win/x.rosters,0)/rates.length,lowest:Math.min(...rates.map(x=>x.win/x.rosters)),rates},null,2))

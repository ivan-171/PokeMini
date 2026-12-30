const E=require('./engine.js'),ref=require('./engine-v82-reference.js'),assert=require('node:assert/strict');
const count=+process.argv[2]||180,base=+process.argv[3]||0x5ca92f81;
const profiles=['classic-ai','classic-local','quick-local','budget-ai','budget-local','ranked-own','ranked-random','cup','daily','league'];
let report=[],allRounds=0,allFrames=0,events=0,legacyCompared=0;
function valid(p){
 assert(Number.isInteger(p.energy)&&p.energy>=0&&p.energy<=12);assert(E.heroes.includes(p.hero));assert.equal(p.team.filter(t=>t.name===p.hero).length,1);assert.equal(new Set(p.team.map(t=>t.name)).size,p.team.length);assert.equal(new Set(p.team.map(t=>t.x+':'+t.y)).size,p.team.length);assert(p.team.every(u=>E.units[u.name]&&u.x>=0&&u.x<5&&u.y>=0&&u.y<3&&Number.isInteger(u.star)&&u.star>=0&&u.star<=2));if(p.deck){assert(E.validDeck(p.deck));assert(p.offers.every(n=>p.deck.includes(n)));assert(p.team.every(u=>u.name===p.hero||p.deck.includes(u.name)))}
}
function verifyFrames(out){
 let before=null;assert(out.frames.length>1);for(let f of out.frames){let map=new Map(f.units.map(u=>[u.uid,u]));assert.equal(map.size,f.units.length);for(let u of f.units){assert(u.hp>=0&&u.hp<=u.max);assert(u.x>=0&&u.x<5&&u.y>=0&&u.y<6)}for(let ev of f.events){assert(map.has(ev.from)&&map.has(ev.to));if(before){const m=new Map(before.units.map(u=>[u.uid,u]));assert(m.get(ev.from).hp>0,'An actor dead before tick must not attack');assert(m.get(ev.to).hp>0,'Dead earlier target must not receive hit')}}before=f;events+=f.events.length;allFrames++}
}
function make(kind,i,seed,p){
 let h=E.heroes[i%3],r=E.heroes[(i+1)%3],a=Object.values(E.decks)[i%4],b=Object.values(E.decks)[(i+1)%4];
 if(kind.startsWith('ranked'))return E.newRankedQuick(p,seed,h,a,kind.endsWith('random')?'random':'own');
 if(kind==='daily')return E.newDaily(new Date(Date.UTC(2026,11,30+i,12)).toISOString().slice(0,10));
 if(kind==='cup'){let c=E.newCup(seed,h,a,i%3);p._cup=c;return E.cupGame(c)}
 if(kind==='league'){let c=E.leagueNew(p,seed,h,a,i%3);return E.leagueGame(c)}
 let g=E.fresh(h,r,seed,a,b);g.mode=kind.endsWith('local')?'local':'ai';g.matchType=kind.startsWith('budget')?'budget':kind.startsWith('quick')?'quick':'classic';if(g.matchType==='budget')E.initBudgetGame(g);g.difficulty=i%3;return g
}
for(let kind of profiles){
 let won=0,lost=0,ties=0,totalRounds=0;
 for(let i=0;i<count;i++){
 let p=E.profile(),seed=(Math.imul(i+1,17431)^base)>>>0,g=make(kind,i,seed,p),prev0=null,prev1=null;
 let lim=E.matchLimits(g);assert.equal(g.winner,null);
 while(g.winner===null){
  let s=(g.seed+g.round*191)>>>0||1;
  if(g.matchType==='budget'){E.aiBudget(g.teams[0],prev1,i%3,(s^0x151617)>>>0);if(!g.daily)E.aiBudget(g.teams[1],prev0,g.difficulty,s);assert(E.budgetReady(g.teams[0]));assert(E.budgetReady(g.teams[1]));}
  else {E.rankedAI(g.teams[0],prev1,i%5,(s^0x151617)>>>0);E.rankedAI(g.teams[1],prev0,g.ranked?.opponent.style??g.league?.style??g.difficulty,s)}
  g.teams.forEach(valid);prev0=E.clone(g.teams[0]);prev1=E.clone(g.teams[1]);let out=E.battle(g.teams,(g.seed+g.round*1237)>>>0,true);verifyFrames(out);
  if(i<30){let old=ref.battle(g.teams,(g.seed+g.round*1237)>>>0,true);assert.deepEqual(old,out);legacyCompared++}
  assert(E.settle(g,out));assert(!E.settle(g,out));totalRounds++;allRounds++;
  assert(g.round<=lim.limit);assert(Math.max(...g.score)<=lim.wins);
  g=E.clone(g);
  if(g.winner===null){assert(E.nextRound(g));assert(!E.nextRound(g),'Duplicate nextRound must not grant free energy');}else assert(!E.nextRound(g))
 }
 if(g.winner===0)won++;else if(g.winner===1)lost++;else ties++;
 if(kind.startsWith('ranked')){assert(E.recordRanked(p,g));assert(!E.recordRanked(p,g));assert(!E.recordMatch(p,g));assert.equal(p.ranked.matches,1);assert.equal(p.matches,0)}
 else if(kind==='daily'){assert(E.recordDaily(p,g));assert(!E.recordDaily(p,g));assert.equal(p.matches,0)}
 else if(kind==='cup'){assert(E.recordMatch(p,g));assert(E.cupRecord(p._cup,g));assert(!E.cupRecord(p._cup,g));assert(!E.recordMatch(p,g))}
 else if(kind==='league'){assert(E.leagueRecord(p,g));assert(!E.leagueRecord(p,g));assert(!E.recordMatch(p,g));assert(E.leagueTable(p.league.current).every(x=>x.played===1));assert.equal(p.matches,0)}
 else {assert(E.recordMatch(p,g));assert(!E.recordMatch(p,g));assert(!p.ranked)}
 }
 report.push({kind,count,won,lost,ties,totalRounds});console.error(kind,count,won,lost,ties,totalRounds)
}
console.log(JSON.stringify({base,count,matches:count*profiles.length,allRounds,allFrames,events,legacyCompared,report},null,2))

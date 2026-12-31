const assert=require('node:assert/strict'),E=require('./engine'),R=require('./engine-rank132-reference'),C=require('./engine-rank132-adapt2'),S=require('./stats122'),RS=require('./stats-rank132-reference');
let profiles=0,legacy=0,modern=0,oldMatches=0,rounds=0,records=0;
function profile(seed){let p=E.profile(),q=E.rankedProfile(p),r=E.rng(seed);q.rating=400+Math.floor(r()*2201);q.trophies=Math.floor(r()*5001);q.bestTrophies=q.trophies;q.matches=Math.floor(r()*100);q.history=Array.from({length:Math.min(q.matches,20)},(_,i)=>({seq:q.matches-i,style:Math.floor(r()*5),winner:Math.floor(r()*3)-1}));return p}
for(let seed=1;seed<=5000;seed++){
 const p=profile(seed),before=JSON.stringify(p),hero=E.heroes[seed%3],deck=E.randomDeck(seed+13),source=seed%2?'own':'random';
 assert.deepEqual(E.rankedOpponent(p,seed),R.rankedOpponent(p,seed));assert.deepEqual(E.rankedOpponentAdaptive(p,seed),C.rankedOpponent(p,seed));assert.equal(JSON.stringify(p),before);
 for(let v of [undefined,E.BALANCE,E.CURRENT_BALANCE]){let g=E.newRankedQuick(p,seed,hero,deck,source,v,"adaptive-v1");
  if(v!==E.CURRENT_BALANCE){assert.deepEqual(g,R.newRankedQuick(p,seed,hero,deck,source,v));legacy++;}
  else{let ref=C.newRankedQuick(p,seed,hero,deck,source,v),copy=E.clone(g);assert.equal(copy.ranked.matchmaker,'adaptive-v1');delete copy.ranked.matchmaker;assert.deepEqual(copy,ref);assert(g.ranked.opponent.rating>=650&&g.ranked.opponent.rating<=2220);assert(E.validDeck(g.teams[1].deck));modern++;
  }
  assert.equal(JSON.stringify(p),before);
 }profiles++;
}
// Old V3 started games are not regenerated and continue with same rival and all game results.
for(let seed=1;seed<=400;seed++){
 let p=profile(seed),q=E.clone(p),g=R.newRankedQuick(p,seed,'Lucario',E.decks.balanced,'own',R.CURRENT_BALANCE),h=JSON.parse(JSON.stringify(g));
 for(;g.winner===null;){for(let j=0;j<7;j++){let v=E.tacticalAdvice(h.teams[0]).name;if(!v)break;assert(E.buy(h.teams[0],v));assert(R.buy(g.teams[0],v));}
 E.playerFormation(h.teams[0]);R.playerFormation(g.teams[0]);let s=(seed+h.round*191)>>>0||1;E.rankedAI(h.teams[1],h.previousEnemy||null,h.ranked.opponent.style,s);R.rankedAI(g.teams[1],g.previousEnemy||null,g.ranked.opponent.style,s);
 h.previousEnemy=E.clone(h.teams[0]);g.previousEnemy=R.clone(g.teams[0]);let out=E.battle(h.teams,seed+h.round*1237,true),ref=R.battle(g.teams,seed+g.round*1237,true);assert.deepEqual(out,ref);E.settle(h,out);R.settle(g,ref);assert.deepEqual(h,g);assert.equal(E.nextRound(h),R.nextRound(g));rounds++;}
 assert(E.recordRanked(q,h));assert(R.recordRanked(p,g));assert.deepEqual(q,p);assert(!E.recordRanked(q,h));oldMatches++;
}
for(let i=0;i<1000;i++){let p=profile(i),g=E.newRankedQuick(p,113+i,'Lucario',E.decks.balanced,'own',E.CURRENT_BALANCE,'adaptive-v1'),q=E.rankedProfile(p),d=E.rankedDelta(q.rating,q.trophies,g.ranked.opponent.rating,i%2);
 g.winner=i%2;g.score=i%2?[0,2]:[2,0];assert(E.recordRanked(p,g));assert.equal(q.trophies,d.trophies);assert.equal(q.rating,d.rating);assert.equal(q.history[0].matchmaker,'adaptive-v1');assert(!E.recordRanked(p,g));records++;}
let p=profile(1);p.ranked.history=[null,{style:9,winner:0},{style:2,winner:4},'bad'];assert(E.rankedOpponentAdaptive(p,14).style>=0);
for(let s of [0,1,2,3,4]){let p=profile(s);p.ranked.history=Array.from({length:20},(_,i)=>({style:s,winner:1}));let a=E.rankedOpponentAdaptive(p,713);p.ranked.history=Array.from({length:20},(_,i)=>({style:s,winner:0}));let b=E.rankedOpponentAdaptive(p,713);assert(b.style>=a.style)}
let g=E.newRankedQuick(E.profile(),15,'Lucario',E.decks.balanced,'own',E.CURRENT_BALANCE,'adaptive-v1');g.statsTrace={id:'a',mode:'ranked',hero:'Lucario',deck:E.decks.balanced,complete:true,rounds:[{r:1,win:0,team:[['Lucario',0]]}]};g.winner=0;g.score=[2,0];assert.equal(S.record(g).matchmaker,'adaptive-v1');delete g.ranked.matchmaker;assert.deepEqual(S.record(g,10),RS.record(g,10));
console.log({profiles,legacy,modern,oldMatches,rounds,records,malformedHistory:true});

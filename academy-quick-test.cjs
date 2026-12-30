const E=require('./engine.js'),assert=require('node:assert/strict');
let results=[];
for(let i=0;i<E.academyLessons.length;i++){
 const l=E.academyLessons[i],ref=JSON.stringify(l);let wins=[0,0],losses=[0,0];
 for(let j=0;j<2;j++){
  const t=E.academyBattle(i,j);assert(t.out.frames.length>1);assert.equal(t.out.win,j===l.correct?0:1);assert.equal(JSON.stringify(l),ref);
  for(let k=1;k<=256;k++){let b=E.battle(t.teams,(Math.imul(k,0x71ac26f)^0xab3108f1)>>>0,false);wins[j]+=b.win===0?1:0;losses[j]+=b.win===1?1:0}
 }
 assert(wins[l.correct]>=200&&losses[1-l.correct]>=200);
 results.push({title:l.title,correct:l.correct,wins,losses});
}
assert.equal(E.academyBattle(-1,0),null);assert.equal(E.academyBattle(0,5),null);
let p=E.profile(),scratch={academy:{index:0},winner:0};assert(!E.recordMatch(p,scratch));assert.equal(p.matches,0);
let quick=E.fresh('Lucario','Swampert',17);quick.matchType='quick';E.settle(quick,{win:1});assert.equal(quick.winner,1);assert.equal(quick.round,1);
assert(E.recordMatch(p,quick));assert(!E.recordMatch(p,quick));assert.equal(p.quickMatches,1);assert.equal(p.matches,0);assert.equal(p.history[0].format,'quick');
quick=E.fresh('Lucario','Swampert',18);quick.matchType='quick';for(let i=0;i<3;i++){E.settle(quick,{win:-1});if(i<2){assert.equal(quick.winner,null);assert(E.nextRound(quick))}}assert.equal(quick.winner,-1);
let classic=E.fresh('Lucario','Swampert',19);E.settle(classic,{win:0});assert.equal(classic.winner,null);E.nextRound(classic);E.settle(classic,{win:0});assert.equal(classic.winner,null);E.nextRound(classic);E.settle(classic,{win:0});assert.equal(classic.winner,0);assert(E.recordMatch(p,classic));assert.equal(p.wins,1);
let c=E.newCup(42,'Lucario',E.decks.balanced,0),g=E.cupGame(c);E.settle(g,{win:0});assert.equal(g.winner,null);
console.log('PASS '+(E.academyLessons.length*512)+' lesson simulations, quick/classic/scoring/profile/Cup isolation',JSON.stringify(results));

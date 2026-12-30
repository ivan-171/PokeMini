const E=require('./engine.js'),old=require('./engine-v82-reference.js'),assert=require('node:assert/strict');
assert.equal(E.randomDeckPool.length,476);
const used=new Set;for(let i=0;i<4000;i++){let seed=(Math.imul(i+1,17431)^0x81b3ff96)>>>0,d=E.randomDeck(seed);assert(E.validDeck(d));assert.deepEqual(d,E.randomDeck(seed));used.add(d.join(','));let front=d.filter(n=>E.units[n].range===1).length;assert(front>=2&&front<=3);assert(d.some(n=>E.units[n].range===1&&E.units[n].hp>=25));assert(d.some(n=>E.units[n].cost===2));let cost=d.reduce((v,n)=>v+E.units[n].cost,0);assert(cost>=13&&cost<=16)}
assert(used.size>450);
let profile=E.profile(),deck=E.decks.elemental.slice(),pre=JSON.stringify(deck),g=E.newRankedQuick(profile,123,'Gardevoir',deck,'random');assert.notDeepEqual(g.teams[0].deck,deck);assert.equal(JSON.stringify(deck),pre);assert.equal(g.ranked.source,'random');assert(E.matchLimits(g).wins===2&&E.matchLimits(g).limit===5);assert.deepEqual(E.newRankedQuick(profile,123,'Gardevoir',deck,'own').teams[0].deck,deck);assert.equal(E.newRankedQuick(profile,123,'bad',deck,'random'),null);
let seen=0;
function allSequences(n,fn,t=[]){if(t.length===n)return fn(t);for(let w of [-1,0,1])allSequences(n,fn,[...t,w])}
allSequences(5,wins=>{let p=E.profile(),g=E.newRankedQuick(p,321,'Lucario',deck,'own'),n=0;for(let w of wins){if(g.winner!==null)break;assert.equal(E.settle(g,{win:w}),true);n++;if(g.winner===null)assert(E.nextRound(g))}assert.notEqual(g.winner,null);assert(n<=5);assert(Math.max(...g.score)<=2);assert(n>=2||g.score[0]===0&&g.score[1]===0);assert.equal(g.winner,g.score[0]===g.score[1]?-1:g.score[0]>g.score[1]?0:1);assert(E.recordRanked(p,g));assert(!E.recordRanked(p,g));assert(!E.recordMatch(p,g));assert.equal(p.ranked.matches,1);assert.equal(p.matches,0);seen++});
let preserved=0;for(let type of ['classic','quick','budget','cup','ranked','daily','league'])for(let i=0;i<300;i++){
 let g=old.fresh('Lucario','Swampert',i+1,old.decks.balanced,old.decks.assault);g.matchType=type==='quick'?'quick':type==='budget'?'budget':'classic';if(type==='cup')g.cup={id:'legacy',stage:0};if(type==='ranked')g=old.newRanked(old.profile(),i+1,'Lucario',old.decks.balanced);if(type==='daily')g=old.newDaily('2026-12-30');if(type==='league')g.league={id:'legacy',week:0};if(type==='budget')old.initBudgetGame(g);
 let h=JSON.parse(JSON.stringify(g)),r=old.rng(i+539);
 for(let j=0;j<9&&g.winner===null;j++){let w=Math.floor(r()*3)-1;old.settle(g,{win:w});E.settle(h,{win:w});assert.equal(g.winner,h.winner);assert.deepEqual(g.score,h.score);if(g.winner===null){old.nextRound(g);E.nextRound(h)}}
 assert.deepEqual(g,h);preserved++
}
console.log(JSON.stringify({legalRandomDecks:E.randomDeckPool.length,uniqueSampled:used.size,bo3Sequences:seen,preservedLegacyMatches:preserved},null,2))

const E=require('./engine.js'),assert=require('node:assert/strict');
const repeats=+process.argv[2]||120,base=+process.argv[3]||2991259939;
function player(g,policy,prev,seed){
 let p=g.teams[0];
 if(policy===0){const r=E.rng(seed);let n=0;while(n++<5){let candidates=p.offers.filter(n=>E.canBuy(p,n));if(!candidates.length)break;E.buy(p,candidates[Math.floor(r()*candidates.length)])}if(r()<.7)E.arrangeTeam(p)}
 else if(policy===1){for(let j=0;j<8;j++){let a=E.tacticalAdvice(p);if(!a.name||!E.buy(p,a.name))break}E.arrangeTeam(p)}
 else E.rankedAI(p,prev,3,seed)
}
function play(g,policy){
 let prevR=null,prevP=null;
 while(g.winner===null){let seed=(g.seed+g.round*191)>>>0||1;player(g,policy,prevR,(seed^0x271fee7b)>>>0);E.rankedAI(g.teams[1],prevP,g.ranked.opponent.style,seed);prevR=E.clone(g.teams[1]);prevP=E.clone(g.teams[0]);let out=E.battle(g.teams,(g.seed+g.round*1237)>>>0,false);E.settle(g,out);if(g.winner===null)E.nextRound(g)}
 assert(g.round<=E.matchLimits(g).limit)
}
let samples=[];
for(let policy=0;policy<3;policy++)for(let style=0;style<5;style++)for(let src of ['own','random']){
 let quick={wins:0,losses:0,draws:0,rounds:0},old={wins:0,losses:0,draws:0,rounds:0},paired=[];
 for(let i=0;i<repeats;i++){
  let seed=(Math.imul(i+1,0x71a1b289)^base)>>>0,p=E.profile(),g=E.newRankedQuick(p,seed,E.heroes[i%3],Object.values(E.decks)[i%4],src);g.ranked.opponent.style=style;
  let h=E.clone(g);delete h.ranked.format;delete h.ranked.source;delete h.ranked.ready;
  play(g,policy);play(h,policy);for(let [z,x] of [[quick,g],[old,h]]){z.rounds+=x.round;if(x.winner===0)z.wins++;else if(x.winner===1)z.losses++;else z.draws++}
  paired.push(g.winner===0?1:g.winner===1?0:.5)
 }
 samples.push({policy,style,source:src,quick,classic:old,count:repeats});console.error(policy,style,src,quick.wins,old.wins)
}
let journeys=[];
for(let policy=0;policy<3;policy++)for(let src of ['own','random'])for(let i=0;i<12;i++){
 let p=E.profile(),levels=[0,0,0,0,0];for(let j=0;j<50;j++){let seed=(Math.imul(i+1,31337)^Math.imul(j+1,17771)^base)>>>0,g=E.newRankedQuick(p,seed,E.heroes[i%3],Object.values(E.decks)[i%4],src);levels[g.ranked.opponent.style]++;play(g,policy);assert(E.recordRanked(p,g));assert(!E.recordRanked(p,g))}
 journeys.push({policy,source:src,i,levels,best:p.ranked.bestTrophies,final:p.ranked.trophies,rating:p.ranked.rating,wins:p.ranked.wins,losses:p.ranked.losses,draws:p.ranked.draws});console.error('journey',policy,src,i,p.ranked.trophies,p.ranked.wins)
}
console.log(JSON.stringify({repeats,base,sampleMatches:repeats*3*5*2*2,journeyMatches:3*2*12*50,samples,journeys},null,2))

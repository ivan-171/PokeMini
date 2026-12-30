const E=require('./engine.js'),assert=require('node:assert/strict');
const repeats=+process.argv[2]||80,base=+process.argv[3]||19987221;
function playerBuy(g,policy,prev,seed){
 let p=g.teams[0];
 if(policy===0){const r=E.rng(seed);let n=0;while(n++<5){let candidates=p.offers.filter(n=>E.canBuy(p,n));if(!candidates.length)break;E.buy(p,candidates[Math.floor(r()*candidates.length)])}if(r()<.7)E.arrangeTeam(p)}
 else if(policy===1){const tried=new Set();while(p.energy>0){let a=E.tacticalAdvice(p);if(!a.name||tried.has(a.name)&&!p.offers.includes(a.name)||!E.buy(p,a.name))break;tried.add(a.name)}E.arrangeTeam(p)}
 else E.rankedAI(p,prev,3,seed)
}
function play(g,policy){
 let prevR=null,prevP=null;
 while(g.winner===null){let seed=(g.seed+g.round*191)>>>0||1;playerBuy(g,policy,prevR,(seed^0x271fee7b)>>>0);E.rankedAI(g.teams[1],prevP,g.ranked.opponent.style,seed);prevR=E.clone(g.teams[1]);prevP=E.clone(g.teams[0]);let out=E.battle(g.teams,(g.seed+g.round*1237)>>>0,false);E.settle(g,out);if(g.winner===null)E.nextRound(g)}
}
let samples=[];for(let policy=0;policy<3;policy++)for(let style=0;style<5;style++){
 let wins=0,draws=0,losses=0;for(let i=0;i<repeats;i++){let seed=(Math.imul(i+1,0x71a1b289)^base)>>>0,p=E.profile(),g=E.newRanked(p,seed,E.heroes[i%3],Object.values(E.decks)[i%4]);g.ranked.opponent.style=style;play(g,policy);if(g.winner===0)wins++;else if(g.winner===1)losses++;else draws++}
 samples.push({policy,style,wins,losses,draws,count:repeats});console.error('style',policy,style,wins+'/'+repeats)
}
let journeys=[];
for(let policy=0;policy<3;policy++)for(let i=0;i<12;i++){
 let p=E.profile(),records=[],levels=[0,0,0,0,0];for(let j=0;j<50;j++){let seed=(Math.imul(i+1,31337)^Math.imul(j+1,17771)^base)>>>0,g=E.newRanked(p,seed,E.heroes[i%3],Object.values(E.decks)[i%4]);levels[g.ranked.opponent.style]++;play(g,policy);assert(E.recordRanked(p,g));assert(!E.recordRanked(p,g));records.push({t:p.ranked.trophies,r:p.ranked.rating,w:g.winner})}
 journeys.push({policy,i,levels,best:p.ranked.bestTrophies,final:p.ranked.trophies,rating:p.ranked.rating,wins:p.ranked.wins,losses:p.ranked.losses,draws:p.ranked.draws,records});console.error('journey',policy,i,p.ranked.trophies,p.ranked.rating,p.ranked.wins)
}
console.log(JSON.stringify({repeats,base,samples,journeys},null,2))

const E=require('./engine'),a=require('assert/strict'),S=require('./stats122'),L=require('./engine-v123-reference');
function play(g,style){let prev=null;
 while(g.winner===null){let p=g.teams[0];for(let i=0;i<8;i++){const choice=E.tacticalAdvice(p);if(!choice.name||!E.buy(p,choice.name))break}E.arrangeTeam(p);E.rankedAI(g.teams[1],prev,style,g.seed+g.round*191);prev=E.clone(p);const out=E.battle(g.teams,g.seed+g.round*1237,false);S.round(g,out);E.settle(g,out);if(g.winner===null)E.nextRound(g)}
 a(g.round<=E.matchLimits(g).limit);const dto=S.record(g);a.equal(dto.balanceVersion,E.BALANCE);a(dto.complete);return g;
}
let total=0,cups=0,leagueFixtures=0;
for(let seed=200100;seed<200106;seed++){
 let p=E.profile(),q=E.rankedProfile(p);
 // Preserve existing rank and show normal delta unchanged.
 q.rating=1040;q.trophies=275;q.bestTrophies=275;
 for(let i=0;i<20;i++){let g=E.newRankedQuick(p,seed*71+i,E.heroes[i%3],Object.values(E.decks)[i%4],i%2?'own':'random',E.BALANCE);
  let before={rating:q.rating,trophies:q.trophies};play(g,g.ranked.opponent.style);const expect=L.rankedDelta(before.rating,before.trophies,g.ranked.opponent.rating,g.winner);
  a(E.recordRanked(p,g));a.equal(q.rating,expect.rating);a.equal(q.trophies,expect.trophies);a(!E.recordRanked(p,g));total++
 }
 let c=E.newCup(seed,'Lucario',E.decks.balanced,seed%3,E.BALANCE),fights=0;
 while(c.state==='active'){let g=E.cupGame(c);play(g,g.difficulty);a(E.cupRecord(c,g));a(!E.cupRecord(c,g));fights++;a(fights<=7)}cups+=fights;
 let l=E.leagueNew(p,seed,'Lucario',E.decks.balanced,seed%3,E.BALANCE);
 while(l.state==='active'){let g=E.leagueGame(l);play(g,g.league.style);a(E.leagueRecord(p,g));a(!E.leagueRecord(p,g))}
 a.equal(l.week,9);a.equal(l.results.reduce((x,y)=>x+y.fixtures.length,0),45);a(E.leagueTable(l).every(x=>x.played===9));leagueFixtures+=45;
}
console.log({quick:total,cupFights:cups,leagueFixtures,eloFormulaUnchanged:true,duplicateScores:0})

const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('node:fs');
let matches=0,rounds=0,draws=0,ties=0;
for(let level=0;level<3;level++)for(let seed=0;seed<12;seed++){
 const p=E.profile(),r=E.rankedProfile(p);r.rating=1040;r.trophies=100;
 const c=E.leagueNew(p,765721+seed+level*1000,E.heroes[seed%3],Object.values(E.decks)[seed%4],level,E.CURRENT_BALANCE);
 const pairs=new Set(),rivals=new Set();
 for(let w=0;w<9;w++){
   let g=E.leagueGame(c);A.equal(g.league.week,w);A(!rivals.has(g.league.rival));rivals.add(g.league.rival);
   A.equal(g.league.style,c.teams[g.league.rival].style);A.equal(g.league.rivalRating,c.teams[g.league.rival].rating);
   let prev0=null,prev1=null;while(g.winner===null){let s=(g.seed+g.round*191)>>>0||1;E.rankedAI(g.teams[0],prev1,seed%5,(s^0xf01aac2)>>>0);E.rankedAI(g.teams[1],prev0,g.league.style,s);prev0=E.clone(g.teams[0]);prev1=E.clone(g.teams[1]);E.settle(g,E.battle(g.teams,(g.seed+g.round*1237)>>>0,false));rounds++;if(g.winner===null)E.nextRound(g)}
   if(g.winner===-1)draws++;
   g=JSON.parse(JSON.stringify(g));A(E.leagueRecord(p,g));let saved=JSON.stringify(p);A(!E.leagueRecord(p,g));A.equal(JSON.stringify(p),saved);
   const table=E.leagueTable(c);A(table.every(t=>t.played===w+1));A.equal(table.reduce((a,t)=>a+t.diff,0),0);
   for(const f of c.results[w].fixtures){const k=[f.a,f.b].sort().join(':');A(!pairs.has(k));pairs.add(k);matches++;}
   A.equal(p.ranked.rating,1040);A.equal(p.ranked.trophies,100);
   for(let i=1;i<table.length;i++){const a=table[i-1],b=table[i];if(a.points===b.points&&a.diff===b.diff&&a.for===b.for){A.equal(a.place,b.place);ties++;}else A.equal(b.place,i+1)}
 }
 A.equal(c.state,'complete');A.equal(p.league.played,9);A.equal(pairs.size,45);A.equal(p.league.hall.length,1);A.equal(E.leagueGame(c),null);A(E.leagueNew(p,seed,'Lucario',E.decks.balanced,level,E.CURRENT_BALANCE));
}
const h=fs.readFileSync('template.html','utf8');
A(h.includes("leagueShowDay(index)"));A(h.includes("leagueWeek=index;leagueTab='schedule'"));A(h.includes("if(c?.state==='complete'){leagueWeek=null;leagueTab='table';leaguePage()}else leagueShowDay(index)"));A(h.includes('Campeón compartido'));A(h.includes('Hasta 3 victorias o 9 rondas'));
console.log({seasons:36,fixtures:matches,playerRounds:rounds,playerDraws:draws,tiedPositions:ties,rankPreserved:true});

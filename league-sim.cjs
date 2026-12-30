const E=require('./engine.js'),assert=require('node:assert/strict');
const count=+process.argv[2]||24,base=+process.argv[3]||719120287;
function play(g,policy){
 let prevR=null,prevP=null;
 while(g.winner===null){let s=(g.seed+g.round*191)>>>0||1,p=g.teams[0];if(policy===0){let r=E.rng(s^0x872a),n=0;while(n++<5){let t=p.offers.filter(n=>E.canBuy(p,n));if(!t.length)break;E.buy(p,t[Math.floor(r()*t.length)])}E.arrangeTeam(p)}else if(policy===1){let n=0;while(n++<8){let a=E.tacticalAdvice(p);if(!a.name||!E.buy(p,a.name))break}E.arrangeTeam(p)}else E.rankedAI(p,prevR,3,(s^0x819fd3)>>>0);
 E.rankedAI(g.teams[1],prevP,g.league.style,s);prevR=E.clone(g.teams[1]);prevP=E.clone(g.teams[0]);E.settle(g,E.battle(g.teams,(g.seed+g.round*1237)>>>0,false));if(g.winner===null)E.nextRound(g)
 }
}
let results=[];
for(let level=0;level<3;level++)for(let policy=0;policy<3;policy++){
 let pos=Array(10).fill(0),win=0,points=0,elo=0,titles=0,shared=0;
 for(let i=0;i<count;i++){
 let p=E.profile(),seed=(Math.imul(i+1,17431)^base)>>>0,c=E.leagueNew(p,seed,E.heroes[i%3],Object.values(E.decks)[i%4],level);
 while(c.state==='active'){let g=E.leagueGame(c);play(g,policy);assert(E.leagueRecord(p,g));assert(!E.leagueRecord(p,g));let table=E.leagueTable(c);assert(table.every(x=>x.played===c.week));assert.equal(table.reduce((a,x)=>a+x.diff,0),0)}
 let h=p.league.hall[0];pos[h.place-1]++;win+=p.league.wins;points+=h.points;elo+=h.rating;if(h.place===1)titles++;if(h.shared)shared++;
 }
 results.push({level,policy,count,titles,shared,pos,meanWins:win/count,meanPoints:points/count,meanElo:elo/count});console.error(level,policy,titles+'/'+count,win/count,points/count)
}
console.log(JSON.stringify({base,count,seasons:count*9,matches:count*9*45,results},null,2))

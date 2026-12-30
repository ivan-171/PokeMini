const E=require('./engine.js'),assert=require('node:assert/strict');
const calendar=E.leagueCalendar(),all=new Set(),rivals=new Set();assert.equal(calendar.length,9);
for(let week of calendar){assert.equal(week.length,5);assert.equal(new Set(week.flat()).size,10);for(let z of week){let key=z.slice().sort((a,b)=>a-b).join(':');assert(!all.has(key));all.add(key);if(z.includes(0))rivals.add(z.find(x=>x!==0))}}
assert.equal(all.size,45);assert.equal(rivals.size,9);
let p=E.profile(),c=E.leagueNew(p,123,'Lucario',E.decks.balanced,1);assert(c);assert.equal(E.leagueNew(p,234,'Swampert',E.decks.assault,0),null);
let names=new Set(c.teams.map(x=>x.name));assert.equal(names.size,10);let initial=c.teams.map(x=>x.rating),seen=new Set();
for(let i=0;i<9;i++){
 let g=E.leagueGame(c);assert.equal(g.league.week,i);assert(!seen.has(g.league.rival));seen.add(g.league.rival);assert.equal(g.league.playerRating,p.league.rating);assert(!E.leagueRecord(p,g));
 g.score=i%3===0?[3,0]:i%3===1?[1,3]:[2,2];g.winner=i%3===0?0:i%3===1?1:-1;assert(E.leagueRecord(p,g));assert(!E.leagueRecord(p,g));assert(!E.recordMatch(p,g));assert.equal(p.matches,0);
 let rows=E.leagueTable(c);assert.equal(rows.reduce((a,x)=>a+x.played,0),(i+1)*10);assert.equal(rows.reduce((a,x)=>a+x.diff,0),0);assert(rows.every(x=>x.played===i+1));assert.equal(c.results[i].fixtures.length,5);assert.equal(c.results[i].fixtures.flatMap(x=>[x.a,x.b]).length,10);
 let fixtures=c.results.flatMap(x=>x.fixtures);assert.equal(new Set(fixtures.map(x=>[x.a,x.b].sort((a,b)=>a-b).join(':'))).size,(i+1)*5);assert.equal(rows.reduce((a,x)=>a+x.wins,0),rows.reduce((a,x)=>a+x.losses,0));
 p=JSON.parse(JSON.stringify(p));c=p.league.current
}
assert.equal(c.state,'complete');assert.equal(p.league.seasons,1);assert.equal(p.league.played,9);assert.equal(p.league.wins,3);assert.equal(p.league.losses,3);assert.equal(p.league.draws,3);assert.equal(E.leagueGame(c),null);assert.equal(p.league.hall.length,1);assert.equal(p.league.rating,c.teams[0].rating);assert.equal(c.teams.reduce((s,x)=>s+x.rating,0),initial.reduce((s,x)=>s+x,0));assert(E.leagueNew(p,456,'Gardevoir',E.decks.elemental,2));assert.equal(p.league.current.teams[0].rating,p.league.rating);
console.log('PASS 45 unique fixtures, 9 opponents, 5 matches per week; standings, Elo conservation, duplicate guard, serialization and next season');

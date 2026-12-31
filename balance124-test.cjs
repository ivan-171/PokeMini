const E=require('./engine'),L=require('./engine-v123-reference'),C=require('./engine-candidate123t0'),S=require('./stats122'),a=require('assert/strict'),fs=require('fs');
const strip=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='balanceVersion'?undefined:v));
const decks=Object.values(E.decks);let matches=0,rounds=0,buys=0;
function play(seed,level,modern){
 let e=modern?C:L,hero=E.heroes[seed%3],op=E.heroes[(seed+1)%3],d=decks[seed%4],od=decks[(seed+1)%4],g=E.fresh(hero,op,seed,d,od),ref=e.fresh(hero,op,seed,d,od);
 g.ranked={format:'bo3'};ref.ranked={format:'bo3'};if(modern)E.enableBalance(g);let prev=[null,null],rprev=[null,null];
 for(let i=1;i<=5;i++){
  for(let side=0;side<2;side++){
   const l=side===0?level:seed%5,r=seed+i*719+side*123;
   E.rankedAI(g.teams[side],prev[1-side],l,r);e.rankedAI(ref.teams[side],rprev[1-side],l,r);
   a.deepEqual(strip(g.teams[side]),ref.teams[side]);
  }
  prev=g.teams.map(x=>E.clone(x));rprev=ref.teams.map(x=>e.clone(x));
  const result=E.battle(g.teams,seed+i*1237,seed%8===0),r=e.battle(ref.teams,seed+i*1237,seed%8===0);a.deepEqual(result,r);S.round(g,result);E.settle(g,result);e.settle(ref,r);rounds++;
  const saved=JSON.parse(JSON.stringify(g));a.deepEqual(saved,g);g=saved;
  a.equal(E.nextRound(g),e.nextRound(ref));if(g.phase!=='prep')break;
 }
 a.equal(g.winner,ref.winner);a.deepEqual(g.score,ref.score);a.equal(S.record(g).balanceVersion,modern?E.BALANCE:'legacy');matches++;
}
for(let seed=173000;seed<173120;seed++)for(let level=0;level<5;level++)for(let modern of [false,true])play(seed,level,modern);
let g=E.fresh('Lucario','Gardevoir',42,E.decks.balanced,E.decks.control);
let old=E.clone(g);a.equal(E.price(g.teams[0],'Magneton'),2);E.enableBalance(g);a.equal(g.balanceVersion,E.BALANCE);
for(let n of E.minis){
 for(let modern of [false,true]){
 let game=E.fresh('Lucario','Gardevoir',73,[n,...E.minis.filter(x=>x!==n).slice(0,4)],E.decks.control);
 if(modern)E.enableBalance(game);let p=game.teams[0];p.energy=12;p.offers=[n];let old=p.energy;a(E.buy(p,n));a.equal(old-p.energy,E.units[n].cost);buys++;
 for(let i=1;i<=2;i++){p.offers=[n];old=p.energy;a(E.buy(p,n));a.equal(old-p.energy,modern?1:E.units[n].cost);const stats=E.unitStats(n,i,p);a.equal(stats.hp,E.units[n].hp+i*(modern?8:5));a.equal(stats.atk,E.units[n].atk+i*(modern?2:1));buys++}
 p.offers=[n];a(!E.canBuy(p,n));
 }
}
let m=E.clone(old);m.teams[0].energy=5;a.equal(E.enableBalance(m).balanceVersion,undefined);m=E.clone(old);m.round=2;a.equal(E.enableBalance(m).balanceVersion,undefined);
let p=E.profile();const ranked=E.newRankedQuick(p,1,'Lucario',E.decks.balanced,'own',E.BALANCE);a.equal(ranked.balanceVersion,E.BALANCE);a.equal(E.newRankedQuick(p,1,'Lucario',E.decks.balanced,'random').balanceVersion,undefined);
for(let modern of [false,true]){
 let c=E.newCup(72,'Lucario',E.decks.balanced,1,modern?E.BALANCE:undefined),q=E.profile(),l=E.leagueNew(q,73,'Lucario',E.decks.balanced,1,modern?E.BALANCE:undefined);
 for(let stage=0;stage<5;stage++){c.stage=stage;let game=E.cupGame(c);a.equal(game.balanceVersion,modern?E.BALANCE:undefined)}
 for(let week=0;week<9;week++){l.week=week;let game=E.leagueGame(l);a.equal(game.balanceVersion,modern?E.BALANCE:undefined);const pair=l.calendar[week].find(x=>!x.includes(0));const fixture=E.leagueSimFixture(l,...pair);a(fixture.score.every(x=>Number.isInteger(x)&&x>=0&&x<=3));}
}
for(let date of ['2026-12-30','2026-12-31','2027-01-01']){const d=E.newDaily(date);a.equal(E.enableBalance(d).balanceVersion,undefined);a.deepEqual(d,L.newDaily(date))}
for(let i=0;i<E.academyLessons.length;i++)for(let j=0;j<2;j++)a.deepEqual(E.academyBattle(i,j),L.academyBattle(i,j))
let b=E.clone(old);E.initBudgetGame(b);a.equal(E.enableBalance(b).balanceVersion,undefined);
console.log({matches,rounds,buys,legacyCandidateExact:true,seasons:28,legacyDailyAcademy:true});

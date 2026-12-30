const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const s=fs.readFileSync('template.html','utf8'),c=vm.createContext({E});
vm.runInContext(s.slice(s.indexOf('function firstBattleStep'),s.indexOf('let firstGuideDismissed')),c);
let count=0,placement=0,finish=0;
for(let seed=1;seed<=1000;seed++){
 const p=E.profile(),g=E.newRankedQuick(p,seed,E.heroes[seed%3],E.decks.balanced,seed%2?'own':'random'),team=g.teams[0],rank=E.rankedProfile(p);
 const before=JSON.stringify(g);let guide=c.firstBattleStep(g,team,rank,null,false);a.equal(guide.step,1);a.equal(JSON.stringify(g),before);a.equal(c.firstBattleStep(g,team,rank,null,true),null);
 const name=team.offers.find(n=>E.canBuy(team,n));a(E.buy(team,name));guide=c.firstBattleStep(g,team,rank,name,false);a.equal(guide.step,2);placement++;
 const u=team.team.find(x=>x.name===name);a(E.move(team,name,(u.x+1)%5,u.y));
 while(team.offers.some(n=>E.canBuy(team,n)))a(E.buy(team,team.offers.find(n=>E.canBuy(team,n))));
 guide=c.firstBattleStep(g,team,rank,null,false);a.equal(guide.step,3);finish++;
 a.equal(c.firstBattleStep(g,team,{matches:1},null,false),null);
 a.equal(c.firstBattleStep({...g,round:2},team,rank,null,false),null);
 a.equal(c.firstBattleStep({...g,ranked:null},team,rank,null,false),null);
 a.equal(c.firstBattleStep({...g,active:1},team,rank,null,false),null);
 count++
}
a(s.includes("writeStore('pokemini-first-guide-v120','off')"));
a(!fs.readFileSync('preview-120.html','utf8').includes("'pokemini-"));
console.log('PASS',count,'first match paths,',placement,'placement hints,',finish,'combat-ready hints; veteran and dismiss gates');

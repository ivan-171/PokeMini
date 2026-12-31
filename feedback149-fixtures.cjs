const E=require('./engine'),fs=require('fs');
const {examples}=JSON.parse(fs.readFileSync('feedback149-baseline.json','utf8'));
const fixtures={};
for(const [key,e] of Object.entries(examples)){
 const seed=e.seed,g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+301));E.enableBalance(g,E.CURRENT_BALANCE);
 g.teams.forEach((v,i)=>{v.energy=12;E.rankedAI(v,null,seed%5,seed*71+i)});
 const b=E.battle(g.teams,seed*915,true),s=E.battleScene(b.frames,e.frame);
 if(s.before.find(x=>x.uid===e.uid)?.hp!==e.before||s.after.find(x=>x.uid===e.uid)?.hp!==e.after)throw Error(key);
 g.matchType='classic';g.mode='ai';g.difficulty=1;g.rival='Prueba aislada 14.9';g.arena='stone';E.settle(g,b);
 fixtures[key]={...e,g};
}
fs.writeFileSync('feedback149-fixtures.json',JSON.stringify(fixtures));

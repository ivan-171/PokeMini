const E=require('./engine'),vm=require('vm'),fs=require('fs');const t=fs.readFileSync('template.html','utf8'),c=vm.createContext({E});vm.runInContext(t.slice(t.indexOf('function controlCue'),t.indexOf('function board(')),c);
let best=null;
for(let seed=1;seed<=300;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+301));E.enableBalance(g,E.CURRENT_BALANCE);
 g.teams.forEach((v,i)=>{v.energy=12;E.rankedAI(v,null,seed%5,seed*71+i);const m=v.team.filter(u=>E.units[u.name].cost>0).sort((a,b)=>E.units[b.name].hp-E.units[a.name].hp)[0];if(m)m.star=2});
 const b=E.battle(g.teams,seed*915,true);
 for(let i=1;i<b.frames.length;i++){const s=E.battleScene(b.frames,i),f=c.impactFeedback(s,[],s.cues.map((_,j)=>j)),units=s.after.filter(x=>x.hp>0||s.events.some(ev=>ev.from===x.uid||ev.to===x.uid)),by=new Map(units.map(x=>[x.uid,x]));
 const targets=[...f.entries()].map(([id,e])=>({u:by.get(id),e})).filter(x=>x.u);const ko=targets.filter(x=>x.e.ko&&x.e.net<=-10),star=targets.filter(x=>x.u.star===2);
 if(!ko.length||!star.length)continue;
 const score=targets.length*10+ko.length*10+star.length*10;
 if(!best||score>best.score)best={seed,i,score,targets:targets.map(x=>[x.u.name,x.u.side,x.u.x,x.u.y,x.u.star,x.e.net,x.e.control,x.e.ko]),g,b};}
}
const {seed,i,score,targets,g,b}=best;g.matchType='classic';g.mode='ai';g.difficulty=1;g.rival='Prueba aislada ★2';g.arena='stone';E.settle(g,b);
fs.writeFileSync('feedback148-star-fixture.json',JSON.stringify({seed,i,score,targets,g}));console.log({seed,i,targets});

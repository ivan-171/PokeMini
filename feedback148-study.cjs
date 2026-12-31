const E=require('./engine'),vm=require('vm'),fs=require('fs'),a=require('assert/strict');
const t=fs.readFileSync('template.html','utf8'),c=vm.createContext({E});
vm.runInContext(t.slice(t.indexOf('function controlCue'),t.indexOf('function board(')),c);
const n={battles:0,turns:0,impactTargets:0,ko:0,control:0,heal:0,mixed:0,multiTargets:0,controlPlusStar:0,adjacentTargets:0,stackedAdjacentTargets:0,adjacentKoTargets:0,koBadgeShouldShowLoss:0};
let best=[];
for(let seed=1;seed<=900;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+301));E.enableBalance(g,E.CURRENT_BALANCE);
 g.teams.forEach((v,i)=>{v.energy=12;E.rankedAI(v,null,seed%5,seed*71+i)});
 const b=E.battle(g.teams,seed*915,true);n.battles++;
 for(let i=1;i<b.frames.length;i++){n.turns++;
  const s=E.battleScene(b.frames,i),f=c.impactFeedback(s,[],s.cues.map((_,j)=>j)),units=s.after.filter(x=>x.hp>0||s.events.some(ev=>ev.from===x.uid||ev.to===x.uid)),by=new Map(units.map(x=>[x.uid,x]));
  let targets=[...f.entries()].map(([id,e])=>({u:by.get(id),e})).filter(x=>x.u);n.impactTargets+=targets.length;if(targets.length>1)n.multiTargets++;
  for(let {u,e} of targets){n.ko+=e.ko;n.control+=e.control;n.heal+=e.heals>0;n.mixed+=e.heals>0&&e.hits>0;n.controlPlusStar+=e.control&&(u.star>0||E.units[u.name].cost===0);n.koBadgeShouldShowLoss+=e.ko&&e.net<0;}
  let adj=0,stack=0,koAdj=0;
  for(let j=0;j<targets.length;j++)for(let k=j+1;k<targets.length;k++){let a=targets[j].u,b=targets[k].u;if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1){adj++;if(a.y===b.y)stack++;if(targets[j].e.ko||targets[k].e.ko)koAdj++}}
  n.adjacentTargets+=adj;n.stackedAdjacentTargets+=stack;n.adjacentKoTargets+=koAdj;
  let score=targets.length*10+adj*3+stack*4+targets.reduce((z,x)=>z+Number(x.e.ko)*8+Number(x.e.control)*12+Number(x.e.heals>0)*4,0);
  if(targets.length&&best.length<8||score>(best.at(-1)?.score||0)){best.push({seed,i,score,targets:targets.map(x=>[x.u.name,x.u.side,x.u.x,x.u.y,x.u.star,x.e.net,x.e.control,x.e.ko]),g,b});best.sort((a,b)=>b.score-a.score);best=best.slice(0,8)}
 }}
console.log(n);console.log(best.map(x=>({seed:x.seed,i:x.i,score:x.score,targets:x.targets})));
fs.writeFileSync('feedback148-fixtures.json',JSON.stringify(best.slice(0,3).map(({seed,i,score,targets,g,b})=>{g.matchType='classic';g.mode='ai';g.difficulty=1;g.rival='Prueba aislada';g.arena='stone';E.settle(g,b);return {seed,i,score,targets,g}})));

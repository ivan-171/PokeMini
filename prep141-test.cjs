const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const t=fs.readFileSync('template.html','utf8'),html=fs.readFileSync('index.html','utf8');
const budgetChoice=Function('E',t.slice(t.indexOf('function budgetChoice('),t.indexOf('function prepBudget('))+';return budgetChoice;')(E);
const clone=x=>JSON.parse(JSON.stringify(x));
let count=0,dead=0,choices=0,blocked=0,paths=0,done=0;
function fresh(h1='Lucario',h2='Swampert',seed=1){let g=E.fresh(h1,h2,seed);g.mode='local';g.matchType='budget';E.initBudgetGame(g);return g}
for(const hero of E.heroes)for(let mask=0;mask<1<<E.minis.length;mask++){
 const chosen=E.minis.filter((_,i)=>mask&(1<<i)),spent=chosen.reduce((n,x)=>n+E.units[x].cost,0);
 if(chosen.length>4||spent>10)continue;
 let p=fresh(hero,'Swampert',mask+1).teams[0];for(let n of chosen)A(E.budgetAdd(p,n));
 let prior=clone(p),fit=E.budgetRosters.some(z=>chosen.every(n=>z.names.includes(n)));count++;dead+=!fit;
 for(let n of E.minis){
  let x=budgetChoice(p,n),inTeam=chosen.includes(n),raw=E.budgetCanAdd(p,n),valid=raw&&E.budgetRosters.some(z=>z.names.includes(n)&&chosen.every(q=>z.names.includes(q)));
  A.equal(x.allowed,inTeam||valid);A.equal(x.picked,inTeam);A(x.label&&x.reason);choices++;blocked+=raw&&!valid;
  if(inTeam){const q=clone(p);A(E.budgetRemove(q,n));A.equal(q.energy,p.energy+E.units[n].cost)}
  else if(x.allowed){const q=clone(p);A(E.budgetAdd(q,n));A(E.budgetCompletion(q)!==null);if(!E.budgetReady(q))A(E.budgetComplete(q));A(E.budgetReady(q));paths++}
 }
 A.deepEqual(p,prior);
 if(fit&&!E.budgetReady(p)){A(E.budgetComplete(p));A(E.budgetReady(p));done++}
 if(!fit){A(!E.budgetComplete(p));A.deepEqual(p,prior)}
}
// Every final roster reachable in every order; no restriction of legal choices.
function permutations(a){return a.length===0?[[]]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(z=>[x,...z]))}
let orders=0;for(const z of E.budgetRosters)for(const order of permutations(z.names)){let p=fresh().teams[0];for(let n of order){A(budgetChoice(p,n).allowed);A(E.budgetAdd(p,n))}A(E.budgetReady(p));orders++}
let matches=0,rounds=0,draws=0,drawRounds=0;
const profile=E.profile();let rank=E.rankedProfile(profile);rank.rating=1040;rank.trophies=100;
for(let i=0;i<200;i++){
 let g=fresh(E.heroes[i%3],E.heroes[(i+1)%3],i+1234);const r=E.rng(i+555),picks=()=>E.budgetRosters[Math.floor(r()*E.budgetRosters.length)].names;
 for(let p of g.teams){for(let n of picks())A(E.budgetAdd(p,n));E.arrangeTeam(p)}
 while(g.winner===null){
  A.equal(g.active,0);A.equal(g.phase,'prep');g.active=1;g.phase='handoff';g=clone(g);A.equal(g.active,1);g.phase='prep';g=clone(g);
  const a=E.battle(g.teams,g.seed+g.round*1237,false);A(E.settle(g,a));drawRounds+=a.win===-1;A(!E.settle(g,a));rounds++;g=clone(g);
  if(g.winner===null){let prior=clone(g.teams);A(E.nextRound(g));A.deepEqual(g.teams,prior)} 
 }
 matches++;draws+=g.winner===-1;A(E.recordMatch(profile,g));A(!E.recordMatch(profile,g));
}
let drawsForced=0;for(let style of ['quick','classic','budget']){let g=fresh('Lucario','Lucario',10101+drawsForced);g.matchType=style;
 while(g.winner===null){A(E.settle(g,{win:-1}));if(g.winner===null)A(E.nextRound(g))}
 A.equal(g.winner,-1);A.deepEqual(g.score,[0,0]);A.equal(g.round,E.matchLimits(g).limit);A(E.recordMatch(profile,g));A(!E.recordMatch(profile,g));drawsForced++}
A.equal(rank.rating,1040);A.equal(rank.trophies,100);A.equal(profile.budgetLocal,201);
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
function ui(saved){let map=new Map(Object.entries(saved).map(([k,v])=>[k,JSON.stringify(v)])),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 let c=vm.createContext({document:{getElementById:()=>app,querySelector:()=>null},window:{scrollTo(){}},localStorage,console,setTimeout:()=>0,clearTimeout(){},confirm:()=>true});for(let s of scripts)vm.runInContext(s,c);const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n)},disabled:false})}});
 click('custom');click('resume');return {app,click,state:()=>JSON.parse(map.get('pokemini-v1'))};
}
let g=fresh();for(let n of ['Scyther','Greninja','Ampharos'])A(E.budgetAdd(g.teams[0],n));
let u=ui({'pokemini-v1':g});A(u.app.innerHTML.includes('Quita una ficha'));A.deepEqual(u.state(),g);u.click('budgetPick','Ampharos');let two=u.state();u.click('budgetPick','Ampharos');A.deepEqual(u.state(),two);u.click('budgetComplete');A(E.budgetReady(u.state().teams[0]));u.click('fight');let hand=u.state();A.equal(hand.phase,'handoff');A(!u.app.innerHTML.includes('Tablero 5 por 6'));u=ui({'pokemini-v1':hand});A.equal(u.state().phase,'handoff');u.click('handoff');A.equal(u.state().active,1);A.equal(u.state().phase,'prep');A(u.app.innerHTML.includes('JUGADOR 2 · 10 CRISTALES'));A(!u.app.innerHTML.includes('aria-label="Lucario"'));A.deepEqual(u.state().teams[0],hand.teams[0]);
console.log({counts:count,dead,choices,blocked,paths,done,orders,matches,rounds,draws,drawRounds,drawsForced,legacyDeadEndRecovered:true,rankPreserved:true});

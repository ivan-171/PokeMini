const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),E=require('./engine');
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const map=new Map(),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(d){this.modal=d}},doc={getElementById:()=>app,querySelector:()=>null,createElement:()=>({innerHTML:''})};
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true});
vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1].replace('menu();})();','globalThis.test={learningFacts,verifiedPriorSide,roundLearning,learningHTML,finalReviewHTML};menu();})();'),ctx);
const t=ctx.test,clone=E.clone,coverage={},raw=[];
let cases=0,rounds=0,allLoss=0,koCases=0,both=0,hidden=0,prep=0,simultaneous=0;
for(let seed=1;seed<=1600;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],Math.imul(seed,0x45d9f3b)>>>0,E.randomDeck(seed+702),E.randomDeck(seed+721)),rr=E.rng(seed*39);g.ranked={format:'bo3'};if(seed%4)E.enableBalance(g,seed%2?E.CURRENT_BALANCE:E.BALANCE);
 for(let round=1;round<=5;round++){
 let p=g.teams[0],op=g.teams[1],policy=seed%5,level=(seed>>2)%5;
 if(policy===0){/* leave some money */if(rr()<.4&&p.offers.some(n=>E.canBuy(p,n)))E.buy(p,p.offers.find(n=>E.canBuy(p,n)))}
 else for(let j=0;j<7;j++){let legal=p.offers.filter(n=>E.canBuy(p,n));if(!legal.length)break;let n=policy===1?E.tacticalAdvice(p).name:legal[Math.floor(rr()*legal.length)];if(!n)break;assert(E.buy(p,n));}
 if(policy<3)E.playerFormation(p);else if(policy===3)E.arrangeTeam(p);else{
  let cells=Array.from({length:15},(_,i)=>i);
  for(let u of p.team){let i=cells.splice(Math.floor(rr()*cells.length),1)[0];u.x=i%5;u.y=Math.floor(i/5)}
 }
 E.rankedAI(op,g.previousEnemy||null,level,g.seed+round*191);
 g.previousEnemy=clone(p);
 let out=E.battle(g.teams,g.seed+round*1237,true);E.settle(g,out);const before=JSON.stringify(g),o=out.frames[0].units;
 for(let side of [0,1]){
  const f=t.learningFacts(out,side),start=o.filter(u=>u.side===side);
  assert.equal(f.own,start.length);assert.equal(f.rival,o.length-start.length);assert.equal(f.melee,start.filter(u=>E.units[u.name].range===1).length);
  let min=out.frames.findIndex((fr,i)=>i>0&&fr.units.some(u=>u.side===side&&u.hp===0));
  if(min<0)assert.equal(f.lead,null);else{
   koCases++;assert.equal(f.lead.koFrame,min);assert.equal(f.turn,out.frames[min].t);
   let first=out.frames[min].units.filter(u=>u.side===side&&u.hp===0).map(u=>u.uid).sort();assert.deepEqual([...f.first.map(u=>u.uid)].sort(),first);
   let act=out.frames.slice(0,min+1).some(fr=>fr.events.some(e=>e.from===f.lead.uid&&e.type==='hit'));assert.equal(f.noHit,!act);
   if(out.frames[min].events.some(e=>e.from===f.lead.uid&&e.type==='hit')){simultaneous++;assert(!f.noHit)}
   if(f.stronger){assert(f.stronger.max>f.lead.max);assert(E.units[f.stronger.name].range===1);assert(side===0?f.stronger.y>f.lead.y:f.stronger.y<f.lead.y)}
  }if(side===1)both++;
 }
 assert.equal(t.verifiedPriorSide(g,out).energy,p.energy);
 let damaged=clone(g.previousEnemy);damaged.team[0].x=(damaged.team[0].x+1)%5;assert.equal(t.verifiedPriorSide({...g,previousEnemy:damaged},out),null);
 let a=t.roundLearning(g);assert.equal(!!a,out.win!==0);
 if(a){
  allLoss++;coverage[a.kind]=(coverage[a.kind]||0)+1;
  assert(a.frame>=0&&a.frame<out.frames.length);
  assert(t.learningHTML(g,'round').includes(a.title));assert(t.learningHTML(g,'round').includes('data-n="'+a.frame+'"'));
  if(a.kind==='spend'){assert(p.offers.some(n=>E.canBuy(p,n)&&a.fact.includes(n+' por '+E.price(p,n)+' ✦')))}
  if(a.kind==='numbers')assert(o.filter(u=>u.side===0).length<o.filter(u=>u.side===1).length);
  if(a.kind==='front')assert(o.filter(u=>u.side===0).every(u=>E.units[u.name].range>1));
  assert.equal(t.learningHTML({...g,mode:'local'},'round'),'');assert.equal(t.learningHTML({...g,academy:{}},'round'),'');
  const secure={mode:'ai',last:g.last,previousEnemy:g.previousEnemy,matchType:g.matchType,phase:'prep',round:g.round+1};Object.defineProperty(secure,'teams',{get(){throw Error('hidden teams read')}});
  assert.deepEqual(t.roundLearning(secure),a);assert(t.learningHTML(secure,'prep').includes('Ronda anterior'));hidden++;
  assert.equal(t.learningHTML({...g,phase:'result'},'prep'),'');
  assert.equal(t.learningHTML({...g,phase:'prep',round:1},'prep'),'');
  assert.equal(t.learningHTML({...g,mode:'local',phase:'prep',round:2},'prep'),'');prep++;
 }
 if(g.winner!==null)assert(t.finalReviewHTML(g).includes('reviewLast'));else assert.equal(t.finalReviewHTML(g),'');
 assert.equal(JSON.stringify(g),before);rounds++;
 if(!E.nextRound(g))break;
 }cases++;
}
// explicit budget/daily and incomplete old snapshot; no money tip in fixed-budget mode.
const b=E.newDaily('2026-12-30');E.budgetComplete(b.teams[0]);E.playerFormation(b.teams[0]);b.previousEnemy=clone(b.teams[0]);E.settle(b,E.battle(b.teams,b.seed,true));let z=t.roundLearning(b);assert(!z||z.kind!=='spend');
assert.equal(t.learningFacts(null),null);assert.equal(t.roundLearning({mode:'ai',last:{win:1,frames:[]}}),null);
// Real motor edge case: both rival ranged units hit Absol before he can act.
let a=E.side('Gardevoir',1,E.decks.assault),foe=E.side('Swampert',1,E.decks.control);
a.balanceVersion=foe.balanceVersion=E.CURRENT_BALANCE;
a.team=[{name:'Gardevoir',star:0,x:0,y:2},{name:'Absol',star:0,x:2,y:1},{name:'Sylveon',star:0,x:4,y:2}];
foe.team=[{name:'Swampert',star:0,x:2,y:2},{name:'Greninja',star:2,x:2,y:0},{name:'Ampharos',star:2,x:1,y:0}];a.energy=foe.energy=0;
let edge=E.battle([a,foe],1,true);assert.equal(edge.win,1);let fact=t.roundLearning({mode:'ai',last:edge,previousEnemy:a});
assert.equal(fact.kind,'noHit');assert.equal(fact.frame,1);assert(fact.title.includes('Absol cayó sin golpear'));
assert(!edge.frames[1].events.some(e=>e.from==='0Absol'));coverage.noHit=1;
console.log('PASS',{cases,rounds,allLoss,koCases,both,hidden,prep,simultaneous,coverage});

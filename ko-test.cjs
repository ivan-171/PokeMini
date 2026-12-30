const assert=require('node:assert/strict'),E=require('./engine.js'),old=require('./engine-v46-reference.js');
const result={matches:0,turns:0,events:0,casualties:0,multipleHits:0,simultaneousKOAttackers:0,priorDead:0};
for(let k=1;k<=5000;k++){
 const seed=k*139,g=E.fresh(E.heroes[k%3],E.heroes[(k+1)%3],seed,E.decks[Object.keys(E.decks)[k%3]],E.decks[Object.keys(E.decks)[(k+1)%3]]);
 for(let t of g.teams){t.energy=12;E.ai(t,null,k%3,k+333)}
 const b=E.battle(g.teams,k*998,true),ref=old.battle(g.teams,k*998,true);
 assert.deepEqual(b,ref,'combat 4.6 unchanged');result.matches++;
 for(let i=1;i<b.frames.length;i++){
  const f=b.frames[i],before=b.frames[i-1],s=E.battleScene(b.frames,i);
  assert.deepEqual(s.before,before.units);assert.deepEqual(s.after,f.units);
  assert.deepEqual(s.events,f.events);result.turns++;result.events+=s.events.length;
  const prior=new Map(s.before.map(u=>[u.uid,u])),now=new Map(s.after.map(u=>[u.uid,u]));
  const killed=new Set(s.casualties.map(u=>u.uid));result.casualties+=killed.size;
  const perTarget=new Map();
  for(const c of s.cues){
   assert(prior.get(c.from).hp>0&&prior.get(c.to).hp>0,'never attack a previously dead Pokemon');
   assert.equal(c.x1,prior.get(c.from).x);assert.equal(c.y1,prior.get(c.from).y);
   assert.equal(c.x2,prior.get(c.to).x);assert.equal(c.y2,prior.get(c.to).y);
   if(killed.has(c.to)&&c.type==='hit')perTarget.set(c.to,(perTarget.get(c.to)||0)+1);
   if(killed.has(c.from))result.simultaneousKOAttackers++;
  }
  for(const u of s.casualties){assert(prior.get(u.uid).hp>0);assert.equal(now.get(u.uid).hp,0)}
  result.multipleHits+=[...perTarget.values()].filter(n=>n>1).length;
  for(const clear of [true,false]){
   const plan=E.playbackPlan(s.cues,clear,760),seen=plan.flatMap(x=>x.indices);
   assert.deepEqual(seen.sort((a,b)=>a-b),s.cues.map((_,j)=>j));
  }
 }
}
assert(result.multipleHits>1000&&result.simultaneousKOAttackers>1000);
console.log('PASS 4.6 rules unchanged, prior-alive target/attacker, before/after separation, all cues',result);

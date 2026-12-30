const assert=require('node:assert/strict'), E=require('./engine.js');
let frames=0,groups=0,multi=0,shared=0,events=0,maxMs=0;
for(let seed=1;seed<=600;seed++){
 let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed);
 E.ai(g.teams[0],null,1,seed*71);E.ai(g.teams[1],null,1,seed*73);
 const b=E.battle(g.teams,seed,true);
 for(const f of b.frames){
  const cues=E.combatCues(f);
  const p=E.playbackPlan(cues,true,760),flat=p.flatMap(x=>x.indices);
  assert.deepEqual(flat.slice().sort((a,b)=>a-b),cues.map((_,i)=>i));
  const seen=new Set();
  for(const part of p){
   assert(part.ms>=400&&part.ms<=760);
   const keys=part.indices.map(i=>cues[i].from+'|'+E.moveStyle(cues[i]).key+'|'+cues[i].type);
   assert(new Set(keys).size<=1);
   for(const k of new Set(keys)){assert(!seen.has(k));seen.add(k)}
   if(part.indices.length>1)shared++;
  }
  assert.deepEqual(E.playbackPlan(cues,true,250),[{indices:cues.map((_,i)=>i),ms:250}]);
  assert.deepEqual(E.playbackPlan(cues,false,760),[{indices:cues.map((_,i)=>i),ms:760}]);
  frames++;groups+=p.length;events+=flat.length;multi+=p.length>1;
  maxMs=Math.max(maxMs,p.reduce((n,x)=>n+x.ms,0));
 }
}
assert(multi>0&&shared>0);
console.log({matches:600,frames,groups,events,multi,shared,maxMs});console.log('PASS no lost or duplicated cue; multi-target moves kept together; 3x bypass');

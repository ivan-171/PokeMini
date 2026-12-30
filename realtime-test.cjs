const E=require('./engine.js'),assert=require('node:assert/strict');
let stats={matches:0,turns:0,groups:0,merged:0,contacts:0,ko:0,unsafe:0};
for(let k=1;k<=4000;k++){
 let g=E.fresh(E.heroes[k%3],E.heroes[(k+1)%3],k*149);
 for(let t of g.teams){t.energy=12;E.ai(t,null,k%3,k+333)}
 let b=E.battle(g.teams,k*998,true);stats.matches++;
 for(let i=1;i<b.frames.length;i++){
  let scene=E.battleScene(b.frames,i);stats.turns++;
  let after=new Map(scene.after.map(u=>[u.uid,u.hp]));
  for(let mode of [false,true]){
   let p=E.presentationPlan(scene,mode,600),original=E.playbackPlan(scene.cues,mode,600),prefix=[];
   if(mode&&p.length<original.length)stats.merged++;
   if(!mode)assert.equal(p.length,1);
   for(let group of p){
    let before=new Map(E.projectedVitals(scene,prefix).map(u=>[u.uid,u.hp]));
    for(let n of group.indices){const c=scene.cues[n];assert(before.get(c.from)>0&&before.get(c.to)>0,'action cannot involve already KO member');stats.contacts++}
    prefix.push(...group.indices);const afterStage=E.projectedVitals(scene,prefix);
    for(let u of afterStage){if(before.get(u.uid)>0&&u.hp===0){stats.ko++;assert(!scene.cues.some((c,j)=>!prefix.includes(j)&&(c.from===u.uid||c.to===u.uid)),'no later cue involving newly KO unit')}}
    stats.groups++;
   }
   assert.deepEqual(prefix.slice().sort((a,b)=>a-b),scene.cues.map((_,j)=>j));
   for(let u of E.projectedVitals(scene,prefix))assert.equal(u.hp,after.get(u.uid),'actual final HP identical');
  }
 }
}
console.log('PASS direct & clear contact HP, simultaneous lethal groups, final HP unchanged',stats)

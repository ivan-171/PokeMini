const assert=require('node:assert/strict'),E=require('./engine.js'),old=require('./engine-v40-reference.js');
let count=0,groups=0,heals=0,ko=0,special=0,multiple=0;
for(let seed=1;seed<=500;seed++){
 let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.decks[Object.keys(E.decks)[seed%3]],E.decks[Object.keys(E.decks)[(seed+2)%3]]);
 E.ai(g.teams[0],null,1,seed*71);E.ai(g.teams[1],null,1,seed*73);
 let b=E.battle(g.teams,seed,true),o=old.battle(g.teams,seed,true);assert.deepEqual(b,o);
 for(let f of b.frames){
  const c=E.combatCues(f);
  assert.equal(c.reduce((a,x)=>a+x.n,0),f.events.reduce((a,x)=>a+x.n,0));
  const map=new Map(f.units.map(u=>[u.uid,u]));
  for(let e of c){const a=map.get(e.from),v=map.get(e.to);assert(a&&v);assert.equal(e.name,a.name);assert.equal(e.target,v.name);assert.equal(e.side,a.side);assert.equal(e.x1,a.x);assert.equal(e.y1,a.y);assert.equal(e.x2,v.x);assert.equal(e.y2,v.y);assert.equal(e.ko,v.hp===0);assert.equal(e.type==='heal',a.side===v.side);assert(e.n>0);if(e.type==='heal')heals++;if(e.ko)ko++;if(e.labels.length)special++;}count+=f.events.length;groups+=c.length;multiple+=c.length>1;
 }
}
assert(heals>0&&ko>0&&special>0&&multiple>0);
console.log({seedMatches:500,events:count,grouped:groups,heals,ko,special,multiple});console.log('PASS unchanged V4.0 battle frames and exact grouped event data')

const assert=require('node:assert/strict'),E=require('./engine.js');let specials=new Set(),styles=new Set();
for(const name of Object.keys(E.units)){
 const spec=E.moveStyle({name,labels:[E.units[name].power]}),base=E.moveStyle({name,labels:[]});
 assert(spec.special&&!base.special&&spec.key!==base.key);
 specials.add(spec.key);styles.add(base.key);styles.add(spec.key);
 assert(/^#[0-9a-f]{6}$/i.test(spec.color));
 assert(spec.label.length>2);
}
assert.equal(specials.size,Object.keys(E.units).length);assert(styles.size>=18);
let events=0;
for(let seed=1;seed<=300;seed++){
 let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed);E.ai(g.teams[0],null,1,seed*71);E.ai(g.teams[1],null,1,seed*73);
 for(let f of E.battle(g.teams,seed,true).frames)for(let c of E.combatCues(f)){let v=E.moveStyle(c);assert(styles.has(v.key));assert.equal(v.special,!!c.labels.length);events++}
}
console.log('PASS',specials.size,'specials,',styles.size,'distinct visual types,',events,'cues mapped to visual styles')

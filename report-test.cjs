const assert=require('node:assert/strict'), E=require('./engine.js');let matches=0,events=0,dam=0,heal=0;
for(let seed=1;seed<=600;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed);
 E.ai(g.teams[0],null,1,seed*71);E.ai(g.teams[1],null,1,seed*73);
 const out=E.battle(g.teams,seed,true),before=JSON.stringify(out),report=E.battleReport(out);
 assert.equal(JSON.stringify(out),before);
 const expected=[0,1].map(()=>({damage:0,heals:0}));let sides=new Map(out.frames[0].units.map(u=>[u.uid,u.side]));
 for(const f of out.frames)for(const e of f.events){if(e.type==='hit'){expected[sides.get(e.from)].damage+=e.n;dam+=e.n}else if(e.type==='heal'){expected[sides.get(e.from)].heals+=e.n;heal+=e.n}events++}
 for(let side=0;side<2;side++){
  assert.equal(report[side].damage,expected[side].damage);assert.equal(report[side].heals,expected[side].heals);
  assert.equal(report[side].survivors,out.live[side]);assert(report[side].members.every(u=>u.hp>=0&&u.hp<=u.max&&u.actions>=u.specials));
  for(const u of report[side].members){const v=out.frames.at(-1).units.find(x=>x.uid===u.uid);assert.equal(u.hp,v.hp)}
 }
 matches++;
}
assert.equal(E.battleReport({}),null);assert(heal>0&&dam>0);
console.log({matches,events,dam,heal});console.log('PASS immutable per-Pokemon report, exact nominal event totals, final PS');

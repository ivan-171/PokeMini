const E=require('./engine.js'),old=require('./engine-v60-reference.js'),assert=require('node:assert/strict');
const names=['Arcanine','Crobat','Lapras','Umbreon'];let result={};
for(const n of names){let triggers=0,attack=0,heal=0;for(let i=1;i<=360;i++){let g=E.fresh('Swampert',E.heroes[i%3],i,E.decks.elemental,E.decks.control);let p=g.teams[0];p.energy=12;p.offers=[n];assert(E.buy(p,n));p.offers=['Magneton'];assert(E.buy(p,'Magneton'));E.arrangeTeam(p);g.teams[1].energy=12;E.ai(g.teams[1],null,1,i*131);let out=E.battle(g.teams,i*917,true);for(let f of out.frames)for(let ev of f.events.filter(e=>e.from==='0'+n)){if(ev.type==='hit')attack++;if(ev.type==='heal')heal++;if(ev.label===E.units[n].power)triggers++}}
assert(attack>0&&triggers>0);if(n==='Umbreon')assert(heal>0);else assert.equal(heal,0);result[n]={triggers,attack,heal}}
for(let i=0;i<500;i++){let a=old.fresh(old.heroes[i%3],old.heroes[(i+1)%3],i+1,old.decks.control,old.decks.balanced);for(let t of a.teams)old.ai(t,null,1,i+141);assert.deepEqual(E.battle(a.teams,i+913,true),old.battle(a.teams,i+913,true));}
assert(E.validDeck(E.decks.elemental));for(let n of names){assert(E.minis.includes(n));assert(E.decks.elemental.includes(n))}
console.log('PASS new special abilities and 500 legacy match equivalence',result)

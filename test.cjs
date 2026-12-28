const assert=require('node:assert/strict'),E=require('./engine.js');
let p=E.side('Lucario',1);
assert(!E.move(p,'Lucario',2,3));assert(E.move(p,'Lucario',0,0));assert(!E.buy(p,'Lucario'));
p.offers=['Magneton'];assert(E.buy(p,'Magneton'));assert.equal(p.energy,4);assert(!E.buy(p,'Magneton'));p.offers=['Magneton'];assert(E.buy(p,'Magneton'));assert.equal(p.team[1].star,1);p.offers=['Magneton'];assert(E.buy(p,'Magneton'));assert.equal(p.team[1].star,2);assert.equal(p.energy,0);assert(!E.reroll(p));
let g=E.fresh('Lucario','Swampert',10);let out=E.battle(g.teams,8);assert(out.frames.length>1);assert.deepEqual(out,E.battle(g.teams,8));assert(E.settle(g,out));assert(!E.settle(g,out));assert(E.nextRound(g));assert.equal(g.round,2);assert.equal(g.teams[0].energy,12);
function valid(p){assert.equal(new Set(p.team.map(u=>u.x+','+u.y)).size,p.team.length);assert(p.team.length<=6);assert(p.energy>=0&&p.energy<=12);for(let u of p.team)assert(u.star>=0&&u.star<=2&&u.x>=0&&u.x<=4&&u.y>=0&&u.y<=2)}
function run(a,b,l0,l1,seed){let g=E.fresh(a,b,seed),prev=null;while(g.winner===null){E.ai(g.teams[0],null,l0,seed+g.round*97);E.ai(g.teams[1],prev,l1,seed+g.round*111);valid(g.teams[0]);valid(g.teams[1]);let out=E.battle(g.teams,seed+g.round*133,false);assert(out.ticks<=44);assert(E.settle(g,out));prev=E.clone(g.teams[0]);if(g.winner===null)assert(E.nextRound(g))}assert(g.round<=9);return g.winner}
function pair(n,a,b,l0,l1){let arr=[0,0,0];for(let i=0;i<n;i++){let x=run(a,b,l0,l1,i*1387+17);arr[x<0?2:x]++}console.log(a,b,l0,l1,n,arr.join('/'))}
pair(400,'Lucario','Lucario',1,1);pair(400,'Lucario','Gardevoir',1,1);pair(400,'Gardevoir','Swampert',1,1);pair(400,'Swampert','Lucario',1,1);pair(250,'Lucario','Lucario',0,1);pair(100,'Lucario','Lucario',1,2);
for(let s=1;s<100;s++){let g=E.fresh(E.heroes[s%3],E.heroes[(s+1)%3],s);E.ai(g.teams[0],null,1,s);E.ai(g.teams[1],null,1,s+1);let a=E.battle(g.teams,s,true);for(let f of a.frames){let live=f.units.filter(u=>u.hp>0);assert.equal(new Set(live.map(u=>u.x+','+u.y)).size,live.length);for(let u of f.units)assert(u.hp>=0&&u.hp<=u.max&&u.x>=0&&u.x<5&&u.y>=0&&u.y<6)}}
console.log('PASS 1,950 matches and 99 frame audits')

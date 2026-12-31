const fs=require('fs'),A=require('node:assert/strict');
const source=fs.readFileSync('engine-budget147-reference.js','utf8');
const specs={base:[40,4,3],heal2swHP:[44,4,2],heal2swAtk:[40,5,2]};
const n=+process.argv[2]||360,start=+process.argv[3]||147903,variants=(process.argv[4]||Object.keys(specs).join(',')).split(',');
function create(v){const [hp,atk,rate]=specs[v],m={exports:{}};Function('module','exports',source.replace("Swampert:{id:260,cost:0,hp:40,atk:4,","Swampert:{id:260,cost:0,hp:"+hp+",atk:"+atk+",").replace("u.name==='Gardevoir'&&u.hits%3===0","u.name==='Gardevoir'&&u.hits%"+rate+"===0"))(m,m.exports);return m.exports}
const engines=Object.fromEntries(variants.map(v=>[v,create(v)])),R=engines.base||create('base');
const policies=['beginner','simple','coach'],data=[];
function duel(E,seed,policy,hero,enemy,flip,level){
 let g=E.fresh(hero,enemy,seed);g.matchType='budget';E.initBudgetGame(g);if(flip)g.teams.reverse();let side=flip?1:0,r=E.rng(seed^0x948a4681),rounds=[],roster;
 while(g.winner===null){
 let p=g.teams[side],o=g.teams[1-side];
 if(g.round===1){
  if(policy==='coach')A(E.budgetComplete(p));
  if(policy!=='coach'){r=E.rng(seed^0x948a4681);const z=E.budgetRosters[Math.floor(r()*E.budgetRosters.length)];for(const name of z.names)A(E.budgetAdd(p,name));}
  if(policy==='beginner')for(const u of [...p.team])E.move(p,u.name,Math.floor(r()*5),Math.floor(r()*3));else E.arrangeTeam(p);
  roster=p.team.map(u=>u.name).sort().join(',');
 }
 E.aiBudget(o,g.previousEnemy||null,level,(seed+g.round*191)>>>0||1,'diverse-v1');A(E.budgetReady(o));A(E.budgetReady(p));g.previousEnemy=E.clone(p);let out=E.battle(g.teams,(seed+g.round*1237)>>>0,false);A(E.settle(g,out));rounds.push([out.win===side?1:out.win===-1?.5:0,out.ratio[side],out.ratio[1-side]]);if(!E.nextRound(g))break;
 }
 return {w:g.winner===-1?.5:g.winner===side?1:0,rounds,roster};
}
for(let level=0;level<3;level++)for(let policy of policies){
 let rows=[];
 for(let i=0;i<n;i++){
 let seed=((Math.imul(i+start,0x45d9f3b)^0x933fbe7)>>>0)||1,hero=R.heroes[i%3],enemy=R.heroes[Math.floor(i/3)%3],row={i,hero,enemy};
 for(let v of variants)row[v]=[false,true].map(f=>duel(engines[v],seed,policy,hero,enemy,f,level));rows.push(row);
 }
 data.push({level,policy,rows});
 console.log(level,policy,Object.fromEntries(variants.map(v=>[v,+(rows.reduce((s,x)=>s+x[v][0].w+x[v][1].w,0)/n/2*100).toFixed(2)])));
}
fs.writeFileSync('budget147-matchholdout-'+start+'.json',JSON.stringify({n,start,variants,specs,data}));

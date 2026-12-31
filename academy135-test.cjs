const E=require('./engine.js'),L=require('./engine-135-reference.js'),assert=require('node:assert/strict'),{count}=require('./academy135-study.cjs'),fs=require('fs');
let results=[];
for(let i=0;i<6;i++){
 const l=E.academyCurrentLessons[i];let row={lesson:l.title,correct:l.correct,choices:[]};
 for(let j=0;j<2;j++){
  assert.deepEqual(E.academyBattle(i,j),L.academyBattle(i,j));
  const b=E.academyBattle(i,j,E.CURRENT_BALANCE);
  assert.equal(b.out.win,j===l.correct?0:1);
  assert(b.teams.every(p=>p.balanceVersion===E.CURRENT_BALANCE));
  assert(b.teams.every(p=>new Set(p.team.map(u=>u.x+','+u.y)).size===p.team.length));
  const stats=count(b.teams[0].team,b.teams[1].team,1024,701337);
  assert(stats.every(x=>x[j===l.correct?0:1]>=1000));
  row.choices.push({choice:l.choices[j].label,stats,ratio:b.out.ratio,ticks:b.out.ticks});
 }
 const cost=c=>c.team.reduce((n,u)=>n+E.units[u.name].cost+u.star,0);assert.equal(cost(l.choices[0]),cost(l.choices[1]));
 results.push(row);
}
let q=i=>E.academyBattle(1,i,E.CURRENT_BALANCE),m=q(0),n=q(1);
assert.equal(m.teams[0].team.length,3);assert.equal(n.teams[0].team.length,4);
for(const name of ['Snorlax','Magneton']){let a=m.out.frames[0].units.find(x=>x.uid==='0'+name),b=n.out.frames[0].units.find(x=>x.uid==='0'+name);assert.equal(a.max-b.max,8)}
let quake=b=>Math.max(0,...b.out.frames.map(f=>f.events.filter(e=>e.from==='1Swampert'&&e.label==='Terremoto').length));
assert.equal(quake(E.academyBattle(4,0,E.CURRENT_BALANCE)),1);assert.equal(quake(E.academyBattle(4,1,E.CURRENT_BALANCE)),2);
assert(E.academyBattle(5,1,E.CURRENT_BALANCE).out.frames.find(f=>f.t===5).events.some(e=>e.from==='0Ampharos'&&e.to==='1Swampert'&&e.label==='Onda trueno'));
const mamo=b=>b.out.frames.find(f=>f.events.some(e=>e.from==='0Mamoswine'&&e.label==='Colmillo hielo')).t;
assert.equal(mamo(E.academyBattle(3,0,E.CURRENT_BALANCE)),3);assert.equal(mamo(E.academyBattle(3,1,E.CURRENT_BALANCE)),1);
fs.writeFileSync('academy135-validation.json',JSON.stringify(results,null,2));console.log('PASS 24,576 independent simulations (six lessons, two choices, two sides, 1024 seeds); legacy exact; equal modern total cost; stars, quake and control facts verified');

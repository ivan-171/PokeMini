const E=require(process.argv[2]||'./engine.js'),old=require('./engine-v47-reference.js'),assert=require('node:assert/strict');
const time=[],scores={beginner:[],coach:[]};let audited=0,adviceChecks=0;
function bench(p,g,level,seed,op){let prior=E.clone(p);let start=performance.now();E.ai(p,op,level,seed);if(level===2)time.push(performance.now()-start);assert(p.energy>=0&&p.energy<=12);assert(p.team.length<=6);assert(new Set(p.team.map(u=>u.x+','+u.y)).size===p.team.length);assert(p.team.every(u=>u.name===p.hero||!p.deck||p.deck.includes(u.name)));assert(p.team.every(u=>u.star>=0&&u.star<=2&&u.x>=0&&u.x<5&&u.y>=0&&u.y<3));assert(p.rerolls<=2);assert(p.offers.every(n=>!p.deck||p.deck.includes(n)));assert(p.team.some(u=>u.name===prior.hero));audited++}
for(let mode of ['beginner','coach'])for(let level=0;level<3;level++){
 let sum=0;
 for(let k=0;k<(Number(process.argv[3])||330);k++){
  let seed=(Math.imul(k+1,0x6a764f2d)^(Number(process.argv[4])||0xb8cda231))>>>0,g=E.fresh(E.heroes[k%3],E.heroes[(k*7+1)%3],seed,E.decks[Object.keys(E.decks)[Math.floor(k/3)%3]],E.decks[Object.keys(E.decks)[Math.floor(k/7)%3]]),r=E.rng(seed^0x7613af),prior=null;
  while(g.winner===null){
   let p=g.teams[0];for(let j=0;j<6;j++){
    const advice=E.tacticalAdvice(p),opts=p.offers.filter(n=>E.canBuy(p,n));assert.equal(!!advice.name,opts.length>0);if(advice.name)assert(opts.includes(advice.name));adviceChecks++;if(!opts.length)break;
    E.buy(p,mode==='coach'?advice.name:opts[Math.floor(r()*opts.length)])
   }
   if(mode==='coach'){
    let before=E.clone(p);E.arrangeTeam(p);assert.equal(p.energy,before.energy);assert.deepEqual(p.team.map(u=>[u.name,u.star]),before.team.map(u=>[u.name,u.star]));assert.equal(new Set(p.team.map(u=>u.x+','+u.y)).size,p.team.length);
   }
   let opBefore=prior?JSON.stringify(prior):null;bench(g.teams[1],g,level,seed+g.round*933,prior);assert.equal(prior?JSON.stringify(prior):null,opBefore,'no mutation of last revealed team');
   let b=E.battle(g.teams,seed+g.round*119,true),ref=old.battle(g.teams,seed+g.round*119,true);assert.deepEqual(b,ref,'combat results identical for same formation');E.settle(g,b);prior=E.clone(p);if(g.winner===null)E.nextRound(g)
  }sum+=g.winner===0?1:g.winner===-1?.5:0
 }
 scores[mode].push(sum/(Number(process.argv[3])||330))
}
assert(scores.beginner[0]>scores.beginner[1]&&scores.beginner[1]>scores.beginner[2]);assert(scores.coach[0]>scores.coach[1]&&scores.coach[1]>scores.coach[2]);
time.sort((a,b)=>a-b);console.log(JSON.stringify({matches:6*(Number(process.argv[3])||330),auditedCpuRounds:audited,adviceChecks,scores,hardP50Ms:time[Math.floor(time.length*.5)],hardP95Ms:time[Math.floor(time.length*.95)]},null,2))

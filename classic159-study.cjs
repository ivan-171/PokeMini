const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('fs');
const t=fs.readFileSync('template.html','utf8');
const reinforcementPlan=Function('E',t.slice(t.indexOf('function reinforcementPlan('),t.indexOf('function canReinforce('))+';return reinforcementPlan')(E);
const {prepare}=require('./custom145-study.cjs');
const policies=['beginner','capArrange','randomAll','reinforceOnly','guided','simple'],deckKeys=Object.keys(E.decks);let totals={duels:0,rounds:0,draws:0,invalid:0};
function play(seed,difficulty,hero,enemy,deck,enemyDeck,side,policy){
 const g=E.fresh(hero,enemy,seed,deck,enemyDeck);g.matchType='classic';g.difficulty=difficulty;E.enableBalance(g,E.CURRENT_BALANCE);if(side===1)g.teams.reverse();
 let rnd=E.rng(seed^0x948a4681),rounds=0,nBought=0,nEnergy=0;
 while(g.winner===null){let p=g.teams[side],o=g.teams[1-side],beforeEnergy=p.energy,beforeOffers=p.offers.length;
 if(policy==='guided'||policy==='reinforceOnly'){const plan=reinforcementPlan(p);for(let n of plan.names)A(E.buy(p,n));A.equal(p.energy,plan.remaining);A.deepEqual(p.team,plan.team);A(!p.offers.some(n=>E.canBuy(p,n)));if(policy==='guided')E.playerFormation(p)}
 else if(policy==='randomAll'){for(let i=0;i<8;i++){const legal=p.offers.filter(n=>E.canBuy(p,n));if(!legal.length)break;A(E.buy(p,legal[Math.floor(rnd()*legal.length)]));}}
 else prepare(p,'classic',policy,rnd,g.round);
 nBought+=beforeOffers-p.offers.length;nEnergy+=beforeEnergy-p.energy;
 E.ai(o,g.previousEnemy||null,difficulty,(seed+g.round*191)>>>0||1);
 for(let q of [p,o]){A(q.energy>=0);A(q.team.length<=6);A.equal(new Set(q.team.map(u=>u.x+','+u.y)).size,q.team.length);A.equal(new Set(q.team.map(u=>u.name)).size,q.team.length)}
 g.previousEnemy=E.clone(p);A(E.settle(g,E.battle(g.teams,(seed+g.round*1237)>>>0,false)));rounds++;if(!E.nextRound(g))break;
 }
 A(E.validOutcome(g));A(rounds<=E.matchLimits(g).limit);totals.duels++;totals.rounds+=rounds;if(g.winner<0)totals.draws++;
 return {score:g.winner===side?1:g.winner<0?.5:0,rounds,nBought,nEnergy};
}
function summary(xs){let n=xs.length;return {n,w:xs.filter(x=>x.score===1).length,d:xs.filter(x=>x.score===.5).length,l:xs.filter(x=>x.score===0).length,score:100*xs.reduce((s,x)=>s+x.score,0)/n,energyPerRound:xs.reduce((s,x)=>s+x.nEnergy,0)/xs.reduce((s,x)=>s+x.rounds,0),buyPerRound:xs.reduce((s,x)=>s+x.nBought,0)/xs.reduce((s,x)=>s+x.rounds,0)}}
let results=[];
for(const [root,kind] of [[592410,'varied'],[859126,'actualDefaults']]){
 for(let level=0;level<3;level++){
 const xs=Object.fromEntries(policies.map(x=>[x,[]]));
 for(let i=0;i<216;i++){
  const seed=((Math.imul(i+root,0x45d9f3b)^0x2545a618)>>>0)||1,hero=E.heroes[i%3],enemy=E.heroes[Math.floor(i/3)%3],deck=E.decks[deckKeys[Math.floor(i/9)%4]],enemyDeck=kind==='actualDefaults'?E.decks[enemy==='Gardevoir'?'control':enemy==='Lucario'?'assault':'balanced']:E.decks[deckKeys[Math.floor(seed/7)%deckKeys.length]];
  for(let side=0;side<2;side++)for(const p of policies)xs[p].push(play(seed,level,hero,enemy,deck,enemyDeck,side,p));
 }
 const result={root,kind,level,policies:Object.fromEntries(policies.map(p=>[p,summary(xs[p])]))};
 let dif=xs.guided.map((x,i)=>x.score-xs.beginner[i].score),clusters=Array.from({length:dif.length/2},(_,i)=>(dif[2*i]+dif[2*i+1])/2);let mu=clusters.reduce((s,x)=>s+x,0)/clusters.length;let sd=Math.sqrt(clusters.reduce((s,x)=>s+(x-mu)**2,0)/(clusters.length-1));result.pairedDifferenceDescriptive={pp:mu*100,seedClusters:clusters.length,normalApproxClustered95:[(mu-1.96*sd/Math.sqrt(clusters.length))*100,(mu+1.96*sd/Math.sqrt(clusters.length))*100]};
 results.push(result);console.log(kind,level,JSON.stringify(result.policies),result.pairedDifferenceDescriptive);
 }
}
console.log('TOTAL',JSON.stringify(totals));fs.writeFileSync('classic159-study.json',JSON.stringify({results,totals},null,2));

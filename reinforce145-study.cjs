const E=require('./engine'),fs=require('fs'),A=require('node:assert/strict');
const t=fs.readFileSync('template.html','utf8');
const reinforcementPlan=Function('E',t.slice(t.indexOf('function reinforcementPlan'),t.indexOf('function canReinforce'))+';return reinforcementPlan')(E);
const {prepare}=require('./custom145-study.cjs');
const seedOf=(start,i)=>((Math.imul(start+i,0x45d9f3b)^0x77bd0a9)>>>0)||1;
const enemyDeck=h=>E.decks[h==='Gardevoir'?'control':h==='Lucario'?'assault':'balanced'];
function match(seed,level,hero,enemy,deck,flip,help){
 let g=E.fresh(hero,enemy,seed,deck,enemyDeck(enemy));g.matchType='classic';g.mode='ai';g.difficulty=level;E.enableBalance(g,E.CURRENT_BALANCE);
 if(flip)g.teams.reverse();let side=flip?1:0,r=E.rng(seed^0x948a4681),extra=0,rounds=0,remain=0,actions=0;
 while(g.winner===null){
  let p=g.teams[side],o=g.teams[1-side];prepare(p,'classic','beginner',r,g.round);
  if(help==='every'||help==='first'&&g.round===1){const before=JSON.stringify(p),plan=reinforcementPlan(p);A.equal(JSON.stringify(p),before);if(plan.names.length)actions++;extra+=plan.names.length;for(const n of plan.names)A(E.buy(p,n));A.deepEqual(p.team,plan.team);A.deepEqual(p.offers,plan.offers);A.equal(p.energy,plan.remaining);A(!p.offers.some(n=>E.canBuy(p,n)));}
  E.ai(o,g.previousEnemy||null,level,(seed+g.round*191)>>>0||1);g.previousEnemy=E.clone(p);A(E.settle(g,E.battle(g.teams,(seed+g.round*1237)>>>0,false)));rounds++;remain=p.energy;if(!E.nextRound(g))break;
 }
 return [g.winner===-1?.5:g.winner===side?1:0,rounds,extra,actions,remain];
}
let N=+process.argv[2]||360,start=14751019,rows=[];
for(const level of [0,1,2]){
 let group=[];
 for(let i=0;i<N;i++){const seed=seedOf(start,i),hero=E.heroes[i%3],enemy=E.heroes[Math.floor(i/3)%3],deck=Object.values(E.decks)[Math.floor(i/9)%4];const one={i};for(const help of ['none','first','every'])one[help]=[false,true].map(f=>match(seed,level,hero,enemy,deck,f,help));group.push(one);}
 rows.push({level,group});console.log(level,Object.fromEntries(['none','first','every'].map(k=>[k,group.reduce((a,x)=>a+x[k][0][0]+x[k][1][0],0)/(2*N)])));
}
fs.writeFileSync('reinforce145-holdout.json',JSON.stringify({N,start,rows}));

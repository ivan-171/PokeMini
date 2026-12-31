const E=require('./engine'),fs=require('fs'),assert=require('node:assert/strict');
const seedOf=(start,i)=>((Math.imul(start+i,0x45d9f3b)^0x77bd0a9)>>>0)||1;
const modes=['quick','classic','budget'],policies=['beginner','simple','coach'];
const opponentDeck=h=>E.decks[h==='Gardevoir'?'control':h==='Lucario'?'assault':'balanced'];
function prepare(p,mode,policy,r,round){
 if(mode==='budget'){
  if(round===1){
   if(policy==='coach')assert(E.budgetComplete(p));
   else{const z=E.budgetRosters[Math.floor(r()*E.budgetRosters.length)];for(const n of z.names)assert(E.budgetAdd(p,n));}
   if(policy==='beginner')for(const u of [...p.team])E.move(p,u.name,Math.floor(r()*5),Math.floor(r()*3));
   else E.arrangeTeam(p);
  }
  assert(E.budgetReady(p));return;
 }
 for(let j=0;j<8;j++){
  const legal=p.offers.filter(n=>E.canBuy(p,n));if(!legal.length)break;
  const n=policy==='coach'?E.tacticalAdvice(p).name:legal[Math.floor(r()*legal.length)];
  if(!n)break;assert(E.buy(p,n));if((policy==='beginner'||policy==='capArrange')&&j===1)break;
 }
 if(policy==='coach')E.playerFormation(p);else if(policy==='simple'||policy==='capArrange')E.arrangeTeam(p);
}
function duel(seed,mode,policy,level,hero,enemy,deck,flip){
 let g=E.fresh(hero,enemy,seed,deck,opponentDeck(enemy));g.matchType=mode;g.difficulty=level;
 if(mode==='budget')E.initBudgetGame(g);else E.enableBalance(g,E.CURRENT_BALANCE);
 if(flip)g.teams.reverse();let side=flip?1:0,r=E.rng(seed^0x948a4681),first,rounds=[],rosters=new Set(),energy=0;
 while(g.winner===null){
  let p=g.teams[side],o=g.teams[1-side],before=p.energy;prepare(p,mode,policy,r,g.round);energy+=before-p.energy;
  const aiSeed=(seed+g.round*191)>>>0||1;
  if(mode==='budget'){E.aiBudget(o,g.previousEnemy||null,level,aiSeed);assert(E.budgetReady(o));}
  else E.ai(o,g.previousEnemy||null,level,aiSeed);
  g.previousEnemy=E.clone(p);rosters.add(o.team.map(u=>u.name).sort().join(','));if(!first)first=o.team.map(u=>u.name).sort().join(',');
  const out=E.battle(g.teams,(seed+g.round*1237)>>>0,false);assert(E.settle(g,out));
  rounds.push([out.win===side?1:out.win===-1?.5:0,p.team.length,o.team.length,out.ratio[side],out.ratio[1-side],p.energy,o.energy]);
  if(!E.nextRound(g))break;
 }
 assert(g.winner!==null);return {w:g.winner===-1?.5:g.winner===side?1:0,rounds,first,rosters:[...rosters],energy};
}
function run(start,n){
 const rows=[];
 for(const mode of modes)for(const policy of policies)for(let level=0;level<3;level++){
  const group=[];for(let i=0;i<n;i++){
   const seed=seedOf(start,i),hero=E.heroes[i%3],enemy=E.heroes[Math.floor(i/3)%3],deckName=Object.keys(E.decks)[Math.floor(i/9)%4],deck=E.decks[deckName];
   const a=duel(seed,mode,policy,level,hero,enemy,deck,false),b=duel(seed,mode,policy,level,hero,enemy,deck,true);
   group.push({i,hero,enemy,deckName,a,b});
  }
  rows.push({mode,policy,level,group});
  console.log(mode,policy,level,group.reduce((s,x)=>s+x.a.w+x.b.w,0)/(2*n));
 }
 fs.writeFileSync('custom145-'+start+'.json',JSON.stringify({start,n,rows}));
}
if(require.main===module)run(+process.argv[2],+process.argv[3]||180);
module.exports={duel,prepare};

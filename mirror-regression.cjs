const assert=require('node:assert/strict'), E=require('./engine.js'),old=require('./engine-v44.js');
function mirror(engine,hero,deck,N=500){
 let M=[0,0,0], R=[0,0,0];
 for(let i=0;i<N;i++){
  const seed=Math.imul(i+1,0x9e3779b1)>>>0,g=engine.fresh(hero,hero,seed,engine.decks[deck],engine.decks[deck]);
  while(g.winner===null){
   engine.ai(g.teams[0],null,1,seed+g.round*137);g.teams[1]=engine.clone(g.teams[0]);
   const out=engine.battle(g.teams,(seed+g.round*193)>>>0,false);
   R[out.win<0?2:out.win]++;engine.settle(g,out);if(g.winner===null)engine.nextRound(g)
  }
  M[g.winner<0?2:g.winner]++;
 }
 return {matches:M,rounds:R}
}
const data={};let total=0;
for(const hero of E.heroes)for(const deck of Object.keys(E.decks)){
 const before=mirror(old,hero,deck),after=mirror(E,hero,deck);
 data[hero+'/'+deck]={before,after};total+=1000;
 const delta=Math.abs(after.matches[0]-after.matches[1])/500;
 assert(delta<.08,'Excessive mirrored match orientation gap '+hero+'/'+deck+' '+delta);
}
assert(data['Gardevoir/assault'].before.matches[1]>=490);
assert(Math.abs(data['Gardevoir/assault'].after.matches[0]-data['Gardevoir/assault'].after.matches[1])<=16);
console.log(JSON.stringify({total,data},null,2))

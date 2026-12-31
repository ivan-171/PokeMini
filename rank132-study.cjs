const E=require(process.env.RANK_ENGINE||'./engine-rank132-reference'),fs=require('fs'),assert=require('node:assert/strict');
const policies=['beginner','simple','coach'],bands=[0,50,100,250,450,700,1000,1500];
const seedOf=(start,i)=>((Math.imul(start+i,0x45d9f3b)^0x77bd0a9)>>>0);
function profile(t,r){let p=E.profile(),q=E.rankedProfile(p);q.rating=r;q.trophies=t;q.bestTrophies=t;return p}
function duel(p,seed,hero,policy,source){
 let g=E.newRankedQuick(p,seed,hero,E.decks[hero==='Gardevoir'?'elemental':'balanced'],source,E.CURRENT_BALANCE);
 let r=E.rng(seed^0x948a4681),q=E.rankedProfile(p),before=[q.trophies,q.rating],o=g.ranked.opponent,turns=0;
 for(;g.winner===null;){let a=g.teams[0],b=g.teams[1];
  for(let j=0;j<8;j++){const legal=a.offers.filter(n=>E.canBuy(a,n));if(!legal.length)break;
   let name=policy==='coach'?E.tacticalAdvice(a).name:legal[Math.floor(r()*legal.length)];if(!name)break;assert(E.buy(a,name));
   // Beginner buys at most two offers per round, no reroll; not a model of real user.
   if(policy==='beginner'&&j===1)break;
  }
  if(policy==='coach')E.playerFormation(a);else if(policy==='simple')E.arrangeTeam(a);
  E.rankedAI(b,g.previousEnemy||null,o.style,(seed+g.round*191)>>>0||1);
  g.previousEnemy=E.clone(a);
  assert(E.settle(g,E.battle(g.teams,(seed+g.round*1237)>>>0,false)));turns++;
  if(!E.nextRound(g))break;
 }
 assert(g.winner!==null);assert(E.recordRanked(p,g));assert(!E.recordRanked(p,g));
 return {t:before[0],r:before[1],t2:q.trophies,r2:q.rating,style:o.style,opp:o.rating,hero:o.hero,deck:o.deck,name:o.name,win:g.winner===0?1:g.winner===1?0:.5,rounds:turns,expected:E.rankExpected(before[1],o.rating)};
}
function main(start,N,S,L){
let grid=[],seasons=[];
for(let policy of policies)for(let t of bands)for(let rating of [900,1100,1500]){let rows=[];
 for(let i=0;i<N;i++){const seed=seedOf(start,i),hero=E.heroes[i%3];rows.push(duel(profile(t,rating),seed,hero,policy,i%2?'own':'random'));}
 grid.push({policy,t,rating,rows});}
console.log('grid',grid.length*N);
for(let policy of policies)for(let initial of [[0,1000],[450,1250],[1000,1600]])for(let i=0;i<S;i++){
 let p=profile(...initial),rows=[],hero=E.heroes[i%3];for(let j=0;j<L;j++){const seed=seedOf(start+900000+i*L,j);rows.push(duel(p,seed,hero,policy,i%2?'own':'random'));}
 seasons.push({policy,initial,hero,source:i%2?'own':'random',rows});
}
console.log('seasons',seasons.length*L);fs.writeFileSync('rank132-'+(process.env.RANK_TAG||'base')+'-'+start+'.json',JSON.stringify({start,N,S,L,grid,seasons}));
}
if(require.main===module)main(+process.argv[2]||7320900,+process.argv[3]||120,+process.argv[4]||18,+process.argv[5]||100);
module.exports={duel,profile,main};

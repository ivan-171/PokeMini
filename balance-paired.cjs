const E=require('./engine.js');
const seedBase=0x9e3779b1;
const combos=E.heroes.flatMap(hero=>Object.keys(E.decks).map(deck=>({hero,deck,tag:hero+'/'+deck})));
const N=180;
function play(a,b,seed,flip=false){
 const sides=flip?[b,a]:[a,b],g=E.fresh(sides[0].hero,sides[1].hero,seed,E.decks[sides[0].deck],E.decks[sides[1].deck]);
 while(g.winner===null){
   for(let s=0;s<2;s++){const id=flip?1-s:s;E.ai(g.teams[s],null,1,(seed+g.round*133+(id?3121:97))>>>0)}
   E.settle(g,E.battle(g.teams,(seed+g.round*137)>>>0,false));
   if(g.winner===null)E.nextRound(g);
 }
 return g.winner<0?.5:((flip?1-g.winner:g.winner)===0?1:0);
}
let result=[],aggregate=Object.fromEntries(combos.map(c=>[c.tag,{points:0,games:0}]));
for(let i=0;i<combos.length;i++)for(let j=i;j<combos.length;j++){
 let a=combos[i],b=combos[j],a0=0,a1=0,sum=0,ss=0,swings=0;
 for(let k=0;k<N;k++){let seed=Math.imul(k+1,seedBase)>>>0,x=play(a,b,seed,false),y=play(a,b,seed,true),mean=(x+y)/2;a0+=x;a1+=y;sum+=mean;ss+=mean*mean;swings+=x!==y;}
 let p=sum/N,se=Math.sqrt(Math.max(0,(ss-N*p*p)/(N-1))/N);
 result.push({a:a.tag,b:b.tag,aSide0:+(a0/N).toFixed(3),aSide1:+(a1/N).toFixed(3),score:+p.toFixed(3),lo:+Math.max(0,p-1.96*se).toFixed(3),hi:+Math.min(1,p+1.96*se).toFixed(3),swings});
 if(i!==j){aggregate[a.tag].points+=2*sum;aggregate[b.tag].points+=2*(N-sum);aggregate[a.tag].games+=2*N;aggregate[b.tag].games+=2*N}
}
console.log(JSON.stringify({matches:result.length*N*2,pairedSeeds:N,result,aggregate:Object.entries(aggregate).map(([tag,r])=>({tag,score:r.points/r.games,games:r.games})).sort((a,b)=>b.score-a.score)},null,2));

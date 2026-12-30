const E=require(process.argv[2]||'./engine.js');
const N=Number(process.argv[3]||120),M=Number(process.argv[4]||320),base=Number(process.argv[5]||0x62a09e13)>>>0;
const all=E.heroes.flatMap(hero=>Object.keys(E.decks).map(deck=>({hero,deck,tag:hero+'/'+deck})));
const policies=['normal','aggression','support'];
function arrange(team){
 const slots=[[2,0],[1,0],[3,0],[0,0],[4,0],[2,1],[1,1],[3,1],[2,2],[0,1],[4,1],[1,2],[3,2],[0,2],[4,2]];
 const order=[...team].sort((a,b)=>E.units[a.name].range-E.units[b.name].range||E.units[b.name].hp-E.units[a.name].hp||a.name.localeCompare(b.name));let used=new Set();
 for(const u of order){const d=E.units[u.name],slot=slots.filter(x=>!used.has(x.toString())).sort((a,b)=>{let pos=v=>d.range>1?(2-v[1])*10+Math.abs(v[0]-2):v[1]*10+Math.abs(v[0]-2);return pos(a)-pos(b)})[0];used.add(slot.toString());[u.x,u.y]=slot}
}
function buyPolicy(p,policy,seed){
 if(policy==='normal'){E.ai(p,null,1,seed);return}
 let rng=E.rng(seed);
 for(let i=0;i<8;i++){const opts=p.offers.filter(n=>E.canBuy(p,n));if(!opts.length){if(p.energy>=3&&E.reroll(p))continue;break}
 let existing=p.team.map(u=>u.name),support=existing.filter(n=>['Sylveon','Gardevoir','Ampharos','Breloom'].includes(n)).length,tank=existing.filter(n=>E.units[n].hp>=28).length;
 let scored=opts.map(n=>{const d=E.units[n],inTeam=existing.includes(n);let v=policy==='aggression'?(d.atk/d.rate*6+d.hp*.1+d.range*.8)/d.cost:(d.hp*.28+d.atk/d.rate*3+d.range*1.1)/d.cost+(!tank&&d.hp>=28?2.5:0)+(['Sylveon','Ampharos','Breloom'].includes(n)&&support<2?2:0);return [n,v+(inTeam?.2:1)+rng()*.7]});
 scored.sort((a,b)=>b[1]-a[1]);E.buy(p,scored[0][0]);
 }arrange(p.team)
}
function match(a,b,seed,policy,flip=false,aiLevel=null){
 let sides=flip?[b,a]:[a,b],g=E.fresh(sides[0].hero,sides[1].hero,seed,E.decks[sides[0].deck],E.decks[sides[1].deck]);let previous=null;
 while(g.winner===null){
  for(let s=0;s<2;s++){
   const id=flip?1-s:s,seed2=(seed+g.round*193+(id?3137:97))>>>0;
   if(aiLevel!==null&&id===1)E.ai(g.teams[s],previous,aiLevel,seed2);else buyPolicy(g.teams[s],policy,seed2)
  }
  E.settle(g,E.battle(g.teams,(seed+g.round*313)>>>0,false));previous=E.clone(g.teams[flip?1:0]);
  if(g.winner===null)E.nextRound(g)
 }
 return g.winner<0?.5:((flip?1-g.winner:g.winner)===0?1:0)
}
const matrix={},agg={};
for(const policy of policies){let rows=[],rating=Object.fromEntries(all.map(c=>[c.tag,{score:0,n:0}]));for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){let a=all[i],b=all[j],sum=0,square=0,side=0;for(let k=0;k<N;k++){const seed=(Math.imul(k+1,0x6d2b79f5)^base)>>>0,x=match(a,b,seed,policy,false),y=match(a,b,seed,policy,true),m=(x+y)/2;sum+=m;square+=m*m;side+=x-y}let mean=sum/N,se=Math.sqrt(Math.max(0,(square-N*mean*mean)/(N-1))/N);rows.push({a:a.tag,b:b.tag,score:mean,lo:mean-1.96*se,hi:mean+1.96*se,orientation:side/N});
 rating[a.tag].score+=sum;rating[a.tag].n+=N;rating[b.tag].score+=N-sum;rating[b.tag].n+=N
 }matrix[policy]=rows;agg[policy]=Object.entries(rating).map(([tag,z])=>({tag,score:z.score/z.n})).sort((a,b)=>b.score-a.score)}
const difficulty=[];for(const policy of policies){let levels=[];for(let level=0;level<3;level++){let sum=0,n=0;for(let k=0;k<M;k++){let seed=(Math.imul(k+1,0x85ebca6b)^base^0x948a4681)>>>0;let a=all[k%all.length],b=all[(Math.floor(k/all.length)+k*5)%all.length];sum+=match(a,b,seed,policy,false,level)+match(a,b,seed,policy,true,level);n+=2}levels.push({level,score:sum/n,matches:n})}difficulty.push({policy,levels})}
// Matched same-cost unit replacement, fixed team composition, opponents and seed.
const groups={};for(const n of E.minis)(groups[E.units[n].cost]??=[]).push(n);
function fixed(hero,minis,stars){let p={team:[{name:hero,star:0,x:0,y:0},...minis.map((name,i)=>({name,star:stars[i]||0,x:0,y:0}))]};arrange(p.team);return p}
function pick(r,arr,n){let copy=arr.slice();let out=[];for(let i=0;i<n;i++)out.push(copy.splice(Math.floor(r()*copy.length),1)[0]);return out}
function point(a,b,seed,flip){let out=E.battle(flip?[b,a]:[a,b],seed,false);return out.win<0?.5:((flip?1-out.win:out.win)===0?1:0)}
let swaps=[];for(let group of Object.values(groups))for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
 let a=group[i],b=group[j],sum=0,ss=0,sA=0,sB=0;
 for(let k=0;k<M*2;k++){let seed=(Math.imul(k+1,0x27d4eb2d)^base^0x163ed2f1)>>>0,r=E.rng(seed),hero=E.heroes[k%3],opHero=E.heroes[Math.floor(r()*3)],others=pick(r,E.minis.filter(x=>x!==a&&x!==b),2),stars=[k%3,Math.floor(r()*2),Math.floor(r()*2)],teamA=fixed(hero,[a,...others],stars),teamB=fixed(hero,[b,...others],stars),opp=fixed(opHero,pick(r,E.minis,3),[k%3,Math.floor(r()*2),Math.floor(r()*2)]);
  const x=(point(teamA,opp,seed,false)+point(teamA,opp,seed,true))/2,y=(point(teamB,opp,seed,false)+point(teamB,opp,seed,true))/2,d=x-y;sum+=d;ss+=d*d;sA+=x;sB+=y
 }
 const n=M*2,delta=sum/n,se=Math.sqrt(Math.max(0,(ss-n*delta*delta)/(n-1))/n);swaps.push({a,b,cost:E.units[a].cost,aScore:sA/n,bScore:sB/n,delta,lo:delta-1.96*se,hi:delta+1.96*se,contexts:n})
}
console.log(JSON.stringify({base,N,M,matrixGames:3*36*N*2,difficultyGames:3*3*M*2,swapBattles:swaps.length*M*2*4,matrix,agg,difficulty,swaps},null,2))

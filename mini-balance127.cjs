const E=require('./engine'),fs=require('fs');
const groups=Object.groupBy?Object.groupBy(E.minis,n=>E.units[n].cost):E.minis.reduce((o,n)=>((o[E.units[n].cost]??=[]).push(n),o),{});
const pairs=Object.values(groups).flatMap(ns=>ns.flatMap((a,i)=>ns.slice(i+1).map(b=>[a,b])));
const hash=(x,k)=>((Math.imul(x^k,0x45d9f3b)^Math.imul(x>>>16,0x27d4eb2d))>>>0);
function pick(r,arr,n){let p=arr.slice(),out=[];for(let i=0;i<n;i++)out.push(p.splice(Math.floor(r()*p.length),1)[0]);return out}
function mean(x){return x.reduce((s,v)=>s+v,0)/x.length}
function stat(x){let m=mean(x),se=Math.sqrt(x.reduce((s,v)=>s+(v-m)**2,0)/Math.max(1,x.length-1)/x.length);return {n:x.length,delta:m,lo:m-1.96*se,hi:m+1.96*se}}
function match(seed,hero,oppHero,deck,oppDeck,level,flip,n){
 let g=E.fresh(hero,oppHero,seed,deck,oppDeck);g.ranked={format:'bo3'};E.enableBalance(g);if(flip)g.teams.reverse();let s=flip?1:0,prev=null,p=g.teams[s],o=g.teams[1-s],spend=0;
 for(let i=1;i<=5;i++){for(let j=0;j<8;j++){let v=E.tacticalAdvice(p).name;if(!v)break;if(!E.buy(p,v))throw Error('illegal')}
 E.playerFormation(p);E.rankedAI(o,prev,level,seed+i*191);prev=E.clone(p);E.settle(g,E.battle(g.teams,seed+i*1237,false)); if(!E.nextRound(g))break}
 if(g.winner===null)throw Error('unfinished');let u=p.team.find(x=>x.name===n);
 return {score:g.winner<0?.5:g.winner===s?1:0,bought:!!u,star:u?.star??null,energy:p.energy};
}
function fixed(hero,names,stars,formation){let p={balanceVersion:E.BALANCE,team:[{name:hero,star:0,x:0,y:0},...names.map((name,i)=>({name,star:stars[i],x:0,y:0}))]};
 if(formation==='middle')E.playerFormation(p);else if(formation==='old')E.arrangeTeam(p);else throw Error('formation');
 return p}
function point(a,b,seed,flip){let o=E.battle(flip?[b,a]:[a,b],seed,false);return o.win<0?.5:(o.win===(flip?1:0)?1:0)}
function one(a,b,k,start){
 const seed=hash(start+k,0x48742fba),r=E.rng(seed),hero=E.heroes[k%3],oppHero=E.heroes[Math.floor(r()*3)],level=Math.floor(k/3)%5;
 const common=pick(r,E.minis.filter(n=>n!==a&&n!==b),4);let da=common.slice(),db=common.slice(),idx=k%5;da.splice(idx,0,a);db.splice(idx,0,b);
 const od=pick(r,E.minis,5);
 const ma=[false,true].map(f=>match(seed,hero,oppHero,da,od,level,f,a)),mb=[false,true].map(f=>match(seed,hero,oppHero,db,od,level,f,b));
 const aScore=mean(ma.map(x=>x.score)),bScore=mean(mb.map(x=>x.score));
 const star=Math.floor(k/15)%3,teamN=1+Math.floor(k/45)%4,other=common.slice(0,teamN),stars=[star,...other.map(()=>Math.floor(r()*3))],ownA=[a,...other],ownB=[b,...other];
 let op=fixed(oppHero,pick(r,E.minis,ownA.length),[star,...other.map(()=>Math.floor(r()*3))],k%2?'old':'middle');
 // Same seed and exact same opponent. Optimized vs old formations; mixed role swaps
 // may reposition other members, so this is a total substitution effect under respective layout.
 let fx={};
 for(let formation of ['middle','old']){
 let pa=fixed(hero,ownA,stars,formation),pb=fixed(hero,ownB,stars,formation);
 fx[formation]=mean([false,true].map(f=>point(pa,op,seed,f)-point(pb,op,seed,f)));
 }
 // Same slot sensitivity check: replace unit in already legal formation.
 let pa=fixed(hero,ownA,stars,'middle'),pb=E.clone(pa);pb.team.find(t=>t.name===a).name=b;
 let mirrored=E.clone(pb);mirrored.team.forEach(t=>t.x=4-t.x);
 fx.fixed=mean([false,true].map(f=>point(pa,op,seed,f)-point(pb,op,seed,f)));
 return {k,hero,level,star,teamN,front:other.filter(n=>E.units[n].range===1).length,aScore,bScore,delta:aScore-bScore,aBuy:mean(ma.map(x=>+x.bought)),bBuy:mean(mb.map(x=>+x.bought)),aStar:mean(ma.map(x=>x.star??0)),bStar:mean(mb.map(x=>x.star??0)),...fx};
}
function study(start,n){
 const out=[];
 for(let [a,b] of pairs){let rows=Array.from({length:n},(_,k)=>one(a,b,k,start));let summarize=rs=>({match:stat(rs.map(x=>x.delta)),middle:stat(rs.map(x=>x.middle)),old:stat(rs.map(x=>x.old)),fixed:stat(rs.map(x=>x.fixed)),aScore:mean(rs.map(x=>x.aScore)),bScore:mean(rs.map(x=>x.bScore)),aBuy:mean(rs.map(x=>x.aBuy)),bBuy:mean(rs.map(x=>x.bBuy)),aStar:mean(rs.map(x=>x.aStar)),bStar:mean(rs.map(x=>x.bStar))});
 let item={a,b,cost:E.units[a].cost,...summarize(rows),by:{}}; for(let field of ['hero','level','star','teamN','front']){item.by[field]={};for(let val of new Set(rows.map(x=>x[field])))item.by[field][val]=summarize(rows.filter(x=>x[field]===val))}
 out.push({...item,rows});console.log(a,b,...['match','middle','old','fixed'].map(x=>(100*item[x].delta).toFixed(1)),item.aBuy.toFixed(2),item.bBuy.toFixed(2));
 }
 return {start,n,pairCount:pairs.length,fullMatches:pairs.length*n*4,fixedBattles:pairs.length*n*12,pairs:out}
}
if(require.main===module){let start=+process.argv[2]||812400,n=+process.argv[3]||180;fs.writeFileSync('mini-balance127-'+start+'.json',JSON.stringify(study(start,n)))}
module.exports={study,one,pairs};

const E=require(process.argv[2]||'./engine.js'),old=require('./engine-v60-reference.js'),assert=require('node:assert/strict');
const N=Number(process.argv[3]||480),seedBase=Number(process.argv[4]||0x6a764f2d)>>>0,newNames=['Arcanine','Crobat','Lapras','Umbreon'];
function pick(r,arr,n){let c=arr.slice(),out=[];for(let i=0;i<n;i++)out.push(c.splice(Math.floor(r()*c.length),1)[0]);return out}
function fixed(hero,minis,stars){let p={team:[{name:hero,star:0,x:0,y:0},...minis.map((name,i)=>({name,star:stars[i]||0,x:0,y:0}))]};E.arrangeTeam(p);return p}
function point(a,b,seed,flip){let o=E.battle(flip?[b,a]:[a,b],seed,false);return o.win<0?.5:((flip?1-o.win:o.win)===0?1:0)}
let detailed=[],summary=[];
for(let n of newNames){let comps=old.minis.filter(x=>old.units[x].cost===E.units[n].cost),allD=0,allN=0;for(let m of comps){let sum=0,square=0,sa=0,sb=0;for(let k=0;k<N;k++){let seed=(Math.imul(k+1,0x71ac26f)^seedBase)>>>0,r=E.rng(seed),hero=E.heroes[k%3],opHero=E.heroes[Math.floor(r()*3)],other=pick(r,old.minis.filter(x=>x!==m),2),stars=[k%3,Math.floor(r()*2),Math.floor(r()*2)],a=fixed(hero,[n,...other],stars),b=fixed(hero,[m,...other],stars),opp=fixed(opHero,pick(r,old.minis,3),[k%3,Math.floor(r()*2),Math.floor(r()*2)]);
let x=(point(a,opp,seed,false)+point(a,opp,seed,true))/2,y=(point(b,opp,seed,false)+point(b,opp,seed,true))/2,d=x-y;sum+=d;square+=d*d;sa+=x;sb+=y}
let mean=sum/N,se=Math.sqrt(Math.max(0,(square-N*mean*mean)/(N-1))/N);detailed.push({n,m,nScore:sa/N,mScore:sb/N,delta:mean,lo:mean-1.96*se,hi:mean+1.96*se});allD+=sum;allN+=N
}summary.push({name:n,avgDelta:allD/allN})}
console.log(JSON.stringify({N,seedBase,battles:detailed.length*N*4,summary,detailed},null,2))

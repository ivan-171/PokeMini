const E=require('./engine-budget147-reference'),fs=require('fs'),A=require('node:assert/strict');
const start=+process.argv[2]||147001, n=+process.argv[3]||24;
const hs=E.heroes,rosters=E.budgetRosters;
const seedOf=(i,j)=>((Math.imul(i+start,0x45d9f3b)^Math.imul(j+1,0x27d4eb2d))>>>0)||1;
function make(h,k,s,formation='legacy'){
 let p=E.fresh(h,h,s).teams[0];E.initBudgetGame({teams:[p]});for(const name of rosters[k].names)A(E.budgetAdd(p,name));E.arrangeTeam(p);
 if(formation==='middle'){
  const melee=p.team.filter(u=>E.units[u.name].range===1).sort((a,b)=>E.units[b.name].hp-E.units[a.name].hp);
  const ranged=p.team.filter(u=>E.units[u.name].range>1).sort((a,b)=>E.units[a.name].range-E.units[b.name].range||E.units[b.name].hp-E.units[a.name].hp);
  const front=[[2,0],[1,0],[3,0],[0,0],[4,0]],mid=[[2,1],[1,1],[3,1],[0,1],[4,1]];
  melee.forEach((u,i)=>{[u.x,u.y]=front[i]});ranged.forEach((u,i)=>{[u.x,u.y]=mid[i]})
 }
 A(E.budgetReady(p));A.equal(new Set(p.team.map(u=>u.x+','+u.y)).size,p.team.length);return p;
}
const fixed=hs.map(h=>rosters.findIndex(z=>{let p=E.fresh(h,h,1).teams[0];E.initBudgetGame({teams:[p]});return JSON.stringify(z.names)===JSON.stringify(E.budgetCompletion(p))}));
const r=E.rng(start),order=rosters.map((_,k)=>[k,r()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
// Opponent pool rotates through every roster equally across own roster, and is shared for all captains.
let data=[],count=0;
for(let hi=0;hi<hs.length;hi++){
 let rows=[];
 for(let k=0;k<rosters.length;k++){
  let row={k,names:rosters[k].names,by:hs.map(()=>({legacy:0,middle:0,n:0}))};
  for(let j=0;j<n;j++){
   let l=order[(k+j)%order.length],s=seedOf(k,j);
   for(let ei=0;ei<hs.length;ei++){
    const enemy=make(hs[ei],l,s);
    for(const f of ['legacy','middle']){
     let me=make(hs[hi],k,s,f);
     for(const side of [0,1]){
      const b=E.battle(side?[enemy,me]:[me,enemy],s,false);
      row.by[ei][f]+=b.win===side?1:b.win===-1?.5:0;if(f==='legacy')row.by[ei].n++;count++;
     }
    }
   }
  }
  rows.push(row);
 }
 data.push({h:hs[hi],fixed:fixed[hi],rows});
 console.log(hs[hi],count,JSON.stringify(rows[fixed[hi]]),rows.reduce((s,x)=>s+x.by.reduce((t,y)=>t+y.legacy,0),0)/(118*n*6),rows.reduce((s,x)=>s+x.by.reduce((t,y)=>t+y.middle,0),0)/(118*n*6));
}
fs.writeFileSync('budget147-fixed-'+start+'.json',JSON.stringify({start,n,count,data}));

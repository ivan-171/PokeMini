const fs=require('fs'),A=require('node:assert/strict');
const source=fs.readFileSync('engine-budget147-reference.js','utf8');
const middle=process.argv[5]==='middle';
const specs={base:[27,3,5,3,40,4,6],heal2:[27,3,5,2,40,4,6],heal7:[27,3,7,3,40,4,6],heal2swHP:[27,3,5,2,44,4,6],heal2swAtk:[27,3,5,2,40,5,6],heal7swHP:[27,3,7,3,44,4,6],heal7swAtk:[27,3,7,3,40,5,6],heal2luc5:[27,3,5,2,40,4,5],heal7luc5:[27,3,7,3,40,4,5]};
function moduleFor(k){
 const [hp,atk,heal,rate,swHP,swAtk,lucBonus]=specs[k],m={exports:{}};
 const s=source.replace('Gardevoir:{id:282,cost:0,hp:27,atk:3,','Gardevoir:{id:282,cost:0,hp:'+hp+',atk:'+atk+',').replace("u.name==='Gardevoir'&&u.hits%3===0","u.name==='Gardevoir'&&u.hits%"+rate+"===0").replace("u.name==='Gardevoir'?5:","u.name==='Gardevoir'?"+heal+":");
 Function('module','exports',s.replace("Swampert:{id:260,cost:0,hp:40,atk:4,","Swampert:{id:260,cost:0,hp:"+swHP+",atk:"+swAtk+",").replace("u.name==='Lucario'&&u.hits%3===0){hit+=6;","u.name==='Lucario'&&u.hits%3===0){hit+="+lucBonus+";"))(m,m.exports);return m.exports;
}
const n=+process.argv[2]||12,start=+process.argv[3]||147484,variants=(process.argv[4]||Object.keys(specs).join(',')).split(','),data=[];
for(let v of variants){
 let E=moduleFor(v),hs=E.heroes,rosters=E.budgetRosters;
 const r=E.rng(start),order=rosters.map((_,k)=>[k,r()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
 const make=(hero,names,s)=>{let p=E.side(hero,s);E.initBudgetGame({teams:[p]});for(let name of names)A(E.budgetAdd(p,name));E.arrangeTeam(p);if(middle){const melee=p.team.filter(u=>E.units[u.name].range===1).sort((a,b)=>E.units[b.name].hp-E.units[a.name].hp),ranged=p.team.filter(u=>E.units[u.name].range>1).sort((a,b)=>E.units[a.name].range-E.units[b.name].range||E.units[b.name].hp-E.units[a.name].hp);melee.forEach((u,i)=>{[u.x,u.y]=[[2,0],[1,0],[3,0],[0,0],[4,0]][i]});ranged.forEach((u,i)=>{[u.x,u.y]=[[2,1],[1,1],[3,1],[0,1],[4,1]][i]});}return p};
 const rows=[];
 for(let k=0;k<rosters.length;k++){
  const z=rosters[k],row={k,names:z.names,by:hs.map(()=>hs.map(()=>0)),n:n*2};
  for(let j=0;j<n;j++){
   let l=order[(k+j)%order.length],s=((Math.imul(k+start,0x45d9f3b)^Math.imul(j+1,0x27d4eb2d))>>>0)||1;
   for(let hi=0;hi<3;hi++)for(let ei=0;ei<3;ei++){
    // The pair is same cost and identical roster selection in all variants; no opponent peeking.
    let p=make(hs[hi],z.names,s),o=make(hs[ei],rosters[l].names,s);
    for(let side of [0,1]){let b=E.battle(side?[o,p]:[p,o],s,false);row.by[hi][ei]+=b.win===side?1:b.win===-1?.5:0}
   }
  }rows.push(row);
 }
 let summary=hs.map((h,i)=>hs.map((_,j)=>rows.reduce((s,x)=>s+x.by[i][j],0)/(rows.length*2*n)));
 console.log(v,JSON.stringify(summary));data.push({v,summary,rows});
}
fs.writeFileSync('budget147-holdout-'+start+'.json',JSON.stringify({n,start,variants,specs,middle,data}));

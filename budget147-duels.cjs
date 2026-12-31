const E=require('./engine-budget147-reference'),fs=require('fs'),A=require('node:assert/strict');
const training=require('./budget147-fixed-147001.json');
const n=+process.argv[2]||180,start=+process.argv[3]||147103, variants=(process.argv[4]||'base,oldMiddle,newLegacy,newMiddle,robustMiddle').split(','),levels=(process.argv[5]||'1,2').split(',').map(Number);
const hs=E.heroes,rosters=E.budgetRosters;
const ratings={};
for(const h of training.data){
 ratings[h.h]={};
 for(const f of ['legacy','middle','robust']){
  const val=r=>{let v=r.by.map(x=>x[f==='robust'?'middle':f]/x.n);return f==='robust'?.6*Math.min(...v)+.4*v.reduce((a,b)=>a+b)/3:v.reduce((a,b)=>a+b)/3};
  ratings[h.h][f]=h.rows.slice().sort((a,b)=>val(b)-val(a)||a.k-b.k).map(r=>r.k)
 }
}
function arrange(p,formation){
 E.arrangeTeam(p);if(!formation)return;
 const melee=p.team.filter(u=>E.units[u.name].range===1).sort((a,b)=>E.units[b.name].hp-E.units[a.name].hp);
 const ranged=p.team.filter(u=>E.units[u.name].range>1).sort((a,b)=>E.units[a.name].range-E.units[b.name].range||E.units[b.name].hp-E.units[a.name].hp);
 melee.forEach((u,i)=>{[u.x,u.y]=[[2,0],[1,0],[3,0],[0,0],[4,0]][i]});ranged.forEach((u,i)=>{[u.x,u.y]=[[2,1],[1,1],[3,1],[0,1],[4,1]][i]});
}
function duel(seed,hero,enemy,flip,variant,level){
 let g=E.fresh(hero,enemy,seed);g.matchType='budget';E.initBudgetGame(g);if(flip)g.teams.reverse();let side=flip?1:0;let rounds=[];
 while(g.winner===null){
  let p=g.teams[side],o=g.teams[1-side];
  if(g.round===1){
   if(['base','oldMiddle'].includes(variant))A(E.budgetComplete(p));
   else{const mode=variant==='newLegacy'?'legacy':variant==='newMiddle'?'middle':'robust';for(const name of rosters[ratings[hero][mode][0]].names)A(E.budgetAdd(p,name));}
   arrange(p,variant.endsWith('Middle'));
  }
  E.aiBudget(o,g.previousEnemy||null,level,(seed+g.round*191)>>>0||1,'diverse-v1');A(E.budgetReady(o));A(E.budgetReady(p));g.previousEnemy=E.clone(p);
  const out=E.battle(g.teams,(seed+g.round*1237)>>>0,false);A(E.settle(g,out));rounds.push([out.win===side?1:out.win===-1?.5:0,out.ratio[side],out.ratio[1-side]]);
  if(!E.nextRound(g))break;
 }
 return {w:g.winner===-1?.5:g.winner===side?1:0,rounds};
}
const data=[];
for(let level of levels){
 const rows=[];
 for(let i=0;i<n;i++){
 const seed=((Math.imul(i+start,0x45d9f3b)^0x933fbe7)>>>0)||1,hero=hs[i%3],enemy=hs[Math.floor(i/3)%3],row={i,hero,enemy};
 for(let v of variants)row[v]=[false,true].map(f=>duel(seed,hero,enemy,f,v,level));rows.push(row);
 }
 data.push({level,rows});
 for(let h of hs){let a=rows.filter(x=>x.hero===h);console.log(level,h,Object.fromEntries(variants.map(v=>[v,+(a.reduce((s,x)=>s+x[v][0].w+x[v][1].w,0)/a.length/2*100).toFixed(2)])))}
}
console.log('recommended',Object.fromEntries(hs.map(h=>[h,Object.fromEntries(Object.keys(ratings[h]).map(f=>[f,rosters[ratings[h][f][0]].names]))])));
fs.writeFileSync('budget147-duels-'+start+'.json',JSON.stringify({n,start,variants,levels,ratings,data}));

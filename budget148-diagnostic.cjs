const fs=require('fs'),A=require('node:assert/strict'),{create}=require('./budget148-specs.cjs');const past=JSON.parse(fs.readFileSync('budget147-matchholdout-147903.json'));
const rows=past.data.find(x=>x.level===1&&x.policy==='beginner').rows,summary=[];
for(const v of ['base','strong']){
 const E=create(v),out=[];
 for(const q of rows)for(let flip of [false,true]){
 let seed=((Math.imul(q.i+past.start,0x45d9f3b)^0x933fbe7)>>>0)||1,side=flip?1:0,g=E.fresh(q.hero,q.enemy,seed),r=E.rng(seed^0x948a4681);g.matchType='budget';E.initBudgetGame(g);if(flip)g.teams.reverse();let p=g.teams[side],o=g.teams[1-side],z=E.budgetRosters[Math.floor(r()*E.budgetRosters.length)];for(const name of z.names)A(E.budgetAdd(p,name));for(const u of [...p.team])E.move(p,u.name,Math.floor(r()*5),Math.floor(r()*3));
 E.aiBudget(o,null,1,(seed+191)>>>0||1,'diverse-v1');let b=E.battle(g.teams,(seed+1237)>>>0,true);
 const ref=q[v==='base'?'base':'heal2swHP'][side].rounds[0];A.equal(b.win===side?1:b.win===-1?.5:0,ref[0]);A.equal(b.ratio[side],ref[1]);A.equal(b.ratio[1-side],ref[2]);
 let info=[];
 for(let s=0;s<2;s++)if(g.teams[s].hero==='Gardevoir'){
  let first=null,firstKO=null,nominal=0,wasteMin=0,wasteMax=0,full=0,heals=0;
  for(let i=1;i<b.frames.length;i++){let f=b.frames[i],pre=b.frames[i-1];if(firstKO===null&&f.units.some(u=>u.side===s&&u.hp===0))firstKO=f.t;
   for(let ev of f.events.filter(e=>e.type==='heal'&&e.from===s+'Gardevoir')){
    if(first===null)first=f.t;let old=pre.units.find(u=>u.uid===ev.to);A(old&&old.hp>0);
    let incoming=f.events.filter(e=>e.type==='hit'&&e.to===ev.to).reduce((a,e)=>a+e.n,0),others=f.events.filter(e=>e.type==='heal'&&e.to===ev.to&&e.from!==s+'Gardevoir').reduce((a,e)=>a+e.n,0),room=old.max-old.hp+incoming;
    nominal+=ev.n;wasteMin+=Math.max(0,ev.n-room);wasteMax+=Math.max(0,ev.n-Math.max(0,room-others));heals++;if(old.hp===old.max)full++;
   }
  }
  info.push({s,first,firstKO,nominal,wasteMin,wasteMax,full,heals});
 }
 out.push({i:q.i,hero:q.hero,enemy:q.enemy,side,roster:z.names,positions:p.team.map(u=>[u.name,u.x,u.y]),opponent:o.team.map(u=>[u.name,u.x,u.y]),roundWin:ref[0],matchWin:q[v==='base'?'base':'heal2swHP'][side].w,info});
 }
 summary.push({v,out});
}
fs.writeFileSync('budget148-diagnostic.json',JSON.stringify(summary));

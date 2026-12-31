const fs=require('fs'),E=require('./engine');
function stats(xs,z=1.96){let n=xs.length,m=xs.reduce((s,x)=>s+x,0)/n,se=Math.sqrt(xs.reduce((s,x)=>s+(x-m)**2,0)/Math.max(1,n-1)/n);return {n,delta:m,lo:m-z*se,hi:m+z*se,se}}
function summarize(d){
 const result={start:d.start,n:d.n,fullMatches:d.fullMatches,fixedBattles:d.fixedBattles,pairs:d.pairs.map(({rows,...x})=>x),minis:[]};
 for(let a of E.minis){let peer=d.pairs.filter(p=>p.a===a||p.b===a);if(!peer.length)continue;
 let rows=Array.from({length:d.n},(_,i)=>{let rs=peer.map(p=>({p,r:p.rows[i]})),out={};for(let k of ['delta','middle','old','fixed'])out[k]=rs.reduce((s,{p,r})=>s+(p.a===a?1:-1)*r[k],0)/rs.length;return out});
 let x={a,cost:E.units[a].cost,role:E.units[a].role,peers:peer.length};for(let k of ['delta','middle','old','fixed'])x[k]=stats(rows.map(r=>r[k]));result.minis.push(x);
 }
 return result;
}
if(require.main===module){
 let d=JSON.parse(fs.readFileSync(process.argv[2]));let s=summarize(d);fs.writeFileSync(process.argv[3]||'mini-balance127-summary.json',JSON.stringify(s,null,2));
 for(let q of s.minis.sort((a,b)=>a.cost-b.cost||b.delta.delta-a.delta.delta))console.log(q.a,q.cost,...['delta','middle','old','fixed'].map(k=>[q[k].delta,q[k].lo,q[k].hi].map(x=>(100*x).toFixed(1)).join('/')));
}
module.exports={summarize,stats};

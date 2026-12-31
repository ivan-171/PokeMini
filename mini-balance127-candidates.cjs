const E=require('./engine'),{one,pairs}=require('./mini-balance127.cjs'),{stats}=require('./mini-balance127-summary.cjs'),fs=require('fs');
const variants={base:{},breloomHP:{Breloom:{hp:18}},breloomAtk:{Breloom:{atk:5}},breloomBoth:{Breloom:{hp:17,atk:5}},magnetonHP:{Magneton:{hp:11}},crobatHP:{Crobat:{hp:13}},ampharosHP:{Ampharos:{hp:22}},ampharosAtk:{Ampharos:{atk:5}},umbreonHP:{Umbreon:{hp:29}},umbreonAtk:{Umbreon:{atk:4}}};
let start=+process.argv[2]||812400,n=+process.argv[3]||120;
const base=E.clone(E.units),out={start,n,variants:{}};
for(const [v,changes] of Object.entries(variants)){
 for(const [name,data] of Object.entries(base))Object.assign(E.units[name],data);for(const [name,patch] of Object.entries(changes))Object.assign(E.units[name],patch);
 let subjects=Object.keys(changes),rows=[];
 // Targeted screen only; a candidate's effect on all peers and overall difficulty
 // still needs independent validation before release.
 let comp= v==='base'?pairs.filter(p=>p.some(x=>['Breloom','Crobat','Ampharos','Umbreon'].includes(x))):pairs.filter(p=>p.some(x=>subjects.includes(x)));
 for(let [a,b] of comp){let r=Array.from({length:n},(_,k)=>one(a,b,k,start));let x={a,b,...Object.fromEntries(['delta','middle','old','fixed'].map(f=>[f,stats(r.map(z=>z[f]))]))};rows.push(x);}
 out.variants[v]={changes,rows};console.log(v,rows.map(q=>q.a+'/'+q.b+':'+(q.delta.delta*100).toFixed(1)+'/'+(q.middle.delta*100).toFixed(1)).join(' '));
}
for(const [name,data] of Object.entries(base))Object.assign(E.units[name],data);fs.writeFileSync('mini-balance127-candidates.json',JSON.stringify(out,null,2))

const E=require('./engine-rank133-reference');
function signature(a){return [...a].sort().join('|');}
const fields=d=>({front:d.filter(n=>E.units[n].range===1).length,cost:d.reduce((s,n)=>s+E.units[n].cost,0),durable:d.filter(n=>E.unitDefinition(n,{balanceVersion:E.CURRENT_BALANCE}).hp>=25&&E.units[n].range===1).length});
const neighbors={};
for(const [k,d] of Object.entries(E.decks)){
 let a=[d],seen=new Set([signature(d)]);
 for(let i=0;i<5;i++){let b=E.units[d[i]];for(let n of E.minis){let u=E.units[n];if(d.includes(n)||u.cost!==b.cost||(u.range===1)!==(b.range===1))continue;let c=d.slice();c[i]=n;let key=signature(c);if(seen.has(key))continue;seen.add(key);a.push(c);}}
 neighbors[k]=a;
}
function draw(o,seed,variant){
 if(variant==='base')return [...E.decks[o.deck]];
 const r=E.rng((seed^0xc96d3389)>>>0),a=neighbors[o.deck];
 if(variant==='neighbor')return [...a[Math.floor(r()*a.length)]];
 if(variant==='wide')return [...E.randomDeckPool[Math.floor(r()*E.randomDeckPool.length)]];
 if(variant==='hybrid')return r()<.65?[...a[Math.floor(r()*a.length)]]:[...E.randomDeckPool[Math.floor(r()*E.randomDeckPool.length)]];
 throw Error(variant);
}
module.exports={draw,neighbors,fields,signature}

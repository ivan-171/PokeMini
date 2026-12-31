const E=require('./engine-v126-reference'),fs=require('fs'),{set,match}=require('./mini-balance128.cjs'),{stats}=require('./mini-balance127-summary.cjs');
const variants={base:{},...JSON.parse(fs.readFileSync('mini-balance128-holdout-variants.json','utf8'))};
const start=+process.argv[2]||2138400,n=+process.argv[3]||180;
const decks=Object.values(E.decks),pol=['coach','simple','ai'];
const cases=[];
for(let k=0;k<n;k++){let seed=((Math.imul(start+k,0x45d9f3b)^0x76a0be1)>>>0),r=E.rng(seed),a=E.heroes[k%3],b=E.heroes[Math.floor(r()*3)],da=k%4?E.randomDeck(seed):decks[Math.floor(r()*decks.length)],db=k%3?E.randomDeck(seed^918):decks[Math.floor(r()*decks.length)];cases.push({seed,a,b,da,db})}
let out={start,n,variants:{}};
for(let [name,v] of Object.entries(variants)){set(v);let rows=[];for(let level=0;level<5;level++)for(let policy of pol){let group=[];for(let c of cases){let a=match(c.seed,c.a,c.b,c.da,c.db,level,false,policy),b=match(c.seed,c.a,c.b,c.da,c.db,level,true,policy);group.push((a.score+b.score)/2)}let ref=out.variants.base?.find(r=>r.level===level&&r.policy===policy)?.rows??group;let diff=group.map((x,i)=>x-ref[i]);let q={level,policy,rate:group.reduce((a,b)=>a+b,0)/n,pairedChange:stats(diff),rows:group};rows.push(q);console.log(name,level,policy,q.rate,q.pairedChange.delta)}out.variants[name]=rows}
set({});fs.writeFileSync('mini-balance128-benchmark-'+start+'.json',JSON.stringify(out));

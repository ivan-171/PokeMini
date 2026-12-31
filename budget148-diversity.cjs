const {create,specs}=require('./budget148-specs.cjs');const fs=require('fs');const n=720,start=148817,variants=process.argv.slice(2);
let rows=[];
for(let v of variants){let E=create(v);let counts={};for(let i=0;i<n;i++){let seed=((Math.imul(i+start,0x45d9f3b)^0x933fbe7)>>>0)||1;for(let hero of E.heroes){let p=E.side(hero,seed);E.initBudgetGame({teams:[p]});E.aiBudget(p,null,2,seed,'diverse-v1');let key=p.team.filter(u=>u.name!==hero).map(u=>u.name).sort().join(',');counts[key]=(counts[key]||0)+1;}}let x=Object.values(counts),total=x.reduce((a,b)=>a+b,0);rows.push({v,n:total,distinct:x.length,effective:1/x.reduce((a,b)=>a+(b/total)**2,0),max:Math.max(...x),counts});}
console.log(rows.map(({counts,...x})=>x));fs.writeFileSync('budget148-diversity.json',JSON.stringify(rows));

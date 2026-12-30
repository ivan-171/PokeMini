const E=require('./engine.js'),assert=require('node:assert/strict');let legal=0,deadEnds=0,complete=0;
for(let mask=0;mask<1<<E.minis.length;mask++){
 const chosen=E.minis.filter((_,i)=>mask&(1<<i)),spent=chosen.reduce((n,x)=>n+E.units[x].cost,0);
 if(chosen.length>4||spent>10)continue;let g=E.fresh('Lucario','Swampert',mask+1);g.matchType='budget';E.initBudgetGame(g);let p=g.teams[0];for(let n of chosen)assert(E.budgetAdd(p,n));const snapshot=JSON.stringify(p),can=E.budgetRosters.some(z=>chosen.every(n=>z.names.includes(n))),missing=E.budgetCompletion(p);
 assert.equal(!!missing,can,'completion possible exactly when a superset exists');legal++;
 if(!can){assert(!E.budgetComplete(p));assert.equal(JSON.stringify(p),snapshot);deadEnds++}
 else if(!E.budgetReady(p)){assert(E.budgetComplete(p));assert(E.budgetReady(p));assert.equal(p.energy,0);assert(chosen.every(n=>p.team.some(v=>v.name===n)));complete++}
 else{assert.equal(missing.length,0);assert(!E.budgetComplete(p))}
}
console.log('PASS', {legalSubsets:legal,deadEnds,completed:complete})

const E=require('./engine.js'),assert=require('node:assert/strict');
const start=process.argv[2]||'2026-12-30',n=+process.argv[3]||730;assert(E.validDailyKey(start));
let d=new Date(start+'T12:00:00Z'),zero=[],extreme=[],gold=[],sum=0;for(let i=0;i<n;i++){let day=d.toISOString().slice(0,10),b=E.dailyBenchmark(day);sum+=b.wins/E.budgetRosters.length;if(!b.wins)zero.push(day);if(b.wins<=5)extreme.push({day,...b});gold.push(b.gold);d.setUTCDate(d.getUTCDate()+1)}
assert.equal(zero.length,0);console.log(JSON.stringify({start,n,battles:n*E.budgetRosters.length,zero,extreme,goldMin:Math.min(...gold),goldMax:Math.max(...gold),average:sum/n},null,2))

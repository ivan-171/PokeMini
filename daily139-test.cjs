const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const h=fs.readFileSync('template.html','utf8'),s=h.slice(h.indexOf('function dailyRecent'),h.indexOf('function dailyPage'));
const {dailyRecent,dailyDayOptions}=Function('E',s+';return {dailyRecent,dailyDayOptions}')(E);
const d='2027-01-01';A.deepEqual(dailyRecent(d),['2027-01-01','2026-12-31','2026-12-30','2026-12-29','2026-12-28','2026-12-27','2026-12-26']);
A.equal(dailyRecent('2028-03-01')[1],'2028-02-29');A.equal(dailyRecent('2027-03-01')[1],'2027-02-28');A.equal(dailyDayOptions(d,E.newDaily('2026-12-01')).at(-1),'2026-12-01');A.equal(dailyDayOptions(d,E.newDaily('2026-12-30')).length,7);A.equal(dailyDayOptions(d,null).length,7);
for(let tz of ['UTC','Europe/Zurich','America/Mexico_City','America/Argentina/Buenos_Aires','Asia/Tokyo','Pacific/Auckland']){
 const code="const E=require('./engine.js');console.log(E.dailyKey(new Date(2026,11,31,23,59,59)),E.dailyKey(new Date(2027,0,1,0,0)),E.dailyKey(new Date('2027-01-01T00:30:00Z')))";
 const out=cp.execFileSync(process.execPath,['-e',code],{env:{...process.env,TZ:tz},encoding:'utf8'}).trim().split(' ');A.deepEqual(out.slice(0,2),['2026-12-31','2027-01-01']);A.equal(out[2],tz.startsWith('America/')?'2026-12-31':'2027-01-01');
}
let count=0,allGold=0,lowest=1,goldMin=100,goldMax=0;
const p=E.profile();const rank=E.rankedProfile(p);rank.rating=1040;rank.trophies=100;
for(let i=0;i<366;i++){
 const day=new Date(Date.UTC(2026,11,31+i,12)).toISOString().slice(0,10),b=E.dailyBenchmark(day);A(b.wins>0);A(b.gold>=b.silver);goldMin=Math.min(goldMin,b.gold);goldMax=Math.max(goldMax,b.gold);lowest=Math.min(lowest,b.wins/E.budgetRosters.length);
 let gold=null,loss=null;
 for(let z of E.budgetRosters){let g=E.newDaily(day);for(let n of z.names) A(E.budgetAdd(g.teams[0],n));E.arrangeTeam(g.teams[0]);E.settle(g,E.battle(g.teams,g.seed+1237,false));count++;
  const star=E.dailyStars(g),ratio=Math.floor(g.last.ratio[0]*100+1e-8);
  A.equal(star,g.winner===0?1+Number(ratio>=b.silver)+Number(ratio>=b.gold):0);
  if(star===3&&!gold)gold=g;if(star===0&&!loss)loss=g;
 }
 A(gold);allGold++;A(E.recordDaily(p,gold));A(!E.recordDaily(p,gold));
 if(loss){loss.daily.attempt=2;A(E.recordDaily(p,loss));A.equal(E.dailyProgress(p,day).best,3);A.equal(E.dailyProgress(p,day).attempts,2)}
}
A.equal(E.dailySummary(p).stars,366*3);A.equal(E.dailySummary(p).perfect,366);A.equal(rank.rating,1040);A.equal(rank.trophies,100);A.equal(p.matches,0);
A(h.includes('dailyResumeOther'));A(h.includes("dailyDayOptions(E.dailyKey(),dailyGame).includes(day)"));A(h.includes('CAMBIAR DE RETO'));console.log({dates:366,battles:count,allGold,lowest,goldMin,goldMax,zones:6,rankPreserved:true});

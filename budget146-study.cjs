const E=require('./engine-budget146-reference'),fs=require('fs'),vm=require('vm'),A=require('node:assert/strict');
const {prepare}=require('./custom145-study.cjs');
const source=fs.readFileSync('engine-budget146-reference.js','utf8');
const specs={base:[.5,5,0],j15:[1.5,5,0],j28:[2.8,5,0],wide:[1.5,8,0],near:[1.5,8,.35],j15first:[1.5,5,0],j28first:[2.8,5,0],j10:[1,5,0],j10first:[1,5,0],mix50:[1.5,5,0],mix65:[1.5,5,0],mix80:[1.5,5,0]};
function make(name){
 if(name==='base')return E.aiBudget;
 const [j,k,delta]=specs[name],start=source.indexOf('function aiBudget('),end=source.indexOf('function matchLimits(',start);
 let f=source.slice(start,end).replace('level===1?2.8:.5','level===1?2.8:'+j).replace('Math.min(5,ranked.length)','Math.min('+k+',ranked.length)');
 if(delta){
  f=f.replace('let best=-Infinity;','let best=-Infinity,finalists=[];').replace('if(score>best){best=score;candidate=q}', 'finalists.push({q,score});if(score>best){best=score;candidate=q}');
  f=f.replace('\n }\n if(candidate)', '\n  const close=finalists.filter(x=>x.score>=best-'+delta+');candidate=close[Math.floor(r()*close.length)].q;\n }\n if(candidate)');
 }
 const m={exports:{}};Function('module','exports',source.slice(0,start)+f+source.slice(end))(m,m.exports);const impl=m.exports.aiBudget;if(name.startsWith('mix'))return (p,op,l,s)=>op?.team?.length||E.rng((s^0xf18a226d)>>>0)()>=Number(name.slice(3))/100?E.aiBudget(p,op,l,s):impl(p,op,l,s);return name.endsWith('first')?(p,op,l,s)=>op?.team?.length?E.aiBudget(p,op,l,s):impl(p,op,l,s):impl;
}
const ai=Object.fromEntries(Object.keys(specs).map(k=>[k,make(k)]));
const seedOf=(start,i)=>((Math.imul(start+i,0x45d9f3b)^0x77bd0a9)>>>0)||1;
const enemyDeck=h=>E.decks[h==='Gardevoir'?'control':h==='Lucario'?'assault':'balanced'];
function duel(seed,policy,hero,enemy,flip,variant,level=2){
 let g=E.fresh(hero,enemy,seed,E.decks.balanced,enemyDeck(enemy));g.matchType='budget';g.difficulty=level;g.mode='ai';E.initBudgetGame(g);
 if(flip)g.teams.reverse();let side=flip?1:0,r=E.rng(seed^0x948a4681),rosters=[],rounds=[];
 while(g.winner===null){
  let p=g.teams[side],o=g.teams[1-side];prepare(p,'budget',policy,r,g.round);
  const own=JSON.stringify(p),previous=JSON.stringify(g.previousEnemy||null);
  ai[variant](o,g.previousEnemy||null,level,(seed+g.round*191)>>>0||1);
  A(E.budgetReady(o));A.equal(JSON.stringify(p),own);A.equal(JSON.stringify(g.previousEnemy||null),previous);
  g.previousEnemy=E.clone(p);rosters.push(o.team.map(u=>u.name).sort().join(','));
  let out=E.battle(g.teams,(seed+g.round*1237)>>>0,false);A(E.settle(g,out));rounds.push([out.win===side?1:out.win===-1?.5:0,out.ratio[side],out.ratio[1-side]]);
  if(!E.nextRound(g))break;
 }
 return {w:g.winner===-1?.5:g.winner===side?1:0,rounds,rosters};
}
const n=+process.argv[2]||144,start=+process.argv[3]||14615109,variants=(process.argv[4]||'base,j15,j28,wide,near').split(','),out=[];
for(const policy of ['beginner','simple','coach']){
 const group=[];for(let i=0;i<n;i++){
 let seed=seedOf(start,i),hero=E.heroes[i%3],enemy=E.heroes[Math.floor(i/3)%3],x={i,hero,enemy};
 for(let variant of variants)x[variant]=[false,true].map(f=>duel(seed,policy,hero,enemy,f,variant));group.push(x);
 }
 out.push({policy,group});
 console.log(policy,Object.fromEntries(variants.map(k=>[k,[group.reduce((a,x)=>a+x[k][0].w+x[k][1].w,0)/(2*n),new Set(group.flatMap(x=>x[k].map(a=>a.rosters[0]))).size]])));
}
fs.writeFileSync('budget146-'+start+'.json',JSON.stringify({n,start,variants,specs,out}));

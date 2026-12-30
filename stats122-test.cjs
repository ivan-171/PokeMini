const E=require('./engine'),S=require('./stats122'),a=require('assert/strict'),fs=require('fs'),vm=require('vm');
let db=S.load(null);let counts={matches:0,rounds:0};
for(let seed=500;seed<700;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.decks.balanced,E.decks.elemental);
 if(seed%4===0)g.ranked={format:'bo3',seq:seed};else if(seed%4===1)g.mode='local';else if(seed%4===2)g.matchType='quick';else g.matchType='classic';
 for(let i=1;i<=9;i++){
  E.ai(g.teams[0],null,1,seed*i);E.ai(g.teams[1],null,1,seed+i);const out=E.battle(g.teams,seed+i,false);
  a(S.round(g,out));a(!S.round(g,out));E.settle(g,out);counts.rounds++;
  if(!E.nextRound(g))break
 }
 g.statsTrace.at=seed*1000;
 let row=S.record(JSON.parse(JSON.stringify(g)));a(row.complete);a.equal(row.rounds.length,g.round);a.equal(row.win,g.winner);a.deepEqual(row.score,g.score);a(S.add(db,row));a(!S.add(db,row));counts.matches++;
}
a.equal(db.total,200);a.equal(S.aggregate(db.rows).history.length,150);a.equal(S.aggregate(db.rows,'local').history.length,50);a.equal(S.aggregate(db.rows,'ranked').history.length,50);
for(let f of ['all','local','ranked','quick','classic']){
 let q=S.aggregate(db.rows,f);a.equal(q.win+q.loss+q.draw,q.history.length);
 for(let m of ['units','purchases','pairs','decks','stars'])for(let r of q[m]){a.equal(r.w+r.l+r.d,r.n);a(r.n<=q.full.length);a(r.rate>=0&&r.rate<=1);a(r.lower<=r.rate+.00000001)}
}
let old=E.fresh('Lucario','Gardevoir',7,E.decks.balanced);old.round=2;old.history=[1];a.equal(S.record(old),null);S.round(old,{win:0});old.winner=0;old.score=[2,1];a.equal(S.record(old).complete,false);a.equal(S.aggregate([S.record(old)]).units.length,0);
let t=S.load(null);for(let i=0;i<600;i++)a(S.add(t,{...db.rows[0],id:'r'+i,at:i}));a.equal(t.rows.length,500);a.equal(t.total,600);a(!S.add(t,{...db.rows[0],id:'r0',at:0}));a.equal(S.load(JSON.parse(JSON.stringify(t))).total,600);
const src=fs.readFileSync('template.html','utf8'),keys=s=>[...s.matchAll(/['"]pokemini-[a-zA-Z0-9-]+['"]/g)].map(x=>x[0]).sort();a.equal(require('crypto').createHash('sha256').update(JSON.stringify(keys(src).filter(k=>!k.includes('pokemini-stats-v122')))).digest('hex'),'813ec7a075d135a1d0005dc9bcfbe9dc6189fc917ee44ce799fe56f8db0c589d');
a(src.includes('PMStats.round(g,out);E.settle'));a(src.includes('archiveStats(g)'));a(src.includes('for(const slot of [g,rankedGame,leagueGame,cupGame,dailyGame])'));
for(let m of fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
console.log('PASS',counts,'filters, deduplication, 500 row retention, partial records, old keys');

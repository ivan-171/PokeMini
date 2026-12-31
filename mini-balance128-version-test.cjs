const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),E=require('./engine'),R=require('./engine-v126-reference'),S=require('./stats122');
const base=R.clone(R.units),patch=JSON.parse(fs.readFileSync(process.argv[2]||'roster128-conservative.json'));
const norm=x=>JSON.parse(JSON.stringify(x).replaceAll('"roster-v3"','"stars-v2"'));
function match(seed,version,mutated){
 let a=E.heroes[seed%3],b=E.heroes[(seed+1)%3],da=E.randomDeck(seed),db=E.randomDeck(seed^71281),g=E.fresh(a,b,seed,da,db),r=R.fresh(a,b,seed,da,db);
 g.ranked={format:'bo3'};r.ranked={format:'bo3'};
 if(version){E.enableBalance(g,version);R.enableBalance(r,R.BALANCE)}let prev=null,rr=null,rounds=0;
 while(g.winner===null){
  for(let i=0;i<8;i++){let p=g.teams[0],q=r.teams[0],v=E.tacticalAdvice(p),w=R.tacticalAdvice(q);assert.deepEqual(v,w);if(!v.name)break;assert.equal(E.buy(p,v.name),R.buy(q,w.name));}
  E.playerFormation(g.teams[0]);R.playerFormation(r.teams[0]);E.rankedAI(g.teams[1],prev,seed%5,seed+g.round*191);R.rankedAI(r.teams[1],rr,seed%5,seed+r.round*191);
  assert.deepEqual(norm(g.teams),r.teams);prev=E.clone(g.teams[0]);rr=R.clone(r.teams[0]);
  const out=E.battle(g.teams,seed+g.round*1237,true),ref=R.battle(r.teams,seed+r.round*1237,true);assert.deepEqual(out,ref);E.settle(g,out);R.settle(r,ref);assert.deepEqual(norm(g),r);assert.equal(E.nextRound(g),R.nextRound(r));rounds++;
 }return rounds;
}
let rounds=0,matches=0;
for(let version of [null,E.BALANCE,E.CURRENT_BALANCE]){
 if(version===E.CURRENT_BALANCE)for(let [n,v] of Object.entries(patch))Object.assign(R.units[n],v);
 for(let i=0;i<500;i++){rounds+=match(2970000+i,version);matches++;}
 for(let n of Object.keys(E.units))for(let star=0;star<3;star++)assert.deepEqual(E.unitStats(n,star,version?{balanceVersion:version}:null),R.unitStats(n,star,version?{balanceVersion:R.BALANCE}:null));
 if(version===E.CURRENT_BALANCE)for(let [n,v] of Object.entries(base))Object.assign(R.units[n],v);
}
const src=fs.readFileSync('template.html','utf8'),ctx=vm.createContext({E,esc:String,TACTICAL_CARD:Object.fromEntries(E.minis.map(n=>[n,[null,E.units[n].role]]))});
vm.runInContext(src.slice(src.indexOf('function shopState'),src.indexOf('function shopCapacity')),ctx);
let shops=0,fixtures=0,verified=0;
for(let v of [undefined,E.BALANCE,E.CURRENT_BALANCE]){
 let p=E.profile(),c=E.newCup(712,'Lucario',E.decks.balanced,1,v),l=E.leagueNew(p,713,'Lucario',E.decks.balanced,1,v);
 for(let i=0;i<5;i++){c.stage=i;assert.equal(E.cupGame(c).balanceVersion,v);assert(E.cupGame(c).teams.every(t=>t.balanceVersion===v));fixtures++}
 for(let i=0;i<9;i++){l.week=i;assert.equal(E.leagueGame(l).balanceVersion,v);let o=l.calendar[i].find(z=>!z.includes(0));assert(E.leagueSimFixture(l,...o).score.every(Number.isInteger));fixtures++}
 let g=E.newRankedQuick(p,715,'Lucario',E.decks.balanced,'own',v);assert.equal(g.balanceVersion,v);
 for(let n of E.minis){let g=E.fresh('Lucario','Gardevoir',716);if(v)E.enableBalance(g,v);let p=g.teams[0];p.energy=12;p.offers=[n];let st=ctx.shopState(p,n),old=E.unitStats(n,0,p);assert.equal(st.hpGain,old.hp);assert.equal(st.atkGain,old.atk);assert(E.buy(p,n));p.offers=[n];let st2=ctx.shopState(p,n),newst=E.unitStats(n,1,p);assert.equal(st2.hpGain,newst.hp-old.hp);assert.equal(st2.atkGain,newst.atk-old.atk);shops+=2}
}
for(let date of ['2026-12-30','2026-12-31','2027-01-01']){let d=E.newDaily(date);assert.deepEqual(d,R.newDaily(date));E.enableBalance(d,E.CURRENT_BALANCE);assert.equal(d.balanceVersion,undefined);verified++}
let db=E.profile(),g=E.newRankedQuick(db,219472,'Lucario',E.decks.balanced,'own',E.BALANCE);let old=E.clone(g);E.enableBalance(g,E.CURRENT_BALANCE);assert.deepEqual(g,old);
for(let v of [undefined,E.BALANCE,E.CURRENT_BALANCE]){let h=E.fresh('Lucario','Gardevoir',219473);if(v)E.enableBalance(h,v);h.statsTrace={id:String(v),mode:'ranked',hero:'Lucario',deck:E.decks.balanced,complete:true,rounds:[{r:1,win:0,team:[['Lucario',0]]}]};h.winner=0;h.score=[1,0];assert.equal(S.record(h).balanceVersion,v??'legacy')}
const rows=['legacy','stars-v2','roster-v3'].map((balanceVersion,i)=>({id:String(i),mode:'ranked',hero:'Lucario',difficulty:1,deck:E.decks.balanced,win:0,complete:true,purchased:true,balanceVersion,rounds:[{team:[['Lucario',0],['Breloom',1]]}]}));
for(let r of rows)assert.equal(S.aggregate(rows,'ranked','all',r.balanceVersion).history.length,1);assert.equal(S.aggregate(rows).balanceCounts['roster-v3'],1);
assert.deepEqual(E.randomDeckPool,R.randomDeckPool);
console.log({matches,rounds,fixtures,shops,daily:verified,legacyAndV2Exact:true,v3EqualsMutatedEngine:true,deckPoolUnchanged:true});

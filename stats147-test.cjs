const S=require('./stats122'),L=require('./stats147-reference'),E=require('./engine'),a=require('assert/strict'),fs=require('fs');
const heroes=['Lucario','Gardevoir','Swampert'],deck=E.decks.balanced.slice(),other=E.decks.elemental.slice();let i=0;
function row(hero,win,over={}){return {id:'c147-'+(++i),at:1797000000000+i*3600000,hero,win,score:win===0?[2,0]:win===1?[0,2]:[1,1],mode:'ranked',complete:true,purchased:true,deck:deck.slice(),difficulty:1,matchmaker:'adaptive-v2',balanceVersion:'roster-v3',opponent:1151,rounds:[{r:1,win,team:[[hero,0],['Greninja',0],['Breloom',0],['Magneton',0]]},{r:2,win,team:[[hero,0],['Greninja',1],['Breloom',0],['Magneton',0]]}],...over}}
const group=(hero,n,w,over={})=>Array.from({length:n},(_,i)=>row(hero,i<w?0:1,over));
const pair=(r,a='Lucario',b='Gardevoir')=>r.pairs.find(x=>x.a===a&&x.b===b);
let valid=[...group('Lucario',10,8),...group('Gardevoir',5,1),row('Swampert',-1)];
let q=S.compareCaptains(valid),p=pair(q);
a.equal(q.complete,16);a.equal(q.summary[2].d,1);a.equal(p.weight,5);a.equal(p.an,10);a.equal(p.bn,5);a(p.enough);a.equal(p.aRate,.8);a.equal(p.bRate,.2);a(Math.abs(p.difference-.6)<1e-10);
for(const over of [{mode:'league'},{difficulty:2},{deck:other},{balanceVersion:'legacy'},{matchmaker:'adaptive-v1'},{complete:false},{deck:null},{mode:'local'},{mode:'daily'},{purchased:false}]){
 q=S.compareCaptains([...group('Lucario',10,8),...group('Gardevoir',5,1,over)]);a.equal(pair(q).weight,0,JSON.stringify(over));
}
q=S.compareCaptains([...group('Lucario',5,5,{difficulty:0}),...group('Lucario',15,0,{difficulty:2}),...group('Gardevoir',15,15,{difficulty:0}),...group('Gardevoir',5,0,{difficulty:2})]);p=pair(q);a.equal(p.weight,10);a.equal(p.aRate,.5);a.equal(p.bRate,.5);a.equal(p.difference,0);
const b={mode:'budget',purchased:false,deck:null,balanceVersion:'legacy',budgetAI:'diverse-v1',difficulty:2};
let left=group('Lucario',5,3,b),right=group('Gardevoir',6,2,b);for(const r of right)r.rounds[0].team.reverse();
q=S.compareCaptains([...left,...right]);a.equal(pair(q).weight,5);
for(const r of right)r.rounds[0].team=r.rounds[0].team.map(x=>x[0]==='Greninja'?['Absol',0]:x);
a.equal(pair(S.compareCaptains([...left,...right])).weight,0);
right=group('Gardevoir',6,2,{...b,budgetAI:undefined});a.equal(pair(S.compareCaptains([...left,...right])).weight,0);
q=S.compareCaptains([row('Lucario',0,{complete:false}),row('Unknown',0),row('Swampert',8)]);a.equal(q.complete,0);a.equal(q.excluded,3);a(q.summary.every(x=>x.rate===null));
const ledgers={};let contexts=0;
for(const n of [0,5,30,500]){
 const db=S.load(null);
 for(let j=0;j<n;j++){
  const h=heroes[j%3],mode=n<100?'ranked':['ranked','ranked','league','local','cup','daily','quick','budget'][Math.floor(j/3)%8];
  const r=row(h,j%11===0?-1:j%5<2?0:1,{mode,complete:n<100||j%13!==0,purchased:!['daily','budget'].includes(mode),difficulty:n<100?1:Math.floor(j/24)%5,balanceVersion:n<100?'roster-v3':['legacy','stars-v2','roster-v3'][Math.floor(j/9)%3],deck:n<100?deck:Math.floor(j/15)%2===0?deck:other,matchmaker:mode==='ranked'?'adaptive-v2':undefined,budgetAI:mode==='budget'&&Math.floor(j/12)%2?'diverse-v1':undefined});
  S.add(db,JSON.parse(JSON.stringify(r)));
 }
 ledgers[n]=db;
 const saved=JSON.stringify(db);
 for(const mode of ['all',...Object.keys(S.MODE)])for(const level of ['all','0','1','2','3','4'])for(const balance of ['all','legacy','stars-v2','roster-v3'])for(const scheme of ['all','classic','adaptive-v1','adaptive-v2','other','budget-diverse-v1'])for(const d of ['all',S.deckKey({hero:'Lucario',deck}),S.deckKey({hero:'Gardevoir',deck}),'unknown']){
  const now=S.aggregate(db.rows,mode,level,balance,scheme,d),old=L.aggregate(db.rows,mode,level,balance,scheme,d),{captains:c,...rest}=now;
  a.deepEqual(rest,old);a.equal(c.complete+c.excluded,now.history.length);a.equal(c.summary.reduce((s,x)=>s+x.n,0),c.complete);
  for(const x of c.summary){a.equal(x.w+x.l+x.d,x.n);a.equal(x.n?x.w/x.n:null,x.rate)}
  for(const x of c.pairs){a(x.weight<=Math.min(x.an,x.bn));a.equal(x.enough,x.weight>=5);if(x.weight){a(x.aRate>=0&&x.aRate<=1);a(x.bRate>=0&&x.bRate<=1)}else{a.equal(x.aRate,null);a.equal(x.bRate,null)}}
  contexts++;
 }
 a.equal(JSON.stringify(db),saved);a.deepEqual(S.load(JSON.parse(saved)),db);
}
fs.writeFileSync('stats147-fixture.json',JSON.stringify(ledgers));
console.log('PASS',contexts,'filters, previous aggregation exact, matched captain rates and context exclusion, budget initial roster, no mixed rules, no Simpson shift, 0/5/30/500, persistence and draws');
const vm=require('vm'),html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
for(const n of [0,5,30,500]){
 const map=new Map([['pokemini-stats-v122',JSON.stringify(ledgers[n])]]),app={innerHTML:'',addEventListener(k,f){this[k]=f},append(){}},localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 const before=map.get('pokemini-stats-v122'),c=vm.createContext({document:{getElementById:()=>app,querySelector:()=>null},window:{scrollTo(){}},localStorage,console,setTimeout:()=>0,clearTimeout(){},confirm:()=>true});for(const s of scripts)vm.runInContext(s,c);
 const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n},disabled:false})}});
 click('stats');
 for(const tab of ['captains','units','purchases','pairs','decks','stars','history','captains']){
  click('statsTab',tab);a(app.innerHTML.includes('data-act="statsTab" data-n="'+tab+'" class="on" aria-pressed="true"'),tab);
  if(tab==='captains'){a(app.innerHTML.includes('class="captainStats"'));a(app.innerHTML.includes('class="captainPairs"'));a(app.innerHTML.includes('Lucario / Gardevoir'));if(n<10)a(!app.innerHTML.includes('captainPairRates"'));if(n===30)a(app.innerHTML.includes('captainPairRates"'))}
 }
 a.equal(map.get('pokemini-stats-v122'),before)
}
console.log('PASS 32 actual UI tab transitions via VM, no storage mutation');

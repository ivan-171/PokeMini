const E=require('./engine.js'),S=require('./stats122.js'),A=require('node:assert/strict');
const len=v=>JSON.stringify(v).length,sz=v=>2*len(v);
const db=S.load(null),p=E.profile(),slots={},sizes={},counts={},rng=E.rng(0x71d3a988);
function note(n,g){const bytes=sz(g);(sizes[n]||=[]).push(bytes);if(!slots[n]||bytes>sz(slots[n]))slots[n]=E.clone(g);counts[n]=(counts[n]||0)+1}
function play(g,n,seed){let rnd=E.rng(seed);let turns=0;
 while(g.winner===null){
  if(g.matchType==='budget'||g.daily){for(let q of g.teams){if(!E.budgetReady(q)){const ro=E.budgetRosters[Math.floor(rnd()*E.budgetRosters.length)];for(let name of ro.names)E.budgetAdd(q,name);E.arrangeTeam(q)}}}
  else {for(let j of [0,1]) E.rankedAI(g.teams[j],null,(seed+j)%5,(seed+g.round*(j+17))>>>0)}
  const out=E.battle(g.teams,(g.seed+g.round*1237)>>>0,true);A(S.round(g,out));A(E.settle(g,out));turns++;note(n,g);
  if(g.winner!==null){g.statsTrace.at=1700000000000+seed;A(S.record(g));return g;}
  A(E.nextRound(g));note(n,g)
 }
}
function archive(g){S.add(db,S.record(g));}
const kinds=['ranked','classic','local','budget','quick','daily','league','cup'];let c=null;
for(let i=0;i<2400;i++){
 const n=kinds[i%kinds.length],seed=0x100000+i*12311,hero=E.heroes[i%3],other=E.heroes[(i+1)%3];let g;
 if(n==='ranked'){g=E.newRankedQuick(p,seed,hero,E.decks.balanced,'own',E.CURRENT_BALANCE);g.ranked.ready=true}
 else if(n==='daily'){let day=new Date(Date.UTC(2026,0,1+i/8)).toISOString().slice(0,10);g=E.newDaily(day,E.dailyProgress(p,day).attempts+1)}
 else if(n==='cup'){if(!c||c.state!=='active')c=E.newCup(seed,hero,E.decks.elemental,i%3,E.CURRENT_BALANCE);g=E.cupGame(c)}
 else if(n==='league'){let l=E.leagueProfile(p);if(!l.current||l.current.state!=='active')E.leagueNew(p,seed,hero,E.decks.control,i%3,E.CURRENT_BALANCE);g=E.leagueGame(l.current);g.league.ready=true}
 else {g=E.fresh(hero,other,seed,E.decks.balanced,E.decks.elemental);g.mode=n==='local'?'local':'ai';g.matchType=n==='budget'?'budget':n==='quick'?'quick':'classic';if(n==='budget')E.initBudgetGame(g);else E.enableBalance(g,E.CURRENT_BALANCE)}
 play(g,n,seed);archive(g);
 if(n==='ranked')A(E.recordRanked(p,g));else if(n==='daily')A(E.recordDaily(p,g));else if(n==='league')A(E.leagueRecord(p,g));else{A(E.recordMatch(p,g));if(n==='cup')A(E.cupRecord(c,g))}
}
const sorted=a=>a.slice().sort((x,y)=>x-y),quant=(a,q)=>sorted(a)[Math.floor((a.length-1)*q)];
const byMode=Object.fromEntries(Object.entries(sizes).map(([k,a])=>[k,{states:a.length,median:quant(a,.5),p95:quant(a,.95),max:Math.max(...a)}]));
const selected=['ranked','daily','league','cup'].map(n=>sz(slots[n])).concat(Math.max(...['classic','local','quick','budget'].map(n=>sz(slots[n]))));
const rank=E.rankedProfile(p);
let total=selected.reduce((a,b)=>a+b,0)+sz(p)+sz(db)+sz(c)+2*sz(rank)+2048;
// Alternative upper roster: legal maximum 9 recorded rounds and 6 deployed units with names/stars.
let big=S.load(null),r=db.rows.find(x=>x.deck&&x.deck.length===5);
for(let i=0;i<500;i++){let hero='Gardevoir',deck=['Mamoswine','Ampharos','Magneton','Greninja','Umbreon'];let row={...r,id:'classic:'+i,hero,deck,at:i+1,mode:'classic',complete:true,rounds:Array.from({length:9},(_,j)=>({r:j+1,win:-1,team:[hero,...deck].map((n,k)=>[n,k?2:0])})),win:-1,score:[0,0]};A(S.add(big,row))}
const maxTrace=sz(big);
console.log(JSON.stringify({matches:2400,byMode,latest500:sz(db),highRound500:maxTrace,totalRecorded:db.total,profile:sz(p),profileIds:p.ids.length,days:Object.keys(p.daily.entries).length,rankBackup:sz(rank),cup:sz(c),fiveWorst:selected,sumWorst:total,worstTraceCombined:total-sz(db)+maxTrace,quotaModel:5*1024*1024},null,2));

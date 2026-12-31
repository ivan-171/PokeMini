const E=require('./engine.js'),S=require('./stats122.js'),A=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const source=process.argv[2]||'index.html',fixed=process.argv[3]==='fixed',scripts=[...fs.readFileSync(source,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const K='pokemini-v1',P='pokemini-profile-v4',C='pokemini-cup-v4',R='pokemini-ranked-v81',B='pokemini-ranked-backup',BP='pokemini-ranked-backup-previous',L='pokemini-league-v82',D='pokemini-daily-v80',CG='pokemini-cup-game-v90',T='pokemini-stats-v122';
const clone=x=>JSON.parse(JSON.stringify(x));
function play(g){while(g.winner===null){
 if(!g.daily&&g.matchType!=='budget'){if(g.mode!=='local')E.ai(g.teams[0],null,1,g.seed+g.round);if(!g.daily)E.ai(g.teams[1],null,1,g.seed+g.round+17)}
 else for(let p of g.teams)if(!E.budgetReady(p))E.budgetComplete(p);
 let out=E.battle(g.teams,(g.seed+g.round*1237)>>>0,true);S.round(g,out);E.settle(g,out);if(g.winner===null)A(E.nextRound(g))}
 g.statsTrace.at=1700000000000;return g;
}
function make(kind,i=0){
 let p=E.profile(),r=E.rankedProfile(p);r.rating=1040;r.trophies=100;r.bestTrophies=100;r.matches=2;r.wins=2;
 let c=null,g,k;
 if(kind==='ranked'){g=E.newRankedQuick(p,18731+i,'Lucario',E.decks.balanced,'own',E.CURRENT_BALANCE);g.ranked.ready=true;k=R}
 else if(kind==='league'){let l=E.leagueNew(p,2312+i,'Lucario',E.decks.balanced,1,E.CURRENT_BALANCE);g=E.leagueGame(l);g.league.ready=true;k=L}
 else if(kind==='cup'){c=E.newCup(777+i,'Lucario',E.decks.balanced,0,E.CURRENT_BALANCE);g=E.cupGame(c);k=CG}
 else if(kind==='daily'){g=E.newDaily('2026-12-31',1);k=D}
 else {g=E.fresh('Lucario','Swampert',5197+i,E.decks.balanced,E.decks.control);g.mode='local';g.matchType='quick';E.enableBalance(g,E.CURRENT_BALANCE);k=K}
 return {p,c,g,k};
}
function env(map,fail=new Set(),opts={}){
 let app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},input={value:'',focus(){},select(){}},overlay={hidden:true,addEventListener(){},querySelector(){return null}},confirmCount=0;
 const ls={getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(fail.has(k))throw Error('QuotaExceeded');map.set(k,String(v))},removeItem:k=>map.delete(k)};
 const document={getElementById:n=>n==='app'?app:n==='saveConflict'?overlay:n==='rankSaveCode'?input:null,querySelector:()=>null,querySelectorAll:()=>[]},window={scrollTo(){},location:{reload(){}},addEventListener(){}};
 let c=vm.createContext({document,window,localStorage:ls,console,setTimeout:()=>0,clearTimeout(){},matchMedia:()=>({matches:false}),confirm:()=>{confirmCount++;return opts.confirm??true}});
 for(let s of scripts)vm.runInContext(s,c);
 const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n)},disabled:false})}});
 return {app,click,input,confirms:()=>confirmCount}
}
const put=(m,k,v)=>m.set(k,JSON.stringify(v)),get=(m,k)=>JSON.parse(m.get(k)??'null'),initial=(z)=>{const m=new Map();put(m,P,z.p);put(m,B,z.p.ranked);put(m,C,z.c);put(m,z.k,z.g);return m};
function apply(p,c,g){if(g.ranked)A(E.recordRanked(p,g));else if(g.daily)A(E.recordDaily(p,g));else if(g.league)A(E.leagueRecord(p,g));else{A(E.recordMatch(p,g));if(g.cup)A(E.cupRecord(c,g))}return [p,c]}
function archive(g){let db=S.load(null);A(S.add(db,S.record(g)));return db}
let cuts=0;
for(let kind of ['ranked','league','cup','daily','custom'])for(let i=0;i<5;i++){
 let z=make(kind,i),end=play(clone(z.g)),[p,c]=apply(clone(z.p),clone(z.c),end),db=archive(end);
 // Persisted terminal result is the recovery journal. Freeze each prefix of normal writes.
 let m=initial(z),writes=[[z.k,end],[T,db],[BP,z.p.ranked],[B,p.ranked],[P,p],[C,c]];
 // backup previous only changes ranked; all operations harmless with same values otherwise.
 for(let cut=1;cut<=writes.length;cut++){
  const q=new Map(m);for(let n=0;n<cut;n++)put(q,...writes[n]);env(q);
  A.deepEqual(get(q,P),p,kind+' cut '+cut+' profile');A.deepEqual(get(q,C),c,kind+' cut '+cut+' cup');A.equal(get(q,T).rows.length,1);A.equal(get(q,T).rows[0].id,db.rows[0].id);
  env(q);A.deepEqual(get(q,P),p);A.equal(get(q,T).total,1);cuts++;
 }
}
console.log('PASS terminal-state cutoff recovery',cuts,'cases, two reloads each');
// Use actual UI actions: result slot durable, profile write failed. A rematch overwrites the only journal.
function customFailure(failure,permanent=false,manual=false){
 let z=make('custom');let m=initial(z),fails=new Set(),u=env(m,fails,{confirm:false});
 u.click('custom');u.click('resume');u.click('fight');u.click('handoff');fails.add(failure);u.click('fight');
 let g=get(m,K);A(g.winner!==null);u.click('skip');u.click('finish');A(u.app.innerHTML.includes('No se ha podido guardar'));
 if(!permanent)fails.clear();if(manual){u.click('saveRetry');A.equal(get(m,P).quickLocal,1);A.equal(get(m,T).total,1)}let previous=clone(get(m,K));u.click('rematch');let after=get(m,K);let blocked=after.seed===previous.seed;
 if(permanent){A(blocked);A(u.confirms()>0);A(u.app.innerHTML.includes('No se ha podido guardar'));return {blocked}}
 env(m);
 return {profile:get(m,P).quickLocal,stats:get(m,T)?.total??0,blocked}
}
let a=customFailure(P),b=customFailure(T);console.log('retry before rematch',a,b);
if(fixed){A.deepEqual(a,{profile:1,stats:1,blocked:false});A.deepEqual(b,{profile:1,stats:1,blocked:false});for(let k of [P,T]){A(customFailure(k,true).blocked);A.deepEqual(customFailure(k,false,true),{profile:1,stats:1,blocked:false})}}
else {A.equal(a.profile,0);A.equal(a.stats,1);A.equal(b.profile,1);A.equal(b.stats,0)}

// Explicit restore with the same sequence: if backup write fails, main must still
// be attempted; retry must finish both without losing the selected replacement.
let zz=make('custom'),mm=new Map();put(mm,P,zz.p);put(mm,B,zz.p.ranked);let ff=new Set([B]),uu=env(mm,ff);
uu.click('ranked');let desired={...zz.p.ranked,rating:1070,trophies:130,bestTrophies:130};uu.input.value=JSON.stringify({game:'PokeMini',version:1,ranked:desired});uu.click('rankImport');
ff.clear();uu.click('saveRetry');let saved=env(mm);console.log('same-sequence restore after backup error',get(mm,P).ranked.rating,get(mm,B).rating);
if(fixed){A.deepEqual(get(mm,P).ranked,desired);A.deepEqual(get(mm,B),desired);A(saved.app.innerHTML.includes('Elo 1070'))}
else A.equal(get(mm,P).ranked.rating,1040);

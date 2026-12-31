const fs=require('fs'),vm=require('vm'),A=require('node:assert/strict'),P=require('./stats122'),E=require('./engine');
const html=fs.readFileSync('index.html','utf8'),src=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template163-reference.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]),fixtures=JSON.parse(fs.readFileSync('stats147-fixture.json','utf8'));
const kLib='pokemini-deck-library-v157',kStats='pokemini-stats-v122',kProfile='pokemini-profile-v4',kRank='pokemini-ranked-v81',kDeck='pokemini-decks',kHero='pokemini-captains-v90',kBack='pokemini-ranked-backup';
const a={id:1,name:'Acero',hero:'Lucario',deck:E.decks.balanced.slice()},b={id:2,name:'Inverso',hero:'Lucario',deck:a.deck.slice().reverse()},c={id:3,name:'Otro capitán',hero:'Swampert',deck:a.deck.slice()},d={id:4,name:'Otro conjunto',hero:'Lucario',deck:E.decks.control.slice()};
const keys=[a,b,c,d].map(P.deckKey);A.equal(keys[0],keys[1]);A.notEqual(keys[0],keys[2]);A.notEqual(keys[0],keys[3]);
function setup(size){
 const p=E.profile(),r=E.rankedProfile(p);r.rating=1040;r.trophies=100;r.bestTrophies=100;
 const game=E.newRankedQuick(p,12345,'Lucario',a.deck,'own',E.CURRENT_BALANCE);game.ranked.ready=true;
 const map=new Map([[kLib,JSON.stringify({version:1,next:5,items:[a,b,c,d]})],[kStats,JSON.stringify(fixtures[size])],[kProfile,JSON.stringify(p)],[kRank,JSON.stringify(game)],[kDeck,JSON.stringify([a.deck,E.decks.control])],[kHero,JSON.stringify(['Lucario','Swampert'])],[kBack,JSON.stringify(r)]]);
 const focus=[],scroll=[],app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){},querySelector(q){return {focus(){focus.push(q)}}}},doc={getElementById:()=>app,querySelector:()=>null},window={scrollY:321,scrollTo(x,y){scroll.push(y)}};
 const ctx=vm.createContext({document:doc,window,localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout(){},confirm:()=>true});
 for(let x of scripts)vm.runInContext(x.replace('menu();})();','globalThis.test={libraryStatsCounts,currentStatsView,getState(){return {screen,statsLibraryOrigin,view:currentStatsView(),h1,deck1,rankedGame}},openLibraryStats,backLibraryStats};menu();})();'),ctx);
 const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n)},disabled:false})}});
 const change=(name,value)=>app.change({target:{matches:q=>q==='[data-stats-'+name+']',value}});
 const state=()=>JSON.parse(JSON.stringify(ctx.test.getState()));
 return {ctx,map,app,state,focus,scroll,click,change}
}
let tests={scopes:0,filters:0,empty:0,zero:0,return:0,history:0,normal:0,immutable:0};
for(let size of [0,5,30,500]){
 const u=setup(size),rows=fixtures[size].rows,original=JSON.stringify([...u.map].sort()),priorRank=JSON.stringify(u.state().rankedGame);
 // A normal stats view with its own separate context.
 u.click('stats');u.change('mode','league');u.change('difficulty','1');u.change('balance','roster-v3');u.click('statsTab','trend');let prev=u.state().view;
 u.click('home');u.click('libraryOpen');
 let counts=u.ctx.test.libraryStatsCounts(rows);
 for(let deck of [a,b,c,d]){
  let key=P.deckKey(deck),count=rows.filter(r=>r.mode!=='local'&&P.deckKey(r)===key).length;
  A.equal(counts.get(key)||0,count);A(u.app.innerHTML.includes('aria-label="Estadísticas de '+deck.name+' · '+count+' partida'+(count===1?'':'s')+' IA"'));
  u.click('libraryStats',deck.id);A.equal(u.state().screen,'stats');A.equal(u.state().statsLibraryOrigin.key,key);A.equal(u.state().view.statsTab,'decks');A(u.app.innerHTML.includes('Mismo capitán y cinco minis registrados, sin distinguir orden ni nombre anterior.'));
  A(u.app.innerHTML.includes('data-act="libraryStatsBack"'));A(u.app.innerHTML.includes('Descargar historial completo JSON'));tests.scopes++;
  for(let mode of ['all','ranked','league','cup','classic','quick','budget','daily','local'])for(let level of ['all','1','4'])for(let balance of ['all','roster-v3','legacy']){
   u.change('mode',mode);u.change('difficulty',mode==='local'?'all':level);u.change('balance',balance);
   let v=u.state().view;A.equal(v.statsDeck,key);
   let q=P.aggregate(rows,mode,mode==='local'?'all':level,balance,'all',key),h=u.app.innerHTML;
   A(h.includes('<strong>'+q.history.length+'</strong><small>Partidas</small>'));
   A(h.includes(q.full.length+' completa'+(q.full.length===1?'':'s')+' · '+(q.history.length-q.full.length)+' parcial'+(q.history.length-q.full.length===1?'':'es')));
   A(h.includes('Combinación fijada'));A(h.includes('Restablecer otros filtros'));
   if(!q.history.length){tests.empty++;A(!h.includes('Destacado en esta muestra'))}
   A.equal(JSON.stringify([...u.map].sort()),original);tests.filters++;
  }
  u.change('mode','ranked');u.change('difficulty','all');u.change('balance','all');u.change('scheme','adaptive-v2');
  let rq=P.aggregate(rows,'ranked','all','all','adaptive-v2',key);A(u.app.innerHTML.includes('<strong>'+rq.history.length+'</strong><small>Partidas</small>'));A.equal(u.state().view.statsDeck,key);
  u.change('mode','budget');u.change('scheme','budget-diverse-v1');A.equal(u.state().view.statsDeck,key);
  u.change('deck','all');A.equal(u.state().view.statsDeck,key);
  u.click('statsReset');A.equal(u.state().view.statsDeck,key);A.equal(u.state().view.statsFilter,'all');
  u.click('statsTab','history');const expected=P.aggregate(rows,'all','all','all','all',key);
  A.equal((u.app.innerHTML.match(/<details class="statDetail">/g)||[]).length,Math.min(expected.history.length,30));tests.history++;
  if(!expected.history.length){A(u.app.innerHTML.includes('Aún no hay resultados.'));tests.zero++}
  u.click('libraryStatsBack');A.equal(u.state().screen,'library');A.equal(u.state().statsLibraryOrigin,null);A.deepEqual(u.state().view,prev);A(u.focus.at(-1).includes('data-n="'+deck.id+'"'));A(u.scroll.includes(321));tests.return++;
  A.equal(JSON.stringify(u.state().rankedGame),priorRank);A.deepEqual(u.state().deck1,a.deck);A.equal(JSON.stringify([...u.map].sort()),original);tests.immutable++;
 }
 u.click('home');u.click('stats');A.deepEqual(u.state().view,prev);tests.normal++;
}
for(const name of ['guardProgress','writeStore','restoreRank','libraryReplace','librarySaveComposition','libraryActivate','rankedStart','fight','prep','roundLearning','learningHTML']){
 let get=x=>{let i=x.indexOf('function '+name+'('),j=x.indexOf('\nfunction ',i+1);return x.slice(i,j)};A.equal(get(src),get(ref),name);
}
console.log('PASS',tests,'pinned set independent of name/order, every filter exact, restored previous context and all saves byte-exact');

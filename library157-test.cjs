const vm=require('node:vm'),fs=require('node:fs'),A=require('node:assert/strict'),E=require('./engine.js');
const html=fs.readFileSync('index.html','utf8'),s=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]),K='pokemini-deck-library-v157',P='pokemini-profile-v4',D='pokemini-decks',H='pokemini-captains-v90',R='pokemini-ranked-v81',B='pokemini-ranked-backup',C='pokemini-cup-v4',L='pokemini-league-v82',G='pokemini-cup-game-v90',T='pokemini-stats-v122';
const clone=x=>JSON.parse(JSON.stringify(x));
function values(m){return [...m].sort((a,b)=>a[0].localeCompare(b[0]))}
function env(map=new Map(),fail=new Set(),answer=true){
 let app={markup:'',get innerHTML(){return this.markup},set innerHTML(x){this.markup=x;if(x.includes('id="deckLibraryName"')){input.value=x.match(/id="deckLibraryName"[^>]*value="([^"]*)"/)?.[1]||''}},addEventListener(n,f){this[n]=f},append(){}},input={value:'',focus(){}},overlay={hidden:true,addEventListener(){},querySelector(){return null}},confirmations=[];
 const doc={getElementById:n=>n==='app'?app:n==='deckLibraryName'?input:n==='saveConflict'?overlay:null,querySelector:()=>null,querySelectorAll:()=>[]};
 let window={scrollTo(){},location:{reload(){}},addEventListener(n,f){this[n]=f}};
 let ctx=vm.createContext({document:doc,window,localStorage:{getItem:k=>{if(fail.has("READ"))throw Error("Read denied");return map.get(k)??null},setItem:(k,v)=>{if(fail.has(k))throw Error('quota');map.set(k,String(v))},removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout(){},confirm(m){confirmations.push(m);return answer}});
 for(let a of s)vm.runInContext(a.replace('menu();})();','globalThis.test={validDeckLibrary,deckLibraryName,librarySaveComposition,deckLibraryEntry,getState(){return {deckLibrary,deck1,h1,deck2,h2,libraryEdit,libraryMessage,pending:[...pendingWrites],screen,rankedGame}},retryPendingWrites};menu();})();'),ctx);
 let click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n)},disabled:false})}});
 return {app,map,fail,click,ctx,input,overlay,window,confirmations,state:()=>clone(ctx.test.getState()),saved:k=>JSON.parse(map.get(k)??'null'),name:v=>input.value=v};
}
function fixture(active=false){let p=E.profile(),r=E.rankedProfile(p);r.rating=1040;r.trophies=100;r.bestTrophies=100;r.matches=2;r.wins=2;
 let m=new Map([[P,JSON.stringify(p)],[B,JSON.stringify(r)],[D,JSON.stringify([E.decks.balanced,E.decks.control])],[H,JSON.stringify(['Lucario','Swampert'])],[T,JSON.stringify({v:1,total:0,rows:[]})]]);
 if(active){let g=E.newRankedQuick(p,12345,'Lucario',E.decks.balanced,'own',E.CURRENT_BALANCE);g.ranked.ready=true;m.set(R,JSON.stringify(g))}
 return m
}
let cases=0,invalid=0;
for(let seed=1;seed<=32;seed++){
 const m=fixture(seed%2===0),u=env(m),base=values(m).filter(([k])=>k!==K),rankBefore=u.saved(R),previous=u.saved(P);
 u.click('libraryOpen');A(u.app.innerHTML.includes('Mis mazos'));A.equal(u.saved(K),null);u.name('  Plan A  ');u.click('librarySave');A.deepEqual(u.saved(K),{version:1,next:2,items:[{id:1,name:'Plan A',hero:'Lucario',deck:E.decks.balanced}]});
 A.deepEqual(values(m).filter(([k])=>k!==K),base);let old=u.saved(K);
 for(let bad of ['','  ','x'.repeat(29),'pLaN a','Ｐｌａｎ Ａ','\u0001x','x\u007fy']){u.name(bad);u.click('librarySave');A.deepEqual(u.saved(K),old);invalid++}
 u.name('Same deck');u.click('librarySave');A.deepEqual(u.saved(K),old);A(u.app.innerHTML.includes('ya está guardada'));
 u.name('Plan B');u.click('libraryNew');A(u.state().libraryEdit);A.equal(u.saved(K).items.length,1);u.click('deckHero','Gardevoir');u.click('preset','elemental');u.click('decksaved');A.equal(u.saved(K).items.length,2);A.deepEqual(u.saved(K).items[1],{id:2,name:'Plan B',hero:'Gardevoir',deck:E.decks.elemental});A.deepEqual(values(m).filter(([k])=>k!==K),base);
 u.click('libraryRename','2');u.name('Plan B editado');u.click('libraryRenameSave');A.equal(u.saved(K).items[1].name,'Plan B editado');u.click('libraryEdit','2');u.click('preset','assault');u.click('deckBack');A.deepEqual(u.saved(K).items[1].deck,E.decks.elemental);
 u.click('libraryEdit','2');u.click('preset','assault');u.click('decksaved');A.deepEqual(u.saved(K).items[1].deck,E.decks.assault);A.deepEqual(u.saved(D),[E.decks.balanced,E.decks.control]);
 u.click('libraryActivate','2');A.deepEqual(u.saved(D),[E.decks.assault,E.decks.control]);A.deepEqual(u.saved(H),['Gardevoir','Swampert']);A.deepEqual(u.saved(P),previous);A.deepEqual(u.saved(R),rankBefore);let v=env(m);A(v.app.innerHTML.includes('Plan B editado'));v.click('libraryOpen');A(v.app.innerHTML.includes('En uso'));v.click('libraryDelete','2');A.equal(v.confirmations.length,1);A.equal(v.saved(K).items.length,1);A.deepEqual(v.saved(D),[E.decks.assault,E.decks.control]);A.deepEqual(v.saved(H),['Gardevoir','Swampert']);v.click('home');v.click('rankStart','own');let n=v.saved(R);if(rankBefore)A.deepEqual(n,rankBefore);else{A.equal(n.teams[0].hero,'Gardevoir');A.deepEqual(n.teams[0].deck,E.decks.assault)}A.equal(v.saved(P).ranked.rating,1040);A.equal(v.saved(P).ranked.trophies,100);cases++;
}
let u=env();u.click('libraryOpen');u.name('A');u.click('librarySave');let original=u.saved(K);u.name('B');u.click('libraryNew');u.click('decksaved');A(u.state().libraryEdit);A(u.app.innerHTML.includes('ya está guardada'));A.deepEqual(u.saved(K),original);u.click('deckHero','Swampert');u.click('decksaved');A.equal(u.saved(K).items.length,2);
let c=env(u.map,new Set(),false);c.click('libraryOpen');c.click('libraryDelete','1');A.equal(c.confirmations.length,1);A.equal(c.saved(K).items.length,2);
for(let f of [K,D,H]){
 let m=fixture(),fail=new Set(),a=env(m,fail);
 a.click('libraryOpen');a.name('A');a.click('librarySave');a.name('B');a.click('libraryNew');a.click('deckHero','Gardevoir');a.click('preset','assault');a.click('decksaved');
 fail.add(f);if(f===K){a.click('libraryRename','2');a.name('C');a.click('libraryRenameSave');A.equal(a.saved(K).items[1].name,'B')}else a.click('libraryActivate','2');
 A(a.app.innerHTML.includes('pendiente de guardar'));A(a.state().pending.some(([k])=>k===f));fail.clear();a.click('saveRetry');A.equal(a.state().pending.length,0);let reload=env(m);if(f===K)A.equal(reload.saved(K).items[1].name,'C');else{A.deepEqual(reload.saved(D)[0],E.decks.assault);A.equal(reload.saved(H)[0],'Gardevoir')}A.equal(reload.saved(P).ranked.rating,1040)
}
let m=fixture(),a=env(m),b=env(m);a.click('libraryOpen');a.name('A');a.click('librarySave');b.window.storage({key:K});A(!b.overlay.hidden);let keep=values(m);b.click('rankStart','own');A.deepEqual(values(m),keep);
let malformed=[null,[],{version:2,next:1,items:[]},{version:1,next:2,items:[{id:1,name:null,hero:'Lucario',deck:E.decks.balanced}]},{version:1,next:2,items:[{id:1,name:'A',hero:'X',deck:E.decks.balanced}]},{version:1,next:2,items:[{id:1,name:'A',hero:'Lucario',deck:[]}]},'not valid JSON'];
for(let v of malformed){let m=fixture();m.set(K,JSON.stringify(v));let a=env(m),base=m.get(K);a.click('libraryOpen');A(a.app.innerHTML.includes('no se puede leer'));a.name('New');a.click('librarySave');A.equal(m.get(K),base);invalid++}
let lim=env(fixture());let combos=[];for(let i=1;combos.length<24;i++){let d=E.randomDeck(i),h=E.heroes[i%3];if(!combos.some(v=>v.hero===h&&JSON.stringify(v.deck)===JSON.stringify(d)))combos.push({hero:h,deck:d})}
for(let [i,x] of combos.entries())A(lim.ctx.test.librarySaveComposition('Mazo '+i,x.hero,x.deck));
A.equal(lim.saved(K).items.length,24);A(!lim.ctx.test.librarySaveComposition('Mazo 25','Lucario',E.decks.balanced));A.equal(lim.saved(K).items.length,24);
// Named library is scoped to the current selection, not ongoing season/cup/custom save slots.
let full=fixture(true),profile=JSON.parse(full.get(P)),league=E.leagueNew(profile,321,'Lucario',E.decks.balanced,1,E.CURRENT_BALANCE),cup=E.newCup(654,'Lucario',E.decks.balanced,1,E.CURRENT_BALANCE),custom=E.fresh('Lucario','Swampert',987,E.decks.balanced,E.decks.control);
full.set(P,JSON.stringify(profile));full.set(L,JSON.stringify(E.leagueGame(league)));full.set(C,JSON.stringify(cup));full.set(G,JSON.stringify(E.cupGame(cup)));full.set('pokemini-v1',JSON.stringify(custom));full.set('pokemini-daily-v80',JSON.stringify(E.newDaily('2026-12-31',1)));
let all=env(full),before=values(full).filter(([k])=>![K,D,H].includes(k));all.click('libraryOpen');all.name('<em>Control</em>');all.click('libraryNew');all.click('deckHero','Gardevoir');all.click('preset','elemental');all.click('decksaved');A(all.app.innerHTML.includes('&lt;em&gt;Control&lt;/em&gt;'));A(!all.app.innerHTML.includes('<em>Control</em>'));all.click('libraryActivate','1');A.deepEqual(values(full).filter(([k])=>![K,D,H].includes(k)),before);A.equal(all.saved(P).ranked.rating,1040);
// A new failed storage read must never leave the previous successful status or mutate the collection.
let rd=env(fixture());rd.click('libraryOpen');rd.name('A');rd.click('librarySave');A(rd.app.innerHTML.includes('Mazo guardado.'));let exact=rd.saved(K);rd.click('libraryRename','1');rd.name('B');rd.fail.add('READ');rd.click('libraryRenameSave');A.deepEqual(rd.saved(K),exact);A(!rd.app.innerHTML.includes('Mazo guardado.'));A(rd.app.innerHTML.includes('No se ha podido guardar. La colección anterior se conserva.'));rd.fail.clear();rd.click('libraryRename','1');rd.name('B');rd.click('libraryRenameSave');A.equal(rd.saved(K).items[0].name,'B');
console.log('PASS saved decks CRUD, current and active match isolation, named copy, duplicates and input validity, quota retry, stale tab, corrupt read, 24 capacity',{cases,invalid});

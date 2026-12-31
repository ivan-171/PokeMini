const fs=require('fs'),vm=require('vm'),A=require('node:assert/strict'),E=require('./engine.js');
const template=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template160-reference.html','utf8'),html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const K='pokemini-deck-library-v157',P='pokemini-profile-v4',D='pokemini-decks',H='pokemini-captains-v90',R='pokemini-ranked-v81',B='pokemini-ranked-backup',T='pokemini-stats-v122';
const clone=x=>JSON.parse(JSON.stringify(x)),same=(m,k)=>JSON.stringify([...m].filter(x=>x[0]!==k).sort()),code=decks=>JSON.stringify({game:'PokeMini',kind:'deck-library',version:1,decks});
const heroDeck=(hero,deck,name)=>({name,hero,deck:deck.slice()});
const a=heroDeck('Lucario',E.decks.balanced,'Plan'),b=heroDeck('Swampert',E.decks.assault,'PLAN'),c=heroDeck('Gardevoir',E.decks.elemental,'Plan (2)'),d=heroDeck('Lucario',E.decks.control,'D');
const collection=rows=>({version:1,next:rows.length+1,items:rows.map((r,i)=>({id:i+1,...clone(r)}))});
const allRows=[];for(let i=1;allRows.length<120;i++){let x=heroDeck(E.heroes[i%3],E.randomDeck(i),'Mazo '+i);if(!allRows.some(r=>r.hero===x.hero&&JSON.stringify(r.deck)===JSON.stringify(x.deck)))allRows.push(x)}
function makeMap(rows=[],active=true){let p=E.profile(),r=E.rankedProfile(p);r.rating=1040;r.trophies=100;r.bestTrophies=100;r.matches=2;r.wins=2;
 let m=new Map([[K,JSON.stringify(collection(rows))],[P,JSON.stringify(p)],[B,JSON.stringify(r)],[D,JSON.stringify([E.decks.balanced,E.decks.control])],[H,JSON.stringify(['Lucario','Swampert'])],[T,JSON.stringify({v:1,total:0,rows:[]})]]);
 if(active){let g=E.newRankedQuick(p,12345,'Lucario',E.decks.balanced,'own',E.CURRENT_BALANCE);g.ranked.ready=true;m.set(R,JSON.stringify(g))}
 return m
}
const decode=x=>x.replace(/&(?:amp|lt|gt|quot|#39);/g,y=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"})[y]);
function env(map=makeMap(),fail=new Set(),clip='ok'){
 let text=null,status=null,preview=null,input={value:'',focus(){}},overlay={hidden:true,addEventListener(){},querySelector(){return null}},copied=[],focus=[];
 let app={markup:'',get innerHTML(){return this.markup},set innerHTML(x){this.markup=x;if(x.includes('id="deckLibraryName"'))input.value=decode(x.match(/id="deckLibraryName"[^>]*value="([^"]*)"/)?.[1]||'');if(x.includes('id="libraryBackupCode"')){text={value:decode(x.match(/<textarea id="libraryBackupCode"[^>]*>([\s\S]*?)<\/textarea>/)?.[1]||''),focus(){focus.push('text')},select(){this.selected=true}};status={textContent:decode(x.match(/id="libraryBackupStatus"[^>]*>([\s\S]*?)<\/p>/)?.[1]||''),focus(){focus.push('status')},scrollIntoView(){}};preview={innerHTML:x.match(/<div id="libraryBackupPreview">([\s\S]*?)<\/div><p>Importar/)?.[1]||''}}else{text=status=preview=null}},addEventListener(n,f){this[n]=f},append(){}};
 const doc={getElementById:n=>n==='app'?app:n==='deckLibraryName'?input:n==='libraryBackupCode'?text:n==='libraryBackupStatus'?status:n==='libraryBackupPreview'?preview:n==='libraryBackupReviewTitle'&&preview?.innerHTML.includes('libraryBackupReviewTitle')?{focus(){focus.push('review')},scrollIntoView(){focus.push('review-scroll')}}:n==='saveConflict'?overlay:null,querySelector:()=>null,querySelectorAll:()=>[]};
 const window={scrollTo(){},location:{reload(){}},addEventListener(n,f){this[n]=f}};
 let ctx=vm.createContext({document:doc,window,localStorage:{getItem:k=>{if(fail.has('READ'))throw Error('Read denied');return map.get(k)??null},setItem:(k,v)=>{if(fail.has(k))throw Error('quota');map.set(k,String(v))},removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout(){},confirm:()=>true,...(clip==='none'?{}:{navigator:{clipboard:{writeText:async v=>{if(clip==='error')throw Error('clipboard');copied.push(v)}}}})});
 for(let x of scripts)vm.runInContext(x.replace('menu();})();','globalThis.test={validDeckLibrary,exportDeckBackup,parseDeckBackup,deckBackupMerge,deckBackupBytes,libraryBackupPreviewHTML,libraryBackupCommit,getState(){return {deckLibrary,deck1,h1,deck2,h2,libraryPortableCode,libraryPortablePlan,libraryPortableOpen,libraryPortableMessage,pending:[...pendingWrites],screen,rankedGame}},retryPendingWrites};menu();})();'),ctx);
 let click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n)},disabled:false})}});
 return {map,fail,copied,focus,app,ctx,overlay,window,click,txt:()=>text,preview:()=>preview,status:()=>status?.textContent,state:()=>clone(ctx.test.getState()),saved:k=>JSON.parse(map.get(k)??'null'),type:v=>{text.value=v;app.input({target:{id:'libraryBackupCode',value:v}})},open(){click('libraryOpen');click('libraryBackupOpen')}}
}
(async()=>{
const e=env(),t=e.ctx.test;let tests={roundtrip:0,invalid:0,merge:0,capacity:0,renamed:0,skip:0,ui:0,errors:0,clipboard:0};
for(let n=0;n<=24;n++){let q=collection(allRows.slice(0,n)),raw=t.exportDeckBackup(q);A.deepEqual(JSON.parse(raw),JSON.parse(code(allRows.slice(0,n))));A.deepEqual(clone(t.parseDeckBackup(raw)),{ok:true,entries:clone(allRows.slice(0,n))});A.equal(t.deckBackupBytes(raw),Buffer.byteLength(raw));tests.roundtrip++}
const invalid=[null,[],{},'{',code(null),code([null]),code([{...a,id:1}]),code([{...a,name:''}]),code([{...a,name:'x'.repeat(29)}]),code([{...a,name:' x '}]),code([{...a,name:'\u0000x'}]),code([{...a,hero:'x'}]),code([{...a,deck:[]}]),code([{...a,deck:Array(5).fill('Breloom')}]),code([a,{...b,name:'Ｐｌａｎ'}]),code([a,{...a,name:'Other'}]),code(allRows.slice(0,25)),JSON.stringify({game:'PokeMini',version:1,ranked:{}}),JSON.stringify({game:'PokeMini',kind:'deck-library',version:2,decks:[a]}),JSON.stringify({game:'PokeMini',kind:'deck-library',version:1,decks:[a],profile:{}}),' '.repeat(16385), '🎈'.repeat(5000),JSON.stringify({game:'PokeMini',kind:'deck-library',version:1,decks:[{...a,'foo|bar':'X'}]})];
for(let raw of invalid){A(!t.parseDeckBackup(raw).ok);tests.invalid++}
let q=collection([a]),raw=code([b,c,{...a,name:'A backup'}]),x=clone(t.deckBackupMerge(raw,q));
A.equal(x.add[0].name,'PLAN (3)');A.equal(x.add[1].name,c.name);A.equal(x.skip[0].existing,a.name);A.deepEqual(x.next.items[0],q.items[0]);A.equal(x.next.next,4);A(t.validDeckLibrary(x.next));A.deepEqual(q,collection([a]));
const long='😀'.repeat(14),longRes=t.deckBackupMerge(code([{...b,name:long}]),collection([{...a,name:long}]));A(longRes.ok&&longRes.next);A(longRes.add[0].name.length<=28);A(longRes.add[0].name.endsWith(' (2)'));
const full=collection(allRows.slice(0,24)),one=t.deckBackupMerge(code([allRows[0],allRows[25]]),full);A.equal(one.missing,1);A.equal(one.next,null);A.equal(one.skip.length,1);tests.capacity++;
A.equal(t.deckBackupMerge(code([allRows[0]]),full).add.length,0);
const internal={...q,next:Number.MAX_SAFE_INTEGER};A(!t.deckBackupMerge(code([b]),internal).ok);
for(let seed=1;seed<=800;seed++){let rng=E.rng(seed),n=Math.floor(rng()*25),j=Math.floor(rng()*25),current=collection(allRows.slice(0,n)),source=[];for(let i=0;i<j;i++){const rr=clone(allRows[(i+Math.floor(n/2))%allRows.length]);if(i%3===0)rr.name='Copia '+i;else if(i<n)rr.name=allRows[i].name;else rr.name='Nuevo '+i;source.push(rr)}
  const before=JSON.stringify(current),p=t.deckBackupMerge(code(source),current);A(p.ok);const distinct=source.filter(r=>!current.items.some(z=>z.hero===r.hero&&JSON.stringify(z.deck)===JSON.stringify(r.deck)));
  A.equal(p.add.length,distinct.length);A.equal(p.skip.length,source.length-p.add.length);A.equal(p.missing,Math.max(0,distinct.length-(24-n)));A.equal(JSON.stringify(current),before);tests.merge++;tests.renamed+=p.add.filter(r=>r.name!==r.original).length;tests.skip+=p.skip.length;if(p.missing){A.equal(p.next,null);tests.capacity++}else{A(t.validDeckLibrary(p.next));A.deepEqual(clone(p.next.items.slice(0,n)),current.items);A.equal(p.next.items.length,n+distinct.length);for(let i=0;i<p.add.length;i++){A.equal(p.next.items[n+i].id,current.next+i);A.deepEqual(clone(p.next.items[n+i].deck),clone(p.add[i].deck))}}
}
const markup=t.libraryBackupPreviewHTML(t.deckBackupMerge(code([{...b,name:'<img src=x onerror=1>'}]),q));A(markup.includes('&lt;img'));A(!markup.includes('<img src=x'));
for(let i=1;i<=36;i++){
 let m=makeMap([a],i%2===0),u=env(m),base=same(m,K),original=m.get(K);u.open();A(u.app.innerHTML.includes('Copia de mazos'));u.click('libraryBackupExport');A.equal(u.txt().value,code([a]));A(u.txt().selected);A.equal(m.get(K),original);
 u.type(raw);u.click('libraryBackupPreview');A(u.preview().innerHTML.includes('Añadir 2 mazos'));A(u.preview().innerHTML.includes('1 ya guardado · 1 renombrado'));A.deepEqual(u.focus.slice(-2),['review','review-scroll']);A.equal(m.get(K),original);u.click('libraryBackupCommit');A.equal(u.saved(K).items.length,3);A.equal(u.saved(K).items[1].name,'PLAN (3)');A.equal(same(m,K),base);A.equal(u.state().libraryPortableOpen,true);A(u.status().includes('2 mazos añadidos'));A.equal(u.txt().value,raw);
 let v=env(m);v.open();v.type(raw);v.click('libraryBackupPreview');A(v.preview().innerHTML.includes('No hay mazos nuevos'));A(!v.preview().innerHTML.includes('libraryBackupCommit'));let after=m.get(K);v.click('libraryBackupCommit');A.equal(m.get(K),after);v.click('libraryBackupClose');A(v.app.innerHTML.includes('PLAN (3)'));tests.ui++;
}
for(const fail of ['invalid','staleInput','read','quota','capacity','external']){
 let m=makeMap(fail==='capacity'?allRows.slice(0,24):[a]),u=env(m),original=m.get(K),base=same(m,K);
 u.open();u.type(fail==='invalid'?'bad':fail==='capacity'?code([allRows[26]]):raw);
 if(fail==='read')u.fail.add('READ');
 u.click('libraryBackupPreview');
 if(fail==='invalid'||fail==='read')A(!u.preview().innerHTML.includes('libraryBackupCommit'));
 if(fail==='capacity'){A(u.preview().innerHTML.includes('No caben todos'));A(!u.preview().innerHTML.includes('libraryBackupCommit'))}
 if(fail==='staleInput'){A(u.preview().innerHTML.includes('Añadir 2 mazos'));u.type(code([d]));A(!u.preview().innerHTML.includes('libraryBackupCommit'))}
 if(fail==='external'){m.set(K,JSON.stringify(collection([a,d])));u.window.storage({key:K});A(!u.overlay.hidden);original=m.get(K)}
 if(fail==='quota')u.fail.add(K);
 const typed=u.txt().value;u.click('libraryBackupCommit');A.equal(u.txt().value,typed);A.equal(m.get(K),original);A.equal(same(m,K),base);
 if(fail==='quota'){A(u.state().pending.some(x=>x[0]===K));A(u.status().includes('Conserva el código'));A(u.app.innerHTML.includes('en memoria · guardado pendiente'));u.fail.clear();u.click('saveRetry');A.equal(u.saved(K).items.length,3);A.equal(u.txt().value,raw);A.equal(u.state().pending.length,0);A.equal(same(m,K),base);A(u.status().includes('Mazos guardados correctamente'))}
 if(fail==='read'){u.fail.clear();u.click('libraryBackupPreview');A(u.preview().innerHTML.includes('Añadir 2 mazos'));u.click('libraryBackupCommit');A.equal(u.saved(K).items.length,3)}
 tests.errors++;
}
for(let clipboard of ['ok','error','none']){let u=env(makeMap([a]),new Set(),clipboard);u.open();u.click('libraryBackupCopy');await new Promise(r=>setImmediate(r));A.equal(u.txt().value,code([a]));A(u.txt().selected);if(clipboard==='ok'){A.deepEqual(u.copied,[code([a])]);A(u.status().includes('Biblioteca copiada'))}else A(u.status().includes('seleccionado'));tests.clipboard++;}
const keys=x=>[...x.matchAll(/['"]pokemini-[a-zA-Z0-9-]+['"]/g)].map(m=>m[0]).sort();A.deepEqual(keys(template),keys(ref));
for(const f of ['guardProgress','writeStore','restoreRank','exportRank','libraryReplace','librarySaveComposition','libraryActivate','rankedStart','fight','prep','roundLearning','learningHTML']){let get=x=>{let i=x.indexOf('function '+f+'('),j=x.indexOf('\nfunction ',i+1);return x.slice(i,j)};A.equal(get(template),get(ref),f)}
console.log('PASS portable named deck library with strict schema, atomic merge/preview, capacity, collisions, exact persistence, clipboard and fault recovery',tests)
})().catch(err=>{console.error(err);process.exit(1)});

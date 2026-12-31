const fs=require('fs'),vm=require('vm'),A=require('node:assert/strict'),E=require('./engine.js');
const html=fs.readFileSync('index.html','utf8'),s=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]),ref=fs.readFileSync('template158-reference.html','utf8'),current=fs.readFileSync('template.html','utf8');
const map=new Map(),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},doc={getElementById:()=>app,querySelector:()=>null,querySelectorAll:()=>[]};
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout(){},confirm:()=>true});
for(let x of s)vm.runInContext(x.replace('menu();})();','globalThis.test={roundFacts,roundFactsHTML,battleVitalsHTML,board,matchRoundSequence,stage(game,hero,deck){rankedGame=game;h1=hero;deck1=deck.slice();menu()},setG(x){g=x}};menu();})();'),ctx);
const t=ctx.test,clone=x=>JSON.parse(JSON.stringify(x));let total=0,local=0,win=0,loss=0,tie=0,ko=0,ratio=0;
for(let i=1;i<=600;i++){
 let g=E.fresh(E.heroes[i%3],E.heroes[(i+1)%3],i,E.randomDeck(i+5),E.randomDeck(i+29));E.enableBalance(g,E.CURRENT_BALANCE);g.teams.forEach((p,j)=>{p.energy=12;E.rankedAI(p,null,i%5,i*101+j)});let out=E.battle(g.teams,i*133,true),before=JSON.stringify(out),f=t.roundFacts(out);
 if(out.win===0)win++;else if(out.win===1)loss++;else tie++;
 if(out.win>=0&&out.live[1-out.win]===0)ko++;else if(out.win>=0)ratio++;
 for(let side of [0,1])for(let isLocal of [false,true]){
  const h=t.roundFactsHTML(out,side,isLocal);A(h.includes(f.reason));if(out.win>=0)A(h.includes(isLocal?'Gana jugador '+(out.win+1):out.win===0?'Ganas tú':'Gana el rival'));else A(h.includes('Empate'));A(!h.includes('Victoria por KO total'));
  const v=t.battleVitalsHTML(out.frames.at(-1).units,{title:'FIN',sub:'Fin'},isLocal);A(v.includes(isLocal?'aria-label="PS jugador 1"':'aria-label="PS propios"'));A(v.includes(isLocal?'aria-label="PS jugador 2"':'aria-label="PS rival"'));if(isLocal)local++;
 }
 A.equal(JSON.stringify(out),before);total++;
}
for(let i=1;i<=48;i++){let p=E.profile(),g=E.newRankedQuick(p,i,'Lucario',E.decks.balanced,'own');g.ranked.ready=true;let snap=JSON.stringify(g);t.stage(g,'Swampert',E.decks.elemental);let h=app.innerHTML;A(h.includes('aria-label="Capitán en partida: Lucario"'));A(h.includes('Lucario</b><small>En curso'));A(h.includes('Próximo ›'));A.equal(JSON.stringify(g),snap);g.winner=0;g.score=[2,0];t.stage(g,'Swampert',E.decks.elemental);h=app.innerHTML;A(h.includes('aria-label="Tu capitán Swampert"'));}
const keys=x=>[...x.matchAll(/['"]pokemini-[a-zA-Z0-9-]+['"]/g)].map(m=>m[0]).sort();A.deepEqual(keys(current),keys(ref));
for(let f of ['guardProgress','writeStore','restoreRank','librarySaveComposition','libraryActivate','rankedStart','fight','prep','roundLearning','learningHTML']){let get=x=>{let i=x.indexOf('function '+f+'('),j=x.indexOf('\nfunction ',i+1);return x.slice(i,j)};A.equal(get(current),get(ref),f)}
A(current.includes("cueSideLabel(u.side,g?.mode==='local')"));A(current.includes("(n>=i?'✦':'✧')"));A(current.includes("(s>=i?'✦':'✧')"));
console.log('PASS cross-mode explicit result/perspective, local meter labels, current vs future deck, unchanged saves and game actions',{total,local,win,loss,tie,ko,ratio,activeFixtures:48});

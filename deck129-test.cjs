const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),E=require('./engine');
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const map=new Map(),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(d){this.modal=d}},doc={getElementById:()=>app,querySelector:()=>null,createElement:()=>({innerHTML:''})};
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true});
vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1].replace('menu();})();','globalThis.test={deckOpening,deckOpeningHTML,deckEditAction,deckPage};menu();})();'),ctx);
const t=ctx.test, norms=x=>JSON.parse(JSON.stringify(x));
let count=0,swaps=0,offers=0;
function enumDeck(i,d){if(d.length===5){const x=t.deckOpening(d);assert.equal(x.cost,d.reduce((a,n)=>a+E.units[n].cost,0));let o=0;for(let n of d){let legal=d.filter(k=>k!==n);let combos=legal.some((a,i)=>legal.slice(i+1).some(b=>E.units[a].cost+E.units[b].cost<=6));o+=+combos;offers++}assert.equal(x.openings,o);for(let n of E.minis.filter(k=>!d.includes(k))){let q=norms(t.deckEditAction(d,null,'deckpick',n));assert.deepEqual(q,{draft:d,pending:n});assert.deepEqual(norms(t.deckEditAction(d,n,'deckSwapCancel')), {draft:d,pending:null});for(let old of d){let v=norms(t.deckEditAction(d,n,'deckremove',old));assert(E.validDeck(v.draft));assert.equal(v.draft[d.indexOf(old)],n);assert(!v.draft.includes(old));assert.equal(v.pending,null);swaps++}}count++;return;}for(let j=i;j<E.minis.length;j++)enumDeck(j+1,[...d,E.minis[j]])}
enumDeck(0,[]);assert.equal(count,1287);
const click=(a,n)=>app.click({target:{closest:()=>({dataset:{act:a,n},disabled:false})}});
click('deck','1');assert(app.innerHTML.includes('5/5'));assert.equal(map.has('pokemini-decks'),false);
click('deckpick','Crobat');assert(app.innerHTML.includes('Entra Crobat'));assert(app.innerHTML.includes('Sustituir Snorlax por Crobat'));click('decksaved');assert.equal(map.has('pokemini-decks'),false);
click('deckSwapCancel');assert(!app.innerHTML.includes('Entra Crobat'));click('deckpick','Crobat');click('deckremove','Snorlax');assert(!app.innerHTML.includes('Entra Crobat'));assert.equal(map.has('pokemini-decks'),false);click('deckBack');click('deck','1');assert(!app.innerHTML.includes('Entra Crobat'));assert(app.innerHTML.includes('Retirar Snorlax'));
click('deckpick','Crobat');click('deckremove','Snorlax');click('decksaved');assert.equal(JSON.parse(map.get('pokemini-decks'))[0][0],'Crobat');assert.deepEqual(JSON.parse(map.get('pokemini-decks'))[1],E.decks.control);
click('deck','1');click('deckpick','Greninja');assert(app.innerHTML.includes('4/5'));click('deckpick','Arcanine');assert(app.innerHTML.includes('5/5'));click('preset','balanced');click('decksaved');assert.deepEqual(JSON.parse(map.get('pokemini-decks'))[0],E.decks.balanced);
console.log('PASS',{decks:count,openingSets:offers,swaps,storage:'only explicit save'});

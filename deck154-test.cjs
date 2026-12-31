const A=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),E=require('./engine');
const html=fs.readFileSync('index.html','utf8'),s=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template154-reference.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const map=new Map(),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(d){this.modal=d}},doc={getElementById:()=>app,querySelector:n=>n==='.deckAnalysis'?detail:null,createElement:()=>({innerHTML:''})};let detail=null;
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true});vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1].replace('menu();})();','globalThis.test={deckOpening,deckOpeningHTML,deckCoverageHTML,deckEditAction,deckPage,seedDeck(d,h,p,w){deckDraft=d.slice();deckHeroDraft=h;deckSwap=p;deckWho=w;deckPage()},readDeck(){return {deckDraft:deckDraft.slice(),deckHeroDraft,deckSwap,deckWho}}};menu();})();'),ctx);
const t=ctx.test,N=x=>JSON.parse(JSON.stringify(x));
let renders=0,disabled=0,ready=0,swaps=0,opened=0;
for(let seed=1;seed<=180;seed++)for(let count of [0,1,2,3,4,5])for(let w of [1,2]){
 const d=E.randomDeck(seed+13).slice(0,count),hero=E.heroes[seed%3],p=count===5&&seed%2===0?E.minis.find(n=>!d.includes(n)):null;
 detail={open:seed%3===0};
 const before=JSON.stringify([...map]);t.seedDeck(d,hero,p,w);const h=app.innerHTML,got=N(t.readDeck());A.deepEqual(got,{deckDraft:d,deckHeroDraft:hero,deckSwap:p,deckWho:w});
 A.equal(JSON.stringify([...map]),before);A.equal((h.match(/data-act="deckpick"/g)||[]).length,13);A.equal((h.match(/class="deckInfo"/g)||[]).length,13);
 A(h.includes(t.deckOpeningHTML(d)));A(h.includes(t.deckCoverageHTML(hero,d)));A(h.includes('class="deckAnalysis" '+(detail.open?'open':'')));
 A(h.includes('class="dock deckDock"'));A(h.includes('aria-label="Cancelar edición del mazo"'));
 const save=h.match(/<button class="action deckSave"[^>]+>/)[0];A.equal(save.includes('disabled'),count!==5||!!p);
 const state=h.match(/<small id="deckSaveState">([^<]+)<\/small>/)[1];A.equal(state,p?'Elige el mini que sale':count===5?'5/5 · listo para guardar':count+'/5 · '+(5-count===1?'Falta 1 mini':'Faltan '+(5-count)+' minis'));
 const x=t.deckOpening(d);A(h.includes(x.openings===null?'Completa el mazo':x.openings+'/5 tiendas permiten 2 minis'));A.equal((h.match(/data-act="decksaved"/g)||[]).length,1);A.equal((h.match(/aria-label="Cancelar edición del mazo"/g)||[]).length,1);
 renders++;if(count!==5||p)disabled++;else ready++;if(p)swaps++;if(detail.open)opened++;
}
for(const name of ['deckCoverage','deckCoverageHTML','deckOpening','deckOpeningHTML','deckEditAction','rankLoadout','fight','prep','shopState']){let get=v=>{let i=v.indexOf('function '+name+'('),j=v.indexOf('\nfunction ',i+1);return v.slice(i,j)};A.equal(get(s),get(ref),name)}
console.log('PASS deck render states, complete values unchanged, explicit save guard and no storage mutation',{renders,disabled,ready,swaps,opened});

const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),E=require('./engine.js');
const f=process.argv[2]||'index.html',scripts=[...fs.readFileSync(f,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
function appWith(initial={},fail=new Set()){
 const map=new Map(Object.entries(initial).map(([k,v])=>[k,JSON.stringify(v)])),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(fail.has(k))throw Error('QuotaExceeded');map.set(k,String(v))},removeItem:k=>map.delete(k)};
 const document={getElementById:n=>n==='app'?app:null,querySelector:()=>null},window={scrollTo(){}};
 const ctx=vm.createContext({document,window,localStorage,console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true});
 for(let script of scripts)vm.runInContext(script,ctx,{timeout:5000});
 const click=(a,n)=>app.click({target:{closest:()=>({dataset:{act:a,n:n===undefined?undefined:String(n)},disabled:false})}});
 const state=k=>map.has(k)?JSON.parse(map.get(k)):null;return {app,click,state,map}
}
let a=appWith({},new Set(['pokemini-ranked-v81']));
a.click('rankStart','own');assert(a.app.innerHTML.includes('No se ha podido guardar'));assert(a.app.innerHTML.includes('PREPARACIÓN')||a.app.innerHTML.includes('formación oculta'));assert.equal(a.state('pokemini-ranked-v81'),null);
a.click('home');assert(a.app.innerHTML.includes('Continuar partida'));assert(a.app.innerHTML.includes('No se ha podido guardar'));
let b=appWith({},new Set(['pokemini-decks']));b.click('deck','1');b.click('preset','elemental');b.click('decksaved');assert(b.app.innerHTML.includes('No se ha podido guardar'));assert(b.app.innerHTML.includes('Arcanine'));assert.equal(b.state('pokemini-decks'),null);
let p=E.profile(),stale=E.newRankedQuick(p,32,'Lucario',E.decks.balanced),done=E.clone(stale);done.score=[2,0];done.winner=0;assert(E.recordRanked(p,done));
let d=E.newDaily(E.dailyKey(new Date()),1),doneD=E.clone(d);doneD.winner=0;doneD.score=[1,0];doneD.last={ratio:[.6,0],live:[2,0]};assert(E.recordDaily(p,doneD));
let c=appWith({'pokemini-profile-v4':p,'pokemini-ranked-v81':stale,'pokemini-daily-v80':d});assert(!c.app.innerHTML.includes('Continuar partida'));assert(c.app.innerHTML.includes('Jugar partida rápida con mi mazo'));c.click('rankStart','own');assert.equal(c.state('pokemini-ranked-v81').ranked.seq,2);c.click('home');c.click('daily');c.click('dailyStart');assert.equal(c.state('pokemini-daily-v80').daily.attempt,2);
let g=E.fresh('Lucario','Swampert',21);assert(!E.nextRound(g));let before=E.clone(g);assert(!E.settle(g,{win:4}));assert.deepEqual(g,before);assert(E.settle(g,{win:0}));assert(E.nextRound(g));let post=E.clone(g);assert(!E.nextRound(g));assert.deepEqual(g,post);let rk=E.newRankedQuick(E.profile(),7,'Lucario',E.decks.balanced);rk.winner=0;rk.score=[0,2];assert(!E.recordRanked(E.profile(),rk));rk.score=[3,0];assert(!E.recordRanked(E.profile(),rk));
console.log('PASS quota warning (match + deck), stale result recovery, phase guard, invalid outcome rejected.');

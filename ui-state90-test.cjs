const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),old=require('./engine-v82-reference.js');
const f=process.argv[2]||'v90-wip/index.html',html=fs.readFileSync(f,'utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
function clone(v){return JSON.parse(JSON.stringify(v))}
function context(initial={}){
 const map=new Map(Object.entries(initial).map(([k,v])=>[k,JSON.stringify(v)])),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 const document={getElementById:n=>n==='app'?app:null,querySelector:()=>null},window={scrollTo(){}};
 const ctx=vm.createContext({document,window,localStorage,console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true});
 for(let script of scripts)vm.runInContext(script,ctx,{timeout:5000});
 function click(a,n,extra={}){app.click({target:{closest:()=>({dataset:{act:a,n:n===undefined?undefined:String(n),...extra},disabled:false})}})}
 function state(k){return map.has(k)?JSON.parse(map.get(k)):null}
 return {app,click,state,map,ctx}
}
function fixture(){
 let p=old.profile(),deck=old.decks.elemental;
 for(let i=0;i<2;i++){let g=old.newRanked(p,330+i,'Swampert',deck);g.winner=0;g.score=[3,0];assert(old.recordRanked(p,g))}
 let rk=old.newRanked(p,441,'Swampert',deck);rk.ranked.ready=true;old.settle(rk,{win:0});old.nextRound(rk);old.buy(rk.teams[0],rk.teams[0].offers.find(n=>old.canBuy(rk.teams[0],n)));
 let c=old.newCup(777,'Gardevoir',old.decks.control,1),cg=old.cupGame(c);old.buy(cg.teams[0],cg.teams[0].offers.find(n=>old.canBuy(cg.teams[0],n)));
 let d=old.newDaily('2026-12-30');old.budgetAdd(d.teams[0],old.minis[0]);
 let l=old.leagueNew(p,814,'Lucario',old.decks.assault,0),lg=old.leagueGame(l);lg.league.ready=true;old.buy(lg.teams[0],lg.teams[0].offers.find(n=>old.canBuy(lg.teams[0],n)));
 return {'pokemini-profile-v4':p,'pokemini-decks':[deck,old.decks.control],'pokemini-academy-v50':[0,1],'pokemini-cup-v4':c,'pokemini-v1':cg,'pokemini-ranked-v81':rk,'pokemini-daily-v80':d,'pokemini-league-v82':lg}
}
const oldStates=fixture(),a=context(oldStates);
assert.equal(a.state('pokemini-v1'),null);
assert.deepEqual(a.state('pokemini-cup-game-v90'),oldStates['pokemini-v1']);
for(let k of ['pokemini-ranked-v81','pokemini-daily-v80','pokemini-league-v82','pokemini-decks','pokemini-academy-v50','pokemini-profile-v4'])assert.deepEqual(a.state(k),oldStates[k],k);
assert(a.app.innerHTML.includes('Duelo anterior'));assert(!a.app.innerHTML.includes('Contra IA'));
a.click('rankStart','own');assert(a.app.innerHTML.includes('PREPARACIÓN'));assert.equal(a.state('pokemini-ranked-v81').ranked.format,undefined);assert.equal(a.state('pokemini-ranked-v81').round,2);assert.deepEqual(a.state('pokemini-ranked-v81').teams,oldStates['pokemini-ranked-v81'].teams);assert(!a.app.innerHTML.includes('Escuadrón rival'));
a.click('home');a.click('cup');a.click('cupcontinue');assert.equal(a.state('pokemini-cup-game-v90').seed,oldStates['pokemini-v1'].seed);assert.deepEqual(a.state('pokemini-cup-game-v90').teams,oldStates['pokemini-v1'].teams);a.click('home');
a.click('custom');assert(a.app.innerHTML.includes('Contra IA'));a.click('mode','local');a.click('matchStyle','quick');a.click('start');assert.equal(a.state('pokemini-v1').mode,'local');assert.equal(a.state('pokemini-v1').matchType,'quick');let custom=a.state('pokemini-v1');a.click('home');a.click('cup');a.click('cupcontinue');a.click('home');assert.deepEqual(a.state('pokemini-v1'),custom);
a.click('league');a.click('leagueStart');assert.equal(a.state('pokemini-league-v82').seed,oldStates['pokemini-league-v82'].seed);a.click('home');assert.deepEqual(a.state('pokemini-v1'),custom);
const b=context();assert(b.app.innerHTML.includes('Partida rápida'));assert(!b.app.innerHTML.includes('Contra IA'));b.click('deck','1');b.click('deckHero','Swampert');b.click('preset','elemental');b.click('decksaved');assert.deepEqual(b.state('pokemini-captains-v90'),['Swampert','Swampert']);assert.deepEqual(b.state('pokemini-decks')[0],old.decks.elemental);
b.click('rankStart','random');let rand=b.state('pokemini-ranked-v81');assert.equal(rand.ranked.source,'random');assert.equal(rand.ranked.format,'bo3');assert.equal(rand.teams[0].hero,'Swampert');assert(old.validDeck(rand.teams[0].deck));assert(!b.app.innerHTML.includes('Escuadrón rival'));assert.deepEqual(b.state('pokemini-decks')[0],old.decks.elemental);b.click('home');b.click('ranked');assert(b.app.innerHTML.includes('rankMystery'));b.click('rankStart','own');assert.deepEqual(b.state('pokemini-ranked-v81'),rand);b.click('home');
let newCtx=context(Object.fromEntries([...b.map].map(([k,v])=>[k,JSON.parse(v)])));assert(newCtx.app.innerHTML.includes('Rápida en curso'));assert(newCtx.app.innerHTML.includes('Swampert'));assert.deepEqual(newCtx.state('pokemini-decks')[0],old.decks.elemental);
console.log('PASS isolated UI state: legacy cup migration, classic ranked preservation, custom/local save, league save, daily/academy/decks retained, 9.0 random deck isolated, rival hidden and resume/reload.');

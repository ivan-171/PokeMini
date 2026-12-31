const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const t=fs.readFileSync('template.html','utf8');
const prepJumpDirection=Function(t.slice(t.indexOf('function prepJumpDirection'),t.indexOf('function prepNavigation'))+';return prepJumpDirection')();
A.equal(prepJumpDirection(54,381,68,68),"board");A.equal(prepJumpDirection(54,381,34,68),"shop");A.equal(prepJumpDirection(118,378,0,0),"shop");
let cases=0;for(let b=-300;b<=150;b+=10)for(let s=-100;s<=600;s+=10){A.equal(prepJumpDirection(b,s),b<0||s<100?'board':'shop');cases++}
function ui(initial={}){
 const map=new Map(Object.entries(initial).map(([k,v])=>[k,JSON.stringify(v)])),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},arrow={textContent:'↓'},label={textContent:'Tienda'},jump={dataset:{n:'shop'},querySelector:s=>s==='.prepNavArrow'?arrow:label,setAttribute(k,v){this[k]=v}};
 let lastFocus=null,window={scrollY:0,scrollTo(x,y){this.scrollY=y},addEventListener(n,f){this[n]=f}},board={getBoundingClientRect:()=>({top:100-window.scrollY}),focus(){lastFocus='board'}},shop={getBoundingClientRect:()=>({top:350-window.scrollY}),focus(){lastFocus='shop'}};
 const document={documentElement:{clientHeight:568,scrollHeight:920},getElementById:n=>n==='app'?app:null,querySelector:s=>s==='.prepJump'?jump:s==='.prepArena .board'||s==='.prepArena'?board:s==='.shop,.budgetShop'?shop:null};
 const localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 const c=vm.createContext({document,window,localStorage,console,setTimeout:()=>0,clearTimeout(){},confirm:()=>true});for(let s of scripts)vm.runInContext(s,c);
 const click=(act,n,extra={})=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n),...extra},disabled:false})}});
 const snapshot=()=>JSON.stringify([...map]),state=k=>JSON.parse(map.get(k)??'null');return {app,jump,label,arrow,window,document,click,snapshot,state,focus:()=>lastFocus}
}

const planFn=Function('E',t.slice(t.indexOf('function reinforcementPlan'),t.indexOf('function canReinforce'))+';return reinforcementPlan')(E);
const canFn=Function(t.slice(t.indexOf('function canReinforce'),t.indexOf('function reinforcementHTML'))+';return canReinforce')();
let checked=0;
for(let seed=1;seed<=360;seed++)for(const ver of [undefined,E.BALANCE,E.CURRENT_BALANCE]){
 let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.decks.balanced,E.decks.balanced);g.mode='ai';g.matchType='classic';if(ver)E.enableBalance(g,ver);
 let p=g.teams[0];for(let i=0;i<2;i++){let n=p.offers.find(n=>E.canBuy(p,n));if(n)E.buy(p,n)}
 let before=E.clone(p),plan=planFn(p);A.deepEqual(p,before);for(const n of plan.names)A(E.buy(p,n));A.equal(plan.remaining,p.energy);A.deepEqual(plan.team,p.team);A.deepEqual(plan.offers,p.offers);A(!p.offers.some(n=>E.canBuy(p,n)));A.equal(p.seed,before.seed);A.equal(p.rerolls,before.rerolls);checked++;
}
A(canFn({mode:'ai',matchType:'classic'}));
for(const flag of ['ranked','cup','league','daily','academy'])A(!canFn({mode:'ai',matchType:'classic',[flag]:{}}));
A(!canFn({mode:'local',matchType:'classic'}));A(!canFn({mode:'ai',matchType:'quick'}));A(!canFn({mode:'ai',matchType:'budget'}));
let profile=E.profile(),r=E.rankedProfile(profile);r.rating=1040;r.trophies=100;r.bestTrophies=100;
let u=ui({'pokemini-profile-v4':profile});u.click('custom');u.click('mode','ai');u.click('matchStyle','classic');u.click('start');
let key='pokemini-v1',g=u.state(key),p=g.teams[g.active],plan=planFn(p),prior=u.state('pokemini-profile-v4');
A(plan.names.length);A(u.app.innerHTML.includes('data-act="reinforce"'));u.click('reinforce');
let after=u.state(key);A.deepEqual(after.teams[0].team,plan.team);A.equal(after.teams[0].energy,plan.remaining);A.deepEqual(after.teams[1],g.teams[1]);A.deepEqual(u.state('pokemini-profile-v4'),prior);A(!u.app.innerHTML.includes('data-act="reinforce"'));
const snap=u.snapshot();u.click('reinforce');A.equal(snap,u.snapshot());
for(const [mode,style] of [['ai','quick'],['ai','budget'],['local','classic']]){
 let v=ui();v.click('custom');v.click('mode',mode);v.click('matchStyle',style);v.click('start');A(!v.app.innerHTML.includes('data-act="reinforce"'));let before=v.snapshot();v.click('reinforce');A.equal(v.snapshot(),before);
}
console.log('PASS',checked,'plans for 3 rule versions, custom scope, legal purchases, no hidden opponent, duplicate no-op, profile unchanged');

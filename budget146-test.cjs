const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const t=fs.readFileSync('template.html','utf8');
const prepJumpDirection=Function(t.slice(t.indexOf('function prepJumpDirection'),t.indexOf('function prepNavigation'))+';return prepJumpDirection')();
A.equal(prepJumpDirection(54,381,68,68),"board");A.equal(prepJumpDirection(54,381,34,68),"shop");A.equal(prepJumpDirection(118,378,0,0),"shop");
let cases=0;for(let b=-300;b<=150;b+=10)for(let s=-100;s<=600;s+=10){A.equal(prepJumpDirection(b,s),b<0||s<100?'board':'shop');cases++}
function ui(initial={}){
 const map=new Map(Object.entries(initial).map(([k,v])=>[k,JSON.stringify(v)])),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},arrow={textContent:'↓'},label={textContent:'Tienda'},jump={dataset:{n:'shop'},querySelector:s=>s==='.prepNavArrow'?arrow:label,setAttribute(k,v){this[k]=v}};
 let lastFocus=null,window={scrollY:0,scrollTo(x,y){this.scrollY=y},addEventListener(n,f){this[n]=f}},board={getBoundingClientRect:()=>({top:100-window.scrollY}),focus(){lastFocus='board'}},shop={getBoundingClientRect:()=>({top:350-window.scrollY}),focus(){lastFocus='shop'}};
 const document={querySelectorAll:()=>[],documentElement:{clientHeight:568,scrollHeight:920},getElementById:n=>n==='app'?app:null,querySelector:s=>s==='.prepJump'?jump:s==='.prepArena .board'||s==='.prepArena'?board:s==='.shop,.budgetShop'?shop:null};
 const localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 const c=vm.createContext({document,window,localStorage,console,matchMedia:()=>({matches:true}),setTimeout:()=>0,clearTimeout(){},confirm:()=>true});for(let s of scripts)vm.runInContext(s,c);
 const click=(act,n,extra={})=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n),...extra},disabled:false})}});
 const snapshot=()=>JSON.stringify([...map]),state=k=>JSON.parse(map.get(k)??'null');return {app,jump,label,arrow,window,document,click,snapshot,state,focus:()=>lastFocus}
}

const R=require('./engine-budget146-reference'),S=require('./stats122'),source=fs.readFileSync('engine-budget146-reference.js','utf8');
const candidateModule={exports:{}},v0=source.indexOf('function aiBudget('),v1=source.indexOf('function matchLimits(',v0);
Function('module','exports',source.slice(0,v0)+source.slice(v0,v1).replace('level===1?2.8:.5','level===1?2.8:1.5')+source.slice(v1))(candidateModule,candidateModule.exports);
const wide=candidateModule.exports;
let tested=0,diverse=0,changed=0;
for(let seed=1;seed<=360;seed++)for(let l=0;l<=2;l++){
 const g=R.fresh(R.heroes[seed%3],R.heroes[Math.floor(seed/3)%3],seed,R.decks.balanced,R.decks.balanced);R.initBudgetGame(g);R.budgetComplete(g.teams[0]);
 for(const old of [null,g.teams[0]]){
  let base=R.clone(g.teams[1]),actual=R.clone(base),next=R.clone(base),exp=R.clone(base),prior=JSON.stringify(old);
  const s=(seed*177347)>>>0||1;
  R.aiBudget(base,old,l,s);E.aiBudget(actual,old,l,s);A.deepEqual(actual,base);E.aiBudget(next,old,l,s,'diverse-v1');
  const use=l===2&&!old?.team?.length&&R.rng((s^0xf18a226d)>>>0)()<.65;
  (use?wide:R).aiBudget(exp,old,l,s);A.deepEqual(next,exp);A(E.budgetReady(next));A.equal(JSON.stringify(old),prior);
  if(use){diverse++;if(JSON.stringify(next.team)!==JSON.stringify(base.team))changed++}tested++;
 }
}
const key='pokemini-v1',P='pokemini-profile-v4';
let profile=E.profile(),r=E.rankedProfile(profile);r.rating=1040;r.trophies=100;r.bestTrophies=100;
for(let level=0;level<=2;level++)for(let mode of ['ai','local']){
 let u=ui({[P]:profile});u.click('custom');u.click('mode',mode);u.click('difficulty',level);u.click('matchStyle','budget');u.click('start');let g=u.state(key);
 A.equal(g.budgetAI,mode==='ai'&&level===2?'diverse-v1':undefined);
 const before=JSON.stringify(u.state(P));u.click('budgetComplete');A.equal(JSON.stringify(u.state(P)),before);
 let saved=u.state(key),v=ui({[P]:profile,[key]:saved});v.click('custom');v.click('resume');A.deepEqual(v.state(key),saved);
}
let g=E.fresh('Lucario','Swampert',807,E.decks.balanced,E.decks.balanced);g.mode='ai';g.matchType='budget';E.initBudgetGame(g);g.difficulty=2;E.budgetComplete(g.teams[0]);
let u=ui({[P]:profile,[key]:g});u.click('custom');u.click('resume');A.equal(u.state(key).budgetAI,undefined);u.click('fight');
A.equal(u.state(key).budgetAI,undefined);let prev=u.state(key);A(prev.last?.frames?.length);let expected=R.clone(g.teams[1]);R.aiBudget(expected,null,2,(g.seed+g.round*191)>>>0||1);A.deepEqual(prev.teams[1],expected);
// Exact stats scheme and no new field on legacy/local.
function sample(version,mode){let m=E.fresh('Lucario','Swampert',150+Number(!!version),E.decks.balanced,E.decks.balanced);m.mode=mode;m.matchType='budget';m.difficulty=2;E.initBudgetGame(m);if(version)m.budgetAI=version;E.budgetComplete(m.teams[0]);S.begin(m);S.round(m,{win:0});m.winner=0;m.score=[2,0];return S.record(m,1)}
let old=sample(null,'ai'),novel=sample('diverse-v1','ai'),local=sample('diverse-v1','local');
A.equal(old.budgetAI,undefined);A.equal(novel.budgetAI,'diverse-v1');A.equal(local.budgetAI,undefined);
let q=S.aggregate([old,novel,local],'budget');A.equal(q.schemeCounts.other,1);A.equal(q.schemeCounts['budget-diverse-v1'],1);
A.deepEqual(S.aggregate([old,novel],'budget','all','all','budget-diverse-v1').history,[novel]);
A.deepEqual(S.aggregate([old,novel],'budget','all','all','other').history,[old]);
console.log('PASS',tested,'legacy+candidate equivalence',diverse,'selected varied seeds',changed,'changed rosters; 6 new/resume flows, old game remains classic, stats cohort separation');

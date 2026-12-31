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
let flows=0;
function testNav(u,budget,key){
 A(u.app.innerHTML.includes('prepArena'));A(u.app.innerHTML.includes('prepDock'));A(u.app.innerHTML.includes(budget?'Ver fichas':'Ir a tienda'));A.equal(u.window.scrollY,0);
 const old=u.snapshot();u.click('prepJump');A.equal(u.window.scrollY,346);A.equal(u.jump.dataset.n,'board');A.equal(u.label.textContent,'Tablero');A.equal(u.focus(),'shop');A.equal(u.snapshot(),old);
 // Shop -> purchase: same scroll, chosen piece saved. Back to board: no mutation.
 const g=u.state(key),p=g.teams[g.active],n=budget?E.minis.find(n=>E.budgetCanAdd(p,n)):p.offers.find(n=>E.canBuy(p,n));A(n);u.click(budget?'budgetPick':'buy',n);A.equal(u.window.scrollY,346);const q=u.state(key);A(q.teams[q.active].team.some(x=>x.name===n));const bought=u.snapshot();
 u.click('prepJump');A.equal(u.window.scrollY,0);A.equal(u.jump.dataset.n,'shop');A.equal(u.label.textContent,budget?'Fichas':'Tienda');A.equal(u.focus(),'board');A.equal(u.snapshot(),bought);
 const item=q.teams[q.active].team.find(x=>x.name===n),x=(item.x+1)%5,y=item.y;u.click('cell',null,{x:String(x),y:String(y)});const placed=u.state(key);A.equal(placed.teams[placed.active].team.find(x=>x.name===n).x,x);A.equal(placed.teams[placed.active].energy,q.teams[q.active].energy);
 A.equal(u.window.scrollY,0);u.click('undoFormation');A.deepEqual(u.state(key).teams[q.active].team,q.teams[q.active].team);
 const prior=u.snapshot();u.document.documentElement.clientHeight=920;u.window.resize();A(u.jump.hidden);u.document.documentElement.clientHeight=568;u.window.resize();A(!u.jump.hidden);A.equal(u.snapshot(),prior);
 flows++;
}
for(let mode of ['ai','local'])for(let style of ['quick','classic','budget']){let u=ui();u.click('custom');u.click('mode',mode);u.click('matchStyle',style);u.click('start');testNav(u,style==='budget','pokemini-v1')}
let p=E.profile(),r=E.rankedProfile(p);r.matches=2;r.wins=2;r.rating=1040;r.trophies=100;r.bestTrophies=100;
let g=E.newRankedQuick(p,100,'Lucario',E.decks.balanced,'own',E.CURRENT_BALANCE);g.ranked.ready=true;let u=ui({'pokemini-profile-v4':p,'pokemini-ranked-v81':g});u.click('rankStart','own');testNav(u,false,'pokemini-ranked-v81');
u=ui();u.click('daily');u.click('dailyStart');testNav(u,true,'pokemini-daily-v80');
u=ui();u.click('league');u.click('leagueNew');u.click('leagueStart');u.click('leagueReady');testNav(u,false,'pokemini-league-v82');
u=ui();u.click('cup');u.click('cupnew');testNav(u,false,'pokemini-cup-game-v90');
A(html.includes('#app:has(.prepArena) .prepArena .board'));A(!html.includes('.combatArena .prepJump'));console.log('PASS',cases,'navigation positions,',flows,'mode flows: jump, purchase, preserve scroll, return, place, undo, no save mutation on jumps');

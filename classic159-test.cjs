const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const t=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template159-reference.html','utf8'),html=fs.readFileSync('index.html','utf8');
const lib=Function('E','esc',t.slice(t.indexOf('function reinforcementPlan('),t.indexOf('\n// A compact',t.indexOf('function reinforcementHTML(')))+';return {reinforcementPlan,canReinforce,reinforcementHTML}')(E,String);
const {reinforcementPlan,canReinforce,reinforcementHTML}=lib;
let checks={states:0,buy:0,arrange:0,ready:0,full:0,scope:0};
function check(p){const before=JSON.stringify(p),plan=reinforcementPlan(p),value=reinforcementHTML(p);
 if(plan.names.length){A(value.includes('1 · Refuerza · '+plan.cost+' ✦'));A(value.includes('aria-label="Reforzar equipo por '+plan.cost+' cristales"'));A(value.includes('Quedan '+plan.remaining+' ✦'));A(!value.includes('data-guide="classic"'));checks.buy++;}
 else {let q=E.playerFormation(E.clone(p));let different=p.team.some(u=>{const v=q.team.find(x=>x.name===u.name);return v.x!==u.x||v.y!==u.y});A(value.includes(p.energy+' ✦ guardados'));if(different){A(value.includes('2 · Coloca tu equipo'));A(value.includes('data-act="arrangeTeam" data-guide="classic"'));checks.arrange++}else{A(value.includes('3 · Combate'));A(!value.includes('<button'));checks.ready++}}
 A.equal(JSON.stringify(p),before);A(value.includes('role="status"'));A(!value.includes('data-act="fight"'));checks.states++;if(p.team.length===6)checks.full++;
}
for(let s=1;s<=600;s++)for(const ver of [undefined,E.BALANCE,E.CURRENT_BALANCE]){let g=E.fresh(E.heroes[s%3],E.heroes[(s+1)%3],s,E.randomDeck(s+424),E.randomDeck(s+88));if(ver)E.enableBalance(g,ver);
 let p=g.teams[0];p.energy=s%14;check(p);let plan=reinforcementPlan(p);for(let n of plan.names){A(E.buy(p,n));check(p)}check(p);E.playerFormation(p);check(p);
 if(p.team.length>1){let u=p.team.at(-1),x=(u.x+1)%5;E.move(p,u.name,x,u.y);check(p)}
 p.energy=12;for(let n of p.deck){if(!p.team.some(u=>u.name===n))p.team.push({name:n,star:2,x:0,y:2})}p.team.forEach((u,i)=>{u.x=i%5;u.y=Math.floor(i/5)});p.offers=p.deck.slice(0,4);check(p);E.playerFormation(p);check(p);
}
A(checks.buy&&checks.arrange&&checks.ready&&checks.full);
for(const mode of ['ai','local'])for(const matchType of ['classic','quick','budget'])for(const flag of [null,'ranked','cup','league','daily','academy']){let g={mode,matchType};if(flag)g[flag]={};A.equal(canReinforce(g),mode==='ai'&&matchType==='classic'&&!flag);checks.scope++}
// Every change is limited to markup, the version and focus handoff. No new save keys.
const get=(s,n)=>{let a=s.indexOf('function '+n+'('),b=s.indexOf('\nfunction ',a+1);return s.slice(a,b)};
for(const n of ['prep','prepBudget','prepReadyHint','prepFightButton','reinforcementPlan','shopState','fight','guardProgress','writeStore','restoreRank','rankedStart','librarySaveComposition','libraryActivate','roundLearning'])A.equal(get(t,n),get(ref,n),n);
A.deepEqual([...t.matchAll(/['"]pokemini-[a-zA-Z0-9-]+['"]/g)].map(x=>x[0]).sort(),[...ref.matchAll(/['"]pokemini-[a-zA-Z0-9-]+['"]/g)].map(x=>x[0]).sort());
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
let n=0,stages={buy:0,order:0,ready:0};
for(let seed=1;seed<=36;seed++){let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+29));E.enableBalance(g,E.CURRENT_BALANCE);g.mode='ai';g.matchType='classic';g.difficulty=1;let p=g.teams[0],plan=reinforcementPlan(p);
 const keys=new Map([['pokemini-v1',JSON.stringify(g)]]),app={innerHTML:'',addEventListener(k,f){this[k]=f}},focused=[];const document={getElementById:()=>app,querySelector(sel){if(sel==='.classicCoach button' && app.innerHTML.includes('class="reinforceLine classicCoach"'))return {focus(o){focused.push(['coach',o.preventScroll])}};if(sel==='.prepFight')return {focus(o){focused.push(['fight',o.preventScroll])}};return null}};
 let c=vm.createContext({document,window:{scrollTo(){}},localStorage:{getItem:k=>keys.get(k)||null,setItem:(k,v)=>keys.set(k,v),removeItem:k=>keys.delete(k)},console,setTimeout:()=>0,clearTimeout(){},confirm:()=>true});
 for(let x of scripts)vm.runInContext(x,c);
 const click=(a,guide)=>app.click({target:{closest:()=>({dataset:{act:a,guide},disabled:false})}});
 click('custom');click('resume');let getG=()=>JSON.parse(keys.get('pokemini-v1'));let initial=getG();A.equal(initial.seed,seed);A.equal(initial.teams[0].energy,p.energy);
 if(plan.names.length){let before=getG();click('reinforce');let after=getG();A.deepEqual(after.teams[0].team,plan.team);A.equal(after.teams[0].energy,plan.remaining);A.deepEqual(after.teams[1],before.teams[1]);A(focused.at(-1)?.[1]);stages.buy++;}
 const own=getG().teams[0],expected=E.playerFormation(E.clone(own));
 if(app.innerHTML.includes('data-guide="classic"')){click('arrangeTeam','classic');A.deepEqual(getG().teams[0],expected);A(focused.at(-1)?.[1]);A.equal(focused.at(-1)[0],'fight');stages.order++;}
 A(app.innerHTML.includes('3 · Combate'));stages.ready++;
 let snap=getG();click('reinforce');A.deepEqual(getG(),snap);A.deepEqual(getG().teams[1],g.teams[1]);n++;
}
const helper=t.slice(t.indexOf('function focusClassicGuide('),t.indexOf('\n// A compact',t.indexOf('function focusClassicGuide(')));
let focused=0;
for(let h of [568,852,850])for(let top of [-10,0,50,400,h-44,h-20,h+30])for(let coach of [false,true]){
 let hits=[],target={getBoundingClientRect:()=>({top,bottom:top+44}),focus(o){hits.push(o.preventScroll)}};
 let fn=Function('document','window',helper+';return focusClassicGuide')({querySelector:s=>s==='.classicCoach button'?(coach?target:null):target},{innerHeight:h});
 fn();A.deepEqual(hits,[top>=0&&top+44<=h]);focused++;
}
console.log('PASS contextual coach (own state only), 3 rule versions, precise purchases and formation, explicit focus handoff, no mutation or new saves',{checks,n,stages,focused});

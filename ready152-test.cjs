const E=require('./engine'),vm=require('vm'),fs=require('fs'),a=require('assert/strict');
const t=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template152-reference.html','utf8'),c=vm.createContext({E,esc:s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x])});
vm.runInContext(t.slice(t.indexOf('function shopRerollState('),t.indexOf('function shopCoachText(')),c);
vm.runInContext(t.slice(t.indexOf('function prepReadyHint('),t.indexOf('function prep(){')),c);
const n={states:0,buy:0,upgrade:0,reroll:0,ready:0,empty:0,labels:0,invalidCoach:0,full:0};
function check(p){
 const before=JSON.stringify(p),coaching=E.tacticalAdvice(p),roll=c.shopRerollState(p),legal=p.offers.filter(o=>E.canBuy(p,o)),h=c.prepReadyHint(p,coaching,roll),alt=c.prepReadyHint(p,{name:'not-in-shop'},roll);
 a.equal(JSON.stringify(p),before);n.states++;n.full+=p.team.length===6;
 if(legal.length){a.equal(h.kind,'buy');a(legal.includes(h.name));a.equal(h.cost,E.price(p,h.name));a.equal(h.upgrade,p.team.some(u=>u.name===h.name));a(h.text.includes(h.name));a(h.text.includes(h.cost+' ✦'));if(h.upgrade){a(h.text.includes('mejorar'));n.upgrade++;}else a(h.text.includes('reclutar'));n.buy++;a(legal.includes(alt.name));a.equal(alt.cost,E.price(p,alt.name));n.invalidCoach++}
 else {a.equal(h.kind,roll.allowed&&roll.possible?'reroll':'ready');if(h.kind==='reroll'){a(roll.allowed&&roll.possible&&p.energy>=1);a(h.text.includes('renovar'));n.reroll++}else{n.ready++;if(!p.energy){n.empty++;a(h.text.includes('Sin cristales'))}else a(h.text.includes(p.energy+' ✦'))}}
 for(const g of [{mode:'ai',active:0},{mode:'local',active:0},{mode:'local',active:1}]){
  const html=c.prepFightButton(g,p,coaching,roll),label=g.mode==='local'&&g.active===0?'LISTO · PASAR TURNO':'¡COMBATIR!';
  a(html.includes('data-act="fight" aria-label="'+label+'" aria-describedby="prepReadyHint"'));a(html.includes('<span>'+label+'</span>'));a(html.includes(h.text));a(html.includes('class="prepReadyHint" data-ready-kind="'+h.kind+'"'));a.equal(JSON.stringify(p),before);n.labels++;
 }
}
for(let seed=1;seed<=420;seed++)for(const ver of [undefined,E.BALANCE,E.CURRENT_BALANCE]){let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+301));if(ver)E.enableBalance(g,ver);
 let p=g.teams[0];p.energy=seed%13;check(p);
 for(let i=0;i<8;i++){let choice=p.offers.find(o=>E.canBuy(p,o));if(choice)E.buy(p,choice);else if(!E.reroll(p))break;check(p)}
 // Deliberate full, maxed or upgrade-possible roster scenarios for all balances.
 let u=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+17),E.randomDeck(seed+313));if(ver)E.enableBalance(u,ver);
 let v=u.teams[0];v.energy=seed%5;v.deck.forEach((name,i)=>v.team.push({name,star:(seed+i)%3,x:i%5,y:2}));v.offers=v.deck.slice(0,4);check(v);
}
a(n.buy&&n.upgrade&&n.reroll&&n.ready&&n.empty&&n.full);
a(t.includes('prepNavigation(p)+prepFightButton(g,p,coaching,roll)'));
for(const name of ['fight','roundLearning','reinforcementPlan','shopRerollState','prepBudget']){let get=s=>{let i=s.indexOf('function '+name+'('),j=s.indexOf('\nfunction ',i+1);return s.slice(i,j)};a.equal(get(t),get(ref),name)}
console.log('PASS own-shop state only, actionable hint and unchanged combat behavior, no hidden opponent or state mutation',n);

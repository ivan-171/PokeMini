const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const s=fs.readFileSync('template.html','utf8'),c=vm.createContext({E,esc:String,TACTICAL_CARD:Object.fromEntries(E.minis.map(n=>[n,[null,E.units[n].role]]))});
vm.runInContext(s.slice(s.indexOf('function shopState'),s.indexOf('function shopCapacity')),c);
let checked=0,upgrades=0,recruits=0,blocked=0,rolls=0,deadRoll=0,possibleRoll=0,cap=0;
for(let modern of [false,true])for(let seed=1;seed<=3000;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,seed%2?E.decks.balanced:undefined),p=g.teams[0];
 if(modern)E.enableBalance(g);const hp=modern?8:5,atk=modern?2:1;
 const pool=p.deck||E.minis;
 for(let i=0;i<seed%6;i++){
  const n=pool[i%pool.length];p.energy=12;p.offers=[n];a(E.buy(p,n));p.team.find(x=>x.name===n).star=(seed+i)%3;
 }
 p.energy=seed%13;p.rerolls=seed%3;
 p.offers=pool.slice(seed%Math.max(1,pool.length-3),seed%Math.max(1,pool.length-3)+4);
 const before=JSON.stringify(p);const r=c.shopRerollState(p),q=E.clone(p);
 a.equal(r.allowed,E.reroll(q));a.equal(JSON.stringify(p),before);rolls++;
 if(r.allowed){
  a.equal(q.energy,r.after);a.equal(r.remaining,2-p.rerolls);a.equal(q.rerolls,p.rerolls+1);
  if(!r.possible){deadRoll++;a(!q.offers.some(n=>E.canBuy(q,n)))}
  else possibleRoll++;
 }
 if(p.team.length===6)cap++;
 const coach=E.tacticalAdvice(p),tip=c.shopCoachText(p,coach);
 if(!coach.name&&r.allowed&&!r.possible)a(tip.includes('no permite comprar'));
 if(!coach.name&&!r.allowed)a(!tip.includes('Puedes renovar'));
 for(const n of p.offers){
  let st=c.shopState(p,n);let html=c.shopCardSubtitle(p,n,st),copy=E.clone(p),old=p.team.find(x=>x.name===n);
  a.equal(st.allowed,E.canBuy(p,n));a.equal(st.allowed,E.buy(copy,n));checked++;
  if(!st.allowed){a(st.reason);a(html.includes(st.reason));a(!html.includes('shopGain'));blocked++;continue}
  const next=copy.team.find(x=>x.name===n);
  a.equal(st.cost,p.energy-copy.energy);
  a.equal(st.slotsGain,copy.team.length-p.team.length);
  a.equal(st.hpGain,(E.units[n].hp+next.star*hp)-(old?E.units[n].hp+old.star*hp:0));
  a.equal(st.atkGain,(E.units[n].atk+next.star*atk)-(old?E.units[n].atk+old.star*atk:0));
  if(old){upgrades++;a(html.includes('Mejora ★'+next.star));a(html.includes('+'+hp+' PS · +'+atk))}else{recruits++;a(html.includes(E.units[n].hp+' PS · '+E.units[n].atk))}
 }
 a.equal(JSON.stringify(p),before);
}
a(upgrades&&recruits&&blocked&&deadRoll&&possibleRoll&&cap);
a(s.includes("shopCardSubtitle(p,n,st)+'</button>"));a(s.includes('shopCoachText(p,coaching)'));
for(const m of fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
console.log({checked,upgrades,recruits,blocked,rolls,deadRoll,possibleRoll,fullTeams:cap});

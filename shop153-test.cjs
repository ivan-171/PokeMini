const E=require('./engine'),vm=require('vm'),fs=require('fs'),a=require('assert/strict');
const t=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template153-reference.html','utf8'),c=vm.createContext({E,esc:String,img:n=>'<img alt="'+n+'">',TACTICAL_CARD:Object.fromEntries(E.minis.map(n=>[n,[null,E.units[n].role]]))});
vm.runInContext(t.slice(t.indexOf('function shopState('),t.indexOf('function shopCapacity(')),c);
const i=t.indexOf('p.offers.map(n=>{let st=shopState(p,n);'),j=t.indexOf(".join('')+Array.from({length:4-p.offers.length}",i);
a(i>0&&j>i);
const expr=t.slice(i,j)+".join('')";
const generate=vm.runInContext('(p,coaching)=>'+expr,c);
let checks=0,blocked=0,upgrade=0,legal=0,empty=0,single=0;
for(let seed=1;seed<=400;seed++)for(let v of [undefined,E.BALANCE,E.CURRENT_BALANCE]){
 let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+7),E.randomDeck(seed+99));if(v)E.enableBalance(g,v);let p=g.teams[0];
 for(let k=0;k<8;k++){
  const before=JSON.stringify(p),html=generate(p,E.tacticalAdvice(p)),slots=[...html.matchAll(/<div class="shopslot">(<button [^>]+>.*?)<\/button>(<button [^>]+>.*?)<\/button><\/div>/g)];
  a.equal(slots.length,p.offers.length); a.equal(before,JSON.stringify(p));if(!slots.length)empty++;if(slots.length===1)single++;
  slots.forEach((s,i)=>{const n=p.offers[i],st=c.shopState(p,n);a(s[1].includes('class="shopInspect" data-act="inspect" data-n="'+n+'"'));a(s[1].includes('aria-label="Ver ficha de '+n+'"'));a(!s[1].split('>')[0].includes('disabled'));a(s[2].includes('data-act="buy" data-n="'+n+'"'));a.equal(s[2].split('>')[0].includes('disabled'),!st.allowed);a(s[2].includes('por '+st.cost+' cristales'));a(s[2].includes(st.cost+' ✦'));a(s[2].includes(c.shopCardSubtitle(p,n,st)));if(!st.allowed){blocked++;a(st.reason);a(s[2].includes(st.reason))}else{legal++;if(st.upgrade)upgrade++}checks++});
  let n=p.offers.find(n=>E.canBuy(p,n));if(n)E.buy(p,n);else if(!E.reroll(p))p.offers=p.offers.slice(0,Math.max(0,p.offers.length-1));
 }
}
a(checks&&blocked&&upgrade&&legal&&empty&&single);
for (let name of ['shopState','shopCardSubtitle','prepBudget','fight','inspect','prepFightButton']){let get=s=>{let i=s.indexOf('function '+name+'('),j=s.indexOf('\nfunction ',i+1);return s.slice(i,j)};a.equal(get(t),get(ref),name)}
console.log('PASS independent semantic buttons with exact price, eligibility, reason, stats; all mechanics and inspection unchanged',{checks,blocked,upgrade,legal,empty,single});

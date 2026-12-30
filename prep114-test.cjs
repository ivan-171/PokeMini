const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const s=fs.readFileSync('template.html','utf8'),c=vm.createContext({E,selected:null,preview:null,formationUndo:null,g:null});
vm.runInContext(s.slice(s.indexOf('function formationKey'),s.indexOf('function rankLoadout'))+s.slice(s.indexOf('function shopState'),s.indexOf('function prep(){')),c);
let checked=0,moves=0;
for(let seed=2100;seed<2500;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed),p=g.teams[0];c.g=g;
 for(let i=0;i<3;i++){for(const n of [...p.offers]){const st=c.shopState(p,n);a.equal(st.allowed,E.canBuy(p,n));if(!st.allowed)a(st.reason);checked++;if(st.allowed)E.buy(p,n)}p.energy=12;E.reroll(p)}
 for(const u of p.team){let old=E.clone(p.team),energy=p.energy,offers=JSON.stringify(p.offers);c.selected=u.name;let x=(u.x+1)%5,y=u.y;
 a(c.placeSelected(p,x,y));a.equal(p.team.find(v=>v.name===u.name).x,x);a.equal(new Set(p.team.map(v=>v.x+','+v.y)).size,p.team.length);a.equal(JSON.stringify(c.formationUndo.team),JSON.stringify(old));a.equal(c.formationUndo.key,c.formationKey(p));a.equal(p.energy,energy);a.equal(JSON.stringify(p.offers),offers);p.team=E.clone(c.formationUndo.team);moves++}
}
a(s.includes('preview=n;selected=n;save();prep()'));a(s.includes('selected=exists?null:n;preview=selected'));a(s.includes('if(placeSelected(p,x,y))save()'));console.log('PASS',checked,'offer checks,',moves,'placements/swaps and exact formation undo')

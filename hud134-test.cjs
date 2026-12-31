const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const t=fs.readFileSync('template.html','utf8'),nodes={},phase={textContent:''};
const document={querySelector(q){if(q==='[data-battle-phase]')return phase;return nodes[q]||null}};
const c=vm.createContext({E,esc:x=>String(x),document});
vm.runInContext(t.slice(t.indexOf('function teamBattleVitals'),t.indexOf('function viewBattle(')),c);
const p=(side)=>{const label={},ps={},width={style:{}},meter={setAttribute(k,v){this[k]=v},querySelector(){return width}};const el={querySelector(q){return q==='[data-vitals-live]'?label:q==='[data-vitals-ps]'?ps:meter}};nodes['[data-vitals="'+side+'"]']=el;return {label,ps,width,meter}};
let el=[p(0),p(1)],n={matches:0,turns:0,projections:0,kos:0,heals:0,simultaneousKO:0};
function check(units,local=false){let v=c.teamBattleVitals(units);c.updateBattleVitals(units,local);
 for(let side=0;side<2;side++){let a1=units.filter(u=>u.side===side),hp=a1.reduce((z,u)=>z+Math.max(0,u.hp),0),max=a1.reduce((z,u)=>z+u.max,0),live=a1.filter(u=>u.hp>0).length;
  a.equal(v[side].hp,hp);a.equal(v[side].max,max);a.equal(v[side].live,live);a.equal(v[side].pct,max?100*hp/max:0);
  a.equal(el[side].ps.textContent,hp+'/'+max+' PS');a.equal(el[side].meter['aria-valuenow'],String(hp));a.equal(el[side].width.style.width,(max?100*hp/max:0)+'%');a(el[side].label.textContent.endsWith(' '+live));
 }return v;
}
for(let seed=1;seed<=800;seed++){let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+301));E.enableBalance(g,E.CURRENT_BALANCE);g.teams.forEach((p,i)=>{p.energy=12;E.rankedAI(p,null,seed%5,seed*71+i)});let out=E.battle(g.teams,seed*915,true);n.matches++;check(out.frames[0].units,!!(seed%2));
 for(let i=1;i<out.frames.length;i++){let s=E.battleScene(out.frames,i);n.turns++;let before=check(s.before),after=check(s.after);if(s.casualties.length>0)n.kos+=s.casualties.length;if(s.casualties.some(x=>x.side===0)&&s.casualties.some(x=>x.side===1))n.simultaneousKO++;if(s.cues.some(x=>x.type==='heal'))n.heals++;
 for(let mode of [true,false])for(let speed of [200,600,1200]){let plan=E.presentationPlan(s,mode,speed),pref=[];for(let part of plan){pref.push(...part.indices);check(E.projectedVitals(s,pref),!!(seed%2));n.projections++;}
 let final=check(E.projectedVitals(s,pref));for(let j=0;j<2;j++){a.equal(final[j].hp,after[j].hp);a.equal(final[j].max,after[j].max);a.equal(final[j].live,after[j].live);}}
 }}
a(n.kos&&n.heals&&n.simultaneousKO);
const i=(...v)=>c.battleTurnInfo(...v)
a.equal(i({t:1},false,false,false,true,true,false,false,8).sub,'En pausa · antes del impacto');a.equal(i({t:1},false,false,true,true,true,false,false,8).sub,'Impactos en curso');a.equal(i({t:1},false,false,true,false,true,true,false,8).sub,'Impactos resueltos');a.equal(i({t:1},false,true,false,true,false,false,false,8).sub,'Antes del golpe');a.equal(i({t:1},true,false,false,false,false,false,true,8).title,'FIN DEL COMBATE');
let html=c.battleVitalsHTML([{side:0,hp:3,max:5},{side:1,hp:0,max:7}],{title:'TURNO 1',sub:'En pausa'},true);
a(html.includes('3/5 PS'));a(html.includes('0/7 PS'));a(html.includes('aria-valuenow="3"'));a(html.includes('aria-valuenow="0"'));a(html.includes('J1 1'));a(html.includes('J2 0'));
a(t.includes('if(entering||returnTop)window.scrollTo(0,0)'));a(t.includes('viewBattle(true);schedule()'));a(t.includes('updateBattleVitals(after,g.mode'));
console.log('PASS team PS, projected rounds and exact simultaneous impacts',n);

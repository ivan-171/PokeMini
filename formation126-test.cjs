const assert=require('assert/strict'),E=require('./engine'),L=require('./engine-v125-reference'),F=require('./formation126.cjs'),fs=require('fs');
let checks=0,modern=0,legacy=0,battles=0;
for(let seed=293000;seed<296000;seed++){
 let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed),E.decks.balanced),newRule=seed%2===0;
 if(newRule)E.enableBalance(g);
 for(let round=1;round<=3;round++){
  for(let n=0;n<5;n++){let p=g.teams[0],x=E.tacticalAdvice(p).name;if(!x)break;assert(E.buy(p,x))}
  let p=g.teams[0],q=E.clone(p),old=E.clone(p);
  E.playerFormation(p);
  assert.deepEqual(p.team,newRule?F.layouts(q).middle.team:L.arrangeTeam(q).team);
  let pruned=x=>({...x,team:x.team.map(({x,y,...rest})=>rest)});
  assert.deepEqual(pruned(p),pruned(old));
  assert.equal(new Set(p.team.map(u=>u.x+','+u.y)).size,p.team.length);
  p.team.forEach(u=>assert(Number.isInteger(u.x)&&u.x>=0&&u.x<5&&Number.isInteger(u.y)&&u.y>=0&&u.y<3));
  assert.deepEqual(E.playerFormation(E.clone(p)),p);
  const hidden=E.clone(old);hidden.seed^=0x5ca7ed;hidden.offers.reverse();E.playerFormation(hidden);assert.deepEqual(hidden.team,p.team);
  if(newRule)modern++;else legacy++;checks++;
  if(seed%8===0){
   const o=E.clone(g.teams[1]);E.rankedAI(o,null,round%5,seed+round);
   const v=L.clone(g.teams[1]);L.rankedAI(v,null,round%5,seed+round);assert.deepEqual(o,v);
   assert.deepEqual(E.battle([p,o],seed+round,true),L.battle([p,o],seed+round,true));battles++;
  }
  p.energy=Math.min(12,p.energy+6);p.offers=E.offer(seed+round*137,p.deck);p.rerolls=0;
 }
}
let src=fs.readFileSync('template.html','utf8');assert(src.includes('E.playerFormation(p);selected=null;preview=null;save();prep()'));assert(src.includes('formationUndo={key:formationKey(p),team:E.clone(p.team)};E.playerFormation(p)'));
console.log({checks,modern,legacy,battles,hiddenIndependent:true,rollback:true});

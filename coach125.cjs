const E=require('./engine-v124-reference'),fs=require('fs');
const variants={
 old:null,balanced:{hp:.18,dps:4,front:2,back:2,reserve:.5,special:1},
 burst:{hp:.1,dps:6,front:1,back:2,reserve:.6,special:.7},
 tank:{hp:.28,dps:3,front:3,back:1,reserve:.5,special:1.2},
 sustain:{hp:.20,dps:4,front:3,back:2,reserve:1.1,special:1.5},
 mix:{hp:.16,dps:5,front:2,back:3,reserve:1.5,special:1}
};
const extras={Lucario:1.4,Gardevoir:2,Swampert:1.6,Scyther:1,Snorlax:2.4,Greninja:1.5,Ampharos:1.5,Mamoswine:1.2,Sylveon:2,Breloom:1,Magneton:1.5,Absol:1.3,Arcanine:1.4,Crobat:1.4,Lapras:1.8,Umbreon:1.6};
function evaluate(p,w){
 let v=0,front=0,back=0;
 for(let u of p.team){const d=E.unitStats(u.name,u.star,p);v+=d.hp*w.hp+d.atk/d.rate*w.dps+(extras[u.name]||0)*w.special+(d.range>1?1.5:0);if(d.range===1)front++;else back++;}
 return v+(front?Math.min(front,2)*w.front: -w.front*2)+(back?Math.min(back,2)*w.back: -w.back)+p.energy*w.reserve;
}
function plan(p,w){
 let best={score:evaluate(p,w),path:[],energy:p.energy};
 // 4 visible offers, 16 subsets; order identical in value, so choose the first
 // useful action from best legal path, no prediction of hidden rolls.
 function visit(q,path,start){
  const s=evaluate(q,w);
  if(s>best.score+1e-8||Math.abs(s-best.score)<=1e-8&&q.energy>best.energy)best={score:s,path:[...path],energy:q.energy};
  // Visit offers by original position to enumerate each subset once.
  for(let i=start;i<p.offers.length;i++){let n=p.offers[i];if(E.canBuy(q,n)){let x=E.clone(q);E.buy(x,n);visit(x,[...path,n],i+1)}}
 }
 visit(p,[],0);
 // A legal offer always has positive value for practical weights, but avoid
 // accidentally recommending an empty plan when player still can buy.
 if(!best.path.length){const n=p.offers.find(n=>E.canBuy(p,n));return n?[n]:[]}
 return best.path.sort((a,b)=>{let existing=n=>p.team.some(t=>t.name===n),v=n=>{let x=E.clone(p);E.buy(x,n);return evaluate(x,w)-evaluate(p,w)};
  return v(b)-v(a)||E.price(p,a)-E.price(p,b)||p.offers.indexOf(a)-p.offers.indexOf(b);
 });
}
function player(p,policy,seed){
 let w=variants[policy==='tank-roll'?'tank':policy];for(let i=0;i<8;i++){let n=w?plan(p,w)[0]:E.tacticalAdvice(p).name;if(!n){if(policy==='tank-roll'&&p.rerolls<2&&p.energy>=2&&(p.deck||E.minis).some(n=>E.price(p,n)<=p.energy-1&&(p.team.some(t=>t.name===n&&t.star<2)||!p.team.some(t=>t.name===n)&&p.team.length<6))&&E.reroll(p))continue;break;}if(!E.buy(p,n))throw Error('illegal advice')}
 E.arrangeTeam(p);
}
function match(seed,style,policy,flip){
 let r=E.rng((Math.imul(seed,0x45d9f3b)^0x129817)>>>0),decks=Object.values(E.decks);
 let g=E.fresh(E.heroes[seed%3],E.heroes[Math.floor(r()*3)],seed,seed%5===0?E.randomDeck(seed):decks[Math.floor(seed/3)%4],seed%7===0?E.randomDeck(seed^78):decks[Math.floor(r()*4)]);
 g.ranked={format:'bo3'};E.enableBalance(g);if(flip)g.teams.reverse();let s=flip?1:0,prev=null,spent=0,stars=0;for(let i=1;i<=5;i++){let p=g.teams[s],o=g.teams[1-s],before=p.energy;player(p,policy,seed+i*719);spent+=before-p.energy;stars+=p.team.reduce((n,t)=>n+t.star,0);E.rankedAI(o,prev,style,seed+i*191);prev=E.clone(p);E.settle(g,E.battle(g.teams,seed+i*1237,false));if(!E.nextRound(g))break}
 return {win:g.winner<0?.5:g.winner===s?1:0,spent,stars,captain:g.teams[s].hero};
}
function study(start,n,policies){
 let out={};for(let level=0;level<5;level++){let data={};for(let policy of policies){let rows=[],spent=0,stars=0;for(let seed=start;seed<start+n;seed++){const a=match(seed,level,policy,false),b=match(seed,level,policy,true);rows.push((a.win+b.win)/2);spent+=a.spent+b.spent;stars+=a.stars+b.stars}data[policy]={rate:rows.reduce((s,x)=>s+x,0)/n,n:2*n,spent,stars,rows}}out[level]=data;console.log(level,Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.rate])))}return out;
}
if(require.main===module){
 let start=Number(process.argv[2]||213600),n=Number(process.argv[3]||120),policies=process.argv.slice(4);if(!policies.length)policies=Object.keys(variants);
 fs.writeFileSync('coach125-'+start+'.json',JSON.stringify({start,n,policies,levels:study(start,n,policies)},null,2))
}
module.exports={plan,variants,evaluate};

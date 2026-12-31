const E=require('./engine'),fs=require('fs');const modes=['novice','coached','competent'],decks=Object.values(E.decks);
function player(p,policy,seed){
 let r=E.rng(seed);
 for(let i=0;i<8;i++){
  const opts=p.offers.filter(n=>E.canBuy(p,n));if(!opts.length)break;
  let n=policy==='novice'?opts[Math.floor(r()*opts.length)]:policy==='coached'?E.tacticalAdvice(p).name:opts.slice().sort((a,b)=>{let score=n=>{let u=E.units[n],mine=p.team.some(x=>x.name===n);return (!mine?6:1)+(u.atk/u.rate*3+u.hp*.18+(u.range>1?2:0))/E.price(p,n)};return score(b)-score(a)})[0];
  if(!n||!E.buy(p,n))throw Error('illegal');
 }
 if(policy!=='novice'||r()<.4)E.arrangeTeam(p);
}
function match(seed,style,policy,modern,flip){
 let g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,decks[Math.floor(seed/3)%4],decks[(seed+2)%4]);g.ranked={format:'bo3'};if(modern)E.enableBalance(g);if(flip)g.teams.reverse();let s=flip?1:0,prev=null;
 for(let i=1;i<=5;i++){let p=g.teams[s],o=g.teams[1-s],r=(seed+i*191)>>>0;player(p,policy,r^0x297713);E.rankedAI(o,prev,style,r);prev=E.clone(p);E.settle(g,E.battle(g.teams,seed+i*1237,false));if(!E.nextRound(g))break}
 return g.winner<0?.5:g.winner===s?1:0;
}
const out={method:'180 distinct seeds, both orientations, 5 styles, 3 player policies, 2 rule versions. Random novice buys affordable offers and arranges 40%; coached follows current advice; competent prefers breadth/efficiency.'};
for(let modern of [false,true]){let key=modern?'modern':'legacy',levels=out[key]={};for(let level=0;level<5;level++){levels[level]={};for(let mode of modes){let n=0,w=0;for(let seed=183600;seed<183780;seed++)for(let f of [false,true]){w+=match(seed,level,mode,modern,f);n++}levels[level][mode]={n,rate:w/n}}console.log(key,level,levels[level])}}
fs.writeFileSync('novice124.json',JSON.stringify(out,null,2))

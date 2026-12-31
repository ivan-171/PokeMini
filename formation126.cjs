const E=require('./engine'),fs=require('fs');
const variants=['old','middle','spread','guard','flank','adaptive'];
function layouts(p){
 const make=(layout,frontOrder,backOrder)=>{let q=E.clone(p),f=q.team.filter(u=>E.units[u.name].range===1).sort(frontOrder),b=q.team.filter(u=>E.units[u.name].range>1).sort(backOrder);
 for(let [us,slots] of [[f,layout[0]],[b,layout[1]]])us.forEach((u,i)=>{[u.x,u.y]=slots[i]});return q};
 const hp=(a,b)=>E.unitStats(b.name,b.star,p).hp-E.unitStats(a.name,a.star,p).hp;
 const range=(a,b)=>E.units[a.name].range-E.units[b.name].range||hp(a,b);
 const mid=[[2,0],[1,0],[3,0],[0,0],[4,0],[2,1]],spread=[[2,0],[0,0],[4,0],[1,1],[3,1],[2,2]],rear=[[2,1],[1,1],[3,1],[0,1],[4,1],[2,2]],rearSpread=[[2,1],[0,2],[4,2],[1,2],[3,2],[2,0]],tight=[[2,0],[1,0],[3,0],[2,1],[1,1],[3,1]],tightBack=[[2,2],[1,2],[3,2],[0,1],[4,1],[4,2]];
 const safe=q=>new Set(q.team.map(u=>u.x+','+u.y)).size===q.team.length;
 const out={old:E.arrangeTeam(E.clone(p)),middle:make([mid,rear],hp,range),spread:make([spread,rearSpread],hp,range),guard:make([tight,tightBack],hp,range)};
 const left=[[0,0],[1,0],[0,1],[2,0],[1,1],[3,0]],leftBack=[[1,2],[0,2],[2,2],[3,2],[2,1],[4,2]];
 out.flank=make([left,leftBack],hp,range);out.right=E.clone(out.flank);out.right.team.forEach(u=>u.x=4-u.x);
 for(let k of Object.keys(out))if(!safe(out[k]))out[k]=E.clone(out.old);
 return out;
}
// Opponent is ONLY last revealed team, in opponent's own orientation.
// Explicit, deterministic visible assumptions; no access to live hidden team or seed.
function recommend(p,prior){
 let ll=layouts(p);if(!prior?.team?.length)return {name:'middle',team:ll.middle.team};
 let scenarios=[{team:E.clone(prior.team),balanceVersion:p.balanceVersion},E.arrangeTeam({team:E.clone(prior.team),balanceVersion:p.balanceVersion})];
 let names=['old','middle','spread','guard','flank','right'];
 let best=null,high=-Infinity;
 for(let name of names){
  let q=ll[name],vals=scenarios.map((v,i)=>{let a=E.battle([q,v],28971+1237*i,false);return a.ratio[0]-a.ratio[1]+(a.win===0?.35:a.win===1?-.35:0)});
  let s=(vals[0]*.65+vals[1]*.35);if(s>high+1e-8){high=s;best={name,team:q.team}}
 }
 return best;
}
function arrange(p,prior,variant){let q=variant==='adaptive'?recommend(p,prior):layouts(p)[variant];p.team=E.clone(q.team);return p}
function match(seed,style,variant,flip){
 let r=E.rng((Math.imul(seed,0x45d9f3b)^0x129817)>>>0),decks=Object.values(E.decks);
 let g=E.fresh(E.heroes[seed%3],E.heroes[Math.floor(r()*3)],seed,seed%5===0?E.randomDeck(seed):decks[Math.floor(seed/3)%4],seed%7===0?E.randomDeck(seed^78):decks[Math.floor(r()*4)]);
 g.ranked={format:'bo3'};E.enableBalance(g);if(flip)g.teams.reverse();let s=flip?1:0,prev=null,prior=null;
 for(let i=1;i<=5;i++){let p=g.teams[s],o=g.teams[1-s];for(let j=0;j<8;j++){const n=E.tacticalAdvice(p).name;if(!n)break;if(!E.buy(p,n))throw Error('illegal')}
 arrange(p,prior,variant);E.rankedAI(o,prev,style,seed+i*191);prev=E.clone(p);prior={team:E.clone(o.team)};E.settle(g,E.battle(g.teams,seed+i*1237,false));if(!E.nextRound(g))break}
 return g.winner<0?.5:g.winner===s?1:0;
}
function study(start,n,policies){let out={};for(let level=0;level<5;level++){let data={};for(let policy of policies){let rows=[];for(let seed=start;seed<start+n;seed++)rows.push((match(seed,level,policy,false)+match(seed,level,policy,true))/2);data[policy]={rate:rows.reduce((s,x)=>s+x,0)/n,n:2*n,rows}}out[level]=data;console.log(level,Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.rate])))}return out}
if(require.main===module){let start=+process.argv[2]||268200,n=+process.argv[3]||120,policies=process.argv.slice(4);if(!policies.length)policies=variants;fs.writeFileSync('formation126-'+start+'.json',JSON.stringify({start,n,policies,levels:study(start,n,policies)},null,2))}
module.exports={layouts,recommend,arrange,match,study};

const E=require(process.env.ENGINE||'./engine'),fs=require('fs');
const policies=['recruit','hybrid','stars'];
const decks=Object.values(E.decks);
const choose=(arr,r)=>arr[Math.floor(r()*arr.length)];
function buyPolicy(p,policy,seed){
 const rand=E.rng(seed);let n=0,rolls=0,spent=0,recruited=0,upgrades=0;
 while(n++<16){
  const legal=p.offers.filter(x=>E.canBuy(p,x));
  if(!legal.length){if(p.energy>=3&&p.rerolls<2&&E.reroll(p)){rolls++;spent++;continue}break}
  const score=x=>{const u=E.units[x],old=p.team.find(y=>y.name===x),base=(u.hp*.17+u.atk*2+(u.range>1?2:0))/u.cost;
   const composition=(u.range>1&&!p.team.some(t=>E.units[t.name].range>1)?2:0)+(u.hp>=28&&!p.team.some(t=>E.units[t.name].hp>=28)?1.8:0);
   let preferred=policy==='recruit'?!old:policy==='stars'?!!old:(p.team.length<4?!old:!!old);
   return base+composition+(preferred?100:0)+rand()*.15;
  };
  const pick=legal.map(x=>[x,score(x)]).sort((a,b)=>b[1]-a[1])[0][0],was=!!p.team.find(x=>x.name===pick);
  if(!E.buy(p,pick))throw Error('illegal');spent+=E.units[pick].cost;was?upgrades++:recruited++;
 }
 if(p.energy<0||p.team.length>6)throw Error('invalid budget');
 E.arrangeTeam(p);return {spent,recruited,upgrades,rolls};
}
function matchup(seed,policy,foePolicy,reverse){
 const mix=x=>{x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0};const r=E.rng(mix(seed)),h=[E.heroes[seed%3],choose(E.heroes,r)],d=[decks[Math.floor(seed/3)%4],choose(decks,r)];
 let g=E.fresh(...(reverse?[h[1],h[0]]:h),seed,...(reverse?[d[1],d[0]]:d));g.ranked={format:'bo3'};const side=reverse?1:0;let totals={spent:0,recruited:0,upgrades:0,rolls:0,rounds:0,units:0,stars:0};
 for(let i=1;i<=5;i++){
  const p=g.teams[side],o=g.teams[1-side],before=p.energy;
  let m=buyPolicy(p,policy,seed+i*719);if(before-p.energy!==m.spent)throw Error('spent mismatch');
  if(foePolicy==='normal')E.ai(o,null,1,seed+i*953);else buyPolicy(o,foePolicy,seed+i*953);
  for(let k of Object.keys(m))totals[k]+=m[k];totals.rounds++;totals.units+=p.team.length;totals.stars+=p.team.reduce((n,t)=>n+t.star,0);
  E.settle(g,E.battle(g.teams,seed+i*10309,false));if(!E.nextRound(g))break;
 }
 return {result:g.winner===-1?.5:g.winner===side?1:0,totals,captain:h[0],deck:decks.indexOf(d[0])};
}
function mean(x){return x.reduce((n,v)=>n+v,0)/x.length}
function ci(x){let m=mean(x),se=Math.sqrt(x.reduce((n,v)=>n+(v-m)**2,0)/(x.length-1)/x.length);return [m-1.96*se,m+1.96*se]}
function dataset(start,count){
 const rows={},paired={},strata={};
 for(let seed=start;seed<start+count;seed++){
  const per={};
  for(let p of policies){
   const a=matchup(seed,p,'normal',false),b=matchup(seed,p,'normal',true),value=(a.result+b.result)/2;per[p]=value;
   const row=rows[p]??={results:[],totals:{}};row.results.push(value);
   for(let m of [a,b])for(let [k,v] of Object.entries(m.totals))row.totals[k]=(row.totals[k]||0)+v;
   for(let k of ['captain:'+a.captain,'deck:'+a.deck]){let cell=(strata[k]??={})[p]??=([]);cell.push(value)}
  }
  for(let [a,b] of [['recruit','stars'],['recruit','hybrid'],['hybrid','stars']]){
   const k=a+'-'+b; (paired[k]??=[]).push(per[a]-per[b]);
  }
 }
 return {count,rows:Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,{winEquivalent:mean(v.results),ci95:ci(v.results),...v.totals}])),paired:Object.fromEntries(Object.entries(paired).map(([k,v])=>[k,{difference:mean(v),ci95:ci(v)}])),strata:Object.fromEntries(Object.entries(strata).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([p,x])=>[p,{n:x.length,winEquivalent:mean(x)}]))]))};
}
let result={method:'Paired independent seeds; same captain/deck/opponent policy and battle random seed, both mirrored player sides; both policies choose own offers only; same legal costs and reroll limit; ties count 0.5; approximate normal CI on seed-cluster paired outcome difference. Normal opponent does not use hidden player info. Not real player data. Hybrid recruits until 4 total then stars; all policies fall back to legal alternative.',calibration:dataset(31104,600),holdout:dataset(50100,1200)};
fs.writeFileSync(process.env.OUTPUT||'strategy122.json',JSON.stringify(result,null,2));console.log(JSON.stringify({calibration:result.calibration.rows,holdout:result.holdout.rows,paired:result.holdout.paired,strata:result.holdout.strata},null,2));

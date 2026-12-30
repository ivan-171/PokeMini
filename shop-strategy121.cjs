const E=require('./engine'),fs=require('fs');
const out={};
function pick(a,r){return a[Math.floor(r()*a.length)]}
for(let seed=20000;seed<22500;seed++){
 let rand=E.rng(seed^0xaaff33),g=E.fresh(pick(E.heroes,rand),pick(E.heroes,rand),seed,pick(Object.values(E.decks),rand),pick(Object.values(E.decks),rand));let round=seed%2+2;
 for(let i=1;i<round;i++){E.ai(g.teams[0],null,1,seed+i*513);E.ai(g.teams[1],null,1,seed+i*139);E.arrangeTeam(g.teams[0]);E.arrangeTeam(g.teams[1]); E.settle(g,E.battle(g.teams,seed+i*701,false));if(!E.nextRound(g))break}
 if(g.phase!=='prep'||g.round!==round)continue;
 const p=g.teams[0],r=g.teams[1],legal=p.offers.filter(n=>E.canBuy(p,n));
 const pairs=legal.flatMap(u=>p.team.some(t=>t.name===u)?legal.filter(n=>!p.team.some(t=>t.name===n)&&E.units[n].cost===E.units[u].cost).map(n=>[u,n]):[]);
 if(!pairs.length)continue;const [upgrade,recruit]=pick(pairs,rand);
 const a=E.clone(p),b=E.clone(p);E.buy(a,upgrade);E.buy(b,recruit);E.arrangeTeam(a);E.arrangeTeam(b);
 const foe=E.clone(r);E.ai(foe,null,1,seed*817);E.arrangeTeam(foe);
 const key=round+'_'+p.team.length,u=E.battle([a,foe],seed*103,false),v=E.battle([b,foe],seed*103,false);out[key]??={n:0,upgradeWin:0,recruitWin:0,uWinsVLoss:0,vWinsULoss:0,ties:0};let row=out[key];row.n++;row.upgradeWin+=u.win===0;row.recruitWin+=v.win===0;row.uWinsVLoss+=u.win===0&&v.win===1;row.vWinsULoss+=v.win===0&&u.win===1;row.ties+=u.win===-1||v.win===-1;
}
fs.writeFileSync('shop-strategy121.json',JSON.stringify({method:'2500 game seeds, generated legal states in rounds 2/3. One same-cost pair per eligible game; one purchase in either arm, same opponent and battle seed, arrangeTeam. Not a full-match comparison; no causal generalization beyond paired simulated setup.',out},null,2));console.log(out)

const E=require('./engine-v126-reference'),fs=require('fs'),{pairs}=require('./mini-balance127.cjs'),{stats}=require('./mini-balance127-summary.cjs');
const base=E.clone(E.units),policies=['coach','simple','ai'];
const hash=(x,k)=>((Math.imul(x^k,0x45d9f3b)^Math.imul(x>>>16,0x27d4eb2d))>>>0);
function pick(r,arr,n){let p=arr.slice(),out=[];for(let i=0;i<n;i++)out.push(p.splice(Math.floor(r()*p.length),1)[0]);return out}
const mean=x=>x.reduce((s,v)=>s+v,0)/x.length;
const variants={
 base:{},
 breloomHP:{Breloom:{hp:18}},
 breloomBoth:{Breloom:{hp:17,atk:5}},
 ampharosAtk:{Ampharos:{atk:5}},
 umbreonHP2:{Umbreon:{hp:27}},
 umbreonHP4:{Umbreon:{hp:29}},
 crobatHP1:{Crobat:{hp:14}},
 crobatHP2:{Crobat:{hp:13}},
};
function set(v){for(const [n,d] of Object.entries(base))Object.assign(E.units[n],d);for(const [n,d] of Object.entries(v))Object.assign(E.units[n],d)}
function match(seed,hero,oppHero,deck,oppDeck,level,flip,policy){
 let g=E.fresh(hero,oppHero,seed,deck,oppDeck);g.ranked={format:'bo3'};E.enableBalance(g);if(flip)g.teams.reverse();let s=flip?1:0,prev=null,prior=null,p=g.teams[s],o=g.teams[1-s],r=E.rng(seed^0x948a4681),spent=0;
 for(let i=1;i<=5;i++){
 let energy=p.energy;
 if(policy==='ai')E.rankedAI(p,prior,level,seed+i*271);
 else{for(let j=0;j<8;j++){let v;if(policy==='coach')v=E.tacticalAdvice(p).name;else {const legal=p.offers.filter(n=>E.canBuy(p,n));v=legal[Math.floor(r()*legal.length)]}if(!v)break;if(!E.buy(p,v))throw Error('illegal')}
 if(policy==='coach')E.playerFormation(p);else E.arrangeTeam(p);
 }
 spent+=energy-p.energy;
 E.rankedAI(o,prev,level,seed+i*191);prev=E.clone(p);prior=E.clone(o);E.settle(g,E.battle(g.teams,seed+i*1237,false));if(!E.nextRound(g))break
 }if(g.winner===null)throw Error('unfinished');return {score:g.winner<0?.5:g.winner===s?1:0,spent,team:p.team.map(x=>[x.name,x.star])};
}
function fixed(hero,names,stars,formation){let p={balanceVersion:E.BALANCE,team:[{name:hero,star:0,x:0,y:0},...names.map((name,i)=>({name,star:stars[i],x:0,y:0}))]};if(formation==='middle')E.playerFormation(p);else E.arrangeTeam(p);return p}
function point(a,b,seed,flip){let o=E.battle(flip?[b,a]:[a,b],seed,false);return o.win<0?.5:(o.win===(flip?1:0)?1:0)}
function one(a,b,k,start,which='mixed'){
 const seed=hash(start+k,0x7624a5d9),r=E.rng(seed),hero=E.heroes[k%3],oppHero=E.heroes[Math.floor(r()*3)],level=Math.floor(k/3)%5,policy=which==='mixed'?policies[Math.floor(k/15)%3]:which;
 const common=pick(r,E.minis.filter(n=>n!==a&&n!==b),4);let da=common.slice(),db=common.slice(),idx=k%5;da.splice(idx,0,a);db.splice(idx,0,b);let od=pick(r,E.minis,5);
 const ma=[false,true].map(f=>match(seed,hero,oppHero,da,od,level,f,policy)),mb=[false,true].map(f=>match(seed,hero,oppHero,db,od,level,f,policy));
 const av=mean(ma.map(x=>x.score)),bv=mean(mb.map(x=>x.score)),star=Math.floor(k/45)%3,teamN=1+Math.floor(r()*4),other=common.slice(0,teamN),stars=[star,...other.map(()=>Math.floor(r()*3))],ownA=[a,...other],ownB=[b,...other];
 let op=fixed(oppHero,pick(r,E.minis,ownA.length),[star,...other.map(()=>Math.floor(r()*3))],k%2?'old':'middle');
 let pa=fixed(hero,ownA,stars,'middle'),pb=fixed(hero,ownB,stars,'middle'),aFixed=mean([false,true].map(f=>point(pa,op,seed,f))),bFixed=mean([false,true].map(f=>point(pb,op,seed,f)));
 return {k,hero,level,policy,star,teamN,av,bv,diff:av-bv,aFixed,bFixed,fixDiff:aFixed-bFixed,aBuy:mean(ma.map(x=>+x.team.some(t=>t[0]===a))),bBuy:mean(mb.map(x=>+x.team.some(t=>t[0]===b)))};
}
function paired(a,b,n,start,v,original){set(v);const rows=Array.from({length:n},(_,k)=>one(a,b,k,start));let baseRows=original??rows;let get=(rs,ref)=>({n:rs.length,baseline:mean(ref.map(x=>x.diff)),candidate:mean(rs.map(x=>x.diff)),change:stats(rs.map((x,j)=>x.diff-ref[j].diff)),fixedBaseline:mean(ref.map(x=>x.fixDiff)),fixedCandidate:mean(rs.map(x=>x.fixDiff)),fixedChange:stats(rs.map((x,j)=>x.fixDiff-ref[j].fixDiff)),aScore:mean(rs.map(x=>x.av)),bScore:mean(rs.map(x=>x.bv)),aBuy:mean(rs.map(x=>x.aBuy)),bBuy:mean(rs.map(x=>x.bBuy))});
 let by={};for(let f of ['hero','level','policy','star','teamN'])by[f]=Object.fromEntries([...new Set(rows.map(x=>x[f]))].map(v=>{let ids=rows.map((x,i)=>x[f]===v?i:-1).filter(i=>i>=0);return [v,get(ids.map(i=>rows[i]),ids.map(i=>baseRows[i]))]}));return {a,b,cost:base[a].cost,...get(rows,baseRows),by,rows};
}
function main(start,n,mode){
 const out={start,n,mode,variants:{}};let selected=mode==='screen'?variants:JSON.parse(fs.readFileSync(mode,'utf8'));
 let needed=mode==='screen'?pairs.filter(p=>p.some(n=>Object.keys(variants).some(v=>variants[v][n]))):pairs;
 let b=needed.map(([a,b])=>paired(a,b,n,start,{},null));out.variants.base={changes:{},pairs:b};console.log('base',b.length);
 for(let [name,v] of Object.entries(selected)){if(name==='base')continue;let pp=mode==='screen'?needed.filter(p=>p.some(n=>v[n])):needed,rr=[];
 for(let [a,c] of pp){let x=paired(a,c,n,start,v,b.find(z=>z.a===a&&z.b===c).rows);rr.push(x);console.log(name,a,c,x.baseline.toFixed(3),x.candidate.toFixed(3),x.fixedBaseline.toFixed(3),x.fixedCandidate.toFixed(3))}
 out.variants[name]={changes:v,pairs:rr};
 }
 set({});fs.writeFileSync('mini-balance128-'+start+'.json',JSON.stringify(out));
}
if(require.main===module)main(+process.argv[2]||1728000,+process.argv[3]||180,process.argv[4]||'screen');
module.exports={set,match,one,paired,variants,pairs,base};

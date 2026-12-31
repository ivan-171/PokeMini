const E=require('./engine'),fs=require('fs');
const options={...E.decks,guard:['Snorlax','Umbreon','Greninja','Magneton','Sylveon'],pulse:['Breloom','Umbreon','Crobat','Ampharos','Magneton'],quick:['Breloom','Magneton','Greninja','Crobat','Arcanine'],bulwark:['Snorlax','Breloom','Crobat','Ampharos','Magneton'],support:['Breloom','Umbreon','Greninja','Sylveon','Magneton'],random:null};
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const seedOf=(start,i)=>((Math.imul(start+i,0x45d9f3b)^0x77bd0a9)>>>0);
function duel(seed,hero,oppHero,deck,oppDeck,level,flip,policy){
let g=E.fresh(hero,oppHero,seed,deck,oppDeck);g.ranked={format:'bo3'};E.enableBalance(g,E.CURRENT_BALANCE);if(flip)g.teams.reverse();let s=flip?1:0,prev=null,p=g.teams[s],o=g.teams[1-s],r=E.rng(seed^0x948a4681),spent=0,first;
for(let i=1;i<=5;i++){let energy=p.energy;for(let j=0;j<8;j++){let v;const legal=p.offers.filter(n=>E.canBuy(p,n));if(policy==='coach')v=E.tacticalAdvice(p).name;else v=legal[Math.floor(r()*legal.length)];if(!v)break;if(!E.buy(p,v))throw Error('illegal');}if(policy==='coach')E.playerFormation(p);else E.arrangeTeam(p);if(i===1)first=p.team.length-1;spent+=energy-p.energy;E.rankedAI(o,prev,level,seed+i*191);prev=E.clone(p);E.settle(g,E.battle(g.teams,seed+i*1237,false));if(!E.nextRound(g))break;}
if(g.winner===null)throw Error('unfinished');return {s:g.winner<0?.5:g.winner===s?1:0,first,spent};
}
function run(start,n,chosen=null){
let out={start,n,results:[]};for(let hero of E.heroes){let names=chosen?[...new Set(['balanced','assault','control','elemental','random',chosen[hero]])]:Object.keys(options);
for(let name of names){let rows=[];for(let i=0;i<n;i++){let seed=seedOf(start,i),r=E.rng(seed),oppHero=E.heroes[Math.floor(r()*3)],oppDeck=i%3?E.randomDeck(seed^918):Object.values(E.decks)[Math.floor(r()*4)],deck=options[name]||E.randomDeck(seed^472222),level=i%5,policy=Math.floor(i/5)%2?'simple':'coach';let a=duel(seed,hero,oppHero,deck,oppDeck,level,false,policy),b=duel(seed,hero,oppHero,deck,oppDeck,level,true,policy);rows.push({level,policy,s:(a.s+b.s)/2,first:(a.first+b.first)/2,spent:(a.spent+b.spent)/2});}let v={hero,name,deck:options[name],rate:mean(rows.map(x=>x.s)),first:mean(rows.map(x=>x.first)),spent:mean(rows.map(x=>x.spent)),rows};out.results.push(v);console.log(hero,name,v.rate.toFixed(3),v.first.toFixed(2));}}
fs.writeFileSync('deck129-'+start+'.json',JSON.stringify(out));return out;
}
if(require.main===module){let start=+process.argv[2]||6375100,n=+process.argv[3]||200;run(start,n,process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4],'utf8')):null);}
module.exports={run,options,duel};

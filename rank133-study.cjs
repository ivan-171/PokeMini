const E=require('./engine-rank133-reference'),{draw,signature,fields,neighbors}=require('./rank133-decks.cjs'),assert=require('node:assert/strict'),fs=require('fs');
const variants=['base','neighbor','wide','hybrid'],policies=['beginner','simple','coach'];
const seedOf=(start,i)=>((Math.imul(start+i,0x45d9f3b)^0x77bd0a9)>>>0);
function profile(t,r){let p=E.profile(),q=E.rankedProfile(p);q.rating=r;q.trophies=t;q.bestTrophies=t;return p;}
function duel(p,seed,hero,policy,source,variant,styleOverride=null){
 let g=E.newRankedQuick(p,seed,hero,E.decks[hero==='Gardevoir'?'elemental':'balanced'],source,E.CURRENT_BALANCE),o=g.ranked.opponent;
 if(styleOverride!==null)o.style=styleOverride;let d=draw(o,seed,variant);
 assert(E.validDeck(d));if(variant!=='base'){g.teams[1]={...E.side(o.hero,seed,d),balanceVersion:E.CURRENT_BALANCE};}
 let r=E.rng(seed^0x948a4681),q=E.rankedProfile(p),before=[q.trophies,q.rating],turns=0;
 for(;g.winner===null;){let a=g.teams[0],b=g.teams[1];for(let j=0;j<8;j++){const legal=a.offers.filter(n=>E.canBuy(a,n));if(!legal.length)break;const name=policy==='coach'?E.tacticalAdvice(a).name:legal[Math.floor(r()*legal.length)];if(!name)break;assert(E.buy(a,name));if(policy==='beginner'&&j===1)break;}
 if(policy==='coach')E.playerFormation(a);else if(policy==='simple')E.arrangeTeam(a);
 E.rankedAI(b,g.previousEnemy||null,o.style,(seed+g.round*191)>>>0||1);g.previousEnemy=E.clone(a);assert(E.settle(g,E.battle(g.teams,(seed+g.round*1237)>>>0,false)));turns++;if(!E.nextRound(g))break;}
 assert(g.winner!==null);assert(E.recordRanked(p,g));assert(!E.recordRanked(p,g));
 return {seed,style:o.style,opp:o.rating,hero,oppHero:o.hero,orig:o.deck,deck:signature(d),win:g.winner===0?1:g.winner===1?0:.5,rounds:turns,t:before[0],r:before[1],t2:q.trophies,r2:q.rating};
}
function run(start,n,s,l,candidates){
 let out={start,n,s,l,variants:candidates,grid:[],tracks:[]};
 for(let variant of candidates){for(let policy of policies)for(let style=0;style<5;style++){let rows=[];for(let i=0;i<n;i++){let seed=seedOf(start,i),hero=E.heroes[i%3];rows.push(duel(profile(0,1000),seed,hero,policy,i%2?'own':'random',variant,style));}out.grid.push({variant,policy,style,rows});}
 console.log(variant,'grid done',n*15);
 if(s)for(let policy of policies)for(let initial of [[0,1000],[450,1250],[1000,1600]])for(let i=0;i<s;i++){let p=profile(...initial),rows=[],hero=E.heroes[i%3];for(let j=0;j<l;j++){rows.push(duel(p,seedOf(start+900000+i*l,j),hero,policy,i%2?'own':'random',variant));}out.tracks.push({variant,policy,initial,i,hero,rows});}
 console.log(variant,'tracks done',s*l*9);
 fs.writeFileSync('rank133-'+start+'.json',JSON.stringify(out));
 }
}
if(require.main===module)run(+process.argv[2]||9311000,+process.argv[3]||360,+process.argv[4]||0,+process.argv[5]||100,process.argv[6]?process.argv[6].split(','):variants);

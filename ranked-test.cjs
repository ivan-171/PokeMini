const E=require('./engine.js'),old=require('./engine-v80-reference.js'),assert=require('node:assert/strict');
let p=E.profile(),r=E.rankedProfile(p); assert.deepEqual([r.rating,r.trophies,r.matches],[1000,0,0]);let g=E.newRanked(p,123,'Lucario',E.decks.balanced),g2=E.newRanked(p,123,'Lucario',E.decks.balanced);assert.deepEqual(g,g2);assert.equal(E.recordRanked(p,g),false);g.winner=0;g.score=[3,0];assert(E.recordRanked(p,g));assert(!E.recordRanked(p,g));assert(!E.recordMatch(p,g));assert.equal(p.matches,0);assert.equal(p.ranked.matches,1);assert(p.ranked.rating>1000&&p.ranked.trophies>0);p=JSON.parse(JSON.stringify(p));assert(!E.recordRanked(p,g));let draw=E.newRanked(p,777,'Swampert',E.decks.elemental);draw.winner=-1;draw.score=[2,2];let t=p.ranked.trophies;assert(E.recordRanked(p,draw));assert.equal(p.ranked.trophies,t);assert.equal(p.ranked.draws,1);
for(let elo of [400,1000,1600,2600])for(let t of [0,99,249,250,450,700,1000,4999,5000])for(let opponent of [650,1000,1600,2220])for(let w of [-1,0,1]){let x=E.rankedDelta(elo,t,opponent,w);assert(x.rating>=400&&x.rating<=2600);assert(x.trophies>=0&&x.trophies<=5000);assert(w!==0||x.trophyDelta>=0);assert(w!==1||x.trophyDelta<=0);assert(w!==-1||x.trophyDelta===0)}
// Same player rating and seed, different cup count: higher arenas must generate higher average style.
const out=[];for(let t of [0,100,250,450,700,1000,1600]){
 let q=E.profile();E.rankedProfile(q).trophies=t;let style=[0,0,0,0,0],rating=0;
 for(let i=0;i<1000;i++){let x=E.rankedOpponent(q,(Math.imul(i+1,31337)^0x245162)>>>0);style[x.style]++;rating+=x.rating}
 out.push({cups:t,arena:E.rankArena(t).name,style,rating:rating/1000,mean:style.reduce((s,n,i)=>s+n*i,0)/1000})
}
for(let i=1;i<out.length;i++){assert(out[i].rating>=out[i-1].rating);assert(out[i].mean>=out[i-1].mean)}
// No regression of classic AI/old hard search on previously known seeds.
for(let i=0;i<300;i++){let a=E.fresh(E.heroes[i%3],E.heroes[(i+1)%3],i+1,E.decks.balanced,E.decks.elemental),b=old.clone(a);
 for(let level=0;level<3;level++){let x=E.clone(a.teams[0]),y=old.clone(b.teams[0]);E.ai(x,null,level,i+1);old.ai(y,null,level,i+1);assert.deepEqual(x,y)}}
console.log(JSON.stringify({out,regression:900,idempotent:true,legacyProfile:true},null,2))

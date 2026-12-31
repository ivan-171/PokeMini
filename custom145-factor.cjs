const {duel}=require('./custom145-study.cjs'),E=require('./engine'),fs=require('fs');
const seedOf=(start,i)=>((Math.imul(start+i,0x45d9f3b)^0x77bd0a9)>>>0)||1;
const out=[];let start=14690001,N=360;
for(const policy of ['beginner','capArrange','fullNoArrange','simple','coach'])for(const level of [0,1,2]){
 let rows=[];for(let i=0;i<N;i++){const seed=seedOf(start,i),hero=E.heroes[i%3],enemy=E.heroes[Math.floor(i/3)%3],deck=Object.values(E.decks)[Math.floor(i/9)%4];rows.push({a:duel(seed,'classic',policy,level,hero,enemy,deck,false),b:duel(seed,'classic',policy,level,hero,enemy,deck,true)});}
 out.push({policy,level,rows});console.log(policy,level,rows.reduce((s,x)=>s+x.a.w+x.b.w,0)/(2*N));
}
fs.writeFileSync('custom145-factor.json',JSON.stringify({N,start,out}));

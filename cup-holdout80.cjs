const E=require('./engine.js'),assert=require('node:assert/strict');
const count=+process.argv[2]||120,base=+process.argv[3]||262927451;
const variants=[{name:'release8'}];
let out=[];
for(const v of variants)for(let level=0;level<3;level++)for(const player of [1,2]){
 let wins=0,stages=Array(5).fill(0),reached=Array(5).fill(0),attempts=0;
 for(let i=0;i<count;i++){
 let seed=(Math.imul(i+1,17431)^base)>>>0,c=E.newCup(seed,E.heroes[i%3],Object.values(E.decks)[i%4],level);
 while(c.state==='active'){
 let g=E.cupGame(c),stage=c.stage;reached[stage]++;attempts++;
 let prevP=null,prevR=null;
 while(g.winner===null){
 let s=(g.seed+g.round*191)>>>0||1;
 E.ai(g.teams[0],prevR,player,(s^0x55941)>>>0);if(player===1)E.arrangeTeam(g.teams[0]);
 E.ai(g.teams[1],prevP,g.difficulty,s);
 prevP=E.clone(g.teams[0]);prevR=E.clone(g.teams[1]);
 E.settle(g,E.battle(g.teams,(g.seed+g.round*1237)>>>0,false));if(g.winner===null)E.nextRound(g)
 }
 if(g.winner===0)stages[stage]++;assert(E.cupRecord(c,g));
 }if(c.state==='won')wins++;
 }
 out.push({variant:v.name,level,player,count,wins,reached,stages,attempts});console.error(v.name,level,player,wins+'/'+count)
}
console.log(JSON.stringify({base,count,out},null,2));

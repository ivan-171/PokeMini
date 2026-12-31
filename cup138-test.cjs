const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('node:fs');let wins=0,losses=0,attempts=0,rounds=0,ret=0,elim=0;const modes=[undefined,E.BALANCE,E.CURRENT_BALANCE];
for(let i=0;i<90;i++){
 const c=E.newCup(83712+i*2713,E.heroes[i%3],Object.values(E.decks)[i%4],i%3,modes[Math.floor(i/3)%3]),p=E.profile();E.rankedProfile(p).rating=1040;E.rankedProfile(p).trophies=100;
 const initial=JSON.stringify(E.cupRivals(c)),seen=new Set();let won=0,spent=0;
 while(c.state==='active'){
  const g=E.cupGame(c),stage=c.stage,attempt=c.attempt;A(!seen.has(g.seed));seen.add(g.seed);A.equal(g.cup.attempt,attempt);A.equal(g.difficulty,E.cupDifficulty(c));A.equal(JSON.stringify(E.cupRivals(c)),initial);A.deepEqual(g.teams[1].deck,E.decks[E.cupRivals(c)[stage].deck]);
  let prev=null;while(g.winner===null){if(i%5!==0)E.rankedAI(g.teams[0],null,i%5,(g.seed+g.round*147)>>>0);E.ai(g.teams[1],prev,g.difficulty,(g.seed+g.round*191)>>>0);prev=E.clone(g.teams[0]);E.settle(g,E.battle(g.teams,(g.seed+g.round*1237)>>>0,false));rounds++;if(g.winner===null)E.nextRound(g)}
  const game=JSON.parse(JSON.stringify(g));A(E.recordMatch(p,game));A(E.cupRecord(c,game));attempts++;A(!E.recordMatch(p,game));A(!E.cupRecord(c,game));if(game.winner===0){won++;A.equal(c.stage,stage+1);A.equal(c.attempt,0)}else if(c.state==='active'){spent++;ret++;A.equal(c.attempt,attempt+1);A.equal(c.stage,stage)}else{elim++;A.equal(c.lives,0)}
  A.equal(c.lives,2-spent);A.equal(p.ranked.rating,1040);A.equal(p.ranked.trophies,100);
 }
 A.equal(p.matches,seen.size);A.equal(p.wins,won);A.equal(p.cups,c.state==='won'?1:0);A.equal(E.cupGame(c),null);if(c.state==='won')wins++;else losses++;
}
const h=fs.readFileSync('template.html','utf8');const fn=h.slice(h.indexOf('function cupResumeCurrent'),h.indexOf('function cupLives'));const resume=Function(fn+';return cupResumeCurrent')();
let c=E.newCup(22,'Lucario',E.decks.balanced,1,E.CURRENT_BALANCE),g=E.cupGame(c);A(resume(c,g));A(!resume(c,null));A(!resume(c,{...g,winner:0}));A(!resume(c,{...g,cup:{...g.cup,attempt:99}}));A(!resume(c,{...g,cup:{...g.cup,stage:3}}));A(!resume(c,{...g,cup:{...g.cup,id:'other'}}));A(!resume({...c,state:'lost'},g));
A(h.includes('if(g?.cup)return cupResult()'));A(h.includes('CONTINUAR COMBATE'));A(h.includes('context=side||'));
console.log({cups:90,wins,losses,attempts,rounds,retries:ret,eliminations:elim,rankPreserved:true});

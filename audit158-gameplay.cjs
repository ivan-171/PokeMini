const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('fs');
const {prepare}=require('./custom145-study.cjs'),{performance}=require('node:perf_hooks');
const policy=['beginner','simple','coach'],modes=['quick','classic','budget'],decks=Object.keys(E.decks),seedOf=i=>((Math.imul(i+root,0x45d9f3b)^0x7d80ae21)>>>0)||1;
const root=Number(process.env.AUDIT_SEED)||4390121,variant=process.env.AUDIT_VARIANT==='varied';const N=108,all=[],rankRows=[];let totalRounds=0,terminal=0,maxMs=0,battleMs=[],ties=0,illegal=0;
function play(seed,mode,level,pName,hero,enemy,deck,side,rank=null){
 let profile=null,g;
 if(rank){profile=E.profile();let r=E.rankedProfile(profile);r.rating=rank.rating;r.trophies=rank.cups;r.bestTrophies=rank.cups;g=E.newRankedQuick(profile,seed,hero,deck,'own',E.CURRENT_BALANCE)}
 else{g=E.fresh(hero,enemy,seed,deck,variant?E.decks[decks[Math.floor(seed/7)%decks.length]]:E.decks.balanced);g.matchType=mode;g.difficulty=level;
 if(mode==='budget'){E.initBudgetGame(g);if(level===2)g.budgetAI='diverse-v1'}else E.enableBalance(g,E.CURRENT_BALANCE);if(side===1)g.teams.reverse()}
 let rnd=E.rng(seed^0x948a4681),rounds=0;
 while(g.winner===null){
  let own=g.teams[side],opp=g.teams[1-side];prepare(own,mode,pName,rnd,g.round);
  let seedAI=(seed+g.round*191)>>>0||1;
  if(mode==='budget'){E.aiBudget(opp,g.previousEnemy||null,level,seedAI,g.budgetAI);A(E.budgetReady(own)&&E.budgetReady(opp))}
  else if(rank)E.rankedAI(opp,g.previousEnemy||null,g.ranked.opponent.style,seedAI);
  else E.ai(opp,g.previousEnemy||null,level,seedAI);
  A(own.energy>=0&&opp.energy>=0);for(let t of [own,opp]){A(t.team.length<=6);A.equal(new Set(t.team.map(u=>u.x+','+u.y)).size,t.team.length);A.equal(new Set(t.team.map(u=>u.name)).size,t.team.length)}
  g.previousEnemy=E.clone(own);
  const started=performance.now(),out=E.battle(g.teams,(seed+g.round*1237)>>>0,false),ms=performance.now()-started;battleMs.push(ms);maxMs=Math.max(maxMs,ms);A([-1,0,1].includes(out.win));A(out.live.every(n=>n>=0));A(out.ratio.every(n=>n>=0&&n<=1));
  A(E.settle(g,out));rounds++;totalRounds++;if(!E.nextRound(g))break
 }
 A(E.validOutcome(g));A(rounds<=E.matchLimits(g).limit);if(rank){A(E.recordRanked(profile,g));A(!E.recordRanked(profile,g))}
 terminal++;if(g.winner<0)ties++;return g.winner===side?1:g.winner===-1?0.5:0
}
function summ(rows){let w=rows.filter(v=>v===1).length,d=rows.filter(v=>v===.5).length,l=rows.length-w-d;return {n:rows.length,w,d,l,winPct:100*w/rows.length,scorePct:100*(w+.5*d)/rows.length}}
for(let mode of modes)for(let pol of policy)for(let level=0;level<3;level++){
 const row=[],bySide=[[],[]];for(let i=0;i<N;i++){const hero=E.heroes[i%3],enemy=E.heroes[Math.floor(i/3)%3],deck=E.decks[decks[Math.floor(i/9)%4]];for(let side=0;side<2;side++){const v=play(seedOf(i),mode,level,pol,hero,enemy,deck,side);row.push(v);bySide[side].push(v)}}
 all.push({mode,policy:pol,level,...summ(row),side1:summ(bySide[0]),side2:summ(bySide[1])});console.log(mode,pol,level,summ(row))
}
for(let t of [[0,1000],[100,1040],[250,1150],[450,1350],[700,1500],[1000,1650]])for(let pol of policy){
 let row=[];for(let i=0;i<36;i++){let hero=E.heroes[i%3];row.push(play(seedOf(i+840000),'ranked',0,pol,hero,null,E.decks[decks[Math.floor(i/3)%4]],0,{cups:t[0],rating:t[1]}))}
 rankRows.push({cups:t[0],rating:t[1],policy:pol,...summ(row)});console.log('rank',t,pol,summ(row))
}
battleMs.sort((a,b)=>a-b);
let result={seedRoot:root,opponentDeck:variant?'varied presets':'balanced preset',terminal,totalRounds,ties,illegal,bench:{msMedian:battleMs[Math.floor(.5*battleMs.length)],msP95:battleMs[Math.floor(.95*battleMs.length)],maxMs,source:'Node on Dot cloud only, not client frame rate'},custom:all,ranked:rankRows};
fs.writeFileSync('audit158-gameplay.json',JSON.stringify(result,null,2));console.log('TOTAL',JSON.stringify({terminal,totalRounds,ties,bench:result.bench}));

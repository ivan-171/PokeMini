const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),E=require('./engine.js');
const src=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template162-reference.html','utf8');
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const c=vm.createContext({E,esc,document:{querySelector:()=>null}});
vm.runInContext(src.slice(src.indexOf('function roundFacts('),src.indexOf('function learningHTML(')),c);
vm.runInContext(src.slice(src.indexOf('function reportLessonHTML('),src.indexOf('function roundReport(')),c);
const n={rounds:0,loss:0,draw:0,wins:0,legacy:0,budget:0,hidden:0,ratio:0,actions:0,blocked:0,coverage:{}};
let saved;
function check(g){
 const before=JSON.stringify(g),a=c.roundLearning(g),h=c.reportLessonHTML(g,0);
 A.equal(c.reportLessonHTML(g,1),'');A.equal(c.reportLessonHTML({...g,mode:'local'},0),'');A.equal(c.reportLessonHTML({...g,academy:{}},0),'');
 A.equal(!!h,!!a);if(a){
  n.coverage[a.kind]=(n.coverage[a.kind]||0)+1;
  A(h.includes(esc(a.title))&&h.includes('Prueba:')&&h.includes('data-act="reportMoment"'));
  if(a.kind!=='ratio'){A(h.includes(esc(a.fact)));A(h.includes(esc(a.tip)))}
  else {let hp=c.roundFacts(g.last).hp;A(h.includes(hp[0].left+'/'+hp[0].max));A(h.includes(hp[1].left+'/'+hp[1].max));A(!h.includes('NaN'));n.ratio++}
  const limited={mode:g.mode,last:g.last,previousEnemy:g.previousEnemy,matchType:g.matchType,cup:g.cup};
  Object.defineProperty(limited,'teams',{get(){throw Error('Hidden team access')}});
  A.equal(c.reportLessonHTML(limited,0),h);n.hidden++;
  if(g.matchType==='budget'&&!g.cup)A.notEqual(a.kind,'spend');
  if(!saved)saved=E.clone(g);
 }
 n.rounds++;n[g.last.win===0?'wins':g.last.win<0?'draw':'loss']++;A.equal(JSON.stringify(g),before);
}
for(let seed=1;seed<=2400;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+500),E.randomDeck(seed+700));
 if(seed%4)E.enableBalance(g,seed%2?E.CURRENT_BALANCE:E.BALANCE);
 if(seed%3===0){g.matchType='budget';E.budgetComplete(g.teams[0]);E.budgetComplete(g.teams[1]);n.budget++}
 else {if(seed%7)E.ai(g.teams[0],null,seed%3,seed*43);E.ai(g.teams[1],null,(seed>>1)%3,seed*41)}
 if(seed%3!==1)E.playerFormation(g.teams[0]);else {let cells=Array.from({length:15},(_,i)=>i),rng=E.rng(seed*977);for(let u of g.teams[0].team){let i=cells.splice(Math.floor(rng()*cells.length),1)[0];u.x=i%5;u.y=Math.floor(i/5)}}E.playerFormation(g.teams[1]);
 g.previousEnemy=seed%8?E.clone(g.teams[0]):null;if(!g.previousEnemy)n.legacy++;
 E.settle(g,E.battle(g.teams,seed*2357,true));check(g);
}
A(n.loss>500);A(n.wins>500);A(n.coverage.spend>0);A(n.coverage.numbers>0);A(n.coverage.position>0);
A.equal(c.reportLessonHTML(null,0),'');A.equal(c.reportLessonHTML({mode:'ai',last:{win:1,frames:[]}},0),'');
// Real engine no-hit scenario, simultaneous hits are already validated by learn130-test.
let a=E.side('Gardevoir',1,E.decks.assault),foe=E.side('Swampert',1,E.decks.control);
a.balanceVersion=foe.balanceVersion=E.CURRENT_BALANCE;
a.team=[{name:'Gardevoir',star:0,x:0,y:2},{name:'Absol',star:0,x:2,y:1},{name:'Sylveon',star:0,x:4,y:2}];
foe.team=[{name:'Swampert',star:0,x:2,y:2},{name:'Greninja',star:2,x:2,y:0},{name:'Ampharos',star:2,x:1,y:0}];a.energy=foe.energy=0;
let edge={mode:'ai',last:E.battle([a,foe],1,true),previousEnemy:a};A.equal(c.roundLearning(edge).kind,'noHit');check(edge);
// A synthetic time-limit fixture (not presented as a real engine outcome) exercises exact ratios.
const one=(name,side,hp,max,x,y)=>({name,side,uid:side+name,hp,max,x,y});
const us=one('Lucario',0,30,30,2,3),them=one('Swampert',1,40,40,2,2);
const ratio={mode:'ai',matchType:'budget',last:{win:1,ticks:44,frames:[{t:0,units:[us,them],events:[]},{t:44,units:[{...us,hp:3},{...them,hp:13}],events:[]}]}};
const ra=c.roundLearning(ratio);A.equal(ra.kind,'ratio');A.equal(ra.frame,1);check(ratio);
let rh=c.reportLessonHTML(ratio,0);A(rh.includes('3/30 (10,0 %)'));A(rh.includes('13/40 (32,5 %)'));
const calls=[],cue={tabIndex:0,focus:x=>calls.push(['focus',x.preventScroll])};
c.document={querySelector:q=>q==='.reportSheet'?(c.hasReport?{}:null):q==='.cueStrip'?cue:null};
c.closeSheet=(restore)=>calls.push(['close',restore]);c.jumpMoment=frame=>calls.push(['jump',frame]);
for(const mode of ['battle','prep','result'])for(const playing of [false,true])for(const reveal of [false,true])for(const open of [false,true])for(const game of [saved,ratio,{...saved,mode:'local'},{...saved,last:{...saved.last,win:0}},null]){
 c.screen=mode;c.playing=playing;c.hasReport=open;c.g=game;c.revealedFrames=reveal?game?.last?.frames:[];c.sheetOpener={};calls.length=0;let before=JSON.stringify(game);c.viewReportMoment();A.equal(JSON.stringify(game),before);
 let a=c.roundLearning(game),valid=mode==='battle'&&!playing&&reveal&&open&&!!a;
 if(valid){A.deepEqual(calls,[['close',false],['jump',a.frame],['focus',true]]);A.equal(c.sheetOpener,null);A.equal(cue.tabIndex,-1);n.actions++}
 else {A.equal(calls.length,0);n.blocked++}
}
for(const name of ['roundLearning','learningFacts','verifiedPriorSide','learningHTML','roundFacts','save','fight','syncOutcome','guardProgress','writeStore','jumpMoment','setAttackFocus','applyContact']){
 const get=s=>{let i=s.indexOf('function '+name+'('),j=s.indexOf('\nfunction ',i+1);return s.slice(i,j)};
 const before=get(ref),after=get(src);
 if(name==='applyContact'){
  const old="u.name+' ('+cueSideLabel(u.side,g?.mode==='local')+') '+u.hp+' de '+u.max+' PS · '+feedbackText(impact)";
  A(before.includes(old));A.equal(after,before.replace(old,'boardCellLabel165(u,u.x,u.y,false,impact)'),name+' (label only)');
 }else A.equal(after,before,name);
}
A(src.includes('aria-label="Cerrar informe"'));A(src.includes('aria-label="Pista de la última ronda"><small>ÚLTIMA RONDA</small>'));
console.log('PASS report guidance only on own non-winning finished round; no mutation, confirmed action guards, old game rules exact',n);

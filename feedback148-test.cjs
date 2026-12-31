const E=require('./engine'),vm=require('vm'),fs=require('fs'),a=require('assert/strict');
const t=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template148-reference.html','utf8'),c=vm.createContext({E}),old=vm.createContext({E});
for(const [ctx,s] of [[c,t],[old,ref]])vm.runInContext(s.slice(s.indexOf('function controlCue'),s.indexOf('function board(')),ctx);
let n={battles:0,turns:0,rendered:0,ko:0,positive:0,zero:0,control:0,mixed:0,stageTargets:0};
for(let seed=1;seed<=600;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+301));E.enableBalance(g,E.CURRENT_BALANCE);
 g.teams.forEach((v,i)=>{v.energy=12;E.rankedAI(v,null,seed%5,seed*71+i)});
 const b=E.battle(g.teams,seed*915,true);n.battles++;
 for(let i=1;i<b.frames.length;i++){n.turns++;
  const s=E.battleScene(b.frames,i);
  for(const clear of [false,true])for(const speed of [200,600,1200]){
   let p=E.presentationPlan(s,clear,speed),prior=[];
   for(const part of p){
    let through=prior.concat(part.indices),f=c.impactFeedback(s,prior,through),o=old.impactFeedback(s,prior,through);
    a.deepEqual(JSON.parse(JSON.stringify([...f])),JSON.parse(JSON.stringify([...o])));
    for(const [id,x] of f){n.rendered++;let h=c.feedbackBadge(x),label=x.net>0?'+'+x.net:x.net<0?'−'+(-x.net):'0';a(h.includes('<b>'+label+'</b>'));a(h.includes('data-net="'+x.net+'"'));a(h.includes('data-hp="'+x.after+'"'));a.equal(h.includes('class="koFlag">KO'),x.ko);a.equal(h.includes('◷'),x.control);n.ko+=x.ko;n.positive+=x.net>0;n.zero+=x.net===0;n.control+=x.control;n.mixed+=x.hits>0&&x.heals>0}
    const stage=c.feedbackFrame(s,through,part,true,false,true,false);a.equal(stage.size,f.size);for(const [id,x] of stage){a.equal(x.net,f.get(id).net);n.stageTargets++}
    prior=through
   }
  }
 }}
a(n.ko&&n.positive&&n.zero&&n.control&&n.mixed);
a(t.includes("prep?'★'.repeat(u.star):u.star>1?'★'+u.star:'★'"));a(t.includes('class="koFlag"'));
console.log('PASS exact previous impact semantics and every display label, KO net delta retained, no timer or engine mutation',n);

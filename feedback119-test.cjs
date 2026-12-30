const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict'),crypto=require('crypto');
const t=fs.readFileSync('template.html','utf8'),c=vm.createContext({E});
vm.runInContext(t.slice(t.indexOf('function controlCue'),t.indexOf('function board(')),c);
let n={matches:0,frames:0,groups:0,targets:0,kos:0,control:0,heal:0,mixed:0,zero:0,overkill:0};
for(let seed=1;seed<=1200;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed*731, E.decks[Object.keys(E.decks)[seed%4]],E.decks[Object.keys(E.decks)[(seed+1)%4]]);
 for(let i=0;i<2;i++){g.teams[i].energy=12;E.ai(g.teams[i],null,seed%3,seed*133+i)}
 let b=E.battle(g.teams,seed*915,true);n.matches++;
 for(let i=1;i<b.frames.length;i++){
  const s=E.battleScene(b.frames,i);n.frames++;
  const all=s.cues.map((_,j)=>j),full=c.impactFeedback(s,[],all);
  for(const u of s.after){const before=s.before.find(v=>v.uid===u.uid);const f=full.get(u.uid);if(f){a.equal(f.net,u.hp-before.hp);a.equal(f.after,u.hp);a.equal(f.ko,before.hp>0&&u.hp===0);a(!f.control||u.hp>0)}else a.equal(before.hp,u.hp)}
  for(const mode of [true,false])for(const speed of [200,600,1200]){
   const plan=E.presentationPlan(s,mode,speed);let prev=[],total=new Map();
   for(const part of plan){let thru=[...prev,...part.indices],f=c.impactFeedback(s,prev,thru),before=E.projectedVitals(s,prev),after=E.projectedVitals(s,thru);n.groups++;
    a.equal(c.feedbackFrame(s,prev,part,true,false,false,true).size,0);
    a.equal(c.feedbackFrame(s,thru,part,true,true,true,false).size,0);
    const paused=c.feedbackFrame(s,thru,part,true,false,true,false);a.equal(paused.size,f.size);
    for(const [id,x] of f){const u=after.find(v=>v.uid===id),v=before.find(v=>v.uid===id),cues=part.indices.map(j=>s.cues[j]).filter(q=>q.to===id);
     a.equal(x.net,u.hp-v.hp);a.equal(x.after,u.hp);a.equal(x.before,v.hp);a.equal(x.ko,v.hp>0&&u.hp===0);a.equal(x.control,u.hp>0&&cues.some(c.controlCue));
     a.equal(x.damage,cues.filter(q=>q.type==='hit').reduce((z,q)=>z+q.n,0));a.equal(x.heal,cues.filter(q=>q.type==='heal').reduce((z,q)=>z+q.n,0));
     a.equal(paused.get(id).net,x.net);a(c.feedbackBadge(x).includes('data-net="'+x.net+'"'));a(c.feedbackBadge(x).includes('data-hp="'+u.hp+'"'));
     total.set(id,(total.get(id)||0)+x.net);n.targets++;n.kos+=x.ko;n.control+=x.control;n.heal+=x.heals>0;n.mixed+=x.heals>0&&x.hits>0;n.zero+=x.net===0;n.overkill+=x.ko&&x.damage>-x.net;
    }
    prev=thru
   }
   for(const [id,x] of full)a.equal(total.get(id)||0,x.net);
  }
 }
}
a(n.kos&&n.control&&n.heal&&n.mixed&&n.zero&&n.overkill);
const keys=[...t.matchAll(/['"]pokemini-[a-zA-Z0-9-]+['"]/g)].map(m=>m[0]).filter(k=>!k.includes('pokemini-first-guide-v120')&&!k.includes('pokemini-stats-v122')).sort();a.equal(crypto.createHash('sha256').update(JSON.stringify(keys)).digest('hex'),'eee726b73136dd4ff46605cd9359a7a9f5777b7eebefc6f9db616bf33fb1d450');
console.log('PASS exact net PS, KO, control cues and timing for both playback modes at three speeds',n);

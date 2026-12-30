const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const t=fs.readFileSync('template.html','utf8'), c=vm.createContext({E});
vm.runInContext(t.slice(t.indexOf('function replayMoments'),t.indexOf('function momentReview')),c);
let ko=0,special=0,ties=0;
for(let seed=99000;seed<99600;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed);
 E.ai(g.teams[0],null,1,seed*71);E.ai(g.teams[1],null,1,seed*73);
 const out=E.battle(g.teams,seed,true), before=JSON.stringify(out), m=c.replayMoments(out);
 const deaths=out.frames.map((f,i)=>i>0&&f.units.some(u=>!u.hp&&out.frames[i-1].units.some(v=>v.uid===u.uid&&v.hp>0))?i:null).filter(i=>i!==null);
 a.equal(m.find(x=>x.title==='Primer KO')?.frame,deaths[0]);a.equal(m.find(x=>x.title==='Último KO')?.frame,deaths.length>1?deaths.at(-1):undefined);
 for(let side=0;side<2;side++){
 const f=out.frames.findIndex((x,i)=>i>0&&E.battleScene(out.frames,i).cues.some(c=>c.side===side&&E.moveStyle(c).special));
 a.equal(m.find(x=>x.title==='Primera habilidad '+(side?'▼':'▲'))?.frame,f<0?undefined:f);if(f>=0)special++;
 }
 if(deaths.length)ko++;if(out.win<0)ties++;
 a.equal(JSON.stringify(out),before);
}
a(t.includes('if(playing||revealedFrames!==out.frames)return'));a(t.includes('if(done)revealedFrames=g.last.frames'));a(t.includes("data-replay-seek"));
console.log('PASS', {matches:600,ko,special,ties});

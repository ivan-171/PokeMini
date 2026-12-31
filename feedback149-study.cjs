const E=require('./engine'),vm=require('vm'),fs=require('fs');
const t=fs.readFileSync('template149-reference.html','utf8'),c=vm.createContext({E});
vm.runInContext(t.slice(t.indexOf('function controlCue'),t.indexOf('function board(')),c);
const n={battles:0,turns:0,targets:0,cues:0,one:0,multiple:0,oneClamped:0,multipleClamped:0,overkill:0,overheal:0,healHit:0,nominalDiff:0,nominalSignDiff:0,ko:0,koMulti:0,koLastWrong:0,focusMismatch:0,healingNoGain:0},examples={};
for(let seed=1;seed<=900;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+301));E.enableBalance(g,E.CURRENT_BALANCE);
 g.teams.forEach((v,i)=>{v.energy=12;E.rankedAI(v,null,seed%5,seed*71+i)});
 const b=E.battle(g.teams,seed*915,true);n.battles++;
 for(let i=1;i<b.frames.length;i++){n.turns++;
  const s=E.battleScene(b.frames,i),f=c.impactFeedback(s,[],s.cues.map((_,j)=>j));
  let by=new Map();s.cues.forEach((a,j)=>{if(!by.has(a.to))by.set(a.to,[]);by.get(a.to).push({a,j})});
  for(let [uid,x] of f){let list=by.get(uid),sum=x.heal-x.damage,k=list.length,ko=x.ko;
   n.targets++;n.cues+=k;n.one+=k===1;n.multiple+=k>1;n.nominalDiff+=sum!==x.net;n.nominalSignDiff+=Math.sign(sum)!==Math.sign(x.net);n.oneClamped+=k===1&&sum!==x.net;n.multipleClamped+=k>1&&sum!==x.net;
   n.overkill+=sum<x.net;n.overheal+=sum>x.net;n.healHit+=x.hits>0&&x.heals>0;n.ko+=ko;n.koMulti+=ko&&k>1;n.healingNoGain+=x.heals>0&&x.net===0;
   for(let {a} of list){n.focusMismatch+=(a.type==='heal'?a.n:-a.n)!==x.net}
   if(ko&&k>1){let last=list.filter(v=>v.a.type==='hit').at(-1);n.koLastWrong+=!!last&&last.a.n<x.before}
   const e={seed,frame:i,uid,name:list[0].a.target,before:x.before,after:x.after,net:x.net,cues:list.map(({a,j})=>[j,a.name,a.type,a.n]),nominal:sum,ko};
   if(k===1&&sum!==x.net&&ko&&!examples.soloKO)examples.soloKO=e;
   if(k===1&&sum!==x.net&&x.heals>0&&!examples.soloHeal)examples.soloHeal=e;
   if(x.hits&&x.heals&&x.net===0&&!examples.mixedZero)examples.mixedZero=e;
   if(ko&&k>1&&!examples.multiKO)examples.multiKO=e;
   if(x.hits&&x.heals&&x.net>0&&!examples.mixedGain)examples.mixedGain=e;
  }
 }}
console.log(JSON.stringify({n,examples},null,2));

const {readFileSync}=require('fs'), E=require('./engine.js'), vm=require('vm'), assert=require('node:assert/strict');
const scripts=[...readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const map=new Map(),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(d){this.modal=d}},doc={getElementById:()=>app,querySelector:()=>null,createElement:()=>({innerHTML:''})};
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true});
vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1].replace('menu();})();','globalThis.test={roundFacts,roundFactsHTML,deckCoverage,deckCoverageHTML};menu();})();'),ctx);
const t=ctx.test;
let matches=0, byKO=0, byRatio=0, ties=0;
for(let seed=1;seed<=500;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed);
 E.ai(g.teams[0],null,1,seed*71); E.ai(g.teams[1],null,1,seed*73);
 const out=E.battle(g.teams,seed,true),before=JSON.stringify(out),f=t.roundFacts(out);
 for(let side=0;side<2;side++){
  const u=out.frames.at(-1).units.filter(u=>u.side===side);
  assert.equal(f.hp[side].left,u.reduce((a,b)=>a+b.hp,0)); assert.equal(f.hp[side].live,out.live[side]);
  assert(t.roundFactsHTML(out,side).includes(f.reason));
 }
 if(out.win<0){ties++;assert(f.reason.includes('Empate'))}
 else if(out.live[1-out.win]===0&&out.live[out.win]>0){byKO++;assert(f.reason.includes('KO total'))}
 else {byRatio++; assert(f.hp[out.win].left/f.hp[out.win].max>f.hp[1-out.win].left/f.hp[1-out.win].max);assert(f.reason.includes('proporción'))}
 if(f.first!==null)assert(out.frames.find(x=>x.t===f.first).units.some(x=>x.hp===0));
 assert.equal(JSON.stringify(out),before);matches++;
}
for(const hero of E.heroes)for(const deck of Object.values(E.decks)){
 const v=t.deckCoverage(hero,deck);assert.equal(v.front+v.range,6);
 assert.equal(v.heal,[hero,...deck].filter(n=>['Gardevoir','Sylveon'].includes(n)).length);
 assert(t.deckCoverageHTML(hero,deck).includes('no da bonificaciones'));
}
console.log('PASS', {matches,byKO,byRatio,ties,deckCases:12});

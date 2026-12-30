const {readFileSync}=require('fs'), E=require('./engine.js'), vm=require('vm'), assert=require('node:assert/strict');
assert.equal(require('crypto').createHash('sha256').update(JSON.stringify(E.academyLessons.slice(0,3))).digest('hex'),'867476cbb2f06a85649e52901411c3f0be9904b14011df5558347ae25bd2e5cc');
assert.equal(E.academyLessons.length,6);
let examples=[];
for(let i=3;i<6;i++){
 let l=E.academyLessons[i], counts=[];
 for(let j=0;j<2;j++){
  let t=E.academyBattle(i,j),wins=0,losses=0;
  for(let k=0;k<512;k++){let r=E.battle(t.teams,(Math.imul(k+8000,0x9e3779b1)^0x6789027b)>>>0,false);wins+=r.win===0;losses+=r.win===1}
  assert.equal(t.out.win,j===l.correct?0:1);assert(j===l.correct?wins>=410:losses>=410);
  const coords=new Set(t.teams[0].team.map(u=>u.x+','+u.y));assert.equal(coords.size,t.teams[0].team.length);
  counts.push({wins,losses});
 }
 let costs=l.choices.map(c=>c.team.reduce((n,u)=>n+E.units[u.name].cost*(u.star+1),0));assert.equal(costs[0],costs[1]);
 examples.push({title:l.title,counts});
}
const scripts=[...readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const map=new Map([['pokemini-academy-v50','[0,1,2]']]),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(d){this.modal=d}},doc={getElementById:()=>app,querySelector:()=>null,createElement:()=>({innerHTML:''})};
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true,matchMedia:()=>({matches:true})});
vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1].replace('menu();})();','globalThis.test={academyPage,academyEnemy,academyChoose,academyResultPanel,academyComparison,restoreAcademyGame,select:i=>academyIndex=i,setScratch:(i,j)=>{const a=E.academyBattle(i,j);g={academy:{index:i,choice:j},last:a.out}},done:()=>academyDone};menu();})();'),ctx);
const t=ctx.test;assert(app.innerHTML.includes('3/6'));t.select(3);t.academyPage();assert(app.innerHTML.includes('3/6'));assert(app.innerHTML.includes('Mamoswine delante'));
for(const l of E.academyLessons){assert.deepEqual(JSON.parse(JSON.stringify(t.academyEnemy(l.enemy))),l.enemy.map(u=>({...u,x:4-u.x,y:2-u.y})));}
const original=JSON.stringify([...map].filter(([k])=>k!=='pokemini-academy-v50'));
for(let i=3;i<6;i++){
 const l=E.academyLessons[i];
 t.setScratch(i,1-l.correct);let html=t.academyResultPanel();assert(html.includes('Otra estrategia funciona mejor'));assert(html.includes('Victoria')&&html.includes('Derrota'));assert(!JSON.parse(map.get('pokemini-academy-v50')).includes(i));
 t.setScratch(i,l.correct);html=t.academyResultPanel();assert(html.includes('¡Bien!'));assert(html.includes('Probar la otra formación'));assert(JSON.parse(map.get('pokemini-academy-v50')).includes(i));
 t.academyResultPanel();assert.equal(JSON.parse(map.get('pokemini-academy-v50')).filter(n=>n===i).length,1);
}
assert.deepEqual(JSON.parse(map.get('pokemini-academy-v50')),[0,1,2,3,4,5]);assert.equal(JSON.stringify([...map].filter(([k])=>k!=='pokemini-academy-v50')),original);
console.log('PASS 3072 independent holdout simulations, same-cost options; prior 3 marks retained; wrong/correct/replay saves isolated',JSON.stringify(examples));

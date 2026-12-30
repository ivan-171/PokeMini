const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),E=require('./engine.js');
const html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const map=new Map(),app={innerHTML:'',addEventListener(n,f){this[n]=f},append(d){this.modal=d}},doc={getElementById:()=>app,querySelector:()=>null,createElement:()=>({innerHTML:''})};
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true});
vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1].replace('menu();})();','globalThis.test={scoutSnapshot,tacticalLine,board,getSelected:()=>selected,setSelected:n=>{selected=n}};menu();})();'),ctx);
const t=ctx.test;let cnt=0;
for(const n of Object.keys(E.units))for(let y=3;y<6;y++)for(let x=0;x<5;x++){
 t.setSelected(n);const d=E.units[n],count=Array.from({length:30},(_,i)=>({x:i%5,y:Math.floor(i/5)})).filter(c=>Math.abs(x-c.x)+Math.abs(y-c.y)>0&&Math.abs(x-c.x)+Math.abs(y-c.y)<=d.range).length;
 assert.equal((t.board([{name:n,x,y,star:1}],true).match(/ inReach/g)||[]).length,count);
 assert(t.tacticalLine({team:[{name:n,star:1}]}).includes((d.hp+5)+' PS · '+(d.atk+1)+' daño'));cnt++;
}
for(let s=1;s<=60;s++){
 const g=E.fresh('Lucario','Gardevoir',s,E.decks.assault,E.decks.control);
 for(let p of g.teams){E.ai(p,null,1,s)}
 assert.equal(t.scoutSnapshot(g),null);
 E.settle(g,E.battle(g.teams,s,true));
 assert.equal(t.scoutSnapshot(g),null);
 if(g.winner!==null)continue;E.nextRound(g);
 for(let a=0;a<2;a++){
 g.active=a;let seen=g.last.frames[0].units.filter(u=>u.side===1-a);
 const expected=seen.map(u=>({name:u.name,star:u.star,x:a===0?u.x:4-u.x,y:a===0?u.y:5-u.y}));
 assert.deepEqual(JSON.parse(JSON.stringify(t.scoutSnapshot(g))),expected);
 // Secret formation changes must not affect preview.
 const orig=E.clone(g.teams[1-a].team);g.teams[1-a].team=[{name:'Umbreon',x:0,y:0,star:2}];assert.deepEqual(JSON.parse(JSON.stringify(t.scoutSnapshot(g))),expected);g.teams[1-a].team=orig;
 }
}
console.log('PASS',cnt,'range/upgrade layouts; 120 scout perspectives, no revealed current team, no first-round scouting');

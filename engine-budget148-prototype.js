(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.Engine=v})(globalThis,()=>{
const units={
Lucario:{id:448,cost:0,hp:30,atk:5,range:1,rate:2,role:'Capitán · luchador',power:'Esfera aural',desc:'Cada tres golpes, 6 de daño adicional al objetivo.'},
Gardevoir:{id:282,cost:0,hp:27,atk:3,range:3,rate:2,role:'Capitana · apoyo',power:'Pulso sanador',desc:'Cada tres ataques, cura 5 PS al aliado más herido.'},
Swampert:{id:260,cost:0,hp:40,atk:4,range:1,rate:3,role:'Capitán · tanque',power:'Terremoto',desc:'Cada tres ataques, causa 5 de daño a enemigos adyacentes.'},
Scyther:{id:123,cost:3,hp:17,atk:3,range:1,rate:1,role:'Asalto',power:'Tajo doble',desc:'Ataca más rápido; cada cuarto golpe inflige 3 extra.'},
Snorlax:{id:143,cost:4,hp:37,atk:4,range:1,rate:3,role:'Tanque',power:'Descanso',desc:'Cada dos ataques, recupera 6 PS.'},
Greninja:{id:658,cost:3,hp:15,atk:4,range:3,rate:2,role:'Tirador',power:'Shuriken',desc:'Cada tercer ataque, alcanza también a un segundo rival.'},
Ampharos:{id:181,cost:3,hp:19,atk:4,range:3,rate:3,role:'Control',power:'Onda trueno',desc:'Cada segundo ataque retrasa un turno al objetivo.'},
Mamoswine:{id:473,cost:4,hp:31,atk:5,range:1,rate:3,role:'Embestida',power:'Colmillo hielo',desc:'El primer golpe causa 7 extra y retrasa al objetivo.'},
Sylveon:{id:700,cost:3,hp:18,atk:3,range:2,rate:2,role:'Apoyo',power:'Deseo',desc:'Cada dos ataques cura 5 PS al aliado más herido.'},
Breloom:{id:286,cost:2,hp:15,atk:4,range:1,rate:2,role:'Luchador',power:'Espora',desc:'Cada tercer ataque retrasa un turno al objetivo.'},
Magneton:{id:82,cost:2,hp:13,atk:3,range:3,rate:2,role:'Tirador',power:'Chispa',desc:'Cada tercer ataque asesta 3 de daño extra.'},
Absol:{id:359,cost:3,hp:14,atk:5,range:1,rate:2,role:'Asesino',power:'Golpe bajo',desc:'Primer ataque: 8 extra y aprovecha la primera apertura.'},
 Arcanine:{id:59,cost:3,hp:22,atk:4,range:2,rate:2,role:'Fuego',power:'Lanzallamas',desc:'Cada tres ataques, causa 3 de daño adicional.'},
 Crobat:{id:169,cost:3,hp:15,atk:2,range:2,rate:1,role:'Veloz',power:'Tajo aéreo',desc:'Ataca en cada pulso y cada tercer ataque causa 3 extra.'},
 Lapras:{id:131,cost:4,hp:30,atk:4,range:2,rate:2,role:'Control',power:'Rayo hielo',desc:'Cada tres ataques, causa 3 extra y retrasa un turno al objetivo.'},
 Umbreon:{id:197,cost:3,hp:25,atk:3,range:1,rate:2,role:'Defensa',power:'Luz lunar',desc:'Cada tres ataques recupera 4 PS propios.'},

};
const heroes=Object.keys(units).filter(n=>!units[n].cost), minis=Object.keys(units).filter(n=>units[n].cost);
const clone=o=>JSON.parse(JSON.stringify(o));function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function offer(seed,deck=minis){let r=rng(seed),list=[...deck];for(let i=list.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list.slice(0,4)}
const BALANCE='stars-v2',CURRENT_BALANCE='roster-v3',BUDGET_BALANCE='budget-captains-v1',maxEnergy=12;
const ROSTER_V3=Object.freeze({"Breloom":{"hp":18},"Ampharos":{"atk":5},"Umbreon":{"hp":27}});
const modernVersion=v=>v===BALANCE||v===CURRENT_BALANCE;
const upgradedRules=p=>modernVersion(p?.balanceVersion);
function unitDefinition(n,p=null){const d=units[n],v=p?.balanceVersion===CURRENT_BALANCE?ROSTER_V3[n]:null;return p?.balanceVersion===BUDGET_BALANCE&&n==='Swampert'?{...d,hp:44}:v?{...d,...v}:d;}

function starBonus(p){return upgradedRules(p)?{hp:8,atk:2}:{hp:5,atk:1}}
function unitStats(n,star=0,p=null){const d=unitDefinition(n,p),b=starBonus(p);return {hp:d.hp+star*b.hp,atk:d.atk+star*b.atk,range:d.range,rate:d.rate}}
const price=(p,n)=>upgradedRules(p)&&p.team.some(x=>x.name===n)?1:units[n].cost;
// Only explicit NEW matches get the new economy. Old slots and ongoing seasons
// without the version marker remain fully legacy, including future rounds.
function enableBalance(g,version=BALANCE){
 if(!g||!modernVersion(version)||g.balanceVersion||g.round!==1||g.history?.length||g.matchType==='budget'||g.daily||g.academy||g.teams.some(p=>p.team.length!==1||p.energy!==6||p.rerolls!==0))return g;
 g.balanceVersion=version;g.teams.forEach(p=>p.balanceVersion=version);return g;
}
function validDeck(deck){return Array.isArray(deck)&&deck.length===5&&new Set(deck).size===5&&deck.every(n=>minis.includes(n))}
const decks={balanced:['Snorlax','Greninja','Ampharos','Breloom','Magneton'],assault:['Scyther','Absol','Mamoswine','Breloom','Greninja'],control:['Mamoswine','Ampharos','Sylveon','Magneton','Snorlax'],elemental:['Arcanine','Crobat','Lapras','Umbreon','Magneton']};
function side(hero,seed,deck){let d=validDeck(deck)?[...deck]:null;return {hero,energy:6,team:[{name:hero,star:0,x:2,y:1}],offers:offer(seed,d||minis),rerolls:0,seed,...(d?{deck:d}:{})}}
function fresh(a,b,seed,deckA,deckB){return {round:1,score:[0,0],seed,teams:[side(a,seed,deckA),side(b,seed,deckB)],phase:'prep',mode:'ai',difficulty:1,active:0,winner:null,last:null,history:[]}}
function canBuy(p,n){let u=p.team.find(x=>x.name===n);return minis.includes(n)&&p.offers.includes(n)&&p.energy>=price(p,n)&&(!u?p.team.length<6:u.star<2)}
function buy(p,n){if(!canBuy(p,n))return false;let u=p.team.find(x=>x.name===n);p.energy-=price(p,n);p.offers=p.offers.filter(x=>x!==n);if(u){u.star++;return true}let cells=[];for(let y of [0,1,2])for(let x of [2,1,3,0,4])if(!p.team.some(t=>t.x===x&&t.y===y))cells.push({x,y});let ranged=units[n].range>1;let candidates=cells.sort((a,b)=>(ranged?b.y-a.y:a.y-b.y)||Math.abs(a.x-2)-Math.abs(b.x-2));p.team.push({name:n,star:0,...candidates[0]});return true}
function move(p,n,x,y){if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>4||y<0||y>2)return false;let a=p.team.find(t=>t.name===n);if(!a)return false;let b=p.team.find(t=>t.x===x&&t.y===y);if(b){b.x=a.x;b.y=a.y}a.x=x;a.y=y;return true}
function reroll(p){if(p.rerolls>=2||p.energy<1)return false;p.energy--;p.rerolls++;p.offers=offer((p.seed+Math.imul(p.rerolls,137))>>>0,p.deck||minis);return true}
function nextRound(g){if(!g||g.winner!==null||g.phase!=='result')return false;g.round++;g.active=0;g.phase='prep';if(g.matchType==='budget'&&!g.cup){g.teams.forEach(refreshBudget);return true}for(let p of g.teams){p.energy=Math.min(maxEnergy,p.energy+6);p.seed=(g.seed+Math.imul(g.round,83492791))>>>0;p.offers=offer(p.seed,p.deck||minis);p.rerolls=0}return true}
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const coords=(x,y,s)=>s===0?{x,y:3+y}:{x:4-x,y:2-y}; // front row y=0, center territory mirrored
function battle(teams,seed,record=true){let r=rng(seed),a=[];for(let s=0;s<2;s++)for(let u of teams[s].team){let d=unitStats(u.name,u.star,teams[s]);a.push({...u,...coords(u.x,u.y,s),side:s,uid:s+u.name,hp:d.hp,max:d.hp,atk:d.atk,cd:0,hits:0,priority:r()})}
const frames=[], log=[];function snap(t,events){if(record)frames.push({t,units:a.map(({uid,name,side,x,y,hp,max,star})=>({uid,name,side,x,y,hp:Math.max(0,hp),max,star})),events})}
function evt(events,type,u,v,n,label){events.push({type,from:u.uid,to:v.uid,n,label});if(record&&label)log.push({t,txt:u.name+' · '+label})}
let t=0;snap(t,[]);let end=null;
for(t=1;t<=44;t++){let events=[],alive=a.filter(u=>u.hp>0),damage={},heals={},stuns={},moves=[];
if(!alive.some(u=>u.side===0)||!alive.some(u=>u.side===1))break;
for(let u of alive){let d=units[u.name],enemy=alive.filter(v=>v.side!==u.side).sort((v,w)=>dist(u,v)-dist(u,w)||v.hp-w.hp||v.priority-w.priority);let target=enemy[0];if(u.cd>0){u.cd--;continue}if(!target)continue;
if(dist(u,target)>d.range){let opts=[[u.x,u.y+1],[u.x,u.y-1],[u.x+1,u.y],[u.x-1,u.y]].filter(([x,y])=>x>=0&&x<5&&y>=0&&y<6&&!alive.some(v=>v.x===x&&v.y===y)).map(([x,y])=>({x,y})).sort((v,w)=>dist(v,target)-dist(w,target)||(u.side===0?v.x-w.x:w.x-v.x)||(u.side===0?v.y-w.y:w.y-v.y));if(opts.length&&dist(opts[0],target)<dist(u,target))moves.push({u,...opts[0]});else if(opts.length&&t%2===0)moves.push({u,...opts[0]});continue}
u.hits++;u.cd=d.rate-1;let hit=u.atk, label='';
if(u.name==='Lucario'&&u.hits%3===0){hit+=6;label=d.power}
if(u.name==='Scyther'&&u.hits%4===0){hit+=3;label=d.power}
if(u.name==='Magneton'&&u.hits%3===0){hit+=3;label=d.power}
if(u.name==='Mamoswine'&&u.hits===1){hit+=7;stuns[target.uid]=1;label=d.power}
if(u.name==='Absol'&&u.hits===1){hit+=8;label=d.power}
if(u.name==='Arcanine'&&u.hits%3===0){hit+=3;label=d.power}
if(u.name==='Crobat'&&u.hits%3===0){hit+=3;label=d.power}
if(u.name==='Lapras'&&u.hits%3===0){hit+=3;stuns[target.uid]=1;label=d.power}
if(u.name==='Umbreon'&&u.hits%3===0){heals[u.uid]=(heals[u.uid]||0)+4;evt(events,'heal',u,u,4,d.power)}
if((u.name==='Ampharos'&&u.hits%2===0)||(u.name==='Breloom'&&u.hits%3===0)){stuns[target.uid]=1;label=d.power}
if(u.name==='Greninja'&&u.hits%3===0&&enemy[1]){let v=enemy[1];damage[v.uid]=(damage[v.uid]||0)+u.atk;evt(events,'hit',u,v,u.atk,d.power)}
if(u.name==='Swampert'&&u.hits%3===0){for(let v of enemy.filter(v=>dist(u,v)<=1)){damage[v.uid]=(damage[v.uid]||0)+5;evt(events,'hit',u,v,5,d.power)}}
if((u.name==='Gardevoir'&&(teams[u.side].balanceVersion===BUDGET_BALANCE?(u.hits%2===0):u.hits%3===0))||(u.name==='Sylveon'&&u.hits%2===0)||(u.name==='Snorlax'&&u.hits%2===0)){let v=u.name==='Snorlax'?u:alive.filter(v=>v.side===u.side).sort((v,w)=>(w.max-w.hp)-(v.max-v.hp))[0];let h=u.name==='Gardevoir'?(teams[u.side].balanceVersion===BUDGET_BALANCE?(u.hits===2?4:5):5):u.name==='Sylveon'?5:6;heals[v.uid]=(heals[v.uid]||0)+h;evt(events,'heal',u,v,h,d.power)}
damage[target.uid]=(damage[target.uid]||0)+hit;evt(events,'hit',u,target,hit,label);
}
for(let u of alive){u.hp=Math.min(u.max,u.hp+(heals[u.uid]||0)-(damage[u.uid]||0));u.cd+=stuns[u.uid]||0}
let claimed=new Set();for(let m of moves.sort((v,w)=>v.u.priority-w.u.priority)){let k=m.x+','+m.y;if(m.u.hp>0&&!claimed.has(k)){claimed.add(k);m.u.x=m.x;m.u.y=m.y}}
snap(t,events);if([0,1].some(s=>!a.some(u=>u.side===s&&u.hp>0)))break
}
let tally=[0,1].map(s=>a.filter(u=>u.side===s).reduce((sum,u)=>sum+Math.max(0,u.hp),0));
let live=[0,1].map(s=>a.filter(u=>u.side===s&&u.hp>0).length);
let ratio=[0,1].map(s=>tally[s]/a.filter(u=>u.side===s).reduce((sum,u)=>sum+u.max,0));
let win=live[0]&&!live[1]?0:live[1]&&!live[0]?1:ratio[0]>ratio[1]?0:ratio[1]>ratio[0]?1:-1;
return {win,frames,ticks:Math.min(t,44),live,ratio,log:log.slice(-30)}
}


// Presentation descriptions only: never used to calculate combat.
const fxProfiles={
 Lucario:{basic:['punch','#a9d8ff','Golpe de lucha'],special:['aura','#45d8ff','Esfera Aural']},
 Gardevoir:{basic:['psychic','#f9a2ff','Pulso psíquico'],special:['healPulse','#a2ffb7','Pulso Cura']},
 Swampert:{basic:['mud','#d6ae6e','Golpe terrestre'],special:['quake','#f1bd76','Terremoto']},
 Scyther:{basic:['slash','#e4ffe5','Corte'],special:['doubleSlash','#9cfe8e','Tajo doble']},
 Snorlax:{basic:['punch','#ffdeae','Placaje'],special:['rest','#b7edff','Descanso']},
 Greninja:{basic:['water','#62caff','Agua'],special:['shuriken','#75e9ff','Shuriken de Agua']},
 Ampharos:{basic:['electric','#ffe96c','Descarga'],special:['thunderWave','#fff476','Onda Trueno']},
 Mamoswine:{basic:['mud','#dab47e','Embestida'],special:['iceFang','#a3eaff','Colmillo Hielo']},
 Sylveon:{basic:['fairy','#ffb9e8','Pulso de hada'],special:['wish','#ffd3f1','Deseo']},
 Breloom:{basic:['punch','#f0d9a1','Golpe de lucha'],special:['spore','#c9ed97','Espora']},
 Magneton:{basic:['electric','#ffe370','Descarga'],special:['spark','#fff8b6','Chispa']},
 Absol:{basic:['shadowSlash','#c0a3ff','Corte oscuro'],special:['suckerPunch','#d3a6ff','Golpe Bajo']},
 Arcanine:{basic:['fire','#ffb46a','Ascuas'],special:['flame','#ffb05a','Lanzallamas']},
 Crobat:{basic:['wing','#a7d9f9','Ataque ala'],special:['airSlash','#b6f2ff','Tajo aéreo']},
 Lapras:{basic:['water','#62caff','Agua'],special:['iceBeam','#a6eeff','Rayo Hielo']},
 Umbreon:{basic:['shadowSlash','#c0a3ff','Golpe oscuro'],special:['moonHeal','#b6eeff','Luz Lunar']}

};
function moveStyle(c){
 const p=fxProfiles[c.name];const special=Array.isArray(c.labels)&&c.labels.length>0;
 const row=p?(special?p.special:p.basic):['punch','#fff0d4','Golpe'];
 return {key:row[0],color:row[1],label:row[2],special};
}
function combatCues(frame){
 const byId=new Map(frame.units.map(u=>[u.uid,u])), grouped=new Map();
 for(const e of frame.events||[]){
  const from=byId.get(e.from),to=byId.get(e.to);
  if(!from||!to||!Number.isFinite(e.n)||!['hit','heal'].includes(e.type))continue;
  const key=e.from+'|'+e.to+'|'+e.type;
  if(!grouped.has(key))grouped.set(key,{from:from.uid,to:to.uid,name:from.name,target:to.name,side:from.side,targetSide:to.side,type:e.type,n:0,labels:[],x1:from.x,y1:from.y,x2:to.x,y2:to.y,ko:to.hp===0,range:units[from.name].range});
  const c=grouped.get(key);c.n+=e.n;if(e.label&&!c.labels.includes(e.label))c.labels.push(e.label);
 }
 return [...grouped.values()];
}
// A tick is simultaneous in battle(). For replay, stage its attacks using the
// pre-tick snapshot, then reveal real final HP/positions in a separate phase.
// Pure read-only projection; compatible with saved combat frames.
function battleScene(frames,index){
 const f=frames[index],prev=frames[index-1],before=prev||f;
 const prior=new Map(before.units.map(u=>[u.uid,u]));
 const events=(f.events||[]).filter(e=>prior.get(e.from)?.hp>0&&prior.get(e.to)?.hp>0);
 const cues=combatCues({...f,events}).map(c=>{
  const a=prior.get(c.from),b=prior.get(c.to);
  return {...c,x1:a.x,y1:a.y,x2:b.x,y2:b.y};
 });
 const casualties=prev?f.units.filter(u=>u.hp===0&&prior.get(u.uid)?.hp>0):[];
 return {before:before.units,after:f.units,events,cues,casualties};
}
// Playback only: group simultaneous targets of a single move, without changing battle frames.
// Read-only post-round analytics. All attack/healing values are the nominal engine events.
function battleReport(out){
 const frames=out?.frames;if(!Array.isArray(frames)||!frames.length)return null;
 const first=frames[0],last=frames.at(-1),stats=new Map();
 for(const u of first.units||[])stats.set(u.uid,{uid:u.uid,name:u.name,side:u.side,star:u.star||0,max:u.max,hp:u.hp,damage:0,received:0,heals:0,receivedHeal:0,actions:0,specials:0});
 for(const f of frames){
  const moves=new Set(),powers=new Set();
  for(const e of combatCues(f)){
   const a=stats.get(e.from),b=stats.get(e.to);if(!a||!b)continue;
   if(e.type==='hit'){a.damage+=e.n;b.received+=e.n}
   if(e.type==='heal'){a.heals+=e.n;b.receivedHeal+=e.n}
   const key=e.from+'|'+moveStyle(e).key+'|'+e.type;
   if(!moves.has(key)){a.actions++;moves.add(key)}
   if(moveStyle(e).special&&!powers.has(key)){a.specials++;powers.add(key)}
  }
 }
 for(const u of last.units||[]){const x=stats.get(u.uid);if(x)x.hp=u.hp}
 return [0,1].map(side=>{
  let members=[...stats.values()].filter(u=>u.side===side).sort((a,b)=>(units[a.name].cost>0)-(units[b.name].cost>0)||(b.damage+b.heals-a.damage-a.heals)||a.name.localeCompare(b.name));
  return {members,damage:members.reduce((n,u)=>n+u.damage,0),heals:members.reduce((n,u)=>n+u.heals,0),survivors:members.filter(u=>u.hp>0).length};
 });
}
function playbackPlan(cues,clear=true,delay=760){
 if(!clear||delay<=250||cues.length<2)return [{indices:cues.map((_,i)=>i),ms:delay}];
 const byMove=new Map();
 cues.forEach((c,i)=>{const key=c.from+'|'+moveStyle(c).key+'|'+c.type;
  if(!byMove.has(key))byMove.set(key,[]);byMove.get(key).push(i);
 });
 const groups=[...byMove.values()];
 // Long enough to read an individual effect; large battles remain bounded by 3x.
 const ms=groups.length===1?delay:Math.max(delay===1400?620:400,Math.round(delay/groups.length));
 return groups.map(indices=>({indices,ms}));
}
// The same simultaneous turn can be presented as one real-time impact or
// smaller groups. If HP could reach zero, all actions involving that unit
// must share a group; otherwise a sequential replay would show a false KO
// (or a dead actor still launching an attack).
function presentationPlan(scene,clear=true,delay=600){
 const plan=playbackPlan(scene.cues,clear,delay);
 if(plan.length<2)return plan;
 const parent=plan.map((_,i)=>i);
 const root=i=>{while(parent[i]!==i)i=parent[i];return i};
 const join=(a,b)=>{a=root(a);b=root(b);if(a!==b)parent[Math.max(a,b)]=Math.min(a,b)};
 for(const u of scene.before){
  if(u.hp<=0)continue;
  const damage=scene.cues.reduce((n,c)=>n+(c.to===u.uid&&c.type==='hit'?c.n:0),0);
  if(damage<u.hp)continue;
  const groups=plan.map((x,j)=>x.indices.some(i=>scene.cues[i].from===u.uid||scene.cues[i].to===u.uid)?j:-1).filter(j=>j>=0);
  for(let j=1;j<groups.length;j++)join(groups[0],groups[j]);
 }
 const batches=new Map();
 plan.forEach((g,i)=>{const k=root(i);if(!batches.has(k))batches.set(k,[]);batches.get(k).push(...g.indices)});
 const ms=batches.size===1?delay:Math.max(delay>=1200?620:400,Math.round(delay/batches.size));
 return [...batches.values()].map(indices=>({indices:indices.sort((a,b)=>a-b),ms}));
}
function projectedVitals(scene,indices){
 const changes=new Map();
 for(const i of indices){const c=scene.cues[i];if(c)changes.set(c.to,(changes.get(c.to)||0)+(c.type==='heal'?c.n:-c.n))}
 return scene.before.map(u=>({...u,hp:Math.max(0,Math.min(u.max,u.hp+(changes.get(u.uid)||0)))}));
}
// UI replay cursor: a settled turn never plays again on Continue.
function resumeReplayCursor(frame,slice,count,last){
 if(slice<0||slice>=count){
  return frame<last?{frame:frame+1,slice:0,playing:true}:{frame,slice:-1,playing:false};
 }
 return {frame,slice,playing:true};
}
// Difficulties use the same crystals, units, and shop rules as the player.
// Normal is a readable opponent; Hard evaluates legal possibilities against
// invented first-turn opponents or last round's revealed team only.
function arrangeTeam(p){
 const formation=p.team.slice().sort((a,b)=>units[a.name].range-units[b.name].range||unitDefinition(b.name,p).hp-unitDefinition(a.name,p).hp);
 const slots=[[2,0],[1,0],[3,0],[0,0],[4,0],[2,1],[1,1],[3,1],[2,2],[0,1],[4,1]];
 for(let u of formation){let available=slots.filter(([x,y])=>!formation.slice(0,formation.indexOf(u)).some(v=>v.x===x&&v.y===y));let [x,y]=available.sort((a,b)=>{let s=v=>units[u.name].range>1?(2-v[1])*10+Math.abs(v[0]-2):v[1]*10+Math.abs(v[0]-2);return s(a)-s(b)})[0];move(p,u.name,x,y)}
 return p;
}
// Optional player-only arrangement: put the toughest melee units in front and
// ranged allies one row behind so they acquire targets sooner. This uses only
// visible own roster and stars. Legacy modes and opponents keep arrangeTeam.
function playerFormation(p){
 if(!upgradedRules(p))return arrangeTeam(p);
 const hp=(a,b)=>unitStats(b.name,b.star,p).hp-unitStats(a.name,a.star,p).hp;
 const melee=p.team.filter(u=>units[u.name].range===1).sort(hp);
 const ranged=p.team.filter(u=>units[u.name].range>1).sort((a,b)=>units[a.name].range-units[b.name].range||hp(a,b));
 const front=[[2,0],[1,0],[3,0],[0,0],[4,0],[2,1]],middle=[[2,1],[1,1],[3,1],[0,1],[4,1],[2,2]];
 if(melee.length+ranged.length>6)return arrangeTeam(p);
 for(const [team,slots] of [[melee,front],[ranged,middle]])team.forEach((u,i)=>{[u.x,u.y]=slots[i]});
 return p;
}
function cpuBuy(p,seed,jitter,rerolls,flavor=0,limit=8){
 const rnd=rng(seed);let attempts=0,bought=0;
 while(attempts++<8&&bought<limit){let opts=p.offers.filter(n=>canBuy(p,n));if(!opts.length){if(p.rerolls<rerolls&&p.energy>=3&&reroll(p))continue;break}
 let score=n=>{let u=unitDefinition(n,p),already=p.team.find(x=>x.name===n),ranged=p.team.filter(x=>units[x.name].range>1).length,tanks=p.team.filter(x=>unitDefinition(x.name,p).hp>=28).length;
  let extra=flavor===1?(u.range>1?1.2:0)+(n==='Greninja'||n==='Magneton'?1:0):flavor===2?(n==='Sylveon'||n==='Snorlax'?1.5:0):0;
  return (u.hp*.17+u.atk*2+(u.range>1?2:0))/u.cost+(already?.25:1)+(u.range>1&&!ranged?2:0)+(u.hp>=28&&!tanks?1.8:0)+extra+rnd()*jitter
 };
 let choices=opts.map(n=>[n,score(n)]).sort((a,b)=>b[1]-a[1]);if(buy(p,choices[0][0]))bought++;
 }return p;
}
function proposedOpponents(op,seed,version){
 let samples=[],r=rng(seed^0x26ac0d7b),deckNames=Object.keys(decks);
 for(let i=0;i<3;i++){
  const deck=decks[deckNames[i]],v=op?.team?.length?{hero:op.team[0].name,energy:6,team:clone(op.team),offers:offer((seed+i*3817)>>>0),rerolls:0,seed:(seed+i*881)>>>0}:side(heroes[(seed+i)%heroes.length],(seed+i*3817)>>>0,deck);
  // Guess future purchases from the public pool, never inspect the player's
  // hidden shop, deck, upgrades or current placement.
  if(modernVersion(version))v.balanceVersion=version;
  cpuBuy(v,(seed+Math.imul(i+1,33179))>>>0,2,1,i%3);
  arrangeTeam(v);
  if(i===2&&v.team.length){const u=v.team[Math.floor(r()*v.team.length)];move(v,u.name,Math.floor(r()*5),Math.floor(r()*3))}
  samples.push(v);
 }return samples;
}
function hardAI(p,op,seed,search=3){
 const scenarios=proposedOpponents(op,seed,p.balanceVersion),r=rng(seed^0x6a764f2d);
 const metric=q=>{const values=scenarios.map((v,i)=>{let out=battle([v,q],(seed+Math.imul(i+1,99173))>>>0,false);return out.ratio[1]-out.ratio[0]+(out.win===1?.4:out.win===0?-.4:0)});return .8*values.reduce((a,b)=>a+b,0)/values.length+.2*Math.min(...values)};
 let best=null,high=-Infinity;
 for(let i=0;i<search;i++){
  let candidate=clone(p);cpuBuy(candidate,(seed+Math.imul(i+1,17389))>>>0,i<4?2:4,2,i%3);arrangeTeam(candidate);
  if(i>=3&&candidate.team.length){const u=candidate.team[Math.floor(r()*candidate.team.length)];move(candidate,u.name,Math.floor(r()*5),u.y)}
  const score=metric(candidate);if(score>high){high=score;best=candidate}
 }
 if(best)Object.assign(p,best);
 return p;
}
function ai(p,op,level,seed){
 if(level===2){hardAI(p,op,seed);return;}
 const rnd=rng(seed),modern=upgradedRules(p);
 if(modern&&level===1)cpuBuy(p,seed,9,0,0,3);
 else cpuBuy(p,seed,level===0?13:11,0,0,level===0&&p.team.length===1&&rnd()<.5?1:p.energy>=10?3:2);
 if(level===0){for(let u of [...p.team])move(p,u.name,Math.floor(rnd()*5),Math.floor(rnd()*3));return}
 if(rnd()<(modern?.4:.18))arrangeTeam(p);
}
function coachReason(p,n){
 const u=unitDefinition(n,p),existing=p.team.some(t=>t.name===n);
 if(existing){const b=starBonus(p);return 'Una estrella suma '+b.hp+' PS y '+b.atk+' de daño'+(upgradedRules(p)?' por 1 cristal.':'.')}
 if(u.range===1&&u.hp>=28)return 'Un tanque aguanta los golpes delante.';
 if(u.range>1)return 'Colócalo detrás de un luchador o tanque.';
 return 'Amplía el equipo: más objetivos para el rival.';
}
const COACH_WEIGHTS={hp:.28,dps:3,front:3,back:1,reserve:.5,special:1.2};
const coachExtras={Lucario:1.4,Gardevoir:2,Swampert:1.6,Scyther:1,Snorlax:2.4,Greninja:1.5,Ampharos:1.5,Mamoswine:1.2,Sylveon:2,Breloom:1,Magneton:1.5,Absol:1.3,Arcanine:1.4,Crobat:1.4,Lapras:1.8,Umbreon:1.6};
function coachValue(p,w){
 let v=0,front=0,back=0;
 for(let u of p.team){const d=unitStats(u.name,u.star,p);v+=d.hp*w.hp+d.atk/d.rate*w.dps+(coachExtras[u.name]||0)*w.special+(d.range>1?1.5:0);if(d.range===1)front++;else back++;}
 return v+(front?Math.min(front,2)*w.front: -w.front*2)+(back?Math.min(back,2)*w.back: -w.back)+p.energy*w.reserve;
}
function coachPlan(p,w=COACH_WEIGHTS){
 let best={score:coachValue(p,w),path:[],energy:p.energy};
 // 4 visible offers, 16 subsets; order identical in value, so choose the first
 // useful action from best legal path, no prediction of hidden rolls.
 function visit(q,path,start){
  const s=coachValue(q,w);
  if(s>best.score+1e-8||Math.abs(s-best.score)<=1e-8&&q.energy>best.energy)best={score:s,path:[...path],energy:q.energy};
  // Visit offers by original position to enumerate each subset once.
  for(let i=start;i<p.offers.length;i++){let n=p.offers[i];if(canBuy(q,n)){let x=clone(q);buy(x,n);visit(x,[...path,n],i+1)}}
 }
 visit(p,[],0);
 // A legal offer always has positive value for practical weights, but avoid
 // accidentally recommending an empty plan when player still can buy.
 if(!best.path.length){const n=p.offers.find(n=>canBuy(p,n));return n?[n]:[]}
 return best.path.sort((a,b)=>{let existing=n=>p.team.some(t=>t.name===n),v=n=>{let x=clone(p);buy(x,n);return coachValue(x,w)-coachValue(p,w)};
  return v(b)-v(a)||price(p,a)-price(p,b)||p.offers.indexOf(a)-p.offers.indexOf(b);
 });
}

function tacticalAdvice(p){
 let opts=p.offers.filter(n=>canBuy(p,n));if(!opts.length)return {name:null,reason:p.energy<2?'Guarda cristales para la próxima ronda.':'Renueva la tienda o prepara tu formación.'};
 if(upgradedRules(p)){
  const plan=coachPlan(p),n=plan[0]||opts[0],cost=plan.reduce((sum,key)=>sum+price(p,key),0);
  return {name:n,reason:coachReason(p,n),plan,cost,remaining:p.energy-cost};
 }
 let seed=(p.seed^Math.imul(p.energy+1,81239)^Math.imul(p.team.length+1,10103))>>>0;
 let c=clone(p);cpuBuy(c,seed,2,0,0,1);let n=opts.find(v=>!c.offers.includes(v))||opts[0];return {name:n,reason:coachReason(p,n)}
}
// Fixed playable Academy situations. Each choice runs the same battle engine
// as a normal duel, with the same seed and enemy. No points or roster changes.
const lessonUnit=(name,x,y,star=0)=>({name,x,y,star});
const academyLessons=[
 {title:'Protege a tus tiradores',goal:'Mismo equipo. ¿Dónde colocas a Lucario?',seed:21917,
  enemy:[lessonUnit('Lucario',2,0),lessonUnit('Scyther',1,0),lessonUnit('Greninja',3,2)],
  choices:[{label:'Lucario delante',team:[lessonUnit('Lucario',2,0),lessonUnit('Greninja',1,2),lessonUnit('Magneton',3,2)]},{label:'Lucario detrás',team:[lessonUnit('Lucario',2,2),lessonUnit('Greninja',1,0),lessonUnit('Magneton',3,0)]}],
  correct:0,tip:'El luchador recibe los primeros golpes. Los tiradores siguen atacando protegidos.'},
 {title:'¿Una estrella o un refuerzo?',goal:'Te quedan 4 cristales. Elige cómo gastarlos.',seed:58201,
  enemy:[lessonUnit('Lucario',2,0),lessonUnit('Scyther',1,0),lessonUnit('Snorlax',3,0)],
  choices:[{label:'Mamoswine ★ · 4',team:[lessonUnit('Lucario',2,0),lessonUnit('Magneton',3,2),lessonUnit('Mamoswine',1,0,1)]},{label:'Snorlax · 4',team:[lessonUnit('Lucario',2,0),lessonUnit('Magneton',3,2),lessonUnit('Mamoswine',1,0),lessonUnit('Snorlax',3,0)]}],
  correct:1,tip:'Por el mismo coste, aquí sumar a Snorlax protege al tirador y reparte los golpes. No siempre conviene concentrar cristales en una estrella.'},
 {title:'Alcance frente a curación',goal:'El rival cura mucho. Elige tu refuerzo de 3 cristales.',seed:90473,
  enemy:[lessonUnit('Gardevoir',2,0),lessonUnit('Sylveon',1,1)],
  choices:[{label:'Greninja · distancia',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Greninja',1,2)]},{label:'Absol · primer golpe',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Absol',1,0)]}],
  correct:0,tip:'Contra esta pareja, el daño repetido y el alcance de Greninja superan la curación. Absol destaca al abrir el combate, pero aquí necesita llegar al rival.'},
 {title:'Gana el primer choque',goal:'Colmillo Hielo causa 7 extra y retrasa al objetivo en el primer golpe. ¿Quién va delante?',seed:21219,
  enemy:[lessonUnit('Lucario',2,0),lessonUnit('Absol',1,0),lessonUnit('Magneton',3,2)],
  choices:[{label:'Gardevoir delante',team:[lessonUnit('Gardevoir',2,0),lessonUnit('Mamoswine',2,2),lessonUnit('Greninja',3,2)]},{label:'Mamoswine delante',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Mamoswine',2,0),lessonUnit('Greninja',3,2)]}],
  correct:1,tip:'Aquí Mamoswine usa Colmillo Hielo en el primer pulso, en vez del tercero. Gardevoir queda detrás, lejos del Golpe Bajo de Absol.'},
 {title:'Evita el daño de área',goal:'Swampert golpea a todos sus rivales adyacentes con Terremoto. ¿Cómo despliegas?',seed:97750,
  enemy:[lessonUnit('Swampert',2,0),lessonUnit('Breloom',1,0),lessonUnit('Ampharos',3,2)],
  choices:[{label:'Equipo separado',team:[lessonUnit('Lucario',2,1),lessonUnit('Scyther',0,0),lessonUnit('Ampharos',4,2)]},{label:'Equipo junto',team:[lessonUnit('Lucario',2,1),lessonUnit('Scyther',2,0),lessonUnit('Ampharos',3,0)]}],
  correct:0,tip:'En este combate, Terremoto alcanza a un aliado separado frente a dos juntos. El resto sigue atacando.'},
 {title:'Controla el ritmo',goal:'Mismo coste: 3 cristales. ¿Qué refuerzo ayuda contra Swampert?',seed:174281,
  enemy:[lessonUnit('Swampert',2,0),lessonUnit('Absol',3,0),lessonUnit('Magneton',1,2)],
  choices:[{label:'Arcanine · daño',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Umbreon',1,0),lessonUnit('Arcanine',3,1)]},{label:'Ampharos · control',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Umbreon',1,0),lessonUnit('Ampharos',3,1)]}],
  correct:1,tip:'Aquí Onda Trueno retrasa a Swampert y da tiempo a Gardevoir para curar. Arcanine hace daño extra, pero no retrasa ataques.'}
];
// Keep legacy scenarios callable for reproducibility. New Academy sessions use
// exactly the same published roster and star economy as new ranked duels.
const academyCurrentLessons=clone(academyLessons);
academyCurrentLessons[1]={
 title:'¿Estrellas o refuerzo?',goal:'Te quedan 2 cristales. Mejora a Snorlax y Magneton (1 cada uno) o recluta a Breloom (2).',seed:58201,
 enemy:[lessonUnit('Lucario',2,0),lessonUnit('Scyther',1,0,1),lessonUnit('Greninja',3,2)],
 choices:[{label:'Dos estrellas · 2',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Snorlax',1,0,1),lessonUnit('Magneton',3,2,1)]},{label:'Breloom · 2',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Snorlax',1,0),lessonUnit('Magneton',3,2),lessonUnit('Breloom',3,0)]}],
 correct:0,tip:'Cada estrella suma 8 PS y 2 de daño por 1 cristal. Aquí las dos mejoras ganan; sumar un cuarto Pokémon no basta. Depende de la formación.'
};
academyCurrentLessons[4]={
 ...academyCurrentLessons[4],
 choices:[{label:'Equipo separado',team:[lessonUnit('Lucario',2,1),lessonUnit('Umbreon',0,0),lessonUnit('Greninja',4,2)]},{label:'Equipo junto',team:[lessonUnit('Lucario',2,1),lessonUnit('Umbreon',2,0),lessonUnit('Greninja',3,0)]}],
 tip:'Con los mismos Pokémon, Terremoto alcanza a un aliado a la vez en la formación separada y a dos juntos. En este duelo gana la formación separada.'
};
academyCurrentLessons[5]={
 ...academyCurrentLessons[5],
 choices:[{label:'Arcanine · daño',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Umbreon',0,0),lessonUnit('Arcanine',4,1)]},{label:'Ampharos · control',team:[lessonUnit('Gardevoir',2,2),lessonUnit('Umbreon',0,0),lessonUnit('Ampharos',4,1)]}],
 tip:'Aquí Onda Trueno retrasa a Swampert en el pulso 5. Gardevoir sobrevive y gana el combate. Arcanine tiene un especial de daño directo que no retrasa.'
};
function academyBattle(index,choice,version){
 const l=(version===CURRENT_BALANCE?academyCurrentLessons:academyLessons)[index];if(!l||!l.choices[choice])return null;
 const teams=[{hero:l.choices[choice].team[0].name,team:clone(l.choices[choice].team)},{hero:l.enemy[0].name,team:clone(l.enemy)}];
 if(version===CURRENT_BALANCE)teams.forEach(p=>p.balanceVersion=version);
 return {teams,out:battle(teams,l.seed,true),lesson:l};
}
// Budget arena: both sides have the same visible pool and ten crystals.
// No upgrades, rerolls or income; legal squads can be rebuilt between rounds.
const BUDGET=10;
const budgetCost=p=>p.team.reduce((n,u)=>n+units[u.name].cost,0);
function refreshBudget(p){p.energy=BUDGET-budgetCost(p);p.offers=minis.filter(n=>!p.team.some(u=>u.name===n));p.rerolls=0;return p}
function initBudgetGame(g,version){
 if(version===BUDGET_BALANCE){g.balanceVersion=version;g.teams.forEach(p=>p.balanceVersion=version)}
 for(let p of g.teams){p.team=p.team.filter(u=>u.name===p.hero).map(u=>({...u,star:0}));delete p.deck;refreshBudget(p)}
 return g;
}
function budgetCanAdd(p,n){return minis.includes(n)&&!p.team.some(u=>u.name===n)&&p.team.length<5&&budgetCost(p)+units[n].cost<=BUDGET}
function budgetAdd(p,n){if(!budgetCanAdd(p,n))return false;refreshBudget(p);if(!buy(p,n))return false;refreshBudget(p);return true}
function budgetRemove(p,n){if(!minis.includes(n))return false;const i=p.team.findIndex(u=>u.name===n);if(i<0)return false;p.team.splice(i,1);refreshBudget(p);return true}
function budgetReady(p){const names=p.team.map(u=>u.name),cost=budgetCost(p);return p.team.length>=4&&p.team.length<=5&&cost===BUDGET&&new Set(names).size===names.length&&p.team.some(u=>u.name===p.hero)&&p.team.every(u=>units[u.name]&&u.star===0)}
function budgetAdvice(p){
 if(budgetReady(p))return 'Equipo listo. Puedes tocar un Pokémon para retirarlo y recuperar cristales.';
 const chosen=p.team.filter(u=>u.name!==p.hero).map(u=>u.name),fits=budgetRosters.filter(z=>chosen.every(n=>z.names.includes(n)));
 if(!fits.length)return 'Esta selección no completa 10. Quita una ficha y cambia tu combinación.';
 return 'Gasta los 10 cristales. Puedes completar la formación con ayuda.';
}
function budgetCompletion(p){
 const chosen=p.team.filter(u=>u.name!==p.hero).map(u=>u.name);
 let opts=budgetRosters.filter(z=>chosen.every(n=>z.names.includes(n)));
 let score=z=>{let team=[p.hero,...z.names],front=team.some(n=>unitDefinition(n,p).range===1&&unitDefinition(n,p).hp>=28),distance=team.some(n=>units[n].range>1);return team.reduce((v,n)=>{let d=unitDefinition(n,p);return v+d.hp*.055+d.atk/d.rate*.85+d.range*.3},0)+(front?2:0)+(distance?2:0)};
 opts.sort((a,b)=>score(b)-score(a));return opts.length?opts[0].names.filter(n=>!chosen.includes(n)):null;
}
function budgetComplete(p){
 const missing=budgetCompletion(p);if(!missing||!missing.length)return false;
 const candidate=clone(p);for(let n of missing)if(!budgetAdd(candidate,n))return false;
 if(!budgetReady(candidate))return false;Object.assign(p,candidate);return true;
}
const budgetRosters=[];
(function walk(i,t,c){if(t.length>=3&&c===BUDGET)budgetRosters.push({names:[...t],cost:c});if(t.length===4)return;for(let j=i;j<minis.length;j++){let v=units[minis[j]].cost;if(c+v<=BUDGET)walk(j+1,[...t,minis[j]],c+v)}})(0,[],0);
function buildBudget(hero,names,seed,version){
 let q=side(hero,seed);if(version===BUDGET_BALANCE)q.balanceVersion=version;delete q.deck;refreshBudget(q);for(let n of names)budgetAdd(q,n);arrangeTeam(q);return q;
}
function aiBudget(p,op,level,seed,version){
 // A seeded first-round mix broadens the rival pool without changing later counters.
 const hardSpread=version==='diverse-v1'&&level===2&&!op?.team?.length&&rng((seed^0xf18a226d)>>>0)()<.65?1.5:.5;
 const r=rng(seed^0x6249ac31),options=budgetRosters;
 const value=z=>{let team=[p.hero,...z.names],front=team.filter(n=>units[n].range===1).length,dist=team.length-front,tank=team.some(n=>unitDefinition(n,p).range===1&&unitDefinition(n,p).hp>=28);
  return z.cost*.45+team.reduce((v,n)=>{let u=unitDefinition(n,p);return v+u.hp*.055+u.atk/u.rate*.85+u.range*.18},0)+(front&&dist?2:0)+(tank?1.3:0)};
 let ranked=options.map(z=>({z,s:value(z)+r()*(level===0?9:level===1?2.8:hardSpread)})).sort((a,b)=>b.s-a.s);
 let candidate;
 if(level===0){const pool=options;candidate=buildBudget(p.hero,pool[Math.floor(r()*pool.length)].names,seed,p.balanceVersion);for(let u of [...candidate.team])move(candidate,u.name,Math.floor(r()*5),Math.floor(r()*3))}
 else if(level===1){
  const pool=ranked.slice(Math.min(Math.floor(ranked.length*.125),ranked.length-1),Math.max(1,Math.ceil(ranked.length*.84)));candidate=buildBudget(p.hero,pool[Math.floor(r()*pool.length)].z.names,seed,p.balanceVersion)
 }else{
  const guessed=[...(op?.team?.length?[clone(op)]:[]),buildBudget(heroes[(seed+1)%3],options[Math.floor(r()*options.length)].names,seed+99,p.balanceVersion),buildBudget(heroes[(seed+2)%3],options[Math.floor(r()*options.length)].names,seed+197,p.balanceVersion)];
  let best=-Infinity;
  for(let i=0;i<Math.min((p.balanceVersion===BUDGET_BALANCE&&op?.team?.length?4:5),ranked.length);i++){let q=buildBudget(p.hero,ranked[i].z.names,(seed+i*17)>>>0,p.balanceVersion),score=0;for(let j=0;j<guessed.length;j++){let b=battle([guessed[j],q],(seed+Math.imul(j+1,17431))>>>0,false);score+=b.ratio[1]-b.ratio[0]+(b.win===1?.4:b.win===0?-.4:0)}if(score>best){best=score;candidate=q}}
 }
 if(candidate){p.team=clone(candidate.team);delete p.deck;refreshBudget(p)}
 return p;
}
function matchLimits(g){if(g.daily)return {wins:1,limit:1};if(g.ranked?.format==='bo3')return {wins:2,limit:5};if(g.cup||g.league)return {wins:3,limit:9};if(g.matchType==='quick')return {wins:1,limit:3};if(g.matchType==='budget')return {wins:2,limit:5};return {wins:3,limit:9}}
function validOutcome(g){
 if(!g||![-1,0,1].includes(g.winner)||!Array.isArray(g.score)||g.score.length!==2)return false;
 const limit=matchLimits(g).wins;if(!g.score.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=limit))return false;
 return g.winner===(g.score[0]===g.score[1]?-1:g.score[0]>g.score[1]?0:1)
}
function settle(g,out){if(!g||g.phase!=='prep'||g.winner!==null||!out||![-1,0,1].includes(out.win))return false;if(out.win>=0)g.score[out.win]++;g.history.push(out.win);g.last=out;g.phase='result';let {wins,limit}=matchLimits(g);if(g.score[0]>=wins||g.score[1]>=wins||g.round>=limit)g.winner=g.score[0]===g.score[1]?-1:g.score[0]>g.score[1]?0:1;return true}
// A daily arena is a public tactical puzzle, not a random reward: same
// date, team, opponent and battle seed on every attempt. No streak penalty.
function dailyKey(date=new Date()){
 if(!(date instanceof Date)||!Number.isFinite(date.getTime()))return null;
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
function validDailyKey(day){
 if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
 const d=new Date(day+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===day
}
function dailySpec(day){
 if(!validDailyKey(day))return null;
 let seed=2166136261;for(let i=0;i<day.length;i++)seed=Math.imul(seed^day.charCodeAt(i),16777619)>>>0;
 const r=rng(seed^0x18b6e3a9),hero=heroes[Math.floor(r()*heroes.length)],rivalHero=heroes[Math.floor(r()*heroes.length)],enemy=side(rivalHero,seed);
 aiBudget(enemy,null,1,(seed^0xcfba2449)>>>0);
 return {day,seed,hero,rivalHero,enemy,arena:'night',name:'Reto diario'}
}
function newDaily(day,attempt=1){
 const spec=dailySpec(day);if(!spec||!Number.isSafeInteger(attempt)||attempt<1)return null;
 const g=fresh(spec.hero,spec.rivalHero,spec.seed);g.matchType='budget';initBudgetGame(g);g.teams[1]=clone(spec.enemy);g.mode='ai';g.difficulty=1;g.daily={day,attempt};g.arena=spec.arena;g.rival='Reto diario';return g
}
const dailyBenchCache=new Map();
function dailyBenchmark(day){
 if(dailyBenchCache.has(day))return dailyBenchCache.get(day);
 const spec=dailySpec(day);if(!spec)return null;
 let best=0,wins=0;
 for(const z of budgetRosters){
  const q=buildBudget(spec.hero,z.names,spec.seed),out=battle([q,spec.enemy],(spec.seed+1237)>>>0,false);
  if(out.win===0){wins++;best=Math.max(best,Math.floor(out.ratio[0]*100+1e-8))}
 }
 const b={wins,best,silver:Math.floor(best*.60),gold:Math.floor(best*.90)};
 if(dailyBenchCache.size>=64)dailyBenchCache.delete(dailyBenchCache.keys().next().value);
 dailyBenchCache.set(day,b);return b
}
function dailyStars(g){
 if(!g?.daily||g.winner!==0||!g.last)return 0;
 const bench=dailyBenchmark(g.daily.day);if(!bench)return 1;
 const percent=Math.floor((g.last.ratio?.[0]??0)*100+1e-8);
 return 1+(percent>=bench.silver?1:0)+(percent>=bench.gold?1:0)
}
function dailyProgress(p,day){const row=p?.daily?.entries?.[day];return row&&Number.isSafeInteger(row.attempts)&&row.attempts>=0?row:{attempts:0,best:0}}
function recordDaily(p,g){
 if(!p||!g?.daily||!validOutcome(g)||!validDailyKey(g.daily.day)||!Number.isSafeInteger(g.daily.attempt)||g.daily.attempt<1||g.seed!==dailySpec(g.daily.day).seed)return false;
 const day=g.daily.day,old=dailyProgress(p,day);
 if(g.daily.attempt<=old.attempts)return false;
 p.daily ||= {entries:{}};p.daily.entries ||= {};
 p.daily.entries[day]={attempts:g.daily.attempt,best:Math.max(old.best||0,dailyStars(g))};return true
}
function dailySummary(p){
 const entries=Object.values(p?.daily?.entries||{});return {days:entries.filter(x=>x.best>0).length,stars:entries.reduce((a,x)=>a+(Number.isInteger(x.best)?Math.max(0,Math.min(3,x.best)):0),0),perfect:entries.filter(x=>x.best===3).length}
}
const rivals=[
 {name:'Mina',hero:'Gardevoir',deck:'control',arena:'Pradera',theme:'meadow'},
 {name:'Roco',hero:'Swampert',deck:'balanced',arena:'Cantera',theme:'stone'},
 {name:'Ámbar',hero:'Lucario',deck:'assault',arena:'Volcán',theme:'ember'},
 {name:'Nerea',hero:'Gardevoir',deck:'balanced',arena:'Cala',theme:'reef'},
 {name:'Kai',hero:'Swampert',deck:'control',arena:'Final nocturna',theme:'night'}];
function newCup(seed,hero,deck,level,version){if(!heroes.includes(hero)||!validDeck(deck)||![0,1,2].includes(level))return null;
 const roll=rng((seed^0xcf6a13d1)>>>0),keys=Object.keys(decks),lineup=rivals.map((r,i)=>i===0?r.deck:keys[Math.floor(roll()*keys.length)]);
 return {id:String(seed>>>0),seed:seed>>>0,hero,deck:[...deck],level,stage:0,attempt:0,lives:2,rules:8,lineup,results:[],state:'active',...(modernVersion(version)?{balanceVersion:version}:{})}
}
function cupRivals(c){return rivals.map((r,i)=>({...r,deck:c?.rules===8&&decks[c.lineup?.[i]]?c.lineup[i]:r.deck}))}
function cupDifficulty(c,i=c.stage){if(c.rules!==8)return c.level===0?(i===4?1:0):c.level===1?(i<2?0:1):(i<2?1:2);
 return [[0,0,0,0,1],[0,0,1,1,1],[1,1,1,2,2]][c.level]?.[i]??1
}
function cupGame(c){if(!c||c.state!=='active'||c.stage<0||c.stage>=5)return null;let r=cupRivals(c)[c.stage],g=fresh(c.hero,r.hero,(c.seed+Math.imul(c.stage+1,17431)+Math.imul(c.attempt||0,91771))>>>0,c.deck,decks[r.deck]);g.mode='ai';g.difficulty=cupDifficulty(c);g.cup={id:c.id,stage:c.stage,attempt:c.attempt||0,...(c.rules===8?{level:c.level,rules:8}:{})};g.arena=r.theme;g.rival=r.name;return modernVersion(c.balanceVersion)?enableBalance(g,c.balanceVersion):g}
function cupRecord(c,g){if(!c||!g||!validOutcome(g)||c.state!=='active'||g.cup?.id!==c.id||g.cup.stage!==c.stage||g.cup.attempt!==(c.attempt||0))return false;c.results[c.stage]={rival:rivals[c.stage].name,score:[...g.score],won:g.winner===0};if(g.winner!==0){if(c.lives>0){c.lives--;c.attempt++;c.results[c.stage].retry=true}else c.state='lost'}else{c.attempt=0;if(++c.stage===5)c.state='won'}return true}
// Local ladder: cups unlock harder arenas; Elo measures results against
// simulated opponents. No online matchmaking claims or hidden rubberbanding.
const rankArenas=[
 {min:0,name:'Pradera',theme:'meadow'},{min:100,name:'Cantera',theme:'stone'},
 {min:250,name:'Volcán',theme:'ember'},{min:450,name:'Cala',theme:'reef'},
 {min:700,name:'Noche',theme:'night'},{min:1000,name:'Maestros',theme:'night'}
];
const rankStyles=['Aprendiz','Táctico','Experto','Élite','Maestro'];
const rankNames=['Mina','Roco','Ámbar','Nerea','Kai','Dalia','Lino','Noa','Aren','Iris','Teo','Vera'];
const clipRank=(v,a,b)=>Math.max(a,Math.min(b,v));
function rankedProfile(p){
 if(!p.ranked||!Number.isSafeInteger(p.ranked.matches)||p.ranked.matches<0||!Number.isFinite(p.ranked.rating)||!Number.isFinite(p.ranked.trophies)||!Array.isArray(p.ranked.history))p.ranked={rating:1000,trophies:0,bestTrophies:0,matches:0,wins:0,losses:0,draws:0,history:[]};
 return p.ranked
}
function rankArena(t){let i=0;for(let j=0;j<rankArenas.length;j++)if(t>=rankArenas[j].min)i=j;return {index:i,...rankArenas[i],next:rankArenas[i+1]?.min??null}}
function rankExpected(r,o){return 1/(1+10**((o-r)/400))}
function rankedOpponent(p,seed){
 const q=rankedProfile(p),r=rng((seed^0xabe12b37)>>>0),rating=clipRank(Math.round(950+1.04*q.trophies+.52*(q.rating-1000)+(r()-.5)*140),650,2220);
 const bounds=[850,1120,1450,1750,2050];let style=0;
 for(let i=0;i<bounds.length-1;i++){
  if(rating>=bounds[i+1]){style=i+1;continue}
  if(rating>=bounds[i]&&r()<(rating-bounds[i])/(bounds[i+1]-bounds[i]))style=i+1;break
 }
 if(q.trophies<50)style=0;
 const hero=heroes[Math.floor(r()*heroes.length)],keys=Object.keys(decks),deck=keys[Math.floor(r()*keys.length)],name=rankNames[Math.floor(r()*rankNames.length)];
 return {rating,style,hero,deck,name}
}
function rankedOpponentAdaptive(p,seed){
 const q=rankedProfile(p),r=rng((seed^0xabe12b37)>>>0);

 const t=clipRank(q.trophies,0,5000),elo=clipRank(q.rating,400,2600);
 // Piecewise interpolation gives the entry range a smooth slope, no discontinuity at 50.
 const points=[[0,0],[50,.12],[100,.32],[250,1],[450,1.8],[700,2.7],[1000,3.55],[1500,4]];
 let prior=4;
 for(let i=1;i<points.length;i++){if(t<=points[i][0]){let [a,b]=points[i-1],[c,d]=points[i];prior=b+(d-b)*(t-a)/(c-a);break}}
 prior=clipRank(prior+.25*(elo-1000)/400,0,4);
 let target=prior;

 const hist=q.history.slice(0,20).filter(x=>x&&Number.isInteger(x.style)&&x.style>=0&&x.style<=4&&[-1,0,1].includes(x.winner));
 if(hist.length>=3){
   // Regularized logistic skill model, inferred only from completed encounters.
   // Newton steps for strictly concave log likelihood with Gaussian prior.
   let x=prior;
   for(let j=0;j<12;j++){
     let grad=2*(prior-x),curv=2;
     for(let k=0;k<hist.length;k++){let h=hist[k],w=1-k/40,p=1/(1+Math.exp(-1.7*(x-h.style))),y=h.winner===0?1:h.winner===1?0:.5;
       grad+=w*1.7*(y-p);curv+=w*1.7*1.7*p*(1-p);}
     x=clipRank(x+grad/curv,-1,5);
   }
   target=clipRank(x-.12,0,4);
 }

 const lower=Math.floor(target),style=Math.min(4,lower+(r()<target-lower?1:0));
 // Different difficulty gets a correspondingly different opponent rating.
 const centers=[870,1100,1380,1680,2030],rating=clipRank(Math.round(centers[style]+(r()-.5)*140),650,2220);
 const hero=heroes[Math.floor(r()*heroes.length)],keys=Object.keys(decks),deck=keys[Math.floor(r()*keys.length)],name=rankNames[Math.floor(r()*rankNames.length)];
 return {rating,style,hero,deck,name}
}
// New competitive opponents vary one mini in a preset without changing
// total cost or number of melee units. Never consult the player's current team.
const rankDeckVariants={};
for(const [key,base] of Object.entries(decks)){
 const pool=[[...base]],seen=new Set([[...base].sort().join('|')]);
 for(let i=0;i<base.length;i++){
  const a=units[base[i]];
  for(const n of minis){const b=units[n];if(base.includes(n)||b.cost!==a.cost||(b.range===1)!==(a.range===1))continue;
   const candidate=[...base];candidate[i]=n;const sig=[...candidate].sort().join('|');
   if(seen.has(sig))continue;seen.add(sig);pool.push(candidate);
  }
 }
 rankDeckVariants[key]=pool;
}
function rivalDeckVariant(opponent,seed){
 const pool=rankDeckVariants[opponent.deck];if(!pool)return null;
 const r=rng((seed^0xc96d3389)>>>0);return [...pool[Math.floor(r()*pool.length)]];
}
function newRanked(p,seed,hero,deck,adaptive=false,diverse=false){
 if(!heroes.includes(hero)||!validDeck(deck)||!Number.isFinite(seed))return null;
 const q=rankedProfile(p),r=adaptive?rankedOpponentAdaptive(p,seed):rankedOpponent(p,seed),a=rankArena(q.trophies);if(adaptive&&diverse)r.roster=rivalDeckVariant(r,seed);const g=fresh(hero,r.hero,seed>>>0,deck,r.roster||decks[r.deck]);
 g.mode='ai';g.matchType='classic';g.difficulty=Math.min(2,r.style);g.rival=r.name;g.arena=a.theme;
 g.ranked={seq:q.matches+1,rating:q.rating,trophies:q.trophies,opponent:r,arena:a.name,...(adaptive?{matchmaker:diverse?"adaptive-v2":"adaptive-v1"}:{})};return g
}
// Shuffle among legal, varied decks: at least two frontline and two ranged,
// at least one durable mini, one affordable cost-2 mini, no duplicates.
// The random draw is exclusively for this match and never replaces a saved deck.
const randomDeckPool=[];
(function build(i,chosen){
 if(chosen.length===5){const stats=chosen.map(n=>units[n]),front=stats.filter(u=>u.range===1).length,cost=stats.reduce((v,u)=>v+u.cost,0);
  if(front>=2&&front<=3&&stats.some(u=>u.hp>=25&&u.range===1)&&stats.some(u=>u.cost===2)&&cost>=13&&cost<=16)randomDeckPool.push([...chosen]);return}
 for(let k=i;k<minis.length;k++)build(k+1,[...chosen,minis[k]])
})(0,[]);
function randomDeck(seed){const r=rng((seed^0x9ca02c31)>>>0),pool=randomDeckPool.length?randomDeckPool:Object.values(decks);return [...pool[Math.floor(r()*pool.length)]]}
function newRankedQuick(p,seed,hero,deck,source='own',version,matchmaker='adaptive-v2'){
 if(!['own','random'].includes(source))return null;
 const chosen=source==='random'?randomDeck(seed):deck;
 const g=newRanked(p,seed,hero,chosen,version===CURRENT_BALANCE,matchmaker==="adaptive-v2");if(!g)return null;g.ranked.format='bo3';g.ranked.source=source;g.ranked.ready=true;return modernVersion(version)?enableBalance(g,version):g
}
function rankedAI(p,op,style,seed){
 if(style<=2)return ai(p,op,style,seed);
 return hardAI(p,op,seed,style===3?7:12)
}
function rankedDelta(r,t,op,winner){
 const expected=rankExpected(r,op),actual=winner===0?1:winner===1?0:.5;
 const k=32;const rating=clipRank(r+Math.round(k*(actual-expected)),400,2600);
 // Trophy gain/loss is symmetric in advanced arenas, gentler at entry.
 let change=winner===0?Math.round((t<250?26:24)*(1-expected)+8):winner===1?-Math.round((t<250?14:24)*expected+8):0;
 const trophies=clipRank(t+change,0,5000);
 return {rating,trophies,eloDelta:rating-r,trophyDelta:trophies-t,expected}
}
function recordRanked(p,g){
 if(!p||!g?.ranked||!validOutcome(g))return false;
 const q=rankedProfile(p),a=g.ranked;
 if(a.seq!==q.matches+1||a.rating!==q.rating||a.trophies!==q.trophies||!Number.isFinite(a.opponent?.rating)||a.opponent.rating<650||a.opponent.rating>2220)return false;
 const d=rankedDelta(q.rating,q.trophies,a.opponent.rating,g.winner);
 Object.assign(q,{rating:d.rating,trophies:d.trophies,bestTrophies:Math.max(q.bestTrophies||0,d.trophies),matches:q.matches+1});
 if(g.winner===0)q.wins++;else if(g.winner===1)q.losses++;else q.draws++;
 q.history.unshift({seq:a.seq,rival:a.opponent.name,hero:a.opponent.hero,opponentRating:a.opponent.rating,style:a.opponent.style,eloDelta:d.eloDelta,trophyDelta:d.trophyDelta,score:[...g.score],winner:g.winner,rating:q.rating,trophies:q.trophies,format:a.format==='bo3'?'bo3':'classic',source:a.source||'own',...(['adaptive-v1','adaptive-v2'].includes(a.matchmaker)?{matchmaker:a.matchmaker}:{})});
 q.history=q.history.slice(0,20);return true
}
// The league is an offline, deterministic round-robin season: ten entrants,
// five fixtures per week, nine weeks. Everyone plays everyone exactly once.
const leagueNames=['Mina','Roco','Ámbar','Nerea','Kai','Dalia','Lino','Noa','Aren','Iris','Teo','Vera','Lúa','Milo','Nina'];
const leagueLevels=[
 {label:'Fácil',ratings:[800,850,870,900,930,970,1000,1040,1080],styles:[0,0,0,0,0,1,1,1,1]},
 {label:'Normal',ratings:[900,970,1020,1080,1130,1190,1250,1360,1430],styles:[0,0,0,1,1,1,1,2,2]},
 {label:'Difícil',ratings:[1100,1180,1300,1400,1450,1550,1650,1800,1950],styles:[1,1,2,2,2,2,3,3,4]}
];
function leagueProfile(p){
 if(!p.league||!Array.isArray(p.league.hall)||!Number.isFinite(p.league.rating))p.league={rating:1000,played:0,wins:0,losses:0,draws:0,seasons:0,titles:0,bestPlace:null,hall:[],current:null};
 return p.league
}
function leagueCalendar(){
 let row=Array.from({length:10},(_,i)=>i),out=[];
 for(let w=0;w<9;w++){let pairs=[];for(let i=0;i<5;i++){let a=row[i],b=row[9-i];pairs.push((w+i)%2?[b,a]:[a,b])}out.push(pairs);row=[row[0],row[9],...row.slice(1,9)]}
 return out
}
function leagueTable(c){
 const rows=c.teams.map(t=>({...t,played:0,wins:0,draws:0,losses:0,points:0,for:0,against:0,diff:0}));
 for(let w of c.results||[])for(let m of w.fixtures||[]){const a=rows[m.a],b=rows[m.b];if(!a||!b)continue;a.played++;b.played++;a.for+=m.score[0];a.against+=m.score[1];b.for+=m.score[1];b.against+=m.score[0];
  if(m.score[0]===m.score[1]){a.draws++;b.draws++;a.points++;b.points++}
  else if(m.score[0]>m.score[1]){a.wins++;b.losses++;a.points+=3}
  else{a.losses++;b.wins++;b.points+=3}
 }
 for(let r of rows)r.diff=r.for-r.against;
 rows.sort((a,b)=>b.points-a.points||b.diff-a.diff||b.for-a.for||a.id-b.id);
 for(let i=0;i<rows.length;i++){let a=rows[i],b=rows[i-1];a.place=i&&a.points===b.points&&a.diff===b.diff&&a.for===b.for?b.place:i+1}
 return rows
}
function leagueNew(p,seed,hero,deck,level,version){
 const q=leagueProfile(p);if(q.current?.state==='active'||!heroes.includes(hero)||!validDeck(deck)||![0,1,2].includes(level))return null;
 const n=seed>>>0,r=rng(n^0x2a8869),rules=leagueLevels[level],names=leagueNames.slice(),keys=Object.keys(decks),teams=[{id:0,name:'Tú',hero,deck:[...deck],rating:q.rating,initial:q.rating,style:null}],rivals=[];
 for(let i=0;i<9;i++){
  const name=names.splice(Math.floor(r()*names.length),1)[0],rr=clipRank(Math.round(rules.ratings[i]+(r()-.5)*60),650,2220),deckKey=keys[Math.floor(r()*keys.length)];
  rivals.push({name,hero:heroes[Math.floor(r()*heroes.length)],deck:[...decks[deckKey]],rating:rr,initial:rr,style:rules.styles[i]})
 }
 for(let i=rivals.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[rivals[i],rivals[j]]=[rivals[j],rivals[i]]}
 for(let i=0;i<rivals.length;i++)teams.push({id:i+1,...rivals[i]});
 const c={id:String(n)+':'+q.seasons,seed:n,rules:82,level,week:0,state:'active',teams,calendar:leagueCalendar(),results:[],...(modernVersion(version)?{balanceVersion:version}:{})};q.current=c;return c
}
function leagueNext(c){if(!c||c.state!=='active'||c.week<0||c.week>=9)return null;let pair=c.calendar[c.week].find(x=>x.includes(0));return pair?c.teams[pair.find(x=>x!==0)]:null}
function leagueGame(c){
 const op=leagueNext(c);if(!op)return null;const t=c.teams[0],seed=(c.seed+Math.imul(c.week+1,254831))>>>0,g=fresh(t.hero,op.hero,seed,t.deck,op.deck);
 g.mode='ai';g.matchType='classic';g.difficulty=Math.min(2,op.style);g.rival=op.name;g.arena=rankArenas[c.week%rankArenas.length].theme;
 g.league={id:c.id,week:c.week,rival:op.id,style:op.style,rivalRating:op.rating,playerRating:t.rating};return modernVersion(c.balanceVersion)?enableBalance(g,c.balanceVersion):g
}
function leagueSimFixture(c,a,b){
 const t=c.teams[a],u=c.teams[b],seed=(c.seed+Math.imul(c.week+1,274817)+Math.imul(a+1,3449)+Math.imul(b+1,1297))>>>0,g=fresh(t.hero,u.hero,seed,t.deck,u.deck);
 if(modernVersion(c.balanceVersion))enableBalance(g,c.balanceVersion);
 let prev0=null,prev1=null;
 while(g.winner===null){let s=(g.seed+g.round*191)>>>0||1;rankedAI(g.teams[0],prev1,t.style,(s^0xf01aac2)>>>0);rankedAI(g.teams[1],prev0,u.style,s);prev0=clone(g.teams[0]);prev1=clone(g.teams[1]);
  settle(g,battle(g.teams,(g.seed+g.round*1237)>>>0,false));if(g.winner===null)nextRound(g)
 }
 return {a,b,score:[...g.score]}
}
function leagueRecord(p,g){
 if(!g?.league||g.winner===null||![-1,0,1].includes(g.winner))return false;
 const q=leagueProfile(p),c=q.current,op=leagueNext(c),l=g.league;
 if(!op||l.id!==c.id||l.week!==c.week||l.rival!==op.id||!Array.isArray(g.score)||g.score.length!==2||!g.score.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=3)||(g.score[0]===g.score[1]?-1:g.score[0]>g.score[1]?0:1)!==g.winner)return false;
 const fixtures=c.calendar[c.week].map(([a,b])=>a===0?{a,b,score:[...g.score]}:b===0?{a,b,score:[g.score[1],g.score[0]]}:leagueSimFixture(c,a,b));
 let playerDelta=0;
 for(const f of fixtures){const a=c.teams[f.a],b=c.teams[f.b],point=f.score[0]===f.score[1]?.5:f.score[0]>f.score[1]?1:0,shift=Math.round(32*(point-rankExpected(a.rating,b.rating))),ar=a.rating,br=b.rating;
  f.before=[ar,br];a.rating=clipRank(ar+shift,400,2600);b.rating=clipRank(br-shift,400,2600);f.elo=[a.rating-ar,b.rating-br];if(a.id===0)playerDelta=f.elo[0];else if(b.id===0)playerDelta=f.elo[1];
 }
 c.results.push({week:c.week,fixtures,opponent:op.id,playerDelta,score:[...g.score],winner:g.winner});c.week++;
 q.played++;q.rating=c.teams[0].rating;if(g.winner===0)q.wins++;else if(g.winner===1)q.losses++;else q.draws++;
 if(c.week===9){c.state='complete';const table=leagueTable(c),you=table.find(x=>x.id===0);q.seasons++;q.bestPlace=q.bestPlace===null?you.place:Math.min(q.bestPlace,you.place);if(you.place===1)q.titles++;
  q.hall.unshift({id:c.id,level:c.level,place:you.place,points:you.points,rating:q.rating,shared:table.filter(x=>x.place===you.place).length>1});q.hall=q.hall.slice(0,12)
 }
 return true
}
function profile(){return {ids:[],matches:0,wins:0,losses:0,draws:0,local:0,cups:0,quickMatches:0,quickWins:0,quickLocal:0,budgetMatches:0,budgetWins:0,budgetLocal:0,history:[]}}
function recordMatch(p,g){if(!p||!g||g.academy||g.daily||g.ranked||g.league||!validOutcome(g))return false;let id=(g.mode||'ai')+':'+g.seed+':'+(g.cup?.id||'')+':'+(g.cup?.stage??'');if(p.ids.includes(id))return false;p.ids.push(id);if(g.matchType==='budget'&&!g.cup){if(g.mode==='local')p.budgetLocal=(p.budgetLocal||0)+1;else{p.budgetMatches=(p.budgetMatches||0)+1;if(g.winner===0)p.budgetWins=(p.budgetWins||0)+1}}else if(g.matchType==='quick'&&!g.cup){if(g.mode==='local')p.quickLocal=(p.quickLocal||0)+1;else{p.quickMatches=(p.quickMatches||0)+1;if(g.winner===0)p.quickWins=(p.quickWins||0)+1}}else if(g.mode==='local')p.local++;else{p.matches++;if(g.winner===0)p.wins++;else if(g.winner===1)p.losses++;else p.draws++;if(g.cup?.stage===4&&g.winner===0){p.cups++;if(g.cup.rules===8&&[0,1,2].includes(g.cup.level)){p.cupLevels||=[0,0,0];p.cupLevels[g.cup.level]++}}}p.history.unshift({id,mode:g.mode,hero:g.teams[0].hero,rival:g.rival||g.teams[1].hero,score:[...g.score],winner:g.winner,cup:!!g.cup,format:!g.cup&&['quick','budget'].includes(g.matchType)?g.matchType:'classic'});p.history=p.history.slice(0,20);return true}
return {BALANCE,CURRENT_BALANCE,BUDGET_BALANCE,modernVersion,unitDefinition,starBonus,unitStats,enableBalance,coachPlan,playerFormation,matchLimits,validOutcome,randomDeckPool,randomDeck,newRankedQuick,leagueLevels,leagueProfile,leagueCalendar,leagueTable,leagueNew,leagueNext,leagueGame,leagueSimFixture,leagueRecord,rankArenas,rankStyles,rankedProfile,rankArena,rankExpected,rankedOpponent,rankedOpponentAdaptive,rivalDeckVariant,newRanked,rankedAI,rankedDelta,recordRanked,dailyKey,validDailyKey,dailySpec,newDaily,dailyBenchmark,dailyStars,dailyProgress,recordDaily,dailySummary,BUDGET,budgetRosters,budgetCost,initBudgetGame,budgetCanAdd,budgetAdd,budgetRemove,budgetReady,budgetAdvice,budgetCompletion,budgetComplete,aiBudget,academyLessons,academyCurrentLessons,academyBattle,tacticalAdvice,arrangeTeam,presentationPlan,projectedVitals,resumeReplayCursor,battleScene,battleReport,playbackPlan,moveStyle,fxProfiles,combatCues,units,heroes,minis,decks,validDeck,rivals,cupRivals,cupDifficulty,newCup,cupGame,cupRecord,profile,recordMatch,clone,rng,offer,side,price,canBuy,buy,move,reroll,nextRound,fresh,battle,ai,settle,coords}
});

(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.PMStats=v})(globalThis,()=>{
 const MAX=500,MODE={ranked:'Rápida competitiva',league:'Liga',cup:'Copa',daily:'Reto diario',classic:'Personalizado',quick:'Rápida personalizada',budget:'Presupuesto',local:'Local (J1)'};
 const mode=g=>g.mode==='local'?'local':g.ranked?'ranked':g.league?'league':g.cup?'cup':g.daily?'daily':g.matchType==='budget'?'budget':g.matchType==='quick'?'quick':'classic';
 function begin(g){if(!g||g.academy||!g.teams?.[0])return null;if(g.statsTrace)return g.statsTrace;
  const p=g.teams[0];return g.statsTrace={id:mode(g)+':'+g.seed+':'+(g.ranked?.seq??g.league?.id??g.cup?.id??g.daily?.day??'')+':'+(g.league?.week??g.cup?.stage??g.daily?.attempt??'')+':'+(g.cup?.attempt??''),mode:mode(g),hero:p.hero,deck:Array.isArray(p.deck)?p.deck.slice():null,complete:g.round===1&&g.history.length===0,rounds:[]};
 }
 function round(g,out){
  const t=begin(g);if(!t||![-1,0,1].includes(out?.win)||t.rounds.some(x=>x.r===g.round))return false;
  const team=g.teams[0].team.map(u=>[u.name,u.star]);t.rounds.push({r:g.round,win:out.win,team});
  return true;
 }
 function record(g,now=Date.now()){
  const t=g?.statsTrace;if(!t||![-1,0,1].includes(g.winner)||!t.rounds.length)return null;
  const complete=t.complete&&t.rounds.length===g.round&&t.rounds.every((x,i)=>x.r===i+1);
  return {...t,complete,at:Number.isFinite(t.at)?t.at:now,win:g.winner,score:g.score.slice(),balanceVersion:g.balanceVersion??'legacy',difficulty:g.ranked?.opponent?.style??g.league?.style??g.difficulty??null,opponent:g.ranked?.opponent?.rating??g.league?.rivalRating??null,...(['adaptive-v1','adaptive-v2'].includes(g.ranked?.matchmaker)?{matchmaker:g.ranked.matchmaker}:{}),...(t.mode==='budget'&&g.budgetAI==='diverse-v1'?{budgetAI:g.budgetAI}:{}),purchased:!['daily','budget'].includes(t.mode)&&g.matchType!=='budget'};
 }
 function load(raw){return raw?.v===1&&Array.isArray(raw.rows)&&raw.rows.every(r=>typeof r.id==='string'&&Array.isArray(r.rounds)&&MODE[r.mode])?raw:{v:1,total:0,rows:[]}}
 function add(db,row){
  if(!row||db.rows.some(x=>x.id===row.id)||db.rows.length>=MAX&&row.at<=Math.min(...db.rows.map(r=>r.at)))return false;
  db.rows.push(row);db.rows.sort((a,b)=>b.at-a.at);db.total=Math.max(db.total||0,db.rows.length-1)+1;db.rows=db.rows.slice(0,MAX);return true;
 }
 function wilson(w,n){if(!n)return 0;let z=1.96,p=w/n;return (p+z*z/(2*n)-z*Math.sqrt((p*(1-p)+z*z/(4*n))/n))/(1+z*z/n)}
 const deckKey=r=>Array.isArray(r.deck)&&r.deck.length===5&&new Set(r.deck).size===5?r.hero+'|'+r.deck.slice().sort().join(','):'unknown';
 const scheme=r=>r.mode==='ranked'?r.matchmaker??'classic':r.mode==='budget'&&r.budgetAI==='diverse-v1'?'budget-diverse-v1':'other';
 const comparableKey=r=>r.complete&&r.mode!=='local'&&Number.isInteger(r.difficulty)&&deckKey(r)!=='unknown'?[r.mode,r.difficulty,deckKey(r),r.balanceVersion??'legacy',scheme(r)].join('|'):null;
 // Same-size time windows, only complete outcomes and identical context strata.
 // The difference is descriptive; difficulty may be chosen by the player's history.
 function compareRecent(rows){
  const eligible=rows.filter(r=>comparableKey(r)&&Number.isFinite(r.at)).slice().sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
  const size=Math.min(20,Math.floor(eligible.length/2)),groups=new Map();
  if(size<10)return {eligible:eligible.length,size,enough:false,weight:0};
  for(let i=0;i<2*size;i++){let r=eligible[i],key=comparableKey(r),cells=groups.get(key)||[{n:0,w:0},{n:0,w:0}];let c=cells[i<size?0:1];c.n++;c.w+=Number(r.win===0);groups.set(key,cells)}
  let weight=0,recentN=0,previousN=0,recent=0,previous=0,matched=0;
  for(const [a,b] of groups.values()){if(!a.n||!b.n)continue;let w=Math.min(a.n,b.n);weight+=w;recentN+=a.n;previousN+=b.n;recent+=w*a.w/a.n;previous+=w*b.w/b.n;matched++}
  return {eligible:eligible.length,size,enough:weight>=5,weight,recentN,previousN,matched,recent:weight?recent/weight:null,previous:weight?previous/weight:null,difference:weight?(recent-previous)/weight:null};
 }
 // Captain observations from completed personal matches only. No simulated
 // results or missing opponent/formation history are reconstructed.
 const captains=['Lucario','Gardevoir','Swampert'];
 function captainContext(r){
  if(!r.complete||!Number.isInteger(r.difficulty)||r.mode==='local'||r.mode==='daily')return null;
  let composition;
  if(r.mode==='budget'){
   const first=r.rounds.find(x=>x.r===1)?.team;
   if(!Array.isArray(first)||!first.some(x=>x[0]===r.hero))return null;
   const minis=first.filter(x=>x[0]!==r.hero);
   if(minis.length<3||minis.length>4||new Set(minis.map(x=>x[0])).size!==minis.length||minis.some(x=>x[1]!==0))return null;
   composition=minis.map(x=>x[0]).sort();
  }else{
   if(!r.purchased||deckKey(r)==='unknown')return null;
   composition=r.deck.slice().sort();
  }
  return JSON.stringify([r.mode,r.difficulty,r.balanceVersion??'legacy',scheme(r),composition]);
 }
 function compareCaptains(rows){
  const valid=rows.filter(r=>r.complete&&captains.includes(r.hero)&&[-1,0,1].includes(r.win));
  const summary=captains.map(hero=>{
   const subset=valid.filter(r=>r.hero===hero),n=subset.length,w=subset.filter(r=>r.win===0).length,l=subset.filter(r=>r.win===1).length;
   return {hero,n,w,l,d:n-w-l,rate:n?w/n:null};
  });
  const groups=new Map();
  for(const r of valid){
   const key=captainContext(r);if(key===null)continue;
   const group=groups.get(key)||new Map(),cell=group.get(r.hero)||{n:0,w:0};
   cell.n++;cell.w+=Number(r.win===0);group.set(r.hero,cell);groups.set(key,group);
  }
  const pairs=[];
  for(let i=0;i<captains.length;i++)for(let j=i+1;j<captains.length;j++){
   const a=captains[i],b=captains[j];let weight=0,an=0,bn=0,aw=0,bw=0,contexts=0;
   for(const g of groups.values()){
    const x=g.get(a),y=g.get(b);if(!x||!y)continue;
    const w=Math.min(x.n,y.n);weight+=w;an+=x.n;bn+=y.n;aw+=w*x.w/x.n;bw+=w*y.w/y.n;contexts++;
   }
   pairs.push({a,b,an,bn,weight,contexts,enough:weight>=5,aRate:weight?aw/weight:null,bRate:weight?bw/weight:null,difference:weight?(aw-bw)/weight:null});
  }
  return {summary,pairs,complete:valid.length,excluded:rows.length-valid.length,eligible:valid.filter(r=>captainContext(r)!==null).length};
 }
 function aggregate(rows,filter='all',difficulty='all',balance='all',matchmaker='all',deck='all'){
  const scoped=rows.filter(x=>(filter==='all'?x.mode!=='local':x.mode===filter)&&(difficulty==='all'||x.mode!=='local'&&Number.isInteger(x.difficulty)&&x.difficulty===Number(difficulty)));
  const balanceCounts={all:scoped.length,legacy:scoped.filter(x=>(x.balanceVersion??'legacy')==='legacy').length,'stars-v2':scoped.filter(x=>x.balanceVersion==='stars-v2').length};const v3=scoped.filter(x=>x.balanceVersion==='roster-v3').length;if(v3)balanceCounts['roster-v3']=v3;
  const byRules=scoped.filter(x=>balance==='all'||(x.balanceVersion??'legacy')===balance);
  const schemeCounts={all:byRules.length,classic:0,'adaptive-v1':0,'adaptive-v2':0,other:0};
  for(const r of byRules){const key=scheme(r);schemeCounts[key]=(schemeCounts[key]||0)+1}
  const byScheme=byRules.filter(x=>matchmaker==='all'||scheme(x)===matchmaker),deckCounts={};
  for(const r of byScheme){const key=deckKey(r);deckCounts[key]=(deckCounts[key]||0)+1}
  const history=byScheme.filter(r=>deck==='all'||deckKey(r)===deck);const full=history.filter(x=>x.complete),maps={decks:new Map(),pairs:new Map(),units:new Map(),purchases:new Map(),stars:new Map()};
  const add=(map,key,row,label)=>{let v=map.get(key);if(!v)map.set(key,v={key,label,n:0,w:0,l:0,d:0});v.n++;if(row.win===0)v.w++;else if(row.win===1)v.l++;else v.d++};
  for(let row of full){
   if(row.deck?.length===5)add(maps.decks,row.hero+'|'+row.deck.slice().sort().join(','),row,[row.hero,...row.deck.slice().sort()]);
   let seen=new Set(),pairs=new Set(),stars=new Set();
   for(let round of row.rounds){
    const minis=round.team.filter(u=>u[0]!==row.hero);
    for(let [name,s] of minis){seen.add(name);if(s>0&&row.purchased)stars.add(name)}
    for(let i=0;i<minis.length;i++)for(let j=i+1;j<minis.length;j++)pairs.add([minis[i][0],minis[j][0]].sort().join('|'))
   }
   for(let name of seen){add(maps.units,name,row,[name]);if(row.purchased)add(maps.purchases,name,row,[name])}
   for(let key of pairs)add(maps.pairs,key,row,key.split('|'));
   for(let name of stars)add(maps.stars,name,row,[name]);
  }
  const finalize=map=>[...map.values()].map(v=>({...v,rate:v.w/v.n,lower:wilson(v.w,v.n)})).sort((a,b)=>(b.n>=5)-(a.n>=5)||b.lower-a.lower||b.n-a.n||a.key.localeCompare(b.key));
  const purchases=finalize(maps.purchases).map(r=>({...r,comparison:comparePurchase(full,r.key,true)}));
  return {history,full,balanceCounts,schemeCounts,deckCounts,trend:compareRecent(history),captains:compareCaptains(history),win:history.filter(r=>r.win===0).length,loss:history.filter(r=>r.win===1).length,draw:history.filter(r=>r.win===-1).length,...Object.fromEntries(Object.entries(maps).filter(([k])=>k!=='purchases').map(([k,v])=>[k,finalize(v)])),purchases};
 }
 // Compare only completed accumulative-shop AI matches with the same mode,
 // difficulty, captain and offered deck. Both groups must have the Pokémon
 // available before the match. Equal stratum weights on both sides.
 function comparePurchase(rows,name,detail=false){
  const groups=new Map();
  for(const r of rows){
   if(!r.complete||!r.purchased||r.mode==='local'||!Number.isInteger(r.difficulty)||!Array.isArray(r.deck)||!r.deck.includes(name))continue;
   const key=comparableKey(r);if(!key)continue;
   const group=groups.get(key)||[{n:0,w:0},{n:0,w:0}];groups.set(key,group);
   const bought=r.rounds.some(round=>round.team.some(v=>v[0]===name)),cell=group[bought?0:1];
   cell.n++;cell.w+=Number(r.win===0);
  }
  let withN=0,withoutN=0,weight=0,withRate=0,withoutRate=0,matched=0,available=0,rawWith=0,rawWithout=0;
  for(const [a,b] of groups.values()){
   available+=a.n+b.n;rawWith+=a.n;rawWithout+=b.n;
   if(!a.n||!b.n)continue;
   matched++;const w=Math.min(a.n,b.n);weight+=w;withN+=a.n;withoutN+=b.n;withRate+=w*a.w/a.n;withoutRate+=w*b.w/b.n;
  }
  const enough=withN>=5&&withoutN>=5&&weight>=5;
  return {withN,withoutN,weight,matched,available,...(detail?{rawWith,rawWithout}:{}),enough,withRate:weight?withRate/weight:null,withoutRate:weight?withoutRate/weight:null,difference:weight?(withRate-withoutRate)/weight:null};
 }
 return {MAX,MODE,begin,round,record,load,add,aggregate,wilson,comparePurchase,compareRecent,compareCaptains,deckKey,scheme};
});

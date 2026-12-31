const fs=require('fs');const E=require('./engine');
const input=JSON.parse(fs.readFileSync(process.argv[2]||'rank131-7320900.json'));
const mean=x=>x.reduce((s,n)=>s+n,0)/x.length,round=x=>Math.round(x*100)/100;
function quant(x,p){let a=[...x].sort((a,b)=>a-b);return a[Math.floor((a.length-1)*p)]}
function streaks(rows){let run=0,long=0,w=0,maxW=0,five=0;for(let x of rows){if(x.win===0){++run;w=0;long=Math.max(run,long);if(run===5)five++}else if(x.win===1){++w;run=0;maxW=Math.max(w,maxW)}else{run=w=0}}return {long,maxW,five}}
function summary(a){return {n:a.length,win:round(100*mean(a.map(x=>x.win))),expected:round(100*mean(a.map(x=>x.expected))),opponent:round(mean(a.map(x=>x.opp))),trophyDelta:round(mean(a.map(x=>x.t2-x.t))),ratingDelta:round(mean(a.map(x=>x.r2-x.r))),style:[0,1,2,3,4].map(s=>a.filter(x=>x.style===s).length),name:new Set(a.map(x=>x.name)).size,deck:new Set(a.map(x=>x.deck)).size,hero:new Set(a.map(x=>x.hero)).size,combos:new Set(a.map(x=>[x.name,x.deck,x.hero].join('/'))).size}}
const grid=input.grid.map(({rows,...r})=>({...r,...summary(rows)}));
const seasons=[];for(let policy of ['beginner','simple','coach'])for(let initial of [[0,1000],[450,1250],[1000,1600]]){
 let group=input.seasons.filter(x=>x.policy===policy&&x.initial.join()===initial.join()),rows=group.flatMap(x=>x.rows);
 const f=group.map(x=>x.rows.at(-1)),st=group.map(x=>streaks(x.rows));
 const last=group.flatMap(x=>x.rows.slice(-20)),first=group.flatMap(x=>x.rows.slice(0,20));
 seasons.push({policy,initial,n:group.length,...summary(rows),first:summary(first),last:summary(last),finalT:[0,.25,.5,.75,1].map(p=>quant(f.map(x=>x.t2),p)),finalR:[0,.25,.5,.75,1].map(p=>quant(f.map(x=>x.r2),p)),streak:[0,.5,1].map(p=>quant(st.map(x=>x.long),p)),five:st.filter(x=>x.five>0).length,
 repeat:round(100*group.reduce((n,x)=>n+x.rows.slice(1).filter((y,i)=>y.name===x.rows[i].name).length,0)/(group.length*(input.L-1))),
 repeatCombo:round(100*group.reduce((n,x)=>n+x.rows.slice(1).filter((y,i)=>y.hero===x.rows[i].hero&&y.deck===x.rows[i].deck&&y.name===x.rows[i].name).length,0)/(group.length*(input.L-1)))});
}
const style=Object.fromEntries(['beginner','simple','coach'].map(p=>[p,[0,1,2,3,4].map(s=>summary(input.grid.filter(x=>x.policy===p).flatMap(x=>x.rows).filter(x=>x.style===s)))]));
const cliff=Object.fromEntries(['beginner','simple','coach'].map(p=>{
 const a=input.grid.find(x=>x.policy===p&&x.t===0&&x.rating===1100).rows,b=input.grid.find(x=>x.policy===p&&x.t===50&&x.rating===1100).rows;
 const d=a.map((r,i)=>100*(b[i].win-r.win)),rng=E.rng(input.start^7),boot=Array.from({length:4000},()=>mean(Array.from({length:d.length},()=>d[Math.floor(rng()*d.length)]))).sort((a,b)=>a-b);
 return [p,{difference:round(mean(d)),ci:[round(boot[100]),round(boot[3899])]}]
}));
let output={seed:input.start,grid,seasons,style,cliff};fs.writeFileSync('rank131-summary.json',JSON.stringify(output,null,2));
console.table(seasons.map(s=>({policy:s.policy,initial:s.initial.join('/'),win:s.win,expected:s.expected,first:s.first.win,last:s.last.win,finalT:s.finalT.join('/'),finalR:s.finalR.join('/'),streak:s.streak.join('/'),five:s.five,repeat:s.repeat,repeatCombo:s.repeatCombo})));
for(const p of Object.keys(style)) console.log(p,style[p].map(s=>[s.n,s.win,s.expected,s.ratingDelta]));

const vm=require('node:vm'),fs=require('node:fs'),A=require('node:assert/strict'),E=require('./engine.js');
const html=fs.readFileSync('index.html','utf8'),s=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]),template=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template156-reference.html','utf8');
let app={innerHTML:'',addEventListener(){},append(){}},map=new Map(),ctx=vm.createContext({document:{getElementById:()=>app},window:{scrollTo(){}},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout(){}});
for(let x of s)vm.runInContext(x.replace('menu();})();','globalThis.test={matchRoundSequence,matchRoundsHTML,rankResultActions,rankResultTip,roundLearning,finalReviewHTML};menu();})();'),ctx);
const t=ctx.test, before=JSON.stringify([...map]),modes=[{ranked:{format:'bo3'}},{league:{}},{cup:{}},{daily:{}},{matchType:'quick'},{matchType:'budget'},{matchType:'classic'},{mode:'local',matchType:'classic'}];let count=0,invalid=0,draw=0,local=0;
for(let m of modes){
 let limits=E.matchLimits(m);
 function walk(g){
  for(let w of [-1,0,1]){
   let v=structuredClone(g);v.round=v.history.length+1;v.phase='prep';A(E.settle(v,{win:w,frames:[{}]}));if(v.winner===null){walk(v);continue;}
   count++;if(v.winner===-1)draw++;
   A.deepEqual(Array.from(t.matchRoundSequence(v)),v.history);
   let h=t.matchRoundsHTML(v);if(v.round===1)A.equal(h,'');else{A.equal((h.match(/aria-label="Ronda /g)||[]).length,v.round);if(m.mode==='local'){local++;A(!/Victoria|Derrota/.test(h));} }
   for(let bad of [{...v,history:[]},{...v,round:v.round+1},{...v,phase:'prep'},{...v,last:{win:9}},{...v,score:[99,99]},{...v,history:undefined},{...v,academy:true}]){
    A.equal(t.matchRoundSequence(bad),null);A.equal(t.matchRoundsHTML(bad),'');invalid++;
   }
   let a=t.rankResultActions(v);A.equal((a.match(/data-act="reviewLast"/g)||[]).length,1);A.equal((a.match(/data-act="rankAgain"/g)||[]).length,1);A(!t.rankResultActions({...v,last:null}).includes('reviewLast'));
  }
 }
 walk({mode:'ai',...m,score:[0,0],history:[],round:1,winner:null,phase:'prep'});
}
A.equal(JSON.stringify([...map]),before);
for(let name of ['roundLearning','learningHTML','finalReviewHTML','rankProgress','rankForm','syncOutcome','openLastRank','rankedPage','fight','save','archiveStats']){
 const get=s=>{let i=s.indexOf('function '+name+'('),j=s.indexOf('\nfunction ',i+1);return s.slice(i,j)};
 // finalReviewHTML has unchanged implementation; new helpers immediately before it, not after.
 A.equal(get(template),get(ref),name);
}
console.log('PASS terminal histories across eight modes; rejects partial/invalid histories, no new writes, exact prior outcome code',{count,invalid,draw,local});

const S=require('./stats136-reference'),deck=['Greninja','Ampharos','Snorlax','Breloom','Magneton'];
let r=(i,win,style,marker,complete=true)=>({id:'m'+i,at:i,mode:'ranked',hero:'Lucario',deck,complete,purchased:true,win,score:win===0?[2,0]:[0,2],difficulty:style,matchmaker:marker,balanceVersion:'roster-v3',rounds:[{r:1,win,team:[['Lucario',0],['Greninja',0]]}]});
const rows=[...Array.from({length:10},(_,i)=>r(i,i<8?0:1,0,'adaptive-v1')),...Array.from({length:10},(_,i)=>r(i+10,i<2?0:1,4,'adaptive-v2'))];
console.log('Mixed protocols',S.aggregate(rows,'ranked').history.length,'no direct scheme or deck filter support');
console.log('Rival styles',require('./engine').rankStyles);
console.log('old display hard-coded',require('fs').readFileSync('template-136-reference.html','utf8').match(/const statDifficultyNames=\[[^\]]+\]/)[0]);

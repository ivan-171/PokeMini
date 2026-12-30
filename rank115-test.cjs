const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const t=fs.readFileSync('template.html','utf8'),c=vm.createContext({E,esc:s=>String(s),img:n=>n,signed:n=>(n>0?'+':'')+n});
vm.runInContext(t.slice(t.indexOf('function rankRecent'),t.indexOf('function rankProgress')),c);
let matches=0,up=0,down=0;for(let i=0;i<200;i++){
 let p=E.profile(),q=E.rankedProfile(p);
 q.trophies=E.rankArenas[i%6].min+(i%2?1:0);q.bestTrophies=q.trophies;
 for(let j=0;j<30;j++){
 const g=E.newRankedQuick(p,i*400+j,'Lucario',E.decks.balanced);
 const before=q.trophies,rb=q.rating;g.winner=(i+j)%5<3?0:(i+j)%5===3?1:-1;g.score=g.winner===0?[2,0]:g.winner===1?[0,2]:[1,1];if(g.winner===-1)g.history=[{win:0},{win:1},{win:-1},{win:-1},{win:-1}];if(!E.recordRanked(p,g)){if(g.winner===-1)continue;throw Error('invalid outcome')}
 const row=q.history[0],d=c.rankTransition(row);a.equal(d.before,before);a.equal(d.after,q.trophies);a.equal(d.eloBefore,rb);a.equal(d.eloAfter,q.rating);
 a.equal(d.shift,Math.sign(E.rankArena(q.trophies).index-E.rankArena(before).index));if(d.shift>0)up++;if(d.shift<0)down++;
 let f=c.rankRecent(q);a(f.recent.length<=5);a.equal(f.recent.at(-1).seq,q.matches);
 const html=c.rankHistoryHTML(q);a(html.includes(row.rival));if(q.history.length>5)a(/duelo(?:s)? anterior(?:es)?/.test(html));matches++;
 }
}
let seq=(winner,n)=>({winner,seq:n});
let f=c.rankRecent({matches:30,history:[seq(0,30),seq(0,29)]});a.equal(f.streak,2);a.equal(f.lower,true);
f=c.rankRecent({matches:2,history:[seq(1,2),seq(1,1)]});a.equal(f.streak,2);a.equal(f.lower,false);
f=c.rankRecent({matches:6,history:[seq(0,5)]});a.equal(f.known,0);
f=c.rankRecent({matches:9,history:[seq(-1,9),seq(0,8)]});a.equal(f.streak,0);
a.equal(c.rankTransition(null),null);a(c.rankHistoryHTML({matches:35,history:[]}).includes('No hay duelos'));
a(up>0&&down>0);console.log('PASS', {matches,up,down,partialAndGap:true});

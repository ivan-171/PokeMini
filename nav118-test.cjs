const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict'),crypto=require('crypto');
const s=fs.readFileSync('template.html','utf8');
const routes={prep:'prep',handoff:'handoff',battle:'viewBattle',result:'result',custom:'customPage',deck:'deckPage',ranked:'rankedPage',league:'leaguePage',leagueReady:'leagueReady',cup:'cupPage',daily:'dailyPage',academy:'academyPage',records:'records',menu:'menu'};
let chosen=[];
const c=vm.createContext({E,app:{},window:{},dexOrigin:null,dexBack:null,dailySelected:'2026-12-30',...Object.fromEntries(Object.values(routes).map(n=>[n,(...args)=>chosen.push([n,...args])]))});
vm.runInContext(s.slice(s.indexOf('function dexReturn(){'),s.indexOf('function currentRules(){'))+s.slice(s.indexOf('function lastRankAvailable'),s.indexOf('function openLastRank')),c);
for(let [page,fn] of Object.entries(routes)){c.dexBack=page;c.dexReturn();let got=chosen.pop();a.equal(got[0],fn);if(page==='daily')a.equal(got[1],'2026-12-30')}
let cases=0;const variants=[{}, {matchType:'quick'}, {matchType:'budget'}, {daily:true,matchType:'budget'}, {league:true}, {cup:true}, {ranked:{format:'bo3'}}, {academy:{index:0},matchType:'quick'}];
for(let x of variants)for(const page of ['prep','handoff','battle','result','leagueReady']){let r=c.rulesContext(page,x,'classic'),v=E.matchLimits(x);a.equal(r.wins,v.wins);a.equal(r.limit,v.limit);a.equal(r.budget,!!x.daily||x.matchType==='budget'&&!x.cup);cases++}
a.equal(c.rulesContext('daily',{},'classic').budget,true);a.equal(c.rulesContext('custom',{},'budget').limit,5);a.equal(c.rulesContext('league',{},'budget').wins,3);a.equal(c.rulesContext('cup',{},'budget').budget,false);
for(let i=0;i<100;i++){let q={matches:16},slot={ranked:{seq:i%3===0?16:15},winner:[0,1,-1,null,undefined][i%5],last:{frames:i%2?[]:[{}]}};a.equal(c.lastRankAvailable(q,slot),i%3===0&&i%5<3&&i%2===0)}
const keys=[...s.matchAll(/['"]pokemini-[a-zA-Z0-9-]+['"]/g)].map(m=>m[0]).filter(k=>!k.includes('pokemini-first-guide-v120')&&!k.includes('pokemini-stats-v122')).sort();
a.equal(crypto.createHash('sha256').update(JSON.stringify(keys)).digest('hex'),'eee726b73136dd4ff46605cd9359a7a9f5777b7eebefc6f9db616bf33fb1d450');
a(s.includes("if(a==='dexback'){dexReturn();return}"));a(s.includes("app.addEventListener('keydown',sheetKeys)"));a(s.includes("if(a==='close'){closeSheet();return}"));
for(const m of fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
console.log('PASS 14 exact routes, '+cases+' context-specific rule cases, 100 last-result eligibility fixtures, unchanged save keys and script syntax');

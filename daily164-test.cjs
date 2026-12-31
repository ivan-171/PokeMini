const fs=require('fs'),vm=require('vm'),A=require('node:assert/strict'),E=require('./engine');
const html=fs.readFileSync('index.html','utf8'),ref=fs.readFileSync('template164-reference.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const kDaily='pokemini-daily-v80',kProfile='pokemini-profile-v4',kRank='pokemini-ranked-v81',kBack='pokemini-ranked-backup',kStats='pokemini-stats-v122';
function setup(date,pending=null,prior=null,confirmChoice=false){
 let clock=new Date(date+'T23:59:59').getTime(),calls=[],focus=[],scroll=[],events={},confirms=0;
 class D extends Date{constructor(...a){super(...(a.length?a:[clock]))}static now(){return clock}}
 const p=prior||E.profile(),r=E.rankedProfile(p);r.rating=1040;r.trophies=100;r.bestTrophies=100;
 const rank=E.newRankedQuick(E.clone(p),12345,'Lucario',E.decks.balanced,'own',E.CURRENT_BALANCE);rank.ranked.ready=true;
 const map=new Map([[kProfile,JSON.stringify(p)],[kRank,JSON.stringify(rank)],[kBack,JSON.stringify(r)]]);
 if(pending)map.set(kDaily,JSON.stringify(pending));
 const badge={textContent:''},app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){},querySelector(q){return q==='[data-daily-lobby]'?badge:{focus(){focus.push(q)}}}},doc={getElementById:()=>app,querySelector:()=>null,addEventListener(n,f){events[n]=f},activeElement:null,hidden:false},window={scrollY:0,scrollTo(x,y){scroll.push(y)},addEventListener(n,f){events[n]=f},setInterval(f,ms){A.equal(ms,60000);events.timer=f}};
 const ctx=vm.createContext({Date:D,document:doc,window,localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>{calls.push(k);map.set(k,String(v))},removeItem:k=>map.delete(k)},console,setTimeout:()=>0,clearTimeout(){},confirm:()=>{confirms++;return confirmChoice}});
 for(let x of scripts)vm.runInContext(x.replace('menu();})();','globalThis.test={dailyPage,refreshDailyDate,dailyBegin,dailyResult,get(){return {screen,dailyGame,dailySelected,dailyRenderedToday,g,profile,rankedGame}},finish(names){for(let n of names)if(!E.budgetAdd(g.teams[0],n))throw Error(n);E.arrangeTeam(g.teams[0]);E.settle(g,E.battle(g.teams,g.seed+1237,false));syncOutcome();save();dailyResult();},rendered(){return dailyRenderedToday}};menu();})();'),ctx);
 const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n)},disabled:false})}});
 const state=()=>JSON.parse(JSON.stringify(ctx.test.get()));
 const setDate=d=>{clock=new Date(d+'T00:00:00').getTime()};
 return {ctx,map,app,state,focus,scroll,click,events,doc,badge,calls,setDate,confirms:()=>confirms,rank};
}
const today='2027-01-01',yesterday='2026-12-31',older='2026-12-24';
const pending=E.newDaily(yesterday);A(E.budgetAdd(pending.teams[0],'Breloom'));
const raw=JSON.stringify(pending);
let u=setup(today,pending);A.match(u.app.innerHTML,/En curso · 31\/12/);u.click('daily');A.equal(u.state().dailySelected,yesterday);A.match(u.app.innerHTML,/CONTINUAR RETO/);A.equal(u.map.get(kDaily),raw);u.click('dailyStart');A.equal(u.state().g.daily.day,yesterday);A(u.state().g.teams[0].team.some(x=>x.name==='Breloom'));u.click('home');u.click('daily');A.equal(u.state().dailySelected,yesterday);
u.click('dailyDate',today);A.equal(u.state().dailySelected,today);A.match(u.app.innerHTML,/CAMBIAR DE RETO/);A.match(u.app.innerHTML,/HOY · 01\/01/);u.click('dailyStart');A.equal(u.confirms(),1);A.equal(u.map.get(kDaily),raw);u.click('dailyResumeOther');A.equal(u.state().g.daily.day,yesterday);A.equal(u.confirms(),1);
const old=E.newDaily(older);u=setup(today,old);u.click('daily');A.equal(u.state().dailySelected,older);A.match(u.app.innerHTML,/2026-12-24/);u.click('dailyStart');A.equal(u.state().g.daily.day,older);
const findGold=day=>{for(let z of E.budgetRosters){let g=E.newDaily(day);for(let n of z.names)E.budgetAdd(g.teams[0],n);E.arrangeTeam(g.teams[0]);E.settle(g,E.battle(g.teams,g.seed+1237,false));if(E.dailyStars(g)===3)return z.names}throw Error(day)};
let gold=findGold(older);u.ctx.test.finish(gold);A.equal(u.state().profile.daily.entries[older].best,3);A.equal(u.state().profile.daily.entries[today],undefined);A.match(u.app.innerHTML,/VER RETOS RECIENTES/);A.doesNotMatch(u.app.innerHTML,/OTRO INTENTO/);u.click('daily');A.equal(u.state().dailySelected,today);A.equal(u.state().profile.daily.entries[older].attempts,1);
u=setup(yesterday);u.click('daily');A.equal(u.state().dailySelected,yesterday);u.setDate(today);u.doc.activeElement={dataset:{act:'dailyStart'}};u.click('dailyStart');A.equal(u.state().screen,'daily');A.equal(u.state().dailySelected,today);A(!u.map.has(kDaily));A(u.focus.some(x=>x.includes('dailyStart')));u.click('dailyStart');A.equal(u.state().g.daily.day,today);
u=setup(yesterday,pending);u.click('daily');u.setDate(today);u.events.focus();A.equal(u.state().dailySelected,yesterday);A.match(u.app.innerHTML,/CONTINUAR RETO/);A.equal(u.map.get(kDaily),raw);u.click('dailyStart');A.equal(u.state().g.daily.day,yesterday);u.setDate('2027-01-09');u.events.visibilitychange();A.equal(u.state().screen,'prep');A.equal(u.state().g.daily.day,yesterday);A.equal(u.map.get(kDaily),raw);
u=setup(yesterday,null);u.click('daily');u.click('dailyDate','2026-12-30');u.setDate(today);u.events.focus();A.equal(u.state().dailySelected,'2026-12-30');A.match(u.app.innerHTML,/2026-12-30/);
u=setup(yesterday,null);u.click('daily');u.setDate(today);u.doc.hidden=true;u.events.visibilitychange();A.equal(u.state().dailySelected,yesterday);u.doc.hidden=false;u.events.visibilitychange();A.equal(u.state().dailySelected,today);
u=setup(today,pending,null,true);u.click('daily');u.click('dailyDate',today);u.click('dailyStart');A.equal(u.confirms(),1);A.equal(u.state().g.daily.day,today);A.notEqual(u.map.get(kDaily),raw);
u=setup(yesterday);u.click('daily');u.click('dailyStart');u.setDate(today);u.ctx.test.finish(findGold(yesterday));let st=u.state();A.equal(st.profile.daily.entries[yesterday].best,3);A.equal(st.profile.daily.entries[today],undefined);A.match(u.app.innerHTML,/OTRO INTENTO/);A.equal(E.rankedProfile(st.profile).trophies,100);A.equal(E.rankedProfile(st.profile).rating,1040);A.equal(u.map.get(kRank),JSON.stringify(u.rank));u.click('dailyRetry');A.equal(u.state().g.daily.day,yesterday);A.equal(u.state().g.daily.attempt,2);A.equal(u.state().profile.daily.entries[yesterday].best,3);
u=setup(today,null);u.click('daily');u.click('dailyStart');u.ctx.test.finish(findGold(today));u.click('home');A.match(u.app.innerHTML,/Hoy · 3\/3 medallas/);u.setDate('2027-01-02');u.events.focus();A.equal(u.badge.textContent,'Nuevo reto hoy');A.equal(u.state().profile.daily.entries[today].best,3);
u=setup(yesterday);u.click('daily');u.setDate(today);u.doc.activeElement={dataset:{act:'dailyDate'}};u.click('dailyDate',yesterday);A.equal(u.state().dailySelected,today);A(!u.map.has(kDaily));u.click('dailyDate',yesterday);A.equal(u.state().dailySelected,yesterday);
u.setDate('2027-01-02');u.events.timer();A.equal(u.state().dailySelected,yesterday);u.click('dailyStart');let before=JSON.stringify(u.state().g);u.setDate('2027-01-03');u.events.timer();A.equal(JSON.stringify(u.state().g),before);
const dz=['2026-12-31','2027-01-01','2028-02-29','2028-03-01','2027-03-28','2027-10-31'];
for(let d of dz){let p=E.newDaily(d);let z=setup(d,p);let rank=z.map.get(kRank);z.click('daily');A.equal(z.state().dailySelected,d);z.click('dailyStart');A.equal(z.state().g.daily.day,d);A(z.state().g.daily.attempt===1);z.click('home');A.equal(z.map.get(kRank),rank)}
console.log('PASS daily 16.4: return, old attempt, date rollover, explicit switch, previous selection, visibility, finished expired, gold attribution & replay, rank preserved; 6 calendar boundary dates.');

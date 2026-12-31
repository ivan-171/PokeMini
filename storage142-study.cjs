const E=require('./engine.js'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=process.argv[2]||'index.html',scripts=[...fs.readFileSync(source,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const map=new Map(),key='pokemini-profile-v4',slot='pokemini-ranked-v81',custom='pokemini-v1',stats='pokemini-stats-v122',cp='pokemini-cup-v4',bk='pokemini-ranked-backup';
const get=k=>JSON.parse(map.get(k)??'null'),put=(k,v)=>map.set(k,JSON.stringify(v)),clone=v=>JSON.parse(JSON.stringify(v));
let failRead=false,failWrite=new Set();
function ui(){let reload=0,app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},overlay={hidden:true,addEventListener(n,f){this[n]=f},querySelector(){return null}},input={value:'',focus(){},select(){}};
 const localStorage={getItem:k=>{if(failRead)throw Error('Storage disabled');return map.get(k)??null},setItem:(k,v)=>{if(failWrite.has(k))throw Error('Quota exhausted');map.set(k,String(v))},removeItem:k=>map.delete(k)};
 const document={getElementById:n=>n==='app'?app:n==='saveConflict'?overlay:n==='rankSaveCode'?input:null,querySelector:()=>null,querySelectorAll:()=>[]},window={scrollTo(){},location:{reload(){reload++}},addEventListener(n,f){this[n]=f}};
 let c=vm.createContext({document,window,localStorage,console,setTimeout:()=>0,clearTimeout(){},matchMedia:()=>({matches:false}),confirm:()=>true});for(let s of scripts)vm.runInContext(s,c);
 const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n)},disabled:false})}});
 return {app,overlay,click,input,window,reload:()=>reload}
}
function seed(){map.clear();let p=E.profile();let r=E.rankedProfile(p);r.rating=1040;r.trophies=100;r.bestTrophies=100;r.matches=2;r.wins=2;put(key,p);return p}
let mode=process.argv[3]||'baseline',newer=mode==='fixed';
let p=seed(),a=ui(),b=ui();a.click('rankStart','own');let started=get(slot);b.click('rankStart','random');let after=get(slot);
console.log('rank simultaneous starts', {a:started.seed,b:after.seed,same:started.seed===after.seed,blocked:!b.overlay.hidden});
if(newer){A.deepEqual(after,started);A(!b.overlay.hidden)}else A.notEqual(after.seed,started.seed);
p=seed();let g=E.fresh('Lucario','Swampert',876);g.mode='ai';g.matchType='classic';E.enableBalance(g,E.CURRENT_BALANCE);put(custom,g);a=ui();b=ui();a.click('custom');a.click('resume');b.click('custom');b.click('resume');let opts=g.teams[0].offers.filter(n=>E.canBuy(g.teams[0],n));A(opts.length>=2);a.click('buy',opts[0]);let saved=get(custom);b.click('buy',opts[1]);let current=get(custom);
console.log('custom stale purchase', {first:opts[0],second:opts[1],same:JSON.stringify(current)===JSON.stringify(saved),blocked:!b.overlay.hidden});
if(newer){A.deepEqual(current,saved);A(!b.overlay.hidden)}else A.notDeepEqual(current,saved);
// Cross-mode stale profile: A starts league, B completes rapid local custom and syncs result.
p=seed();a=ui();b=ui();a.click('league');a.click('leagueNew');let league=get(key);A(league.league.current);b.click('custom');b.click('mode','local');b.click('matchStyle','quick');b.click('start');let stored=get(custom);
if(newer){A(!b.overlay.hidden);A.deepEqual(get(key),league);A.equal(stored,null)}else{
 A(stored);b.click('fight');b.click('handoff');b.click('fight');let q=get(key);console.log('cross-mode profile lost league',!!q?.league?.current===false);
 // A round can be a draw and not finish; simulate an immediate terminal state using a real result fixture instead.
 while(get(custom).winner===null){b.click('next');b.click('fight');b.click('handoff');b.click('fight')}
 A(!get(key).league?.current);
}
if(newer)console.log('cross-mode profile', {preserved:!!get(key).league.current,blocked:!b.overlay.hidden});
if(newer){
 // Every persisted domain observed; storage event or next user action must catch it.
 const suffixes=['profile-v4','ranked-backup','ranked-backup-previous','v1','ranked-v81','league-v82','cup-v4','cup-game-v90','daily-v80','stats-v122','decks','captains-v90','academy-v50','custom-v90','match-style-v50','deck-library-v157'];
 let events=0;
 for(let suffix of suffixes)for(let notified of [false,true]){
  seed();const one=ui(),k='pokemini-'+suffix;
  // Simulate external write or removal, without accessing any production profile.
  const before=map.get(k);if(before!==undefined)map.delete(k);else put(k,{external:1});
  if(notified)one.window.storage({key:k});
  const snap=[...map];one.click('rankStart','own');A.deepEqual([...map],snap);A(!one.overlay.hidden);A(one.app.inert);events++;
 }
 // Clearing storage is a change, even if it is the only tracked record.
 seed();a=ui();map.clear();a.window.storage({key:null});A(!a.overlay.hidden);a.click('rankStart','own');A.equal(map.size,0);
 a.overlay.click({target:{closest:()=>true}});A.equal(a.reload(),1);
 // No-op writes (same value) and non-progress UI options don't force a reload.
 seed();a=ui();const latest=get(bk);put(bk,latest);a.window.storage({key:bk});A(a.overlay.hidden);put('pokemini-playback-v47','clear');a.window.storage({key:'pokemini-playback-v47'});A(a.overlay.hidden);
 a.click('rankStart','own');A(get(slot));A(a.overlay.hidden);
 // New session can resume actual A slot, own writes don't cause warning.
 let prior=get(slot);b=ui();A(b.overlay.hidden);b.click('rankStart','own');A.deepEqual(get(slot),prior);let affordable=prior.teams[0].offers.find(n=>E.canBuy(prior.teams[0],n));b.click('buy',affordable);A(b.overlay.hidden);A(get(slot).teams[0].team.some(u=>u.name===affordable));a.window.storage({key:slot});A(!a.overlay.hidden);
 // Read denial at initialization: in-memory gameplay available, no silent writes;
 // after read access returns, unknown baseline can't overwrite existing state.
 seed();const snapshot=[...map];failRead=true;a=ui();a.click('rankStart','own');A(a.app.innerHTML.includes('No se ha podido guardar'));A.deepEqual([...map],snapshot);failRead=false;a.click('home');A(!a.overlay.hidden);A.deepEqual([...map],snapshot);
 // Quota failure keeps the warning and allows play, without losing other slots.
 seed();a=ui();failWrite.add(slot);a.click('rankStart','own');A(a.app.innerHTML.includes('No se ha podido guardar'));A.equal(get(slot),null);A(a.overlay.hidden);failWrite.clear();
 console.log('PASS', {trackedDomains:suffixes.length,events,clear:true,sameValue:true,nonProgress:true,ownWrites:true,readDenied:true,quotaDenied:true,resumeLatest:true});
}

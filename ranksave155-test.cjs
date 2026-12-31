const vm=require('node:vm'),fs=require('node:fs'),A=require('node:assert/strict'),E=require('./engine.js');
const template=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template155-reference.html','utf8'),html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const K='pokemini-profile-v4',BK='pokemini-ranked-backup',PREV='pokemini-ranked-backup-previous',SLOT='pokemini-ranked-v81',DECKS='pokemini-decks',STATS='pokemini-stats-v122';
function profileOf(count,seed=100){let p=E.profile();for(let i=0;i<count;i++){let g=E.newRankedQuick(p,seed+i,'Lucario',E.decks.balanced);g.winner=i%4===0?1:0;g.score=g.winner?[0,2]:[2,0];A(E.recordRanked(p,g))}return p}
const code=q=>JSON.stringify({game:'PokeMini',version:1,ranked:q});
function run(p,{active=false,confirm=true,clip='ok'}={}){
 const map=new Map([[K,JSON.stringify(p)],[BK,JSON.stringify(p.ranked||E.rankedProfile(p))],[DECKS,JSON.stringify([E.decks.balanced,E.decks.control])],[STATS,JSON.stringify({v:1,total:0,rows:[]})]]);
 if(active){let g=E.newRankedQuick(p,999,'Lucario',E.decks.balanced,'own');g.ranked.ready=true;map.set(SLOT,JSON.stringify(g));}
 let markup='',input,panel,copyStatus,restoreStatus,scrolls=[],selected=[],confirmCalls=[],clipCalls=[],denied=new Set();
 const app={get innerHTML(){return markup},set innerHTML(h){markup=h;if(h.includes('id="rankSaveCode"')){input={value:'',focus(o){this.focused=o},select(){selected.push(this.value)}};panel={focus(o){this.focused=o},scrollIntoView(o){scrolls.push(o.block)}};copyStatus={textContent:''};restoreStatus={textContent:(h.match(/id="rankRestoreStatus" role="status"[^>]*>([^<]*)/)[1]||'')}}else{input=panel=copyStatus=restoreStatus=null}},addEventListener(n,f){this[n]=f},append(){}};
 const doc={getElementById:n=>n==='app'?app:n==='rankSaveCode'?input:n==='rankSavePanel'?panel:n==='rankCopyStatus'?copyStatus:n==='rankRestoreStatus'?restoreStatus:null,querySelector:n=>n==='.rankSave .saveStatus[role=status]'?restoreStatus:null};
 const localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(denied.has(k))throw Error('QuotaExceeded');map.set(k,String(v))},removeItem:k=>map.delete(k)};
 const navigator=clip==='absent'?undefined:{clipboard:{writeText:async text=>{clipCalls.push(text);if(clip==='fail')throw Error('denied')}}};
 const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage,navigator,console,setTimeout:()=>0,clearTimeout(){},confirm(msg){confirmCalls.push(msg);return confirm}});
 for(let s of scripts)vm.runInContext(s.replace('menu();})();','globalThis.test={copyRankCode,exportRank,restoreRank,validRank,retryPendingWrites};menu();})();'),ctx);
 const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n},disabled:false})}});
 click('ranked');return {app,click,ctx,map,denied,get input(){return input},get panel(){return panel},get copyStatus(){return copyStatus.textContent},get restoreStatus(){return restoreStatus.textContent},scrolls,selected,clipCalls,confirmCalls,get rank(){return JSON.parse(map.get(K)).ranked}};
}
let checks=0,accepted=0,rejected=0,cancels=0,failures=0,copies=0;
function testReject(p,raw,expect,opts={}){
 const u=run(p,opts),before=JSON.stringify([...u.map]),prev=raw;u.input.value=raw;u.click('rankImport');
 A.equal(u.input.value,prev);A(u.restoreStatus.includes(expect));A.equal(JSON.stringify([...u.map]),before);A.equal(u.scrolls.at(-1),'center');A.equal(u.confirmCalls.length,opts.confirm===false?1:0);if(opts.confirm===false)cancels++;else rejected++;const oldScope=u.rank;u.input.value="edited code";u.app.input({target:{id:"rankSaveCode"}});A.equal(u.restoreStatus,"");A.equal(u.input.value,"edited code");A.deepEqual(u.rank,oldScope);checks++;
}
(async()=>{
 for(const count of [2,5,21])for(let seed=1;seed<=12;seed++){
  const p=profileOf(count,seed+100),q=p.ranked,older=profileOf(count-1,seed+100).ranked,newer=profileOf(count+1,seed+100).ranked;
  for(const raw of ['not a code','<img src=x onerror=alert(1)>',JSON.stringify({game:'PokeMini',version:2,ranked:q}),code({...q,rating:399}),code({...q,bestTrophies:-1}),code({...q,history:[...q.history,...Array(21).fill(q.history[0])]} )])testReject(p,raw,'no es válido');
  testReject(p,code(older),'anterior');testReject(p,code(q),'Termina tu',{active:true});testReject(p,code(newer),'cancelada',{confirm:false});
  for(const candidate of [q,newer]){const u=run(p),before=JSON.stringify([...u.map].filter(([k])=>![K,BK].includes(k))),raw=code(candidate);u.input.value=raw;u.click('rankImport');A.equal(u.input.value,raw);A.equal(u.restoreStatus,'Progreso restaurado.');A.deepEqual(u.rank,candidate);A.deepEqual(JSON.parse(u.map.get(BK)),candidate);A.equal(JSON.stringify([...u.map].filter(([k])=>![K,BK].includes(k))),before);A.equal(u.confirmCalls.length,1);A(u.confirmCalls[0].includes(candidate.trophies+' copas y Elo '+candidate.rating));A.equal(u.scrolls.at(-1),'center');accepted++;checks++;}
  for(const k of [K,BK]){const u=run(p);u.input.value=code(newer);u.denied.add(k);u.click('rankImport');A.equal(u.input.value,code(newer));A.equal(u.restoreStatus,'El navegador no permitió guardar. Conserva el código.');u.app.input({target:{id:"rankSaveCode"}});A.equal(u.restoreStatus,"El navegador no permitió guardar. Conserva el código.");u.denied.clear();A(u.ctx.test.retryPendingWrites());A.equal(u.restoreStatus,'Progreso restaurado.');A.deepEqual(u.rank,newer);A.deepEqual(JSON.parse(u.map.get(BK)),newer);failures++;checks++}
  for(const clip of ['ok','fail','absent']){const u=run(p,{clip}),before=JSON.stringify([...u.map]);u.click('rankSaveJump');A.equal(u.panel.focused.preventScroll,true);u.click('rankExport');A.deepEqual(JSON.parse(u.input.value).ranked,q);A.equal(u.selected.at(-1),u.input.value);await u.ctx.test.copyRankCode();A.equal(u.input.value,code(q));A.equal(u.selected.at(-1),code(q));A.equal(u.copyStatus,clip==='ok'?'Rango copiado. Guárdalo fuera del juego.':'Código seleccionado. Usa Copiar de tu navegador.');A.equal(JSON.stringify([...u.map]),before);copies++;checks++}
 }
 for(const name of ['validRank','restoreRank','exportRank','backupRank','reconcileRank','recoverRankFromSlot','retryPendingWrites','guardProgress','writeStore','rankHistoryHTML','rankProgress']){const get=s=>{let i=s.indexOf('function '+name+'('),j=s.indexOf('\nfunction ',i+1);return s.slice(i,j)};A.equal(get(template),get(ref),name)}
 console.log('PASS portable rank UI: retain exact input, guard failures/cancel, explicit confirm, exact exports, backup retry and clipboard fallback',{checks,accepted,rejected,cancels,failures,copies});
})().catch(err=>{console.error(err);process.exit(1)});

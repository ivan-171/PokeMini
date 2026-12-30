const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),E=require('./engine.js');
const old='v101-backup/index.html',next='index.html',key='pokemini-profile-v4',bk='pokemini-ranked-backup',slot='pokemini-ranked-v81',prev='pokemini-ranked-backup-previous';
function run(path,map){
 const app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}},input={value:'',focus(){},select(){}},ls={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 const document={getElementById:n=>n==='app'?app:n==='rankSaveCode'?input:null,querySelector:()=>null},window={scrollTo(){}};
 const ctx=vm.createContext({document,window,localStorage:ls,console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true});
 for(const m of fs.readFileSync(path,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx,{timeout:5000});
 return {app,input,click:(act,n)=>app.click({target:{closest:()=>({dataset:{act,n},disabled:false})}})};
}
const map=new Map(),put=(k,v)=>map.set(k,JSON.stringify(v)),get=k=>JSON.parse(map.get(k)||'null');
let p=E.profile(); for(let i=0;i<5;i++){let g=E.newRankedQuick(p,100+i,'Lucario',E.decks.balanced);g.winner=i===4?1:0;g.score=i===4?[0,2]:[2,0];assert(E.recordRanked(p,g))}
let r=E.clone(p.ranked);put(key,p);
let a;if(fs.existsSync(old)){a=run(old,map);assert(a.app.innerHTML.includes('Elo '+r.rating));}
a=run(next,map);assert(a.app.innerHTML.includes('Elo '+r.rating));assert.deepEqual(get(bk),r);
a.click('ranked');assert(a.app.innerHTML.includes('Guardar progreso'));a.click('rankExport');let code=a.input.value;assert.deepEqual(JSON.parse(code).ranked,r);
map.delete(key);a=run(next,map);assert(a.app.innerHTML.includes('Elo '+r.rating));assert.deepEqual(get(bk),r); // no main
let g=E.newRankedQuick(p,91,'Lucario',E.decks.balanced);g.winner=1;g.score=[0,2];assert(E.recordRanked(p,g));assert(p.ranked.rating<r.rating);put(key,p);a=run(next,map);assert.equal(get(bk).rating,p.ranked.rating);assert.deepEqual(get(prev),r); // lower but later
let rev=E.clone(p.ranked);put(key,{...p,ranked:r});a=run(next,map);assert(a.app.innerHTML.includes('Elo '+rev.rating)); // stale tab/older profile
map.delete(key);map.delete(bk);map.delete(prev);put(slot,E.newRankedQuick(p,92,'Lucario',E.decks.balanced));a=run(next,map);assert.equal(get(key).ranked.rating,rev.rating);assert.equal(get(key).ranked.trophies,rev.trophies);assert.equal(get(key).ranked.matches,rev.matches); // recovery from active slot
map.clear();a=run(next,map);a.click('ranked');a.input.value=code;a.click('rankImport');assert.deepEqual(get(key).ranked,r);assert.deepEqual(get(bk),r);a.click('home');assert(a.app.innerHTML.includes('Elo '+r.rating)); // new browser
let b=run(next,map);b.click('ranked');b.input.value=JSON.stringify({game:'PokeMini',version:1,ranked:{...r,matches:0,history:[]}});b.click('rankImport');assert.deepEqual(get(bk),r);assert(b.app.innerHTML.includes('anterior'));
console.log('PASS 10.0 → 10.1 migration, lost profile, newer genuine loss, stale profile, match-only recovery, portable restore, reject older restore');

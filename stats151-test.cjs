const fs=require('fs'),vm=require('vm'),a=require('assert/strict'),S=require('./stats122.js');
const ledgers=JSON.parse(fs.readFileSync('stats147-fixture.json','utf8')),newHtml=fs.readFileSync('index.html','utf8');
let oldHtml=fs.readFileSync('template151-reference.html','utf8');
for(const [token,file] of [['/*ENGINE*/','engine.js'],['/*STATS*/','stats122.js'],['/*SPRITES*/','sprites.json'],['/*VFX_SPRITES*/','vfx-assets.json']])oldHtml=oldHtml.replace(token,fs.readFileSync(file,'utf8').trim());
const create=(html,db)=>{
 const map=new Map([['pokemini-stats-v122',JSON.stringify(db)]]),app={innerHTML:'',addEventListener(k,f){this[k]=f},append(){},querySelector(){return null}},localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 const c=vm.createContext({document:{getElementById:()=>app,querySelector:()=>null},window:{scrollTo(){}},localStorage,console,setTimeout:()=>0,clearTimeout(){},confirm:()=>true});
 for(const x of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(x[1],c);
 const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n},disabled:false})}});
 const change=(name,value)=>app.change({target:{matches:q=>q==='[data-stats-'+name+']',value}});
 const toggle=(name,open)=>app.toggle({target:{matches:q=>q===name,open}});
 click('stats');return {app,map,click,change,toggle}
};
const summary=h=>h.match(/<div class="statSummary">.*?<\/small><\/div><\/div>/s)?.[0];
const content=h=>h.slice(h.indexOf('<p class="statSub">'),h.indexOf('<p class="statNote">'));
const trend=h=>h.match(/<section class="statTrend">.*?<\/section>/s)?.[0];
const selectedTab=(h,k)=>h.includes('data-act="statsTab" data-n="'+k+'" class="on" aria-pressed="true"');
let n={scenarios:0,tabs:0,trends:0,opened:0,closed:0,reset:0,visibleCaption:0,ledgerChecks:0};
for(const size of [0,5,30,500]){
 const db=ledgers[size],x=create(newHtml,db),y=create(oldHtml,db),before=x.map.get('pokemini-stats-v122');
 for(const mode of ['all',...Object.keys(S.MODE)])for(const level of ['all','1','4'])for(const balance of ['all','roster-v3','legacy']){
  for(const z of [x,y]){z.change('mode',mode);z.change('difficulty',mode==='local'?'all':level);z.change('balance',balance)}
  const schemes=mode==='ranked'?['all','adaptive-v2']:mode==='budget'?['all','budget-diverse-v1']:['all'];
  for(const scheme of schemes){
   for(const z of [x,y])z.change('scheme',scheme);
   // Choose an actual deck, when present, as a second context.
   const q=S.aggregate(db.rows,mode,mode==='local'?'all':level,balance,scheme,'all');
   const keys=['all',...Object.keys(q.deckCounts).slice(0,1)];
   for(const deck of keys){
    for(const z of [x,y])z.change('deck',deck);
    n.scenarios++;
    let expected=S.aggregate(db.rows,mode,mode==='local'?'all':level,balance,scheme,deck);
    a(summary(x.app.innerHTML));a.equal(summary(x.app.innerHTML),summary(y.app.innerHTML));
    a(x.app.innerHTML.includes('<strong>'+expected.history.length+'</strong><small>Partidas</small>'));
    const caption=x.app.innerHTML.match(/<small class="statFilterCaption">(.*?)<\/small>/s)?.[1];a(caption);a(caption.includes(mode==='all'?'IA · todos':S.MODE[mode]));a(caption.includes(mode==='local'?'Nivel no aplicable':level==='all'?'Todos los niveles':level==='1'?(mode==='ranked'||mode==='league'?'Táctico':'Normal'):'Maestro'));
    if(balance!=='all')a(caption.includes(balance==='roster-v3'?'Equilibrio V3':'Clásicas'));
    if(scheme!=='all')a(caption.includes(scheme==='adaptive-v2'?'Adaptativo V2':'Variado V1'));
    if(deck!=='all')a(caption.includes('Mazo: '));n.visibleCaption++;
    a(x.app.innerHTML.includes('<details class="statFilterPanel" open>'));n.opened++;
    x.toggle('.statFilterPanel',false);
    for(const tab of ['captains','units','purchases','pairs','decks','stars','history']){
     x.click('statsTab',tab);y.click('statsTab',tab);
     a(selectedTab(x.app.innerHTML,tab));a.equal(content(x.app.innerHTML),content(y.app.innerHTML));
     a(!trend(x.app.innerHTML));a(x.app.innerHTML.includes('<details class="statFilterPanel" >'));n.tabs++;n.closed++;
    }
    y.click('statsTab','units');x.click('statsTab','trend');
    a(selectedTab(x.app.innerHTML,'trend'));if(mode==='local')a(trend(x.app.innerHTML).includes('solo se calcula contra IA'));else a.equal(trend(x.app.innerHTML),trend(y.app.innerHTML));a(!x.app.innerHTML.includes('undefined</p>'));n.trends++;
    const active=mode!=='all'||level!=='all'&&mode!=='local'||balance!=='all'||scheme!=='all'||deck!=='all';
    if(active){a(x.app.innerHTML.includes('data-act="statsReset"'));a(x.app.innerHTML.split('data-act="statsReset"').length===2);if(!expected.history.length){a(x.app.innerHTML.includes('</details><button class="statReset" data-act="statsReset"'))}}
    a.equal(x.map.get('pokemini-stats-v122'),before);n.ledgerChecks++;
   }
  }
 }
 x.click('statsReset');a(x.app.innerHTML.includes('<details class="statFilterPanel" >'));a(x.app.innerHTML.includes('IA · todos · Todos los niveles · Todas las reglas'));a(!x.app.innerHTML.includes('Filtros · activos'));n.reset++;
 a.equal(x.map.get('pokemini-stats-v122'),before);
}
console.log('PASS exact previous UI results and trend relocated, all filter choices visible and reset preserves ledger',n);

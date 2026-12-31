const E=require('./engine'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const s=fs.readFileSync('template.html','utf8'),c=vm.createContext({E,NEW_MINIS:['Arcanine','Crobat','Lapras','Umbreon']});
vm.runInContext(s.slice(s.indexOf('const TACTICAL_CARD='),s.indexOf('function dex(){'))+'\nthis.cards=TACTICAL_CARD;',c);
a.equal(Object.keys(c.cards).length,16);
const expected={Lucario:['impact',3,6],Gardevoir:['heal',3,5],Swampert:['area',3,5],Scyther:['impact',4,3],Snorlax:['self',2,6],Greninja:['area',3,null],Ampharos:['control',2,null],Mamoswine:['control',1,7],Sylveon:['heal',2,5],Breloom:['control',3,null],Magneton:['impact',3,3],Absol:['impact',1,8],Arcanine:['impact',3,3],Crobat:['impact',3,3],Lapras:['control',3,3],Umbreon:['self',3,4]};
let tested=0;
for(const [name,u] of Object.entries(E.units)){
 const [kind,period,amount]=expected[name],card=c.cards[name];
 a.equal(card[0],kind);
 a(card[2].includes(period===1?'Primer ataque':'Cada '+period+' ataques'));
 if(amount!==null)a(card[2].includes(String(amount)));
 for(let star=0;star<=2;star++){let v=c.cardStats(name,star);
 a.equal(v.hp,u.hp+star*5);a.equal(v.atk,u.atk+star);a.equal(v.range,u.range);a.equal(v.rate,u.rate);
 const actual=E.battle([{team:[{name,star,x:2,y:0}]},{team:[{name:'Snorlax',star:2,x:2,y:0}]}],199,true).frames[0].units[0];
 a.equal(v.hp,actual.max);tested++;
 const side={balanceVersion:E.BALANCE};const modern=c.cardStats(name,star,side);a.equal(modern.hp,u.hp+star*8);a.equal(modern.atk,u.atk+star*2);a.equal(modern.hp,E.battle([{...side,team:[{name,star,x:2,y:0}]},{...side,team:[{name:'Snorlax',star:2,x:2,y:0}]}],199,true).frames[0].units[0].max);tested++;
 }
 a(c.cardFilter(name,'front')=== (u.range===1));a(c.cardFilter(name,'back')=== (u.range>1));a(c.cardFilter(name,'heal')===['self','heal'].includes(kind));a(c.cardFilter(name,'control')===(kind==='control'));a(c.cardFilter(name,'area')===(kind==='area'));
 let html=c.cardRange(u.range);a.equal((html.match(/class="in"/g)||[]).length,2*u.range*(u.range+1));a.equal((html.match(/class="center"/g)||[]).length,1);
}
a(s.includes("screen==='prep'||screen==='dex'&&dexBack==='prep'"));a(s.includes("mine=side?.team.find"));a(s.includes("g.matchType!=='budget'"));a(s.includes("esc(st.reason||p.team.some(x=>x.name===n)?st.label:TACTICAL_CARD[n][1])"));
const crypto=require('node:crypto');
const keys=x=>[...x.matchAll(/['"]pokemini-[a-zA-Z0-9-]+['"]/g)].map(m=>m[0]).filter(k=>!k.includes('pokemini-first-guide-v120')&&!k.includes('pokemini-stats-v122')).sort();
a.equal(crypto.createHash('sha256').update(JSON.stringify(keys(s))).digest('hex'),'eee726b73136dd4ff46605cd9359a7a9f5777b7eebefc6f9db616bf33fb1d450');
const js=s.slice(s.indexOf('<script>')+8,s.lastIndexOf('</script>')).replace('/*ENGINE*/','').replace('/*SPRITES*/','{}').replace('/*VFX_SPRITES*/','{}');
// Parse each actual inline script in complete build.
for(const m of fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
console.log('PASS 16 factual ability profiles, '+tested+' stats with 3 star levels, filter roles, exact range cells, save keys unchanged and scripts compile');

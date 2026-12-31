const vm=require('vm'),fs=require('fs'),a=require('assert/strict'),E=require('./engine');
const html=fs.readFileSync('index.html','utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const map=new Map(), app={innerHTML:'',addEventListener(n,f){this[n]=f},append(){}}, localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
let allow=true;const c=vm.createContext({document:{getElementById:()=>app,querySelector:()=>null},window:{scrollTo(){}},localStorage,console,setTimeout:()=>0,clearTimeout(){},confirm:()=>allow});for(const s of scripts)vm.runInContext(s,c);
const click=(act,n)=>app.click({target:{closest:()=>({dataset:{act,n:n===undefined?undefined:String(n)},disabled:false})}});
let checked=0;for(let mode of ['ai','local'])for(let difficulty of [0,1,2])for(let [style,rule] of [['quick','1 victoria'],['classic','3 victorias'],['budget','10 cristales · 2 victorias']]){
 click('custom');click('mode',mode);click('difficulty',difficulty);click('matchStyle',style);
 let launch=app.innerHTML.match(/<div class="customLaunch">([\s\S]+?)<\/div>/)[1];a(launch.includes((mode==='local'?'2 jugadores · ':['Fácil','Normal','Difícil'][difficulty]+' · ')+rule));
 if(mode==='ai')for(let i=0;i<3;i++)a(app.innerHTML.includes('data-act="difficulty" data-n="'+i+'" aria-pressed="'+(i===difficulty)+'"'));
 click('start');const state=JSON.parse(map.get('pokemini-v1'));a.equal(state.mode,mode);a.equal(state.matchType,style);a.equal(state.difficulty,difficulty);
 click('home');click('custom');a(app.innerHTML.includes('Continuar combate'));a(app.innerHTML.includes('NUEVO COMBATE'));allow=false;click('start');a.deepEqual(JSON.parse(map.get('pokemini-v1')),state);allow=true;click('resume');a.deepEqual(JSON.parse(map.get('pokemini-v1')),state);click('home');checked++;
}
a(html.includes('@media(max-width:420px) and (max-height:700px)'));a(html.includes('.customLaunch{position:fixed;bottom:0'));
console.log('PASS',checked,'combinaciones de modo/nivel/reglas: etiqueta, estado seleccionado, arranque, cancelar reemplazo, volver/reanudar, mismo guardado');

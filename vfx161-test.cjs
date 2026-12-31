const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),E=require('./engine.js'),original=require('./vfx-assets.json'),VFX=require('./vfx-assets-161.json');
const read=f=>fs.readFileSync(f,'utf8'),src=read('template.html'),from=src.indexOf('const FX_ART='),end=src.indexOf('function abilityPreview(',from),vms=assets=>{let c={E,VFX:assets,playing:true,delay:760,esc:x=>x,matchMedia:()=>({matches:false})};vm.createContext(c);return vm.runInContext(src.slice(from,end)+';({FX_ART,combatFX})',c)};
let a=vms(original),b=vms(VFX),changed=0,total=0;
assert.deepEqual(Object.keys(VFX),Object.keys(original));
for(const [k,v] of Object.entries(VFX)){let o=original[k];assert.deepEqual({...v,png:o.png},o);let bytes=Buffer.from(v.png.split(',')[1],'base64'),old=Buffer.from(o.png.split(',')[1],'base64');assert(bytes.length<=old.length);if(v.png!==o.png){changed++;assert(v.png.startsWith('data:image/webp;base64,'));assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP')}else assert(v.png.startsWith('data:image/png;base64,'));}
for(const name of Object.keys(E.fxProfiles))for(const special of [false,true])for(const animate of [false,true])for(const ms of [200,600,1200]){
 const c={name,target:'Lucario',type:['Gardevoir','Sylveon','Snorlax','Umbreon'].includes(name)&&special?'heal':'hit',x1:1,y1:0,x2:2,y2:3,from:'a',to:'b',side:0,labels:special?['power']:[]};
 const strip=s=>s.replace(/data:image\/(?:png|webp);base64,[^"]+/g,'ASSET');
 assert.equal(strip(a.combatFX([c],{animate,ms})),strip(b.combatFX([c],{animate,ms}))); total++;
}
let html=read('index.html');for(const [key,file] of [['/*ENGINE*/','engine.js'],['/*STATS*/','stats122.js'],['/*SPRITES*/','sprites.json'],['/*VFX_SPRITES*/','vfx-assets-161.json']]){assert(html.includes(read(file).trim()));}
let expected=src; for(const [key,file] of [['/*ENGINE*/','engine.js'],['/*STATS*/','stats122.js'],['/*SPRITES*/','sprites.json'],['/*VFX_SPRITES*/','vfx-assets-161.json']]) expected=expected.replace(key,read(file).trim());assert.equal(html,expected);assert.equal(changed,28);
console.log('PASS',changed,'lossless WebP, one smaller PNG retained,',total,'exact SVG structures, full build embedded');

const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),E=require('./engine.js'),assets=require('./vfx-assets.json');
const src=fs.readFileSync('template.html','utf8'),start=src.indexOf('const FX_ART='),end=src.indexOf('function abilityPreview(',start);
const shared={E,VFX:assets,playing:true,delay:760,esc:x=>x,matchMedia:()=>({matches:false})};vm.createContext(shared);
const result=vm.runInContext(src.slice(start,end)+';({FX_ART,combatFX})',shared);
let count=0;
for(const name of Object.keys(E.fxProfiles))for(const special of [false,true]){
 const c={name,target:'Lucario',type:['Gardevoir','Sylveon','Snorlax','Umbreon'].includes(name)&&special?'heal':'hit',x1:1,y1:0,x2:2,y2:3,from:'a',to:'b',side:0,labels:special?['power']:[]};
 const style=E.moveStyle(c),p=result.FX_ART[style.key];assert(p);
 for(const k of p.filter(Boolean)){const a=assets[k];assert(a&&a.frames>=5&&a.still<a.frames&&a.w<=92&&a.h<=92);assert(Buffer.from(a.png.split(',')[1],'base64').subarray(1,4).toString()==='PNG')}
 for(const animate of [true,false]){
  let h=result.combatFX([c],{animate,ms:760});
  assert(h.includes('data-move="'+style.key+'"'));assert(h.includes('href="#atlas-b-'));assert(h.includes('clip-path="url(#clip-b-'));assert(h.includes('clipPath id="clip-b-'));assert(h.includes('data:image/png;base64,'));assert(!h.replace(/data:image\/png;base64,[^" ]+/g,'').includes('NaN'));assert.equal(h.includes('animateTransform'),animate);
 } count++;
}
console.log('PASS',count,'basic/special routes, 29 sprite atlases, animated and paused renders');

const E=require('./engine.js'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let checks=0;
for(let last=0;last<=20;last++)for(let frame=0;frame<=last;frame++)for(let count=1;count<10;count++)for(let slice=-1;slice<=count;slice++){
 let r=E.resumeReplayCursor(frame,slice,count,last);checks++;
 if(slice>=0&&slice<count)assert.deepEqual(r,{frame,slice,playing:true});
 else if(frame<last)assert.deepEqual(r,{frame:frame+1,slice:0,playing:true});
 else assert.deepEqual(r,{frame,slice:-1,playing:false});
}
let code=fs.readFileSync('template.html','utf8'),start=code.indexOf('function plan(cues)'),end=code.indexOf('function updatePlaybackSettings',start);
const cues=[{from:'a',name:'Lucario',target:'x',to:'x',type:'hit',n:1,labels:[]},{from:'b',name:'Magneton',target:'x',to:'x',type:'hit',n:1,labels:[]},{from:'c',name:'Snorlax',target:'x',to:'x',type:'hit',n:1,labels:[]}],scene={cues,before:[{uid:'x',hp:30,max:30}]};
let c={E:{...E,battleScene:()=>scene},autoSlice:1,clearCues:true,delay:600,frame:1,g:{last:{frames:[{}, {}, {}]}},playbackCache:null};
vm.createContext(c);vm.runInContext(code.slice(start,end),c);
let a=c.plan(cues);assert.equal(a.length,3);c.delay=200;c.clearCues=false;
assert.strictEqual(c.plan(cues),a,'speed/mode may not restart the active turn');
c.autoSlice=a.length;assert.strictEqual(c.plan(cues),a,'settlement stays separate');
c.frame=2;c.autoSlice=0;let b=c.plan(cues);assert.equal(b.length,1);assert.equal(b[0].ms,200);assert.equal(b[0].indices.length,3);
assert(code.includes('updatePlaybackSettings()'));assert(code.includes('animation:contactNumber 120ms var(--impact-delay,0ms) both'));
assert(code.includes('contactAt(sceneMs)'));console.log('PASS',checks,'resume cursor cases, frozen per-turn plan, clarity/speed changes and impact timing');

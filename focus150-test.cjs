const vm=require('vm'),fs=require('fs'),a=require('assert/strict'),E=require('./engine');
const t=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template150-reference.html','utf8');
let n={scenarios:0,opened:0,closed:0,switched:0,escaped:0,invalid:0,sheetEsc:0},calls=[];
const closeBtn={focus:o=>calls.push(['focus','close',o])},cue={focus:o=>calls.push(['focus','cue',o])};
let c=vm.createContext({E:{...E,battleScene:(frames,i)=>({cues:frames[i].cues})},document:{querySelector:s=>s==='.sheet'?c.sheet:s==='[data-act="closeFocus"]'?closeBtn:s==='.cueStrip'?cue:null},sheet:null,screen:'battle',g:{last:{frames:[{cues:[]},{cues:[{},{},{}]},{cues:[{}]}]},score:[0,0]},frame:1,autoSlice:1,playing:true,focusCue:-1,guardProgress:()=>true,stopTimers:()=>calls.push(['stop']),viewBattle:top=>calls.push(['view',top]),closeSheet:()=>calls.push(['sheet'])});
vm.runInContext(t.slice(t.indexOf('function setAttackFocus('),t.indexOf('function viewBattle(')),c);
vm.runInContext(t.slice(t.indexOf('function sheetKeys('),t.indexOf('function headBar(')),c);
let game=JSON.stringify(c.g);
for(let f of [0,1,2])for(let aSlice of [-1,0,1,2])for(let p of [true,false])for(let prior of [-1,0,1,2])for(let idx of [-1,0,1,2,3,1.5,NaN]){
 c.frame=f;c.autoSlice=aSlice;c.playing=p;c.focusCue=prior;calls=[];
 c.setAttackFocus(idx);n.scenarios++;
 if(idx!==-1&&(!Number.isInteger(idx)||idx<0||idx>=c.g.last.frames[f].cues.length)){
  a.equal(c.frame,f);a.equal(c.autoSlice,aSlice);a.equal(c.playing,p);a.equal(c.focusCue,prior);a.equal(calls.length,0);n.invalid++;continue;
 }
 let exp=prior===idx?-1:idx;
 a.equal(c.frame,f);a.equal(c.autoSlice,-1);a.equal(c.playing,false);a.equal(c.focusCue,exp);a.equal(JSON.stringify(c.g),game);
 a.equal(calls.length,3);a.deepEqual(calls.slice(0,2),[['stop'],['view',true]]);
 a.equal(calls[2][1],exp>=0?'close':'cue');a.equal(calls[2][2].preventScroll,true);
 if(exp>=0){n.opened++;if(prior>=0)n.switched++}else n.closed++;
}
c.frame=1;c.focusCue=1;c.playing=false;calls=[];let prevented=false;
c.sheetKeys({key:'Escape',preventDefault:()=>{prevented=true}});a.equal(c.focusCue,-1);a(prevented);a.equal(calls[2][1],'cue');n.escaped++;
c.focusCue=1;c.sheet={};calls=[];prevented=false;c.sheetKeys({key:'Escape',preventDefault:()=>{prevented=true}});a.equal(c.focusCue,1);a(prevented);a.deepEqual(calls,[['sheet']]);n.sheetEsc++;
c.sheet=null;c.focusCue=1;c.guardProgress=()=>false;calls=[];prevented=false;c.sheetKeys({key:'Escape',preventDefault:()=>{prevented=true}});a.equal(c.focusCue,1);a(!prevented);a.equal(calls.length,0);
a(t.includes('aria-label="Cerrar detalle y volver al turno"'));a(t.includes('min-width:44px;min-height:44px'));a(t.includes('aria-pressed="'+ "'+(i===focusCue)+'"+'"'));a(t.includes("a==='closeFocus'&&screen==='battle'&&focusCue>=0"));
for(const name of ['applyContact','schedule','battleTurnInfo','focusImpact','impactFeedback']){let get=(s)=>{const a=s.indexOf('function '+name+'('),b=s.indexOf('\nfunction ',a+1);return s.slice(a,b)};const expected=get(ref),actual=get(t);if(name==='applyContact'){const previous="u.name+' '+u.hp+' de '+u.max+' PS · '+feedbackText(impact)",accessible="boardCellLabel165(u,u.x,u.y,false,impact)";a(expected.includes(previous));a.equal(actual,expected.replace(previous,accessible),name+' (only accessible cell label may differ)')}else a.equal(actual,expected,name)}
console.log('PASS focus state transitions, keyboard and sheet precedence, no mutation or timer changes',n)

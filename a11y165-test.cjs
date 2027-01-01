const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict'),crypto=require('node:crypto'),E=require('./engine.js');
const html=fs.readFileSync('template.html','utf8'),prior=fs.readFileSync('template165-reference.html','utf8');
let calls=[],buttons=[],current=null;
const mk=(d,pressed=null,focusVisible=true,disabled=false)=>({dataset:d,disabled,tagName:'BUTTON',getAttribute:k=>k==='aria-pressed'?pressed:null,matches:q=>q===':focus-visible'&&focusVisible,focus:o=>calls.push([d,o]),getBoundingClientRect:()=>({top:5,bottom:45}),closest:()=>null});
const doc={get activeElement(){return current}};
const ctx=vm.createContext({E,g:{mode:'ai',teams:[{balanceVersion:E.CURRENT_BALANCE,team:[{name:'Lucario',x:2,y:1},{name:'Greninja',x:1,y:2}]}],active:0},screen:'prep',selected:null,document:doc,app:{contains:e=>buttons.includes(e),querySelectorAll:()=>buttons.filter(b=>!b.disabled)},window:{innerHeight:568},cueSideLabel:(s,l)=>l?'J'+(s+1):s?'Rival':'Tú',feedbackText:x=>x.text});
vm.runInContext(html.slice(html.indexOf('function boardCellLabel165('),html.indexOf('function board(')),ctx);
vm.runInContext(html.slice(html.indexOf('function keyboardAnchor165('),html.indexOf('function finishPrepRender(')),ctx);
let tested=0;
for(let l of ['ai','local'])for(let active of [0,1])for(let x=0;x<5;x++)for(let y=3;y<6;y++){
 ctx.g={mode:l,active,teams:[{balanceVersion:E.CURRENT_BALANCE},{balanceVersion:E.CURRENT_BALANCE}]};
 for(const name of Object.keys(E.units))for(let star of [0,1,2,3]){
  ctx.selected=name;const q=ctx.boardCellLabel165({name,star},x,y,true,null);
  A(q.includes(name));A(q.includes('Casilla '+(x+1)+','+(y+1)));A(q.includes('seleccionado'));A(q.includes(E.unitStats(name,star,ctx.g.teams[active]).hp+' PS máximos'));A(q.includes(l==='local'?'Jugador '+(active+1):'Tu equipo'));tested++;
  for(let side of [0,1]){const r=ctx.boardCellLabel165({name,star,side,hp:3,max:27},x,y,false,{text:'impacto'});A(r.includes('3 de 27 PS'));A(r.includes(l==='local'?'J'+(side+1):side?'Rival':'Tú'));A(r.includes('impacto'));tested++;}
 }
 A(ctx.boardCellLabel165(null,x,y,true,null).includes('libre'));
}
ctx.g={mode:'ai',active:0,teams:[{team:[{name:'Lucario',x:2,y:1},{name:'Greninja',x:1,y:2}]}]};
buttons=[];for(let y=0;y<3;y++)for(let x=0;x<5;x++){const t=mk({act:'cell',x:String(x),y:String(y)},x===2&&y===1?'false':x===1&&y===2?'true':null);t.closest=()=>t;buttons.push(t)}
const arrange=mk({act:'arrangeTeam'}),fight=mk({act:'fight'}),buy=mk({act:'buy',n:'Greninja'}),budget=mk({act:'budgetPick',n:'Lapras'});buttons.push(arrange,fight,buy,budget);
for(let i=0;i<15;i++){current=buttons[i];const a=ctx.keyboardAnchor165();A.equal(ctx.keyboardControl165(a,'prep'),current);calls=[];ctx.restoreKeyboard165(a,'prep');A.equal(calls[0][0],current.dataset);
 for(const [key,dx,dy] of [['ArrowUp',0,-1],['ArrowDown',0,1],['ArrowLeft',-1,0],['ArrowRight',1,0]]){
  let prevented=false;calls=[];ctx.boardKeys165({key,target:current,preventDefault(){prevented=true}});A(prevented);
  let x=+current.dataset.x+dx,y=+current.dataset.y+dy;if(x<0||x>=5||y<0||y>=3)A.equal(calls.length,0);else A.deepEqual(calls[0][0],{act:'cell',x:String(x),y:String(y)});tested++;
 }
}
ctx.selected='Greninja';current=buy;let anchor=ctx.keyboardAnchor165();A.equal(ctx.keyboardControl165(anchor,'prep'),buttons[11]);current=mk({act:'cell',x:'2',y:'1'},'false',false);buttons.push(current);A.equal(ctx.keyboardAnchor165(),null);
const pause=mk({act:'pause'}),step=mk({act:'stepForward'}),prev=mk({act:'stepBack'}),next=mk({act:'next'});buttons=[pause,step,prev,next];current=step;anchor=ctx.keyboardAnchor165();A.equal(ctx.keyboardControl165(anchor,'battle'),step);step.disabled=true;A.equal(ctx.keyboardControl165(anchor,'battle'),next);next.disabled=true;A.equal(ctx.keyboardControl165(anchor,'battle'),pause);
ctx.screen='battle';calls=[];ctx.boardKeys165({key:'ArrowRight',target:step,preventDefault(){throw Error('battle key intercepted')}});A.equal(calls.length,0);
A(html.includes("boardCellLabel165(u,u.x,u.y,false,impact)"));
A(html.includes("restoreKeyboard165(anchor,'battle')"));A(html.includes("restoreKeyboard165(anchor,'prep')"));
A(html.includes("prefers-reduced-motion: reduce"));
A.equal(crypto.createHash('sha256').update(fs.readFileSync('engine.js')).digest('hex'),'f19f033b2955d0d3b9956abbdcccb20e626dab0cc0908c1ddfec8a2dca5c4470');
const get=(s,n)=>{const a=s.indexOf('function '+n+'('),b=s.indexOf('\nfunction ',a+1);return s.slice(a,b)};
for(const n of ['fight','schedule','updateBattleVitals','feedbackFrame','save','prep','prepBudget','viewBattle','finishPrepRender']) A.equal(get(html,n),get(prior,n),n);
console.log('PASS all cell labels, 60 keyboard moves, focus retention/fallback, no engine/payment changes; checks',tested);

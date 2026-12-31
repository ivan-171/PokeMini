const E=require('./engine'),vm=require('vm'),fs=require('fs'),a=require('assert/strict');
const t=fs.readFileSync('template.html','utf8'),ref=fs.readFileSync('template149-reference.html','utf8');
const env={E,esc:s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]),img:n=>'<img alt="'+n+'">',g:{mode:'ai'},focusCue:-1,clearCues:false};
const c=vm.createContext({...env}),old=vm.createContext({...env});
for(const [ctx,s] of [[c,t],[old,ref]]){
 vm.runInContext(s.slice(s.indexOf('function controlCue'),s.indexOf('function board(')),ctx);
 vm.runInContext(s.slice(s.indexOf('function battleLog('),s.indexOf('function scoutSnapshot(')),ctx);
 vm.runInContext(s.slice(s.indexOf('function cueStrip('),s.indexOf('function replayMoments(')),ctx);
}
const n={battles:0,turns:0,focused:0,multiple:0,singleKO:0,multiKO:0,clamp:0,zero:0,mixed:0,netUp:0,nominalStrips:0,oldAmbiguous:0,mirror:0,self:0,sideChecks:0,localAria:0};
for(let seed=3201;seed<=4000;seed++){
 const g=E.fresh(E.heroes[seed%3],E.heroes[(seed+1)%3],seed,E.randomDeck(seed+13),E.randomDeck(seed+301));E.enableBalance(g,E.CURRENT_BALANCE);
 g.teams.forEach((v,i)=>{v.energy=12;E.rankedAI(v,null,seed%5,seed*71+i)});
 const b=E.battle(g.teams,seed*915,true);n.battles++;
 for(let i=1;i<b.frames.length;i++){n.turns++;
  const s=E.battleScene(b.frames,i),f=b.frames[i],f0=b.frames[i-1],before=JSON.stringify(s);
  for(let j=0;j<s.cues.length;j++){
   const cue=s.cues[j],x=c.focusImpact(s,j),pre=f0.units.find(u=>u.uid===cue.to),post=f.units.find(u=>u.uid===cue.to);
   const inbound=s.cues.filter(q=>q.to===cue.to),cnt=inbound.length,html=c.focusImpactHTML(x),nom=cue.type==='hit'?-cue.n:cue.n;
   a(x);a.equal(x.side,pre.side);a.equal(c.cueTargetSide(cue),pre.side);a.equal(cue.side,f0.units.find(u=>u.uid===cue.from).side);n.sideChecks++;a.equal(x.before,pre.hp);a.equal(x.after,post.hp);a.equal(x.net,post.hp-pre.hp);a.equal(x.count,cnt);a.equal(x.nominal,nom);a.equal(x.ko,pre.hp>0&&post.hp===0);
   a(html.includes('data-focus-net="'+x.net+'"'));a(html.includes('data-focus-count="'+cnt+'"'));a(html.includes(pre.hp+' → '+post.hp+' PS'));
   a.equal(html.includes('cambio conjunto'),cnt>1);a.equal(html.includes('Resultado del turno'),cnt>1);a.equal(html.includes('· KO'),x.ko);
   a(html.includes(c.deltaLabel(x.net)+' PS'));a(!html.includes('NaN'));
   const strip=c.cueStrip(s.cues,[j],0,1,f,false,[]);
   a(strip.includes(c.deltaLabel(nom)+' PS'));a(strip.includes('cueNominal'));a(strip.includes('nominal'));
   a(c.cueAria(cue).includes('('+c.cueSideLabel(cue.side)+') a '+cue.target+' ('+c.cueSideLabel(pre.side)+')'));a(c.cueAria(cue,true).includes('(J'+(cue.side+1)+') a '+cue.target+' (J'+(pre.side+1)+')'));n.localAria++;
   if(cue.from===cue.to){n.self++;a(strip.includes('se cura')||strip.includes('se afecta'))}else if(cue.name===cue.target){n.mirror++;a(strip.includes('('+c.cueSideLabel(pre.side)+')'));a(strip.includes('('+c.cueSideLabel(cue.side)+')'))}
   n.focused++;n.nominalStrips++;n.multiple+=cnt>1;n.singleKO+=x.ko&&cnt===1;n.multiKO+=x.ko&&cnt>1;n.clamp+=cnt===1&&nom!==x.net;n.zero+=x.net===0;n.mixed+=x.hits>0&&x.heals>0;n.netUp+=x.net>0;
  }
  let html=c.battleLog(s.cues,f,[],true),prev=old.battleLog(s.cues,f,[],true),unresolved=c.battleLog(s.cues,f,[],false);
  let rows=html.match(/<button class="battleEvent [\s\S]*?<\/button>/g)||[],oldRows=prev.match(/<button class="battleEvent [\s\S]*?<\/button>/g)||[];
  a.equal(rows.length,s.cues.length);a.equal(oldRows.length,rows.length);a(!unresolved.includes('<small>KO</small>'));
  rows.forEach((r,j)=>{let cue=s.cues[j],nIn=s.cues.filter(q=>q.to===cue.to).length;
   a.equal(r.includes('<small>KO</small>'),!!(cue.ko&&cue.type==='hit'&&nIn===1));
   if(nIn>1&&oldRows[j].includes('<small>KO</small>'))n.oldAmbiguous++;
   a.equal(r.replace('<small>KO</small>','').replace(/aria-label="[^"]*"/,'aria-label').replace(/ aria-pressed="(?:true|false)"/,'').replace(/title="Cerrar detalle"/,'title="Pausar y aislar este ataque"'),oldRows[j].replace('<small>KO</small>','').replace(/aria-label="[^"]*"/,'aria-label').replace(/ aria-pressed="(?:true|false)"/,'').replace(/title="Cerrar detalle"/,'title="Pausar y aislar este ataque"'));
  });
  a.equal(JSON.stringify(s),before);
 }
}
a(n.multiple&&n.singleKO&&n.multiKO&&n.clamp&&n.zero&&n.mixed&&n.netUp&&n.oldAmbiguous);
a.equal(c.focusImpact({cues:[]},0),null);a.equal(c.focusImpactHTML(null),'');
a(t.includes("(isReview?focusImpactHTML(focusImpact(scene,focusCue),g.mode==='local'):'')"));
console.log('PASS recorded before/after by UID, focus label, nominal amount and multi-impact KO not attributed to last attacker; immutable scene',n);

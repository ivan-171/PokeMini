const E=require('./engine.js'),u=(name,x,y,star=0)=>({name,x,y,star});
const side=team=>({team,balanceVersion:E.CURRENT_BALANCE});
const seeds=(n,offset)=>Array.from({length:n},(_,i)=>(Math.imul(i+offset,0x71ac26f)^0xab3108f1)>>>0);
function count(team,enemy,n,offset){const totals=[];for(let s=0;s<2;s++){let a=[0,0,0];for(const k of seeds(n,offset)){const sides=[side(team),side(enemy)],r=E.battle(s?sides.reverse():sides,k,false);a[r.win===-1?2:r.win===s?0:1]++}totals.push(a)}return totals}
const strength=(r,i)=>Math.min(...r.map(x=>x[i]));
function search(){
 const enemyPool=[...E.academyLessons.map(l=>l.enemy),[u('Swampert',2,0),u('Snorlax',1,0),u('Magneton',3,2)],[u('Swampert',2,0),u('Scyther',1,0),u('Crobat',3,1)],[u('Swampert',2,0),u('Lapras',1,0),u('Crobat',3,1)]];
 let c2=[],c6=[];
 for(const enemy of enemyPool)for(const h of ['Lucario','Gardevoir','Swampert'])for(const front of ['Mamoswine','Snorlax','Umbreon','Scyther'])for(const back of ['Magneton','Greninja','Ampharos','Arcanine']){
 const common=[u(h,2,h==='Gardevoir'?2:0),u(front,1,0),u(back,3,2)],A=common.map((x,i)=>({...x,star:i?1:0})),B=[...common,u('Breloom',3,0)];let a=count(A,enemy,24,50000),b=count(B,enemy,24,50000);if((strength(a,0)>=23&&strength(b,1)>=23)||(strength(a,1)>=23&&strength(b,0)>=23))c2.push({A,B,enemy,a,b});
 }
 for(const enemy of enemyPool.filter(x=>x[0].name==='Swampert'))for(const h of ['Gardevoir','Lucario'])for(const front of ['Umbreon','Mamoswine','Snorlax','Breloom'])for(const fx of [0,1,2,3,4])for(const bx of [0,1,2,3,4]){
 const common=[u(h,2,h==='Gardevoir'?2:0),u(front,fx,0)];if(new Set(common.map(x=>x.x+','+x.y)).size<2)continue;
 const A=[...common,u('Arcanine',bx,1)],B=[...common,u('Ampharos',bx,1)];let a=count(A,enemy,24,60000),b=count(B,enemy,24,60000);if(strength(a,1)>=23&&strength(b,0)>=23)c6.push({A,B,enemy,a,b});
 }
 console.log(JSON.stringify({c2:c2.slice(0,40),c6:c6.slice(0,40)},null,2))
}
if(require.main===module)search();module.exports={count,seeds};

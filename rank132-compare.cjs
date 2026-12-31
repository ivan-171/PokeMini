const fs=require('fs'),E=require('./engine');
const start=+process.argv[2]||9200300,variants=process.argv.slice(3).length?process.argv.slice(3):['base','smooth','adapt2','adapt6'];
const ds=Object.fromEntries(variants.map(v=>[v,JSON.parse(fs.readFileSync('rank132-'+v+'-'+start+'.json'))]));
const base=ds.base,mean=a=>a.reduce((s,n)=>s+n,0)/a.length,round=x=>Math.round(x*100)/100,med=a=>[...a].sort((a,b)=>a-b)[Math.floor((a.length-1)/2)];
function measure(track){let r=track.rows,run=0,max=0;for(let x of r){run=x.win===0?run+1:0;max=Math.max(run,max)}return {win:100*mean(r.map(x=>x.win)),first:100*mean(r.slice(0,20).map(x=>x.win)),last:100*mean(r.slice(-20).map(x=>x.win)),max,style:mean(r.map(x=>x.style)),master:100*mean(r.map(x=>+(x.style===4))),finalT:r.at(-1).t2,finalR:r.at(-1).r2,delta:100*mean(r.map(x=>x.win-x.expected))}}
function ci(d){const rng=E.rng(start^91739),boot=Array.from({length:4000},()=>mean(Array.from({length:d.length},()=>d[Math.floor(rng()*d.length)]))).sort((a,b)=>a-b);return [round(mean(d)),round(boot[100]),round(boot[3899])]}
let out={start,grid:[],tracks:[]};
for(let v of variants){const d=ds[v];for(let policy of ['beginner','simple','coach']){
 const a=d.grid.find(x=>x.policy===policy&&x.t===0&&x.rating===1100).rows,b=d.grid.find(x=>x.policy===policy&&x.t===50&&x.rating===1100).rows;
 let x={v,policy,at0:round(100*mean(a.map(x=>x.win))),at50:round(100*mean(b.map(x=>x.win))),cliff:ci(a.map((x,i)=>100*(b[i].win-x.win))),style0:round(mean(a.map(x=>x.style))),style50:round(mean(b.map(x=>x.style)))};
 out.grid.push(x);
 for(let initial of [[0,1000],[450,1250],[1000,1600]]){
 let group=d.seasons.filter(x=>x.policy===policy&&x.initial.join()===initial.join()).map(measure),ref=base.seasons.filter(x=>x.policy===policy&&x.initial.join()===initial.join()).map(measure);
 let z={v,policy,initial,n:group.length,win:round(mean(group.map(x=>x.win))),first:round(mean(group.map(x=>x.first))),last:round(mean(group.map(x=>x.last))),max:med(group.map(x=>x.max)),worst:Math.max(...group.map(x=>x.max)),five:group.filter(x=>x.max>=5).length,style:round(mean(group.map(x=>x.style))),master:round(mean(group.map(x=>x.master))),finalT:med(group.map(x=>x.finalT)),finalR:med(group.map(x=>x.finalR)),calibration:round(mean(group.map(x=>x.delta))),winDiff:ci(group.map((x,i)=>x.win-ref[i].win)),maxDiff:ci(group.map((x,i)=>x.max-ref[i].max)),finalTDiff:ci(group.map((x,i)=>x.finalT-ref[i].finalT))};
 out.tracks.push(z);
 }
}}
fs.writeFileSync('rank132-compare-'+start+'.json',JSON.stringify(out,null,2));
console.table(out.grid.map(x=>({...x,cliff:x.cliff.join('/')})));
console.table(out.tracks.map(x=>({v:x.v,p:x.policy,t:x.initial[0],win:x.win,last:x.last,max:x.max,worst:x.worst,style:x.style,master:x.master,trophy:x.finalT,elo:x.finalR,cal:x.calibration})));

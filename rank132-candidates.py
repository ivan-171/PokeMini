from pathlib import Path
src=Path('engine-rank132-reference.js').read_text()
orig=src[src.index('function rankedOpponent('):src.index('function newRanked(')]
# preserve identical random streams for rivals (separate draws). Preserve base matcher as control for old API.
for tag,lam in [('smooth',None),('adapt2',2),('adapt6',6)]:
 method='''
 const t=clipRank(q.trophies,0,5000),elo=clipRank(q.rating,400,2600);
 // Piecewise interpolation gives the entry range a smooth slope, no discontinuity at 50.
 const points=[[0,0],[50,.12],[100,.32],[250,1],[450,1.8],[700,2.7],[1000,3.55],[1500,4]];
 let prior=4;
 for(let i=1;i<points.length;i++){if(t<=points[i][0]){let [a,b]=points[i-1],[c,d]=points[i];prior=b+(d-b)*(t-a)/(c-a);break}}
 prior=clipRank(prior+.25*(elo-1000)/400,0,4);
 let target=prior;
'''
 if lam is not None:
  method+=f'''
 const hist=q.history.slice(0,20).filter(x=>x&&Number.isInteger(x.style)&&x.style>=0&&x.style<=4&&[-1,0,1].includes(x.winner));
 if(hist.length>=3){{
   // Regularized logistic skill model, inferred only from completed encounters.
   // Newton steps for strictly concave log likelihood with Gaussian prior.
   let x=prior;
   for(let j=0;j<12;j++){{
     let grad={lam}*(prior-x),curv={lam};
     for(let k=0;k<hist.length;k++){{let h=hist[k],w=1-k/40,p=1/(1+Math.exp(-1.7*(x-h.style))),y=h.winner===0?1:h.winner===1?0:.5;
       grad+=w*1.7*(y-p);curv+=w*1.7*1.7*p*(1-p);}}
     x=clipRank(x+grad/curv,-1,5);
   }}
   target=clipRank(x-.12,0,4);
 }}
'''
 code='''function rankedOpponent(p,seed){
 const q=rankedProfile(p),r=rng((seed^0xabe12b37)>>>0);
'''+method+'''
 const lower=Math.floor(target),style=Math.min(4,lower+(r()<target-lower?1:0));
 // Different difficulty gets a correspondingly different opponent rating.
 const centers=[870,1100,1380,1680,2030],rating=clipRank(Math.round(centers[style]+(r()-.5)*140),650,2220);
 const hero=heroes[Math.floor(r()*heroes.length)],keys=Object.keys(decks),deck=keys[Math.floor(r()*keys.length)],name=rankNames[Math.floor(r()*rankNames.length)];
 return {rating,style,hero,deck,name}
}
'''
 Path(f'engine-rank132-{tag}.js').write_text(src.replace(orig,code))

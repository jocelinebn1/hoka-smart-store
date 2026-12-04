function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0);}
function norm(a){return Math.sqrt(dot(a,a));}
export function cosine(a,b){const na=norm(a),nb=norm(b); if(!na||!nb) return 0; return dot(a,b)/(na*nb);}
export function productVector(p){
  return [
    (p.cushion||0)/5, (p.response||0)/5, 1-(p.weightG||0)/350, p.stable?1:0,
    p.category==='road'?1:0, p.category==='trail'?1:0, p.category==='walking'?1:0, p.category==='gym'?1:0, p.category==='hiking'?1:0,
    p.longRunFit?1:0, p.tempoFit?1:0
  ];
}
export function updateProfile(p, v, s, alpha=0.2){
  return p.map((x,i)=> x + alpha*s*(v[i]-x));
}
export function scoreProduct(pVec, profile, overBudgetRatio=0, avail=0){
  return cosine(profile,pVec) - 0.15*overBudgetRatio + 0.05*(avail?1:0);
}
export function matchPercent(score, minS=0, maxS=1){
  const n = (score-minS)/(maxS-minS||1);
  return Math.max(50, Math.min(99, Math.round(50+49*n)));
}
export function coldStartSort(products){ return [...products].sort((a,b)=> (b.reviewCount*b.rating)-(a.reviewCount*a.rating)); }
export function diversityRerank(scored, limit=6, maxPerLine=2){
  const out=[]; const lineCounts={};
  const sorted=[...scored].sort((a,b)=>b.score-a.score);
  for(const item of sorted){
    if(out.length>=limit) break;
    const line=item.product.line;
    if((lineCounts[line]||0)>=maxPerLine) continue;
    out.push(item); lineCounts[line]=(lineCounts[line]||0)+1;
  }
  return out;
}
export function reasonChips(pVec, profile){ // top 2-3 agreed dims
  const labels=['cushion','response','lightweight','stability','road','trail','walking','gym','hiking','long runs','tempo'];
  const pairs = pVec.map((v,i)=>({i, agree: profile[i]*v})).sort((a,b)=>b.agree-a.agree).slice(0,3);
  return pairs.map(x=>labels[x.i]);
}

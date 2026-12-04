export function bestValue(products) {
  return products.map(p=>({...p, score: (p.rating||0)*(p.reviewCount||0) / (p.price||1)})).sort((a,b)=>b.score-a.score)[0];
}
export function compareRows(products, fields) {
  return fields.map(f=>({field:f, values:products.map(p=>p[f]), best: products.reduce((i,p,j)=> p[f]>products[i][f]?j:i,0)}));
}

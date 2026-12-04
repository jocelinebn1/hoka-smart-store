const MAP={trail:'trail',jalan:'trail',jogging:'road',lari:'road',jalan2:'walking',gym:'gym',hiking:'hiking',gunung:'hiking'};
export function parseQuery(q) {
  const t=q.toLowerCase();
  const out={gender:null,category:null,maxPrice:null};
  if(/women|wanita|cewek/.test(t)) out.gender='women';
  if(/men|pria|cowok/.test(t)) out.gender='men';
  for(const k in MAP) if(t.includes(k)) out.category=MAP[k];
  const m=t.match(/under|di bawah|max\s*(\d+)/); if(m&&m[1]) out.maxPrice=Number(m[1]);
  return out;
}

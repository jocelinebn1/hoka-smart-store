export const TIERS=[{name:'Starter',min:0},{name:'Pacer',min:500},{name:'Flyer',min:1500}];
export function tierFor(points){ let t=TIERS[0]; for(const x of TIERS) if(points>=x.min) t=x; return t.name; }
export function addPoints(ledger, delta, reason){ return {points:ledger.points+delta, log:[...ledger.log,{delta,reason,at:Date.now()}]}; }
export function badgesFor(user){ const b=[]; if(user.profile) b.push('Profile Pro'); if(user.orders?.length) b.push('First Purchase'); return b; }

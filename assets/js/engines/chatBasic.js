export function faqSearch(kb, q){ const t=q.toLowerCase(); return (kb||[]).filter(x=>x.q.toLowerCase().includes(t)|| (x.a||'').toLowerCase().includes(t)).slice(0,3); }
export function quickReplies(){ return ['Track my order','Find stores','Size guide']; }

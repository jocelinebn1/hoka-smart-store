export function summarizeReviews(reviews) {
  const pos = reviews.filter(r => r.rating >= 4).length;
  const neg = reviews.filter(r => r.rating <= 2).length;
  const total = reviews.length || 1;
  const pct = Math.round((pos/total)*100);
  const pros = [...new Set(reviews.flatMap(r=>r.pros||[]))].slice(0,3);
  const cons = [...new Set(reviews.flatMap(r=>r.cons||[]))].slice(0,3);
  return { percentPositive: pct, pros, cons, count: reviews.length };
}
export function validatePercent(pct, reviews) {
  const actual = Math.round((reviews.filter(r=>r.rating>=4).length/(reviews.length||1))*100);
  return Math.abs(actual-pct) <= 1;
}

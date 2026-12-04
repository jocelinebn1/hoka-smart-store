export function createReservation({store, product, size, user}) {
  return { code:'RSV-'+Math.random().toString(36).slice(2,8).toUpperCase(), storeId:store.id, productId:product.id, size, userId:user.id, createdAt:Date.now(), expiresAt:Date.now()+24*3600*1000, status:'active' };
}
export function cancelReservation(r){ return {...r,status:'cancelled'}; }
export function isExpired(r, now=Date.now()){ return now > r.expiresAt; }
export function getActiveReservation(productId, size, userId) {
  const list = JSON.parse(localStorage.getItem('hoka.reservations')||'[]');
  const now = (window.__demoNow ? window.__demoNow() : Date.now());
  return list.find(r => r.productId===productId && String(r.size)===String(size) && r.userId===userId && r.status==='active' && r.expiresAt > now) || null;
}

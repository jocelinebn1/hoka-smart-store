export function createReservation({store, product, size, user}) {
  return { code:'RSV-'+Math.random().toString(36).slice(2,8).toUpperCase(), storeId:store.id, productId:product.id, size, userId:user.id, createdAt:Date.now(), expiresAt:Date.now()+24*3600*1000, status:'active' };
}
export function cancelReservation(r){ return {...r,status:'cancelled'}; }
export function isExpired(r, now=Date.now()){ return now > r.expiresAt; }

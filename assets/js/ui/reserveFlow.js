import { adjustStoreStock } from '../inventory.js';

export function reserve({product,size,storeId,user}){
  const r = adjustStoreStock(product.id, storeId, size, -1);
  if(!r.ok) return null;
  const code = 'RSV-'+Math.random().toString(36).slice(2,8).toUpperCase();
  const res = {code, storeId, productId:product.id, size, userId:user.id, createdAt:Date.now(), expiresAt:Date.now()+86400000, status:'active'};
  const list = JSON.parse(localStorage.getItem('hoka.reservations')||'[]'); list.push(res); localStorage.setItem('hoka.reservations', JSON.stringify(list));
  return res;
}

export function cancelReservation(code){
  const list = JSON.parse(localStorage.getItem('hoka.reservations')||'[]');
  const r = list.find(x=>x.code===code);
  if(r && r.status==='active'){ adjustStoreStock(r.productId, r.storeId, r.size, +1); r.status='cancelled'; localStorage.setItem('hoka.reservations', JSON.stringify(list)); }
}

export function drawQR(canvas, text){
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width=120; canvas.height=120;
  ctx.fillStyle='#000'; ctx.font='10px monospace';
  ctx.fillText(text, 4, 60);
}

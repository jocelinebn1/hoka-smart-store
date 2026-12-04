export function haversine(a, b) {
  const R = 6371;
  const toRad = (d) => d * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const x = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function isOpenNow(store, now = new Date()) {
  // store.hours: { open: "10:00", close: "22:00" } simplified
  if (!store.hours) return true;
  const mins = now.getHours()*60 + now.getMinutes();
  const [oh, om] = store.hours.open.split(':').map(Number);
  const [ch, cm] = store.hours.close.split(':').map(Number);
  const openM = oh*60+om;
  const closeM = ch*60+cm;
  if (closeM < openM) return mins >= openM || mins <= closeM; // overnight
  return mins >= openM && mins < closeM;
}

export function opensWithin2h(store, now = new Date()) {
  if (isOpenNow(store, now)) return false;
  if (!store.hours) return false;
  const mins = now.getHours()*60 + now.getMinutes();
  const [oh, om] = store.hours.open.split(':').map(Number);
  const openM = oh*60+om;
  let diff = openM - mins;
  if (diff < 0) diff += 1440;
  return diff <= 120;
}

export function rankStores({ stores, userLatLng, size, inventory, now = new Date() }) {
  const rows = stores.map((s) => {
    const qty = (inventory?.[s.id]?.[size] ?? s.stock?.[size] ?? 0);
    const distKm = haversine(userLatLng, s.latLng);
    const distScore = 1 - Math.min(distKm / 30, 1);
    const stockScore = qty === 0 ? 0 : Math.min(qty / 6, 1);
    const hoursScore = isOpenNow(s, now) ? 1 : (opensWithin2h(s, now) ? 0.5 : 0);
    const overstock = qty >= 10 ? 1 : 0;
    const score = 0.45*distScore + 0.35*stockScore + 0.15*hoursScore + 0.05*overstock;
    return { store: s, qty, distKm, distScore, stockScore, hoursScore, overstock, score, inStock: qty > 0 };
  });
  const inStock = rows.filter(r => r.inStock).sort((a,b) => b.score - a.score || a.distKm - b.distKm);
  const out = rows.filter(r => !r.inStock);
  return inStock.concat(out);
}

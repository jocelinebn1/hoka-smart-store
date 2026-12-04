import { rankStores } from '../engines/storeRanker.js';
import { loadJson, getSessionUser } from '../store.js';
import { reserve, cancelReservation, drawQR } from './reserveFlow.js';

const AREAS = [
  {name:'Jakarta Pusat', lat:-6.1754, lng:106.8272},
  {name:'Jakarta Selatan', lat:-6.2254, lng:106.7996},
  {name:'Depok', lat:-6.4025, lng:106.7942},
  {name:'Bekasi', lat:-6.2383, lng:106.9756},
  {name:'Karawang', lat:-6.3227, lng:107.3376},
  {name:'Bandung', lat:-6.9175, lng:107.6191}
];

export async function renderStockPanel(mount, {product, size}) {
  if(!mount) return;
  if(!size){ mount.innerHTML = '<p class="mu">Select a size to see stock near you.</p>'; return; }
  const storesRaw = await loadJson('./assets/js/data/stores.json');
  const stores = storesRaw.map(s=>({...s, latLng:{lat:s.lat,lng:s.lng}}));
  let inv = {}; try { inv = JSON.parse(localStorage.getItem('hoka.smart.v1.inventory')||'{}'); } catch{}
  const userArea = localStorage.getItem('hoka.area') || 'Jakarta Pusat';
  const areaObj = AREAS.find(a=>a.name===userArea) || AREAS[0];
  const ranked = rankStores({stores, userLatLng:{lat:areaObj.lat,lng:areaObj.lng}, size:String(size), inventory: (inv[product.id]||{})});

  mount.innerHTML = `
    <strong>Stock for US ${size} near you</strong>
    <div style="margin:8px 0">
      <label>Area: <select id="sp-area" data-testid="area-select">${AREAS.map(a=>`<option ${a.name===areaObj.name?'selected':''}>${a.name}</option>`).join('')}</select></label>
      <button type="button" id="sp-geo" class="btn" data-testid="geo-btn" style="margin-left:8px">Use my location</button>
    </div>
    <ul id="sp-list" style="list-style:none;padding:0">
      ${ranked.map((r,i)=>`
        <li data-testid="store-row" data-score="${r.score}" style="margin:8px 0;padding:8px;border:1px solid var(--bd)">
          ${i===0 && r.inStock ? '<span class="badge" data-testid="best-match">Best match</span>' : ''}
          <strong>${r.store.name}</strong> — ${r.distKm.toFixed(1)} km
          <div>Open: ${r.store.hours.open}-${r.store.hours.close}</div>
          <div data-testid="stock-badge">Stock: ${r.qty===0?'Out of stock': (r.qty<=2? 'Only '+r.qty+' left':'In stock')}</div>
          <details><summary>Why this store?</summary>
            <div>dist ${(r.distScore*100).toFixed(0)}%</div>
            <div>stock ${(r.stockScore*100).toFixed(0)}%</div>
            <div>hours ${(r.hoursScore*100).toFixed(0)}%</div>
          </details>
          ${r.inStock ? `<button type="button" class="btn sp-reserve" data-testid="reserve-btn" data-store="${r.store.id}">Reserve</button>
          <button type="button" class="btn sp-pickup" data-testid="pickup-btn" data-store="${r.store.id}">Pay online & pick up</button>` : ''}
        </li>`).join('')}
    </ul>
  `;
  mount.querySelector('#sp-area').addEventListener('change', (e)=>{ localStorage.setItem('hoka.area', e.target.value); renderStockPanel(mount,{product,size}); });
  mount.querySelector('#sp-geo').addEventListener('click', ()=>{
    if(!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos)=>{
      let best=AREAS[0], bestD=Infinity;
      for(const a of AREAS){ const d=Math.hypot(a.lat-pos.coords.latitude, a.lng-pos.coords.longitude); if(d<bestD){bestD=d;best=a;} }
      localStorage.setItem('hoka.area', best.name);
      renderStockPanel(mount,{product,size});
    }, ()=>{});
  });
  mount.querySelectorAll('.sp-reserve').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const userStr=localStorage.getItem('hoka.user');
      if(!userStr){ localStorage.setItem('hoka.pendingReserve', JSON.stringify({productId:product.id,size:size,storeId:btn.dataset.store})); if(window.openAuthModal) window.openAuthModal(); return; }
      const user=JSON.parse(userStr);
      const res=reserve({product,size,storeId:btn.dataset.store,user});
      if(!res) return;
      mount.innerHTML = `<div class="box"><strong>Reserved</strong><div>${res.code}</div><canvas id="qr"></canvas><button id="sp-cancel" class="btn">Cancel</button></div>`;
      drawQR(mount.querySelector('#qr'), res.code);
      mount.querySelector('#sp-cancel')?.addEventListener('click', ()=>{ cancelReservation(res.code); renderStockPanel(mount,{product,size}); });
    });
  });
  mount.querySelectorAll('.sp-pickup').forEach(btn=>{
    btn.addEventListener('click', ()=>{ localStorage.setItem('hoka.pickupStore', btn.dataset.store); window.location.href='/checkout.html'; });
  });
}
export function initStockPanel(){}

import { loadJson } from '../store.js';
import { recommender } from '../engines/recommender.js';
export async function renderAlternatives(mount, {size}){
  const products = await loadJson('./assets/js/data/products.json');
  const avail = products.filter(p=> (p.sizes||[]).includes(Number(size))).slice(0,3);
  mount.innerHTML = '<strong>Similar shoes available in your size</strong><ul>'+avail.map(p=>`<li>${p.name}</li>`).join('')+'</ul>';
}
export function handlePickup(storeId){ localStorage.setItem('hoka.pickupStore', storeId); window.location.href='/checkout.html'; }

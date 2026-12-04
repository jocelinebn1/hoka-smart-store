export function renderStockPanel(container, {product,size,stores,inventory,area}){
  container.innerHTML = `<div class="stock-panel"><h3>Stock for US ${size} near you</h3><p>Area: ${area}</p><ul>${stores.map(s=>`<li>${s.name}</li>`).join('')}</ul></div>`;
}
export function initStockPanel(container, ctx){ container.dataset.ready='1'; }

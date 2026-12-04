import { formatIdr, escapeHtml } from "../app.js";
import { shoeSvg } from "./shoeSvg.js";
import { renderStars } from "./stars.js";
import { iconSvg } from "./icons.js";

/**
 * Renders a reusable footwear product card.
 * @param {object} p
 * @param {{ matchPct?: number, reasons?: string[], showCompare?: boolean, compared?: boolean, showDismiss?: boolean }} [opts]
 * @returns {string}
 */
export function renderProductCard(p, opts = {}) {
  const { matchPct, reasons = [], showCompare = false, compared = false, showDismiss = false } = opts;
  const color = p.colors?.[0]?.hex || "#0077c0";
  const url = `/product?id=${encodeURIComponent(p.id)}`;
  const eyebrow = p.isNew ? "New Arrival" : (p.popularity >= 0.9 ? "Best Seller" : p.line);

  return `
    <article class="card" data-product-id="${escapeHtml(p.id)}">
      ${showDismiss ? `<button type="button" class="card-dismiss" data-dismiss-id="${escapeHtml(p.id)}" aria-label="Not for me: ${escapeHtml(p.name)}" title="Not for me">×</button>` : ""}
      <a class="card-media" href="${url}">
        ${matchPct != null ? `<span class="ai-badge">${iconSvg("sparkle", 12)} AI match ${matchPct}%</span>` : ""}
        ${shoeSvg(p, color, 210)}
      </a>
      <div class="card-body">
        <span class="card-eyebrow">${escapeHtml(eyebrow)}</span>
        <a class="card-title" href="${url}">${escapeHtml(p.name)}</a>
        <div class="card-price">
          ${p.originalPrice ? `<s>${formatIdr(p.originalPrice)}</s>` : ""}
          <strong>${formatIdr(p.price)}</strong>
        </div>
        <div class="mu" style="font-size:13px">${renderStars(p.rating)} ${Number(p.rating).toFixed(1)} (${p.reviewCount} verified)</div>
        <div class="mu" style="font-size:13px">${escapeHtml(p.bestFor)} · ${p.support}</div>
        ${reasons.length ? `<div class="reason-chips">${reasons.map((r) => `<span class="reason-chip">${escapeHtml(r)}</span>`).join("")}</div>` : ""}
        <div class="card-actions">
          <a class="btn sm" href="${url}">View</a>
          ${showCompare ? `<label style="display:inline-flex;align-items:center;gap:5px;font-size:13px;cursor:pointer"><input type="checkbox" class="cmp-toggle" data-compare-id="${escapeHtml(p.id)}" ${compared ? "checked" : ""}> Compare</label>` : ""}
        </div>
      </div>
    </article>
  `;
}

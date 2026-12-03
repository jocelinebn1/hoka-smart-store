/**
 * Renders an accessible star rating span.
 * @param {number} rating
 * @returns {string}
 */
export function renderStars(rating) {
  const r = Math.max(0, Math.min(5, Number(rating) || 0));
  const full = Math.round(r);
  const glyphs = "★".repeat(full) + "☆".repeat(5 - full);
  return `<span aria-label="${r.toFixed(1)} out of 5 stars" style="color:var(--wa);letter-spacing:1px">${glyphs}</span>`;
}

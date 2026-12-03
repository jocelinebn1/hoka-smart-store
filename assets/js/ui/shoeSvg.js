/**
 * Parametric SVG shoe illustration generator (zero external assets).
 * Supports 'road', 'trail', and 'lifestyle' silhouettes with dynamic colorway hex.
 * @param {{ silhouette?: string, name?: string, cushion?: number }} product
 * @param {string} [hex='#0077c0']
 * @param {number} [width=240]
 * @returns {string}
 */
export function shoeSvg(product, hex = "#0077c0", width = 240) {
  const safeHex = /^#[0-9a-fA-F]{3,8}$/.test(hex) ? hex : "#0077c0";
  const sil = product?.silhouette || "road";
  const label = `${product?.name || "HOKA"} footwear illustration`;
  const stackH = Math.min(18, 10 + (Number(product?.cushion) || 3) * 1.5);

  if (sil === "trail") {
    return `<svg viewBox="0 0 220 110" width="${width}" role="img" aria-label="${label}">
      <title>${label}</title>
      <path d="M22 68c2-14 14-20 30-24l24-22c6-5 14-3 18 4l10 12 40 12c24 6 50 10 56 22v8H22z" fill="${safeHex}"/>
      <path d="M56 54l32 14M72 44l34 14" stroke="#e4ff00" stroke-width="3" stroke-linecap="round"/>
      <rect x="18" y="76" width="184" height="${stackH}" rx="7" fill="#f3f5f7" stroke="#64748b" stroke-width="2"/>
      <path d="M24 92l8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5" fill="none" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>
    </svg>`;
  }

  if (sil === "lifestyle") {
    return `<svg viewBox="0 0 220 110" width="${width}" role="img" aria-label="${label}">
      <title>${label}</title>
      <path d="M24 70c4-12 18-16 36-18l24-16c8-5 16-2 22 4l14 12 36 8c22 5 42 10 46 18v4H24z" fill="${safeHex}"/>
      <path d="M44 74h136" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="20" y="76" width="184" height="${stackH + 2}" rx="9" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      <rect x="34" y="83" width="46" height="4" rx="2" fill="${safeHex}" fill-opacity="0.4"/>
    </svg>`;
  }

  return `<svg viewBox="0 0 220 110" width="${width}" role="img" aria-label="${label}">
    <title>${label}</title>
    <path d="M18 68c2-14 14-18 30-22l26-24c6-5 15-3 19 4l9 11 42 13c24 6 52 10 58 22v6H18z" fill="${safeHex}"/>
    <path d="M44 58c24 2 48 10 82 14" stroke="#ffffff" stroke-opacity="0.55" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M16 74q94-6 188 2c3 8-2 16-12 17q-82 6-166 0c-9-2-12-10-10-19z" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
    <path d="M36 82h60" stroke="${safeHex}" stroke-width="3" stroke-linecap="round" stroke-opacity="0.7"/>
  </svg>`;
}

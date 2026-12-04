import qrcode from "../../vendor/qrcode.js";

/**
 * Generates a boolean 2D QR module matrix for any payload string.
 * @param {string} payload
 * @returns {boolean[][]}
 */
export function buildQrMatrix(payload) {
  const qr = qrcode(0, "M");
  qr.addData(String(payload));
  qr.make();
  const count = qr.getModuleCount();
  const matrix = [];
  for (let r = 0; r < count; r++) {
    const row = [];
    for (let c = 0; c < count; c++) {
      row.push(qr.isDark(r, c));
    }
    matrix.push(row);
  }
  return matrix;
}

/**
 * Renders a crisp, standards-compliant SVG QR code for a payload string.
 * @param {string} payload
 * @param {number} [sizePx=144]
 * @param {string} [label]
 * @returns {string}
 */
export function renderQrSvg(payload, sizePx = 144, label) {
  const matrix = buildQrMatrix(payload);
  const count = matrix.length;
  const quiet = 2;
  const total = count + quiet * 2;
  let rects = "";
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (matrix[r][c]) {
        rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`;
      }
    }
  }
  const ariaLabel = (label || `QR code for ${payload}`).replace(/"/g, "&quot;");
  return `<svg viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" role="img" aria-label="${ariaLabel}" shape-rendering="crispEdges" style="background:#fff;color:#10161d;border:1px solid var(--bd);border-radius:4px">${rects}</svg>`;
}

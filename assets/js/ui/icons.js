const PATHS = {
  sparkle: '<path d="M12 2l2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1L12 2zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"/>',
  search: '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  cart: '<path d="M3 4h2l2.4 10.5a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L21 7H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19.5" r="1.5"/><circle cx="17.5" cy="19.5" r="1.5"/>',
  user: '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 20a8 8 0 0 1 16 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 1 1 18 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  sun: '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4l1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4l1.4-1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  check: '<path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  warn: '<path d="M12 3l9 16H3L12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4m0 3h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  star: '<path d="M12 2l3 6.2 6.8 1-4.9 4.8 1.2 6.8L12 17.6 5.9 20.8 7.1 14 2.2 9.2 9 8.2 12 2z"/>',
  sliders: '<path d="M4 7h16M4 17h16M9 4v6M15 14v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  compass: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="15,9 13,13 9,15 11,11"/>',
  camera: '<rect x="3" y="6" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 6l1.5-2h5L16 6" fill="none" stroke="currentColor" stroke-width="2"/>',
  ruler: '<path d="M3 16L16 3l5 5L8 21 3 16z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7l2 2M9 10l2 2M6 13l2 2" stroke="currentColor" stroke-width="2"/>',
  mountain: '<path d="M3 19l6-11 4 6 3-4 5 9H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  bag: '<path d="M6 7h12l1 13H5L6 7z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/>',
  thumbsUp: '<path d="M7 10v10H4V10h3zm3 10h7a2 2 0 0 0 2-1.6l1-6A2 2 0 0 0 18 10h-4l.7-3.6A1.5 1.5 0 0 0 13.2 4.5L10 10v10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  thumbsDown: '<path d="M17 14V4h3v10h-3zm-3-10H7a2 2 0 0 0-2 1.6l-1 6A2 2 0 0 0 6 14h4l-.7 3.6a1.5 1.5 0 0 0 1.5 1.9L14 14V4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.1-2.1 2.6-2.4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  send: '<path d="M3 12l18-8-5 16-4-6-9-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
};

/**
 * Renders an inline SVG icon by name.
 * @param {string} name
 * @param {number} [size=16]
 * @param {string} [label='']
 * @returns {string}
 */
export function iconSvg(name, size = 16, label = "") {
  const path = PATHS[name] || PATHS.sparkle;
  const aria = label
    ? `role="img" aria-label="${String(label).replace(/"/g, "&quot;")}"`
    : 'aria-hidden="true"';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" ${aria} style="vertical-align:middle;flex-shrink:0">${path}</svg>`;
}

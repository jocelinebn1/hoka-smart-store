let regionEl = null;

function ensureRegion() {
  if (regionEl && document.body.contains(regionEl)) return regionEl;
  regionEl = document.createElement("div");
  regionEl.className = "toast-region";
  regionEl.setAttribute("aria-live", "polite");
  regionEl.setAttribute("aria-atomic", "false");
  document.body.appendChild(regionEl);
  return regionEl;
}

/**
 * Displays an accessible non-blocking toast notification.
 * @param {string} message
 * @param {'info'|'ok'|'wa'|'bad'} [variant='info']
 * @param {number} [durationMs=4200]
 */
export function showToast(message, variant = "info", durationMs = 4200) {
  const region = ensureRegion();
  const toast = document.createElement("div");
  toast.className = `toast ${variant}`;
  toast.setAttribute("role", "status");

  const text = document.createElement("span");
  text.textContent = message;

  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss notification");
  close.textContent = "×";
  close.addEventListener("click", () => toast.remove());

  toast.append(text, close);
  region.appendChild(toast);

  if (durationMs > 0) {
    setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, durationMs);
  }
}

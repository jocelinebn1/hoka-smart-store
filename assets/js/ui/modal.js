let activeBackdrop = null;
let lastFocused = null;
let onCloseCb = null;

function getFocusable(container) {
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null || el === document.activeElement);
}

function handleKeydown(e) {
  if (!activeBackdrop) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeModal();
    return;
  }
  if (e.key === "Tab") {
    const dialog = activeBackdrop.querySelector(".modal-dialog");
    const items = getFocusable(dialog);
    if (!items.length) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

/**
 * Opens an accessible, focus-trapped modal dialog.
 * @param {{ title: string, wide?: boolean, render: (body: HTMLElement) => void, onClose?: () => void }} opts
 * @returns {HTMLElement}
 */
export function openModal({ title, wide = false, render, onClose }) {
  closeModal();
  lastFocused = document.activeElement;
  onCloseCb = onClose || null;

  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop open";

  const dialog = document.createElement("div");
  dialog.className = "modal-dialog" + (wide ? " wide" : "");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  const titleId = "modal-title-" + Date.now();
  dialog.setAttribute("aria-labelledby", titleId);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "modal-close";
  closeBtn.setAttribute("aria-label", "Close dialog");
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", closeModal);

  const heading = document.createElement("h2");
  heading.id = titleId;
  heading.style.paddingRight = "38px";
  heading.textContent = title;

  const body = document.createElement("div");
  dialog.append(closeBtn, heading, body);
  backdrop.appendChild(dialog);

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.body.appendChild(backdrop);
  activeBackdrop = backdrop;
  document.addEventListener("keydown", handleKeydown);

  if (typeof render === "function") render(body);

  const items = getFocusable(dialog);
  (items[1] || closeBtn).focus();
  return body;
}

export function closeModal() {
  if (!activeBackdrop) return;
  document.removeEventListener("keydown", handleKeydown);
  activeBackdrop.remove();
  activeBackdrop = null;
  if (typeof onCloseCb === "function") {
    const cb = onCloseCb;
    onCloseCb = null;
    cb();
  }
  if (lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus();
  }
  lastFocused = null;
}

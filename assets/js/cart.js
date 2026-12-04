import { readKey, writeKey, getSessionUser } from "./store.js";
import { trackEvent } from "./events.js";

export function getCart() {
  return readKey("cart", []);
}

export function getCheckoutPref() {
  return readKey("checkout_pref", { fulfilment: "delivery", storeId: null, voucherCode: "" });
}

export function setCheckoutPref(patch) {
  const cur = getCheckoutPref();
  writeKey("checkout_pref", { ...cur, ...patch });
}

export function addToCart({ productId, name, price, size, width = "regular", color = "", qty = 1, pickupStoreId = null }) {
  const cart = getCart();
  const idx = cart.findIndex(
    (item) =>
      item.productId === productId &&
      Number(item.size) === Number(size) &&
      item.width === width &&
      item.color === color
  );
  if (idx >= 0) {
    cart[idx].qty += qty;
  } else {
    cart.push({ productId, name, price, size, width, color, qty });
  }
  writeKey("cart", cart);
  if (pickupStoreId) {
    setCheckoutPref({ fulfilment: "pickup", storeId: pickupStoreId });
  }
  trackEvent("add_to_cart", { productId, size, width, qty, pickupStoreId });
  return cart;
}

export function updateCartQty(index, qty) {
  const cart = getCart();
  if (!cart[index]) return cart;
  if (qty <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].qty = Math.min(10, Math.floor(qty));
  }
  writeKey("cart", cart);
  return cart;
}

export function removeCartItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  writeKey("cart", cart);
  return cart;
}

export function clearCart() {
  writeKey("cart", []);
  setCheckoutPref({ voucherCode: "" });
}

export function findVoucherForUser(code, user) {
  if (!code || !user) return null;
  const clean = String(code).trim().toUpperCase();
  const pointsMap = readKey("points", {});
  const vouchers = pointsMap[user.id]?.vouchers || [];
  return vouchers.find((v) => v.code.toUpperCase() === clean && !v.used) || null;
}

export function computeCartSummary(cart, config, user) {
  const subtotal = cart.reduce((s, item) => s + Number(item.price) * Number(item.qty || 1), 0);
  const pref = getCheckoutPref();
  const voucher = findVoucherForUser(pref.voucherCode, user);
  const pointsMap = readKey("points", {});
  const userPoints = user ? (pointsMap[user.id]?.balance ?? 0) : 0;
  const isFlyer = userPoints >= 300;
  const threshold = Number(config?.shipping?.freeShippingThreshold ?? 2500000);
  const standardFee = Number(config?.shipping?.standardFee ?? 35000);

  let discount = 0;
  let shippingFreeByVoucher = false;
  if (voucher) {
    if (voucher.type === "shipping") {
      shippingFreeByVoucher = true;
    } else {
      discount = Math.min(subtotal, Number(voucher.amount || 0));
    }
  }

  let shippingFee = standardFee;
  if (!cart.length || pref.fulfilment === "pickup" || user || isFlyer || subtotal >= threshold || shippingFreeByVoucher) {
    shippingFee = 0;
  }

  const total = Math.max(0, subtotal - discount + shippingFee);
  const remainingForFree = Math.max(0, threshold - subtotal);

  return {
    subtotal,
    discount,
    shippingFee,
    total,
    voucher,
    isMemberFree: Boolean(user),
    isFlyer,
    threshold,
    remainingForFree
  };
}

import { readKey, writeKey, getNowMs } from "./store.js";
import { adjustStoreStock, getStoreStock, getTotalStockForSize } from "./inventory.js";
import { clearCart, findVoucherForUser } from "./cart.js";
import { trackEvent } from "./events.js";

const DELIVERY_STEPS = ["Paid", "Packed", "Shipped", "Delivered"];
const PICKUP_STEPS = ["Paid", "Ready for pick-up", "Collected"];

export function getOrdersForUser(userId) {
  if (!userId) return [];
  return readKey("orders", []).filter((o) => o.userId === userId);
}

export function getOrderById(orderId) {
  return readKey("orders", []).find((o) => o.id === orderId) || null;
}

export function placeOrder({ user, items, subtotal, discount, shippingFee, total, fulfilment, storeId, paymentMethod, voucherCode }) {
  if (!user) return { ok: false, error: "Sign in is required to complete checkout." };
  if (!items?.length) return { ok: false, error: "Your basket is empty." };

  const inv = readKey("inventory", {});
  // Stock re-check at pay time (PRD B-07 alt flow A2)
  for (const item of items) {
    if (item.type === "apparel") continue;
    if (fulfilment === "pickup" && storeId) {
      const avail = getStoreStock(item.productId, storeId, item.size);
      if (avail < item.qty) {
        return { ok: false, reason: "out_of_stock", error: `${item.name} (US ${item.size}) is no longer in stock at the selected store.` };
      }
    } else {
      const availTotal = getTotalStockForSize(item.productId, item.size);
      if (availTotal < item.qty) {
        return { ok: false, reason: "out_of_stock", error: `${item.name} (US ${item.size}) ran out of stock before payment completed.` };
      }
    }
  }

  // Consume stock
  for (const item of items) {
    if (item.type === "apparel") continue;
    if (fulfilment === "pickup" && storeId) {
      adjustStoreStock(item.productId, storeId, item.size, -item.qty);
    } else {
      const byStore = inv[item.productId] || {};
      let remaining = item.qty;
      for (const sid of Object.keys(byStore)) {
        if (remaining <= 0) break;
        const have = getStoreStock(item.productId, sid, item.size);
        if (have > 0) {
          const take = Math.min(have, remaining);
          adjustStoreStock(item.productId, sid, item.size, -take);
          remaining -= take;
        }
      }
    }
  }

  const num = Math.floor(10000 + Math.random() * 89999);
  const orderId = `HK-${num}`;
  const nowIso = new Date(getNowMs()).toISOString();

  const order = {
    id: orderId,
    userId: user.id,
    items,
    subtotal,
    discount,
    shippingFee,
    total,
    fulfilment,
    storeId: fulfilment === "pickup" ? storeId : null,
    paymentMethod,
    status: "Paid",
    timeline: ["Paid"],
    createdAt: nowIso
  };

  const orders = readKey("orders", []);
  orders.unshift(order);
  writeKey("orders", orders);

  // Mark voucher used if present
  if (voucherCode) {
    const valid = findVoucherForUser(voucherCode, user);
    if (valid) {
      const pointsMap = readKey("points", {});
      const up = pointsMap[user.id];
      const v = up?.vouchers?.find((x) => x.code === valid.code);
      if (v) {
        v.used = true;
        v.usedOrderId = orderId;
        writeKey("points", pointsMap);
      }
    }
  }

  // Credit purchase points (1 pt per Rp 20.000 spent)
  const earnedPoints = Math.floor(Math.max(0, total) / 20000);
  const pointsMap = readKey("points", {});
  if (!pointsMap[user.id]) pointsMap[user.id] = { balance: 0, ledger: [], badges: [], vouchers: [] };
  if (earnedPoints > 0) {
    pointsMap[user.id].balance += earnedPoints;
    pointsMap[user.id].ledger.unshift({
      id: "pt-" + Date.now(),
      delta: earnedPoints,
      reason: `Order ${orderId} purchase`,
      createdAt: nowIso
    });
  }
  const userOrdersCount = orders.filter((o) => o.userId === user.id).length;
  if (userOrdersCount >= 2 && !pointsMap[user.id].badges.includes("loyal-laces")) {
    pointsMap[user.id].badges.push("loyal-laces");
  }
  writeKey("points", pointsMap);

  clearCart();
  trackEvent("purchase", { orderId, total, fulfilment, paymentMethod, earnedPoints });
  return { ok: true, order, earnedPoints };
}

export function simulateOrderDelivery(orderId) {
  const orders = readKey("orders", []);
  const order = orders.find((o) => o.id === orderId);
  if (!order) return null;
  const steps = order.fulfilment === "pickup" ? PICKUP_STEPS : DELIVERY_STEPS;
  order.timeline = steps.slice();
  order.status = steps[steps.length - 1];
  writeKey("orders", orders);
  trackEvent("simulate_delivery", { orderId, status: order.status });
  return order;
}

export function userHasDeliveredProduct(userId, productId) {
  if (!userId) return false;
  return getOrdersForUser(userId).some(
    (o) =>
      (o.status === "Delivered" || o.status === "Collected") &&
      o.items.some((it) => it.productId === productId)
  );
}
